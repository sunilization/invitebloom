import { json, readJson, hmacHex } from '../_lib/utils.js';
export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const {razorpay_order_id,razorpay_payment_id,razorpay_signature} = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return json({error:'Missing payment verification fields'},400);
  if (!env.RAZORPAY_KEY_SECRET) return json({error:'Payment verification is not configured'},503);
  const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${razorpay_order_id}|${razorpay_payment_id}`);
  if (expected.length !== String(razorpay_signature).length || expected !== String(razorpay_signature)) return json({error:'Payment signature verification failed'},400);
  const row = await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(razorpay_order_id).first();
  if (!row) return json({error:'Order not found'},404);
  if (row.status === 'paid' && row.slug) return json({success:true,slug:row.slug,invitationUrl:`${new URL(request.url).origin}/i/${row.slug}`,downloadUrl:`/api/download/${row.slug}`});
  const data = JSON.parse(row.data);
  const slug = `${data.names.join('-').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,45) || 'invite'}-${crypto.randomUUID().slice(0,6)}`;
  await env.DB.prepare("UPDATE orders SET status='paid',payment_id=?,slug=? WHERE id=? AND status='created'").bind(razorpay_payment_id,slug,razorpay_order_id).run();
  return json({success:true,slug,invitationUrl:`${new URL(request.url).origin}/i/${slug}`,downloadUrl:`/api/download/${slug}`});
}
