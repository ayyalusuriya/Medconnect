# MedConnect — AI-First CRM (HCP Interaction Module)

A production-style CRM screen that lets pharmaceutical sales representatives log
interactions with Healthcare Professionals (HCPs) two ways — a **structured form**
or a **natural-language AI Chat Assistant** — both writing to the same record.

---

## 1. Overview

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite, Redux Toolkit (+ RTK Query), React Router, Tailwind CSS, Axios-free (RTK Query fetch), lucide-react icons |
| Backend | FastAPI, SQLAlchemy ORM, Pydantic v2, Uvicorn |
| AI Orchestration | LangGraph (StateGraph agent), Groq SDK |
| LLM | Groq `gemma2-9b-it` (default) / `llama-3.3-70b-versatile` (advanced tasks) |
| Database | PostgreSQL (default) — MySQL supported via one `.env` change |

The AI Chat Assistant and the manual form are two input paths into the **same**
Redux `interactionSlice` and the **same** `POST /api/interaction` record shape,
so a rep can start typing in chat, watch the form auto-fill, tweak a field by
hand, then hit Save.

---

## 2. Architecture

```
┌─────────────────────────────┐        ┌──────────────────────────────────┐
│           FRONTEND           │        │              BACKEND               │
│  React + Redux Toolkit        │  HTTP  │  FastAPI                           │
│  ┌───────────┐ ┌────────────┐│ ─────▶ │  /api/interaction  (CRUD)          │
│  │ Structured │ │ AI Chat     ││ ◀───── │  /api/chat          (LangGraph)    │
│  │ Form       │ │ Assistant   ││        │  /api/voice-summary (Whisper+LLM)  │
│  └─────┬──────┘ └─────┬──────┘│        └───────────────┬────────────────────┘
│        └──────┬───────┘        │                        │
│         interactionSlice       │                LangGraph Agent
└─────────────────────────────┘                        │
                                          Intent Detection → Tool Selection
                                          → Tool Execution → LLM Response
                                          → Database Update
                                                    │
                                     ┌──────────────┴───────────────┐
                                     │ LogInteractionTool            │
                                     │ EditInteractionTool           │
                                     │ SearchInteractionTool         │
                                     │ SummarizeInteractionsTool     │
                                     │ SuggestFollowupTool           │
                                     └───────────────┬───────────────┘
                                                      │
                                              PostgreSQL / MySQL
```

---

## 3. Folder Structure

```
hcp-crm/
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── graph.py        # LangGraph StateGraph workflow
│   │   │   ├── tools.py        # 5 tools (Log/Edit/Search/Summarize/Followup)
│   │   │   └── prompts.py      # Centralized, optimized LLM prompts
│   │   ├── core/config.py      # Settings loaded from .env
│   │   ├── routers/
│   │   │   ├── interaction.py  # CRUD REST API
│   │   │   ├── chat.py         # AI chat endpoint
│   │   │   └── voice.py        # Voice note transcription endpoint
│   │   ├── database.py         # SQLAlchemy engine/session
│   │   ├── models.py           # ORM models (Interaction, ChatMessage)
│   │   ├── schemas.py          # Pydantic request/response models
│   │   ├── groq_client.py      # Groq SDK wrapper
│   │   └── main.py             # FastAPI app entrypoint
│   ├── uploads/                 # Uploaded voice notes
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── InteractionForm.jsx   # Left panel — structured form
│   │   │   └── ChatAssistant.jsx     # Right panel — AI chat
│   │   ├── pages/
│   │   │   ├── LogInteraction.jsx    # Split-screen page
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── InteractionsList.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Settings.jsx
│   │   ├── store/
│   │   │   ├── store.js
│   │   │   ├── apiSlice.js          # RTK Query endpoints
│   │   │   ├── interactionSlice.js  # Form state
│   │   │   ├── chatSlice.js         # Chat conversation state
│   │   │   └── userSlice.js         # Current user / theme
│   │   ├── styles/index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── .env.example
└── README.md
```

---

## 4. Installation

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 14+ (or MySQL 8+)
- A free Groq API key: https://console.groq.com/keys

### 4.1 Clone / unzip and configure environment

```bash
cd hcp-crm
cp .env.example backend/.env
# then edit backend/.env and set GROQ_API_KEY and DATABASE_URL
```

### 4.2 Database Setup

**PostgreSQL (default):**
```sql
CREATE DATABASE hcp_crm;
CREATE USER hcp_user WITH PASSWORD 'hcp_password';
GRANT ALL PRIVILEGES ON DATABASE hcp_crm TO hcp_user;
```
Matching `.env` value:
```
DATABASE_URL=postgresql+psycopg2://hcp_user:hcp_password@localhost:5432/hcp_crm
```

