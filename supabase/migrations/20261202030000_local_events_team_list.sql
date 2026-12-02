-- ============================================================================
-- Local happenings: the team's December list (Dec 2, 2026)
-- ----------------------------------------------------------------------------
-- Dates, times and details supplied by the team. Ten events already on the
-- page get the team's wording; three are new (Arizona Christmas Lights,
-- Agritopia lights, Queen Creek SXS Christmas Cruise). Agritopia has no
-- posted 2026 hours, so none are shown. Safe to re-run.
-- ============================================================================

-- ── Updates to events already listed ────────────────────────────────────────
update public.local_events set
  hours = 'Nightly after dark; the last night, Dec 31, is 5:30 to 10 PM. Santa is out on weekends Dec 5 to Dec 20',
  cost = 'Free to walk',
  description = 'The big San Tan Valley neighborhood loop with more than 110 homes, just south of Ellsworth Elementary. It''s a walk, not a drive: roads are barricaded for walkers. Park at Ellsworth Elementary or along the outskirts.'
where title = 'Loop of Lights (Pecan Creek South)' and start_date = '2026-12-01';

update public.local_events set
  hours = '5:30 to 9 PM nightly',
  cost = '$5 online, $10 at the gate as space allows; kids 3 and under free',
  description = 'Walk the light trail around the preserve''s ponds.'
where title = 'Riparian After Dark' and start_date = '2026-12-11';

update public.local_events set
  hours = 'Gates open 5:30 PM; close 9:30 PM Sun to Thu and 10 PM Fri and Sat. Santa photos Dec 4 to 6, Dec 11 to 13 and Dec 18 to 23',
  cost = '$15 per person'
where title = 'Vertuccio Farms Christmas Fest' and start_date = '2026-12-04';

update public.local_events set
  title = 'Mesa Temple Christmas Lights',
  hours = 'Nightly 5 to 10 PM. Nativity Exhibit also open Tue and Thu 11 AM to 1 PM',
  cost = 'Free',
  description = 'Lights on the temple grounds at 101 S LeSueur. The International Nativity Exhibit, with more than 200 nativities, runs at the Mesa Temple Visitors Center, 455 E Main St, on the same dates and hours. Source: Mesa Temple Events.',
  url = 'https://mesatemple.org/christmas/'
where title in ('Mesa Arizona Temple Christmas Lights', 'Mesa Temple Christmas Lights') and start_date = '2026-11-27';

update public.local_events set
  title = 'Chandler Tumbleweed Tree Lighting',
  hours = '4:30 to 9 PM; tree lighting follows the Parade of Lights at about 8 PM',
  cost = 'Free'
where title in ('Tumbleweed Tree Lighting and Parade of Lights', 'Chandler Tumbleweed Tree Lighting') and start_date = '2026-12-05';

update public.local_events set
  title = 'Tempe Fantasy of Lights Boat Parade',
  hours = '4 to 9 PM; boat parade 7 PM, fireworks 8:15 PM',
  cost = 'Free'
where title in ('Fantasy of Lights Boat Parade', 'Tempe Fantasy of Lights Boat Parade') and start_date = '2026-12-12';

update public.local_events set
  title = 'ZooLights',
  hours = 'Nightly 5:30 to 10:30 PM',
  cost = 'General $35, members $30; kids 2 and under free'
where title in ('ZooLights at the Phoenix Zoo', 'ZooLights') and start_date = '2026-11-25';

update public.local_events set
  hours = 'Friday, 6 to 8 PM',
  description = 'Queen Creek''s tree lighting with Santa photos, letters to Santa, music, Santa''s Workshop, a scavenger hunt and food trucks.'
where title = 'QC Hometown Christmas Tree Lighting' and start_date = '2026-12-04';

update public.local_events set
  hours = 'Saturday, 10 AM',
  description = 'This year''s theme is Tinsel Town Christmas. The parade runs down Ellsworth Rd; best viewing is south of Victoria Ln.'
where title = 'QC Hometown Christmas Parade' and start_date = '2026-12-05';

update public.local_events set
  hours = '10 AM to 6 PM Saturday and Sunday',
  cost = 'Free admission and free parking',
  description = 'A holiday vendor market and trade days with Santa for limited hours, a kids zone, a petting zoo, food trucks and family activities.'
where title = 'Queen Creek Cowboy Christmas and Trade Days' and start_date = '2026-12-19';

-- ── New events ──────────────────────────────────────────────────────────────
insert into public.local_events
  (title, category, city, venue_name, address, latitude, longitude,
   start_date, end_date, hours, cost, description, url, is_featured, is_published)
select v.* from (values
  ('Arizona Christmas Lights', 'holiday_lights', 'Gilbert', 'Valor Christian Center',
   '3015 E Warner Rd, Gilbert, AZ 85296', 33.3347, -111.7253,
   '2026-12-04'::date, '2026-12-27'::date,
   '6 to 9:30 PM Sun to Thu; 6 to 10 PM Fri and Sat. Closed Dec 7, 8, 14, 15 and 25',
   'Adults $12.95, children $9.95; drone show nights (Dec 18 to 23) $17.95 adults, $14.95 children; free parking',
   'A walk through display with more than 2 million lights on 2.5 acres. Proceeds support local veterans. New this year: a Christmas drone show on select nights Dec 18 to 23.',
   'https://arizonachristmaslights.com/', false, true),
  ('Agritopia Christmas Lights', 'holiday_lights', 'Gilbert', 'Agritopia neighborhood and the Epicenter at Agritopia',
   'Higley Rd and Ray Rd, Gilbert, AZ 85296', 33.3255, -111.7286,
   '2026-12-01'::date, '2026-12-31'::date,
   'Evenings in December. See the Town of Gilbert Holiday Lights Map for 2026 details',
   'Free to stroll',
   'Stroll the decorated neighborhood and the Epicenter at Agritopia, near Higley and Ray. The pin marks the neighborhood.',
   'https://www.agritopia.com/', false, true),
  ('Queen Creek SXS Christmas Cruise', 'event', 'Queen Creek', 'Staging at 7729 E Pecos Rd, Mesa; the cruise runs through Queen Creek',
   '7729 E Pecos Rd, Mesa, AZ 85212', 33.2832, -111.6669,
   '2026-12-12'::date, null::date,
   'Saturday. Staging begins 2 PM; the cruise departs 6 PM',
   null,
   'A cruise of decorated side by sides and street legal off road vehicles. It collects items for military members overseas and toys for Toys for Tots, with a raffle before the cruise.',
   null, false, true)
) as v(title, category, city, venue_name, address, latitude, longitude,
       start_date, end_date, hours, cost, description, url, is_featured, is_published)
where not exists (
  select 1 from public.local_events e
  where e.title = v.title and e.start_date = v.start_date
);
