# AI Code Assistant

AI Code Assistant is a web app for asking questions about a codebase and generating code-focused suggestions. The frontend is built with Next.js and TypeScript; the backend is a FastAPI service that sends prompts and source context to Gemini. ChromaDB stores code chunks for retrieval.

## Features

- **Explain code:** Ask Gemini for a step-by-step explanation of the selected file or project context.
- **Find bugs:** Request potential defects and security issues, with explanations and suggested fixes.
- **Generate code:** Ask for a helper, extension, or other implementation and review it in chat.
- **Generate documentation:** Create Markdown documentation for a selected file, with source citations.
- **Write tests:** Generate pytest code from the selected source file. Review the imports and assumptions before running the output; the app does not run the generated tests for you.
- **Refactor code:** Ask for an improved implementation and explanation. Suggestions appear in chat and are not automatically applied to source files.

The chat actions use Gemini responses rendered in the app. Documentation and test generation also have dedicated backend endpoints.

## Requirements

- Node.js 18.17 or newer and npm
- Python 3.11 or newer (Python 3.10 may run but the Google SDK can show a support warning)
- A Gemini API key

## Local setup

Run these commands from the repository root.

### 1. Configure environment variables

Copy the example file and edit `.env` with your own values:

```powershell
Copy-Item .env.example .env
```

Set the following values in `.env`:

```dotenv
GEMINI_API_KEY=your-gemini-api-key
JWT_SECRET_KEY=your-long-random-secret
APP_ENV=development
ALLOW_ANONYMOUS_AUTH=true
```

Keep `.env` private. It is ignored by Git; `.env.example` contains placeholders only. Anonymous access is intended for local development.

### 2. Install dependencies

Create and activate a Python virtual environment, then install the backend packages:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r backend\requirements.txt
```

In a terminal at the repository root, install the frontend packages:

```powershell
npm install
```

### 3. Start the backend

In the first terminal, from the repository root:

```powershell
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend health endpoint is [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

### 4. Start the frontend

In a second terminal, also from the repository root:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Next.js development server forwards `/api/*` requests to the backend on port 8000, so keep both processes running.

## Using the app

1. Open the chat view and select or upload a project.
2. Select the file you want the answer grounded in.
3. Choose one of the feature cards or enter a prompt in chat.
4. Review the generated answer and its citations where provided.

Generated code, refactors, and tests are suggestions. Review them before applying them to your project.

## API overview

The API is served under `/api/v1`:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/chat` | Ask a codebase question; accepts prompt, project ID, and optional context chunks. |
| `POST` | `/api/v1/generate-docs` | Generate Markdown documentation from supplied source context. |
| `POST` | `/api/v1/generate-tests` | Generate pytest code; source must be provided in `context_chunks`. |
| `POST` | `/api/v1/ingest` | Upload and index a ZIP project. |
| `POST` | `/api/v1/auth/register` | Register a local development account. |
| `POST` | `/api/v1/auth/login` | Log in and receive a JWT. |

The backend API docs are available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) while the backend is running.

## Checks

Run these from the repository root:

```powershell
npm run lint
npx tsc --noEmit
npm run test:backend
npm run build
```

There is also an optional live documentation check. Start both servers first, then run:

```powershell
python test_generate_docs_e2e.py
```

This sends requests through the local backend and frontend proxy and requires a working Gemini API key.

## Development and deployment notes

- ChromaDB data is local and stored in `chroma_db/`; it is not committed to Git.
- The development authentication store is in memory, so registered accounts are lost when the backend process restarts. Use persistent storage before deploying.
- For production, set `APP_ENV=production`, provide a strong `JWT_SECRET_KEY`, and set `ALLOW_ANONYMOUS_AUTH=false`. Production authentication should use a persistent user store and secure deployment settings.
- The app depends on the Gemini API and falls back to a secondary Gemini model if its primary model call fails.
