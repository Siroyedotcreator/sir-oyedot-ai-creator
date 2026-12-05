'use strict';
(async()=>{
const access=document.querySelector('#access'),history=document.querySelector('#history');
try{const auth=await window.oyedotAuth;const profile=await auth.requireProfile();if(!profile)return;
const r=await auth.authFetch('/api/payments/access').catch(e=>({error:e.message}));
if(r.accessGranted){const h=document.createElement('strong'),p=document.createElement('p'),ul=document.createElement('ol');h.textContent=r.course.title;p.textContent=r.course.welcome+' '+r.course.note;ul.className='lessons';r.course.lessons.forEach(x=>{const li=document.createElement('li');li.textContent=x;ul.append(li)});access.replaceChildren(h,p,ul)}
else access.textContent=r.error||'Training content is locked until a successful payment is verified.';
try{const data=await auth.authFetch('/api/payments/history');history.replaceChildren();if(!data.transactions.length){history.textContent='No purchases found for this account yet.';return}
data.transactions.forEach(item=>{const row=document.createElement('div'),name=document.createElement('strong'),details=document.createElement('div'),status=document.createElement('span');row.className='tx';name.textContent='AI Video Creation Training';details.textContent=new Date(item.created_at).toLocaleDateString()+' · ₦'+(item.amount_kobo/100).toLocaleString('en-NG')+' · '+item.reference;details.className='muted';status.className='tag';status.textContent=item.status.toUpperCase();row.append(name,details,status);history.append(row)})}
catch(e){history.textContent=e.message}
}catch(e){access.textContent=e.message;history.textContent='History unavailable.'}
})();