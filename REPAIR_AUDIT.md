# CareerPilot repair and migration audit

Updated: 2026-12-16. This file records the implemented Gemini migration; previous local-model verification is historical and is not evidence of live Gemini operation.

## Preserved application behavior

- Student-facing React routes, authentication flows, Firebase client persistence, and Firestore data structure remain unchanged.
- FastAPI still verifies Firebase ID tokens and derives record ownership from the verified UID.
- Job analysis, NLP extraction, semantic suggestions, skill-gap scoring, readiness logic, company comparison, and PDF generation remain deterministic or use their existing models.
- Roadmap sequencing, prerequisites, task IDs, and study-hour budgeting remain controlled by the existing deterministic engine. Gemini does not change those business rules.

## Gemini migration

- A centralized asynchronous Gemini service reads its API key and model from backend settings, bounds requests and output, applies timeouts, accepts JSON schema output, maps API failures to safe typed errors, and disables provider-side interaction storage for student context.
- Career Assistant retrieval stays limited to the authenticated student's existing Firestore records and conversation history. Gemini receives only the retrieved bounded context and current conversation.
- Interview question generation and answer evaluation continue using the existing Pydantic output schemas and response validation. Validation failures have one bounded repair attempt; provider, rate, and quota failures are not retried as if they were malformed content.
- Student-facing errors do not reveal provider details or credentials.

## Tests

- Mocked tests are maintained in `backend/tests/test_gemini_client.py` and `backend/tests/test_interview_api.py`.
- `backend/tests/test_interview_gemini_integration.py` is opt-in and uses a real API key. Run it only after configuring the key and approving live API calls.
- Run results for this migration are recorded in `DEVELOPMENT_STATUS.md` after verification.

## Still requires owner configuration

- A Gemini API key in `backend/.env`, Google AI Studio project/model access, and confirmation of active free-tier quotas.
- Firebase web configuration, Firebase Admin credentials, Authentication providers, Firestore, and rules deployment.
- Real authenticated end-to-end verification and production hosting configuration.
