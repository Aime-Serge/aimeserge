-- Say "business" rather than "small business" in stored content.
-- Swaps only these exact phrases, so the rest of any admin edit is kept. Safe to run more than once.

UPDATE public.profile
   SET bio = replace(bio, 'health, small business, climate', 'health, business, climate'), updated_at = now()
 WHERE bio LIKE '%health, small business, climate%';

UPDATE public.projects
   SET summary = replace(summary, 'small businesses', 'businesses')
 WHERE slug = 'dukaai' AND summary LIKE '%small businesses%';

UPDATE public.projects
   SET description = replace(description, 'Most small shops in Rwanda', 'Many shops in Rwanda')
 WHERE slug = 'dukaai' AND description LIKE '%Most small shops in Rwanda%';

UPDATE public.experiences
   SET description = replace(description, 'for small shops and', 'for shops and')
 WHERE description LIKE '%DukaAI%for small shops and%';
