const {database,existingSession,reconcile,send,safeError}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 const sid=existingSession(req),reference=String(req.query?.reference||'');
 if(!sid||!/^OYA-[a-f0-9-]{36}$/.test(reference))return send(res,401,{error:'Payment session not found on this browser'});
 try{
 const p=await database().query('SELECT 1 FROM payment_orders WHERE reference=$1 AND session_hash=$2',[reference,sid]);
 if(!p.rows.length)return send(res,404,{error:'Transaction not found'});
 const result=await reconcile(reference);
 return send(res,200,{reference,status:result.state,accessGranted:result.state==='paid'});
 }catch(e){return safeError(res,e)}
};
