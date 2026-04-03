import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const PLAN_CREDITS: Record<string, number> = {
  starter: 100,
  pro: 500,
  unlimited: -1, // unlimited
};

const PRICE_TO_PLAN: Record<string, string> = {
  [process.env.STRIPE_PRICE_STARTER || '']: 'starter',
  [process.env.STRIPE_PRICE_PRO || '']: 'pro',
  [process.env.STRIPE_PRICE_UNLIMITED || '']: 'unlimited',
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  console.log('[Webhook] Event type:', event.type);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionCancelled(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaid(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.warn('[Webhook] Payment failed for customer:', invoice.customer);
        break;
      }

      default:
        console.log('[Webhook] Unhandled event type:', event.type);
    }
  } catch (err) {
    console.error('[Webhook] Handler error:', err);
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.supabase_user_id;
  if (!userId) return;

  if (session.mode === 'subscription' && session.subscription) {
    const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
    const priceId = subscription.items.data[0]?.price.id;
    const plan = PRICE_TO_PLAN[priceId] || 'starter';

    // Upsert subscription record
    await supabase.from('subscriptions').upsert({
      user_id: userId,
      plan,
      status: 'active',
      stripe_subscription_id: subscription.id,
    });

    // Grant initial credits for the plan
    const credits = PLAN_CREDITS[plan];
    if (credits > 0) {
      await supabase.rpc('add_credits', { p_user_id: userId, p_amount: credits });
    } else if (credits === -1) {
      // Unlimited plan — set a very high balance
      await supabase
        .from('credits')
        .upsert({ user_id: userId, balance: 999999, updated_at: new Date().toISOString() });
    }

    console.log(`[Webhook] User ${userId} subscribed to ${plan}, granted ${credits} credits`);
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customer = await stripe.customers.retrieve(subscription.customer as string);
  if (customer.deleted) return;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customer.id)
    .single();

  if (!user) return;

  const priceId = subscription.items.data[0]?.price.id;
  const plan = PRICE_TO_PLAN[priceId] || 'starter';

  await supabase
    .from('subscriptions')
    .update({ plan, status: subscription.status, stripe_subscription_id: subscription.id })
    .eq('user_id', user.id);
}

async function handleSubscriptionCancelled(subscription: Stripe.Subscription) {
  await supabase
    .from('subscriptions')
    .update({ status: 'cancelled' })
    .eq('stripe_subscription_id', subscription.id);
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return;

  const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
  const customer = await stripe.customers.retrieve(subscription.customer as string);
  if (customer.deleted) return;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customer.id)
    .single();

  if (!user) return;

  const priceId = subscription.items.data[0]?.price.id;
  const plan = PRICE_TO_PLAN[priceId] || 'starter';
  const credits = PLAN_CREDITS[plan];

  // Monthly renewal — reset credits
  if (credits > 0) {
    await supabase
      .from('credits')
      .update({ balance: credits, updated_at: new Date().toISOString() })
      .eq('user_id', user.id);

    console.log(`[Webhook] Renewed ${credits} credits for user ${user.id} (${plan} plan)`);
  }
}
