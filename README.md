# RetailIQ

**An intelligent retail analytics platform powered by Market Basket Analysis.**

RetailIQ helps retailers discover customer purchasing patterns, identify product associations, generate product bundle recommendations, and gain actionable business insights through data mining and interactive visualizations.

## Repository Information

This repository contains the application implementation and is intended for deployment and running the RetailIQ platform.

A separate repository is maintained for **academic documentation**, which includes the project report, abstract, design documentation and other academic materials, along with project-related resources.

## Features

- **Market Basket Analysis** – Discover frequently purchased product combinations.
- **Apriori & FP-Growth** – Identify frequent itemsets using two mining algorithms.
- **Association Rules** – Analyze relationships using Support, Confidence and Lift.
- **Product Network** – Explore product relationships through interactive graphs.
- **Bundle Studio** – Visualize product combinations in an interactive 3D environment.
- **AI Business Advisor** – Generate AI-powered retail insights.
- **Recommendations** – Discover product bundles and cross-selling opportunities.
- **Reports & Exports** – Generate CSV, Excel and PDF reports.
- **Analytics Dashboard** – Explore transaction statistics and purchasing patterns.

## Tech Stack

**Frontend**
- React + Vite
- JavaScript
- Three.js
- React Three Fiber
- Recharts
- Cytoscape.js
- GSAP
- Zustand
- Axios

**Backend**
- Python
- FastAPI
- Pandas
- NumPy
- MLxtend
- SQLAlchemy
- Alembic

**Database**
- PostgreSQL

**AI**
- Google Gemini

## Project Structure

```text
RetailIQ/
├── backend/
├── frontend/
├── data/
├── tests/
├── .gitignore
├── README.md
└── requirements.txt
```

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd RetailIQ
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables in your backend `.env` file, including the PostgreSQL connection URL and Gemini API key.

Run the backend:

```bash
uvicorn app.main:app --reload
```

Backend: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Analysis Metrics

| Metric | Purpose |
|---|---|
| Support | Frequency of an itemset in transactions |
| Confidence | Likelihood of purchasing one product when another is purchased |
| Lift | Strength of association between products |

## Project Objective

To transform retail transaction data into meaningful purchasing insights, helping businesses improve product placement, discover cross-selling opportunities, optimize product bundles and make data-driven decisions.

## Contributors

**Saranya Aluru**  
[LinkedIn Profile](https://www.linkedin.com/in/saranya-aluru-b0bb7a430/)

**Ananya Maroju**  
[LinkedIn Profile](https://www.linkedin.com/in/ananya-maroju-25551b342/)

**Shamika Hasini**  
[LinkedIn Profile](https://www.linkedin.com/in/shamika-hasini-656a00381/)

---

**RetailIQ — Turning shopping patterns into smarter decisions.**
