import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

function createSupabaseClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
}

// GET /api/credits — Get current user's credit balance and plan
export async function GET(req: NextRequest) {
  try {
    const supabase = createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: creditRow, error: creditError } = await supabase
      .from('credits')
      .select('balance, updated_at')
      .eq('user_id', user.id)
      .single();

    if (creditError) {
      // Create initial credits for new users
      const { data: newCredits } = await supabase
        .from('credits')
        .insert({ user_id: user.id, balance: 10 })
        .select('balance, updated_at')
        .single();

      return NextResponse.json({
        balance: newCredits?.balance ?? 10,
        plan: 'free',
        renewsAt: null,
      });
    }

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('plan, status, stripe_subscription_id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    let renewsAt: string | null = null;
    if (subscription?.stripe_subscription_id) {
      try {
        const stripeSub = await stripe.subscriptions.retrieve(subscription.stripe_subscription_id);
        renewsAt = new Date(stripeSub.current_period_end * 1000).toISOString();
      } catch {}
    }

    return NextResponse.json({
      balance: creditRow.balance,
      plan: subscription?.plan ?? 'free',
      renewsAt,
      updatedAt: creditRow.updated_at,
    });
  } catch (err) {
    console.error('[API /credits GET]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/credits — Add credits (admin) or create Stripe checkout session
export async function POST(req: NextRequest) {
  try {
    const supabase = createSupabaseClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, priceId } = body;

    if (action === 'checkout') {
      if (!priceId) {
        return NextResponse.json({ error: 'priceId is required' }, { status: 400 });
      }

      // Get or create Stripe customer
      const { data: userData } = await supabase
        .from('users')
        .select('stripe_customer_id')
        .eq('id', user.id)
        .single();

      let customerId = userData?.stripe_customer_id;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: { supabase_user_id: user.id },
        });
        customerId = customer.id;

        await supabase
          .from('users')
          .update({ stripe_customer_id: customerId })
          .eq('id', user.id);
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgrade=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgrade=cancelled`,
        metadata: { supabase_user_id: user.id },
      });

      return NextResponse.json({ url: session.url, sessionId: session.id });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('[API /credits POST]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
