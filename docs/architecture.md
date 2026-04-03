# Architecture Deep Dive

## Overview

This platform is built as a vertically integrated content engine. Every layer is designed to create compounding value:

1. **Traffic** drives users into the funnel
2. **Generation** creates immediate value and dopamine
3. **Personalization** increases retention by learning preferences
4. **Monetization** captures value through credits and subscriptions
5. **Retention** closes the loop through email, social sharing, and character memory

## System Components

### Frontend (apps/web)

Next.js 14 with App Router. Key design decisions:

- **Server components** for SEO-critical pages (landing, blog)
- **Client components** for interactive UI (generator, dashboard)
- **API Routes** as the BFF (Backend for Frontend) layer
- **Supabase SSR** for secure JWT handling

### Prompt Engine (packages/prompt-engine)

The core intellectual property. Transforms simple inputs into optimized prompts.

**Enhancement pipeline:**
1. Subject detection (person, landscape, animal, etc.)
2. Style template application
3. Quality modifier injection
4. Lighting and composition selection
5. Technical term addition
6. User preference injection (personalized)

**Example transformation:**
```
Input:  "a woman in a forest"
Output: "a beautiful, elegant woman in an enchanted, lush, mystical forest, 
         dappled golden light, bokeh background, hyperrealistic, 8k uhd, 
         award-winning photography, shot on Canon EOS R5"
```

### Personalization Engine (packages/personalization)

Builds a profile of each user's aesthetic preferences over time.

**Data collected:**
- Style usage history (which presets they prefer)
- Prompt semantic embeddings (what themes they gravitate toward)
- Character data (persistent character descriptions for LoRA-style consistency)
- Lighting and composition preferences

**Embedding approach:**
- Currently: Simplified TF-IDF-style word frequency vectors
- Production upgrade: OpenAI `text-embedding-3-small` (1536 dims)
- Future: pgvector for semantic nearest-neighbor search

### AI Generation Layer (apps/worker)

**Flow:**
```
API Route → BullMQ Queue → Worker Consumer → Stability AI API → Sharp Processing → R2 Upload → DB Update
```

**BullMQ configuration:**
- Concurrency: 5 workers per instance
- Retry: 3 attempts with exponential backoff (5s, 10s, 20s)
- Rate limiting: 10 jobs/second max
- Job timeout: 60 seconds

**Stability AI settings by quality:**
| Quality | Steps | Engine |
|---------|-------|--------|
| Standard | 30 | SDXL 1.0 |
| HD | 50 | SDXL 1.0 |
| Custom Character | 50 | SDXL 1.0 + LoRA |

### Database Schema

```
auth.users (Supabase managed)
    └── public.users (extended profile)
          ├── credits (1:1)
          ├── subscriptions (1:1)
          ├── user_preferences (1:1, includes embedding)
          └── generations (1:many)
```

### Infrastructure

| Service | Provider | Purpose |
|---------|----------|---------|
| Auth | Supabase | JWT, OAuth, session management |
| Database | Supabase (Postgres) | All structured data |
| Queue | Redis + BullMQ | Async job processing |
| Storage | Cloudflare R2 | Image files (S3-compatible) |
| Payments | Stripe | Subscriptions + webhooks |
| AI | Stability AI | Image generation |

## Scaling Strategy

### Horizontal scaling
- Workers are stateless — run N instances pointing at same Redis
- Next.js app is stateless — deploy to Vercel or multiple containers
- Redis can be clustered or upgraded to Redis Cloud

### Database scaling
- Supabase handles connection pooling (via PgBouncer)
- Add read replicas for dashboard queries
- Partition `generations` table by month at scale

### Cost optimization
- Cache popular enhanced prompts in Redis (TTL 1h)
- Batch watermark operations
- Use R2 instead of S3 (no egress fees)
- BullMQ rate limiting prevents Stability AI overruns

## Security

- **RLS (Row Level Security)** on all Postgres tables
- **Service role key** only used server-side (never in client bundles)
- **Stripe webhook signature** verification on every event
- **JWT validation** on every API route
- **Credit deduction** uses DB-level atomic transactions (FOR UPDATE lock)

## Future Enhancements

1. **LoRA fine-tuning**: Train custom models per user character
2. **pgvector**: Switch to native vector search in Postgres
3. **OpenAI embeddings**: Higher quality semantic understanding
4. **Image-to-image**: Reference image uploads for style transfer
5. **Video generation**: Extend to short video clips (Stable Video Diffusion)
6. **Referral system**: Viral credit rewards for sharing
