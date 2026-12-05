const {database,send,safeError}=require('../_payments');
const {requireUser}=require('../_auth');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 try{const user=await requireUser(req,res);if(!user)return;
 const r=await database().query('SELECT reference,product_code,amount_kobo,status,created_at,verified_at FROM payment_orders WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',[user.id]);
 return send(res,200,{transactions:r.rows})}catch(e){return safeError(res,e)}
};
