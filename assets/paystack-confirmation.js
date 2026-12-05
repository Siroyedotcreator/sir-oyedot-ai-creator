'use strict';
(async function(){
const title=document.querySelector('#heading'),info=document.querySelector('#details'),reference=document.querySelector('#reference');
const ref=new URLSearchParams(location.search).get('reference')||new URLSearchParams(location.search).get('trxref');
if(!ref){title.textContent='No payment reference found';info.textContent='You may have cancelled checkout or returned without a transaction reference. No access has been granted.';return}
reference.hidden=false;reference.textContent='Reference: '+ref;
try{const r=await fetch('/api/payments/confirm?reference='+encodeURIComponent(ref),{credentials:'same-origin',cache:'no-store'});const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to verify payment');
if(data.status==='paid'){title.textContent='Payment successful!';info.textContent='Your payment has been verified by the server. Your training access is now available on this browser.'}
else if(data.status==='failed'){title.textContent='Payment unsuccessful';info.textContent='This transaction was not successful. You have not been charged by this website, and access remains locked. You can retry checkout.'}
else if(data.status==='mismatch'){title.textContent='Payment needs review';info.textContent='The returned payment details did not match the order. Access has not been granted. Please contact support.'}
else{title.textContent='Payment not completed yet';info.textContent='Paystack has not confirmed a successful payment. Access is locked. Check your transaction history or contact support if your bank was debited.'}
}catch(e){title.textContent='Verification unavailable';info.textContent=e.message+'. Access remains locked until payment verification succeeds.'}
})();
