'use strict';
(async()=>{
const $=s=>document.querySelector(s),message=$('#message'),form=$('#auth-form'),btn=$('#submit'),pass=$('#password'),email=$('#email'),name=$('#name-group'),google=$('#google-area'),label=$('#password-label'),emailGroup=$('#email-group');
const allowed=new Set(['/dashboard.html','/my-training.html','/checkout.html','/admin-portal.html','/payment-confirmation.html']);
const next=new URLSearchParams(location.search).get('next');const after=allowed.has(next)?next:'/dashboard.html';
let client,mode=new URLSearchParams(location.search).get('mode')==='reset'?'reset':'login';
function setMode(m){mode=m;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x.dataset.mode===m));name.hidden=m!=='signup';name.querySelector('input').required=m==='signup';emailGroup.hidden=m==='reset';email.required=m!=='reset';pass.hidden=m==='recover';label.hidden=m==='recover';pass.required=m!=='recover';pass.autocomplete=m==='signup'||m==='reset'?'new-password':'current-password';label.textContent=m==='reset'?'New password (8+ characters)':'Password';google.hidden=m==='recover'||m==='reset';btn.textContent={login:'Log in securely',signup:'Create account',recover:'Email password reset link',reset:'Set new password'}[m];message.textContent=m==='reset'?'Enter a new password to recover your account.':'Use your email to access the training platform.'}
setMode(mode);
document.querySelectorAll('[data-mode]').forEach(x=>x.addEventListener('click',()=>setMode(x.dataset.mode)));
try{const service=await window.oyedotAuth;client=service.client;
 if(mode==='reset'){const {data}=await client.auth.getSession();if(!data.session)message.textContent='Open your password recovery email link on this browser before resetting your password.'}
 else {const r=await service.authFetch('/api/auth/me').catch(()=>null);if(r?.user){message.textContent='You are signed in as '+r.user.email+'.';}}
}catch(e){message.textContent=e.message;message.classList.add('error');btn.disabled=true;$('#google').disabled=true;return}
form.addEventListener('submit',async e=>{e.preventDefault();btn.disabled=true;message.classList.remove('error');message.textContent='Processing your request…';try{
 let result;
 if(mode==='signup'){result=await client.auth.signUp({email:email.value.trim(),password:pass.value,options:{emailRedirectTo:location.origin+'/auth.html',data:{display_name:$('#full-name').value.trim()}}});if(result.error)throw result.error;message.textContent='Check your inbox and verify your email before signing in. If you already registered, try logging in.'}
 else if(mode==='login'){result=await client.auth.signInWithPassword({email:email.value.trim(),password:pass.value});if(result.error)throw result.error;const p=await window.oyedotAuth;await p.authFetch('/api/auth/me');location.href=after}
 else if(mode==='recover'){result=await client.auth.resetPasswordForEmail(email.value.trim(),{redirectTo:location.origin+'/auth.html?mode=reset'});if(result.error)throw result.error;message.textContent='If this email is registered, password recovery instructions will be sent to it.'}
 else if(mode==='reset'){result=await client.auth.updateUser({password:pass.value});if(result.error)throw result.error;await client.auth.signOut({scope:'global'});message.textContent='Password updated. Please log in with your new password.';setMode('login')}
 }catch(err){message.textContent=err.message||'Unable to complete request.';message.classList.add('error')}finally{btn.disabled=false}});
$('#google').addEventListener('click',async()=>{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/auth.html?next='+encodeURIComponent(after)}});if(error){message.textContent=error.message;message.classList.add('error')}});
})();
