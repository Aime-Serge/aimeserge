-- Adds the AI-Powered Project & Task Management Platform, the capstone of the
-- Innovation Hacks Full Stack Development Internship (Task 4), to Projects.
-- Safe to run more than once: an existing row (e.g. edited in the admin) is left alone.

INSERT INTO public.projects (
  slug, title, tagline, role, summary, description, tools, features, category,
  url, images, is_visible, is_current, start_date, end_date, contributors,
  association, featured
) VALUES (
  'ai-project-task-platform',
  'AI-Powered Project & Task Management Platform',
  'A full-stack platform for planning projects and tasks, where AI suggests and people decide.',
  'Full-Stack Engineer · Internship capstone',
  'The capstone of my Innovation Hacks Full Stack Development Internship: a project and task manager built with Next.js, FastAPI and PostgreSQL, with AI that suggests tasks, priorities and summaries but never changes anything until a person confirms.',
  'The brief: join the three earlier internship tasks (a dashboard, a REST API and a PostgreSQL data layer) into one working platform, and add AI that genuinely helps a team plan its work.

What it does: members register with a short professional profile, create projects, add tasks with a priority, due date and assignee, then search, filter and move them forward. A dashboard shows progress, upcoming deadlines and recent activity. Three AI tools help with planning: suggest tasks for a project, rank tasks by priority, and summarise a project with its risks and next steps.

AI that suggests, not decides: the AI cannot write anything. It receives only the minimum project context, never names, emails or account IDs, and has no tools. Its answers are checked against a fixed format before anyone sees them, a person reviews and confirms each suggestion before it is saved, and each member gets 20 AI requests a day.

Security from the start: the browser only talks to the website. The site''s server keeps session tokens in HttpOnly cookies that page scripts can''t read, checks where every change comes from, and passes calls on to the API. Passwords are hashed with Argon2id, sign-in tokens rotate and can be revoked, and members only ever see the projects they own or work on.

How it''s built: a Next.js and TypeScript front end, a FastAPI (Python) API with 39 documented operations, and PostgreSQL 16 with 10 explicit migrations. Gemini is the live AI provider, with a predictable stand-in for tests. Every important design choice is written down in 38 decision records.

Tested: more than 400 backend tests, 35 front-end test files and 13 browser test suites, including accessibility checks and a test proving one member can''t see another''s work. Testing found and fixed real problems: a cross-site request forgery (CSRF) gap, an accessibility fault and a race condition that could lose a profile edit.

Status: code complete, not yet deployed, and the live AI quality evaluation hasn''t been run yet. Known gaps are listed openly in the repository: no email verification or password reset yet, and the first page load is about 18 KB of JavaScript over its budget.',
  ARRAY['Next.js', 'TypeScript', 'Tailwind CSS', 'FastAPI', 'Python', 'PostgreSQL', 'SQLAlchemy & Alembic', 'Gemini API', 'Playwright', 'pytest', 'Docker', 'GitHub Actions'],
  ARRAY[
    'Projects and tasks: create, assign, prioritise, filter and track',
    'Dashboard with progress, deadlines and recent activity',
    'AI task suggestions, priority ranking and project summaries',
    'Nothing AI suggests is saved until a person confirms it',
    'Secure sessions: HttpOnly cookies, rotating tokens, origin checks',
    'Members only see the projects they own or work on',
    'Professional profiles with privacy settings'
  ],
  'Full-Stack',
  'https://github.com/Aime-Serge/innovation-hacks-task4-platform',
  ARRAY['/uploads/task-platform-thumbnail.svg'],
  TRUE, FALSE,
  '{"month":"September","year":"2026"}'::jsonb,
  '{"month":"October","year":"2026"}'::jsonb,
  ARRAY['Aime Serge UKOBIZABA'],
  'Innovation Hacks · Full Stack Development Internship',
  FALSE
)
ON CONFLICT (slug) DO NOTHING;
