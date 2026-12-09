
# RetailIQ

RetailIQ analyzes retail CSV transaction data with Apriori and FP-Growth, presents association rules and recommendations, and can generate Gemini business insights and downloadable reports.

## Architecture

- Frontend: React and Vite (`frontend/`).
- Backend: Python 3.11, FastAPI, Pandas, NumPy, and MLxtend (`backend/`).
- Persistence: PostgreSQL through SQLAlchemy ORM and Psycopg2.
- Schema changes: Alembic migrations. FastAPI startup does not create or migrate tables.
- Gemini insights remain an existing optional business insight service.

The active dataset and analysis remain in memory while the backend is running. With `DATABASE_URL` configured and the migration applied, successful uploads and analysis runs are persisted. On startup, RetailIQ restores the newest dataset and the newest analysis belonging to that dataset. Dataset and historical analysis endpoints read saved records without changing active state.

## PostgreSQL setup (Windows PowerShell)

Install PostgreSQL and ensure its `bin` directory is available in PowerShell if you plan to use `psql` and `createdb`. Use a PostgreSQL role you created for RetailIQ; do not put a real password in shell history or source control.

Create the application database from PowerShell:

```powershell
createdb -U postgres retailiq_db
```

If `createdb` is not on `PATH`, use the full path to `createdb.exe` in the PostgreSQL installation directory. PostgreSQL may prompt for the administrator password. Alternatively, create a database named `retailiq_db` through pgAdmin.

Create the local environment file only if it does not already exist, then edit it:

```powershell
if (-not (Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
code .\backend\.env
```

Set `DATABASE_URL` to a Psycopg2 URL in this form:

```text
postgresql+psycopg2://<your-role>:<your-password>@localhost:5432/retailiq_db
```

URL-encode special characters in the username or password. Keep real credentials and `GEMINI_API_KEY` only in the ignored `backend/.env` or the process environment. Do not commit that file. For an isolated integration test database, create a separate database and point `TEST_DATABASE_URL` to it:

```powershell
createdb -U postgres retailiq_test_db
$env:TEST_DATABASE_URL = "postgresql+psycopg2://<your-role>:<your-password>@localhost:5432/retailiq_test_db"
```

Never point `TEST_DATABASE_URL` to `retailiq_db`. The integration suite clears tables in its explicitly test-named database before each test, so use a disposable test database.

## Install dependencies

From the project root:

```powershell
& .\backend\.venv\Scripts\Activate.ps1
python -m pip install -r .\backend\requirements.txt
```

If the virtual environment does not exist, create it without deleting or replacing an existing one:

```powershell
py -3.11 -m venv .\backend\.venv
& .\backend\.venv\Scripts\Activate.ps1
python -m pip install -r .\backend\requirements.txt
```

## Migrations

Run these commands from the backend directory after setting `DATABASE_URL` to the intended database:

```powershell
Set-Location .\backend
..\.venv\Scripts\python.exe -m alembic -c alembic.ini history
..\.venv\Scripts\python.exe -m alembic -c alembic.ini upgrade head
```

The second command changes the schema of the database named in `DATABASE_URL`. Review the target database before running it. To inspect SQL without connecting or applying it:

```powershell
..\.venv\Scripts\python.exe -m alembic -c alembic.ini upgrade head --sql
```

The migration creates seven tables: datasets, dataset transactions, transaction products, analysis sessions, algorithm results, frequent itemsets, and association rules. Downgrade commands remove schema objects and should only be used against a disposable database after review.

## Run the backend

From the backend directory:

```powershell
Set-Location .\backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Swagger API documentation is at <http://127.0.0.1:8000/docs>; ReDoc is at <http://127.0.0.1:8000/redoc>.

If `DATABASE_URL` is absent, the service starts in in-memory compatibility mode, but uploads and analysis requiring persistence return HTTP 503. With a configured but unreachable or unmigrated PostgreSQL database, startup reports that restoration failed. Apply migrations explicitly before running the database-backed service.

## Run the frontend

Open another PowerShell window from the project root:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

## APIs

Existing upload, dataset summary/products, analysis, recommendation, insight, and report APIs are retained. New history APIs are:

- `GET /api/datasets` — saved upload metadata.
- `GET /api/analysis/history` — sessions, dataset links, parameters, and per-algorithm counts/timing.
- `GET /api/analysis/{analysis_id}/itemsets` — historical itemsets, including algorithm labels.
- `GET /api/analysis/{analysis_id}/rules` — historical rules, including algorithm labels.

Historical reads do not change the active dataset or analysis used by recommendations, insights, and reports.

## Persistence model

- `datasets` stores upload metadata.
- `dataset_transactions` stores each distinct source transaction for a dataset.
- `dataset_transaction_products` stores distinct products within each transaction.
- `analysis_sessions` stores one request and its parameters, linked to one dataset.
- `analysis_algorithm_results` stores each algorithm’s execution time within the request (Apriori and FP-Growth are separate rows when both run).
- `frequent_itemsets` and `association_rules` store each algorithm result’s historical output.

Foreign keys prevent orphan records. Deleting a dataset is restricted while analysis history refers to it; child transaction and result rows cascade when their parent is deleted. Raw CSV uploads are not stored in PostgreSQL.

## Tests

The existing scripts in `backend/test_*.py` include manual data/API scripts and are preserved. PostgreSQL integration tests are in `backend/tests/` and require `TEST_DATABASE_URL` pointing to a separate database whose name contains `test`. The tests reject `retailiq_db` before any schema cleanup. Run them from the backend directory:

```powershell
Set-Location .\backend
..\.venv\Scripts\python.exe -m pytest .\tests -v
```
## 👥 Team Members

| Name | LinkedIn Profile |
|---|---|
| Shamika Hasini | [![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue?logo=linkedin)](https://www.linkedin.com/in/shamika-hasini-656a00381/) |
| Ananya Maroju | [![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue?logo=linkedin)](https://www.linkedin.com/in/ananya-maroju-25551b342/) |
| Saranya Aluru | [![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue?logo=linkedin)](https://www.linkedin.com/in/saranya-aluru-b0bb7a430/) |
