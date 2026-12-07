const PRICE_MAP = { basic: 299, premium: 499, luxury: 799 };
const encoder = new TextEncoder();
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });
}
export async function readJson(request) {
  try { return await request.json(); } catch { return {}; }
}
export function safeData(d = {}) {
  const names = Array.isArray(d.names) ? d.names : [];
  const photo = typeof d.photo === 'string' && d.photo.startsWith('data:image/') && d.photo.length < 7_000_000 ? d.photo : '';
  return {
    template: ['jasmine','golden','floral'].includes(d.template) ? d.template : 'jasmine',
    package: ['basic','premium','luxury'].includes(d.package) ? d.package : 'basic',
    names: [String(names[0] || 'Partner One').slice(0,70), String(names[1] || 'Partner Two').slice(0,70)],
    tagline: String(d.tagline || 'Together with our families').slice(0,160),
    message: String(d.message || 'Invite you to celebrate our wedding').slice(0,500),
    date: String(d.date || '').slice(0,100), time: String(d.time || '').slice(0,100),
    venue: String(d.venue || '').slice(0,160), address: String(d.address || '').slice(0,400),
    story: String(d.story || '').slice(0,700), closing: String(d.closing || 'With love, our families').slice(0,160), photo
  };
}
export function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function renderInvitation(d) {
  const theme = d.template === 'golden' ? 'golden' : d.template === 'floral' ? 'floral' : 'jasmine';
  const photo = d.photo ? `<img class="photo" src="${d.photo}" alt="Couple">` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.names[0])} &amp; ${esc(d.names[1])} — InviteBloom</title><style>
  *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f5f4ef;color:#59675e;font:16px/1.65 Arial,sans-serif}.scene{min-height:100vh;display:grid;place-items:center;padding:55px 20px;text-align:center;position:relative;overflow:hidden}.panel{width:min(760px,100%);padding:58px 28px;background:#fffdf8;border:1px solid #e7e4d9;box-shadow:0 16px 55px #24352b12;position:relative}.eyebrow{letter-spacing:4px;text-transform:uppercase;font-size:11px;color:#6e8b78}.names{font:clamp(42px,8vw,78px)/1.08 Georgia,serif;color:#526d5b;margin:26px 0}.amp{color:#c39b55;font-style:italic}.rule{width:76px;height:1px;background:#c39b55;margin:26px auto}.date{font:25px Georgia,serif;color:#526d5b;margin:20px}.photo{width:150px;height:150px;border-radius:50%;object-fit:cover;border:6px solid white;box-shadow:0 5px 20px #0002;margin-top:20px}.details{margin-top:30px}.scene:nth-child(even){background:#e9eee8}.golden .panel{background:#fffaf0}.golden .names{color:#916b3d}.floral .panel{background:#fff8fa}.floral .names{color:#9a6577}.fade{animation:rise 1.2s both}@keyframes rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}.scrollhint{font-size:11px;letter-spacing:2px;margin-top:35px;color:#87938a}
  </style></head><body class="${theme}"><section class="scene"><div class="panel fade"><div class="eyebrow">${esc(d.tagline)}</div>${photo}<div class="names">${esc(d.names[0])}<br><i class="amp">&amp;</i><br>${esc(d.names[1])}</div><div class="rule"></div><p>${esc(d.message)}</p><div class="scrollhint">SCROLL TO EXPLORE ↓</div></div></section><section class="scene"><div class="panel fade"><div class="eyebrow">Our story</div><h2 style="font:36px Georgia,serif;color:#526d5b">A day to remember</h2><p>${esc(d.story)}</p><div class="rule"></div><div class="date">${esc(d.date)}</div><div>${esc(d.time)}</div></div></section><section class="scene"><div class="panel fade"><div class="eyebrow">The celebration</div><h2 style="font:38px Georgia,serif;color:#526d5b">${esc(d.venue)}</h2><p>${esc(d.address).replace(/\n/g,'<br>')}</p><div class="rule"></div><p>${esc(d.closing)}</p></div></section></body></html>`;
}
export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export async function adminCookie(env) {
  const expiry = String(Date.now() + 8 * 60 * 60 * 1000);
  const sig = await hmacHex(env.ADMIN_PASSWORD, `invitebloom-admin:${expiry}`);
  return `ib_admin=${expiry}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`;
}
export async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const raw = request.headers.get('Cookie') || '';
  const match = raw.match(/(?:^|;\s*)ib_admin=([^;]+)/);
  if (!match) return false;
  const [expiry, sig] = match[1].split('.');
  if (!expiry || !sig || !/^\d+$/.test(expiry) || Number(expiry) < Date.now()) return false;
  const expected = await hmacHex(env.ADMIN_PASSWORD, `invitebloom-admin:${expiry}`);
  return sig.length === expected.length && crypto.subtle && timingSafeEqual(sig, expected);
}
function timingSafeEqual(a,b) { let diff=0; for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i); return diff===0; }
export { PRICE_MAP };
