/* Razorpay. Everything here stays off until both keys are in the project settings. */
const { createHmac, timingSafeEqual } = require('crypto');
const id = () => process.env.RAZORPAY_KEY_ID || '', secret = () => process.env.RAZORPAY_KEY_SECRET || '';
const match = (text, key, sig) => { const a = Buffer.from(createHmac('sha256', key).update(text).digest('hex')), b = Buffer.from(String(sig)); return a.length === b.length && timingSafeEqual(a, b); };
module.exports = {
  on: () => !!(id() && secret()), id,
  async start(order) {
    const r = await fetch((process.env.RAZORPAY_API || 'https://api.razorpay.com') + '/v1/orders', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Basic ' + Buffer.from(id() + ':' + secret()).toString('base64') }, body: JSON.stringify({ amount: order.total * 100, currency: 'INR', receipt: order.id }), signal: AbortSignal.timeout(9000) });
    if (!r.ok) throw new Error('Razorpay refused the order: ' + r.status); return (await r.json()).id;
  },
  paid: (orderId, payId, sig) => match(orderId + '|' + payId, secret(), sig),
  hook: (raw, sig) => !!process.env.RAZORPAY_WEBHOOK_SECRET && match(raw, process.env.RAZORPAY_WEBHOOK_SECRET, sig)
};
