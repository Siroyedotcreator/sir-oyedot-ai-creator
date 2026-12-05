const crypto=require('node:crypto');
const {PRODUCT,AMOUNT,database,session,send,safeError,sameOrigin,paystack}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 if(!sameOrigin(req))return send(res,403,{error:'Invalid request origin'});
 if(Date.now()<Date.parse('2026-12-01T00:00:00+01:00')||Date.now()>=Date.parse('2027-01-01T00:00:00+01:00'))return send(res,410,{error:'The December 2026 ₦5,000 promotion has ended. Contact Sir Oyedot for the current training price.'});
 try{
  const email=String(req.body?.email||'').trim().toLowerCase();
  const name=String(req.body?.name||'').trim().slice(0,100);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||name.length<2)return send(res,400,{error:'Enter a valid name and email'});
  const sid=session(req,res);
  const db=database();
  const count=await db.query("SELECT COUNT(*)::int AS n FROM payment_orders WHERE session_hash=$1 AND created_at>NOW()-INTERVAL '15 minutes'",[sid]);
  if(count.rows[0].n>=5)return send(res,429,{error:'Too many checkout attempts. Try again later.'});
  const has=await db.query('SELECT 1 FROM training_entitlements WHERE session_hash=$1 AND product_code=$2 LIMIT 1',[sid,PRODUCT]);
  if(has.rows.length)return send(res,409,{error:'You already own this training. Open My Training.'});
  const reference='OYA-'+crypto.randomUUID();
  await db.query('INSERT INTO payment_orders(reference,session_hash,email,buyer_name,product_code,amount_kobo,status) VALUES($1,$2,$3,$4,$5,$6,$7)',[reference,sid,email,name,PRODUCT,AMOUNT,'pending']);
  const base='https://'+req.headers.host;
  const callback_url=base+'/payment-confirmation.html';
  const data=await paystack('/transaction/initialize',{method:'POST',body:JSON.stringify({email,amount:AMOUNT,currency:'NGN',reference,callback_url,metadata:{product:PRODUCT}})});
  const url=new URL(data.authorization_url);
  if(url.protocol!=='https:'||!url.hostname.endsWith('.paystack.com'))throw Error('Unexpected checkout destination');
  return send(res,200,{authorization_url:data.authorization_url,reference});
 }catch(e){return safeError(res,e)}
};
