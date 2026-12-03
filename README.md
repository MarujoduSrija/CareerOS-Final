# CareerOS — Parallel Career Reality Simulator

> **From career confusion to career clarity.**  
> CareerOS is an AI-powered career operating system that helps students explore parallel career futures, simulate real 30/60/90-day branching decisions, diagnose skill gaps, build starter proof-of-work projects, and consult a profile-grounded AI Career Mentor.

---

## Chosen Vertical

**Education & Student Career Guidance (Early-Career Readiness & Decision Support)**

Target persona: university students, bootcamp learners, and early-career switchers who struggle to pick between technical paths (such as **Systems Engineer**, **Product Designer**, and **Data Analyst**) and need realistic, context-aware visibility into day-to-day work, skill gaps, trade-offs, and weekly next steps before committing months of effort.

---

## Approach and Logic

CareerOS pairs **deterministic, context-aware decision modeling** with **schema-constrained Gemini AI reasoning** so recommendations stay practical, honest, and grounded in what the student actually inputs:

1. **Profile Grounding (`normalizeStudentProfile` & `src/utils/profileUtils.ts`)**
   - Captures education stage (`High School`, `Undergraduate`, `Graduate / Master’s`, `Bootcamp / Self-Taught`), skill level (`Beginner`, `Intermediate`, `Advanced`), weekly time budget (`3–5 hrs`, `5–10 hrs`, `10+ hrs`), current skills, core interests, and career goal.
   - Prevents fabricated background: simulations explicitly separate **actual starting assets** from **hypothetical simulated milestones**.

2. **Two-Layer Simulation Engine**
   - **AI Reality & Career Future Simulation (`POST /api/simulate-reality`, `POST /api/simulate-career-future`):** Uses Gemini (`gemini-4-hydrogen`) on the server with strict OpenAPI/JSON response schemas (`SIMULATION_RESPONSE_SCHEMA`, `CAREER_FUTURE_RESPONSE_SCHEMA`), system-level grounding constraints, bounded retries (`generateSimulationWithRetry`) with exponential backoff on transient failures, and transparent local **Sample Demo Mode** fallback if `GEMINI_API_KEY` is unavailable or quota-limited.
   - **Interactive 7-Stage Branching Engine (`src/data/systemsEngineerBranches.ts`):** Models Day 30, Day 60, and Day 90 engineering forks (e.g., *Linux & Shell Automation* vs. *Networking* vs. *Backend Services* → *Resilient API* vs. *Docker Deploy* vs. *Open Source* → *Infrastructure* vs. *Backend Systems* vs. *Cloud*). Computes cumulative path consequences, bottleneck/leverage notes, starter assets vs. target goals, and side-by-side **Scenario A vs. Scenario B** branch diffs.

3. **Context-Driven Mentor & Dashboard Reasoning (`POST /api/career-mentor`, `POST /api/dashboard-insight`)**
   - Sends only bounded, sanitized context (active career track, normalized profile, completed milestones, and simulated futures) wrapped inside explicit untrusted-data delimiters to generate focused next actions, follow-up questions, and weekly priorities.

---

## How the Solution Works

1. **Opening & Clarity Preview (`OpeningView.tsx`)**
   - Introduces the core student confusion problem through a shared real-world campus canteen bottleneck scenario viewed across three lenses, plus an interactive **01 · Starting Point → 02 · Action → 03 · Roadmap** preview.
2. **Parallel Reality Simulator (`PerspectiveSelectionView.tsx`)**
   - Students switch between **Systems Engineer**, **Product Designer**, and **Data Analyst**, register/edit their starting profile in `StudentProfileModal`, and launch either a personalized Gemini future simulation or an interactive Sample Demo simulation.
   - Inside the **7-Stage Systems Engineer Simulation (`SystemsEngineerBranchingSimulation.tsx`)**, students inspect their Baseline Reality, Skill Gap Map, Day 30/60/90 decision forks, Alternate Future Comparisons, and exportable Final Roadmap.
3. **Unified Student Dashboard (`StudentDashboardView.tsx`)**
   - **Career Compass:** Search, filter by domain, diagnose skill gaps, and compare roles side-by-side.
   - **Roadmap & Weekly Action Plan:** Interactive milestone checklists across *Foundation*, *Build Proof*, and *Launch Ready* phases, plus weekly pace planning calibrated to the user's `weeklyHours`.
   - **Learning Hub, Build Showcase & Opportunity Hub:** Structured study modules, hands-on starter project milestone trackers with copyable GitHub README templates, and sample opportunity preparation checklists.
   - **Professional Identity Builder:** Interactive Resume & Projects composer with validated project/achievement/experience editors and one-click `Copy Resume Draft`.
   - **AI Career Mentor:** Conversational chat workspace grounded in the student's profile, featuring quick starter prompts, retryable error states, and actionable checklists.
4. **Client Persistence (`src/utils/careerOsStorage.ts`)**
   - Saves profile, active career focus, simulated futures, roadmap progress, build steps, saved opportunities, and professional identity state locally in `localStorage` (`careeros_workspace_v1`) with schema sanitization and write deduplication.

---

## Assumptions Made

