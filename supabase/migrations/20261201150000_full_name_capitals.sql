-- Write the author name as Aime Serge UKOBIZABA on the referral-loop review.
-- Only changes the built-in spelling; an author list edited in the admin is left alone.
UPDATE public.research
   SET authors = '[{"name":"Aime Serge UKOBIZABA"}]'::jsonb
 WHERE slug = 'referral-loop-rwanda'
   AND authors = '[{"name":"Aime Serge Ukobizaba"}]'::jsonb;
