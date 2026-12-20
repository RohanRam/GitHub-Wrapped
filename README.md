<div align="center">

<img src="client/public/favicon.svg" alt="WrapGit logo" width="56" height="56" />

# WrapGit

**Your GitHub year, laid out clearly.**

Turn your GitHub contribution calendar, public repositories, languages, and pull requests into an annual analytics dashboard, a six-slide interactive story deck, a downloadable 1080×1350 poster, and an optional shareable public link.

[Live App](https://wrapgit.vercel.app) · [Source](https://github.com/RohanRam/GitHub-Wrapped) · [Author](https://www.rohanram.in)

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111113?style=flat-square&logo=react&logoColor=b8e85c" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-111113?style=flat-square&logo=vite&logoColor=b8e85c" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4-111113?style=flat-square&logo=express&logoColor=b8e85c" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-111113?style=flat-square&logo=mongodb&logoColor=b8e85c" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-111113?style=flat-square" />
</p>

</div>

---

<div align="center">
  <img src="docs/images/wrapgit-preview.jpg" alt="WrapGit preview" width="100%" />
</div>

## Features

- **Landing experience** — Centered hero over a minimalist dotted world-map backdrop, floating pill navbar that compacts smoothly on scroll, Lenis smooth scrolling, animated count-up figures, a diagonal heatmap wave preview, and GPU-composited 3D cursor-tracking parallax cards.
- **GitHub OAuth (read-only)** — Signs in with `read:user` scope only. No repository write access is requested and no source code is cloned or stored.
- **Analytics dashboard (`/dashboard/:year`)**
  - Dynamic year selector covering the current year and previous two years (`year-to-date` for the active year, `full year` for past years).
  - Animated KPI cards with 3D cursor tilt (`Total contributions`, `Commit contributions`, `Active days`, `Longest streak`).
  - Full 53-week daily contribution heatmap with column wave animation and live date/count hover readout.
  - Monthly contribution bar chart (Recharts) highlighting the peak month.
  - Ranked language breakdown measured by byte count across up to 50 recently updated public repositories.
  - Pull request (`opened` / `merged`), issue (`opened` / `closed`), and public repository creation totals (`null` values render as `—` rather than guessed zeros).
  - Optional AI-generated summary (`headline`, `review`, `personality`, `highlight`, gentle `roast`) from aggregate metrics only when `AI_API_KEY` is configured.
  - In-page `Stats`, `Cards`, and `Summary` smooth-scroll navbar with active section tracking.
- **Six-slide story deck (`/wrapped/:year`)**
  - Six distinct color/gradient themes (`lime`, `amber`, `teal`, `violet`, `coral`, `finale`), halftone textures, animated SVG brush strokes, and unique cursor-reactive 3D centerpieces per slide.
  - Full keyboard support (`←`, `→`, `Space`, `Esc`), side-tap navigation, and clickable progress segments.
- **1080×1350 PNG poster export**
  - Rendered client-side on HTML `<canvas>` with a pure-vector GitHub Octocat mark, `WrapGit` branding, stats, metadata pills, and full 53-week contribution heatmap.
  - Mobile-friendly saving: uses the **native Share Sheet** on iOS (`navigator.share({ files })` → *Save Image*), a long-press preview modal fallback for unsupported webviews, and standard Blob URL download on desktop/Android.
- **Opt-in public sharing (`/u/:username/:year`)** — Recaps are private by default. Publishing exposes only an explicitly allow-listed aggregate summary.
- **One-click account deletion** — Removes stored `User`, `Recap`, and session records and attempts best-effort GitHub OAuth token revocation.

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser (wrapgit.vercel.app)"]
    Vercel["Vercel Edge Rewrites<br/>/api/* · /auth/* · /health"]
    API["Express API (Render)"]
    DB[("MongoDB Atlas<br/>users · recaps · sessions")]
    GH["GitHub GraphQL & REST"]
    AI["Optional OpenAI-compatible API"]

    Browser <-->|"First-party HTTPS +<br/>HttpOnly SameSite=Lax cookie"| Vercel
    Vercel <--> API
    API <--> DB
    API --> GH
    API -.->|"Aggregate stats only"| AI
```

### Why the Vercel same-origin proxy?
Hosting the frontend on `vercel.app` and the API on `onrender.com` normally causes cross-site cookie blocking in Brave Shields, Safari, Firefox, and Incognito. By proxying `/api/*`, `/auth/*`, and `/health` through [`client/vercel.json`](client/vercel.json), all requests become **first-party** on `wrapgit.vercel.app` with `SameSite=Lax; Secure; HttpOnly` cookies.

---

## Security & Privacy

- **First-party sessions:** `gw.sid` cookie is `HttpOnly`, `Secure` in production, and `SameSite=Lax` (stored in MongoDB via `connect-mongo`, 14-day TTL).
- **OAuth hardening:** Cryptographic `state` CSRF check, explicit `req.session.save()` before redirects, `req.session.regenerate()` after login to prevent session fixation, and `Origin` header validation on mutating routes.
- **Token encryption:** GitHub access tokens are encrypted at rest with **AES-256-GCM** using `TOKEN_ENCRYPTION_KEY` and never sent to the browser.
- **Rate limiting (`express-rate-limit`):**
  - `/auth`: **25 requests / 15 min** per IP
  - `/api`: **120 requests / 15 min** per IP
  - `POST /api/recaps/:year/generate`: **8 requests / 15 min** per authenticated user
- **Public allow-list:** `GET /api/public/:username/:year` returns only `personality`, `period`, `overview` (`totalContributions`, `activeDays`, `longestStreak`, `averagePerActiveDay`), top 6 `languages` (`name`, `percentage`), `repositories.created`, and `highlights.mostActiveMonth`.
- **Headers:** Configured with `helmet`.
- **No source code access:** Only `read:user` identity scope is requested. Optional AI summaries receive compact aggregate metrics only.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, React Router 7 (route-level code splitting via `React.lazy`) |
| Styling & Type | Custom Graphite CSS design system, `Instrument Serif`, `IBM Plex Sans`, `IBM Plex Mono` |
| Motion & Visuals | GSAP + ScrollTrigger, Framer Motion, Lenis smooth scroll, Lottie (`lottie-react` v3 `LottieLight`), Recharts, Lucide React |
| Backend | Node.js 20+, Express 4, Zod, Helmet, `express-rate-limit`, `express-session`, `connect-mongo` |
| GitHub Data | Octokit REST + GitHub GraphQL API |
| Database | MongoDB 7 / MongoDB Atlas + Mongoose 8 |
| Optional AI | OpenAI-compatible Chat Completions endpoint |
| Worker scaffold | BullMQ + Redis (`worker/`, reserved for future background jobs) |
| Hosting | Vercel (frontend + same-origin proxy) + Render (API) |

---

## Project Structure

```text
github-wrapped/
├── client/
│   ├── public/
│   │   └── favicon.svg                # 3×3 WrapGit mark
│   ├── src/
│   │   ├── assets/
│   │   │   ├── commit-matrix.json     # Custom Lottie loading/empty animation
│   │   │   └── hero-map.jpg           # Dotted world-map hero backdrop
│   │   ├── components/
│   │   │   └── MotionPrimitives.jsx   # Lenis, ScrollProgressRail, AnimatedNumber, Lottie, BrandMark
│   │   ├── pages/
│   │   │   ├── Landing.jsx            # Centered hero, 3D almanac card, process ledger, metrics
│   │   │   ├── Dashboard.jsx          # Year tabs, KPI tilt cards, 53-week heatmap, charts, controls
│   │   │   ├── Wrapped.jsx            # 6-slide 3D themed story deck + iOS poster preview modal
│   │   │   └── PublicRecap.jsx        # Read-only public recap view
│   │   ├── services/
│   │   │   └── api.js                 # Fetch wrapper (relative in prod, localhost:4000 in dev)
│   │   ├── utils/
│   │   │   └── recapCard.js           # 1080×1350 PNG canvas poster generator + iOS Share Sheet
│   │   ├── App.jsx                    # Shell, floating pill navbar, lazy routes, toast
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── vercel.json                    # Same-origin proxy + SPA fallback rewrites
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/                    # database.js & Zod-validated env.js
│   │   ├── lib/crypto.js              # AES-256-GCM token encryption helpers
│   │   ├── routes/                    # auth.js (OAuth) & api.js (recaps, visibility, public, delete)
│   │   ├── services/                  # github.js (GraphQL/REST), analytics.js, ai.js
│   │   ├── models.js                  # Mongoose User & Recap schemas
│   │   └── index.js                   # Express app, Helmet, sessions, rate limits
│   └── test/analytics.test.js         # Node built-in unit tests
│
├── worker/src/index.js                # BullMQ + Redis worker foundation (not wired yet)
├── docs/                              # architecture.md, api.md, metrics.md, privacy.md
├── .env.example
├── docker-compose.yml
├── render.yaml
└── package.json                       # npm workspaces
```

---

## Local Development

### Prerequisites
- Node.js **20+** and npm **10+**
- MongoDB 7 (local, [MongoDB Atlas](https://www.mongodb.com/atlas), or `docker compose up -d mongo`)
- A **GitHub OAuth App** ([Developer Settings](https://github.com/settings/developers)):
  - Homepage URL: `http://localhost:5173`
  - Redirect URI: `http://localhost:4000/auth/github/callback`
  - **Uncheck** *Expire user access tokens* (the app does not use refresh tokens)

### 1. Install dependencies
```powershell
npm install
```

### 2. Configure `server/.env`
> **Important:** `server/src/config/env.js` loads `.env` from its working directory. Because npm workspaces execute inside `server/`, place the file at **`server/.env`**.

```powershell
Copy-Item .env.example server\.env
```

Generate the two required secrets with Node:
```powershell
# TOKEN_ENCRYPTION_KEY (exactly 32 bytes, base64)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# SESSION_SECRET (minimum 32 characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Fill in `server/.env`:
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`
- `TOKEN_ENCRYPTION_KEY`, `SESSION_SECRET`
- `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017/github-wrapped` or Atlas URI)
- `CLIENT_URL=http://localhost:5173`, `SERVER_PORT=4000`, `NODE_ENV=development`

### 3. Run the app
```powershell
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:4000`
- Health check: `http://localhost:4000/health`

### Scripts
```powershell
npm run dev      # Run client + server concurrently
npm test         # Run server unit tests (node --test)
npm run check    # Syntax-check server and worker
npm run build    # Production Vite build + server syntax check
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---:|---|---|
| `GITHUB_CLIENT_ID` | Yes | — | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Yes | — | GitHub OAuth App Client Secret |
| `GITHUB_CALLBACK_URL` | Yes | — | Exact OAuth callback URL (`https://wrapgit.vercel.app/auth/github/callback` in prod) |
| `TOKEN_ENCRYPTION_KEY` | Yes | — | Base64-encoded 32-byte key (or 32 UTF-8 bytes) for AES-256-GCM |
| `SESSION_SECRET` | Yes | — | Random secret (minimum 32 chars) for signing session cookies |
| `MONGODB_URI` | Yes | — | MongoDB connection string (include database name, e.g. `/github-wrapped`) |
| `CLIENT_URL` | Yes | `http://localhost:5173` | Allowed frontend origin (no trailing slash) |
| `SERVER_PORT` | No | `4000` | Express listen port (set to `10000` on Render) |
| `NODE_ENV` | No | `development` | Enables `Secure` cookies in `production` |
| `REDIS_URL` | No | — | Only used by the optional `worker/` scaffold |
| `AI_API_KEY` | No | — | API key for optional OpenAI-compatible recap summary |
| `AI_API_BASE_URL` | No | `https://api.openai.com/v1` | Base URL for `/chat/completions` |
| `AI_MODEL` | No | `gpt-4o-mini` | Model supporting JSON output mode |

> On Vercel production deployments using the same-origin proxy in `client/vercel.json`, leave `VITE_API_URL` **unset**.

---

## API Reference

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/health` | No | — | Service health check |
| `GET` | `/auth/github` | No | 25 / 15m (IP) | Start GitHub OAuth flow |
| `GET` | `/auth/github/callback` | OAuth `state` | 25 / 15m (IP) | Complete OAuth & create session |
| `POST` | `/auth/logout` | Session | 25 / 15m (IP) | Destroy session & clear cookie |
| `GET` | `/api/me` | Yes | 120 / 15m (IP) | Current safe user profile |
| `POST` | `/api/recaps/:year/generate` | Yes | 8 / 15m (user) | Generate or refresh recap |
| `GET` | `/api/recaps/:year` | Yes | 120 / 15m (IP) | Fetch own saved recap |
| `PATCH` | `/api/recaps/:year/visibility` | Yes | 120 / 15m (IP) | Set `{ "isPublic": boolean }` |
| `GET` | `/api/public/:username/:year` | No | 120 / 15m (IP) | Fetch allow-listed published recap |
| `DELETE` | `/api/account` | Yes | 120 / 15m (IP) | Revoke token (best-effort) & delete all data |

Additional documentation: [`docs/architecture.md`](docs/architecture.md) · [`docs/api.md`](docs/api.md) · [`docs/metrics.md`](docs/metrics.md) · [`docs/privacy.md`](docs/privacy.md)

---

## Deployment

### 1. MongoDB Atlas
- Create a free `M0` cluster and database user.
- Allow `0.0.0.0/0` under **Network Access**.
- Copy the connection string and include `/github-wrapped` before `?`.

### 2. Render (API)
- Connect the repo with **Root Directory** blank.
- **Build Command:** `npm install` *(do not run `npm run build` on Render)*
- **Start Command:** `npm run start --workspace server`
- **Health Check Path:** `/health`
- Set `NODE_VERSION=20`, `NODE_ENV=production`, `SERVER_PORT=10000`, `MONGODB_URI`, `TOKEN_ENCRYPTION_KEY`, `SESSION_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `CLIENT_URL=https://wrapgit.vercel.app`, and `GITHUB_CALLBACK_URL=https://wrapgit.vercel.app/auth/github/callback`.

### 3. Vercel (Frontend + Proxy)
- Import the repo with **Root Directory** set to `client`.
- **Build Command:** `npm run build` · **Output Directory:** `dist`
- Update the destination URL in [`client/vercel.json`](client/vercel.json) if your Render service name differs.
- Keep `VITE_API_URL` **unset** so the browser uses same-origin `/api/*` and `/auth/*` routes.

### 4. GitHub OAuth App
- **Homepage URL:** `https://wrapgit.vercel.app`
- **Redirect URI:** `https://wrapgit.vercel.app/auth/github/callback`
- **Uncheck** *Expire user access tokens*.

---

## Known Limitations

- **Language totals** are byte-weighted across up to 50 most recently updated accessible public repositories — not time spent coding.
- **PR and issue metrics** use GitHub's Search API and return `null` (`—`) when rate-limited or unavailable.
- **Private repositories** are excluded under the read-only `read:user` scope.
- **Synchronous generation:** Recap generation runs inside the API request; the BullMQ worker in `worker/` is a scaffold for future scaling.
- **Free-tier cold starts:** On Render's free plan, the first request after idle sleep can take ~30–50 seconds.

---

## License

MIT — see [`LICENSE`](LICENSE).

Built by **[RohanRam](https://www.rohanram.in)** · [GitHub](https://github.com/RohanRam/GitHub-Wrapped)
