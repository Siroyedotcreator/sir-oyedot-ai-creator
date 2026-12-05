const crypto=require('node:crypto');
const {PRODUCT,AMOUNT,database,send,safeError,sameOrigin,paystack}=require('../_payments');
const {requireUser}=require('../_auth');
module.exports=async function(req,res){
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 if(!sameOrigin(req))return send(res,403,{error:'Invalid request origin'});
 if(Date.now()<Date.parse('2026-12-01T00:00:00+01:00')||Date.now()>=Date.parse('2027-01-01T00:00:00+01:00'))return send(res,410,{error:'December 2026 discount ended. Contact Sir Oyedot for the current course fee.'});
 try{
  const user=await requireUser(req,res);if(!user)return;
  const name=String(req.body?.name||'').trim().slice(0,100);
  if(name.length<2)return send(res,400,{error:'Enter your full name'});
  const db=database();
  const attempts=await db.query("SELECT COUNT(*)::int AS n FROM payment_orders WHERE user_id=$1 AND created_at>NOW()-INTERVAL '15 minutes'",[user.id]);
  if(attempts.rows[0].n>=5)return send(res,429,{error:'Too many checkout attempts. Try again later.'});
  const owned=await db.query('SELECT 1 FROM training_entitlements WHERE user_id=$1 AND product_code=$2 LIMIT 1',[user.id,PRODUCT]);
  if(owned.rows.length)return send(res,409,{error:'You already own this training. Open My Training.'});
  const reference='OYA-'+crypto.randomUUID();
  await db.query('INSERT INTO payment_orders(reference,session_hash,user_id,email,buyer_name,product_code,amount_kobo,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[reference,crypto.createHash('sha256').update(user.id).digest('hex'),user.id,user.email,name,PRODUCT,AMOUNT,'pending']);
  const callback_url='https://sir-oyedot-ai-creator.vercel.app/payment-confirmation.html';
  const data=await paystack('/transaction/initialize',{method:'POST',body:JSON.stringify({email:user.email,amount:AMOUNT,currency:'NGN',reference,callback_url,metadata:{product:PRODUCT}})});
  const url=new URL(data.authorization_url);
  if(url.protocol!=='https:'||!(url.hostname==='checkout.paystack.com'||url.hostname.endsWith('.paystack.com')))throw Error('Unexpected payment provider URL');
  return send(res,200,{authorization_url:data.authorization_url,reference});
 }catch(e){return safeError(res,e)}
};
