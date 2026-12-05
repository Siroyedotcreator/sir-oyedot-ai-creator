const crypto=require('node:crypto');
const {reconcile,send,paystackKey}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 try{
 const raw=await new Promise((resolve,reject)=>{const a=[];let n=0;req.on('data',v=>{n+=v.length;if(n>262144){reject(Error('Oversized webhook'));req.destroy()}else a.push(v)});req.on('end',()=>resolve(Buffer.concat(a)));req.on('error',reject)});
 const incoming=String(req.headers['x-paystack-signature']||'');
 if(!/^[a-f0-9]{128}$/.test(incoming))return send(res,401,{error:'Invalid signature'});
 const expected=crypto.createHmac('sha512',paystackKey()).update(raw).digest('hex');
 if(!crypto.timingSafeEqual(Buffer.from(incoming,'hex'),Buffer.from(expected,'hex')))return send(res,401,{error:'Invalid signature'});
 const event=JSON.parse(raw.toString('utf8'));
 if(event.event==='charge.success'&&/^OYA-[a-f0-9-]{36}$/.test(event.data?.reference||''))await reconcile(event.data.reference);
 return send(res,200,{received:true});
 }catch(e){console.error('Webhook processing error',e.message);return send(res,500,{error:'Webhook processing failed'})}
};
