import { json, isAdmin } from '../../_lib/utils.js';
export async function onRequestGet({ request, env }) {
  if (!(await isAdmin(request,env))) return json({error:'Admin login required'},401);
  const {results=[]} = await env.DB.prepare('SELECT id,slug,status,amount,currency,template,payment_id,created_at,data FROM orders ORDER BY created_at DESC LIMIT 300').all();
  return json(results.map(r=>({...r,data:JSON.parse(r.data)})));
}
