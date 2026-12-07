import { json, PRICE_MAP } from '../_lib/utils.js';
export async function onRequestGet({ env }) {
  return json({ keyId: env.RAZORPAY_KEY_ID || '', paymentsReady: !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET), prices: PRICE_MAP });
}
