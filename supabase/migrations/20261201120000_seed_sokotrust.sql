-- Add SokoTrust (trusted bean sales with a mobile money deposit, concept stage) as a featured project.
-- Safe to run more than once: an existing row (e.g. edited in the admin) is left alone.

INSERT INTO public.projects (
  slug, title, tagline, role, summary, description, tools, features, category,
  url, images, is_visible, is_current, start_date, end_date, contributors,
  association, featured, sort_order
) VALUES (
  'sokotrust',
  'SokoTrust',
  'Bean cooperatives in Rwanda sell graded harvest straight to Kigali buyers, and a 20% mobile money deposit makes both sides trust the deal.',
  'Product Manager & Software Engineer',
  'A trust layer for farm sales: the buyer commits with a deposit before the beans leave the store, and pays the rest only when the delivery matches the grade. Sellers need only a basic phone.',
  $sk$The problem: Rwanda harvested about 474,000 tonnes of beans in 2025 (NISR), and prices in Kigali have often been double those in other regions (MINAGRI eSoko data, 2019–20). Yet cooperatives still sell at the farm gate, at the trader's price. Prices are already public, so price information isn't what's missing. Trust is. In our interviews, buyers feared paying for quality they couldn't inspect, and sellers had been let down by late or failed digital payments.

What we designed: a cooperative's sales manager lists a graded lot from a basic phone by USSD: crop, weight, grade and pickup date, with no internet needed. A buyer in Kigali, such as a school canteen, restaurant or food processor, reserves it by paying a 20% deposit with MTN Mobile Money, and the cooperative gets an SMS straight away: a real buyer has committed. On delivery, if the beans match the grade, the buyer pays the other 80%. If not, the balance is held and the problem is resolved within 24 hours.

Built responsibly: SokoTrust doesn't replace eSoko or mobile money. It uses them and adds the one thing missing, a guarantee for both sides. Sellers use USSD and SMS, in Kinyarwanda by default. Nobody is charged by mistake: if a payment fails, the lot is released after 10 minutes and nothing is taken. Farmers pay nothing; buyers pay a 2% fee only on deliveries they accept.

My role: I led the pivot to SokoTrust and designed the USSD, mobile money and SMS flow, with Adejumo Kemisola Esther leading the research and interviews.

Status: early, and honest about it. So far: two interviews (one buyer, one farmer), concept screens, a clickable prototype, and pilot and test plans. The riskiest assumption is that buyers will pay a deposit for a lot graded by the cooperative without visiting the farm. The next step tests exactly that, by hand, before we build more: a two-week WhatsApp pilot with one cooperative and five buyers, aiming for two of the five to pay a deposit. Our market size and earnings figures are assumptions until the pilot replaces them with real data. We are also looking for a mentor from Rwanda's cooperative or agri-trade sector.$sk$,
  ARRAY[
    'USSD',
    'SMS',
    'MTN Mobile Money',
    'Figma (clickable prototype)',
    'User research'
  ],
  ARRAY[
    'Sellers list a graded lot from a basic phone, by USSD',
    'Buyers reserve with a 20% mobile money deposit',
    'The rest is paid only when the delivery matches the grade',
    'Disputes resolved within 24 hours, with the balance held',
    'Failed payments release the lot; nobody is charged by mistake',
    'Kinyarwanda by default; farmers pay nothing'
  ],
  'Agritech · Fintech',
  'https://spout-smooth-79460394.figma.site',
  ARRAY[
    '/uploads/sokotrust-thumbnail.svg'
  ],
  TRUE, TRUE,
  '{"month":"","year":"2026"}'::jsonb,
  NULL,
  ARRAY[
    'Aime Serge UKOBIZABA',
    'Adejumo Kemisola Esther'
  ],
  'Team Hallelujah Stars · Investor pitch',
  TRUE, 6
)
ON CONFLICT (slug) DO NOTHING;

-- Keep the order: E-Vuzi CarePath 5, SokoTrust 6, Second Look 7, this portfolio site 8.
UPDATE public.projects SET sort_order = 8
 WHERE slug = 'professional-portfolio-ai-platform' AND sort_order = 7;
UPDATE public.projects SET sort_order = 7
 WHERE slug = 'second-look' AND sort_order = 6;
