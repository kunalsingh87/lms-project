# Leave Management System (LMS) — Vercel-Ready Static App

## Files Included
- `index.html` — Entry redirect to `login.html`
- `login.html` — Sign in & quick demo login (`devesh`/`1234` for Employee, `admin`/`admin123` for Admin)
- `register.html` — New employee account registration
- `employee.html` — Employee dashboard (leave balances, apply leave form, leave history)
- `admin.html` — Admin dashboard (KPIs, approve/reject requests with remarks, Chart.js leave balance chart, employee directory, CSV export)
- `css/styles.css` — Shared custom styles
- `js/app.js` — Shared state (`localStorage`), auth helpers, and utilities
- `vercel.json` — Rewrites `/` to `/login.html`

## Deploy on Vercel
1. **Via Vercel CLI:**
   ```bash
   npm i -g vercel
   vercel --prod
   ```
2. **Via GitHub + Vercel Dashboard:**
   - Push this folder to a GitHub repository.
   - Go to Vercel Dashboard -> **Add New Project** -> Import your repo -> Click **Deploy** (Framework Preset: `Other`, no build command needed).
