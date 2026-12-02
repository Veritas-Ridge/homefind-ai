// ============================================================================
// Local happenings: shared helpers for the Happenings page and the home teaser
// ----------------------------------------------------------------------------
// Events live in public.local_events (see the 20261202 migration). The team
// curates them from the Happenings page (admins see an editor). Dates are
// calendar dates in Arizona time, which never observes DST, so every window
// below is computed in America/Phoenix regardless of the visitor's timezone.
// ============================================================================

import { supabase } from '@/api/supabaseClient';

export const DEFAULT_CITY = 'Queen Creek';

// Map pin color and label per category. Keep labels short: they render as chips.
export const EVENT_CATEGORIES = {
  holiday_lights: { label: 'Holiday lights', color: '#C0392B', emoji: '🎄' },
  event:          { label: 'Event',          color: '#4F90B5', emoji: '📅' },
  market:         { label: 'Market',         color: '#2F7D4F', emoji: '🛍️' },
  family:         { label: 'Family',         color: '#C69A4A', emoji: '🎈' },
  music_arts:     { label: 'Music and arts', color: '#7C3AED', emoji: '🎵' },
  food_drink:     { label: 'Food and drink', color: '#B7791F', emoji: '🍽️' },
  sports:         { label: 'Sports',         color: '#12100D', emoji: '🏟️' },
};

export const categoryMeta = (key) => EVENT_CATEGORIES[key] || EVENT_CATEGORIES.event;

// Approximate city centers, used to center the map on the visitor's city and
// to sort "nearby" events when their own city has nothing on.
export const CITY_CENTERS = {
  'Queen Creek':    [33.2487, -111.6343],
  'San Tan Valley': [33.1911, -111.5282],
  'Gilbert':        [33.3528, -111.7890],
  'Mesa':           [33.4152, -111.8315],
  'Chandler':       [33.3062, -111.8413],
  'Tempe':          [33.4255, -111.9400],
  'Scottsdale':     [33.4942, -111.9261],
  'Phoenix':        [33.4484, -112.0740],
  'Glendale':       [33.5387, -112.1860],
  'Peoria':         [33.5806, -112.2374],
  'Surprise':       [33.6292, -112.3680],
  'Goodyear':       [33.4353, -112.3577],
  'Buckeye':        [33.3703, -112.5838],
  'Maricopa':       [33.0581, -112.0476],
  'Casa Grande':    [32.8795, -111.7574],
  'Apache Junction':[33.4150, -111.5496],
  'Florence':       [33.0314, -111.3873],
};

export const EAST_VALLEY_CENTER = [33.33, -111.75];

// ── Dates (Arizona time) ────────────────────────────────────────────────────

// Today's calendar date in Phoenix as YYYY-MM-DD.
export function todayInPhoenix(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

// Pure date math on YYYY-MM-DD strings (UTC noon avoids any off by one).
const toDate = (ymd) => new Date(`${ymd}T12:00:00Z`);
const toYmd = (d) => d.toISOString().slice(0, 10);
export const addDays = (ymd, n) => {
  const d = toDate(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return toYmd(d);
};
const weekday = (ymd) => toDate(ymd).getUTCDay(); // 0 Sun … 6 Sat

// "This week": today through the coming Sunday.
export function thisWeekRange(today = todayInPhoenix()) {
  const dow = weekday(today);
  return { start: today, end: addDays(today, dow === 0 ? 0 : 7 - dow) };
}

// "This weekend": Friday through Sunday. Mon to Thu looks ahead to the coming
// weekend; Fri to Sun is the current one (starting today, not in the past).
export function thisWeekendRange(today = todayInPhoenix()) {
  const dow = weekday(today);
  if (dow === 0) return { start: today, end: today };
  if (dow === 5 || dow === 6) return { start: today, end: addDays(today, 7 - dow) };
  return { start: addDays(today, 5 - dow), end: addDays(today, 7 - dow) };
}

// Does an event (start_date, optional end_date) overlap [start, end]?
export function overlaps(evt, { start, end }) {
  const evtEnd = evt.end_date || evt.start_date;
  return evt.start_date <= end && evtEnd >= start;
}

// Weekly events ("Every Friday", "Saturdays Dec 5, 12 and 19") span weeks but
// happen on specific days, so they sort with dated events, not seasonal ones.
const WEEKLY = /\b(every|each)\s+(mon|tue|wed|thu|fri|sat|sun)|\b(mon|tues|wednes|thurs|fri|satur|sun)days\b/i;

// Displays and seasonal attractions that run a week or more. Dated lists put
// these after one day and weekend events so specific happenings aren't buried.
export function isLongRunning(evt) {
  if (!evt.end_date || WEEKLY.test(evt.hours || '')) return false;
  return (toDate(evt.end_date) - toDate(evt.start_date)) / 864e5 >= 7;
}

export function isOngoing(evt, today = todayInPhoenix()) {
  return evt.start_date <= today && (evt.end_date || evt.start_date) >= today;
}

const fmtShort = (ymd) => toDate(ymd).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const fmtDay = (ymd) => toDate(ymd).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });

// Human date line: "Sat, Dec 5" or "Nov 27 to Dec 31".
export function formatEventDates(evt) {
  if (!evt.end_date || evt.end_date === evt.start_date) return fmtDay(evt.start_date);
  return `${fmtShort(evt.start_date)} to ${fmtShort(evt.end_date)}`;
}

export const formatRange = ({ start, end }) =>
  start === end ? fmtDay(start) : `${fmtShort(start)} to ${fmtShort(end)}`;

// ── Distance ────────────────────────────────────────────────────────────────

export function milesBetween([lat1, lon1], [lat2, lon2]) {
  const R = 3958.8;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const hasCoords = (e) =>
  e.latitude != null && e.longitude != null && !isNaN(e.latitude) && !isNaN(e.longitude);

export function directionsUrl(evt) {
  const q = evt.address || (hasCoords(evt) ? `${evt.latitude},${evt.longitude}` : evt.title);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
}

// ── Data ────────────────────────────────────────────────────────────────────

// Everything that hasn't ended yet. RLS only returns published rows to the
// public; admins also get drafts (is_published = false).
export async function fetchUpcomingEvents() {
  const today = todayInPhoenix();
  const { data, error } = await supabase
    .from('local_events')
    .select('*')
    .or(`end_date.gte.${today},and(end_date.is.null,start_date.gte.${today})`)
    .order('start_date', { ascending: true })
    .limit(500);
  if (error) throw error;
  return data || [];
}

// First city from the signed-in user's onboarding preferences, if any.
export async function fetchPreferredCity(userId) {
  if (!userId) return null;
  const { data } = await supabase
    .from('user_preferences')
    .select('cities')
    .eq('user_id', userId)
    .maybeSingle();
  const first = data?.cities?.find((c) => typeof c === 'string' && c.trim());
  return first ? first.trim() : null;
}

// Free geocoding through OpenStreetMap Nominatim (no key). Used only by the
// admin editor, one request per click, which is within their usage policy.
export async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${encodeURIComponent(address)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const [hit] = await res.json();
  if (!hit) return null;
  return { latitude: Number(Number(hit.lat).toFixed(6)), longitude: Number(Number(hit.lon).toFixed(6)) };
}
