'use strict';
const {database,send}=require('./_payments');
function config(){
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY;
 if(!url||!key)throw Error('Authentication not configured');
 const u=new URL(url);
 if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co'))throw Error('Invalid authentication host');
 return {url:u.origin,key};
}
function bearer(req){const a=String(req.headers.authorization||'');const m=/^Bearer ([A-Za-z0-9._-]+)$/.exec(a);return m?.[1]||null}
async function currentUser(req){
 const token=bearer(req);if(!token)return null;
 const {url,key}=config();
 const r=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)});
 if(!r.ok)return null;
 const u=await r.json();
 return u?.id&&u?.email_confirmed_at?{id:u.id,email:u.email}:null;
}
async function requireUser(req,res){const u=await currentUser(req);if(!u){send(res,401,{error:'Sign in with a verified account to continue.'});return null}return u}
async function roleFor(userId){
 const d=await database().query('SELECT role FROM site_roles WHERE user_id=$1 LIMIT 1',[userId]);
 return d.rows[0]?.role==='admin'?'admin':'user';
}
async function requireAdmin(req,res){
 const u=await requireUser(req,res);
 if(!u)return null;
 if(await roleFor(u.id)!=='admin'){send(res,403,{error:'Administrator access required.'});return null}
 return u;
}
module.exports={config,currentUser,requireUser,requireAdmin,roleFor};
