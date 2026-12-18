# CareerPilot Development Status

Updated: 2026-12-16

## Current state

CareerPilot uses Google's official `google-genai` SDK and Interactions API through a centralized backend service for its Career Assistant, interview question generation, and interview answer evaluation. Provider-side interaction storage is disabled; the Gemini key is read only from the backend environment. The configured default model is `gemini-3.5-flash-lite`; free access and quotas must be confirmed in the owner's AI Studio project.

The existing React/Vite application, Firebase authentication and Firestore data model, NLP extraction, semantic embeddings/retrieval, deterministic skill-gap and readiness calculations, company comparison, recommendations, PDF generation, and deterministic dependency/hour-aware roadmap engine are retained. Gemini does not control roadmap ordering or workload calculations.

## Verification status

- Backend automated suite: **30 passed, 1 skipped**. Mocked Gemini service tests cover structured generation, empty output, provider errors, quota/rate errors, timeout, missing configuration, and input limits; endpoint tests cover question generation, validation/retry, safe failures, and answer evaluation. The skipped test is the explicitly opt-in live Gemini integration.
- Backend `compileall` passed.
- Frontend Vitest: **4 passed**. ESLint passed with the pre-existing Fast Refresh warning in `CareerPilotContext.jsx`.
- Frontend production build passed to a temporary output directory; Vite reported the existing large JavaScript chunk advisory (~871 KB before gzip).
- The live Gemini integration was not run. It requires a configured key and explicit approval for real external API requests.
- Previous local-model test results in historical audit documents do not verify Gemini behavior.
- Firebase, Firestore rules, live frontend-to-Gemini generation, and deployment require the owner's configured services and environment.

## Setup and known limits

- Set `GEMINI_API_KEY` only in `backend/.env`; set `GEMINI_MODEL` there if selecting another supported model. Never put the Gemini key in `frontend/.env.local`.
- Complete Firebase web and Admin configuration using [SETUP_GUIDE.md](SETUP_GUIDE.md).
- Free-tier quota is not unlimited. Google may use free-tier submitted content to improve its products; avoid sending unnecessary personal student information. The application does not switch to paid models or activate billing when a quota is reached.
- Live embedding availability/quality, Firebase ownership behavior in the configured project, and deployment readiness still require environment-level checks.

## Existing project limitations

- Curated learning-resource and interview-question datasets are intentionally not fabricated; the roadmap does not invent resource URLs.
- Student-submitted project evidence remains unverified.
- Semantic thresholds are initial values and have not been calibrated against a representative dataset.
- The current rate limiter is process-local; multi-instance production deployment needs shared rate-limit storage.
