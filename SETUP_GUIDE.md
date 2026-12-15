# CareerPilot setup guide (Windows)

This guide starts the existing app locally. The React frontend uses Firebase directly for sign-in and student records; the FastAPI service verifies Firebase ID tokens and runs NLP, scoring, local embeddings, and Ollama requests. No paid generative AI key is needed.

## 1. Prerequisites

- Windows 10/11, Git (optional), Node.js 20 LTS, and Python 3.11 or 3.12.
- Ollama installed on the same computer for local chat/interview features. A 3B quantized model is the practical starting point; a 7B model needs more memory and will be slower on CPU.
- A Firebase project that you control. Firebase billing may be required for some Google Cloud features; local development itself does not imply a paid AI API.

Open PowerShell in the extracted `stitch_careerpilot_ai_platform` folder. Do not place service-account credentials in the repository or commit `.env` files.

## 2. Configure Firebase

1. In Firebase Console, create/select a project and add a **Web app**. Copy its web configuration values into `frontend/.env.local` (copy `frontend/.env.example` first).
2. Under **Authentication → Sign-in method**, enable Email/Password and Google. For Google sign-in, set the local authorized domain (`localhost`) and complete the provider contact/project setup.
3. Create a **Firestore Database** in the intended development region.
4. From the project root, deploy the checked-in rules using Firebase CLI after signing in and selecting the project:

   ```powershell
   npx firebase-tools login
   npx firebase-tools use YOUR_FIREBASE_PROJECT_ID
   npx firebase-tools deploy --only firestore:rules
   ```

5. For the backend, create a service account with the minimum required Firebase Admin/Firestore access, download its JSON key, and store it outside this repository (for example, `%USERPROFILE%\.config\careerpilot\firebase-admin.json`). Set `GOOGLE_APPLICATION_CREDENTIALS` in `backend/.env` to that absolute path and set `FIREBASE_PROJECT_ID` to the same project ID. Protect the key; never add it to Git or expose it to Vite.
6. Copy `frontend/.env.example` to `frontend/.env.local` and set every `VITE_FIREBASE_*` value from the web app configuration. Set `VITE_API_BASE_URL=http://localhost:8000`.

The frontend Firebase web config is public client configuration; access control depends on Firebase Auth and the deployed Firestore rules. The Admin credential is private server configuration.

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

If PowerShell blocks activation, use `backend\.venv\Scripts\python.exe` explicitly instead of changing machine-wide execution policy. Edit `backend/.env`: set the Firebase values/credential path, keep `ALLOWED_ORIGINS=http://localhost:5173`, and review model/time limits. Leave `OLLAMA_BASE_URL=http://127.0.0.1:11434` for a local Ollama install.

Download the configured embedding model on first use. This requires internet for the initial model download; to use an offline machine, pre-cache the weights first. To install the optional spaCy model:

```powershell
python -m spacy download en_core_web_sm
```

Start the API from `backend`:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/docs` for the local API schema and `http://127.0.0.1:8000/api/health` for service/model availability. A healthy API with Ollama marked unavailable can still perform deterministic NLP and skill-gap operations.

## 4. Configure and start Ollama

Install Ollama, open a second PowerShell window, then:

```powershell
ollama pull qwen2.5:3b-instruct
ollama run qwen2.5:3b-instruct
```

Exit the interactive prompt after confirming the model starts. Set `OLLAMA_MODEL` in `backend/.env` to the exact installed model tag. Ollama must stay reachable by the backend on the configured local address. Do not expose port 11434 publicly. If the machine cannot run this model reliably, pull a smaller supported instruct model and update `OLLAMA_MODEL`; conversational features require a reachable compatible Ollama model.

## 5. Install and start the frontend

In another PowerShell window at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`). Register a test student, then verify sign-in, profile persistence, job analysis, gap analysis, roadmap, projects, assistant, interview coach, and PDF report. The assistant and interview coach need Ollama; profile and saved-data flows need working Firebase configuration.

## 6. Verify locally

Frontend commands from `frontend`:

```powershell
npm test -- --run
npm run lint
npm run build
```

Backend commands from `backend` after activating its virtual environment:

```powershell
python -m compileall -q app tests
pytest -q
```

The complete Firebase/Ollama integration must be checked on the configured machine with a test student. Do not use production student data for setup verification.

## 7. Before deployment

- Use separate Firebase development and production projects; deploy and review `firestore.rules` against the exact collections used by the client.
- Set a production frontend origin in backend `ALLOWED_ORIGINS`; use HTTPS for both deployed frontend and API.
- Keep Firebase Admin credentials in the hosting provider's secret manager, not in the source tree.
- Place Ollama on a secured private host reachable only by FastAPI. Public website users cannot reach a developer's local Ollama instance.
- Measure model memory, concurrency, latency, embedding cold-start, and API timeouts on the actual host. Set `OLLAMA_MODEL`, request limits, and timeouts to fit its capacity.
- Add shared rate-limit storage before running multiple API workers; the current limiter is process-local.
- Curated resource links and independent human review of generated interview feedback are still needed for production-quality learning recommendations.

## Troubleshooting

- **Firebase `auth/unauthorized-domain`:** add `localhost` under Authentication authorized domains.
- **Backend token/Firebase errors:** confirm the backend project ID matches the frontend Firebase project and the Admin credential file exists and is readable by that shell.
- **CORS error:** use the Vite origin in `ALLOWED_ORIGINS` (including scheme and port), then restart FastAPI.
- **Assistant says model unavailable:** check Ollama is running, `ollama list` includes the exact `OLLAMA_MODEL`, and the backend URL is reachable locally.
- **Slow first AI operation:** initial embedding model download/loading is expected; later calls reuse the loaded model.
- **Vite cannot call the API:** check `VITE_API_BASE_URL`, restart Vite after changing `.env.local`, and confirm FastAPI is listening on port 8000.
