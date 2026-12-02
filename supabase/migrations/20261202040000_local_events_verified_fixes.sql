-- ============================================================================
-- Local happenings: corrections after verification (Dec 2, 2026)
-- ----------------------------------------------------------------------------
-- Already applied to production. SXS Cruise gets its DriveShare listing and
-- the route from the organizer's map; Loop of Lights Santa is "most weekends";
-- food trucks removed where no 2026 source lists them; Arizona Christmas
-- Lights wording matches its site; ZooLights uses the zoo's event URL.
-- ============================================================================

update public.local_events set
  venue_name = 'ALA Applied Technologies (staging); ends at CCV on Ellsworth and Via de Palmas',
  hours = 'Saturday. Staging and raffle from 2 PM; the cruise departs at 6 PM',
  description = 'A cruise of decorated side by sides and street legal off road vehicles, collecting items for military members overseas and toys for Toys for Tots. The route runs from ALA Applied Technologies on Pecos Rd through Queen Creek to CCV church at Ellsworth Rd and Via de Palmas.',
  url = 'https://events.driveshare.com/events/fbe69bc9-e3fa-4e3e-b1a5-995ba3e37b38'
where title = 'Queen Creek SXS Christmas Cruise' and start_date = '2026-12-12';

update public.local_events set
  address = '3015 E Warner Rd, Ste 100, Gilbert, AZ 85296',
  cost = 'Adults $12.95, children $9.95 plus tax; drone show nights (Dec 18 to 23) $17.95 adults, $14.95 children; free parking',
  description = 'A walk through display with more than 2 million lights on 2.5 acres. A portion of proceeds supports the community and local veterans. New this year: a Christmas drone show on select nights Dec 18 to 23. Open Christmas Eve.'
where title = 'Arizona Christmas Lights' and start_date = '2026-12-04';

update public.local_events set
  hours = 'Nightly after dark; the last night, Dec 31, is 5:30 to 10 PM. Santa and Mrs. Claus are out most weekends Dec 5 to Dec 20 (check Facebook for exact nights)',
  description = 'The big San Tan Valley neighborhood loop with more than 110 homes, just south of Ellsworth Elementary. It''s a walk, not a drive: roads may be closed to cars except for residents and accessible access. Park at Ellsworth Elementary or along the outskirts.'
where title = 'Loop of Lights (Pecan Creek South)' and start_date = '2026-12-01';

update public.local_events set
  description = 'Queen Creek''s tree lighting with Santa photos, letters to Santa, music, ornament and garland decorating at Santa''s Workshop, and a scavenger hunt for hidden popsicle Christmas trees.'
where title = 'QC Hometown Christmas Tree Lighting' and start_date = '2026-12-04';

update public.local_events set
  description = 'A holiday vendor market and trade days with Santa for limited hours, a kids zone, a petting zoo and family activities.'
where title = 'Queen Creek Cowboy Christmas and Trade Days' and start_date = '2026-12-19';

update public.local_events set url = 'https://www.phoenixzoo.org/events/zoolights'
where title = 'ZooLights' and start_date = '2026-11-25';
