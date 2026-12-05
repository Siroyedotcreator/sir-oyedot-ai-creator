'use strict';
document.querySelector('#checkout-form').addEventListener('submit',async event=>{
 event.preventDefault();const btn=document.querySelector('#pay-button');const status=document.querySelector('#status');
 btn.disabled=true;status.textContent='Preparing secure checkout…';
 try{const form=new FormData(event.currentTarget);const r=await fetch('/api/payments/start',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({name:form.get('name'),email:form.get('email')})});const data=await r.json();if(!r.ok)throw Error(data.error||'Checkout is unavailable');if(!/^https:\/\/checkout\.paystack\.com\//.test(data.authorization_url))throw Error('Unexpected payment provider');window.location.assign(data.authorization_url)}catch(e){status.textContent=e.message;btn.disabled=false}
});
