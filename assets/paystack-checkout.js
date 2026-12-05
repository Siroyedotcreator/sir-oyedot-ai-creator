'use strict';
(async()=>{
const status=document.querySelector('#status'),btn=document.querySelector('#pay-button');
try{const a=await window.oyedotAuth;const p=await a.requireProfile();if(!p)return;
document.querySelector('#buyer-email').value=p.email;document.querySelector('#buyer-email').readOnly=true;
document.querySelector('#checkout-form').addEventListener('submit',async event=>{
 event.preventDefault();btn.disabled=true;status.textContent='Preparing secure checkout…';
 try{const form=new FormData(event.currentTarget);
  const data=await a.authFetch('/api/payments/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.get('name')})});
  const url=new URL(data.authorization_url);
  if(url.protocol!=='https:'||!url.hostname.endsWith('.paystack.com'))throw Error('Unexpected checkout destination');
  location.assign(url.href);
 }catch(e){status.textContent=e.message;btn.disabled=false}
});
}catch(e){status.textContent=e.message;btn.disabled=true}
})();