# RetailIQ frontend

RetailIQ keeps the checked-in public landing page and adds the workspace supplied in `frontend_DWDM.zip`. The workspace reuses the ZIP's React components, charts, SVG product network and Three.js shopping basket. The public landing page remains at `/`; the supplied workspace landing page remains available at `/discover`.

## Requirements

- Node.js supported by the installed Vite version
- RetailIQ FastAPI backend at `http://localhost:8000`
- Backend CORS enabled for `http://localhost:5173`

## Install and run (PowerShell)

```powershell
cd 'C:\Users\Saranya Aluru\Desktop\RetailIQ\frontend'
npm install
Copy-Item .env.example .env.local
npm run dev -- --host localhost --port 5173
```

`VITE_API_BASE_URL` defaults to `http://localhost:8000`. To point the UI at a different local backend, set it in `.env.local`; do not put backend secrets or Gemini keys in frontend environment files. Vite exposes `VITE_` variables to the browser.

Open the Vite URL printed by the command. The workspace is at `/app/overview`. Log In and Sign Up remain frontend demo screens because the FastAPI OpenAPI document has no authentication endpoints.

## Backend connection

The API service is in `src/services/api.js`; route wrappers are in `src/services/backendApi.js`. Upload sends multipart field `file`. Analysis thresholds entered as percentages are converted to the backend's 0–1 fractions. Report endpoints return downloadable files. Generated AI insights are a one-shot request with no chat payload.

The backend applies dataset and analysis operations to its active dataset. The frontend shows the latest dataset as active, links each analysis to its dataset ID, and loads historical itemsets/rules using the selected analysis ID. Dataset history, analysis history, and historical result requests are read-only and do not change active backend state. The backend currently has no API to select an older dataset as the active dataset, nor to export a historical analysis directly.

## Checks

```powershell
npm run lint
npm run build
```
