-- 1. Sharper homepage headline. Only replaces the previous built-in text,
--    so a headline edited in the admin is left alone.
UPDATE public.profile
   SET headline = 'I research the risks that hold people back, then lead and build the products that reduce them.',
       updated_at = now()
 WHERE id = 1
   AND headline = 'I find and understand the risks that hold people back, research around them, and build technology that fixes them.';

-- 2. SokoTrust on the resume: Founder & Product Manager.
INSERT INTO public.organizations (name)
SELECT 'SokoTrust' WHERE NOT EXISTS (SELECT 1 FROM public.organizations WHERE lower(name) = lower('SokoTrust'));

INSERT INTO public.experiences (company_id, title, employment_type, location, location_type, start_date, end_date, description, skills_used)
SELECT (SELECT id FROM public.organizations WHERE lower(name) = lower('SokoTrust') ORDER BY created_at LIMIT 1),
       'Founder & Product Manager', 'FULL_TIME', 'Kigali, Rwanda', 'ON_SITE', '2026-12-01', NULL,
       'Founded SokoTrust, which lets bean cooperatives sell graded harvest straight to Kigali buyers, with a 20% mobile money deposit so both sides can trust the deal. I lead product: I led the pivot to SokoTrust, designed the USSD, mobile money and SMS flow for basic phones, and planned the pilot that tests our riskiest assumption first.',
       '{}'::text[]
WHERE NOT EXISTS (
  SELECT 1 FROM public.experiences e JOIN public.organizations o ON o.id = e.company_id
   WHERE lower(o.name) = 'sokotrust'
);

-- 3. The SokoTrust project shows the same role (unless already edited in the admin).
UPDATE public.projects SET role = 'Founder & Product Manager'
 WHERE slug = 'sokotrust' AND role = 'Product Manager & Software Engineer';
