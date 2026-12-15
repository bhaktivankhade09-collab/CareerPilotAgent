# CareerPilot — Codebase Audit & Production Implementation Plan

> Historical audit included in the supplied archive. It predates the React/Firebase files present in that archive and recommends Gemini. Current implementation decisions follow the user-provided Hybrid AI specification, which selects local Ollama and prohibits paid generative AI APIs.

**Audit Date:** 2026-12-13  
**Workspace:** `f:\projects\carrerplot\stitch_careerpilot_ai_platform`  
**Scope:** Full inspection of all 16 HTML screens, `careerpilot_design_system.md`, client-side scripts, `localStorage` data flow, security posture, and local development environment.

---

## 1. Existing Project Architecture

- **Current Format:** Static multi-page HTML5 application generated with Stitch, consisting of 16 standalone folders (`*/code.html`) and one design specification (`careerpilot_design_system.md`).
- **Styling & Fonts:** Every HTML file embeds an inline `<script id="tailwind-config">` object loaded via the Tailwind Play CDN (`https://cdn.tailwindcss.com?plugins=forms,container-queries`) and Google Fonts (`Wix Madefor Display`, `Instrument Sans`, `Source Code Pro`, `Material Symbols Outlined`).
  - *Exception:* `public_landing_page/code.html` currently loads Tailwind Play and Material Symbols from Stitch's companion CDN (`https://app-companion-430619.appspot.com/static/cdn/...`).
