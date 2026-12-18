# CareerPilot setup guide (Windows)

This guide starts the existing app locally. React uses Firebase for sign-in and student records; FastAPI verifies Firebase ID tokens and runs NLP, deterministic scoring, local embeddings, and Gemini requests. Only the backend calls Gemini. No local LLM installation is required.

## 1. Prerequisites

- Windows 10/11, Node.js 20 LTS, and Python 3.11 or 3.12.
- A Firebase project that you control.
- A Google AI Studio project/API key with access to the configured Gemini model. Free-tier eligibility and quotas vary by project and region; check the current dashboard. Do not enable billing just to bypass a quota.

Open PowerShell in the extracted `stitch_careerpilot_ai_platform` folder. Do not place Firebase service credentials or `.env` files in source control.

## 2. Configure Firebase

1. In Firebase Console, create/select a project and add a **Web app**. Copy its web configuration values into `frontend/.env.local` (copy `frontend/.env.example` first).
2. Under **Authentication → Sign-in method**, enable Email/Password and Google. For Google sign-in, authorize `localhost` during local development and complete the provider setup.
3. Create a Firestore Database in the intended development region.
4. From the project root, deploy the checked-in rules using Firebase CLI after signing in and selecting the project:

   ```powershell
   npx firebase-tools login
   npx firebase-tools use YOUR_FIREBASE_PROJECT_ID
   npx firebase-tools deploy --only firestore:rules
   ```

5. For the backend, create a service account with the minimum required Firebase Admin/Firestore access. Store its JSON key outside this repository (for example, `%USERPROFILE%\.config\careerpilot\firebase-admin.json`). Set `GOOGLE_APPLICATION_CREDENTIALS` in `backend/.env` to that absolute path and set `FIREBASE_PROJECT_ID` to the same project ID. Never commit or expose this key.
6. Set every `VITE_FIREBASE_*` value in `frontend/.env.local` and set `VITE_API_BASE_URL=http://localhost:8000`. The Gemini key must not be placed in any `VITE_*` variable or frontend file.

The Firebase web configuration is public client configuration; access control depends on Firebase Auth and deployed Firestore rules. The Admin credential and Gemini API key are private backend configuration.

## 3. Configure and start the backend

From PowerShell at the project root:

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

If PowerShell blocks activation, use `backend\.venv\Scripts\python.exe` directly instead of changing machine-wide execution policy. Edit `backend/.env` and set the following:

```dotenv
GEMINI_API_KEY=your_private_key_from_google_ai_studio
GEMINI_MODEL=gemini-3.5-flash-lite
FIREBASE_PROJECT_ID=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=C:/path/outside/repository/firebase-admin.json
ALLOWED_ORIGINS=http://localhost:5173
```

Keep `.env` in the backend only. The existing `.gitignore` excludes `.env` files. `GEMINI_MODEL` can be changed to another model you have verified as supported; no paid model fallback is configured. The default `gemini-3.5-flash-lite` is listed with free-tier token pricing in Google's current [model pricing documentation](https://ai.google.dev/gemini-api/docs/pricing). Free-tier request limits are dynamic and project-specific; check [AI Studio rate limits](https://ai.google.dev/gemini-api/docs/rate-limits). Google states that free-tier content may be used to improve its products, so do not send unnecessary personal student information.

Sentence Transformers downloads the configured embedding model on first use; this requires internet on the first run. To install the optional spaCy model:

```powershell
python -m spacy download en_core_web_sm
```

Start the API from `backend`:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/docs` for the API schema and `http://127.0.0.1:8000/api/health` to see whether Gemini is configured. Health reports configuration only; a successful generation requires a valid key and model access. NLP and deterministic features continue to work when Gemini is unconfigured or unavailable.

## 4. Install and start the frontend

In another PowerShell window at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`). Register a test student, then verify sign-in, profile persistence, job analysis, skill gap, roadmap, projects, Career Assistant, Interview Coach, and PDF report. Firebase features need working Firebase configuration; Gemini features need a valid backend key and available quota.

## 5. Verify locally

Frontend commands from `frontend`:

```powershell
npm test -- --run
npm run lint
npm run build
```

Backend commands from `backend` after activating the virtual environment:

```powershell
python -m compileall -q app tests
pytest -q
```

The opt-in real Gemini integration test makes billable-risk external API requests if the selected project/model is not free-tier eligible. Do not run it until you have configured `GEMINI_API_KEY` and approved live requests. When approved, run only that test with:

```powershell
pytest -q -m integration tests/test_interview_gemini_integration.py
```

Use a test Firebase student and never use production student data for setup verification. The mocked test suite does not require API credentials.

## 6. Before deployment

- Use separate Firebase development and production projects; review `firestore.rules` against the existing collections.
- Set the production frontend origin in backend `ALLOWED_ORIGINS`; use HTTPS for frontend and API.
- Store Firebase Admin credentials and `GEMINI_API_KEY` in the hosting provider's secret manager, never in source control or browser configuration.
- Confirm the host can reach Gemini and Firestore, then verify timeouts, cold starts, concurrency, embeddings, and request limits.
- Keep the chosen model in the free tier and verify current project quotas in AI Studio. The app returns a user-friendly unavailable response for quota/rate errors and does not activate billing or switch to a paid model.
- Add shared rate-limit storage before running multiple backend instances; the current limiter is process-local.
- Curated resources and independent human review of generated coaching remain important before broad production use.

## Troubleshooting

- **Gemini configuration error:** check that `GEMINI_API_KEY` is set in `backend/.env`, restart FastAPI, and ensure the key is not in frontend variables.
- **Gemini quota/rate message:** check the model/project's active limits in AI Studio and retry after the reset/window. The app will not switch to a paid model automatically.
- **Firebase `auth/unauthorized-domain`:** add `localhost` under Authentication authorized domains.
- **Backend token/Firebase errors:** confirm project IDs match and the Admin credential file exists outside the repository and is readable.
- **CORS error:** include the Vite origin in `ALLOWED_ORIGINS`, including scheme and port, then restart FastAPI.
- **Slow first semantic operation:** the embedding model may need to download and load once; it is reused afterward.
- **Vite cannot call the API:** check `VITE_API_BASE_URL`, restart Vite after changing `.env.local`, and confirm FastAPI listens on port 8000.
