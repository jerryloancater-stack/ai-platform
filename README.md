# AI Content Platform

> A vertically integrated AI content platform combining acquisition, personalization, and monetization.
> This is not an image tool — it's a **personalized content engine with emotional stickiness**.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     TRAFFIC / ACQUISITION LAYER                      │
│          Paid Ads  ·  SEO  ·  Viral Sharing  ·  Referrals           │
│                                                                       │
│    Ad → Landing Page → Generate → Email Capture → Paywall            │
└────────────────────────────┬────────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                        FRONTEND LAYER                                 │
│              Next.js 14 · TypeScript · Tailwind CSS                  │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐   │
│  │  PromptInput │  │StyleSelector │  │   GenerationControls     │   │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘   │
│  ┌──────────────────────────┐  ┌──────────────────────────────────┐  │
│  │      ImageGallery        │  │         CreditBadge              │  │
│  └──────────────────────────┘  └──────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
┌────────▼───────┐  ┌────────▼───────┐  ┌────────▼──────────────────┐
│  PROMPT ENGINE │  │PERSONALIZATION │  │  BACKEND INFRASTRUCTURE    │
│                │  │    ENGINE      │  │                            │
│ Input → Enrich │  │  Preferences   │  │  Supabase Auth + Postgres  │
│ Style Templates│  │  Embeddings    │  │  Redis Queue (BullMQ)      │
│ Context Inject │  │  LoRA Memory   │  │  Cloudflare R2 (Storage)   │
│ Quality Boost  │  │  History       │  │  Stripe (Payments)         │
└────────┬───────┘  └────────┬───────┘  └────────┬──────────────────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                      AI GENERATION LAYER                              │
│                  Stability AI · GPU Workers                           │
│                                                                       │
│   Enhanced Prompt → Redis Queue → GPU Worker → Image → Watermark     │
│                                                                       │
│   Worker: BullMQ consumer with retry logic + status callbacks         │
└────────────────────────────┬────────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────────┐
│                     MONETIZATION ENGINE                               │
│                                                                       │
│  Credits:  Standard(1cr) · HD(2cr) · Custom Character(5cr)           │
│  Plans:    Starter(100cr/mo) · Pro(500cr/mo) · Unlimited             │
│  Upsells:  Speed boost · Quality tier · Character unlocks            │
└─────────────────────────────────────────────────────────────────────┘

End-to-End Flow:
Traffic → Generate → Enhance Prompt → Generate Image → Watermark → Paywall → Credits → Retention
```

---

## Project Structure

```
ai-platform/
├── apps/
│   ├── web/          # Next.js 14 frontend + API routes
│   └── worker/       # GPU worker (BullMQ consumer)
├── packages/
│   ├── prompt-engine/    # Prompt enhancement logic
│   ├── personalization/  # User preference engine
│   └── db/               # Shared DB client + schema
├── infrastructure/
│   ├── supabase/         # DB migrations
│   └── redis/            # Redis config
└── docs/                 # Architecture + API docs
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- [Supabase account](https://supabase.com)
- [Stability AI API key](https://platform.stability.ai)
- [Stripe account](https://stripe.com)

### 1. Clone and Install

```bash
git clone https://github.com/jerryloancater-stack/ai-platform.git
cd ai-platform
cp .env.example .env
# Fill in your credentials in .env
npm install -g pnpm
pnpm install
```

### 2. Start Local Infrastructure

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5432
- Redis on port 6379
- Worker service (connects to Redis queue)

### 3. Run Database Migrations

```bash
# Apply schema to your Supabase project
psql $DATABASE_URL < infrastructure/supabase/migrations/001_initial.sql
# Or run directly from packages/db
cd packages/db && psql $DATABASE_URL < schema.sql
```

### 4. Start the Web App

```bash
cd apps/web
pnpm dev
```

App runs at http://localhost:3000

### 5. Start the Worker (separate terminal)

```bash
cd apps/worker
pnpm dev
```

---

## Environment Variables

See `.env.example` for all required variables with documentation.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| API | Next.js API Routes |
| Auth | Supabase Auth (JWT) |
| Database | Supabase (Postgres) |
| Queue | BullMQ + Redis |
| Storage | Cloudflare R2 (S3-compatible) |
| Payments | Stripe |
| AI | Stability AI API |
| Worker | Node.js + BullMQ |

---

## Key Features

- 🎨 **Prompt Enhancement** — Simple inputs → cinematic, high-quality prompts
- 👤 **Personalization** — Remembers preferences, character styles, history
- 💳 **Credit System** — Flexible credit-based monetization with subscriptions
- 🔒 **Auth + Paywalls** — Supabase JWT auth, gated generation
- 🖼️ **Watermarking** — Automatic watermark on free-tier outputs
- ⚡ **Async Queue** — Redis/BullMQ for scalable GPU job distribution

---

## Monetization Model

| Action | Credits |
|--------|---------|
| New user signup | +10 free |
| Standard generation | -1 |
| HD generation | -2 |
| Custom character | -5 |

| Plan | Credits/mo | Price |
|------|-----------|-------|
| Free | 10 (one-time) | $0 |
| Starter | 100 | $9.99 |
| Pro | 500 | $29.99 |
| Unlimited | ∞ | $99.99 |

---

## Contributing

1. Fork the repo
2. Create a feature branch
3. Submit a PR

---

## License

MIT
