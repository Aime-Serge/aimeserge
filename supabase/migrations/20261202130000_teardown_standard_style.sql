-- Show the SokoTrust product teardown like the other research: a published
-- summary, with no PDF download. Only changes the row as first added, so
-- later edits in the admin are kept. Safe to run more than once.
UPDATE public.research
SET status = 'published',
    pdf_url = NULL,
    category = 'Product management · Product teardown'
WHERE slug = 'sokotrust-product-teardown'
  AND status = 'case_study';
