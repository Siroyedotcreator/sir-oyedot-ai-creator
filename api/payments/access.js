const {database,existingSession,PRODUCT,send,safeError}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 const sid=existingSession(req);if(!sid)return send(res,401,{error:'Access requires a verified purchase'});
 try{const r=await database().query('SELECT reference,created_at FROM training_entitlements WHERE session_hash=$1 AND product_code=$2 ORDER BY created_at DESC LIMIT 1',[sid,PRODUCT]);
 if(!r.rows.length)return send(res,403,{error:'Training access locked until payment verification'});
 return send(res,200,{accessGranted:true,reference:r.rows[0].reference,course:{title:'AI Video Creation Training',welcome:'Welcome! Your payment has been verified.',lessons:['Planning your AI video story','Directing prompts and maintaining visual consistency','Editing and finishing cinematic videos'],note:'Contact Sir Oyedot through WhatsApp for your scheduled classes and full training materials.'}});
 }catch(e){return safeError(res,e)}
};
