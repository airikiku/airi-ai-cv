# Airi AI CV

Independent copy of the published Airi Kiku CV, with AI Q&A, job matching, and booking designed inside the existing Japanese and English CV pages. The original `airi-cv` repository is untouched.

The public site files were refreshed from `airikiku/airi-cv` commit `e4328e3` on 2026-12-01; its `index.html` matched the live GitHub Pages file byte for byte. The AI section sits directly above the existing footer.

The interface at `index.html` and `en.html` is currently a design preview. The section above the footer explains AI Q&A, job matching, and meeting booking. Its Q&A button, the fixed button, and the “Ask AI” navigation item open a floating chat window. The window also offers job matching and meeting booking, while the page remains scrollable. On desktop, drag its left edge or use arrow keys on the resize handle to adjust width. Email-step preview works, but question and matching buttons do not call the API yet. Review the design before connecting live functions or enabling GitHub Pages.

## Architecture

- GitHub Pages is planned to serve the static site at `https://airikiku.github.io/airi-ai-cv/`.
- Vercel serves `/api/*` functions from this repository. Set its production URL as `apiBase` in `config.js` before publishing GitHub Pages.
- Supabase Auth sends email one-time codes and verifies addresses. Supabase Postgres stores quota counters, contacts, and Q&A/match records.
- OpenAI Responses API generates answers using **only the public career data** copied from the original site's `career-data.js`.
- TimeRex handles the meeting calendar. The booking URL lives in `config.js`.

The job attachment is parsed in memory and is not stored. The pasted job text or uploaded filename (up to 2,000 characters), the AI result, session hash, and optional verified contact are stored. Anonymous browser sessions are limited to three Q&A requests total and three match requests per day. A visitor can clear browser storage or use another browser to get a new anonymous session; this is a practical UI limit, not strong identity enforcement. Email verification is required to continue Q&A after the third question.

The work email check rejects common personal email domains, but it does not prove that the visitor represents the organization that owns the address. Successful OTP verification proves access to that mailbox.

## Setup

1. Create a Supabase project and run `db/schema.sql` in its SQL editor. Keep Row Level Security enabled; the functions use the service role key only on the server.
2. In Supabase Auth, enable email and confirmations. Change the **Magic Link / OTP email template** to show `{{ .Token }}` so visitors receive a code. Configure an SMTP sender for production email delivery and set reasonable Auth rate limits.
3. Deploy this repository to Vercel. Add the values from `.env.example` in Vercel's environment settings. `ADMIN_EMAIL` is the only address allowed to read `/api/admin`.
4. Set `apiBase` in `config.js` to the Vercel production origin, for example `https://your-vercel-project.vercel.app` (no trailing slash).
5. Publish the repository's root from `main` with GitHub Pages. The URL will be `https://airikiku.github.io/airi-ai-cv/`; AI features appear within the Japanese and English CV pages.
6. Visit `admin.html`, request an email code with `ADMIN_EMAIL`, and sign in to view the latest 200 interactions. The same records can be inspected directly in Supabase's `interactions` and `visitors` tables.

Do not commit `.env` files or service keys. `config.js` is public and contains only the API origin and booking link. Configure `ALLOWED_ORIGIN=https://airikiku.github.io` in production. Set a retention period and publish a privacy notice before inviting visitors; the current schema does not automatically delete records.

## Career facts

Run `npm run build:knowledge` whenever `career-data.js` changes. This creates `api/_lib/knowledge.json` from the Japanese and English public career explorer. Run `npm run build:pages` after editing `index.html` or `career-data.js` to rebuild the English CV page. The embedded AI section in `en.html` is preserved by that script. Do not copy private `career-os` source files into this repository.

## Local checks

`npm install && npm test`

The static pages can be previewed with `python3 -m http.server 4173`; API calls require a running Vercel dev server and configured environment variables.
