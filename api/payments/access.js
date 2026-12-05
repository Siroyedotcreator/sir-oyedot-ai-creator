const {database,PRODUCT,send,safeError}=require('../_payments');
const {requireUser}=require('../_auth');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 try{const user=await requireUser(req,res);if(!user)return;
 const r=await database().query('SELECT reference,created_at FROM training_entitlements WHERE user_id=$1 AND product_code=$2 ORDER BY created_at DESC LIMIT 1',[user.id,PRODUCT]);
 if(!r.rows.length)return send(res,403,{error:'Training access locked until your payment is verified'});
 return send(res,200,{accessGranted:true,reference:r.rows[0].reference,course:{title:'AI Video Creation Training',welcome:'Welcome! Your payment has been verified.',lessons:['Planning your AI video story','Directing prompts and maintaining visual consistency','Editing and finishing cinematic videos'],note:'Contact Sir Oyedot via WhatsApp for scheduled classes and the full training materials.'}});
 }catch(e){return safeError(res,e)}
};