- **Documentation vs. Filesystem Discrepancy:** `careerpilot_design_system.md` references a `components/` sticker-sheet directory (`components/badge.html`, `button.html`, `card.html`, `input-field.html`, `table.html`, `tabs.html`), which does **not** exist in the workspace.
- **Build, Backend & VCS Status:**
  - A partial frontend scaffold exists in `frontend/` (`package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `eslint.config.js`, `index.html`, `src/index.css`, 5 UI components in `src/components/`, and a `localStorage`-backed `src/context/CareerPilotContext.jsx`), but `node_modules/` is not installed and `src/main.jsx`, `src/App.jsx`, Firebase integration, and all 16 page components are not yet implemented.
  - `backend/` directory exists and is completely empty (no `requirements.txt`, FastAPI service, Pydantic schemas, or PDF generator).
  - Repository hygiene templates (`.gitignore`, `.env.example`, `frontend/.env.example`) exist, but `firestore.rules`, `firebase.json`, and Git initialization (`.git`) are not yet present.
- **Local Environment Tooling Verified:**
  - **Node.js:** `v24.14.0`, **npm:** `11.9.0`, **Python:** `3.12.0`, **pip:** `23.2.1`
  - **Python packages needed in `backend/` virtual environment:** `fastapi`, `uvicorn`, `pydantic`, `reportlab`, `firebase-admin`, `google-genai`, `pytest`, `httpx`, `slowapi`, `python-dotenv`, `pypdf` (for PDF test verification).

---

## 2. Complete Page Inventory

| # | Screen | File Path | Lines | Interactive Elements & Client-Side Behavior | `localStorage` Keys |
|---|--------|-----------|-------|---------------------------------------------|---------------------|
| 1 | Public Landing Page | `public_landing_page/code.html` | 728 | Sticky header, mobile drawer toggle, 4 anchor links (`#home`, `#how-it-works`, `#features`, `#about`), animated `<canvas id="hero-3d-canvas">` (`SkillGraphCanvas` with `prefers-reduced-motion` and resize/unload cleanup), auth/legal links | None |
| 2 | Sign In | `sign_in/code.html` | 296 | Email/password form (`#login-form`), password visibility toggle, Remember Me checkbox (unread), Google sign-in button, links to Forgot Password & Create Account | `careerpilot_user` (write) |
| 3 | Create Account | `create_account/code.html` | 332 | Registration form (`#signup-form`), password/confirm visibility toggles, live password mismatch check, Terms & Privacy checkboxes, Google signup button | `careerpilot_user` (write) |
| 4 | Forgot Password | `forgot_password/code.html` | 189 | Email validation form (`#reset-form`); displays unavailable alert on submit because no auth backend exists | None |
| 5 | Student Onboarding | `student_onboarding/code.html` | 597 | 5-step wizard (`Personal Info`, `Target Role`, `Current Skills`, `Timeline`, `Preferences`), clickable step pills, dynamic role-specific skill matrix (`ROLE_SKILLS_MAP`), custom role input, live summary | `careerpilot_onboarding`, `careerpilot_user` |
| 6 | Student Dashboard | `student_dashboard/code.html` | 538 | Sidebar & mobile drawer, welcome empty state vs. populated overview cards, dynamically computed top gaps, upcoming milestones, recent JDs, projects | Reads `careerpilot_user`, `careerpilot_onboarding`, `careerpilot_jds`, `careerpilot_projects`, `careerpilot_roadmap` |
| 7 | My Career Profile | `my_career_profile/code.html` | 492 | Incomplete-profile banner, inline skill proficiency `<select>` table, Attach Skill Evidence modal (`#evidence-modal`), project cards summary | Reads/writes `careerpilot_onboarding`, `careerpilot_skill_evidence`, `careerpilot_user`, `careerpilot_projects` |
| 8 | Job Description Analyzer | `job_description_analyzer/code.html` | 642 | JD input form (`#jd-company`, `#jd-title`, `#jd-exp`, `#jd-text`), saved JDs list (load/delete), loading skeleton, regex keyword extractor over 38 hardcoded skills, editable mandatory/preferred tag lists | `careerpilot_jds` (read/write), `careerpilot_onboarding`, `careerpilot_user` |
| 9 | Skill Gap Analysis | `skill_gap_analysis/code.html` | 484 | Summary counters, search input (`#gap-search`), priority filter (`#gap-priority-filter`), sortable table columns (`Skill`, `JD Freq`, `Priority`), expandable row rationale | Reads `careerpilot_jds`, `careerpilot_onboarding`, `careerpilot_skill_evidence`, `careerpilot_projects`, `careerpilot_user` |
| 10 | Personalized Learning Roadmap | `personalized_learning_roadmap/code.html` | 529 | Empty state with `Generate My Roadmap`, duration/hours selectors, Regenerate confirmation modal, progress bar, interactive weekly task checkboxes, Month 1 study notes input | `careerpilot_roadmap` (read/write), `careerpilot_jds`, `careerpilot_onboarding`, `careerpilot_user` |
| 11 | Projects & Evidence | `projects_and_evidence/code.html` | 448 | Add/Edit project form (`#project-form`) with GitHub repo regex validation, project list with Edit/Delete actions, empty state | `careerpilot_projects` (read/write), `careerpilot_onboarding`, `careerpilot_user` |
| 12 | Multi-Company Comparison | `multi_company_comparison/code.html` | 417 | Empty state when `< 2` saved JDs, dynamic JD checkboxes, cross-company requirement matrix (`Mandatory`/`Preferred`/`Not Listed`), student status column | Reads `careerpilot_jds`, `careerpilot_onboarding`, `careerpilot_user` |
| 13 | Career Readiness Report | `pdf_report_preview/code.html` | 395 | Empty state when no saved JDs, print-friendly sheet (`@media print` CSS), `Generate Report` button triggering `window.print()` | Reads `careerpilot_user`, `careerpilot_onboarding`, `careerpilot_jds`, `careerpilot_projects`, `careerpilot_roadmap`, `careerpilot_settings` |
| 14 | Settings | `settings/code.html` | 470 | Personal info form, target role/learning style/notification toggles, Change Email modal, Password Reset button (unavailable alert), Delete Account modal (`DELETE` typed confirmation clearing `localStorage`) | Reads/writes/clears all `careerpilot_*` keys |
| 15 | Privacy Policy | `privacy_policy/code.html` | 151 | Static policy document with header/footer navigation | None |
| 16 | Terms and Conditions | `terms_and_conditions/code.html` | 147 | Static terms document with header/footer navigation | None |

---

## 3. Existing Functionality vs. Broken or Simulated Functionality

### Working Client-Side Functionality
- Relative navigation across all 16 `*/code.html` files (255 verified internal links/anchors, 0 broken paths).
- Responsive Tailwind layout, mobile drawer overlays on all 9 workspace screens, and `SkillGraphCanvas` 3D hero animation with `prefers-reduced-motion` handling.
- Client-side form validation (email format, password length/match, required fields, GitHub URL format, 40-char JD minimum).
- Multi-step onboarding state machine with dynamic role-based skill prompts.
- Client-side CRUD in `projects_and_evidence` and saved JD management in `job_description_analyzer` backed by `localStorage`.

### Broken, Simulated, or Missing Production Functionality
1. **Authentication (`sign_in`, `create_account`, `forgot_password`, `settings`):**
   - `sign_in` accepts any syntactically valid email and 6+ character password and redirects to the dashboard without verifying credentials.
   - "Continue with Google" buttons do not invoke Google OAuth; they simply redirect.
   - "Remember me" checkbox (`#login-remember`) has no effect on persistence.
   - Forgot Password and Settings password reset show unavailable alerts because Firebase Auth is not wired.
   - Change Email checks password length `>= 6` locally without re-authenticating against an identity provider.
   - Delete Account only clears `localStorage` and cannot delete a Firebase Auth user or Firestore records.
2. **Database Persistence (All Workspace Pages):**
   - `localStorage` is currently the sole persistence layer. Data is tied to one browser/origin, cannot sync across devices, and is wiped if browser storage is cleared.
3. **Job Description Analyzer (`job_description_analyzer/code.html`):**
   - Extraction uses a client-side regex loop over 37 hardcoded keywords (`KNOWN_SKILLS`) and splits mandatory vs. preferred using a naive index search for `"preferred"` / `"nice to have"`.
   - Does not extract contextual nuances, nuanced experience ranges, certifications, categorized languages vs. frameworks vs. databases vs. tools, or verify with Pydantic/LLM.
4. **Skill Gap Analysis (`skill_gap_analysis/code.html` & `student_dashboard/code.html`):**
   - Uses naive case-insensitive substring matching (`k.toLowerCase().includes(...)`), which can mismatch short names (e.g., `Go` matching `Google` or `Algorithms`, `C` / `Java` vs `JavaScript`).
   - Hardcodes required proficiency as `Intermediate` (mandatory) or `Beginner` (preferred) regardless of the JD text.
   - Does not distinguish `Strongly matched`, `Partially matched`, `Missing`, and `Not yet verified` as separate analytical classifications with traceable backend scoring methodology.
5. **Personalized Learning Roadmap (`personalized_learning_roadmap/code.html`):**
   - `buildRoadmapData()` always generates the exact same 2-month, 4-task template regardless of selected duration (`3`, `6`, `9`, `12` months), daily study hours, learning style, or skill prerequisites.
   - Does not provide curated topics/subtopics, practical exercises, completion criteria, or recommended resources tailored to skill dependencies.
6. **Projects & Evidence (`projects_and_evidence/code.html`, `my_career_profile/code.html`):**
   - Skills cannot be added directly from `my_career_profile` outside onboarding.
   - Skill verification checks string equality against `p.skills` and presence of any `p.repo`, without structured skill-evidence mapping or server validation.
7. **Multi-Company Comparison (`multi_company_comparison/code.html`):**
   - Displays `preferred` skills in the `Key Tools` metadata row rather than extracted tools/platforms/databases, and lacks dedicated views for overlapping vs. company-specific skills and education requirements.
8. **PDF Career Readiness Report (`pdf_report_preview/code.html`):**
   - Relies on `window.print()`, which prints the browser DOM (and cannot produce a consistent, server-generated downloadable PDF file via FastAPI + ReportLab).
9. **Partial `frontend/` Migration Scaffold (`frontend/src/context/CareerPilotContext.jsx`):**
   - Currently still persists all user data to `localStorage` (`careerpilot_*`), replicates the naive substring skill-gap logic, and lacks `main.jsx`, `App.jsx`, Firebase SDK, API client, and page components.

---

## 4. UI, UX, and Codebase Maintainability Problems

1. **Massive Duplication:** The 100-line Tailwind config (`<script id="tailwind-config">`), Google Fonts links, sidebar navigation, mobile drawer markup, drawer toggle JS, `readJSON()`, `esc()`, and toast logic are copy-pasted across 9+ HTML files.
2. **Stitch Viewport Artifact (`min-h-[1024px]`):** All 16 pages use `min-h-[1024px]` with `data-stitch-vh="min-h-[1024px]===min-h-screen"`, forcing unnecessary vertical scroll on standard 768px–900px laptop viewports instead of `min-h-screen`.
3. **Play CDN in Production:** Using `cdn.tailwindcss.com` (and Stitch's `app-companion-430619.appspot.com` proxy on `public_landing_page/code.html`) introduces runtime CSS compilation flash and external proxy fragility. Migrating to Vite + compiled Tailwind CSS resolves this completely.
4. **Route Protection & Onboarding Gate:** Unauthenticated users can open `student_dashboard`, `settings`, etc. directly, and newly registered users who skip onboarding have an empty `skills` object with no inline prompt on the skill table except a link back to onboarding.
5. **Minor CSS / Accessibility Details:**
   - `personalized_learning_roadmap/code.html` line 153 puts both `hidden` attribute and `hidden sm:inline` classes on `#roadmap-schedule-badge` (works due to `[hidden] { display: none !important; }`, but fragile).
   - Dynamic `innerHTML` rendering forces manual `esc()` hygiene; React JSX eliminates raw HTML string assembly.

---

## 5. Security Issues

1. **No Real Authentication or Session Verification:** Anyone can bypass Sign In or open workspace URLs directly.
2. **No Backend Authorization:** There is no server-side verification of Firebase ID tokens; all "user" operations run unverified in browser JS.
3. **No Database Isolation / Security Rules:** Without Cloud Firestore and `firestore.rules`, there is no server-enforced per-student ownership (`request.auth.uid == uid`).
4. **Client-Side Trust & Missing Validation:** All analysis scores, JD extractions, and reports are computed client-side with zero Pydantic input/output validation or rate limiting.
5. **XSS Risk Pattern:** Heavy reliance on manual `innerHTML` template concatenation across 8 workspace pages (mitigated only by manual `esc()` calls).
6. **Missing Repository Hygiene:** No `.gitignore` or `.env.example` files exist yet to prevent accidental commits of `.env`, Firebase service accounts, or API keys.

---

## 6. Backend & Cloud Integration Requirements

1. **Frontend (React + Vite + Tailwind CSS + React Router):**
   - Preserve exact design tokens (`#080A0E`, `#10141C`, `#171D27`, `#1F2735`, `#397BFF`, `#75B7FF`, `Wix Madefor Display`, `Instrument Sans`, `Source Code Pro`, spacing/radius/motion tokens) from `careerpilot_design_system.md`.
   - Implement reusable components (`WorkspaceLayout`, `Sidebar`, `MobileDrawer`, `AuthLayout`, `ProtectedRoute`, `EmptyState`, `Modal`, `Toast`, `LoadingSkeleton`).
   - Keep the existing `*/code.html` folders untouched until the React + Vite app is built and verified.
2. **Firebase Authentication:**
   - Student-only Email/Password sign-up, login (with `browserLocalPersistence` vs `browserSessionPersistence` for Remember Me), password reset email, Google OAuth provider, re-authentication for email updates/account deletion, and real `onAuthStateChanged` session sync.
3. **Cloud Firestore + Security Rules:**
   - Per-student collections under `users/{uid}` (`profile`, `jobDescriptions`, `skillAnalyses`, `roadmaps`, `projects`, `settings`) with strict `firestore.rules` validating `request.auth != null && request.auth.uid == uid` and field types/ownership.
4. **FastAPI Backend (`backend/`):**
   - Firebase Admin SDK token verification dependency (`Authorization: Bearer <id_token>`) extracting `uid` exclusively from the verified token.
   - Endpoints:
     - `GET /api/health`
     - `POST /api/analyze-job-description` (Gemini API structured JSON output + Pydantic validation)
     - `POST /api/analyze-skill-gap` (deterministic, explainable scoring engine comparing JD requirements, profile skills, and verified project evidence)
     - `POST /api/generate-roadmap` (dependency-aware, timeline/hours-calibrated roadmap via Gemini + Pydantic validation + prerequisite ordering)
     - `POST /api/compare-companies` (server-side multi-JD comparison across saved requirements and student proficiency)
     - `POST /api/generate-pdf-report` (server-side ReportLab PDF generation returning `application/pdf` stream)
   - Security controls: `slowapi` rate limiting on AI/PDF endpoints, strict CORS allowlist, `.env` secrets management, structured logging, clean error handling.

---

## 7. Implementation Roadmap (Phased Execution)

- **Phase 1 (Complete):** Full codebase & environment inspection + `CODEBASE_AUDIT.md`.
- **Phase 2 (Current):** Refactoring & implementation plan + `DEVELOPMENT_STATUS.md`.
- **Phase 3:** Initialize Git hygiene (`.gitignore`, `.env.example`), scaffold React + Vite + Tailwind CSS + React Router frontend (`frontend/`), port exact design tokens and all 16 screens preserving existing UI.
- **Phase 4:** Configure Firebase client SDK and implement real Firebase Authentication (Email/Password, Google Sign-In, Password Reset, Remember Me persistence, Protected Routes).
- **Phase 5:** Implement Cloud Firestore data layer and author/validate `firestore.rules` (using the specialist `firestore-rules-author` workflow).
- **Phase 6:** Scaffold FastAPI backend (`backend/`) with Firebase ID token verification middleware, Pydantic schemas, CORS, logging, and rate limiting.
- **Phase 7:** Integrate Gemini API on the FastAPI backend for structured Job Description Analysis (`POST /api/analyze-job-description`).
- **Phase 8:** Implement explainable Skill Gap Analysis (`POST /api/analyze-skill-gap`) and dependency-aware Personalized Learning Roadmap (`POST /api/generate-roadmap`).
- **Phase 9:** Wire Projects & Evidence (Firestore CRUD + skill verification workflow) and Multi-Company Comparison (`POST /api/compare-companies`).
- **Phase 10:** Implement server-side ReportLab PDF generation (`POST /api/generate-pdf-report`) and real file download in the UI.
- **Phase 11:** Comprehensive testing (Pytest backend/AI/PDF/auth tests, frontend build/lint, UI/responsive/empty/loading/error/auth/Firestore rules checks).
- **Phase 12:** Deployment configuration & documentation (`README.md`, Firebase Hosting / Vercel + Google Cloud Run instructions, testing docs, final `DEVELOPMENT_STATUS.md`).
