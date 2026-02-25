## Pipe Auditor

Pipe Auditor is a product security tool that scans GitHub Actions CI/CD workflows for common misconfigurations and risky patterns. It calculates a security score, surfaces detailed findings with remediation guidance, builds an SBOM‑lite view of actions used, and generates executive‑ready PDF reports and historical trend charts for security and DevSecOps teams.

### Project Tech Stack

- **Frontend**
  - React (Vite)
  - TailwindCSS for styling
  - Recharts for score and trend visualizations
  - jsPDF + jspdf-autotable for client-side PDF report export
- **Backend**
  - Python + FastAPI
  - `httpx` for GitHub API calls
  - GitHub OAuth (manual OAuth flow) for authentication
- **Database**
  - SQLite (file-based) for persisting scan history
- **Other**
  - Render.com free tier for backend (web service) and frontend (static site) deployment
  - YAML parsing and a custom rule engine for static analysis of workflow files

### How to Use Pipe Auditor

1. **Sign in with GitHub**
   - Click **Login with GitHub** in the navigation bar and approve the OAuth request.
   - Pipe Auditor uses your GitHub token only to read workflow files in the selected repository; the token is encrypted in the session and never stored in the scans table.
2. **Select a repository to scan**
   - On the **Scanner** page, enter a repository as `owner/repo` or a full `https://github.com/owner/repo` URL.
   - Only `github.com` repositories are allowed; the app scans `.github/workflows/*.yml` and `.yaml` files.
3. **Run a scan**
   - Click **Run Security Scan**.
   - The backend fetches all workflow files, runs the rule engine, and computes an overall security score from 0–100 with severity counts (CRITICAL, HIGH, MEDIUM, LOW).
4. **Interpret the dashboard**
   - Use the **score gauge** and **severity pie chart** to understand overall risk posture.
   - Review the **Findings** list for file, line number, severity, rule ID, and description.
   - Expand **How to fix** on each finding to see remediation steps, secure YAML snippets, and links to relevant GitHub security documentation.
   - Use the **SBOM‑lite** table to review all `uses:` actions, see whether they’re pinned to SHAs, and export the dependency data as CSV.
5. **Export reports**
   - Click **Export PDF Report** to generate a PDF with the score, executive summary, findings table, and remediation checklist.
6. **Track improvements over time**
   - Navigate to the **Scan History** page to view prior scans, per‑repository score trends over time, and a list of recent scans.

### Local Setup (Step-by-Step)

#### 1. Clone the repository

```bash
git clone https://github.com/<you>/cicd-pipeline-security-auditor.git
cd cicd-pipeline-security-auditor
```

#### 2. Create a GitHub OAuth App

1. In GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Use the following settings for local development:
   - **Homepage URL**: `http://localhost:5173`
   - **Authorization callback URL**: `http://localhost:3001/auth/github/callback`
3. After creating the app, copy the **Client ID** and **Client Secret**.

#### 3. Configure environment variables

From the project root:

```bash
copy .env.example .env   # on Windows (or cp .env.example .env on Unix)
```

Edit `.env` and set:

- `GITHUB_CLIENT_ID` – your GitHub OAuth Client ID
- `GITHUB_CLIENT_SECRET` – your GitHub OAuth Client Secret
- `SESSION_SECRET` – a long random string
- `DATABASE_PATH` – optional, defaults to `./data/app.db`
- `PORT` – optional, defaults to `3001`
- `FRONTEND_ORIGIN` – `http://localhost:5173` for local dev

#### 4. Install frontend dependencies

From the project root (requires Node.js ≥ 18):

```bash
npm install
```

This installs dependencies for the `client/` workspace (React, Vite, Tailwind, Recharts, jsPDF, etc.).

#### 5. Set up and run the backend (FastAPI)

From the `server/` directory:

```bash
cd server
python -m venv venv        # or: py -m venv venv
.\venv\Scripts\activate    # Windows PowerShell / cmd
pip install -r requirements.txt
uvicorn app.main:app --reload --port 3001
```

You should be able to hit the health endpoint:

```text
http://localhost:3001/health
```

and receive:

```json
{"status":"ok"}
```

#### 6. Run the frontend (Vite dev server)

In a new terminal window, from the project root:

```bash
npm run dev
```

Then open the app in your browser:

```text
http://localhost:5173
```

Log in with GitHub, choose a repository, and run scans as described above.

### Deployment Notes (Render.com)

This repository includes a `render.yaml` with two services:

- `cicd-security-auditor-api` — Python FastAPI backend (`server/`)
- `cicd-security-auditor-frontend` — static frontend (`client/`)

Basic steps:

1. Push this repository to GitHub.
2. In Render, create a **Blueprint** from this repo; Render will use `render.yaml` to provision services.
3. In the backend service, configure environment variables as in your local `.env` (with `FRONTEND_ORIGIN` set to the deployed frontend URL).
4. Update your GitHub OAuth App’s callback URL to `<render-backend-url>/auth/github/callback`.

### Security Considerations

- GitHub access tokens are never logged and are stored only in encrypted form in the session store (SQLite), not in the scans table.
- Scans are rate-limited to 10 requests per hour per authenticated user.
- Repository inputs are validated to allow only `github.com` repositories (owner/repo or full URL).
- The frontend does not render raw YAML as HTML; any textual content is rendered via React, which HTML-escapes by default to mitigate XSS.

