import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin } from 'lucide-react';
import { createPageUrl } from '@/utils';
import {
  categoryMeta, fetchUpcomingEvents, formatEventDates, overlaps, thisWeekendRange, todayInPhoenix,
} from '@/lib/localEvents';

// Home page strip: three things worth doing soon. Featured first, then this
// weekend, then whatever is next. Renders nothing if there's nothing to show
// (or the events table isn't reachable), so it can't break the home page.
export default function HappeningsTeaser() {
  const { data: events = [] } = useQuery({
    queryKey: ['local-events-teaser'],
    queryFn: fetchUpcomingEvents,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const picks = useMemo(() => {
    const weekend = thisWeekendRange(todayInPhoenix());
    const score = (e) => (e.is_featured ? 0 : overlaps(e, weekend) ? 1 : 2);
    return events
      .filter((e) => e.is_published !== false)
      .sort((a, b) => score(a) - score(b) || (a.start_date < b.start_date ? -1 : 1))
      .slice(0, 3);
  }, [events]);

  if (picks.length === 0) return null;

  return (
    <section className="bg-card py-12 md:py-16 border-b border-border">
      <div className="crandell-container">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
          <div>
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-2 font-semibold">Around town</p>
            <h2 className="text-foreground font-normal">What's happening this week</h2>
          </div>
          <Link to={createPageUrl('Happenings')} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
            See the map <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {picks.map((evt) => {
            const meta = categoryMeta(evt.category);
            return (
              <Link
                key={evt.id}
                to={`${createPageUrl('Happenings')}?city=${encodeURIComponent(evt.city)}&view=${evt.category === 'holiday_lights' ? 'lights' : 'all'}`}
                className="group rounded-xl border border-border p-5 hover:border-primary hover:shadow-md transition-all"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{ color: meta.color }}>
                  {meta.emoji} {meta.label}
                </p>
                <h3 className="text-lg font-semibold text-foreground leading-snug group-hover:text-primary">{evt.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{formatEventDates(evt)}</p>
                <p className="text-sm text-foreground mt-2 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {evt.city}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
