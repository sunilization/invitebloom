import { renderInvitation } from '../../_lib/utils.js';
export async function onRequestGet({ params, env }) {
  const row = await env.DB.prepare("SELECT data FROM orders WHERE slug=? AND status='paid'").bind(params.slug).first();
  if (!row) return new Response('Invitation not found or payment not verified.',{status:404});
  return new Response(renderInvitation(JSON.parse(row.data)),{headers:{'content-type':'text/html; charset=utf-8','content-disposition':`attachment; filename="${params.slug}.html"`}});
}
