-- Profile portrait
--
-- /images/profile.jpg is now Caleb's illustrated portrait (the file was
-- replaced; the path is the same, so no photo_url change is needed).
-- This updates the alt text and removes the case-study line that said the
-- slot held a nameplate graphic.
--
-- Only values that still match what earlier migrations wrote are touched, so
-- anything already edited in the CMS is left alone. Safe to run more than once.

update public.profiles
set photo_alt = 'Illustrated portrait of Caleb in round yellow-tinted glasses and a black hoodie'
where photo_url = '/images/profile.jpg'
  and photo_alt = 'NICKSON LABS nameplate with an N monogram';

update public.projects
set full_description = replace(
  full_description,
  E'\n- The photograph slot holds a nameplate graphic rather than a portrait, which is stated here rather than passed off as a photo.',
  ''
)
where slug = 'nickson-labs-portfolio'
  and position('nameplate graphic' in full_description) > 0;
