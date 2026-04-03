# API Reference

All API routes are Next.js App Router handlers under `apps/web/app/api/`.
All routes require Supabase JWT authentication unless noted.

## Authentication

Include the Supabase session token as a cookie (handled automatically by `@supabase/ssr`)
or as a Bearer token in the Authorization header.

---

## POST /api/generate

Trigger a new image generation.

**Request body:**
```json
{
  "prompt": "a woman in a forest",
  "style": "photorealistic",
  "options": {
    "quality": "standard",
    "aspectRatio": "1:1",
    "steps": 30,
    "cfgScale": 7
  }
}
```

**Style options:** `photorealistic` | `anime` | `cinematic` | `digital-art` | `oil-painting`

**Quality options:**
| Value | Credits | Description |
|-------|---------|-------------|
| `standard` | 1 | 30 steps, fast |
| `hd` | 2 | 50 steps, higher quality |
| `custom_character` | 5 | 50 steps, uses character data |

**Aspect ratio options:** `1:1` | `16:9` | `9:16` | `4:3`

**Response (202):**
```json
{
  "jobId": "bullmq-job-id",
  "generationId": "uuid",
  "enhancedPrompt": "a beautiful, elegant woman in an enchanted forest...",
  "creditCost": 1,
  "remainingCredits": 9
}
```

**Error responses:**
- `401` - Not authenticated
- `402` - Insufficient credits (`{ "error": "Insufficient credits", "required": 1, "available": 0 }`)
- `400` - Invalid request body
- `500` - Internal error

---

## GET /api/generate?jobId=xxx

Poll job status.

**Response:**
```json
{
  "status": "completed",
  "imageUrl": "https://images.ai-platform.com/generations/user-id/gen-id.png",
  "enhancedPrompt": "...",
  "generationId": "uuid"
}
```

**Status values:** `queued` | `processing` | `completed` | `failed`

---

## GET /api/generate (no params)

Get user's generation history (last 50).

**Response:**
```json
{
  "generations": [
    {
      "id": "uuid",
      "prompt": "a woman in a forest",
      "enhanced_prompt": "...",
      "style": "photorealistic",
      "status": "completed",
      "image_url": "https://...",
      "options": { "quality": "standard", "aspectRatio": "1:1" },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## GET /api/credits

Get current user's credit balance and plan.

**Response:**
```json
{
  "balance": 47,
  "plan": "starter",
  "renewsAt": "2024-02-01T00:00:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

---

## POST /api/credits

Create a Stripe Checkout session to upgrade.

**Request body:**
```json
{
  "action": "checkout",
  "priceId": "price_xxx"
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/pay/...",
  "sessionId": "cs_xxx"
}
```

---

## POST /api/webhook

Stripe webhook endpoint (no auth required — uses signature verification).

**Events handled:**
- `checkout.session.completed` — Grant subscription credits
- `customer.subscription.updated` — Update plan
- `customer.subscription.deleted` — Cancel subscription
- `invoice.payment_succeeded` — Monthly credit renewal
- `invoice.payment_failed` — Log failure

**Important:** Set your Stripe webhook endpoint to `https://your-domain.com/api/webhook`
and configure `STRIPE_WEBHOOK_SECRET` with the signing secret.

---

## Error Format

All errors return:
```json
{
  "error": "Human-readable error message"
}
```

With appropriate HTTP status codes:
- `400` - Bad request
- `401` - Unauthorized
- `402` - Payment required (insufficient credits)
- `404` - Not found
- `500` - Internal server error
