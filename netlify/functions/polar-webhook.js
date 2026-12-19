const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const secret = process.env.POLAR_WEBHOOK_SECRET || '';
  const signature = event.headers['polar-signature'] || event.headers['x-polar-signature'] || '';

  if (secret && signature) {
    const expected = crypto
      .createHmac('sha256', secret)
      .update(event.body)
      .digest('hex');
    if (signature !== expected) {
      return { statusCode: 401, body: 'Invalid signature' };
    }
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const type = payload.type || payload.event || '';
  const data = payload.data || payload;

  if (type === 'order.paid' || (data.status === 'paid' || data.paid === true)) {
    const email = data.customer?.email || data.email || data.customer_email || 'unknown';
    const amount = data.amount || data.total || 99;
    const orderId = data.id || data.order_id || 'n/a';

    console.log('PAYMENT CONFIRMED', { email, amount, orderId, type });

    return {
      statusCode: 200,
      body: JSON.stringify({ received: true, orderId, email })
    };
  }

  return { statusCode: 200, body: JSON.stringify({ received: true, ignored: true }) };
};
