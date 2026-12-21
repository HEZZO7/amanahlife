import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14';

// Server-only catalog: never trust a client amount, price ID or return URL.
// No checkout can start if the four configured Stripe prices are unverified.
const PLAN_CATALOG = {
  premium_monthly: {env: 'STRIPE_PRICE_PREMIUM_MONTHLY', cents: 499, interval: 'month'},
  premium_yearly: {env: 'STRIPE_PRICE_PREMIUM_YEARLY', cents: 3999, interval: 'year'},
  family_monthly: {env: 'STRIPE_PRICE_FAMILY_MONTHLY', cents: 899, interval: 'month'},
  family_yearly: {env: 'STRIPE_PRICE_FAMILY_YEARLY', cents: 6999, interval: 'year'},
} as const;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({error:'Method not allowed'}, {status:405});
  const key = Deno.env.get('STRIPE_SECRET_KEY');
  if (!key) return Response.json({error:'Stripe not configured'}, {status:503});
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.email) return Response.json({error:'Unauthorized'}, {status:401});
    const {plan, billing} = await req.json();
    const catalog = PLAN_CATALOG[`${plan}_${billing}` as keyof typeof PLAN_CATALOG];
    if (!catalog) return Response.json({error:'Invalid plan'}, {status:400});
    const priceId = Deno.env.get(catalog.env);
    if (!priceId?.startsWith('price_')) return Response.json({error:'Stripe catalog not configured'}, {status:503});
    const stripe = new Stripe(key);
    const price = await stripe.prices.retrieve(priceId);
    if (!price.active || price.currency !== 'usd' || price.unit_amount !== catalog.cents ||
        price.type !== 'recurring' || price.recurring?.interval !== catalog.interval ||
        price.recurring?.interval_count !== 1 || price.livemode !== key.startsWith('sk_live_')) {
      return Response.json({error:'Stripe price mismatch; checkout disabled'}, {status:503});
    }
    const appOrigin = Deno.env.get('AMANAH_APP_ORIGIN');
    if (!appOrigin || !/^https:\/\//.test(appOrigin)) {
      return Response.json({error:'Checkout return origin not configured'}, {status:503});
    }
    const origin = new URL(appOrigin).origin;
    const session = await stripe.checkout.sessions.create({
      mode:'subscription', payment_method_types:['card'],
      customer_email:user.email,
      line_items:[{price:priceId, quantity:1}],
      success_url: `${origin}/settings?tab=subscription&success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/settings?tab=subscription&cancelled=true`,
      client_reference_id: String(user.id),
      metadata:{user_id:String(user.id), user_email:user.email, plan, billing},
      subscription_data:{metadata:{user_id:String(user.id), user_email:user.email}},
    });
    return Response.json({url:session.url,session_id:session.id});
  } catch (_) {
    return Response.json({error:'Unable to create checkout'}, {status:500});
  }
});
