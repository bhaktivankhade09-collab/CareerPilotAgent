# CareerPilot

CareerPilot is a student career development workspace with a React/Vite frontend, Firebase authentication and Firestore persistence, and a Python FastAPI intelligence service. The Career Assistant and interview coaching features use Google's Gemini API through the backend. NLP, semantic matching, deterministic scoring, recommendations, and roadmap scheduling continue to run in the existing Python services.

## Local setup

1. Copy `frontend/.env.example` to `frontend/.env.local` and enter the Firebase web app configuration and API URL. Never put a Gemini key in frontend configuration.
2. Configure Firebase Authentication (Email/Password and Google) and Firestore; deploy `firestore.rules`.
3. In `backend/`, create a Python environment, install `requirements.txt`, copy `.env.example` to `.env`, and configure Firebase Admin credentials plus `GEMINI_API_KEY`.
4. Install the spaCy English model with `python -m spacy download en_core_web_sm` if enabled. Sentence Transformers downloads the configured embedding model on first use; for offline deployment, pre-cache model weights.
5. Start FastAPI with `uvicorn app.main:app --reload` from `backend/`; start Vite with `npm install` and `npm run dev` from `frontend/`.

The default model is `gemini-3.5-flash-lite`, configurable with `GEMINI_MODEL`. Free-tier access, rate limits, and data terms depend on the Google AI Studio project and can change. Do not enable billing to work around quota exhaustion. See Google's [models and pricing](https://ai.google.dev/gemini-api/docs/pricing) and [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits). All operations requiring saved student data must use a valid Firebase ID token.

Follow the Windows-first [SETUP_GUIDE.md](SETUP_GUIDE.md) for Firebase and backend setup. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for implementation and verification status.
