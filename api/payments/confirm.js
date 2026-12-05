const {database,reconcile,send,safeError}=require('../_payments');
const {requireUser}=require('../_auth');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 const reference=String(req.query?.reference||'');
 if(!/^OYA-[a-f0-9-]{36}$/.test(reference))return send(res,400,{error:'Invalid payment reference'});
 try{
 const user=await requireUser(req,res);if(!user)return;
 const p=await database().query('SELECT 1 FROM payment_orders WHERE reference=$1 AND user_id=$2',[reference,user.id]);
 if(!p.rows.length)return send(res,404,{error:'Transaction not found for your account'});
 const result=await reconcile(reference);
 return send(res,200,{reference,status:result.state,accessGranted:result.state==='paid'});
 }catch(e){return safeError(res,e)}
};
