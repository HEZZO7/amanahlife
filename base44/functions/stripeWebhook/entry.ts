import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14';

// Review-only branch. Do not deploy until legacy entitlements, event ordering,
// idempotency and backend entity permissions have been validated in isolation.
Deno.serve(async (req) => {
  const secretKey = Deno.env.get('STRIPE_SECRET_KEY');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!secretKey || !webhookSecret) {
    // Fail closed: NEVER parse unverified webhook JSON.
    return Response.json({ error: 'Webhook not configured' }, { status: 503 });
  }
  const stripe = new Stripe(secretKey);
  let event;
  try {
    const signature = req.headers.get('stripe-signature');
    if (!signature) return Response.json({ error: 'Missing signature' }, { status: 400 });
    event = await stripe.webhooks.constructEventAsync(await req.text(), signature, webhookSecret);
  } catch (_) {
    return Response.json({ error: 'Invalid Stripe signature' }, { status: 400 });
  }

  try {
    // Only a verified, paid invoice can activate/renew a Stripe subscription.
    // checkout.session.completed is deliberately NOT an entitlement event.
    if (event.type !== 'invoice.paid') {
      return Response.json({ received: true, processed: false });
    }
    const invoiceEvent = event.data.object;
    if (invoiceEvent.paid !== true || invoiceEvent.status !== 'paid' ||
        !invoiceEvent.subscription || !invoiceEvent.customer) {
      return Response.json({ received: true, processed: false });
    }

    // Re-fetch canonical Stripe objects, not client-supplied metadata.
    const invoice = await stripe.invoices.retrieve(invoiceEvent.id, {
      expand: ['lines.data.price'],
    });
    if (invoice.paid !== true || invoice.status !== 'paid' ||
        invoice.subscription !== invoiceEvent.subscription ||
        invoice.customer !== invoiceEvent.customer ||
        (invoice.amount_paid ?? 0) <= 0) {
      return Response.json({ error: 'Invoice verification failed' }, { status: 409 });
    }
    const subscription = await stripe.subscriptions.retrieve(String(invoice.subscription));
    if (subscription.customer !== invoice.customer ||
        !['active', 'trialing', 'past_due'].includes(subscription.status)) {
      return Response.json({ error: 'Subscription mismatch' }, { status: 409 });
    }
    // Do not grant paid access on trialing/past_due; require active state.
    if (subscription.status !== 'active') {
      return Response.json({ received: true, processed: false });
    }
    const priceId = subscription.items.data[0]?.price?.id;
    const priceMap = {
      [Deno.env.get('STRIPE_PRICE_PREMIUM_MONTHLY') || '__unset_p_m']: {tier: 'premium', billing: 'monthly'},
      [Deno.env.get('STRIPE_PRICE_PREMIUM_YEARLY') || '__unset_p_y']: {tier: 'premium', billing: 'yearly'},
      [Deno.env.get('STRIPE_PRICE_FAMILY_MONTHLY') || '__unset_f_m']: {tier: 'family', billing: 'monthly'},
      [Deno.env.get('STRIPE_PRICE_FAMILY_YEARLY') || '__unset_f_y']: {tier: 'family', billing: 'yearly'},
    };
    const expected = priceMap[priceId];
    if (!expected || subscription.items.data.length !== 1 ||
        invoice.lines.data.some(line => line.price?.id && line.price.id !== priceId) ||
        invoice.currency?.toLowerCase() !== 'usd') {
      return Response.json({ error: 'Price catalog mismatch' }, { status: 409 });
    }

    const email = subscription.metadata?.user_email;
    if (!email || !invoice.customer_email ||
        email.toLowerCase() !== invoice.customer_email.toLowerCase()) {
      return Response.json({ error: 'Account binding not verified' }, { status: 409 });
    }

    // SECURITY HOLD: a Base44 entity create/update is not an atomic, idempotent
    // entitlement writer. Do not grant paid access until a verified
    // transactional writer and legacy reconciliation are installed.
    // Return retryable failure rather than acknowledging and losing a paid event.
    return Response.json(
      { error: 'Trusted atomic entitlement writer unavailable; retry later' },
      { status: 503, headers: { 'Retry-After': '3600' } },
    );
  } catch (_) {
    return Response.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
});
