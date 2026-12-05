const {config}=require('../_auth');const {send}=require('../_payments');
module.exports=async function(req,res){
 if(req.method!=='GET')return send(res,405,{error:'Method not allowed'});
 try{const c=config();return send(res,200,{url:c.url,anonKey:c.key,configured:true})}
 catch(e){return send(res,503,{configured:false,error:'Authentication setup is not complete.'})}
};
