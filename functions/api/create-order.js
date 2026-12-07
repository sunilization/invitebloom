import { json, readJson, safeData, PRICE_MAP } from '../_lib/utils.js';
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({error:'D1 database binding DB is missing'},500);
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return json({error:'Payments are not configured yet. Add Razorpay TEST keys in Cloudflare Variables and secrets.'},503);
  try {
    const data = safeData(await readJson(request));
    const amount = PRICE_MAP[data.package] * 100;
    const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
    const response = await fetch('https://api.razorpay.com/v1/orders', {method:'POST',headers:{Authorization:`Basic ${auth}`,'Content-Type':'application/json'},body:JSON.stringify({amount,currency:'INR',receipt:`ib_${Date.now()}`,notes:{brand:'InviteBloom',template:data.template}})});
    const order = await response.json();
    if (!response.ok) return json({error:order.error?.description || 'Razorpay could not create the order'},502);
    await env.DB.prepare('INSERT INTO orders (id,status,amount,currency,template,data,created_at) VALUES (?,?,?,?,?,?,?)').bind(order.id,'created',amount,'INR',data.template,JSON.stringify(data),new Date().toISOString()).run();
    return json({orderId:order.id,amount:order.amount,currency:order.currency,keyId:env.RAZORPAY_KEY_ID});
  } catch (e) { return json({error:'Could not create payment order'},500); }
}
