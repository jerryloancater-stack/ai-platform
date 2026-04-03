# Monetization Strategy

## Overview

This platform uses a **credit-based system** layered on top of subscriptions. Credits create:
- **Urgency** (running low triggers upgrade)
- **Perceived value** (users understand exactly what they're spending)
- **Upsell opportunities** (HD, custom characters cost more)
- **Retention** (monthly credit renewal incentivizes continued use)

---

## Credit Structure

### Credit Costs

| Action | Credits | Rationale |
|--------|---------|-----------|
| Standard generation | 1 | Low barrier, high volume |
| HD generation | 2 | Quality premium, 2x GPU cost |
| Custom character | 5 | Personalization premium |

### Acquisition Credits
- **Signup**: +10 credits (free, no card required)
- **Referral**: +5 credits per referred user who generates
- **Social share**: +2 credits per validated share

---

## Subscription Plans

| Plan | Price | Credits/mo | Target User |
|------|-------|-----------|-------------|
| Free | $0 | 10 (one-time) | Casual try-er |
| Starter | $9.99 | 100 | Regular creator |
| Pro | $29.99 | 500 | Power user |
| Unlimited | $99.99 | ∞ | Professional |

### Plan Perks (beyond credits)

| Feature | Free | Starter | Pro | Unlimited |
|---------|------|---------|-----|-----------|
| Watermark | ✓ | ✗ | ✗ | ✗ |
| Standard quality | ✓ | ✓ | ✓ | ✓ |
| HD quality | ✗ | ✓ | ✓ | ✓ |
| Custom character | ✗ | ✗ | ✓ | ✓ |
| Queue priority | Standard | Standard | High | Highest |
| History retention | 30 days | 90 days | 1 year | Forever |

---

## Upsell Triggers

### In-app triggers (code-driven)

1. **Credit threshold**: Show upgrade prompt when balance < 3
2. **Quality gate**: Show upgrade CTA when user selects HD (if not subscribed)
3. **Character gate**: Prompt upgrade when user creates character profile
4. **Watermark frustration**: Show "remove watermark" CTA on hover

### Email triggers (planned)

1. **Credit exhaustion**: "You've used all your credits" → upgrade CTA
2. **Re-engagement**: "7 days since your last creation" → here's 2 free credits
3. **Upgrade nudge**: "You've generated 20 images — upgrade for more"
4. **Character memory**: "Your character [Name] is ready — upgrade to unlock"

---

## Revenue Model

### Unit Economics (Starter Plan)
- Price: $9.99/mo
- COGS (100 standard gens via Stability AI): ~$0.10/image × 100 = $10
- R2 storage: ~$0.02/mo
- Infra (amortized): ~$0.50/user/mo
- **Gross margin: ~85%** at Pro+ tier (users rarely exhaust credits)

### Key Insight: Credit Breakage
Most subscription users do NOT exhaust their monthly credits.
- Average Starter user: ~40 generations/mo (40% utilization)
- Average Pro user: ~150 generations/mo (30% utilization)
- This creates strong gross margins even with unlimited plans

### Pricing Psychology
- Unlimited plan anchors perception — makes Pro look reasonable
- Credit-based language ("100 credits") feels more tangible than "100 images"
- "Top up" credits as one-time purchases (future feature): $4.99 for 50 credits

---

## Stripe Integration

### Webhook Events
```
checkout.session.completed → Create subscription + grant credits
invoice.payment_succeeded  → Renew monthly credits
customer.subscription.deleted → Cancel subscription
invoice.payment_failed     → Email user, retry Stripe
```

### Credit Lifecycle
1. User upgrades → `checkout.session.completed` fires
2. Webhook grants credits immediately
3. Monthly invoice paid → credits reset to plan amount
4. Credits deducted atomically on each generation (row-level lock)

### Dispute Prevention
- Credits can't be earned via chargebacks (atomic deduction)
- Generation records stored indefinitely for audit
- Watermark on free tier prevents abuse

---

## Growth Levers

1. **Viral sharing**: Watermark as growth channel on free tier
2. **Referral program**: Credit rewards for both referrer and referred
3. **Character memory**: Creates switching costs (emotional attachment)
4. **Gallery publishing**: Social gallery → organic SEO + viral loops
5. **API access** (Pro+): Let developers build on top of the platform
6. **Affiliate program**: 30% rev share for influencers + creators
