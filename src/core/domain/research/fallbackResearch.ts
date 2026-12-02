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
    authors: [{ name: "Aime Serge UKOBIZABA" }],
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
          "This is a draft manuscript, not yet peer reviewed.\n\nIt was a rapid review: one reviewer, searches through a general web search tool rather than each database directly, and no protocol registered in advance. Some findings rest on abstracts, Kinyarwanda and French grey literature wasn't searched, and several key studies come from Kigali or a few districts.\n\nAbsence of evidence is not evidence of absence: counter-referral data may exist in unpublished reports. The review declares a potential conflict of interest, because it was conceived alongside work on a referral-continuity initiative.\n\nNext: re-run the search in the main databases, add a second reviewer and register a protocol before submitting to a journal.",
      },
    ],
  },
  {
    id: "sokotrust-product-teardown",
    slug: "sokotrust-product-teardown",
    title: "SokoTrust Product Teardown",
    abstract:
      "A product teardown of SokoTrust, the clickable prototype built by my team, Hallelujah Stars, for the FSP 2.0 Product Management program by FadaQa. SokoTrust lets bean cooperatives in Rwanda sell graded harvest to buyers in Kigali from any phone, with a 20% Mobile Money (MoMo) deposit that holds the deal until delivery. Using it as both the seller and the buyer showed that the deposit makes the deal safer for both sides, but buyers still have to believe a grade they can't see. The next thing to build is proof of grade: a photo and a short checklist on every lot.",
    pdfUrl: "/docs/sokotrust-product-teardown.pdf",
    tags: ["product management", "product teardown", "case study", "agritech", "marketplace", "USSD", "mobile money", "Rwanda", "SokoTrust", "Hallelujah Stars", "FSP 2.0"],
    views: 0,
    downloads: 0,
    createdAt: "2026-11-27",
    authors: [{ name: "Aime Serge UKOBIZABA", affiliation: "Hallelujah Stars (Group I) · FSP 2.0 Product Management, FadaQa" }],
    publicationDate: "2026-11-27",
    category: "Product management · Case study",
    language: "en",
    citations: 0,
    status: "case_study",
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
