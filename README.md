# CareerPilot

CareerPilot is a student career development workspace with a React/Vite frontend, Firebase authentication and Firestore persistence, and a Python FastAPI intelligence service. AI inference is local through Ollama. NLP and deterministic scoring run independently, so those features continue to work when Ollama is offline.

## Local setup

1. Copy `frontend/.env.example` to `frontend/.env.local` and enter the Firebase web app configuration and API URL.
2. Configure Firebase Authentication (Email/Password and Google) and Firestore; deploy `firestore.rules`.
3. In `backend/`, create a Python environment, install `requirements.txt`, copy `.env.example` to `.env`, and configure Firebase Admin credentials.
4. Install the spaCy English model with `python -m spacy download en_core_web_sm` if enabled for downstream NLP extensions. Sentence Transformers downloads the configured embedding model on first use; for offline deployment, pre-cache model weights.
5. Install and start Ollama, then pull the configured model (default `qwen2.5:3b-instruct`). Keep Ollama bound to localhost or a private network reachable only by FastAPI.
6. Start FastAPI with `uvicorn app.main:app --reload` from `backend/`; start Vite with `npm install` and `npm run dev` from `frontend/`.

The 3B Qwen class model is a starting point for machines with limited memory; larger 7B models need more RAM/VRAM. Actual throughput depends on quantization and hardware. No paid AI API is configured. The app does not fabricate external learning links.

Follow the Windows-first [SETUP_GUIDE.md](SETUP_GUIDE.md) to configure Firebase, the backend, embeddings, and Ollama. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for implemented work and verification limits. All operations requiring saved data must use a valid Firebase ID token.
