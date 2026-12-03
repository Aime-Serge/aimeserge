import type { Project } from "./types";

/**
 * Built-in copy of the projects, so the Projects page and homepage are never
 * empty when the database is unreachable or still empty.
 * Mirrors the seed migrations in supabase/migrations. Facts only: no invented metrics.
 * Once the database has projects, it is used instead and these are ignored.
 */
const ME = "Aime Serge UKOBIZABA";

export const fallbackProjects: Project[] = [
  {
    id: "ineza-ai", slug: "ineza-ai", featured: true, sortOrder: 1,
    title: "INEZA AI",
    tagline: "A health management system with an AI assistant, built for Rwanda's clinics and care teams.",
    role: "Founder · Product & Engineering",
    summary: "INEZA AI is a health venture I founded and am building with my partner Bahati Pierre, under ALU's Center for Health Innovation and Impact (CHII), as part of the Mastercard Foundation's Africa Health Collaborative.",
    description: "INEZA AI brings patients, appointments, pharmacy stock and disease trends into one place, with an AI assistant that answers questions for each role: doctor, nurse, pharmacist and administrator. We are building it in Kigali with ALU's Center for Health Innovation and Impact (CHII), part of the Africa Health Collaborative. The current prototype runs on sample data. Next: test it with health workers, add Kinyarwanda, and build it to meet Rwanda's data protection law, which treats health data as sensitive.",
    tools: ["Next.js", "TypeScript", "AI chat API (role-based prompts)", "Vercel"],
    features: [
      "Role-based dashboards for doctors, nurses, pharmacists and administrators",
      "Patients, appointments and pharmacy stock in one system",
      "Disease trends and alerts by district",
      "AI assistant with voice input, tailored to each role",
    ],
    category: "Health · AI",
    url: "https://v0-ineza-ai.vercel.app/",
    images: ["/uploads/ineza-ai-thumbnail.svg"],
    createdAt: "2026-03-01", isVisible: true, isCurrent: true,
    startDate: { month: "March", year: "2026" },
    contributors: [ME, "Pierre BAHATI"],
    association: "ALU Center for Health Innovation and Impact (CHII) · Africa Health Collaborative",
  },
  {
    id: "dukaai", slug: "dukaai", featured: true, sortOrder: 2,
    title: "DukaAI",
    tagline: "Snap a photo of your sales notebook and get clear business records, debts and insights.",
    role: "Co-Founder & UX Analyst",
    summary: "DukaAI helps businesses and micro-finance institutions cut costs and make better decisions, starting from the handwritten notebooks they already use. Our team placed 2nd at Hacktoberfest Hack Day Kigali 2026.",
    description: "Many shops in Rwanda keep sales and credit in a handwritten notebook. DukaAI reads a photo of that notebook, in Kinyarwanda, French or English, and turns it into digital records. Owners see their sales, who still owes them money, and simple insights to cut costs, without changing how they work. The same records give micro-finance institutions a clearer picture of a business before they lend. Built with Google's Gemma 4 at Hacktoberfest Hack Day Kigali 2026, where we placed 2nd and moved on to the next phase.",
    tools: ["Gemma 4", "AI vision / handwriting recognition", "Kinyarwanda · French · English"],
    features: [
      "Turns a photo of a handwritten sales book into digital records",
      "Reads Kinyarwanda, French and English handwriting",
      "Tracks sales and outstanding customer debts",
      "Business insights to cut costs, and records micro-finance lenders can use",
    ],
    category: "Fintech · AI",
    url: "https://www.linkedin.com/posts/aimesergeukobizaba_dukaai-hacktoberfest2026-rwandatech-ugcPost-7524120431981752320-Hdyb/",
    images: ["/uploads/dukaai-thumbnail.svg"],
    createdAt: "2026-10-01", isVisible: true, isCurrent: true,
    startDate: { month: "", year: "2026" },
    contributors: [ME, "Jean de Dieu", "Potiphar Gaye Vaye", "Ahourdet Donambi", "Thierry Ndatimana"],
    association: "Hacktoberfest Hack Day Kigali 2026 · 2nd place",
  },
  {
    id: "global-electronics-marketplace", slug: "global-electronics-marketplace", featured: true, sortOrder: 3,
    title: "Global: Electronics Marketplace and Delivery Network",
    tagline: "Getting genuine electronics from verified sellers to buyers across Rwanda, then East Africa, with clear prices and delivery times.",
    role: "Product & Engineering Lead",
    summary: "An online marketplace and delivery system for electronics. It starts in Rwanda, expands across East Africa, and is built to go global. In development: the core system is built, and a Rwanda pilot is next.",
    description: "The problem: buying a phone, laptop or solar kit online is risky. Buyers often can't tell if a seller or product is genuine, don't know the real delivery cost or time until late, and face extra duties and paperwork when goods cross a border. Sellers struggle to know where to keep stock so it reaches customers quickly.\n\nWhat is built so far: sellers are checked before they can list products. Stock is tracked in each warehouse, and the system estimates the delivery price and time from the nearest warehouse that has the item. Logistics staff follow every shipment on one dashboard. Payments are designed for Mobile Money and bank transfer, with prices shown in Rwandan francs and other East African currencies. The site supports Kinyarwanda, Swahili, French and English, and has AI search that understands plain questions.\n\nWhat's next:\n1. Rwanda pilot: Kigali warehouses, an electronics catalogue, Mobile Money payments, delivery estimates based on real roads, and receipts that meet Rwanda Revenue Authority rules.\n2. East Africa: add East African Community customs and tax rules, cross-border delivery partners, and payment held safely until the buyer receives the goods.\n3. Global: international suppliers and shipping partners, on the same system.\n\nWho it helps: buyers who want genuine products at a clear price; electronics shops that want to reach customers beyond their own street; and communities outside the main cities that find good electronics hard to get.\n\nStatus: in development. No sales or delivery figures yet; results will be published once the pilot runs.",
    tools: ["Next.js", "Django", "PostgreSQL", "Redis", "Docker", "Gemini AI"],
    features: [
      "Verified sellers before any product is listed",
      "Delivery price and time from the nearest warehouse with stock",
      "One dashboard to track every shipment",
      "Mobile Money and bank transfer, prices in local currencies",
      "Kinyarwanda, Swahili, French and English",
      "AI product search in plain language",
    ],
    category: "E-commerce · Logistics",
    images: ["/uploads/global-marketplace-thumbnail.svg"],
    createdAt: "2026-04-01", isVisible: true, isCurrent: true,
    startDate: { month: "April", year: "2026" },
    contributors: [ME], association: "Ongoing venture · Rwanda → East Africa → global",
  },
  {
    id: "sentinel", slug: "sentinel", featured: true, sortOrder: 4,
    title: "Sentinel",
    tagline: "Warns venue staff early about smoke and overcrowding, and keeps proof the venue stayed safe between inspections.",
    role: "Founder & Lead Engineer",
    summary: "An offline, privacy-first safety monitor for hotels, bars and churches in Rwanda: it watches for smoke, counts people against the venue's safe limit, and records a safety history for inspectors and insurers.",
    description: `The problem: hotels, bars and churches in Rwanda are checked for fire safety about once a year. Between inspections, nothing checks everyday risks such as a crowd above the venue's safe limit, or smoke in a room no one is watching. When something goes wrong, there is also no record showing what happened.

What I built: a small box installed at the venue that works even when the internet is down. It looks at each camera picture for smoke and warns staff only when it sees smoke twice in a row, to avoid false alarms. If a camera is covered or too dark, it says so instead of showing "all clear". Sensors at each door count people in and out and compare the total with the safe limit on the venue's certificate: "nearly full" at 90%, "over capacity" above 100%. Alerts appear on a dashboard that works on a phone, and go out by SMS and email; messages that can't be sent wait in a queue until the connection comes back. Every alert and staff action is saved, so the venue can show inspectors and insurers it stayed safe over time.

Built responsibly: Sentinel is not a fire alarm. It runs alongside the venue's certified alarm and never replaces it. Pictures never leave the building, and ordinary pictures are deleted within seconds. When an alert picture is kept, every person in it is blurred first; if blurring fails, the whole picture is blurred. There is no face recognition. Each staff member has their own login and role, saved records are deleted automatically on a schedule, and the venue owner can show or delete a guest's data on request, as Rwanda's data protection law (N°058/2021) requires.

Status: the full system works end to end in the lab, with simulated cameras and door sensors, and 293 automated tests run on every change. Before a first pilot venue (planned for early 2027), the smoke detector still needs training on real venue pictures collected with consent, the door sensors need testing on real hardware, and the privacy and security reviews need to be signed off.`,
    tools: ["Python", "PyTorch", "OpenCV", "Streamlit", "SQLite", "Raspberry Pi", "IoT sensors", "pytest", "GitHub Actions"],
    features: [
      "Early smoke warning that checks twice before raising an alert",
      "Live people count against the venue's safe limit",
      "Works offline; alerts wait in a queue until the internet is back",
      "People blurred in every saved picture; no face recognition",
      "Phone-friendly dashboard with a login and role for each staff member",
      "Safety history for inspections and insurance",
    ],
    category: "Safety · AI · IoT",
    images: ["/uploads/sentinel-thumbnail.svg"],
    createdAt: "2026-09-04", isVisible: true, isCurrent: true,
    startDate: { month: "September", year: "2026" },
    contributors: [ME], association: "Independent Venture · Public safety",
  },
  {
    id: "evuzi-carepath", slug: "evuzi-carepath", featured: true, sortOrder: 5,
    title: "E-Vuzi CarePath",
    tagline: "Making sure that when a patient is referred, the result and next steps come back to the health worker who sent them.",
    role: "Founder · Product & Engineering Lead",
    summary: "A health venture to close referral loops in Rwanda's primary health care: it works inside the national digital systems instead of replacing them, and is built only once field evidence proves the gap.",
    description: `The problem: in Rwanda, community health workers send patients to health centres and hospitals. The national referral guidelines (2020) say the facility must then send the result and the next steps back, a message called a counter-referral. The evidence shows this return trip is rarely recorded: in one audit of 11 Kigali facilities, the counter-referral part of the form was filled in only 3.9% of the time. Without it, the health worker can't follow the patient up at home.

Our approach: Rwanda already has strong digital health systems, including electronic records for community health workers (cEMR), a digital screening tool, facility records, national reporting and the National Health Intelligence Center. So E-Vuzi CarePath will not be another app, patient record, screening tool or dashboard. First, with the teams that run these systems, we check whether referrals still fail to close today. Only if that gap is real will we build a small add-on that works inside the existing systems.

What it would do: when a referral is missing a step (the patient isn't recorded as arriving, the facility hasn't sent feedback, or a follow-up is overdue), it shows the case to the person already responsible for it. The case closes only when the existing system records the missing step. It uses simple rules that anyone can check, not AI. It never makes clinical decisions or delays emergency care, and health workers never re-type what they have already entered.

Built responsibly: health data is sensitive under Rwanda's data protection law (N°058/2021). We use only made-up test data until the data owner, legal basis, hosting and approvals are in place. Even then, it keeps the minimum: the referral number and which steps have happened, never clinical notes.

How we'll know it works: compared with a baseline measured first, how many referrals get feedback, how quickly it comes back, how many follow-ups are completed, and how many extra minutes it adds to health workers' days.

Status: discovery. There is no code yet and no partnership is confirmed. The first 30 days: walk through today's referral workflow with the people who run it, interview health workers and facility staff, and review a sample of anonymised referral records. Then we decide to build, partner, offer an implementation service, or stop. The evidence behind it is my scoping review, "Closing the Referral Loop", on the Research page.`,
    tools: ["Product discovery","Service design","Rule-based workflows (no AI)","Health data standards (FHIR, DHIS2)","Privacy by design"],
    features: [
      "Finds referrals missing a step: arrival, feedback or follow-up",
      "Sends each case to the person already responsible for it",
      "Works inside Rwanda's existing systems: no new app or patient record",
      "Simple, checkable rules; no AI and no clinical decisions",
      "Never delays emergency care; falls back to phone or paper",
      "Made-up test data only until every approval is in place",
    ],
    category: "Health · Product",
    url: "/research/referral-loop-rwanda",
    images: ["/uploads/evuzi-carepath-thumbnail.svg"],
    createdAt: "2026-11-16", isVisible: true, isCurrent: true,
    startDate: { month: "November", year: "2026" },
    contributors: [ME, "Joseph Nsabimana"], association: "Co-founded venture · Rwanda primary health care",
  },
  {
    id: "sokotrust", slug: "sokotrust", featured: true, sortOrder: 6,
    title: "SokoTrust",
    tagline: "Bean cooperatives in Rwanda sell graded harvest straight to Kigali buyers, and a 20% mobile money deposit makes both sides trust the deal.",
    role: "Founder & Product Manager",
    summary: "A trust layer for farm sales: the buyer commits with a deposit before the beans leave the store, and pays the rest only when the delivery matches the grade. Sellers need only a basic phone.",
    description: `The problem: Rwanda harvested about 474,000 tonnes of beans in 2025 (NISR), and prices in Kigali have often been double those in other regions (MINAGRI eSoko data, 2019–20). Yet cooperatives still sell at the farm gate, at the trader's price. Prices are already public, so price information isn't what's missing. Trust is. In our interviews, buyers feared paying for quality they couldn't inspect, and sellers had been let down by late or failed digital payments.

What we designed: a cooperative's sales manager lists a graded lot from a basic phone by USSD: crop, weight, grade and pickup date, with no internet needed. A buyer in Kigali, such as a school canteen, restaurant or food processor, reserves it by paying a 20% deposit with MTN Mobile Money, and the cooperative gets an SMS straight away: a real buyer has committed. On delivery, if the beans match the grade, the buyer pays the other 80%. If not, the balance is held and the problem is resolved within 24 hours.

Built responsibly: SokoTrust doesn't replace eSoko or mobile money. It uses them and adds the one thing missing, a guarantee for both sides. Sellers use USSD and SMS, in Kinyarwanda by default. Nobody is charged by mistake: if a payment fails, the lot is released after 10 minutes and nothing is taken. Farmers pay nothing; buyers pay a 2% fee only on deliveries they accept.

My role: I led the pivot to SokoTrust and designed the USSD, mobile money and SMS flow, with Adejumo Kemisola Esther leading the research and interviews.

Status: early, and honest about it. So far: two interviews (one buyer, one farmer), concept screens, a clickable prototype, and pilot and test plans. The riskiest assumption is that buyers will pay a deposit for a lot graded by the cooperative without visiting the farm. The next step tests exactly that, by hand, before we build more: a two-week WhatsApp pilot with one cooperative and five buyers, aiming for two of the five to pay a deposit. Our market size and earnings figures are assumptions until the pilot replaces them with real data. We are also looking for a mentor from Rwanda's cooperative or agri-trade sector.`,
    tools: ["USSD","SMS","MTN Mobile Money","Figma (clickable prototype)","User research"],
    features: [
      "Sellers list a graded lot from a basic phone, by USSD",
      "Buyers reserve with a 20% mobile money deposit",
      "The rest is paid only when the delivery matches the grade",
      "Disputes resolved within 24 hours, with the balance held",
      "Failed payments release the lot; nobody is charged by mistake",
      "Kinyarwanda by default; farmers pay nothing",
    ],
    category: "Agritech · Fintech",
    url: "https://spout-smooth-79460394.figma.site",
    images: ["/uploads/sokotrust-thumbnail.svg"],
    createdAt: "2026-12-01", isVisible: true, isCurrent: true,
    startDate: { month: "", year: "2026" },
    contributors: [ME, "Adejumo Kemisola Esther"], association: "Hallelujah Stars · FSP 2.0 Product Management (FadaQa)",
  },
  {
    id: "second-look", slug: "second-look", featured: true, sortOrder: 7,
    title: "Second Look",
    tagline: "Paste a suspicious email and get a plain-language verdict on whether it's phishing, and why.",
    role: "Designer & Developer",
    summary: "A phishing risk checker for people who aren't security experts: it explains which warning signs it found, and only keeps a record when the user agrees.",
    description: `The problem: phishing emails trick people into giving away passwords and money by copying trusted brands and creating panic. Most people can't tell a fake "PayPal" or "bank" email from a real one, and the tools that can are built for IT teams.

What I built: a web app where you paste an email and get a clear verdict (likely phishing or likely safe) with the warning signs behind it, in plain words. It checks for sender addresses that imitate a known brand (like paypa1.com), a display name that claims a brand the address doesn't match, a reply-to address that goes somewhere else, links that hide behind raw IP addresses or link shorteners, and pressure language like "verify within 24 hours".

Built responsibly: nothing is stored unless the user ticks a consent box, and even then the subject line is only kept as a fingerprint (hash), never as text. Users can report a wrong verdict; reports are reviewed by a person instead of retraining the model automatically, so one bad click can't quietly make it worse. A missed phishing email is treated as worse than a false alarm.

Status: a working, tested prototype (14 automated tests). It runs on a rule-based checker today, and includes the pipeline to train a machine-learning model on public phishing datasets before a pilot with real users, which waits on mentor review and pilot consent.`,
    tools: ["Python", "Flask", "scikit-learn", "SQLite", "pytest"],
    features: [
      "Plain-language verdict with the warning signs it found",
      "Spots look-alike brand domains and mismatched senders",
      "Flags hidden links and pressure language",
      "Consent before anything is stored; subject lines kept only as a hash",
      "Users can report a wrong verdict for human review",
    ],
    category: "Security · AI",
    images: ["/uploads/second-look-thumbnail.svg"],
    createdAt: "2026-08-19", isVisible: true, isCurrent: true,
    startDate: { month: "August", year: "2026" },
    contributors: [ME], association: "Independent Project · Online safety",
  },
  {
    id: "professional-portfolio-ai-platform", slug: "professional-portfolio-ai-platform", featured: true, sortOrder: 8,
    title: "Professional Portfolio & AI-Powered Content Platform",
    tagline: "This website: portfolio, blog and research, with AI search and chat.",
    role: "Full-Stack Engineer & Architect",
    summary: "A fast, secure portfolio platform with an admin dashboard, a blog, AI search and an AI chat assistant that answers questions about my work.",
    description: "I designed and built this site end to end. Content is edited from a private admin dashboard and pages are cached so they load quickly and cost little to run. Visitors can search everything in plain language and ask the AI assistant about my work. Security is built in: signed admin sessions, input checks, rate limits, strict security headers and database access rules.",
    tools: ["Next.js", "React", "TypeScript", "PostgreSQL", "pgvector", "Gemini API", "Supabase", "Vercel", "Tailwind CSS"],
    features: ["AI search and chat", "Admin dashboard", "Blog with RSS feed", "Database access rules", "Security headers and rate limits", "Contact form"],
    category: "Full-Stack",
    url: "https://github.com/Aime-Serge/aimeserge",
    images: ["/uploads/portfolio-platform-thumbnail.svg"],
    createdAt: "2024-06-01", isVisible: true, isCurrent: true,
    startDate: { month: "June", year: "2024" },
    contributors: [ME], association: "Independent Project",
  },
  {
    id: "ai-project-task-platform", slug: "ai-project-task-platform",
    title: "AI-Powered Project & Task Management Platform",
    tagline: "A full-stack platform for planning projects and tasks, where AI suggests and people decide.",
    role: "Full-Stack Engineer · Internship capstone",
    summary: "The capstone of my Innovation Hacks Full Stack Development Internship: a project and task manager built with Next.js, FastAPI and PostgreSQL, with AI that suggests tasks, priorities and summaries but never changes anything until a person confirms.",
    description: `The brief: join the three earlier internship tasks (a dashboard, a REST API and a PostgreSQL data layer) into one working platform, and add AI that genuinely helps a team plan its work.

What it does: members register with a short professional profile, create projects, add tasks with a priority, due date and assignee, then search, filter and move them forward. A dashboard shows progress, upcoming deadlines and recent activity. Three AI tools help with planning: suggest tasks for a project, rank tasks by priority, and summarise a project with its risks and next steps.

AI that suggests, not decides: the AI cannot write anything. It receives only the minimum project context, never names, emails or account IDs, and has no tools. Its answers are checked against a fixed format before anyone sees them, a person reviews and confirms each suggestion before it is saved, and each member gets 20 AI requests a day.

Security from the start: the browser only talks to the website. The site's server keeps session tokens in HttpOnly cookies that page scripts can't read, checks where every change comes from, and passes calls on to the API. Passwords are hashed with Argon2id, sign-in tokens rotate and can be revoked, and members only ever see the projects they own or work on.

How it's built: a Next.js and TypeScript front end, a FastAPI (Python) API with 39 documented operations, and PostgreSQL 16 with 10 explicit migrations. Gemini is the live AI provider, with a predictable stand-in for tests. Every important design choice is written down in 38 decision records.

Tested: more than 400 backend tests, 35 front-end test files and 13 browser test suites, including accessibility checks and a test proving one member can't see another's work. Testing found and fixed real problems: a cross-site request forgery (CSRF) gap, an accessibility fault and a race condition that could lose a profile edit.

Status: code complete, not yet deployed, and the live AI quality evaluation hasn't been run yet. Known gaps are listed openly in the repository: no email verification or password reset yet, and the first page load is about 18 KB of JavaScript over its budget.`,
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "FastAPI", "Python", "PostgreSQL", "SQLAlchemy & Alembic", "Gemini API", "Playwright", "pytest", "Docker", "GitHub Actions"],
    features: [
      "Projects and tasks: create, assign, prioritise, filter and track",
      "Dashboard with progress, deadlines and recent activity",
      "AI task suggestions, priority ranking and project summaries",
      "Nothing AI suggests is saved until a person confirms it",
      "Secure sessions: HttpOnly cookies, rotating tokens, origin checks",
      "Members only see the projects they own or work on",
      "Professional profiles with privacy settings",
    ],
    category: "Full-Stack",
    url: "https://github.com/Aime-Serge/innovation-hacks-task4-platform",
    images: ["/uploads/task-platform-thumbnail.svg"],
    createdAt: "2026-09-09", isVisible: true, isCurrent: false,
    startDate: { month: "September", year: "2026" }, endDate: { month: "October", year: "2026" },
    contributors: [ME], association: "Innovation Hacks · Full Stack Development Internship",
  },
  {
    id: "climate-modeling-east-africa", slug: "climate-modeling-east-africa",
    title: "Climate Change Data Analysis for East Africa (2000–2026)",
    tagline: "Local climate evidence so farmers and planners can prepare for heat and unreliable rain.",
    role: "Lead Researcher & Developer",
    summary: "An open, tested study of 26 years of East African climate data: how fast the region is warming, how much less reliable rainfall has become, and what drives emissions.",
    description: "The problem: most East African farms depend on rain, yet global climate models hide the local changes that matter to farmers, water managers and planners, and regional studies are rarely open enough for them to check.\n\nWhat I did: I analysed 26 years (2000–2025) of public data for Burundi, Ethiopia, Kenya, Rwanda, Tanzania and Uganda: Copernicus ERA5 temperature and rainfall, and Global Carbon Project emissions, via Our World in Data. Every file was downloaded twice and checked. I used robust trend tests (Mann–Kendall with Theil–Sen slopes and confidence intervals), checked forecasts against simple baselines, and broke emissions growth down exactly into population, income and carbon intensity. I chose these simple, transparent methods over a Random Forest, which would just memorise 25 years of data. The code is open and tested: one command regenerates every result.\n\nWhat I found: the region warmed by 0.33 °C per decade, and every country warmed significantly, Rwanda fastest at 0.50 °C. Rainfall did not trend up or down, but its year-to-year swings grew by 35%. Fossil CO₂ per person nearly doubled, yet it is still about 4% of the world average. In 2026, a strong El Niño pushed July–September temperatures 1.27 °C above normal.\n\nWho it helps: farming communities and planners. The growing risk is less a drier climate than a less reliable one, so they need seasonal forecasts and protection against both drought and flood. Next: link the start, end and dry spells of each season to crop yields.",
    tools: ["Python", "pandas", "statsmodels", "Trend tests (Mann–Kendall, Theil–Sen)", "Emissions breakdown (Kaya, LMDI)", "ERA5 climate data"],
    features: ["Warming measured for every country", "Rainfall swings, not just totals", "What drives CO₂ emissions", "Open code: every number regenerated by one command"],
    category: "AI",
    url: "https://github.com/Aime-Serge/ClimateModelEA_Skeleton",
    images: ["/uploads/climate-research-thumbnail.svg"],
    createdAt: "2024-09-01", isVisible: true, isCurrent: false,
    startDate: { month: "September", year: "2024" }, endDate: { month: "November", year: "2026" },
    contributors: [ME], association: "Independent Research",
  },
  {
    id: "urban-mobility-iot", slug: "urban-mobility-iot",
    title: "Real-Time Data for Urban Transit in Kigali",
    tagline: "A design study on using live bus data to cut waiting times and wasted trips in Kigali.",
    role: "Technical Researcher & Systems Designer",
    summary: "A case study of the Flex Transport model: using live data from buses to predict demand and move buses to where people are waiting.",
    description: "The problem: in fast-growing cities like Kigali, buses often run on fixed schedules while demand changes through the day. Passengers wait, some buses run empty, and fuel is wasted.\n\nWhat I did: I designed a system that collects location and passenger-count data from buses, sends it to the cloud as it happens (Google Cloud Pub/Sub and Dataflow), and uses forecasting to predict which routes will be busy, so the fleet can be moved ahead of demand.\n\nStatus: a design and feasibility study, not yet a deployed service.\n\nWho it helps: commuters, who could wait less, and transport operators, who could run fewer empty trips.",
    tools: ["IoT", "GCP Dataflow", "Pub/Sub", "Python", "Time-series forecasting", "Cloud architecture"],
    features: ["Live bus location and passenger counts", "Forecasts of busy routes", "Moving buses ahead of demand", "Cloud data pipeline"],
    category: "Cloud",
    url: "https://github.com/Aime-Serge",
    images: ["/uploads/urban-mobility-thumbnail.svg"],
    createdAt: "2022-05-01", isVisible: true, isCurrent: false,
    startDate: { month: "May", year: "2022" }, endDate: { month: "August", year: "2023" },
    contributors: [ME], association: "Technical Research",
  },
  {
    id: "iglotours", slug: "iglotours",
    title: "IGLO Tours",
    tagline: "System analysis and front-end development, with serverless APIs, for a travel booking platform.",
    role: "System Analyst & Front End Developer",
    summary: "System analysis and front-end development, including serverless API integration, for the iglotours.com travel platform.",
    description: "I worked as system analyst and front-end developer on iglotours.com, integrating serverless APIs to support the platform's booking and brand experience.",
    tools: ["Front end", "Serverless APIs"], features: ["Booking flow", "API integration", "Brand website"],
    category: "Full-Stack",
    url: "https://www.iglotours.com",
    images: ["/uploads/iglotours-thumbnail.svg"],
    createdAt: "2025-07-01", isVisible: true, isCurrent: false,
    startDate: { month: "July", year: "2025" }, endDate: { month: "August", year: "2025" },
    contributors: [ME], association: "Norrsken",
  },
  {
    id: "ecommerce-online-store-platform", slug: "ecommerce-online-store-platform",
    title: "E-Commerce / Online Store Platform",
    tagline: "Front-end development and API integration for an online store.",
    role: "Front End Developer & API Integration",
    summary: "Front-end features and API integration for an e-commerce / online store platform.",
    description: "I built front-end features and connected the store to its APIs for an e-commerce platform serving Kigali and Nairobi.",
    tools: ["Front end", "REST APIs"], features: ["Product catalogue", "API integration"],
    category: "Full-Stack",
    images: ["/uploads/ecommerce-thumbnail.svg"],
    createdAt: "2025-08-01", isVisible: true, isCurrent: false,
    startDate: { month: "August", year: "2025" }, endDate: { month: "August", year: "2025" },
    contributors: [ME],
  },
  {
    id: "airbnb-booking-management-system", slug: "airbnb-booking-management-system",
    title: "AirBnB Booking Management System",
    tagline: "A booking management system built during ALX Rwanda training.",
    role: "System Analyst & Front End Developer",
    summary: "System analysis and front-end components for an Airbnb-style booking management system, built during ALX Rwanda training.",
    description: "I worked as system analyst and front-end developer on an Airbnb-style booking management system, as hands-on practice during the ALX Rwanda programme.",
    tools: ["Front end", "System analysis"], features: ["Listings", "Bookings"],
    category: "Software Engineering",
    images: ["/uploads/airbnb-booking-thumbnail.svg"],
    createdAt: "2025-04-01", isVisible: true, isCurrent: false,
    startDate: { month: "April", year: "2025" }, endDate: { month: "April", year: "2025" },
    contributors: [ME], association: "ALX Rwanda",
  },
];
