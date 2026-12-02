-- Already applied to production: Arizona Christmas Dash 5K and Merry Mile,
-- from the organizer's flyer (registration link from its QR code).
insert into public.local_events
  (title, category, city, venue_name, address, latitude, longitude, start_date, end_date, hours, cost, description, url, is_published)
select 'Arizona Christmas Dash 5K and Merry Mile', 'sports', 'Queen Creek', 'Horseshoe Park & Equestrian Centre',
  '20464 E Riggs Rd, Queen Creek, AZ 85142', 33.2219, -111.6427,
  date '2026-12-05', null,
  'Saturday. Check in 7:30 AM; 5K starts 8 AM, Merry Mile starts 8:30 AM',
  'Merry Mile $15 (race bib and Fit Expo admission); 5K $30 (bib, personalized finisher medal, finisher patch and Fit Expo admission)',
  'A self timed holiday trail run and walk presented by Manu Fit Fest, with event partner Fleet Feet. Uneven terrain, all paces welcome: run, jog or walk. Register online before you go.',
  'https://www.zeffy.com/en-US/ticketing/christmas-fit-fest-5k-run', true
where not exists (
  select 1 from public.local_events e where e.title = 'Arizona Christmas Dash 5K and Merry Mile' and e.start_date = date '2026-12-05'
);