**MySQL (alternative):**
```sql
CREATE DATABASE hcp_crm CHARACTER SET utf8mb4;
CREATE USER 'hcp_user'@'%' IDENTIFIED BY 'hcp_password';
GRANT ALL PRIVILEGES ON hcp_crm.* TO 'hcp_user'@'%';
```
Matching `.env` value:
```
DATABASE_URL=mysql+pymysql://hcp_user:hcp_password@localhost:3306/hcp_crm
```
Tables are created automatically on first backend startup — no manual migration needed.

### 4.3 Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs available at **http://localhost:8000/docs**

### 4.4 Groq Setup

1. Create a key at https://console.groq.com/keys
2. Put it in `backend/.env` as `GROQ_API_KEY=...`
3. Default model is `gemma2-9b-it` (fast, cheap); `llama-3.3-70b-versatile` is
   used automatically for the heavier summarize/follow-up tools.

### 4.5 LangGraph Setup

No separate service required — the agent graph (`backend/app/agent/graph.py`)
is compiled once in-process and invoked per chat request via
`POST /api/chat`. To visualize or extend the graph, edit the node/edge
definitions in `graph.py`; each stage (intent detection, tool selection,
execution, LLM response, DB update) is an isolated, testable function.

### 4.6 Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
App runs at **http://localhost:5173** and proxies `/api/*` to the backend on port 8000.

---

## 5. Running the Full Project

Open two terminals:

```bash
# Terminal 1 — Backend
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Then visit **http://localhost:5173** → you'll land on **Interactions → Log**,
the split-screen HCP interaction logging page.

Try typing this into the AI Chat Assistant (right panel):
> "Met Dr. Smith today. Discussed Product X. Doctor liked efficacy. Shared brochure. Follow-up after two weeks."

Watch the left form auto-fill with doctor name, topics, sentiment, materials, and follow-up.

---

## 6. Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | SQLAlchemy connection string (Postgres or MySQL) | Postgres localhost |
| `GROQ_API_KEY` | Your Groq API key (required) | — |
| `GROQ_DEFAULT_MODEL` | Fast model for extraction/chat | `gemma2-9b-it` |
| `GROQ_ADVANCED_MODEL` | Used for summarize/follow-up reasoning | `llama-3.3-70b-versatile` |
| `BACKEND_CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173` |
| `SECRET_KEY` | App secret (JWT-ready, not yet wired to auth) | — |
| `UPLOAD_DIR` | Where voice notes are stored | `uploads` |
| `VITE_API_BASE_URL` | Frontend → backend base URL | `http://localhost:8000/api` |

---

## 7. API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/interaction` | Create interaction |
| GET | `/api/interaction` | List / filter interactions |
| GET | `/api/interaction/{id}` | Get one interaction |
| PUT | `/api/interaction/{id}` | Update interaction |
| DELETE | `/api/interaction/{id}` | Delete interaction |
| POST | `/api/chat` | Send a message to the LangGraph AI agent |
| POST | `/api/voice-summary` | Upload audio → transcript + summary + extracted fields |
| GET | `/api/health` | Health check |

Full interactive docs: `http://localhost:8000/docs`

---

## 8. Screenshots

_Add screenshots here after running the app locally:_
- `docs/screenshot-log-interaction.png` — Split-screen form + AI chat
- `docs/screenshot-dashboard.png` — Dashboard stats
- `docs/screenshot-dark-mode.png` — Dark mode

---

## 9. Future Improvements

- Real authentication (JWT) + role-based access (Rep / Manager / Admin)
- Redis-backed chat session memory for true multi-turn context
- Streaming LLM responses (SSE) in the chat UI
- Doctor 360° profile page with interaction timeline & prescribing trends
- Offline-first mobile companion (React Native) for field reps
- Automated compliance flagging (off-label discussion detection)
- CSV/Excel export for Reports
- Alembic-managed migrations wired into CI/CD

---

## 10. Notes on Standards Used

- All secrets read from environment variables — nothing hardcoded.
- Backend: typed Pydantic schemas, dependency-injected DB sessions, layered
  routers/services/tools, defensive JSON parsing of LLM output.
- Frontend: RTK Query for server state (caching, loading, error, retries),
  plain Redux slices for local/UI state, componentized, accessible form
  controls, toast-based error/success feedback, responsive Tailwind layout,
  light/dark mode.
