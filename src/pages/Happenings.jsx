import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { TEAM } from '@/lib/brand';
import { Button } from '@/components/ui/button';
import { Loader2, MapPin, Plus, Sparkles, CalendarDays, CalendarRange, List } from 'lucide-react';
import EventsMap from '@/components/happenings/EventsMap';
import EventCard from '@/components/happenings/EventCard';
import EventEditorDialog from '@/components/happenings/EventEditorDialog';
import {
  CITY_CENTERS, DEFAULT_CITY, EAST_VALLEY_CENTER, fetchPreferredCity, fetchUpcomingEvents,
  formatRange, hasCoords, isLongRunning, isOngoing, milesBetween, overlaps, thisWeekRange, thisWeekendRange, todayInPhoenix,
} from '@/lib/localEvents';

/**
 * Happenings: what's going on around the visitor's city.
 *
 *   Views   Holiday lights (seasonal), This weekend, This week, All upcoming
 *   Scope   Just {city}, Nearby (within NEARBY_MILES of the city center), Everywhere
 *   City    defaults to the first city in the user's onboarding preferences,
 *           else Queen Creek. ?city= and ?view= make any view shareable.
 *
 * The list and map share one selection: click a card to fly the map to it,
 * click a pin to highlight the card. Admins get an editor to curate events.
 */

const NEARBY_MILES = 20;

const VIEWS = [
  { key: 'lights',  label: 'Holiday lights', icon: Sparkles },
  { key: 'weekend', label: 'This weekend',   icon: CalendarDays },
  { key: 'week',    label: 'This week',      icon: CalendarRange },
  { key: 'all',     label: 'All upcoming',   icon: List },
];

const SCOPES = [
  { key: 'city',   label: (c) => `Just ${c}` },
  { key: 'nearby', label: () => 'Nearby' },
  { key: 'all',    label: () => 'Everywhere' },
];

// Lights season runs mid November through early January.
const inLightsSeason = (ymd) => {
  const md = ymd.slice(5);
  return md >= '11-15' || md <= '01-06';
};

