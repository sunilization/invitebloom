import { json, isAdmin } from '../../_lib/utils.js';
export async function onRequestPost({ request, env }) {
  if (!(await isAdmin(request,env))) return json({error:'Admin login required'},401);
  return json({success:true},200,{'set-cookie':'ib_admin=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
}
