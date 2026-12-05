'use strict';
(async()=>{
const title=document.querySelector('#heading'),info=document.querySelector('#details'),reference=document.querySelector('#reference');
const ref=new URLSearchParams(location.search).get('reference')||new URLSearchParams(location.search).get('trxref');
if(!ref){title.textContent='No payment reference found';info.textContent='You may have cancelled checkout. No access has been granted.';return}
reference.hidden=false;reference.textContent='Reference: '+ref;
try{const auth=await window.oyedotAuth;const profile=await auth.requireProfile();if(!profile)return;
const data=await auth.authFetch('/api/payments/confirm?reference='+encodeURIComponent(ref));
if(data.status==='paid'){title.textContent='Payment successful!';info.textContent='Your payment was verified on the server. Training access is now linked to your account.'}
else if(data.status==='failed'){title.textContent='Payment unsuccessful';info.textContent='No verified payment was received. Training access remains locked. If your bank was debited, contact support.'}
else if(data.status==='mismatch'){title.textContent='Payment needs review';info.textContent='The payment details did not match the order. Access has not been granted. Contact support.'}
else{title.textContent='Payment not completed';info.textContent='Paystack has not confirmed success yet. Access is locked; try checking the purchase history.'}
}catch(e){title.textContent='Verification unavailable';info.textContent=e.message+'. No training access was granted.'}
})();