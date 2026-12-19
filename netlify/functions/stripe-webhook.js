const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const sig = event.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('Missing STRIPE_WEBHOOK_SECRET');
    return { statusCode: 500, body: 'Server misconfigured' };
  }

  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(event.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return { statusCode: 400, body: `Webhook Error: ${err.message}` };
  }

  if (stripeEvent.type === 'checkout.session.completed') {
    const session = stripeEvent.data.object;
    const email = session.customer_details?.email || session.customer_email || 'unknown';
    const amount = session.amount_total ? session.amount_total / 100 : 99;
    const orderId = session.id;

    console.log('STRIPE PAYMENT CONFIRMED', { email, amount, orderId, paymentStatus: session.payment_status });

    return {
      statusCode: 200,
      body: JSON.stringify({ received: true, orderId, email })
    };
  }

  return { statusCode: 200, body: JSON.stringify({ received: true }) };
};
