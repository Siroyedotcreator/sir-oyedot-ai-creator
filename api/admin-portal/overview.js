const {requireAdmin}=require('../_auth');const {database,send,safeError}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 try{const u=await requireAdmin(req,res);if(!u)return;
 const db=database();
 const [count,orders]=await Promise.all([
  db.query("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status='paid')::int AS paid,COALESCE(SUM(amount_kobo) FILTER(WHERE status='paid'),0)::bigint AS revenue_kobo FROM payment_orders"),
  db.query("SELECT reference,email,buyer_name,amount_kobo,status,created_at,verified_at FROM payment_orders ORDER BY created_at DESC LIMIT 50")
 ]);
 return send(res,200,{stats:count.rows[0],orders:orders.rows});
 }catch(e){return safeError(res,e)}
};
