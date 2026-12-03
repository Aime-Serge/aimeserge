import type { ResearchPaper } from "./types";

/*
 * Research shown until papers are managed in Admin → Research (and the
 * fallback if the database can't be reached). Plain-language summaries;
 * every number comes from the manuscript and the sources it cites.
 */

export const fallbackResearch: ResearchPaper[] = [
  {
    id: "referral-loop-rwanda",
    slug: "referral-loop-rwanda",
    title: "Closing the Referral Loop: Community-to-Facility Referral and Counter-Referral Continuity in Rwanda's Primary Health Care System, 2015–2025",
    abstract:
      "When a community health worker in Rwanda sends a patient to a health centre or hospital, does anyone tell them what happened next? This scoping review of 45 sources from 2015–2025 follows a referral through six handoffs. Sending patients to care is well documented and largely digital. The return journey, where the facility reports back and the community health worker follows up, is almost unmeasured: in the only multi-facility audit, 3.9% of counter-referral fields were filled in, and no study followed a community referral from start to finish.",
    pdfUrl: "",
    tags: ["health", "referral", "community health workers", "digital health", "Rwanda", "scoping review"],
    views: 0,
    downloads: 0,
    createdAt: "2026-11-16",
    authors: [{ name: "Aime Serge UKOBIZABA", affiliation: "Independent Researcher, Kigali, Rwanda; Founder, E-Vuzi Care" }],
    publicationDate: "2026-11-16",
    category: "Health · Scoping review",
    language: "en",
    citations: 0,
    status: "in_progress",
    assets: [],
    content: [
      {
        id: "why",
        order: 1,
        title: "Why it matters",
        content:
          "Rwanda's health care starts in the village. Between 58,000 and 60,000 community health workers (CHWs) spot danger signs and send patients to a health post, health centre or hospital.\n\nRwanda's own referral guidelines (2020) say a referral is only complete when the facility sends the result and a care plan back to whoever made the referral. This return message is called a counter-referral. Without it, the CHW can't follow the patient up at home.\n\nWhen referrals break down, people die. In a national audit of 987 maternal deaths (2009–2013), failures in services were the main factor in 61% of cases. Yet no one had brought together what is known about whether Rwanda's referral loops actually close.",
      },
      {
        id: "how",
        order: 2,
        title: "What the review did",
        content:
          "A rapid scoping review (Arksey and O'Malley method, reported with PRISMA-ScR) of studies, government documents and reports from 2015 to 2025.\n\nIt splits a referral into six handoffs:\n1. Forward: the CHW decides to refer (H1), the referral is sent (H2), the patient arrives (H3).\n2. Return: the facility records the outcome (H4), sends it back (H5), and the CHW follows up (H6).\n\nThe loop counts as closed only when the last step is recorded. Each finding was given a confidence rating (high, moderate or low) based on how strong the study design was.\n\n45 sources were included, 23 of them Rwandan studies.",
      },
      {
        id: "forward",
        order: 3,
        title: "Finding 1: sending patients is well covered",
        content:
          "The forward journey is the best-documented and most improved part.\n\n• A digital screening tool built into the CHWs' electronic record (d-IDS) helped CHWs treat more people at home: 55.1% of 3,060 people screened were managed in the community, and referrals fell by 24.2%.\n• SMS reporting (RapidSMS) only increased service use where it came with training, supervision and equipment.\n• Distance, cost, time and insurance delayed care at every level. For example, a trip of more than 90 minutes from health centre to hospital was linked to worse newborn outcomes.",
      },
      {
        id: "return",
        order: 4,
        title: "Finding 2: the return journey is almost unmeasured",
        content:
          "This is where the evidence, and the system, are weakest.\n\n• In 2,304 referral letters from 11 Kigali facilities (2019–2021), the referring section of the standard form was 83.3% complete, but the counter-referral section only 3.9%.\n• Only 4 of 13 facilities fed findings from maternal and newborn death reviews back to communities, and none tracked whether their recommendations were carried out.\n• No study measured whether a CHW received and acted on a care plan after a patient's facility visit.\n\nWhy: each level has its own record system (community, health centre and hospital), and they don't yet pass referral results between each other. CHWs are volunteers with heavy workloads, and incentives reward the number of referrals, not closing the loop.",
      },
      {
        id: "change",
        order: 5,
        title: "What should change",
        content:
          "1. Measure it. Define a standard \"referral-loop closure rate\": the share of referrals where the facility outcome and the counter-referral reach the referring level within a set time, such as 7 days for urgent cases and 30 for chronic ones.\n2. Connect the records. Give each referral one ID shared by the community, health-centre and hospital systems, using the national FHIR standard, so closure can be counted automatically.\n3. Reward closure, not just volume, in performance incentives.\n4. Extend the feedback used in death reviews to everyday referrals.\n\nThe review also proposes a three-phase study: a baseline audit linking records across levels, interviews and time–motion observation to find root causes, and a trial of a loop-closure strategy.",
      },
      {
        id: "limits",
        order: 6,
        title: "Limits and status",
        content:
          "This is a draft manuscript, not yet peer reviewed. Its references were last checked against publisher and PubMed records on 3 December 2026.\n\nIt was a rapid review: one reviewer, searches through a general web search tool rather than each database directly, and no protocol registered in advance. Some findings rest on abstracts, Kinyarwanda and French grey literature wasn't searched, and several key studies come from Kigali or a few districts.\n\nAbsence of evidence is not evidence of absence: counter-referral data may exist in unpublished reports.\n\nConflict of interest: the author is the founder of E-Vuzi Care, an early-stage initiative exploring referral-continuity support for Rwanda's community health system. At the time of writing it had no products deployed, no community or facility operations and no revenue, and it did not fund this review. The review received no specific grant from any funder.\n\nNext: re-run the search in the main databases, add a second reviewer and register a protocol before submitting to a journal.",
      },
    ],
  },
  {
    id: "health-service-delays-africa",
    slug: "health-service-delays-africa",
    title: "Waiting to Be Treated: Delays in Health Service Delivery in Rwanda, East Africa and Across Africa",
    abstract:
      "Across Africa, the gap between needing care and getting it is often counted in hours at the clinic, days for a lab result, weeks for a diagnosis and months for cancer treatment. This evidence review follows that gap through Rwanda, East Africa and the continent. In Rwanda, measured outpatient visits last 3.5 to 4.4 hours, and at one hospital 94% of the visit was spent waiting. Uganda, Tanzania, Kenya and Ethiopia show the same pattern. The most dangerous delays happen where patients can't see them: in diagnosis, referral and waiting for a hospital bed. Some delays come from how services are organised and can be fixed cheaply; others come from too few staff, medicines and money. Almost no one measures them routinely, so the first step is to measure.",
    pdfUrl: "",
    tags: ["health", "waiting time", "patient flow", "three delays", "referral", "emergency care", "health workforce", "digital health", "Rwanda", "East Africa", "evidence review"],
    views: 0,
    downloads: 0,
    createdAt: "2026-11-28",
    authors: [{ name: "Aime Serge UKOBIZABA" }],
    publicationDate: "2026-11-28",
    category: "Health · Evidence review",
    language: "en",
    citations: 0,
    status: "in_progress",
    assets: [],
    content: [
      {
        id: "why",
        order: 1,
        title: "Why it matters",
        content:
          "Health coverage is usually judged by whether people can use services and afford them. A third question is rarely tracked: does care arrive in time?\n\nA woman who reaches hospital after 24 hours of labour, a breast lump biopsied four months after it was first shown to a doctor, a patient who leaves a clinic after five hours without his medicines: each was \"seen\", but none got timely care.\n\nThis matters because poor-quality care, of which delay is a central part, now kills more people than lack of access. Of 8.6 million deaths a year from treatable conditions in low- and middle-income countries, 5.0 million were among people who reached the health system but received poor-quality care, compared with 3.6 million who never used care at all.",
      },
      {
        id: "how",
        order: 2,
        title: "What the review did",
        content:
          "A narrative evidence review of peer-reviewed studies, systematic reviews, government and WHO sources, and clearly labelled grey literature, with evidence current to 28 November 2026. It asks where delays happen, how large they are, what causes them, what they cost, and what has reduced them.\n\nIt extends the classic \"Three Delays\" model (deciding to seek care, reaching care, receiving care) so that each step can be timed:\n1. Deciding to seek care\n2. Reaching care\n3. Inside the facility: (a) entry and registration, (b) seeing a clinician, (c) tests and results, (d) getting medicines or treatment\n4. Moving between levels of care: referral, waiting for a bed, results back to the patient\n\nFinancing and information systems affect every step. Each source is graded: peer-reviewed, official, thesis or preprint, or news.",
      },
      {
        id: "rwanda",
        order: 3,
        title: "Rwanda: high coverage, long journeys",
        content:
          "Rwanda's gains are real: community-based health insurance (Mutuelle de Santé) covers more than 88% of people, and maternal and child deaths keep falling. But the binding constraint is people: about one health worker per 1,000 population in 2024, against a WHO benchmark of 4.45. The 4x4 Reform aims to quadruple the workforce by 2028.\n\nTimed outpatient visits:\n• Rural health centres (Rwamagana, 2024): 211 minutes on average.\n• District hospital (Remera Rukoma): longest waits at the pharmacy (104 minutes) and the cashier (81), after the doctor had already decided.\n• Rural teaching hospital (Butaro, 2025, unpublished thesis): a median of 264 minutes, 94% of it waiting. 29 patients were already queuing before 6:30 a.m., and over a third needed a second consultation, so queued twice.\n\nBeyond the queue:\n• In the main referral hospital's emergency department, critically ill patients stayed a median of 31 hours, 23 of them waiting for a bed.\n• Paper referral forms were only 58.8% complete.\n• Ambulance crews' biggest problem was finding the patient.\n• Electronic records are spreading fast (e-Ubuzima launched in October 2025), but connectivity, computers and power remain barriers.",
      },
      {
        id: "east-africa",
        order: 4,
        title: "East Africa: the same pattern",
        content:
          "Wherever patient journeys are timed from start to finish, waiting takes most of the visit:\n• Uganda: a median of 346 minutes at Mulago's assessment centre, 95% of it waiting. In Mbale, patients waited an hour for a consultation lasting 3.7 minutes.\n• Tanzania: a referral hospital cut waits from about six hours to about 3.3 hours with appointment blocks, electronic records and stewards. Patients in Moshi waited a median of 40 days to hear an HIV viral-load result the clinic already had.\n• Kenya: routine lab results took 21.5 hours to reach the doctor. When the national insurer paid claims late (at least KSh 26.87 billion owed to county facilities by March 2026), stock ran out and patients were turned away.\n• Ethiopia: patients spent 86% of their outpatient time waiting, and an estimated 45% of tuberculosis patients faced a delayed diagnosis.\n\nThe bottleneck moves between registration, consultation, tests, payment and pharmacy, depending on which step has the least capacity that day.",
      },
      {
        id: "africa",
        order: 5,
        title: "Across Africa: delays that cost lives",
        content:
          "• Diagnosis takes weeks and months, not hours. In low-income countries, the median tuberculosis delay is 28 days for the patient and 14 days for the health system. In one breast-cancer cohort, 74% of women waited three months or more for a diagnosis, mostly after they had already seen a provider.\n• Faster tests help, but not on their own: near point-of-care viral-load testing cut the time to return results from 68 days to 6, but treatment did not speed up as much.\n• Emergency care: median emergency-department mortality was 3.4% in sub-Saharan Africa, against 1.8% across all 59 countries studied.\n• Workforce: Africa has 5.72 million health workers, about 46% of what it needs, while about 943,000 trained health workers were unemployed in 2024.\n• Medicines: in eight countries, fewer than 1% of facilities had all 24 priority medicines for women and children.\n• Records: only 20% of assessed African countries reported digital patient records. Almost none publish waiting times.\n• Cost of waiting: in Ghana, each extra hour of expected waiting made people 17% less likely to seek care, so long queues push patients to come later and sicker.",
      },
      {
        id: "causes",
        order: 6,
        title: "Why delays happen",
        content:
          "Seven root causes, which usually act together:\n1. Everyone arrives at once: queues before opening, with morning arrivals waiting far longer.\n2. Repeated steps: registration, photocopying, paying before and after, queuing again after tests.\n3. Too few clinicians for the demand.\n4. Tests that leave the patient's sight: most lab delay is in moving samples and results, not in the analysis.\n5. Missing medicines and supplies.\n6. Fragile handovers: paper referrals, ambulances that can't find patients, emergency patients waiting for beds.\n7. Payment friction: cashier queues, insurance checks, late claims.\n\nSome of these are process problems that reorganisation can fix; others are capacity shortages that need staff, equipment and money. Mixing them up leads either to blaming staff for structural shortages or to buying technology for what is really a staffing problem. And the most dangerous delays (in diagnosis and referral) are the ones patients and managers never see.",
      },
      {
        id: "solutions",
        order: 7,
        title: "What reduces delay, and how to measure it",
        content:
          "What has worked in African settings:\n• Packages beat single fixes: Tanzania's combined reforms nearly halved waits, while an appointment system alone in Cape Town did not shorten them.\n• Structured triage in a rural Ugandan hospital cut waits without extra resources.\n• Emergency-medicine training at Rwanda's main referral hospital was associated with a 43% lower likelihood of death, though patients still wait a long time for beds.\n• Process change has a ceiling: once queues are organised, what remains is a shortage of capacity.\n\nThe review proposes a standard set of timeliness indicators, starting with Rwanda's national electronic records: arrival to first contact, total visit time, share of time spent waiting, lab result time, prescription to medicine in hand, payment time, referral time, emergency-department stay and patients who leave before care is complete. Two rules: capture times automatically from everyday digital work rather than extra data entry, and record a reason for every delay, so process failures can be told apart from capacity gaps.",
      },
      {
        id: "limits",
        order: 8,
        title: "Limits and status",
        content:
          "This is a narrative review, not a full systematic review, and it is not yet peer reviewed.\n\n• Most timing studies come from single, public facilities, so the figures show the shape and scale of the problem, not national averages.\n• Studies define \"waiting time\" differently, so numbers can't always be compared directly.\n• Several East African figures are a decade or more old, and some sources are theses, preprints or news reports; each is labelled as such.\n• Private, mental-health and children's care are rarely measured.\n\nResearch still needed: standard multi-facility timing studies in Rwanda, the diagnostic journey for conditions like tuberculosis and cancer, whether national electronic records actually shorten visits, and what waiting costs patients, by income.",
      },
    ],
  },
  {
    id: "climate-trends-east-africa",
    slug: "climate-trends-east-africa",
    title: "Interpretable analysis of climate trends in East Africa, 2000–2025, with a 2026 update",
    abstract:
      "Most farms in East Africa depend on rain, so they are exposed to both rising heat and unreliable rainfall. This study looks at 26 years of public data for Burundi, Ethiopia, Kenya, Rwanda, Tanzania and Uganda. The region warmed by 0.33 °C per decade, every country warmed significantly, and 2024 and 2025 were the warmest years. Rainfall did not trend up or down, but its year-to-year swings grew by about a third. Fossil CO₂ per person nearly doubled, mostly because incomes and populations grew, yet it is still about 4% of the world average. In 2026 a strong El Niño pushed July–September temperatures 1.27 °C above normal. For farmers, the growing risk is less a drier climate than a less reliable one.",
    pdfUrl: "",
    tags: ["climate", "East Africa", "Rwanda", "rainfall", "temperature", "El Niño", "CO₂ emissions", "agriculture", "open data", "reproducible research"],
    views: 0,
    downloads: 0,
    createdAt: "2026-11-16",
    authors: [{ name: "Aime Serge UKOBIZABA", affiliation: "Independent Scholar, Rwanda" }],
    publicationDate: "2026-11-16",
    category: "Climate · Data analysis",
    language: "en",
    citations: 0,
    status: "in_progress",
    assets: [],
    content: [
      {
        id: "why",
        order: 1,
        title: "Why it matters",
        content:
          "Most East African farms are rain-fed and planted around two rainy seasons: the long rains (March–May) and the short rains (October–December). A season that starts late or ends early can cut a harvest even when the year's total rainfall looks normal.\n\nConditions are swinging fast. The October–December 2025 short rains were among the driest on record in parts of eastern Kenya, south-eastern Ethiopia and southern Somalia. A year later, the region faces one of the strongest El Niño events since 1950.\n\nGlobal models describe the big picture well, but a student, a district planner or a farmers' cooperative can rarely check how a regional number was produced. This study was built so that they can.",
      },
      {
        id: "how",
        order: 2,
        title: "What the study did",
        content:
          "It asked four questions, each with a hypothesis tested against the data:\n1. How fast has temperature risen, and where does 2026 stand?\n2. Has rainfall changed?\n3. Can next year's temperature be forecast?\n4. What drove the growth in fossil CO₂ emissions?\n\nData: temperature and rainfall from Copernicus ERA5 (country averages processed by Our World in Data) and emissions, population and income from the Global Carbon Project via Our World in Data. Every file was downloaded twice and the copies matched exactly.\n\nMethods: robust trend tests (Mann–Kendall with Theil–Sen slopes and 95% confidence intervals), a correction for running many tests at once, forecasts checked year by year against simple baselines, and an exact breakdown of emissions into population, income and carbon-intensity effects (the Kaya identity).\n\nOne rule throughout: a model is only called useful if it beats a simpler alternative. All code is open and tested, and one command regenerates every number in the paper.",
      },
      {
        id: "temperature",
        order: 3,
        title: "Finding 1: steady warming everywhere",
        content:
          "The region warmed by 0.33 °C per decade (95% confidence interval 0.24–0.43), about 0.8 °C over 2000–2025. 2024 was the warmest year of the period and 2025 the second warmest.\n\nEvery country warmed significantly:\n• Rwanda +0.50 °C per decade\n• Burundi +0.42\n• Ethiopia +0.41\n• Uganda +0.39\n• Kenya +0.31\n• Tanzania +0.27\n\nWarming is now predictable. Forecasting each year from 2016 to 2025 using only earlier data, a simple trend line was 53% more accurate than assuming next year will look like the past average.\n\nRwanda's rate is higher than earlier station-based studies found, over a different period and measure, so a matched check with Meteo Rwanda station data is needed before drawing conclusions for Rwanda alone.",
      },
      {
        id: "rainfall",
        order: 4,
        title: "Finding 2: no clear rainfall trend, but bigger swings",
        content:
          "Total rainfall across the region did not rise or fall significantly. What changed is how much it swings from year to year: variability grew by 35% between 2000–2012 and 2013–2025, led by Uganda (+42%), Ethiopia (+40%) and Kenya (+31%).\n\nThe recent record shows it:\n• 2020 was the wettest year of the period in four of the six countries, with Kenya at 140% of its average.\n• Two years later, Kenya received 63% of its average, its driest year since 2000.\n• In 2025, every country was below average (85–94%).\n\nOnly Burundi shows a clear wetting trend. Published studies also show the long rains getting shorter, with fewer rainy days, and recent seasons starting late or breaking with long dry spells.",
      },
      {
        id: "emissions",
        order: 5,
        title: "Finding 3: emissions doubled, from a very low base",
        content:
          "Fossil CO₂ per person nearly doubled, from 0.109 tonnes in 2000 to 0.204 tonnes in 2024, and rose in all six countries. Even so, it is about 4% of the world average, and the six countries together emit under 0.2% of global fossil CO₂.\n\nWhat drove the growth (2000–2022):\n• Higher income per person: +30.4 million tonnes\n• Population growth: +23.3 million tonnes\n• Cleaner growth (carbon per dollar fell 15%): −6.1 million tonnes\n\nLand use matters more than fuel: emissions from land-use change were 4.6 times fossil emissions per person in 2024. Because the region emits so little, its warming is driven by global emissions, not its own.",
      },
      {
        id: "update-2026",
        order: 6,
        title: "The 2026 update",
        content:
          "Three very different seasons in 18 months:\n1. October–December 2025: drought. Many areas received 30–60% of their usual rain.\n2. March–May 2026: rains came early, but long dry spells in April hit crops at critical stages.\n3. October–December 2026: a strong El Niño, with a wetter-than-normal season and flood risk forecast.\n\nTemperature turned sharply mid-year. March 2026 was 0.83 °C below normal, then July–September averaged 1.27 °C above normal, and Uganda reached +2.36 °C in September.\n\nBy mid-November 2026, parts of Ethiopia and Somalia had above-average rain with local flooding, while the season started late and dry in Uganda, Rwanda and Burundi.",
      },
      {
        id: "meaning",
        order: 7,
        title: "What it means",
        content:
          "• For farmers, the risk is less a drier climate than a less reliable one. Planning should rely on seasonal forecasts and protect against both drought and flood: drought-tolerant varieties, water storage and drainage.\n• Timing matters as much as totals. When a season starts, when it ends and how long the dry spells last are what decide a harvest.\n• On emissions, the question is how to keep growth clean as incomes rise, and forest and land management is the bigger lever.\n• Simple, transparent models are enough here: a straight trend line beat the alternatives, and anyone can check it.\n\nNext: link season-level measures (start, end, dry spells and totals) to crop yields, and turn the pipeline into a tool that updates as each season's data arrives.",
      },
      {
        id: "limits",
        order: 8,
        title: "Limits and status",
        content:
          "This is version 2.0 of the manuscript (16 November 2026), not yet peer reviewed.\n\n• Country averages hide differences inside countries, and Ethiopia and Tanzania carry 71% of the regional weight.\n• 26 years is short for climate, and the period ends in two record-warm years.\n• ERA5 is a model-based reconstruction, not direct observation, and its rainfall can differ from rain-gauge products.\n• Season timing is taken from published studies; the tool to compute it is built and tested, but waits for daily data.\n• The emissions breakdown shows what changed, not why.\n\nThe code is open, under the MIT licence: https://github.com/Aime-Serge/ClimateModelEA_Skeleton (release v2.0.0). Running one script executes 11 tests, verifies the data and regenerates every result.",
      },
    ],
  },
  {
    id: "sokotrust-product-teardown",
    slug: "sokotrust-product-teardown",
    title: "SokoTrust Product Teardown",
    abstract:
      "A product teardown of SokoTrust, the clickable prototype built by my team, Hallelujah Stars, for the FSP 2.0 Product Management program by FadaQa. SokoTrust lets bean cooperatives in Rwanda sell graded harvest to buyers in Kigali from any phone, with a 20% Mobile Money (MoMo) deposit that holds the deal until delivery. Using it as both the seller and the buyer showed that the deposit makes the deal safer for both sides, but buyers still have to believe a grade they can't see. The next thing to build is proof of grade: a photo and a short checklist on every lot.",
    pdfUrl: "",
    tags: ["product management", "product teardown", "case study", "agritech", "marketplace", "USSD", "mobile money", "Rwanda", "SokoTrust", "Hallelujah Stars", "FSP 2.0"],
    views: 0,
    downloads: 0,
    createdAt: "2026-11-27",
    authors: [{ name: "Aime Serge UKOBIZABA", affiliation: "Hallelujah Stars (Group I) · FSP 2.0 Product Management, FadaQa" }],
    publicationDate: "2026-11-27",
    category: "Product management · Product teardown",
    language: "en",
    citations: 0,
    status: "published",
    assets: [],
    content: [
      {
        id: "overview",
        order: 1,
        title: "What SokoTrust is, and who it's for",
        content:
          "SokoTrust is an agritech marketplace and deposit service by Hallelujah Stars (Group I). This teardown looks at our own clickable prototype.\n\nIt serves two people:\n• Jeanne sells beans for a cooperative near Kigali, on a basic phone.\n• Eric buys food for a school canteen in Kigali and wants reliable, graded produce.\n\nThe job to be done: when our harvest is graded and stored, I want to lock in a buyer who trusts our grade, so I can sell before losses set in and get paid on time.\n\nThe problem: Jeanne sold to a trader at the farm gate, at his price, because formal buyers wouldn't pay for quality they couldn't see, and she didn't trust digital payments.\n\nIn one line: a buyer's 20% deposit, held until delivery, makes the deal safe for both sides, on any phone.",
      },
      {
        id: "features",
        order: 2,
        title: "How it works",
        content:
          "The five main features:\n1. USSD listing. Jeanne lists crop, weight, grade and pickup date from any phone, with no mobile data.\n2. Lot marketplace. Eric sees graded lots with price, pickup date and cooperative.\n3. 20% MoMo deposit. It reserves the lot, so Jeanne knows the buyer is serious.\n4. Pay on acceptance. Eric pays the 80% balance only if the beans match the grade.\n5. SMS updates and disputes. Both sides hear every step, and a problem freezes the balance.\n\nThe main journey, step by step: Jeanne dials the USSD code and lists 500 kg of Grade A beans. She gets an SMS with the lot ID. Eric opens \"Available lots\" and taps her lot. He approves the RWF 100,000 deposit in MoMo. The beans arrive, Eric accepts them and pays the balance.\n\nWhat should bring people back: canteens and restaurants buy every week, each accepted order builds a cooperative's record that buyers can rely on, and for Jeanne, fast payment is the reason to list again next season. These are expectations for the pilot; retention hasn't been measured yet.",
      },
      {
        id: "business",
        order: 3,
        title: "Business model and metrics",
        content:
          "How it makes money: a 2% fee on accepted orders. SokoTrust only earns when the buyer accepts the delivery, so its income depends on deals going well. On a RWF 500,000 lot that's RWF 10,000; after SMS, MoMo and support costs, my estimate is about RWF 7,000 per order.\n\nWho pays: buyers, from their food budget, for a reserved lot and protection on quality. Cooperatives and farmers pay nothing.\n\nNorth star metric: accepted orders per month, meaning lots delivered and accepted at the listed grade. The levers that grow it:\n• Cooperatives listing at least one lot a month (seller activation)\n• Share of lots reserved within 48 hours (buyer activation)\n• Buyers who order again within 30 days (retention)\n\nThe fee and lot size are our own pitch assumptions, not market data. The pilot will test the 2% fee.",
      },
      {
        id: "market",
        order: 4,
        title: "How it compares",
        content:
          "Jeanne and Eric can already use three other options:\n• eSoko (MINAGRI) shows prices and works by SMS, but there's no deal to protect and no commitment from the buyer.\n• WhatsApp buyer groups need mobile data, prices are negotiated and unclear, and there is no protection.\n• The farm-gate trader pays cash on the spot and needs no phone, but sets the price himself.\n\nWhere SokoTrust wins: it's the only option that protects both sides of the deal. Jeanne gets a committed buyer, Eric only pays the balance when the beans match the grade, and it works on Jeanne's basic phone.\n\nWhere it loses: the trader still wins on speed and certainty (cash today, no app, no wait). And the grade is the cooperative's own word: Eric has no photo or outside check yet.",
      },
      {
        id: "ux",
        order: 5,
        title: "Using it as a new user",
        content:
          "First-time experience: easy once you know to press Call first, and the screen tells you. Jeanne needs 7 steps to list a lot (dialling plus 6 replies). Eric needs 3 taps to reserve one. The demo has no sign-up screen.\n\nBiggest pain point: the grade is just a label. Eric sees \"Grade A\" and a checklist line, but no photo or proof. That matters because trust in the grade is the whole promise; without proof, he may still want to visit the farm first.\n\nAccess, data and network: USSD works on any phone without data, and the buyer screens use clear, large text. But the demo is English-only (the Kinyarwanda and French buttons only show a note), while sellers need Kinyarwanda. The buyer page also needs data.",
      },
      {
        id: "opportunities",
        order: 6,
        title: "What I would improve",
        content:
          "Three improvements, ranked:\n1. Proof of grade: a photo and checklist on each lot. Buyers can't see the quality they pay a deposit for. High impact, medium effort.\n2. Working Kinyarwanda and French. Sellers and some buyers can't use an English-only screen. Medium impact, low effort.\n3. Transport booking at pickup. Lots wait in store while buyers arrange a truck. Medium impact, high effort.\n\nMy top pick is proof of grade. It has high impact for medium effort, and it tests our riskiest assumption head-on: will Eric pay a deposit without visiting the farm? Kinyarwanda comes next, because it's cheap and opens the product to every seller.",
      },
      {
        id: "verdict",
        order: 7,
        title: "Verdict and what I learned",
        content:
          "My verdict: a trust layer that works on any phone, but its promise rests on buyers believing a grade they still can't see.\n\nWhat I would build next: proof of grade for buyers like Eric, meaning a photo of the lot and a short checklist (dry, sorted, clean) confirmed by the cooperative when listing. It should raise the share of lots reserved within 48 hours, while keeping disputes on delivery low.\n\nWhat I learned: tearing down my own product was humbling. I built the deposit to create trust, but using it as Eric showed me the deposit alone isn't enough; he still has to believe the grade. The riskiest part of a product is often not the technology. It's whether people trust each other.",
      },
      {
        id: "sources",
        order: 8,
        title: "Sources and limits",
        content:
          "Sources:\n1. The SokoTrust clickable prototype (spout-smooth-79460394.figma.site): screens, user journey and first-time experience.\n2. Hallelujah Stars interviews in week 7 (one buyer and one farmer): needs, pain points and the trust insight.\n3. MINAGRI eSoko, as described by NextBillion: eSoko as a competitor, and price information that is already public.\n4. KT Press on Smart Nkunganire: farmers in Rwanda already use USSD at scale (more than 1.5 million).\n5. SokoTrust pitch assumptions, my own estimates: the 2% fee, a RWF 500,000 average lot and about RWF 7,000 per order.\n\nLimits: this is a teardown of a prototype, not of a live product. The user insight rests on two interviews, the money figures are estimates the pilot still has to test, and retention hasn't been measured.",
      },
    ],
  },
];