- **Single-User Browser Persistence:** Student profiles, milestones, and resume drafts are stored locally in browser `localStorage` (`careeros_workspace_v1`) rather than a multi-user remote database; no user accounts or external auth are required.
- **Simulation Projections Are Educational Models:** Any quantitative figures (such as estimated canteen wait-time reductions, throughput gains, or Day 30/60/90 readiness estimates) are illustrative modeling projections designed to show trade-offs—not guaranteed job placement or measured production telemetry.
- **No Fabricated Live Job Links:** Sample opportunity tracks in Opportunity Hub provide preparation checklists and guidance without inventing unverified live application URLs or external job boards.
- **Server-Side AI Key Requirement:** Live Gemini responses require `GEMINI_API_KEY` set in the server environment (`.env` or host secrets). When unset or rate-limited, API routes return clean structured JSON errors (`503 MISSING_API_KEY` / `429 QUOTA_EXHAUSTED`) and the UI offers local Sample Demo mode so every workflow remains testable.
- **Text-Based Resume Builder (No Binary File Upload):** Resume crafting and validation are implemented as an interactive structured form builder + clipboard export rather than `.pdf`/`.docx` binary uploads.

---

## Architecture

- **Frontend:** React 19, TypeScript (`strict: true`), Vite, Tailwind CSS v4, Motion, Lucide React
- **Backend (`server.ts` + `server/`):** Modular Express app (`server/app.ts`, `server/rateLimit.ts`, `server/gemini.ts`, `server/prompts.ts`, `server/schemas.ts`, `server/types.ts`) serving `/api/*` endpoints and Vite/static assets on port `3000`
- **Media Optimization:** Responsive WebP visual assets (`src/assets/images/*.webp`) keeping total repository source size well under the 10 MB hackathon limit
- **API Endpoints:**
  - `POST /api/simulate-reality`
  - `POST /api/simulate-career-future`
  - `POST /api/dashboard-insight`
  - `POST /api/career-mentor`

---

## Security, Accessibility & Testing

- **Security:**
  - `GEMINI_API_KEY` stays strictly server-side and is scrubbed from error logs and client responses.
  - Per-IP in-memory rate limiting (`server/rateLimit.ts`) protects all four `/api/*` AI routes, returning `429 RATE_LIMITED` with `Retry-After` and `X-RateLimit-*` headers (distinct from upstream `QUOTA_EXHAUSTED`).
  - `trust proxy` defaults to `false` unless explicitly configured via `TRUST_PROXY`, preventing spoofed `X-Forwarded-For` rate-limit bypasses.
  - Defense-in-depth headers: environment-aware `Content-Security-Policy` (`script-src 'self'` in production while preserving iframe embedding and Google Fonts), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`; `x-powered-by` disabled.
  - `100kb` JSON limit, strict plain-object/type/length validation (`400`), prompt-injection sanitization & untrusted-data delimiters (`<<<BEGIN_UNTRUSTED_STUDENT_DATA>>>`), and non-leaking HTTP `500` error responses.
- **Accessibility (WCAG 2.2 AA practices):**
  - `#main-content` skip link, semantic landmarks, screen-reader route announcements (`aria-live="polite"`), automatic focus movement on view change, and `<MotionConfig reducedMotion="user">`.
  - Full keyboard focus trap, focus restoration, and `Escape` dismissal inside `StudentProfileModal` and mobile navigation drawer.
  - WAI-ARIA `tablist`/`tab`/`tabpanel` and `radiogroup` relationships with `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation and roving `tabIndex` across all tabbed dashboards and branching simulators.
- **Automated Verification (`89` tests across `17` suites; `79.19%` statements / `81.03%` lines coverage; `.github/workflows/ci.yml` CI pipeline):**
  - **Unit tests (`tests/unit/`):** Storage migration & deduplication, profile normalization helpers, SSE/JSON parsing, backend prompt/injection sanitization & error scrubbing, branching simulation math, demo generator, and professional identity formatters.
  - **Integration tests (`tests/integration/`):** Express + Supertest coverage across `server.ts` and all 4 `/api/*` endpoints (CSP headers, per-IP rate limiting `429`, anti-spoofing proxy handling, validation `400`, missing key `503`, transient `503` retry recovery, `403`/`429`/`500`/`502`/`504`, `413` oversized body, `404`/`405`).
  - **UI & Accessibility tests (`tests/ui/`):** End-to-end registration, persistence across reload, responsive mobile drawer & desktop sidebar, Product Designer & Data Analyst `200 OK` simulations, AI Insight/Mentor error & retry UX, WCAG focus-trap & WAI-ARIA keyboard navigation, and Systems Engineer Day 30/60/90 branching flows.

---

## Setup & Scripts

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env`):
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```
3. Run commands:
   - `npm run dev` — Start Express + Vite dev server on `http://localhost:3000`
   - `npm run build` — Build production bundle (`dist/`)
   - `npm start` — Start production Node server (`node server.ts`)
   - `npm run lint` — TypeScript strict typecheck (`tsc --noEmit`)
   - `npm test` — Run all unit, integration, and UI tests (`vitest run`)
   - `npm run test:coverage` — Run tests with V8 coverage report (`coverage/`)
