-- Already applied to production: the SXS Christmas Cruise card links to the
-- organizer's route map instead of the DriveShare listing.
update public.local_events
set url = 'https://www.google.com/maps/d/viewer?mid=1qXHVMmSSaBOXjz0HBzEkSoMbYmbt3SU',
    description = 'A cruise of decorated side by sides and street legal off road vehicles, collecting items for military members overseas and toys for Toys for Tots. The route runs from ALA Applied Technologies on Pecos Rd through Queen Creek to CCV church at Ellsworth Rd and Via de Palmas. Tap Details for the route map.'
where title = 'Queen Creek SXS Christmas Cruise' and start_date = '2026-12-12';