export default function Happenings() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.is_user_admin === true;
  const [params, setParams] = useSearchParams();
  const today = todayInPhoenix();

  const [selectedId, setSelectedId] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const eventsQuery = useQuery({
    queryKey: ['local-events', isAdmin],
    queryFn: fetchUpcomingEvents,
    staleTime: 5 * 60 * 1000,
  });

  const prefCityQuery = useQuery({
    queryKey: ['preferred-city', user?.id],
    queryFn: () => fetchPreferredCity(user?.id),
    enabled: !!user?.id,
    staleTime: Infinity,
  });

  const events = useMemo(() => eventsQuery.data || [], [eventsQuery.data]);

  const city = params.get('city') || prefCityQuery.data || DEFAULT_CITY;
  const scope = params.get('scope') || 'nearby';
  const view = params.get('view') || (inLightsSeason(today) && events.some((e) => e.category === 'holiday_lights') ? 'lights' : 'weekend');

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
    setSelectedId(null);
  };

  // Cities in the picker: known centers plus anything an event mentions.
  const cityOptions = useMemo(() => {
    const set = new Set([...Object.keys(CITY_CENTERS), ...events.map((e) => e.city).filter(Boolean), city]);
    return [...set].sort();
  }, [events, city]);

  const cityCenter = useMemo(() => {
    if (CITY_CENTERS[city]) return CITY_CENTERS[city];
    // Unknown city: average the coordinates of its own events, if any.
    const own = events.filter((e) => e.city === city && hasCoords(e));
    if (own.length) {
      return [
        own.reduce((s, e) => s + Number(e.latitude), 0) / own.length,
        own.reduce((s, e) => s + Number(e.longitude), 0) / own.length,
      ];
    }
    return EAST_VALLEY_CENTER;
  }, [city, events]);

  const weekend = useMemo(() => thisWeekendRange(today), [today]);
  const week = useMemo(() => thisWeekRange(today), [today]);

  const distanceOf = (e) => (hasCoords(e) ? milesBetween(cityCenter, [Number(e.latitude), Number(e.longitude)]) : null);

  const visible = useMemo(() => {
    const byView = events.filter((e) => {
      if (view === 'lights') return e.category === 'holiday_lights';
      if (view === 'weekend') return overlaps(e, weekend);
      if (view === 'week') return overlaps(e, week);
      return true;
    });

    const byScope = byView.filter((e) => {
      if (scope === 'all') return true;
      if (e.city?.toLowerCase() === city.toLowerCase()) return true;
      if (scope === 'city') return false;
      const d = distanceOf(e);
      return d != null && d <= NEARBY_MILES;
    });

    // Lights: what's lit tonight first, then what opens soon, closest first
    // within each. Dated views: one day and short events first (by date, then
    // featured, then distance), then anything running a week or more.
    return byScope
      .map((e) => ({ ...e, _distance: distanceOf(e) }))
      .sort((a, b) => {
        if (view === 'lights') {
          const aLive = isOngoing(a, today);
          const bLive = isOngoing(b, today);
          if (aLive !== bLive) return aLive ? -1 : 1;
          if (!aLive && a.start_date !== b.start_date) return a.start_date < b.start_date ? -1 : 1;
        } else {
          const aLong = isLongRunning(a);
          const bLong = isLongRunning(b);
          if (aLong !== bLong) return aLong ? 1 : -1;
          if (aLong && bLong) {
            if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
            return (a._distance ?? 9999) - (b._distance ?? 9999);
          }
          const aStart = a.start_date < today ? today : a.start_date;
          const bStart = b.start_date < today ? today : b.start_date;
          if (aStart !== bStart) return aStart < bStart ? -1 : 1;
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        }
        return (a._distance ?? 9999) - (b._distance ?? 9999);
      });
  }, [events, view, scope, city, cityCenter, weekend, week, today]);

  // How many matches the wider scope would show, for the empty state nudge.
  const everywhereCount = useMemo(() => {
    if (scope === 'all') return 0;
    return events.filter((e) => {
      if (view === 'lights') return e.category === 'holiday_lights';
      if (view === 'weekend') return overlaps(e, weekend);
      if (view === 'week') return overlaps(e, week);
      return true;
    }).length;
  }, [events, view, scope, weekend, week]);

  useEffect(() => {
    if (selectedId && !visible.some((e) => e.id === selectedId)) setSelectedId(null);
  }, [visible, selectedId]);

  // Scroll the picked card into view when a pin is clicked.
  const selectFromMap = (id) => {
    setSelectedId(id);
    requestAnimationFrame(() => {
      document.getElementById(`evt-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const openEditor = (evt = null) => { setEditing(evt); setEditorOpen(true); };

  const viewSubtitle = {
    lights: 'Neighborhood displays and light shows worth the drive.',
    weekend: formatRange(weekend),
    week: formatRange(week),
    all: 'Everything coming up.',
  }[view];

  return (
    <div className="min-h-screen bg-muted pb-16">
      {/* Header */}
      <section className="bg-secondary text-white">
        <div className="crandell-container py-10 md:py-14">
          <p className="crandell-eyebrow text-primary mb-2">Local happenings</p>
          <h1 className="text-white font-normal leading-tight" style={{ fontSize: 'clamp(2rem, 2.6vw + 1rem, 3.25rem)' }}>
            What's happening in{' '}
            {/* Visible text sizes to the city name; the native select sits on
                top, invisible, so it still opens the system picker. */}
            <label className="relative inline-flex items-baseline gap-2 text-primary cursor-pointer whitespace-nowrap">
              <span className="underline decoration-2 underline-offset-[6px]">{city}</span>
              <span className="text-[0.45em] relative -top-[0.2em]" aria-hidden="true">▼</span>
              <select
                value={city}
                onChange={(e) => updateParam('city', e.target.value)}
                aria-label="Choose a city"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
              >
                {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </h1>
          <p className="text-white/75 text-lg mt-3 max-w-2xl">
            Holiday lights, weekend plans, and community events around {city}. Tap anything to see it on the map.
          </p>
        </div>
      </section>

      <div className="crandell-container pt-6">
        {/* Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-5">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="What to show">
            {VIEWS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                role="tab"
                aria-selected={view === key}
                onClick={() => updateParam('view', key)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  view === key ? 'bg-secondary text-white' : 'bg-card text-foreground border border-border hover:border-secondary'
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-card border border-border p-1" role="radiogroup" aria-label="How far">
              {SCOPES.map(({ key, label }) => (
                <button
                  key={key}
                  role="radio"
                  aria-checked={scope === key}
                  onClick={() => updateParam('scope', key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    scope === key ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label(city)}
                </button>
              ))}
            </div>
            {isAdmin && (
              <Button variant="brandBlue" size="sm" onClick={() => openEditor()}>
                <Plus /> Add event
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-xl md:text-2xl text-foreground font-normal">
            {VIEWS.find((v) => v.key === view)?.label}
            <span className="text-muted-foreground text-base ml-2">{viewSubtitle}</span>
          </h2>
          {!eventsQuery.isLoading && (
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {visible.length} {visible.length === 1 ? 'spot' : 'spots'}
            </span>
          )}
        </div>

        {eventsQuery.error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Couldn't load local events right now. Please refresh in a moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6">
            {/* Map first on phones, right column on desktop */}
            <div className="lg:order-2">
              <div className="lg:sticky lg:top-24">
                <EventsMap
                  events={visible}
                  selectedId={selectedId}
                  onSelect={selectFromMap}
                  center={cityCenter}
                  className="h-[340px] md:h-[420px] lg:h-[calc(100dvh-8rem)]"
                />
              </div>
            </div>

            <div className="lg:order-1 space-y-3">
              {eventsQuery.isLoading && (
                <div className="flex items-center justify-center py-20 text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading…
                </div>
              )}

              {!eventsQuery.isLoading && visible.length === 0 && (
                <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
                  <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="font-semibold text-foreground">Nothing listed {scope === 'city' ? `in ${city}` : `near ${city}`} yet</p>
                  {everywhereCount > 0 ? (
                    <Button variant="brandOutline" size="sm" className="mt-4" onClick={() => updateParam('scope', 'all')}>
                      See {everywhereCount} across the Valley
                    </Button>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-1">Check back soon, we add new things every week.</p>
                  )}
                </div>
              )}

              {visible.map((evt, i) => (
                <div id={`evt-${evt.id}`} key={evt.id} className="scroll-mt-28">
                  {view !== 'lights' && i > 0 && isLongRunning(evt) && !isLongRunning(visible[i - 1]) && (
                    <p className="crandell-eyebrow text-muted-foreground pt-4 pb-2">
                      Running all season · {visible.filter(isLongRunning).length}
                    </p>
                  )}
                  <EventCard
                    event={evt}
                    selected={evt.id === selectedId}
                    onSelect={setSelectedId}
                    onEdit={isAdmin ? openEditor : undefined}
                    distanceMiles={scope === 'city' ? null : evt._distance}
                  />
                </div>
              ))}

              <p className="text-xs text-muted-foreground pt-2">
                Dates and hours can change. Check the event's link before you head out. Know a display we're missing?{' '}
                <a href={`mailto:${TEAM.email}?subject=Happenings%20suggestion`} className="text-primary font-semibold hover:underline">
                  Tell us
                </a>.
              </p>
            </div>
          </div>
        )}
      </div>

      {isAdmin && (
        <EventEditorDialog
          open={editorOpen}
          onOpenChange={setEditorOpen}
          event={editing}
          defaultCity={city}
          onSaved={() => eventsQuery.refetch()}
        />
      )}
    </div>
  );
}
