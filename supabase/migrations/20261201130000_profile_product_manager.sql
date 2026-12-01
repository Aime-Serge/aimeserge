-- Add "product manager" to the homepage intro (bio).
-- Only replaces the previous built-in text: a bio already edited in the admin is left alone.
-- Safe to run more than once.

UPDATE public.profile
   SET bio = 'I''m Aime Serge, a founder, product manager and software engineer in Kigali. I study real problems in health, small business, climate and online safety, and lead them from idea to safe, simple products for communities, people and organisations.',
       updated_at = now()
 WHERE id = 1
   AND bio = 'I''m Aime Serge, a software engineer and founder in Kigali. I study real problems in health, small business, climate and online safety, and turn what I learn into safe, simple tools for communities, people and organisations.';
