# RiskLens AI

### Explainable Risk Monitoring & Internal Audit Analytics

RiskLens AI is a risk-monitoring and internal-audit analytics platform designed to help users explore audit risk, review findings, monitor action plans, and identify unusual audit patterns through a centralized dashboard.

The project combines **deterministic, explainable risk rules** with **machine-learning-based anomaly detection**. It is built around synthetic data and is intended as a demonstrable analytics platform—not a production fraud-detection system.

---

## Overview

Internal audit teams often need to bring together audit records, control information, findings, and remediation actions to understand where attention may be required.

RiskLens AI provides a unified, read-only interface for exploring this information, with date-aware views and traceable relationships between audits, findings, and action plans.

### Key capabilities

- **Risk Dashboard** — Overview of risk scores, severity, risk-rule hits, and unresolved items.
- **Audit Register** — Browse audit records and inspect their risk context.
- **Findings Register** — Review findings, severity, related audit information, and associated actions.
- **Action Plans** — Monitor remediation actions and overdue status.
- **Control Register** — See weak and untested controls and the findings raised against them.
- **Recurring Findings** — Spot the same root cause repeating within a department.
- **Anomaly Register** — Surface audits with unusual patterns for further review.
- **CSV Export** — Download any filtered register.
- **Historical Views** — Explore data using an `as_of` date.
- **URL-Synced Filters** — Share filtered views and retain state across reloads and browser navigation.
- **Audit-to-Action Traceability** — Navigate from an audit to its findings and related action plans.
- **Demo Runbook** — Reproducible instructions for running and exploring the application.

---

## How It Works

RiskLens AI uses two complementary approaches:

### 1. Deterministic Risk Scoring

The backend evaluates audit and control data using defined risk rules **R1–R6**. These rules produce explainable risk results, including severity, rule hits, and unresolved-risk context.

The scoring logic is implemented in the backend. The frontend displays the returned results rather than recalculating risk independently.

### 2. Machine-Learning Anomaly Detection

The anomaly module uses **Isolation Forest** to identify audit records with unusual patterns relative to the available data.

The pipeline includes feature preparation, eligibility checks, peer normalization, and clipping. Anomaly results are advisory signals intended to help prioritize review.

> An anomaly flag indicates an unusual pattern. It does **not** establish fraud, misconduct, or a confirmed control failure.

---

The detector is evaluated by planting known patterns in copies of the data. At
the default date it ranks them with a mean ROC-AUC of **0.92**, level with simple
z-score baselines (0.92–0.93), and its advisory flag catches about half of them.
These are synthetic, self-designed patterns, not a real-world accuracy figure.
See [Phase 7 in the progress log](docs/PROGRESS.md) for the method and results.

A separate helper, `backend/services/ml.py`, compares supervised models. It is
**not** used by the application because the project has no labelled outcomes.

---

## Live Deployment

- Application: <https://risklens-ai-sandy.vercel.app>
- API: <https://risklens-ai-backend.vercel.app> (interactive docs at `/docs`)

---

## Architecture

```text
                 ┌──────────────────────────┐
                 │     React Frontend       │
                 │  TypeScript · Vite       │
                 │  Tailwind CSS · Recharts  │
                 └────────────┬─────────────┘
                              │ REST API
                              ▼
                 ┌──────────────────────────┐
                 │      FastAPI Backend      │
                 │  Risk Rules R1–R6         │
                 │  Isolation Forest         │
                 │  API Validation           │
                 └────────────┬─────────────┘
                              │
                              ▼
                 ┌──────────────────────────┐
                 │       PostgreSQL          │
                 │  Audits                   │
                 │  Controls                 │
                 │  Findings                 │
                 │  Action Plans              │
                 └──────────────────────────┘
```

### Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| Backend | Python, FastAPI, Pydantic |
| Data Processing | Pandas, NumPy, SciPy |
| Machine Learning | scikit-learn, Isolation Forest |
| Database | PostgreSQL |
| ORM & Migrations | SQLAlchemy, Alembic |
| Testing | Pytest, frontend test suite |

---

## Data Model

The application works with four core entities:

| Entity | Purpose |
|---|---|
| **Audits** | Audit records and their context |
| **Controls** | Control-related information used in risk evaluation |
| **Findings** | Issues identified within audits |
| **Action Plans** | Remediation actions associated with findings |

