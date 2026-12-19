# GitHub Wrapped 2026

> **Your year in code. Finally, a story.**
>
> GitHub Wrapped turns a developer's GitHub activity into an annual recap: contribution patterns, repository and language insights, a guided story experience, a detailed analytics dashboard, and an optional shareable public recap.

![GitHub Wrapped landing page concept](docs/images/landing-preview.svg)

<p align="center">
  <strong>React · Vite · Node.js · Express · MongoDB · GitHub GraphQL/REST</strong>
</p>

---

## Contents

- [Overview](#overview)
- [Product goals](#product-goals)
- [Experience at a glance](#experience-at-a-glance)
- [Screens and sample visuals](#screens-and-sample-visuals)
- [Features](#features)
- [Recap story sequence](#recap-story-sequence)
- [Analytics and metric definitions](#analytics-and-metric-definitions)
- [Architecture](#architecture)
- [GitHub data collection](#github-data-collection)
- [Privacy and security](#privacy-and-security)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Testing and quality checks](#testing-and-quality-checks)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

GitHub Wrapped is a public web application inspired by the annual storytelling experiences in Spotify Wrapped and YouTube Recap. A developer connects a GitHub account, generates a recap for a selected year, explores the numbers behind their activity, and can choose to publish a sanitized summary.

The product combines two complementary experiences:

1. **Wrapped stories:** a full-screen, sequential recap with large statistics, short observations, progress indicators and share controls.
2. **Analytics dashboard:** a more detailed view with a contribution heatmap, language breakdown, monthly activity and repository / collaboration metrics.

The initial product is designed around the **2026 recap**. While 2026 is still in progress, the app labels the report **Year to date** and uses the current date as its end date. Once the year is complete, the report can represent the full calendar year. Previous years can also be selected where GitHub makes the required historical data available.

### Important note about the sample visuals

The images embedded in this README are **illustrative product mockups**, not screenshots captured from a live deployment. Any numbers visible in the mockups are fictional sample data. Actual figures are calculated from the GitHub account connected by each user.

---

## Product goals

- Make a developer's annual GitHub activity easy to understand.
- Turn raw contribution data into an enjoyable, personal recap.
- Give users both a quick storytelling experience and a deeper analytics view.
- Make sharing optional, explicit and privacy-conscious.
- Avoid misleading statistics by documenting how each metric is calculated.
- Keep the initial platform simple enough to run locally and extend as a public product.

### Intended audience

- Students and early-career developers
- Software engineers and independent developers
- Open-source contributors
- Freelancers and technical founders
- College coding clubs and developer communities

---

## Experience at a glance

```mermaid
flowchart TD
    A[Visit GitHub Wrapped] --> B[Connect GitHub]
    B --> C[GitHub OAuth authorization]
    C --> D[Return to the application]
    D --> E[Generate selected year recap]
    E --> F[Collect GitHub contribution and repository data]
    F --> G[Normalize data and calculate metrics]
    G --> H[Save aggregate recap]
    H --> I[Explore analytics dashboard]
    H --> J[Open six-slide Wrapped story]
    I --> K{Choose to publish?}
    J --> K
    K -->|No| L[Keep recap private]
    K -->|Yes| M[Publish sanitized public recap]
    M --> N[Share public recap URL or download card]
```

### Typical user journey

1. A visitor lands on the product homepage.
2. They select **Connect GitHub** and authorize the application.
3. GitHub returns the user to the configured OAuth callback.
4. The API securely stores the account identity and encrypted token.
5. The user chooses a year and selects **Generate recap**.
6. The API fetches the available GitHub data and calculates the analytics.
7. The dashboard presents the results and offers the full-screen story.
8. The user can download a recap image or explicitly publish a public summary.

---

## Screens and sample visuals

### 1. Landing page

The landing page introduces the product, explains the three-step experience and offers the GitHub connection action. The visual direction is a premium dark interface with lime accents, subtle gradients, editorial typography and developer-oriented visual details.

![Landing page mockup](docs/images/landing-preview.svg)

**Main elements**

- GitHub Wrapped wordmark and 2026 identity
- Hero message: "Your year in code. Finally, a story."
- Connect GitHub call to action
- How it works section
- Feature overview
- Illustrative contribution and language preview
- Privacy-first messaging

### 2. Analytics dashboard

The dashboard is the place to inspect the recap in detail. It is designed as a responsive grid of metric cards and data panels.

![Analytics dashboard mockup](docs/images/dashboard-preview.svg)

**Dashboard panels**

| Panel | Information |
|---|---|
| Overview cards | Total contributions, commit contributions, active days and longest streak |
| Contribution rhythm | Daily contribution heatmap, most active month and average contributions per active day |
| Language mix | Language byte totals, percentages and a donut chart |
| Month by month | Monthly contribution totals in a bar chart |
| More ways you showed up | Pull requests opened / merged, issues opened and repositories created |
| AI review | Optional generated review, personality label, highlight and light-hearted roast |
| Recap actions | Open story, refresh data, publish/unpublish, copy public URL and delete account data |

### 3. Wrapped story

The story experience turns the main findings into six focused, full-screen slides. Users can navigate with Back / Next controls or tap the left and right sides of the story area. A progress strip indicates their position.

![Wrapped story mockup](docs/images/story-preview.svg)

**Story interaction details**

- Full-screen presentation layout
- Six sequential story slides
- Lime and purple visual themes
- Animated entrance treatment
- Previous / next navigation
- Share action using the device share sheet when available
- Downloadable 1080 × 1350 PNG recap card on the final slide
- Link back to the analytics dashboard

### 4. Public recap page

A public recap is available at `/u/:username/:year` only after its owner publishes it. The page shows a safe, aggregate summary and public GitHub profile details. It does not expose OAuth tokens or private repository names.

---

## Features

The feature list below distinguishes the current starter implementation from ideas planned for later releases.

### Implemented in this source release

| Feature | Description |
|---|---|
| GitHub OAuth | Sign in with a GitHub OAuth App using read-only identity access |
| Session handling | MongoDB-backed session with an HTTP-only cookie |
| Contribution calendar | Retrieve yearly GitHub contribution data through GraphQL |
| Daily heatmap | Display contribution counts by date |
| Contribution summary | Total contributions, commit contributions, active days and longest streak |
| Monthly trends | Aggregate contribution totals by month |
| Language analysis | Aggregate language byte totals for accessible public repositories sampled by the service |
| Repository insights | Count accessible repositories created by the authenticated user in the selected period and identify a top contribution repository where available |
| Pull request insights | Query authored PRs opened and merged during the selected period |
| Issue insights | Query authored issues opened and closed during the selected period |
| Developer personality | Assign a deterministic archetype based on measured activity patterns |
| Optional AI review | Generate a short review, highlight and gentle roast from aggregate analytics when an AI provider is configured |
| Wrapped stories | Six-slide story experience based on the generated recap |
| Dashboard | Charts, metrics, heatmap and recap controls |
| Recap image | Download a generated PNG recap card |
| Public sharing | Explicit publish / unpublish control and public recap route |
| Account deletion | Remove stored account and recap data, with best-effort GitHub token revocation |
| Responsive styling | Desktop and mobile layouts |

### Planned enhancements

These were part of the broader product concept and should be treated as roadmap items until implemented and tested:

- GitHub App authorization and fine-grained installation permissions
- Optional private contribution totals with a clearly explained permission flow
- More extensive repository-level commit analysis
- More story slides for collaboration, milestones and developer evolution
- Year-over-year comparisons with completeness and coverage checks
- Team and organization recaps
- Custom story themes and card templates
- Public developer profile pages and opt-in community discovery
- More robust asynchronous generation with job progress and retries
- User data export and configurable retention controls
- Additional social image formats and share templates

---

## Recap story sequence

The current story experience contains six slides:

| Slide | Theme | Data shown |
|---|---|---|
| 01 | Your year in code | Total contributions |
| 02 | Consistency looks good on you | Active days and longest streak |
| 03 | Your developer toolkit | Top language and its share of measured language bytes |
| 04 | Projects, not just pushes | Repositories created and top contribution repository |
| 05 | Your developer energy | Personality archetype and optional AI roast |
| 06 | That was your year | Closing message, contribution total and download/share actions |

The wider product concept can expand this into 10–14 slides, including most active month, collaboration, pull requests, issue activity, coding-time patterns and year-over-year evolution. Those additional slides should only be added when the underlying data can support them accurately.

---

## Analytics and metric definitions

The application should be transparent about what its numbers mean. GitHub contributions, raw commits, pull requests and repository language bytes are different measurements and must not be treated as interchangeable.

| Metric | Current definition | Important caveat |
|---|---|---|
| Total contributions | `contributionCalendar.totalContributions` from GitHub GraphQL | GitHub's contribution definition, not a count of every commit in every repository |
| Commit contributions | `totalCommitContributions` from the contribution collection | Contribution records, not every commit object in all repositories |
| Active days | Number of dates with at least one contribution | Based on the returned contribution calendar |
| Longest streak | Longest consecutive run of active dates in the selected period | A streak is bounded by the selected reporting window |
| Average per active day | Total contributions divided by active days | Rounded to one decimal place |
| Monthly contributions | Sum of daily contribution counts grouped by month | Uses the same contribution calendar source |
| Top language | Language with the highest aggregated byte count | Based on up to 50 recently updated accessible public repositories; not a measure of time spent coding |
| PRs opened | Authored pull requests created during the selected period | GitHub Search availability and indexing can affect results |
| PRs merged | Authored pull requests merged during the selected period | A PR may have been created in a different year |
| Issues opened | Authored issues created during the selected period | Search-based result |
| Issues closed | Authored issues closed during the selected period | This is not a count of every issue the user closed |
| Repositories created | Accessible public repositories owned by the user and created in the selected period | Repositories outside the accessible public scope are omitted |
| Top contribution repository | Repository with the highest commit contribution count in the GraphQL response | Limited to repositories returned by GitHub's contribution query |

### Missing data policy

A metric that the source cannot provide should be represented as unavailable (`null`) rather than fabricated or silently converted to zero. A confirmed zero is different from an unavailable value.

### Year-to-date handling

For the current year, the service uses January 1 through the current UTC date/time. The recap is marked incomplete until the year ends. For a past year, it uses the full calendar year. The reporting period is stored with the recap so that the UI can label it correctly.

---

## Architecture

GitHub Wrapped is organized as a small monorepo with separate frontend, API and worker workspaces.

```mermaid
flowchart TB
    Browser[React browser application]
    API[Express API]
    DB[(MongoDB)]
    GH[GitHub GraphQL and REST APIs]
    AI[Optional LLM provider]
    Redis[(Redis - optional queue foundation)]
    Worker[BullMQ worker - foundation]

    Browser <-->|HTTPS / JSON + session cookie| API
    API <-->|Read and write| DB
    API -->|OAuth and analytics requests| GH
    API -->|Aggregate metrics only| AI
    Worker <--> Redis
    Worker --> DB
```

### Component responsibilities

**Client (`client/`)**

- React single-page application built with Vite
- Landing, dashboard, story and public recap routes
- Charts and contribution heatmap
- Browser-side story navigation and PNG card generation
- Calls the API through a small service module
- Does not contain GitHub client secrets or access tokens

**Server (`server/`)**

- Express HTTP API
- GitHub OAuth start and callback routes
- Session management and authentication middleware
- GitHub GraphQL and REST requests
- Analytics calculation and optional AI review orchestration
- MongoDB persistence
- Public/private recap access control

**Worker (`worker/`)**

- BullMQ worker foundation using Redis
- Intended for long-running or scheduled recap generation as the service grows
- The current MVP generation route runs synchronously in the API process; the worker is not yet wired into the recap generation endpoint

**MongoDB**

- User identity and encrypted OAuth token
- Session records
- Generated aggregate recap documents

**Redis**

- Included in Docker Compose as infrastructure for the future queue workflow
- Not required for the current synchronous local recap-generation flow

### Data processing sequence

1. Authenticate the user with GitHub OAuth.
2. Exchange the authorization code for an access token.
3. Fetch the authenticated GitHub profile.
4. Encrypt the token before persisting it.
5. Create an HTTP-only session cookie.
6. On recap generation, decrypt the token in server memory.
7. Query GitHub contribution and repository endpoints.
8. Normalize the response into daily, monthly and aggregate data.
9. Calculate streaks, language distribution and other metrics.
10. Optionally send a sanitized aggregate summary to the configured AI provider.
11. Save the generated recap in MongoDB.
12. Return only the recap data needed by the authenticated frontend.

---

## GitHub data collection

### APIs used

| Information | Source |
|---|---|
| Contribution calendar | GraphQL `contributionsCollection` and `contributionCalendar` |
| Commit contribution total | GraphQL `totalCommitContributions` |
| Contribution repository breakdown | GraphQL `commitContributionsByRepository` |
| Accessible public repositories | REST `GET /user/repos` through Octokit |
| Repository languages | REST `GET /repos/{owner}/{repo}/languages` |
| Authored pull requests | REST Search issues and pull requests endpoint |
| Authored issues | REST Search issues and pull requests endpoint |

Useful official documentation:

- [GitHub GraphQL API](https://docs.github.com/en/graphql)
- [GitHub GraphQL users reference](https://docs.github.com/en/graphql/reference/users)
- [GitHub REST API](https://docs.github.com/en/rest)
- [GitHub OAuth Apps](https://docs.github.com/en/apps/oauth-apps)
- [GitHub REST API rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)

### Why the Events API is not used for annual history

The GitHub Events API is not a complete annual activity archive. Event availability is limited, so it should not be used as the sole source for a full-year recap. The contribution calendar is the primary source for daily contribution history.

### Current authorization scope

The starter configuration requests `read:user`. This supports identity and contribution-related access for the current implementation. Repository metadata collection is limited to accessible public repositories. The current release does not request repository write access and does not claim complete private repository analytics.

For a larger public deployment, evaluate migrating from an OAuth App to a GitHub App with narrowly scoped permissions. Any additional private-data permission must be opt-in, explained to the user, and reflected in the public recap sanitization rules.

---

## Privacy and security

Privacy is a core product requirement. A developer's activity should not become public merely because they generated a recap.

### Current safeguards

- Recaps are private by default.
- Public access requires an explicit publish action.
- The browser receives an HTTP-only session cookie, not the GitHub access token.
- OAuth token material is encrypted in MongoDB using AES-256-GCM.
- The default OAuth scope is read-only identity access; no repository write permission is requested.
- The service does not fetch or store repository source code.
- Public recap responses contain approved profile fields and aggregate recap metrics, not private repository names or OAuth credentials.
- Optional AI review receives a compact aggregate summary, not source code or the access token.
- Account deletion removes stored user and recap records and attempts to revoke the OAuth token.
- Helmet security headers and an origin check for state-changing API routes are configured.

### Production hardening still required

Before opening the service broadly, complete a security review covering OAuth state handling, cookie configuration, CSRF protection, rate limiting, log redaction, token rotation, account deletion edge cases, dependency scanning, monitoring and formal privacy documentation. Add a data export and retention policy as part of the public launch checklist.

### Public recap data

A public recap is designed to show aggregate statistics only. Do not add repository names, private organization details, code snippets, commit messages or any other sensitive fields to the public response without a separate, explicit product and privacy review.

---

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 19 | UI and application state |
| Build tool | Vite | Local development and production build |
| Routing | React Router | Landing, dashboard, story and public routes |
| Styling | CSS | Responsive custom design system |
| Icons | Lucide React | Interface icons |
| Charts | Recharts | Language and monthly activity charts |
| Animation | CSS transitions; GSAP dependency available | Storytelling and visual motion enhancements |
| Backend | Node.js 20+ and Express | API and OAuth callback server |
| GitHub integration | Octokit REST + GitHub GraphQL | Contribution and repository data |
| Database | MongoDB + Mongoose | Users, sessions and recap persistence |
| Session store | connect-mongo + express-session | Server-side sessions |
| Queue foundation | Redis + BullMQ | Future background recap jobs |
| AI integration | OpenAI-compatible Chat Completions API | Optional recap narrative |
| Deployment | Vercel + Render blueprint | Frontend and API hosting |
| Local infrastructure | Docker Compose | MongoDB and Redis services |

---

## Project structure

```text
github-wrapped/
├── client/
│   ├── public/
│   └── src/
│       ├── components/       # Reusable UI components (extension point)
│       ├── pages/            # Route-level page organization (extension point)
│       ├── services/         # API client and GitHub login URL
│       ├── App.jsx           # Landing, dashboard, stories and public recap
│       ├── main.jsx          # React entry point
│       └── styles.css        # Responsive design system
│
├── server/
│   ├── src/
│   │   ├── config/           # Environment and database configuration
│   │   ├── lib/              # Token encryption helpers
│   │   ├── routes/           # OAuth and application API routes
│   │   ├── services/         # GitHub, analytics and AI services
│   │   ├── models.js         # MongoDB models
│   │   └── index.js          # Express application entry point
│   └── test/                 # Analytics tests
│
├── worker/
│   └── src/                  # BullMQ worker foundation
│
├── docs/
│   ├── images/               # README product mockups
│   ├── architecture.md
│   ├── api.md
│   ├── metrics.md
│   └── privacy.md
│
├── .github/workflows/        # CI workflow
├── .env.example
├── docker-compose.yml
├── render.yaml
├── package.json              # npm workspaces and root scripts
└── README.md
```

---

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB 7 or a MongoDB Atlas connection string
- A GitHub OAuth App
- Git
- Docker Desktop (optional, for local MongoDB and Redis via Compose)

### 1. Clone the repository

```bash
git clone https://github.com/<your-github-username>/github-wrapped.git
cd github-wrapped
```

### 2. Create a GitHub OAuth App

Open [GitHub Developer Settings](https://github.com/settings/developers), then navigate to **OAuth Apps → New OAuth App**.

Suggested local settings:

| Setting | Value |
|---|---|
| Application name | GitHub Wrapped |
| Homepage URL | `http://localhost:5173` |
| Authorization callback URL | `http://localhost:4000/auth/github/callback` |

Create the app, copy the Client ID and generate a Client Secret. Keep the secret private. Do not commit it to Git.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Generate a 32-byte token encryption key:

```bash
openssl rand -base64 32
```

Add the OAuth credentials, encryption key, session secret and MongoDB connection string to `.env`. See [Environment variables](#environment-variables).

### 4. Start MongoDB

Use a local MongoDB service or start the included Docker Compose services:

```bash
docker compose up -d mongo
```

If your Compose service name differs, inspect `docker-compose.yml` and use the configured MongoDB service. Redis is optional for the current synchronous MVP.

### 5. Install dependencies

Run from the repository root:

```bash
npm install
```

### 6. Start the application

```bash
npm run dev
```

Local URLs:

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:4000](http://localhost:4000)
- API health check: [http://localhost:4000/health](http://localhost:4000/health)

### 7. Generate your recap

1. Open the frontend.
2. Select **Connect GitHub**.
3. Authorize the application.
4. Open the dashboard.
5. Select the year and choose **Generate recap**.
6. Explore the dashboard and story.
7. Keep the recap private or publish it when you are ready.

---

## Environment variables

The root `.env.example` documents the server configuration.

| Variable | Required | Description |
|---|---:|---|
| `GITHUB_CLIENT_ID` | Yes | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Yes | GitHub OAuth App Client Secret |
| `GITHUB_CALLBACK_URL` | Yes | OAuth callback URL; local default is `http://localhost:4000/auth/github/callback` |
| `TOKEN_ENCRYPTION_KEY` | Yes | Base64-encoded 32-byte key used for AES-256-GCM token encryption |
| `SESSION_SECRET` | Yes | Long, random secret used to sign session cookies |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `REDIS_URL` | Optional | Redis connection URL for future queue processing |
| `CLIENT_URL` | Yes | Frontend origin used for CORS and origin validation |
| `SERVER_PORT` | No | API port; defaults to `4000` |
| `NODE_ENV` | No | `development` or `production` |
| `AI_API_KEY` | Optional | API key for an OpenAI-compatible LLM endpoint |
| `AI_API_BASE_URL` | Optional | AI API base URL; defaults to `https://api.openai.com/v1` |
| `AI_MODEL` | Optional | Model identifier; defaults to `gpt-4o-mini` |

The frontend has a separate `client/.env.example` for `VITE_API_URL`. Vite variables are exposed to the browser, so never put secrets in variables prefixed with `VITE_`.

---

## API reference

Base URL in local development: `http://localhost:4000`.

Authenticated endpoints use the `gw.sid` HTTP-only session cookie.

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | No | API health check |
| GET | `/auth/github` | No | Begin GitHub OAuth |
| GET | `/auth/github/callback` | OAuth state | Complete OAuth flow |
| POST | `/auth/logout` | Session | End current session |
| GET | `/api/me` | Yes | Return current safe user profile |
| POST | `/api/recaps/:year/generate` | Yes | Generate or refresh a recap |
| GET | `/api/recaps/:year` | Yes | Retrieve the user's own recap |
| PATCH | `/api/recaps/:year/visibility` | Yes | Publish or unpublish a recap |
| GET | `/api/public/:username/:year` | No | Retrieve an explicitly published public recap |
| DELETE | `/api/account` | Yes | Revoke token on a best-effort basis and delete stored account data |

Example visibility request:

```json
{
  "isPublic": true
}
```

Only the `isPublic` field is accepted. A recap remains private by default.

See [`docs/api.md`](docs/api.md) for the compact API reference and [`docs/architecture.md`](docs/architecture.md) for request flow and service boundaries.

---

## Testing and quality checks

Run the available checks from the repository root:

```bash
# Analytics unit tests
npm test

# Syntax checks for server and worker
npm run check

# Frontend production build and server checks
npm run build
```

### Recommended manual test cases

- A GitHub account with substantial contribution history
- A new account with little or no activity
- A year with zero contributions
- A year-to-date report for the current year
- A past, completed year
- An account with many public repositories
- A user who declines to publish the recap
- A user who publishes and then unpublishes a recap
- A user who deletes their account
- A revoked OAuth token or a GitHub API rate-limit response
- A GitHub Search query that returns unavailable data

When a GitHub endpoint fails or does not provide a metric, the UI should communicate that the value is unavailable. It should not invent a number.

---

## Deployment

The repository includes a Vercel configuration for the client and a Render blueprint for the API. Production deployment still requires environment setup and a live OAuth configuration.

### Frontend: Vercel

1. Import the GitHub repository into Vercel.
2. Set the project root directory to `client`.
3. Use `npm run build` as the build command.
4. Use `dist` as the output directory.
5. Set `VITE_API_URL` to the deployed API origin.
6. Deploy and copy the resulting frontend URL.

### Backend: Render

1. Create a web service from the repository root or use the included `render.yaml` as a starting point.
2. Configure the production MongoDB connection string.
3. Set all required secrets in Render's environment settings.
4. Set `CLIENT_URL` to the Vercel frontend origin.
5. Set `GITHUB_CALLBACK_URL` to `https://<your-api-host>/auth/github/callback`.
6. Update the GitHub OAuth App callback URL to exactly match the deployed callback.
7. Confirm the API health endpoint responds successfully.

Use HTTPS for both services. Production cookies use `SameSite=None; Secure` to support cross-origin frontend/API sessions. Confirm the browser's cookie and CORS behavior after deployment.

### Before announcing a public launch

- Run the full frontend build and backend tests in CI.
- Test the OAuth callback against the production domain.
- Verify private-by-default recap behavior using a second browser/account.
- Verify the public endpoint returns only approved aggregate fields.
- Verify account deletion and token revocation behavior.
- Add rate limiting and production monitoring.
- Review GitHub API rate-limit and secondary-limit handling.
- Publish a privacy policy and terms of service.
- Configure backups and a data retention policy.

---

## Known limitations

This is an actively developed MVP foundation, not a claim that every idea in the original product vision is already production-complete.

1. **OAuth App rather than GitHub App:** the current implementation uses a GitHub OAuth App for a simpler first release. A GitHub App with fine-grained permissions is a planned hardening step for a larger public service.
2. **Public repository scope:** repository and language analysis is limited to accessible public repositories in the current configuration. The app does not claim full private repository analytics.
3. **Language coverage:** language totals are calculated from up to 50 recently updated accessible public repositories. They are byte-weighted repository metadata, not time-tracking data.
4. **Search-based PR and issue metrics:** GitHub Search can be affected by indexing and API limits. Unavailable values must remain unavailable.
5. **Events API:** it is not used to reconstruct a full year because its event history is not a complete annual archive.
6. **Synchronous generation:** the current recap generation endpoint runs in the API process. The BullMQ worker is a foundation and is not yet connected to the generation endpoint.
7. **AI is optional:** the AI panel is only generated when an AI API key is configured. The AI receives aggregate statistics only.
8. **No automatic annual scheduling:** users generate or refresh a recap manually in this release.
9. **Year-over-year comparison:** the broader concept includes comparison, but the current dashboard does not yet implement a verified side-by-side comparison view.
10. **Production verification:** OAuth credentials, database, external hosting and a production domain must be configured by the deployer. A successful local source build does not by itself mean the public service is live.

---

## Roadmap

### Phase 1: Core foundation

- [x] React + Vite application
- [x] Express API and MongoDB persistence
- [x] GitHub OAuth flow
- [x] Contribution calendar retrieval
- [x] Daily and monthly contribution analytics
- [x] Language and repository summaries
- [x] PR and issue search metrics
- [x] Dashboard and story experience
- [x] Private/public recap controls
- [x] PNG recap card generation
- [ ] Complete end-to-end OAuth and browser testing with configured credentials
- [ ] Verify production build in CI

### Phase 2: Data and scale

- [ ] Migrate authorization to GitHub App
- [ ] Add robust queue-backed generation and job progress
- [ ] Add per-user generation locks and rate-limit-aware retries
- [ ] Improve repository pagination and language collection controls
- [ ] Add data export and configurable retention

### Phase 3: Richer storytelling

- [ ] Expand from six slides to a 10–14 slide experience
- [ ] Add verified collaboration and milestone slides
- [ ] Add year-over-year comparisons when both periods have sufficient data
- [ ] Add additional share-card layouts and social formats
- [ ] Add accessible motion preferences and story keyboard navigation

### Phase 4: Community features

- [ ] Team and organization recaps
- [ ] Opt-in developer profile discovery
- [ ] Custom themes and recap templates
- [ ] Community and coding-club sharing campaigns

---

## Contributing

Contributions are welcome. A useful contribution process is:

1. Open an issue describing the bug or proposed change.
2. Keep analytics calculations separate from API route handlers.
3. Add or update tests for metric changes.
4. Document changes to metric definitions and privacy behavior.
5. Never commit `.env`, OAuth secrets, access tokens or private user data.
6. Open a pull request with a clear summary and test notes.

For changes to public recap fields, include a privacy review in the pull request description.

---

## License

This project is licensed under the MIT License. See [`LICENSE`](LICENSE).

---

<p align="center">
  <strong>GitHub Wrapped</strong><br/>
  Your year. Your code. Your story.
</p>
