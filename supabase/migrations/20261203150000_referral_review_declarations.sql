-- Brings the referral-loop scoping review up to its 3 December 2026 version:
-- the author's affiliation (Independent Researcher; Founder, E-Vuzi Care) and the
-- named conflict-of-interest and funding statements. The numbers are unchanged.
-- Safe to run more than once, and each change only applies while the row still
-- holds the text this site first published (an admin edit is left alone).
UPDATE public.research
SET authors = '[{"name":"Aime Serge UKOBIZABA","affiliation":"Independent Researcher, Kigali, Rwanda; Founder, E-Vuzi Care"}]'::jsonb
WHERE slug = 'referral-loop-rwanda'
  AND authors = '[{"name":"Aime Serge UKOBIZABA"}]'::jsonb;

UPDATE public.research r
SET content = (
  SELECT jsonb_agg(
    CASE WHEN s->>'id' = 'limits' AND s->>'content' = 'This is a draft manuscript, not yet peer reviewed.

It was a rapid review: one reviewer, searches through a general web search tool rather than each database directly, and no protocol registered in advance. Some findings rest on abstracts, Kinyarwanda and French grey literature wasn''t searched, and several key studies come from Kigali or a few districts.

Absence of evidence is not evidence of absence: counter-referral data may exist in unpublished reports. The review declares a potential conflict of interest, because it was conceived alongside work on a referral-continuity initiative.

Next: re-run the search in the main databases, add a second reviewer and register a protocol before submitting to a journal.'
      THEN jsonb_set(s, '{content}', to_jsonb('This is a draft manuscript, not yet peer reviewed. Its references were last checked against publisher and PubMed records on 3 December 2026.

It was a rapid review: one reviewer, searches through a general web search tool rather than each database directly, and no protocol registered in advance. Some findings rest on abstracts, Kinyarwanda and French grey literature wasn''t searched, and several key studies come from Kigali or a few districts.

Absence of evidence is not evidence of absence: counter-referral data may exist in unpublished reports.

Conflict of interest: the author is the founder of E-Vuzi Care, an early-stage initiative exploring referral-continuity support for Rwanda''s community health system. At the time of writing it had no products deployed, no community or facility operations and no revenue, and it did not fund this review. The review received no specific grant from any funder.

Next: re-run the search in the main databases, add a second reviewer and register a protocol before submitting to a journal.'::text))
      ELSE s END
    ORDER BY i)
  FROM jsonb_array_elements(r.content) WITH ORDINALITY AS t(s, i)
)
WHERE r.slug = 'referral-loop-rwanda'
  AND jsonb_typeof(r.content) = 'array'
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(r.content) s
    WHERE s->>'id' = 'limits' AND s->>'content' = 'This is a draft manuscript, not yet peer reviewed.

It was a rapid review: one reviewer, searches through a general web search tool rather than each database directly, and no protocol registered in advance. Some findings rest on abstracts, Kinyarwanda and French grey literature wasn''t searched, and several key studies come from Kigali or a few districts.

Absence of evidence is not evidence of absence: counter-referral data may exist in unpublished reports. The review declares a potential conflict of interest, because it was conceived alongside work on a referral-continuity initiative.

Next: re-run the search in the main databases, add a second reviewer and register a protocol before submitting to a journal.'
  );
