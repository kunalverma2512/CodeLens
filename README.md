# CodeLens

> **Unified developer telemetry and AI coaching built on your real engineering data.**  
> CodeLens connects your **Codeforces** competitive programming history and **public GitHub** engineering output into a single Command Center, paired with **APEX** — a grounded Google Gemini coach that supports both shared platform access and optional Bring Your Own Key (BYOK).

[![Version](https://img.shields.io/badge/version-v1.4.1-111317?style=flat-square)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-2563EB?style=flat-square)](./LICENSE)
[![Quality Gate](https://github.com/kunalverma2512/CodeLens/actions/workflows/quality-gate.yml/badge.svg)](https://github.com/kunalverma2512/CodeLens/actions/workflows/quality-gate.yml)
[![CodeQL](https://github.com/kunalverma2512/CodeLens/actions/workflows/codeql.yml/badge.svg)](https://github.com/kunalverma2512/CodeLens/actions/workflows/codeql.yml)
[![Playwright Tests](https://github.com/kunalverma2512/CodeLens/actions/workflows/playwright.yml/badge.svg)](https://github.com/kunalverma2512/CodeLens/actions/workflows/playwright.yml)
[![Lighthouse CI](https://github.com/kunalverma2512/CodeLens/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/kunalverma2512/CodeLens/actions/workflows/lighthouse.yml)

[Quick Start](#local-development-setup) · [Architecture](#system-architecture) · [API Reference](#api-reference) · [OpenAPI Spec](./server/docs/openapi.yaml) · [Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md)

---

## Table of Contents

- [Overview & Vision](#overview--vision)
  - [Why CodeLens Exists](#why-codelens-exists)
  - [Core Telemetry Loop](#core-telemetry-loop)
- [Key Features](#key-features)
  - [Authentication & Session Security](#authentication--session-security)
  - [Command Center & Reality Briefing](#command-center--reality-briefing)
  - [Codeforces Intelligence](#codeforces-intelligence)
  - [GitHub Intelligence](#github-intelligence)
  - [APEX AI Workspace](#apex-ai-workspace)
  - [Contests & Email Reminders](#contests--email-reminders)
  - [Personal Goals & Account Center](#personal-goals--account-center)
  - [Platform Pages & Discovery](#platform-pages--discovery)
- [Tech Stack](#tech-stack)
  - [Frontend Stack](#frontend-stack)
  - [Backend Stack](#backend-stack)
  - [AI & Security Stack](#ai--security-stack)
  - [Testing & Quality Tooling](#testing--quality-tooling)
- [System Architecture](#system-architecture)
  - [High-Level Architecture Diagram](#high-level-architecture-diagram)
  - [Repository Layout](#repository-layout)
  - [Frontend Architecture](#frontend-architecture)
  - [Backend Architecture](#backend-architecture)
- [Security & Privacy Design](#security--privacy-design)
  - [Authentication & CSRF](#authentication--csrf)
  - [Encryption at Rest](#encryption-at-rest)
  - [GitHub OAuth Scope Policy](#github-oauth-scope-policy)
  - [Injection, Quota & Rate-Limit Defense](#injection-quota--rate-limit-defense)
- [Applied AI Architecture (APEX)](#applied-ai-architecture-apex)
  - [LLM Routing & Quota Protection](#llm-routing--quota-protection)
  - [Conversation Memory Model](#conversation-memory-model)
  - [Grounding Tools & Briefing Pipeline](#grounding-tools--briefing-pipeline)
- [Database Schema & Indexes](#database-schema--indexes)
  - [Mongoose Collections Reference](#mongoose-collections-reference)
  - [Maintenance & Migration Scripts](#maintenance--migration-scripts)
- [API Reference](#api-reference)
  - [Health, Readiness & Internal Jobs](#health-readiness--internal-jobs)
  - [Auth & Session Endpoints](#auth--session-endpoints)
  - [User, Goals & BYOK Endpoints](#user-goals--byok-endpoints)
  - [Codeforces Endpoints](#codeforces-endpoints)
  - [GitHub Endpoints](#github-endpoints)
  - [Contests & Reminders Endpoints](#contests--reminders-endpoints)
  - [APEX AI & Briefing Endpoints](#apex-ai--briefing-endpoints)
  - [OpenAPI 3.0.3 Specification](#openapi-303-specification)
- [Background Jobs, Redis & Email](#background-jobs-redis--email)
  - [Fail-Open Redis Layer](#fail-open-redis-layer)
  - [Contest Sync & Reminder Dispatch](#contest-sync--reminder-dispatch)
  - [Transactional Email Service](#transactional-email-service)
- [Environment Variables](#environment-variables)
  - [Required Backend Variables](#required-backend-variables)
  - [Optional Security, AI, Redis & Cron Variables](#optional-security-ai-redis--cron-variables)
  - [Frontend Variables](#frontend-variables)
- [Local Development Setup](#local-development-setup)
  - [Prerequisites](#prerequisites)
  - [Step-by-Step Installation](#step-by-step-installation)
  - [Verifying Local Health](#verifying-local-health)
- [Testing, Quality Gates & CI/CD](#testing-quality-gates--cicd)
  - [Running Tests Locally](#running-tests-locally)
  - [Automated GitHub Actions](#automated-github-actions)
- [Deployment Guide](#deployment-guide)
  - [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
  - [Backend Deployment (Render)](#backend-deployment-render)
  - [Free-Tier Cron Setup](#free-tier-cron-setup)
- [Design System](#design-system)
  - [Visual Philosophy & Palette](#visual-philosophy--palette)
  - [Interactive Canvas Plates](#interactive-canvas-plates)
- [Contributing, Changelog & License](#contributing-changelog--license)
  - [Open-Source Workflow](#open-source-workflow)
  - [License](#license)

---

## Overview & Vision

### Why CodeLens Exists

A developer's growth signal is split across platforms that never talk to each other:

- **Codeforces** tracks algorithmic speed, rating progression, verdict patterns, and contest consistency.
- **GitHub** reflects shipped public repositories, language usage, pull requests, issues, and sustained commit activity.

Reading those numbers separately makes it easy to over-practice strengths, miss rusty problem-solving topics, or confuse commit volume with real progress. CodeLens brings both streams into one honest workspace and pairs them with an AI advisor that cites your synced records instead of guessing.

### Core Telemetry Loop

#### 1. Ingestion & Sync
CodeLens links your Codeforces handle (via ownership verification) and your GitHub account (via read-only public OAuth). Data syncs incrementally into MongoDB so repeated visits stay fast and external API quotas are respected.

#### 2. Telemetry Synthesis
`server/utils/apexContextCompiler.js` compiles your verified Codeforces stats, public GitHub metrics, upcoming contests, and active goals into a structured telemetry snapshot. That snapshot powers both the **Command Center Reality Briefing** and **APEX AI**.

#### 3. Grounded Coaching (APEX AI)
Inside the APEX workspace, Google Gemini answers questions using your actual telemetry snapshot, multi-turn conversation memory, and read-only grounding tools that can inspect your public repository tree, READMEs, recent commits, and filtered Codeforces submissions on demand.

---

## Key Features

### Authentication & Session Security
- **Email Registration & Login** with 6-digit OTP verification (10-minute TTL, bcrypt-hashed storage, resend cooldown) sent via the Brevo REST API.
- **Forgot & Reset Password** flow with uniform responses to avoid account enumeration.
- **HttpOnly Cookie Sessions** — access token (`15m`) and refresh token (`30d`) stored exclusively in HttpOnly cookies, never in `localStorage`.
- **Multi-Device Session Management** — per-device `Session` records with refresh token rotation, a 15-second multi-tab grace window, and UI controls to inspect or revoke individual devices or all sessions at once.
- **Double-Submit CSRF Protection** via `csrf-csrf` (`x-csrf-token` header + signed cookie), bootstrapped and retried automatically by the frontend Axios and SSE clients.
- **GitHub OAuth 2.0** for sign-in, signup, and linking to an existing local account using read-only public scopes (`read:user user:email`).

### Command Center & Reality Briefing
- **Structured AI Dossier** (`GET /api/ai/dashboard-summary`) cached for **24 hours** in MongoDB (`User.dashboardSummary`) and automatically invalidated via a deterministic `dataSignature` whenever you link, disconnect, or re-sync Codeforces or GitHub.
- **Zero-Waste Unlinked Onboarding** — new accounts without connected Codeforces or GitHub accounts receive an `unlinked` onboarding state with **0 Gemini API calls**.
- **Rate-Limited Manual Refresh** (`POST /api/ai/dashboard-summary/refresh`): `5/hr` on the shared platform key, `20/hr` when using your own verified BYOK Gemini key.
- **Single-Flight + Redis Locking** prevents duplicate Gemini billing when multiple tabs request a briefing simultaneously.

### Codeforces Intelligence
- **Ownership Verification** via the Codeforces surname-challenge flow (`/api/codeforces/connect` → `/api/codeforces/verify`).
- **Incremental Submission Sync** stores profiles, rating history, and submissions in MongoDB using cursor-based incremental fetches.
- **Deep Analytics** (`/api/codeforces/analytics`): rating trajectory, verdict and difficulty breakdowns, tag decay scores (highlighting topics you solved before but have not practiced recently), consistency patterns, and contest-vs-practice splits.
- **Paginated Submissions** (`GET /api/codeforces/submissions`) with optional `verdict`, `tag`, `page`, and `limit` filters (retains legacy `count` alias).

### GitHub Intelligence
- **Public Repository Analytics** — stars, forks, languages, recent updates, and paginated repository listing (`GET /api/github/repos`).
- **Contribution & Activity Tracking** — 52-week contribution calendar, recent public events, and live engineering scores.
- **Cached Dashboard** (6-hour cache TTL) with manual force-sync (`POST /api/github/sync`, limited to 1 sync per 15 minutes).
- **Explicit Public-Scope Clarity** — briefings and UI clearly state that REST repository/PR/issue metrics reflect public repositories only (while 52-week GraphQL contribution totals may include anonymized private activity), preventing misleading "0% merge rate" interpretations.

### APEX AI Workspace

#### BoardUI-Inspired Chat Interface
- Light floating workspace layout (`/apex-ai/workspace`) with crisp `0px` architectural outer frames and a sculpted pill composer capsule.
- **Collapsible Sidebar** (`268px` ↔ `64px` icon rail on desktop, slide-over drawer on mobile) with Pinned/Recent conversation groups, hover pin and inline confirm-delete actions, and live BYOK key status button.
- **`⌘K` / `Ctrl+K` Command Palette** to search conversations, trigger starter prompts, start new threads, or open API key settings from the keyboard.
- **Reading-Safe `PrismaticLensPlate`** — custom HTML5 Canvas optical Fresnel rings, orbiting spectral nodes, and corner prism caustics behind the empty stage that smoothly cross-fade out during active reading.
- **Dynamic Time-Aware Greetings** (`apexGreetings.js`) — morning, afternoon, evening, early-morning, and late-session greetings personalized with your first name and a compact live session clock (`HH:MM · PERIOD`).
- **Docked Starter Prompts** — four quick-start chips sit quietly above the composer on the empty stage and disappear once a thread begins (always available via the Quick Prompts popover and `⌘K`).
- **Live Feedback** — `AgentThinking` dot-matrix wave with tool status labels and elapsed timer, plus `ComposerLoader` iridescent rim arc around the composer while generating.
- **Mobile-Ready Composer** — single-line non-wrapping placeholder, locked single-row empty height (no ghost scroll), clean auto-growth up to `148px`, and responsive status strip copy.

#### Context Memory & Grounding Tools
- **Short-Term Memory:** last **20 messages** verbatim (`GEMINI_HISTORY_LIMIT = 20`) sent directly in Gemini's multi-turn `contents` array.
- **Long-Term Thread Memory:** older messages beyond 20 are deterministically compacted into `rollingSummary` in MongoDB (no extra Gemini call) and injected into `<conversation_memory>`.
- **Auto-Refreshing Telemetry Snapshot:** compiled from MongoDB and refreshed when older than 6 hours or after any profile/Codeforces/GitHub sync.
- **4 Read-Only Grounding Tools:** `get_github_repo_tree`, `get_github_repo_readme`, `get_github_recent_commits`, and `get_codeforces_submissions`.
- **Same Memory for Default & BYOK:** switching between the shared key and a personal key preserves 100% of conversation memory, context, tools, and dashboard caching.

#### Optional BYOK (Bring Your Own Key)
- Add, verify, or remove your own Google Gemini API key from either the APEX Key Settings modal or Account Center.
- Keys are checked live with a 1-token Google Gemini ping before saving and encrypted at rest using **AES-256-GCM bound to your `userId` via AAD** (`enc:ai:v1:`).
- Unlocks higher hourly limits: **100 APEX messages/hr** (vs `20/hr` shared) and **20 briefing refreshes/hr** (vs `5/hr` shared).
- Strict failure isolation: invalid (`401`/`403`) or rate-limited (`429`) personal keys report errors directly and **never** fall back silently to the shared platform key.

### Contests & Email Reminders
- **Upcoming Codeforces Contests** (`GET /api/contests/codeforces/upcoming`), synced via `server/jobs/contestSync.js` and cached for 5 minutes in Redis when configured.
- **Per-User Reminder Subscriptions** synced across browser tabs via `ReminderContext` and `BroadcastChannel` (`reminderBroadcast.js`).
- **Automated Email Alerts** dispatched via Brevo through `server/jobs/contestReminderJob.js`, triggerable externally by `cron-job.org` on free-tier hosting via `POST /api/internal/jobs/contest-reminders`.

### Personal Goals & Account Center
- **Goals CRUD** (`GET/POST/PATCH/DELETE /api/user/goals`): track up to **20** personal `cp`, `dev`, or `general` goals with target, progress, and optional deadlines.
- **Account Center** (`/account-center`): update profile details, manage connected Codeforces/GitHub integrations, inspect and revoke active device sessions, manage your optional BYOK Gemini key, or delete your account.

### Platform Pages & Discovery
- Dedicated routes for Landing (`/`), Explore (`/explore`), AlgoVerse (`/algoverse`), Practice (`/practice`), Contest Hubs (Codeforces, LeetCode, CodeChef, AtCoder), Integration Guides (`/codeforces-integration`, `/github-integration`), About (`/about`), FAQ (`/faq`), Bug Reports (`/bug-reports`), Contact (`/contact`), Terms (`/terms`), and Privacy (`/privacy`).

---

## Tech Stack

### Frontend Stack

| Technology | Version | Purpose |
|---|---|---|
| React | `^19.2.4` | UI framework |
| Vite | `^8.0.14` | Dev server & production bundler |
| Tailwind CSS | `^4.2.2` | Utility-first styling |
| `@tailwindcss/typography` | `^0.5.19` | Markdown prose styling inside APEX |
| React Router DOM | `^7.13.2` | Client-side routing with lazy-loaded pages |
| Framer Motion | `^12.40.0` | Transitions and micro-interactions |
| Recharts | `^3.8.1` | Rating trajectories and analytics charts |
| Lucide React | `^1.17.0` | Icon system |
| Axios | `^1.16.1` | HTTP client with cookie, CSRF, and refresh interceptors |
| React Markdown | `^10.1.0` | Assistant markdown & code-block rendering |

### Backend Stack

| Technology | Version | Purpose |
|---|---|---|
| Node.js (ESM) | `v20+` (CI: `v24`) | Runtime environment |
| Express | `^5.2.1` | HTTP framework & middleware pipeline |
| MongoDB / Mongoose | `^9.3.3` | Primary database & ODM |
| `ioredis` | `^6.2.0` | Optional fail-open Upstash/Redis client |
| `rate-limit-redis` | `^6.0.2` | Distributed rate-limit store backed by Redis |
| `express-rate-limit` | `^8.5.2` | Multi-layer IP and per-user rate limiting |
| Zod | `^4.3.6` | Request body, param, and query validation |
| Pino | `^10.4.0` | Structured JSON logging with request IDs |
| `node-cron` | `^3.0.3` | Optional in-process contest sync / reminder scheduling |
| `axios` | `^1.14.0` | Brevo REST API, GitHub API, and Codeforces API calls |
| `dotenv` | `^17.3.1` | Environment variable loading |

### AI & Security Stack

| Technology | Version | Purpose |
|---|---|---|
| `@google/genai` | `^1.48.0` | Google Gemini SDK (`gemini-2.5-flash` + `gemini-2.5-flash-lite`) |
| `csrf-csrf` | `^4.1.0` | Double-submit cookie CSRF protection |
| `helmet` | `^9.0.0` | Secure HTTP response headers |
| `bcryptjs` | `^3.0.3` | Password and OTP hashing |
| `jsonwebtoken` | `^9.0.3` | Access, refresh, and OAuth state JWT signing |
| `cors` | `^2.8.6` | Strict origin allow-list with `credentials: true` |
| `cookie-parser` | `^1.4.7` | HttpOnly cookie parsing |
| Node `crypto` | built-in | AES-256-GCM encryption (+ AAD), SHA-256 digests, timing-safe secret checks |

### Testing & Quality Tooling

| Technology | Version | Purpose |
|---|---|---|
| `node:test` + `c8` | built-in / `^12.0.0` | Backend unit, integration, security, and eval tests + coverage |
| Vitest + Testing Library | `^4.1.10` / `^16.3.2` | Frontend unit and component tests |
| `@vitest/coverage-v8` | `^4.1.10` | Frontend V8 coverage reports |
| Playwright | `^1.62.0` | Cross-browser E2E tests (Chromium, Firefox, WebKit) |
| Lighthouse CI | `lighthouserc.js` | Performance, Accessibility, Best Practices, and SEO gates (`>= 0.7`) |
| ESLint | `^9.39.4` (FE) / `^10.8.0` (BE) | Static linting across both apps |
| CodeQL & Codecov | GitHub Actions | Static security scanning and coverage reporting |

---

## System Architecture

### High-Level Architecture Diagram

```text
  ┌──────────────────────────┐
  │   Browser (React 19 SPA) │
  │   Hosted on Vercel       │
  │   HttpOnly Cookies +     │
  │   X-CSRF-Token + SSE     │
  └────────────┬─────────────┘
               │ HTTPS (withCredentials)
               ▼
  ┌──────────────────────────────────────────────────────────┐
  │          Express 5 API Server (Render, Node ESM)         │
  │  helmet → cors → requestId/pino → 32kb json → NoSQL      │
  │  guard → globalLimiter → cron endpoint → cookieParser →  │
  │  apiLimiter → csrfProtection → authMiddleware → modules  │
  └───┬──────────┬──────────┬──────────┬──────────┬──────────┘
      │          │          │          │          │
      ▼          ▼          ▼          ▼          ▼
  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌──────────────┐
  │MongoDB │ │Upstash │ │Google  │ │GitHub  │ │Codeforces &  │
  │ Atlas  │ │ Redis  │ │Gemini  │ │REST +  │ │Brevo REST    │
  │(Source │ │(Opt.   │ │(Shared │ │GraphQL │ │API (+ cron-  │
  │of truth) │cache & │ │or BYOK)│ │(Public │ │job.org ping) │
  └────────┘ │locks)  │ └────────┘ │scope)  │ └──────────────┘
             └────────┘            └────────┘
```

### Repository Layout

```text
CodeLens/
├── .github/workflows/           # 7 GitHub Actions workflows (Quality Gate, CodeQL, E2E, Lighthouse, Release Please, etc.)
├── frontend/                    # Active React 19 + Vite 8 + Tailwind v4 SPA
│   ├── public/                  # Static icons, logos, manifest assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── about/           # About page carousel
│   │   │   ├── apex/            # Sidebar, Composer, MessageItem, CommandPalette, ApiKeyModal, AgentThinking, ComposerLoader, apexGreetings
│   │   │   ├── auth/            # ForgotPassword flow
│   │   │   ├── codeforces/      # ConnectBanner, VerifyModal
│   │   │   ├── CodeforcesIntegrationSections/
│   │   │   ├── contests/        # ContestCountdown, ContestPlatformBar, ContestReminderBell, UpcomingContestsList
│   │   │   ├── dashboard/       # DashboardExecutiveSummary, ConnectBanner, UpcomingContestsWidget
│   │   │   ├── explore/         # Explore showcase sections
│   │   │   ├── faq/             # FAQ accordion components
│   │   │   ├── github/          # GitHub analytics widgets
│   │   │   ├── GitHubIntegrationSections/
│   │   │   ├── illustrations/   # Brand SVG artwork (LensCompanion)
│   │   │   ├── landing/         # HeroTelemetryDemo, ArsenalBento, FragmentationSection, DayInLifeSection, ClosingCtaSection
│   │   │   ├── plates/          # Generative HTML5 Canvas plates (PrismaticLensPlate, DitherMistPlate, OpticalRayPlate, etc.)
│   │   │   ├── shared/          # Navbar, Footer, ProtectedRoute, PublicRoute, loaders
│   │   │   └── ui/              # Primitives, ComingSoonModal, ScrollToTop, plateStyles
│   │   ├── context/             # AuthContext.jsx, ReminderContext.jsx
│   │   ├── data/                # FAQ category content
│   │   ├── hooks/               # useCodeforces.js, useContests.js, useDebounce.js
│   │   ├── layouts/             # MainLayout.jsx
│   │   ├── pages/               # 26 route pages
│   │   ├── services/            # api.js, aiService.js, apexService.js, authService.js, codeforcesService.js, contestService.js, githubService.js, userService.js
│   │   ├── test/                # Vitest setup
│   │   └── utils/               # authErrorMessages.js, reminderBroadcast.js
│   ├── vercel.json              # Vercel build & SPA rewrite config
│   ├── vite.config.js           # Vite + Vitest coverage config
│   └── package.json
├── server/                      # Active Node.js ESM + Express 5 API
│   ├── config/                  # db.js, env.js, redis.js
│   ├── docs/openapi.yaml        # OpenAPI 3.0.3 API specification
│   ├── jobs/                    # contestSync.js, contestReminderJob.js, README.md
│   ├── middlewares/             # authMiddleware.js, csrfProtection.js, errorHandler.js, rateLimiter.js, validate.js
│   ├── models/                  # 11 Mongoose models
│   ├── modules/                 # 6 feature modules (ai, auth, codeforces, contests, github, user)
│   ├── scripts/                 # Maintenance & migration scripts
│   ├── tests/                   # Integration, security hardening, phase B–E, and APEX eval suites
│   ├── utils/                   # ApiError, ApiResponse, apexContextCompiler, codeforcesApi, cryptoHelper, emailService, logger, otpHelper, tokenHelper, withTransaction
│   ├── app.js                   # Express app & middleware pipeline
│   ├── server.js                # Process entrypoint (DB connect + listen + scheduler)
│   ├── server-deploying.md      # Render deployment checklist
│   ├── .env.example             # Documented environment template
│   └── package.json
├── tests/                       # Playwright E2E specs (smoke.spec.js, auth.spec.js)
├── codecov.yml                  # Optional split backend/frontend coverage configuration (if present)
├── lighthouserc.js              # Lighthouse CI score assertions
├── playwright.config.js         # Multi-browser Playwright config
├── CHANGELOG.md                 # Automated Release Please changelog
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE                      # MIT License
└── WORKFLOW.md
```

### Frontend Architecture

All secondary routes are code-split via `React.lazy()` and `<Suspense>` in `frontend/src/App.jsx`, so initial page loads ship only the shell and Landing page.

| Route | Component | Access |
|---|---|---|
| `/` | `LandingPage` | Public |
| `/explore`, `/practice`, `/algoverse`, `/apex-ai` | Product showcase & discovery pages | Public |
| `/contests/codeforces`, `/contests/leetcode`, `/contests/codechef`, `/contests/atcoder` | Platform contest hubs | Public |
| `/codeforces-integration`, `/github-integration` | Integration guides | Public |
| `/about`, `/faq`, `/contact`, `/bug-reports`, `/terms`, `/privacy` | Informational & support pages | Public |
| `/auth/github/callback` | `GitHubCallbackPage` | Public (OAuth return) |
| `/login`, `/signup`, `/forgot-password` | Auth pages | `PublicRoute` |
| `/dashboard` | `DashboardPage` (Command Center) | `ProtectedRoute` |
| `/account-center` | `AccountCenterPage` | `ProtectedRoute` |
| `/codeforces` | `CodeforcesPage` | `ProtectedRoute` |
| `/github-intelligence` | `GitHubIntelligencePage` | `ProtectedRoute` |
| `/apex-ai/workspace` | `ApexWorkspacePage` | `ProtectedRoute` |
| `*` | `NotFoundPage` | Public fallback |

- **Contexts:** `AuthContext` validates active sessions via `/api/auth/me` on startup and listens for `codelens:session-expired` events. `ReminderContext` syncs contest reminder state across browser tabs through `BroadcastChannel`.
- **HTTP Client (`frontend/src/services/api.js`):** sends `withCredentials: true` on every call, lazily fetches and attaches `X-CSRF-Token` for state-changing requests, retries once on stale `EBADCSRFTOKEN` (`403`), and performs single-flight cookie refresh (`POST /api/auth/refresh`) on `401`.
- **SSE Client (`frontend/src/services/apexService.js`):** uses native `fetch` streaming for `POST /api/ai/apex/conversations/:id/message` with automatic CSRF refresh retry and EOF error handling.

### Backend Architecture

Every active domain module under `server/modules/` (`auth`, `user`, `codeforces`, `github`, `contests`, `ai`) follows a clean separation of concerns:

```text
module/
  ├── routes.js       # Express router, auth/CSRF/rate-limit middleware mounting
  ├── validation.js   # Zod schemas & request validators
  ├── controller.js   # HTTP req/res translation & ApiResponse formatting
  ├── service.js      # Business logic, caching, single-flight orchestration
  └── repository.js   # Mongoose database access layer
```

**Request lifecycle (`server/app.js`):**
1. `helmet` security headers (`crossOriginResourcePolicy: "cross-origin"`)
2. `trust proxy` (env-driven via `TRUST_PROXY_HOPS`; defaults to `1` in production for Render)
3. `cors` strict origin allow-list (`CLIENT_URL`, plus `http://localhost:5173` outside production)
4. `X-Request-Id` generation & structured Pino access logging
5. `express.json({ limit: "32kb" })` body parser
6. Recursive read-only NoSQL operator key guard (rejects any `$`-prefixed or dotted key in body/params/query)
7. `globalLimiter` (1,000 req / 15m per IP)
8. `POST /api/internal/jobs/contest-reminders` (mounted before `cookieParser`; authenticated solely via timing-safe `x-cron-secret` header)
9. `cookieParser()` + `/api/health` + `/api/ready`
10. `apiLimiter` (300 req / 15m per IP) → feature routers (`/api/auth`, `/api/user`, `/api/codeforces`, `/api/github`, `/api/contests`, `/api/ai`)
11. `404` catch-all → centralized 4-argument `errorHandler`

---

## Security & Privacy Design

### Authentication & CSRF
- **Zero `localStorage` tokens:** Access tokens (`15m`) and refresh tokens (`30d`) are issued only as `HttpOnly` cookies.
- **Separate signing secrets:** Startup validation (`server/config/env.js`) refuses to boot if `JWT_SECRET === JWT_REFRESH_SECRET` and warns if either is shorter than 32 characters.
- **Rotating per-device sessions:** `Session` documents store hashed refresh tokens and support a 15-second `previousTokenHash` grace window so concurrent browser tabs do not falsely invalidate one another.
- **Double-submit CSRF (`csrf-csrf`):** Every authenticated state-changing route (`POST`, `PUT`, `PATCH`, `DELETE`) verifies the `x-csrf-token` header against the signed CSRF cookie (`CSRF_SECRET`).

### Encryption at Rest
All sensitive third-party credentials are encrypted before storage via `server/utils/cryptoHelper.js` using **AES-256-GCM**:
- **GitHub OAuth access tokens:** Encrypted using `GITHUB_TOKEN_ENCRYPTION_KEY` (64-char hex).
- **Optional BYOK Gemini API keys:** Encrypted with prefix `enc:ai:v1:` and **bound to the owner's `userId` via Additional Authenticated Data (AAD)** so ciphertext copied from User A's document cannot decrypt for User B. Uses `AI_KEY_ENCRYPTION_KEY` when set, or a domain-separated HMAC-SHA256 derived key from `GITHUB_TOKEN_ENCRYPTION_KEY`.
- **Safe projections & redaction:** `PUBLIC_USER_PROJECTION` explicitly excludes `-password -security -dashboardSummary -oauth.github.accessToken -aiConfig.gemini.encryptedApiKey -__v`, and `redactApiKeys()` scrubs any key pattern from error logs.

### GitHub OAuth Scope Policy
CodeLens intentionally requests only **read-only public scopes (`read:user user:email`)** rather than full `repo` write/read access.
- This keeps user trust high and minimizes blast radius if a token is ever revoked or rotated.
- Trade-off: REST repository lists, PR merge rates, and issue breakdowns cover **public repositories only** (while GitHub's 52-week GraphQL contribution count can still reflect anonymized private-repo activity).
- Both the UI and APEX system prompts state this scope explicitly so private-repo PRs are never misreported as unmerged.

### Injection, Quota & Rate-Limit Defense
- **NoSQL operator guard:** `server/app.js` recursively rejects any `$`-prefixed or dotted key in `req.body`, `req.params`, and `req.query` (`400 Bad Request`). Repository queries also wrap user-supplied IDs/parameters in explicit `$eq` filters and integer checks.
- **Tiered rate limits (`server/middlewares/rateLimiter.js`):**

| Limiter | Window | Limit | Key |
|---|---|---|---|
| `globalLimiter` | 15 min | 1,000 | IP |
| `apiLimiter` | 15 min | 300 | IP |
| `authRateLimit` | 15 min | 20 | IP |
| `refreshRateLimit` | 15 min | 30 | IP |
| `githubOAuthRateLimit` | — | IP-scoped | IP |
| `githubConnectRateLimit` | 1 min | 20 | IP |
| `githubSyncLimiter` | 15 min | 1 (`skipFailedRequests`) | User ID |
| `cfAuthLimiter` | 15 min | 10 | User ID |
| `cfRefreshLimiter` | 15 min | 6 (`skipFailedRequests`) | User ID |
| `dashboardSummaryLimiter` | 15 min | 20 | User ID |
| `dashboardSummaryRefreshLimiter` | 1 hour | **5** shared / **20** BYOK | User ID |
| `apexCreateConvLimiter` | 1 hour | 30 | User ID |
| `apexChatLimiter` | 1 hour | **20** shared / **100** BYOK | User ID |
| `aiKeyManageLimiter` | 15 min | 10 | User ID |

- **Prompt-injection boundary:** Compiled telemetry (`<user_telemetry>`) and compacted chat digests (`<conversation_memory>`) are sanitized and explicitly marked as untrusted factual input inside APEX system prompts.

---

## Applied AI Architecture (APEX)

### LLM Routing & Quota Protection
Handled by `server/modules/ai/llmClient.js` and `server/modules/ai/service.js`:
- **Primary model:** `gemini-2.5-flash` (overridable via `GEMINI_MODEL`).
- **Rate-limit fallback:** `gemini-2.5-flash-lite` (overridable via `GEMINI_FALLBACK_MODEL`, or `"none"` to disable). On HTTP `429`, CodeLens skips retrying the primary model and moves directly to the fallback model to preserve free-tier quota.
- **Tool-round cap:** `GEMINI_MAX_TOOL_ROUNDS` defaults to **`1`** (clamped `0..2`), with at most **2 tool calls per round**, wrapping every tool execution in `try/catch` so a tool failure never crashes the server.
- **Per-request BYOK client isolation:** Shared platform calls reuse one module-level `GoogleGenAI` instance. BYOK calls decrypt the user's key and instantiate a fresh `GoogleGenAI({ apiKey })` scoped only to that single request (never stored in a global cache or map).
- **No silent fallback:** If a user's saved BYOK key returns `401`/`403`, CodeLens marks its status as `"invalid"` and returns a clear error instead of charging the shared platform key.

### Conversation Memory Model
All conversation memory lives in MongoDB (`ApexConversation`), so **shared-key and BYOK users get the exact same memory**:
1. **Short-term verbatim window:** The last **20 turns** (`GEMINI_HISTORY_LIMIT = 20`) are normalized for strict `user`/`model` alternation and passed directly in Gemini's `contents` array.
2. **Rolling digest (`rollingSummary`):** Once a thread exceeds 20 messages (up to a 200-message cap), older turns are deterministically compacted into a chronological summary (max ~2,200 chars, **0 extra Gemini calls**) and injected inside `<conversation_memory>`.
3. **Telemetry snapshot (`contextPromptBlock`):** Stored on the conversation document and automatically refreshed if older than 6 hours or after any profile, Codeforces, or GitHub sync.
4. **Soft-delete lifecycle:** Deleted conversations are marked `isDeleted: true` and auto-purged after **30 days** via a partial MongoDB TTL index.

### Grounding Tools & Briefing Pipeline
- **4 read-only Gemini function-calling tools** (`server/modules/ai/tools/apexTools.js`):
  - `get_github_repo_tree` — lists files and folders in a connected public repo.
  - `get_github_repo_readme` — reads the README of a connected public repo.
  - `get_github_recent_commits` — inspects recent commit messages and dates.
  - `get_codeforces_submissions` — filters synced submissions by tag, verdict, and rating.
- **Humanized voice rules (`server/modules/ai/prompts/voiceRules.js` & `telemetryReport.js`):** Keeps both Reality Briefings and APEX answers plain, grounded in real numbers, and free of inflated AI filler.
- **Evaluation suite:** `server/tests/apexEvals.test.js` covers prompt grounding, memory sanitization, and tool boundaries.

---

## Database Schema & Indexes

### Mongoose Collections Reference

| Model | File | Purpose | Key Indexes / TTL |
|---|---|---|---|
| `User` | `server/models/User.js` | Account identity, OAuth metadata, `dashboardSummary` cache, `goals`, `aiConfig.gemini` (BYOK) | Unique `email`; `encryptedApiKey` marked `select: false` |
| `Session` | `server/models/Session.js` | Per-device hashed refresh tokens + `previousTokenHash` grace window | Unique `tokenHash`, `{ user: 1, lastUsedAt: -1 }`, sparse `previousTokenHash`, TTL `expiresAt` (`0s`) |
| `Otp` | `server/models/Otp.js` | Hashed 6-digit signup and password-reset OTPs | `email`, TTL `createdAt` (`600s` / 10 min) |
| `CodeforcesProfile` | `server/models/CodeforcesProfile.js` | Linked handle, rating, rank, verification state, aggregate stats | User-scoped lookup |
| `CodeforcesRatingHistory` | `server/models/CodeforcesRatingHistory.js` | Historical contest rating snapshots | User + contest lookup |
| `CodeforcesSubmission` | `server/models/CodeforcesSubmission.js` | Synced submissions (tags, verdict, rating, language, tests) | Indexed for incremental cursor sync & tag/verdict queries |
| `GithubData` | `server/models/GithubData.js` | Cached GitHub profile, public repos, contributions, recent events | `userId` lookup with 6h sync freshness |
| `Contest` | `server/models/Contest.js` | Cached Codeforces contest catalog | Unique `{ platform: 1, contestId: 1 }`, `phase`, `startTimeSeconds` |
| `ContestReminder` | `server/models/ContestReminder.js` | User opt-ins for upcoming contest alerts + email delivery tracking | Unique `{ user: 1, platform: 1, contestId: 1 }`, `{ platform: 1, contestId: 1 }`, `{ emailSentAt: 1, platform: 1, contestId: 1 }` |
| `ApexConversation` | `server/models/ApexConversation.js` | Chat turns, telemetry snapshot, `rollingSummary`, pin & soft-delete state | `{ user: 1, isDeleted: 1, pinned: -1, updatedAt: -1 }`, partial TTL `deletedAt` (`30d` when `isDeleted: true`) |
| `SyncLock` | `server/models/SyncLock.js` | Atomic distributed lease preventing duplicate scheduled job ticks | Unique `jobName` |

### Maintenance & Migration Scripts

Run one-off operational scripts from the repository root with `--env-file=server/.env` (Node.js v20.6+ / v24):

```bash
# 1. Align Codeforces collection indexes
node --env-file=server/.env server/scripts/migrateCodeforcesIndexes.js

# 2. Encrypt any legacy plaintext GitHub tokens at rest using GITHUB_TOKEN_ENCRYPTION_KEY
node --env-file=server/.env server/scripts/migrateGithubTokens.js

# 3. Drop legacy redundant Contest index if upgrading an older database
node --env-file=server/.env server/scripts/dropRedundantContestIndex.js
```

---

## API Reference

All API endpoints return standardized JSON envelopes (`{ success, message, data, pagination? }` or `{ success: false, code, message, errors? }`). Authenticated mutating requests require both the `accessToken` HttpOnly cookie and the `x-csrf-token` header.

### Health, Readiness & Internal Jobs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Liveness check (`status`, `uptimeSeconds`) |
| `GET` | `/api/ready` | Public | Readiness check (MongoDB connection state; `503` if disconnected) |
| `POST` | `/api/internal/jobs/contest-reminders` | `x-cron-secret` header | Triggers locked contest reminder email dispatch via Brevo (`503` if `CRON_SECRET` unset) |

### Auth & Session Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/auth/csrf-token` | Public | Issues signed double-submit CSRF cookie and returns `csrfToken` |
| `POST` | `/api/auth/register` | Public | Creates account and emails 6-digit verification OTP via Brevo |
| `POST` | `/api/auth/verify-otp` | Public | Verifies signup OTP and sets HttpOnly session cookies |
| `POST` | `/api/auth/login` | Public | Authenticates email/password and creates a `Session` record |
| `POST` | `/api/auth/forgot-password` | Public | Requests password-reset OTP (uniform response) |
| `POST` | `/api/auth/reset-password` | Public | Resets password with OTP and revokes active sessions |
| `POST` | `/api/auth/resend-otp` | Public | Resends signup or password-reset OTP (uniform response) |
| `GET` | `/api/auth/me` | Cookie | Returns authenticated user profile summary |
| `GET` | `/api/auth/sessions` | Cookie | Lists active device sessions |
| `DELETE` | `/api/auth/sessions/:sessionId` | Cookie + CSRF | Revokes a single device session |
| `DELETE` | `/api/auth/sessions` | Cookie + CSRF | Revokes all active sessions across devices |
| `POST` | `/api/auth/refresh` | CSRF + refresh cookie | Rotates access and refresh cookies (15s multi-tab grace window) |
| `POST` | `/api/auth/logout` | CSRF | Clears cookies and revokes current session |
| `GET` | `/api/auth/github/start` | Public | Starts GitHub OAuth sign-in/signup flow (`302` redirect) |
| `GET` | `/api/auth/github/connect-init` | Cookie | Returns OAuth URL to link GitHub to an existing local account |
| `GET` | `/api/auth/github/callback` | Public | Handles GitHub OAuth callback, sets cookies, redirects to frontend |

### User, Goals & BYOK Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/user/profile` | Cookie | Returns authenticated user profile (sensitive fields excluded) |
| `PUT` | `/api/user/profile` | Cookie + CSRF | Updates profile fields |
| `DELETE` | `/api/user/profile` | Cookie + CSRF | Deletes user account and associated data |
| `GET` | `/api/user/goals` | Cookie | Lists personal goals |
| `POST` | `/api/user/goals` | Cookie + CSRF | Creates a goal (max 20 per user) |
| `PATCH` | `/api/user/goals/:goalId` | Cookie + CSRF | Updates a goal |
| `DELETE` | `/api/user/goals/:goalId` | Cookie + CSRF | Deletes a goal |
| `GET` | `/api/user/ai-key` | Cookie | Returns BYOK status (`mode`, masked `keyHint`, `status`, hourly `limits`) |
| `PUT` | `/api/user/ai-key` | Cookie + CSRF | Pings Google Gemini live, encrypts key with AES-256-GCM + `userId` AAD, and saves |
| `DELETE` | `/api/user/ai-key` | Cookie + CSRF | Removes custom key and reverts account to shared platform key |

### Codeforces Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/codeforces/connect` | Cookie + CSRF | Initiates handle ownership verification challenge |
| `POST` | `/api/codeforces/verify` | Cookie + CSRF | Confirms surname verification and triggers sync |
| `DELETE` | `/api/codeforces/disconnect` | Cookie + CSRF | Disconnects handle and removes synced Codeforces data |
| `GET` | `/api/codeforces/profile` | Cookie | Returns stored Codeforces profile |
| `GET` | `/api/codeforces/rating-history` | Cookie | Returns contest rating trajectory |
| `GET` | `/api/codeforces/submissions` | Cookie | Returns paginated submissions (`page`, `limit`, legacy `count`, `verdict`, `tag`) |
| `GET` | `/api/codeforces/dashboard` | Cookie | Lightweight Codeforces summary for dashboard widget |
| `GET` | `/api/codeforces/analytics` | Cookie | Tag decay, consistency classification, contest-vs-practice split |
| `POST` | `/api/codeforces/refresh` | Cookie + CSRF | Triggers manual incremental Codeforces sync |

### GitHub Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/github/dashboard` | Cookie | Returns hydrated public GitHub dashboard (6h cache) |
| `POST` | `/api/github/sync` | Cookie + CSRF | Forces GitHub API sync (1 request / 15 min) |
| `GET` | `/api/github/profile` | Cookie | Returns profile and organization summary |
| `GET` | `/api/github/repos` | Cookie | Returns paginated public repositories |
| `GET` | `/api/github/contributions` | Cookie | Returns 52-week contribution calendar |
| `GET` | `/api/github/activity` | Cookie | Returns recent public activity events |
| `DELETE` | `/api/github/disconnect` | Cookie + CSRF | Disconnects GitHub from a local account |

### Contests & Reminders Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/contests/codeforces/upcoming` | Public | Lists upcoming/live Codeforces contests (cached 5m in Redis) |
| `GET` | `/api/contests/reminders` | Cookie | Returns active contest reminder IDs |
| `GET` | `/api/contests/reminders/active` | Cookie | Returns active reminders with contest details |
| `POST` | `/api/contests/reminders` | Cookie + CSRF | Saves a contest reminder |
| `DELETE` | `/api/contests/reminders/:contestId` | Cookie + CSRF | Removes a contest reminder |
| `POST` | `/api/contests/reminders/:contestId/notified` | Cookie + CSRF | Marks a contest reminder as notified in-app |

### APEX AI & Briefing Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/ai/dashboard-summary` | Cookie | Returns 24h-cached Reality Briefing (`unlinked` with 0 AI calls if no platforms linked) |
| `POST` | `/api/ai/dashboard-summary/refresh` | Cookie + CSRF | Forces fresh Reality Briefing generation (`5/hr` shared, `20/hr` BYOK) |
| `POST` | `/api/ai/apex/conversations` | Cookie + CSRF | Creates a new APEX conversation with compiled telemetry snapshot |
| `GET` | `/api/ai/apex/conversations` | Cookie | Lists paginated conversations (pinned first, then recent) |
| `GET` | `/api/ai/apex/conversations/:id` | Cookie | Loads full conversation history |
| `PATCH` | `/api/ai/apex/conversations/:id/pin` | Cookie + CSRF | Pins or unpins a conversation |
| `DELETE` | `/api/ai/apex/conversations/:id` | Cookie + CSRF | Soft-deletes a conversation (30-day TTL purge) |
| `POST` | `/api/ai/apex/conversations/:id/message` | Cookie + CSRF | Streams APEX reply via SSE (`content`, `toolStatus`, `done`, `error` events) |

### OpenAPI 3.0.3 Specification
The machine-readable API contract lives at [`server/docs/openapi.yaml`](./server/docs/openapi.yaml).

---

## Background Jobs, Redis & Email

### Fail-Open Redis Layer
`server/config/redis.js` connects via `ioredis` when `REDIS_URL` is configured (accepting `redis://` or `rediss://` URLs). Redis powers:
- Shared distributed rate-limit counters (`rate-limit-redis`).
- 5-minute caching for upcoming Codeforces contests.
- Distributed single-flight locks inside AI briefing and GitHub sync flows.

**Fail-open by design:** If `REDIS_URL` is omitted or Upstash is temporarily unreachable, CodeLens logs a warning and falls back cleanly to in-memory rate limits, direct MongoDB queries, and process-local locks — the app never crashes because of Redis.

### Contest Sync & Reminder Dispatch
- **`server/jobs/contestSync.js`:** Syncs upcoming Codeforces contests into MongoDB protected by an atomic `SyncLock` lease so horizontally scaled instances never duplicate runs.
- **`server/jobs/contestReminderJob.js`:** Finds unsent `ContestReminder` records for soon-starting contests and dispatches reminder emails via Brevo.
- **External cron trigger:** On free-tier Render deployments (which sleep when idle), an external scheduler such as `cron-job.org` calls `POST /api/internal/jobs/contest-reminders` with the `x-cron-secret` header.

### Transactional Email Service
CodeLens uses the **Brevo Transactional Email REST API** (`server/utils/emailService.js`) over pure HTTPS `POST` via `axios` — no SMTP ports and no Nodemailer. It sends:
- Signup verification OTP emails.
- Password-reset OTP emails.
- Codeforces contest reminder emails.

Free Brevo accounts allow 300 emails/day without a credit card, making local contributor testing easy.

---

## Environment Variables

### Required Backend Variables

Validated at startup in `server/config/env.js`. Server startup fails immediately if any required variable below is missing (or if `JWT_SECRET === JWT_REFRESH_SECRET`).

| Variable | Example / Format | Purpose |
|---|---|---|
| `PORT` | `8000` | HTTP server port |
| `NODE_ENV` | `development` / `production` | Controls cookie flags, CORS localhost allowance, proxy defaults, and secret checks |
| `MONGO_URI` | `mongodb+srv://...` | MongoDB Atlas connection string |
| `JWT_SECRET` | 64+ char random string | Signs short-lived access tokens (`15m`) |
| `JWT_ACCESS_EXPIRES_IN` | `15m` | Access token lifetime |
| `JWT_REFRESH_SECRET` | Separate 64+ char random string | Signs refresh tokens (`30d`); must differ from `JWT_SECRET` |
| `GEMINI_API_KEY` | `AIza...` | Shared platform Google Gemini API key |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin for CORS and OAuth redirects |
| `BREVO_API_KEY` | `xkeysib-...` | Brevo transactional email API key |
| `BREVO_SENDER_EMAIL` | `you@domain.com` | Verified sender email address in Brevo |

Also required to enable GitHub OAuth sign-in / linking:

| Variable | Example / Format | Purpose |
|---|---|---|
| `GITHUB_CLIENT_ID` | OAuth App Client ID | GitHub OAuth App identifier |
| `GITHUB_CLIENT_SECRET` | OAuth App Client Secret | GitHub OAuth App secret |
| `GITHUB_CALLBACK_URL` | `http://localhost:8000/api/auth/github/callback` | Registered OAuth callback URL |

### Optional Security, AI, Redis & Cron Variables

| Variable | Default | Purpose |
|---|---|---|
| `JWT_REFRESH_EXPIRES_IN` | `30d` | Refresh token lifetime |
| `BREVO_SENDER_NAME` | `CodeLens` | Email display name |
| `CSRF_SECRET` | HMAC fallback from `JWT_SECRET` | Dedicated secret for `csrf-csrf` cookies (recommended in production) |
| `GITHUB_STATE_SECRET` | HMAC fallback from `JWT_SECRET` | Dedicated secret for OAuth `state` JWT signing (recommended in production) |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | — | 64-char hex key for AES-256-GCM encryption of GitHub tokens at rest (recommended in production) |
| `AI_KEY_ENCRYPTION_KEY` | HMAC derived from `GITHUB_TOKEN_ENCRYPTION_KEY` | Dedicated 64-char hex key for AES-256-GCM + AAD encryption of user BYOK Gemini keys |
| `STRICT_PROD_SECRETS` | `false` | When `true` in production, refuse startup if recommended secrets are missing |
| `REDIS_URL` | unset | Upstash/Redis TCP URL (`redis://` or `rediss://`) for shared limits, caching, and locks |
| `CRON_SECRET` | unset | Shared secret checked in `x-cron-secret` header for `POST /api/internal/jobs/contest-reminders` |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Primary Gemini model |
| `GEMINI_FALLBACK_MODEL` | `gemini-2.5-flash-lite` | Fallback model used on `429` (`none` disables fallback) |
| `GEMINI_MAX_TOOL_ROUNDS` | `1` | Caps read-only tool rounds per APEX message (`0..2`, max 2 calls/round) |
| `GEMINI_THINKING_BUDGET` | `512` | Thinking token budget passed to Gemini |
| `GEMINI_TIMEOUT_MS` | `35000` | Per-call Gemini timeout in milliseconds |
| `TRUST_PROXY_HOPS` | `1` in prod, `false` in dev | Express `trust proxy` hop count (needed behind Render) |
| `LOG_LEVEL` | Pino default | Overrides structured log verbosity |

### Frontend Variables

Set inside `frontend/.env` (locally) and Vercel project settings (production):

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL for Axios REST calls and native `fetch` SSE streams (must include `/api`) |

---

## Local Development Setup

### Prerequisites
- **Node.js `v20+`** (CI runs `v24`) and `npm`
- **MongoDB Atlas** cluster (or local MongoDB instance)
- **Brevo** free account (API key + verified sender email)
- **Google AI Studio** Gemini API key
- **GitHub OAuth App** (configured with callback `http://localhost:8000/api/auth/github/callback`)
- *Optional:* **Upstash Redis** database (`rediss://...`) for shared caching and rate limiting

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone https://github.com/kunalverma2512/CodeLens.git
cd CodeLens

# 2. Install & configure backend
cd server
npm install
cp .env.example .env

# Generate strong secrets (paste distinct values into server/.env)
openssl rand -hex 32   # JWT_SECRET
openssl rand -hex 32   # JWT_REFRESH_SECRET
openssl rand -hex 32   # CSRF_SECRET
openssl rand -hex 32   # GITHUB_STATE_SECRET
openssl rand -hex 32   # GITHUB_TOKEN_ENCRYPTION_KEY
openssl rand -hex 32   # AI_KEY_ENCRYPTION_KEY

# Start backend dev server (http://localhost:8000)
npm run dev
```

In a second terminal:

```bash
# 3. Install & configure frontend
cd frontend
npm install
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env

# Start Vite dev server (http://localhost:5173)
npm run dev
```

### Verifying Local Health

```bash
curl http://localhost:8000/api/health   # Expect HTTP 200 {"status":"ok",...}
curl http://localhost:8000/api/ready    # Expect HTTP 200 {"status":"ready","database":"connected"}
```

Open `http://localhost:5173` in your browser to verify the frontend loads and connects to the API.

---

## Testing, Quality Gates & CI/CD

### Running Tests Locally

```bash
# Backend (from server/)
cd server
npm run lint         # ESLint
npm test             # node --test (unit, integration, security & APEX evals)
npm run coverage     # c8 node --test

# Frontend (from frontend/)
cd frontend
npm run lint         # ESLint
npm test             # Vitest run
npm run coverage     # Vitest run --coverage
npm run build        # Production Vite build

# End-to-End Playwright (from repo root)
npx playwright test

# Lighthouse CI (from repo root, after frontend build)
npx lhci autorun
```

### Automated GitHub Actions

All workflows live in `.github/workflows/`:

| Workflow | File | Triggers | What It Checks |
|---|---|---|---|
| **Quality Gate** | `quality-gate.yml` | Push / PR to `main` | Runs backend & frontend ESLint, unit tests with coverage, and uploads `backend` / `frontend` flags to Codecov |
| **CodeQL Security Scan** | `codeql.yml` | Push / PR to `main` + schedule | Static security analysis for JavaScript (injections, CSRF, unsafe URL checks, auth issues) |
| **Playwright Tests** | `playwright.yml` | Push / PR to `main`/`master` | Multi-browser smoke & auth E2E tests (Chromium, Firefox, WebKit) |
| **Lighthouse CI** | `lighthouse.yml` | Push / PR to `main`/`master` | Builds frontend, runs 3 passes, enforces `>= 0.7` on Performance, Accessibility, Best Practices, and SEO |
| **Release Please** | `release-please.yml` | Push to `main` | Automates semantic version bumps, Git tags, and `CHANGELOG.md` from Conventional Commits |
| **PR Welcome Comment** | `pr-welcome.yml` | `pull_request_target` | Posts contributor welcome guidance on newly opened PRs |
| **Close Stale Issues & PRs** | `stale.yml` | Schedule / manual dispatch | Marks and closes inactive issues and pull requests |

---

## Deployment Guide

### Frontend Deployment (Vercel)
- Import the repository into Vercel and set the **Root Directory** to `frontend`.
- [`frontend/vercel.json`](./frontend/vercel.json) configures Vite builds (`npm run build` → `dist`) and SPA fallback rewrites to `/index.html`.
- Add environment variable:
  - `VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api`

### Backend Deployment (Render)
- Create a Render Web Service with **Root Directory** set to `server`, **Build Command** `npm install`, and **Start Command** `npm start`.
- Set `NODE_ENV=production`, `CLIENT_URL=https://<your-frontend>.vercel.app`, and `TRUST_PROXY_HOPS=1`.
- Set all required env vars plus dedicated production secrets (`CSRF_SECRET`, `GITHUB_STATE_SECRET`, `GITHUB_TOKEN_ENCRYPTION_KEY`, `AI_KEY_ENCRYPTION_KEY`, and optionally `STRICT_PROD_SECRETS=true`).
- Update your GitHub OAuth App callback URL to `https://<your-backend-service>.onrender.com/api/auth/github/callback`.
- See [`server/server-deploying.md`](./server/server-deploying.md) for the full Render checklist.

### Free-Tier Cron Setup
On free-tier Render plans that sleep when idle, use an external scheduler (such as `cron-job.org`) to dispatch upcoming Codeforces contest reminder emails:
- **Method:** `POST`
- **URL:** `https://<your-backend-service>.onrender.com/api/internal/jobs/contest-reminders`
- **Schedule:** Every 10 minutes (`*/10 * * * *`)
- **Header:** `x-cron-secret: <value matching CRON_SECRET in Render>`

---

## Design System

### Visual Philosophy & Palette
CodeLens uses a **Warm Editorial Tech** light canvas built in `frontend/src/index.css`:
- **Surfaces:** Pure White (`#FFFFFF`), Warm Paper (`#F7F5F0`), Paper Strong (`#EFEBE2`), Hairline Border (`#E5E0D5`)
- **Ink:** Primary Ink (`#111317`), Soft Ink (`#1B1F27`), Muted (`#525866`), Subtle (`#6E7685`)
- **Accents:** Coral (`#F15A29`), Cobalt (`#2563EB`), Emerald (`#10B981`), Amber (`#D97706`), Indigo (`#4F46E5`), Rose (`#E11D48`)
- **Typography:** `Plus Jakarta Sans` (display headings), `Inter` (UI & prose), `JetBrains Mono` (`tabular-nums` telemetry & code)
- **Geometry:** Sharp `0px` architectural frames across outer cards and workspace panels, paired with a sculpted pill composer inside the APEX Workspace.

### Interactive Canvas Plates
CodeLens includes custom HTML5 Canvas plates under `frontend/src/components/plates/` that render immediate CSS gradient fallbacks, pause when off-screen or tab-hidden, cap DPR at `2`, and stay static under `prefers-reduced-motion: reduce`:
- **`PrismaticLensPlate`:** APEX Workspace optical Fresnel aperture rings, orbiting spectral focal dots, vernier ticks, and corner prism caustics that cross-fade back during active reading.
- **`DitherMistPlate`:** Bayer 4×4 ordered dithering with organic pigment-sprinkle flecks.
- **`OpticalRayPlate`:** Focal radiating optical rays with damped spring cursor deflection.
- Additional domain plates include `TopoContourPlate`, `CausticSilkPlate`, `FlowFieldStreamPlate`, `GlyphFieldPlate`, `GrowthRingsPlate`, `MagneticMatrixPlate`, `MoireInterferencePlate`, and `PulseWaveformPlate`.

---

## Contributing, Changelog & License

### Open-Source Workflow
CodeLens is an open-source project and welcomes contributions from developers everywhere.
- Read [`CONTRIBUTING.md`](./CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md), and [`WORKFLOW.md`](./WORKFLOW.md) before opening a pull request.
- Use **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`) so Release Please can version releases and update [`CHANGELOG.md`](./CHANGELOG.md) automatically.
- Ensure ESLint, unit tests, and build checks pass locally before pushing.

### License
Released under the **MIT License**. See [`LICENSE`](./LICENSE) for full details.
