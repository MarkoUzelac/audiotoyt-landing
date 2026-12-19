const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return { statusCode: 500, body: 'Stripe not configured' };
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'AudioToyt Pilot – Professional YouTube Video',
              description: 'Branded Full HD MP4 · Human QA · 24–48h delivery'
            },
            unit_amount: 9900
          },
          quantity: 1
        }
      ],
      success_url: `${process.env.URL || 'https://audiotoyt.netlify.app'}/?success=1`,
      cancel_url: `${process.env.URL || 'https://audiotoyt.netlify.app'}/?canceled=1`,
      allow_promotion_codes: false,
      billing_address_collection: 'auto',
      metadata: {
        product: 'audiotoyt-pilot'
      }
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: session.url, id: session.id })
    };
  } catch (err) {
    console.error('Checkout session error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
