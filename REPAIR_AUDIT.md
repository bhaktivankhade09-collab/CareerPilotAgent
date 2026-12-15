# CareerPilot repair audit

Updated 2026-12-15. The supplied `CODEBASE_AUDIT.md` is retained as historical source material; this note records the current implementation fixes and what still needs environment-level verification.

## User-visible defects found and repaired

| Area | Root cause | Repair |
|---|---|---|
| Learning roadmap | API phase/task keys did not match the fields the page reads. Tasks could appear under every phase, with repetitive milestones, and planning ignored the requested role/dependencies. | Added role and skill lesson curricula, prerequisite ordering and study-hour budgeting; returned frontend-compatible phase/task fields and stable task IDs so saved completion state can be retained. |
| Company comparison | API returned a `companies` payload the page did not consume; the page expected a matrix and could dereference missing data. Failed requests had no useful retry state. | API now builds common/unique skills, company metadata and the comparison matrix; page validates data, handles fewer than two selections and shows an error with retry. Evidence from the student is explicitly unverified. |
| Skill gap and readiness display | UI fields for classification, evidence, frequency, priority, and recommended action were incomplete or used mismatched labels. Job frequency could be wrong. | API enriches each gap deterministically with actual selected-job frequency, consistent labels, evidence status and reason/action text. |
| Assistant responsiveness/context | Firestore and cold embedding work could block async requests; retrieval and chat input/context needed stronger bounds; saved history was not restored in the UI. | Retrieval/history work runs in bounded worker tasks, retrieval is limited to authenticated student's records, requests/context are bounded, Ollama client is reused, UI loads history and supports retry. |
| Interview generation/evaluation | JSON was requested in prompt text only, and the small model sometimes returned an unexpected shape/category or stopped mid-response. Evaluation could return a generic 502 after malformed output or a token-limit stop. The page also exposed implementation details in its intro and error text. | Added Ollama JSON-schema constrained question and rubric output, category normalization, response validation, relevant role/level/skill context, duplicate rejection, lower-variance generation, and one retry only for malformed/truncated responses. Rubric output is bounded to keep it concise. Detailed failures are logged; the page shows student-friendly copy and supports retry. |

## Verification completed here

- Frontend Vitest: 4 tests passed for comparison rendering/error recovery and interview question generation, HR selection, question switching, answer submission, feedback rendering, and retry behavior.
- Frontend ESLint: passed with one existing Fast Refresh warning in `CareerPilotContext.jsx`.
- Frontend production build: passed; Vite reports the main JavaScript chunk is about 871 KB before gzip and recommends code splitting.
- Backend unit/endpoint suite: 19 passed.
- Live Ollama integration: passed twice consecutively with the configured `qwen2.5:3b-instruct` model. Each run generated and validated Technical and HR questions, then evaluated a submitted answer and returned rubric feedback. The backend health endpoint reported the configured model available.
- The signed-in browser page displayed a generated Technical question. Browser automation did not perform the button click because the window reported active user input; frontend component tests exercised its button handler and rendered response.

The live integration used a test-only authenticated student override in FastAPI; it did not exercise real Firebase token verification or Firestore ownership rules.

## Still requires local credentials, services, or representative validation

- Firebase web app config, Email/Password and Google provider setup, Firestore database/rules deployment, and backend Admin credentials.
- Ongoing human review of interview output quality across varied student profiles and job roles.
- First-use Sentence Transformers model download and quality/latency benchmark on representative job descriptions and student profiles. Thresholds are initial values, not calibrated claims.
- Full authenticated end-to-end flows, including cross-student access denial and report generation, in the configured Firebase project.
- Curated learning resource/interview datasets and production deployment hardening (HTTPS, secret management, shared rate limits, monitoring, model host isolation).

Follow [SETUP_GUIDE.md](SETUP_GUIDE.md) for Firebase and remaining setup steps. Live Ollama question generation and answer evaluation were exercised as described above; they do not establish live Firebase integration or production readiness.
