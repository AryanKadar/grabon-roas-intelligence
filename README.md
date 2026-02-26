<div align="center">

# 🎯 GrabOn ROAS Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Azure OpenAI](https://img.shields.io/badge/Azure_OpenAI-GPT--5-0078D4?style=for-the-badge&logo=microsoft-azure&logoColor=white)](https://azure.microsoft.com/en-us/products/ai-services/openai-service)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

### **Partner Attribution & ROAS Intelligence Platform — Rakuten-Ready**

> A full-stack analytics platform delivering **single-pane-of-glass visibility** across 145 partner distribution channels — powered by **FastAPI**, **React + TypeScript**, and **Azure OpenAI GPT-5**.

[🚀 Quick Start](#-setup--run-instructions) · [📖 API Docs](#-api-reference) · [🏗️ Architecture](#️-system-architecture) · [🤖 AI Narratives](#-features)

</div>

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🏗️ System Architecture](#️-system-architecture)
- [🔬 Backend Deep Dive](#-backend-deep-dive)
- [💻 Tech Stack](#-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🔐 Environment Variables](#-environment-variables)
- [🚀 Setup & Run Instructions](#-setup--run-instructions)
- [📡 API Reference](#-api-reference)
- [🛠 Troubleshooting](#-troubleshooting)

---

## ✨ Features

| Feature | Description | Status |
|---|---|---|
| 🔴 **Live Event Stream** | Simulates Click / Add-to-cart / Purchase partner events in real-time across 10 merchant categories | ✅ Live |
| ⚖️ **3-Model Attribution Engine** | Compare Last Click, First Click, and Linear Position Decay models side-by-side | ✅ Live |
| 💰 **ROAS / CPA Calculator** | Granular breakdowns by channel tier, campaign type (cashback vs coupon), and merchant | ✅ Live |
| 🚨 **Anomaly Detection** | Week-over-Week (WoW) conversion drop alerts with probable cause analysis | ✅ Live |
| 🤖 **Azure OpenAI Narratives** | AI-generated executive performance summaries via GPT-5-Chat | ✅ Live |
| 📊 **Interactive Dashboard** | Toggle attribution models live; see revenue shift in real time | ✅ Live |

---

## 🏗️ System Architecture

```mermaid
graph TB
    subgraph CLIENT ["🌐 Browser / Client"]
        direction TB
        FE["⚡ Frontend — Vite + React + TypeScript<br/>Port: 5173"]

        subgraph PAGES ["Pages"]
            P1["📊 Dashboard"]
            P2["⚖️ Attribution"]
            P3["💰 ROAS"]
            P4["🚨 Anomalies"]
        end

        RQ["🔄 TanStack React Query<br/>(server state & caching)"]
        FE --> P1 & P2 & P3 & P4
        P1 & P2 & P3 & P4 --> RQ
    end

    subgraph BACKEND ["⚙️ Backend — FastAPI + Python 3.11+"]
        direction TB
        subgraph ROUTERS ["🛣️ HTTP Routers"]
            R1["POST /events/simulate"]
            R2["GET  /attribution/"]
            R3["GET  /roas/"]
            R4["GET  /anomalies/"]
            R5["POST /narrative/"]
        end

        subgraph SERVICES ["🧠 Business Services"]
            S1["🎲 EventSimulator"]
            S2["⚖️ AttributionEngine"]
            S3["💰 ROASCalculator"]
            S4["🚨 AnomalyDetector"]
            S5["🤖 OpenAIService"]
        end

        subgraph MODELS ["📐 Data Models"]
            M1["📋 Pydantic v2 Schemas"]
        end

        R1 --> S1
        R2 --> S2
        R3 --> S3
        R4 --> S4
        R5 --> S5
        S1 & S2 & S3 & S4 & S5 --> M1
    end

    subgraph AZURE ["☁️ Azure Cloud"]
        AI["🤖 Azure OpenAI<br/>GPT-5-Chat<br/>Narrative Generation"]
    end

    RQ -- "HTTP / REST (JSON)" --> ROUTERS
    S5 -- "HTTPS / API" --> AI

    style CLIENT fill:#1e3a5f,stroke:#4a9eff,color:#ffffff
    style BACKEND fill:#1a3a2a,stroke:#4ade80,color:#ffffff
    style AZURE fill:#1a2a4a,stroke:#60a5fa,color:#ffffff
    style PAGES fill:#162d4a,stroke:#3b82f6,color:#ffffff
    style ROUTERS fill:#14302a,stroke:#34d399,color:#ffffff
    style SERVICES fill:#14302a,stroke:#34d399,color:#ffffff
    style MODELS fill:#14302a,stroke:#34d399,color:#ffffff
```

---

## 🔬 Backend Deep Dive

### Module Dependency Map

```mermaid
graph LR
    subgraph ENTRY ["🚪 Entry Point"]
        MAIN["main.py<br/>FastAPI Bootstrap<br/>CORS · Routers · Startup"]
        CFG["config.py<br/>Pydantic-Settings<br/>Environment Loader"]
    end

    subgraph ROUTERS ["🛣️ Routers — HTTP Layer"]
        RE["events.py"]
        RA["attribution.py"]
        RR["roas.py"]
        RAN["anomalies.py"]
        RN["narrative.py"]
    end

    subgraph SERVICES ["🧠 Services — Business Logic"]
        SE["event_simulator.py<br/>Synthetic event generation<br/>10 merchant categories"]
        SA["attribution_engine.py<br/>Last-Click · First-Click<br/>Linear Decay"]
        SR["roas_calculator.py<br/>ROAS · CPA · Revenue<br/>per channel & merchant"]
        SD["anomaly_detector.py<br/>WoW threshold breach<br/>& cause detection"]
        SO["openai_service.py<br/>Azure SDK wrapper<br/>async · retry"]
    end

    subgraph MODELS ["📐 Models"]
        SCH["schemas.py<br/>Pydantic v2<br/>Type-safe I/O"]
    end

    MAIN --> CFG
    MAIN --> RE & RA & RR & RAN & RN
    RE --> SE
    RA --> SA
    RR --> SR
    RAN --> SD
    RN --> SO
    SE & SA & SR & SD & SO --> SCH

    style ENTRY fill:#2d1b69,stroke:#a78bfa,color:#ffffff
    style ROUTERS fill:#1a3a5f,stroke:#60a5fa,color:#ffffff
    style SERVICES fill:#1a3a2a,stroke:#4ade80,color:#ffffff
    style MODELS fill:#3a1a2a,stroke:#f472b6,color:#ffffff
```

### Attribution Engine Logic

```mermaid
flowchart TD
    EVT["📥 Raw Events<br/>click → add-to-cart → purchase"] --> SPLIT

    SPLIT{{"⚡ Attribution Engine"}}

    SPLIT --> LC["🔵 Last-Click Model<br/>100% credit to<br/>final touchpoint"]
    SPLIT --> FC["🟢 First-Click Model<br/>100% credit to<br/>first touchpoint"]
    SPLIT --> LD["🟡 Linear Position-Decay<br/>Weighted credit split<br/>across all touchpoints"]

    LC & FC & LD --> REPORT["📊 Unified Attribution Report<br/>ROAS · CPA · Revenue per channel"]

    REPORT --> ROAS["💰 ROAS & CPA Output"]
    REPORT --> AI["🤖 AI Narrative Input"]

    style EVT fill:#1e3a5f,stroke:#4a9eff,color:#ffffff
    style SPLIT fill:#3a1a5a,stroke:#c084fc,color:#ffffff
    style LC fill:#1e3060,stroke:#60a5fa,color:#ffffff
    style FC fill:#1a3a2a,stroke:#4ade80,color:#ffffff
    style LD fill:#3a2a00,stroke:#fbbf24,color:#ffffff
    style REPORT fill:#2d1b69,stroke:#a78bfa,color:#ffffff
    style ROAS fill:#1a3a2a,stroke:#4ade80,color:#ffffff
    style AI fill:#1a2a4a,stroke:#60a5fa,color:#ffffff
```

### AI Narrative Request Flow

```mermaid
sequenceDiagram
    participant B as 🌐 Browser
    participant R as 🛣️ narrative.py Router
    participant S as 🤖 openai_service.py
    participant AZ as ☁️ Azure OpenAI

    B->>R: POST /narrative/ { channel_data, attribution }
    Note over R: Validates via NarrativeRequest schema (Pydantic v2)
    R->>S: generate_narrative(validated_data)
    Note over S: Builds system prompt + user context
    S->>AZ: AsyncAzureOpenAI.chat.completions.create(...)
    AZ-->>S: Stream / Completion tokens
    S-->>R: NarrativeResponse { summary }
    R-->>B: 200 OK { summary: "AI executive report..." }
    Note over B: Renders AI-generated report card
```

---

## 💻 Tech Stack

### Frontend

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 18 |
| Build Tool | Vite | Latest |
| Language | TypeScript | 5+ |
| Styling | TailwindCSS | 3 |
| UI Components | Shadcn UI | Latest |
| Data Visualization | Recharts | 2+ |
| Server State | TanStack React Query | 5 |
| Routing | React Router DOM | 6 |

### Backend

| Layer | Technology | Version |
|---|---|---|
| Framework | FastAPI | ≥ 0.115.0 |
| Server | Uvicorn (ASGI) | ≥ 0.34.0 |
| Language | Python | 3.11+ |
| AI SDK | OpenAI (Azure) | ≥ 1.52.0 |
| Validation | Pydantic v2 | ≥ 2.10.0 |
| Settings | Pydantic-Settings | ≥ 2.7.0 |
| HTTP Client | HTTPX | ≥ 0.28.0 |
| Env Loader | python-dotenv | ≥ 1.0.0 |
| Testing | Pytest + pytest-asyncio | ≥ 8.3.0 |

---

## 📁 Project Structure

```
Grabon/
├── README.md
├── backend.bat              ← Windows: auto venv + install + start backend
├── frontend.bat             ← Windows: auto npm install + start frontend
│
├── Backend/
│   ├── .env                 ← ⚠️  Create this (see Environment Variables)
│   ├── requirements.txt
│   └── app/
│       ├── main.py          ← FastAPI bootstrap, CORS, router registration
│       ├── config.py        ← Pydantic-Settings: reads all .env vars
│       ├── models/
│       │   └── schemas.py   ← Pydantic v2 request/response models
│       ├── routers/
│       │   ├── events.py    ← POST /events/simulate
│       │   ├── attribution.py ← GET /attribution/
│       │   ├── roas.py      ← GET /roas/
│       │   ├── anomalies.py ← GET /anomalies/
│       │   └── narrative.py ← POST /narrative/
│       └── services/
│           ├── event_simulator.py    ← Synthetic event data generation
│           ├── attribution_engine.py ← 3-model attribution logic
│           ├── roas_calculator.py    ← ROAS, CPA, Revenue calculations
│           ├── anomaly_detector.py   ← WoW anomaly detection
│           └── openai_service.py     ← Azure OpenAI async wrapper
│
└── Frontend/
    ├── .env                 ← ⚠️  Create this (see Environment Variables)
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── pages/
        ├── components/
        ├── hooks/
        └── lib/
```

---

## 🔐 Environment Variables

> ⚠️ **Neither `.env` file is committed to git. You must create them manually before running.**

### `Backend/.env`

```env
# ===========================================
# GrabOn ROAS Intelligence Platform — Backend
# ===========================================

# Azure OpenAI Settings
# Get these from: Azure Portal → Cognitive Services → Keys and Endpoint
AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_API_BASE=https://your-resource-name.cognitiveservices.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-5-chat
AZURE_OPENAI_API_VERSION=2024-02-01

# CORS — Origins allowed to call this backend
ALLOWED_ORIGINS=["http://localhost:5173", "http://127.0.0.1:5173"]

# Server Configuration
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# Environment (development | production)
ENVIRONMENT=development

# App Info
APP_NAME=GrabOn ROAS Intelligence API
APP_VERSION=1.0.0
```

| Variable | Required | Description |
|---|---|---|
| `AZURE_OPENAI_API_KEY` | ✅ Yes | Your Azure Cognitive Services API key |
| `AZURE_OPENAI_API_BASE` | ✅ Yes | Your Azure endpoint URL |
| `AZURE_OPENAI_DEPLOYMENT_NAME` | ✅ Yes | Your GPT model deployment name |
| `AZURE_OPENAI_API_VERSION` | ✅ Yes | API version (e.g. `2024-02-01`) |
| `ALLOWED_ORIGINS` | ✅ Yes | JSON array of CORS-allowed origins |
| `BACKEND_HOST` | ⚙️ Optional | Server bind host (default `0.0.0.0`) |
| `BACKEND_PORT` | ⚙️ Optional | Server port (default `8000`) |
| `ENVIRONMENT` | ⚙️ Optional | `development` or `production` |

---

### `Frontend/.env`

```env
# ============================================
# GrabOn ROAS Intelligence Platform — Frontend
# ============================================

# Backend API URL — must match where the FastAPI server is running
VITE_API_URL=http://localhost:8000

# App Metadata
VITE_APP_NAME=GrabOn ROAS Intelligence
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Partner Attribution and ROAS Intelligence Platform (Rakuten-Ready)
```

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | ✅ Yes | Full URL of the FastAPI backend (no trailing slash) |
| `VITE_APP_NAME` | ⚙️ Optional | Application display name |
| `VITE_APP_VERSION` | ⚙️ Optional | Application version string |
| `VITE_APP_DESCRIPTION` | ⚙️ Optional | Application description |

> **Note:** All Vite env vars must be prefixed with `VITE_` to be exposed to the browser bundle.

---

## 🚀 Setup & Run Instructions

### Prerequisites

- **Node.js** ≥ 18 and **npm** ≥ 9 — [Download](https://nodejs.org/)
- **Python** ≥ 3.11 — [Download](https://www.python.org/)
- An **Azure OpenAI** resource with a GPT deployment — [Azure Portal](https://portal.azure.com/)

---

### ⚡ Option A — Quick Start (Windows Batch Scripts) ✅ Recommended

Both scripts handle virtual environment creation, dependency installation, and server startup automatically.

**Step 1:** Create your `.env` files (see [Environment Variables](#-environment-variables) above).

**Step 2:** Start the **Backend** in a terminal from the project root:
```powershell
.\backend.bat
```
*Or simply double-click `backend.bat` in File Explorer.*

**Step 3:** Start the **Frontend** in a **second** terminal from the project root:
```powershell
.\frontend.bat
```
*Or simply double-click `frontend.bat` in File Explorer.*

✅ App ready at **http://localhost:5173**

---

### 🔧 Option B — Manual Setup

#### 1. Backend

```bash
cd Backend
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

✅ Backend API: **http://localhost:8000**  
📄 Swagger Docs: **http://localhost:8000/docs**  
📄 ReDoc: **http://localhost:8000/redoc**

#### 2. Frontend

```bash
cd Frontend
npm install
npm run dev -- --port 5173
```

✅ Frontend: **http://localhost:5173**

---

### ✅ Verify Everything is Working

| Check | URL | Expected |
|---|---|---|
| Frontend Dashboard | http://localhost:5173 | GrabOn dashboard loads |
| Backend Health | http://localhost:8000 | `{"status":"ok"}` JSON |
| Swagger UI | http://localhost:8000/docs | Interactive API docs |
| Attribution API | http://localhost:8000/attribution/ | Attribution JSON response |

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `POST` | `/events/simulate` | Simulate a batch of partner events |
| `GET` | `/attribution/` | Run all 3 attribution models |
| `GET` | `/roas/` | ROAS & CPA metrics by channel/merchant |
| `GET` | `/anomalies/` | WoW anomaly detection report |
| `POST` | `/narrative/` | Generate AI executive summary (Azure OpenAI) |

> Full interactive documentation available at **http://localhost:8000/docs** when the backend is running.

---

## 🛠 Troubleshooting

| Issue | Likely Cause | Fix |
|---|---|---|
| `401 Unauthorized` from `/narrative/` | Invalid Azure API key | Double-check `AZURE_OPENAI_API_KEY` in `Backend/.env` |
| Frontend can't reach backend | Wrong `VITE_API_URL` | Ensure `VITE_API_URL=http://localhost:8000` in `Frontend/.env` |
| CORS error in browser | Origin not whitelisted | Add your frontend origin to `ALLOWED_ORIGINS` in `Backend/.env` |
| `ModuleNotFoundError` | venv not activated | Run `venv\Scripts\activate` first, then retry |
| Port already in use | Another process on 8000/5173 | Kill the process or change port in `.env` |

---

<div align="center">

**Built with ❤️ for GrabOn | VibeCoder Challenge 2025**

*Partner Attribution & ROAS Intelligence — Rakuten-Ready*

</div>
