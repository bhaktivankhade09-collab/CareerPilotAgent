# CareerPilot Development Status

Updated: 2026-12-15

## Current state

The provided archive already contains a React/Vite student application, all 16 migrated routes, Firebase client authentication and Firestore data access scaffolding. The supplied `CODEBASE_AUDIT.md` and earlier status are historical snapshots; they describe an older branch and recommend Gemini. The active implementation follows the project owner's Hybrid AI specification and does not call a paid generative AI API.

## Implemented in this workspace

- Student-facing React routes, protected workspace pages, Firebase email/password and Google auth flows, remember-me persistence, Firestore client persistence, and workspace data operations.
- FastAPI service with Firebase ID token verification; API ownership derives from the verified token UID.
- Editable JSON skill taxonomy; boundary-aware canonical skill extraction with source evidence; structured job analysis; deterministic skill gap categories, priorities, and readiness estimate; prerequisite ordering and hour-aware roadmap task planning.
- Optional Sentence Transformers semantic suggestions and per-student semantic retrieval. Missing weights/database preserve deterministic NLP features and are reported as unavailable.
- Ollama client with configurable model/base URL, bounded inputs/output, and timeout; career assistant and interview feedback endpoints return an explicit unavailable response when Ollama cannot be reached.
- Authenticated career assistant UI with per-student semantic context retrieval and conversation history; interview question generation and structured rubric evaluation UI/endpoints.
- ReportLab PDF endpoint, CORS allowlist, and owner-only Firestore rules.
- Deployment/configuration templates and this status file.
- Repaired the company comparison response/UI contract, including selection validation, recoverable errors, retry, and unverified labels for student-submitted evidence.
- Repaired roadmap phase/task fields and task IDs consumed by the UI; planning now uses role goals, skill prerequisites, study hours, and distinct lesson content.
- Filled the skill-gap fields consumed by the UI and bounded semantic work off the async request loop.
- Bounded assistant context/history retrieval and Ollama requests; the assistant UI loads history and can retry failed questions. Interview outputs use structured validation with a bounded repair attempt.
- Interview generation now uses Ollama JSON-schema constrained output, category normalization, final response validation, and a single retry only for malformed or truncated responses. Answer evaluation uses a compact constrained rubric schema and a single retry for malformed or truncated output; both features log details server-side and return student-friendly errors.
- Added a Windows-first local Firebase/backend/Ollama setup walkthrough in [SETUP_GUIDE.md](SETUP_GUIDE.md).

## Not verified / pending external setup

- Install backend requirements, download the configured Sentence Transformers model weights, install spaCy's `en_core_web_sm` model if using it, and pull an Ollama model such as `qwen2.5:3b-instruct` (model choice depends on available RAM/VRAM).
- Configure a Firebase project, enable Email/Password and Google providers, provision Firestore, deploy `firestore.rules`, and configure service-account/ADC credentials for FastAPI.
- Set frontend Firebase config and `VITE_API_BASE_URL`; set backend `.env` values from `.env.example`.
- Live Firebase, embedding latency/quality, full student RAG, production hosting, and cross-user rules must be validated in the configured environment.
- Learning-resource and interview-question curated datasets remain empty; the roadmap intentionally does not fabricate resource URLs. Semantic thresholds are initial conservative defaults and require a representative evaluation set before calibration claims.
- Model output quality still needs ongoing human review across varied role/profile content. Per-process rate limiting is configured; production should use shared rate-limit storage when running multiple backend instances. Request audit metrics and complete production deployment automation remain pending.
- Projects and linked URLs are currently student-submitted evidence. They are never labeled verified by the API; an administrative or automated evidence-review workflow is needed before they can qualify for the verified-match category.

## Tests

Verification on 2026-12-15: frontend Vitest 4/4 passed; `npm run lint` passed with one existing Fast Refresh warning in `CareerPilotContext.jsx`; `npm run build` passed with Vite's large-chunk advisory; backend unit/endpoint tests passed (19 passed). Live Ollama integration passed twice consecutively, generating Technical and HR questions and evaluating an answer. The signed-in browser page displayed a generated question. Browser automation did not perform the button click because it detected active user input; the frontend component tests cover its handler, question display, answer submission, feedback rendering, and retry state.

Local checks do not claim live Firebase Auth/Firestore rules, semantic embedding quality, or deployment success. Configure those services and run complete verification using [SETUP_GUIDE.md](SETUP_GUIDE.md).
