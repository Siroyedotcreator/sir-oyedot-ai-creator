const {database,existingSession,send,safeError}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 const sid=existingSession(req);if(!sid)return send(res,200,{transactions:[]});
 try{const r=await database().query("SELECT reference,product_code,amount_kobo,status,created_at,verified_at FROM payment_orders WHERE session_hash=$1 ORDER BY created_at DESC LIMIT 50",[sid]);return send(res,200,{transactions:r.rows})}catch(e){return safeError(res,e)}
};
