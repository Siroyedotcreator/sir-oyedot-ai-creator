const {requireUser,roleFor}=require('../_auth');const {send,safeError}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 try{const u=await requireUser(req,res);if(!u)return;return send(res,200,{user:{id:u.id,email:u.email,role:await roleFor(u.id)}})}
 catch(e){return safeError(res,e)}
};
