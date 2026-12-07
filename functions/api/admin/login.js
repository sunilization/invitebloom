import { json, readJson, adminCookie } from '../../_lib/utils.js';
export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({error:'Set ADMIN_PASSWORD in Cloudflare Variables and secrets'},503);
  const body = await readJson(request);
  if (String(body.password || '') !== env.ADMIN_PASSWORD) return json({error:'Incorrect password'},401);
  return json({success:true},200,{'set-cookie':await adminCookie(env)});
}