The project uses **repeatable synthetic data** to support consistent testing and demonstrations.

---

## Project Structure

```text
RiskLens-AI/
├── backend/
│   ├── alembic/
│   ├── ...
│   └── ...
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── ...
├── docs/
│   ├── DEMO.md
│   └── PROGRESS.md
├── README.md
└── ...
```

*The structure above is a high-level overview; consult the repository for the complete file layout.*

---

## Getting Started

### Prerequisites

Install the following before running the project:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/SahanNimnaka/Risklens-AI.git
cd Risklens-AI
```

### 2. Configure the backend

Create and activate a Python virtual environment:

```bash
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the dependencies:

```powershell
pip install -r requirements.txt
```

Create a PostgreSQL database named `risklens_ai`, copy `.env.example` to `.env`
and set `DATABASE_URL` to your own credentials. Then create the tables and load
the synthetic data:

```powershell
alembic upgrade head
$env:PYTHONPATH="backend"
python -m app.modules.synthetic_data.cli --load
```

### 3. Start the backend

```powershell
$env:PYTHONPATH="backend"
uvicorn app.main:app --reload
```

| Endpoint | Returns |
|---|---|
| `GET /health`, `GET /health/database` | Service and database status |
| `GET /risk/summary`, `/risk/rules`, `/risk/departments`, `/risk/findings/{ref}` | Deterministic risk scores and explanations |
| `GET /audits`, `/findings`, `/actions`, `/controls` | Filterable registers |
| `GET /recurring-findings` | Rule R4 patterns with their findings |
| `GET /anomalies/audits` | Ranked anomaly results |

Data endpoints, except `/risk/rules`, accept `?as_of=YYYY-MM-DD`. To let another
browser origin call the API directly, set `CORS_ALLOWED_ORIGINS` (comma-separated).

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

> For the complete, verified setup and demonstration workflow, see [`docs/DEMO.md`](docs/DEMO.md).

---

## Testing & Validation

The project’s latest reported validation results:

| Check | Result |
|---|---|
| Backend tests | **180 passed** |
| Frontend tests | **95 passed across 12 files** |
| Frontend typecheck | Passed |
| Frontend production build | Succeeded |
| Git diff check | Clean |

Pages are loaded on demand. GitHub Actions runs the same checks on every pull request.

---

## Demo

The demo uses synthetic data and is designed to be repeatable.

A recommended walkthrough:

1. Open the RiskLens AI dashboard.
2. Review the overall risk summary.
3. Open the audit register and inspect an audit.
4. Follow the audit to its related findings.
5. Open a finding and inspect its associated action plan.
6. Explore the anomaly register and review flagged unusual patterns.
7. Change the `as_of` date and observe the historical view.
8. Test the documented API outage and recovery behavior.

See **[`docs/DEMO.md`](docs/DEMO.md)** for the full runbook.

---

## Design Principles

RiskLens AI follows several deliberate design constraints:

- **Explainability:** Deterministic risk results are tied to defined backend rules.
- **Separation of concerns:** Risk calculations remain in the backend; the frontend presents API results.
- **Read-only interface:** The frontend is designed for reviewing and exploring data.
- **Advisory anomaly detection:** Unusual patterns are signals for review, not conclusions.
- **Repeatability:** Synthetic data supports consistent demonstrations and testing.
- **Historical context:** Date-aware views help explore data at a selected point in time.

---

## Limitations

RiskLens AI is currently a **portfolio and demonstration project**, not a production-ready audit platform.

- The demo uses synthetic data rather than validated operational audit data.
- Anomaly detection has not been validated against labeled real-world fraud or misconduct cases.
- Anomaly flags should not be interpreted as confirmed wrongdoing.
- Authentication, authorization, and production deployment hardening are outside the current scope.
- The application is intended for controlled demonstrations and technical evaluation.

---

## Roadmap

Potential future work includes:

- Evaluating anomaly detection with validated, labeled datasets
- Improving model evaluation and monitoring
- Adding stronger access controls for a production environment
- Expanding reporting and audit analytics capabilities

These are possible future directions, not currently implemented features.

---

## Author

**Sahan Nimnaka**

- GitHub: [@SahanNimnaka](https://github.com/SahanNimnaka)


---

## Disclaimer

RiskLens AI is an educational and portfolio project. It is not a substitute for professional internal-audit judgment, formal investigations, or validated enterprise risk-management systems.
