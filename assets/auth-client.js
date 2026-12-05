'use strict';
window.oyedotAuth=(async()=>{
 const response=await fetch('/api/auth/config',{cache:'no-store'});
 const config=await response.json();
 if(!response.ok||!config.configured)throw Error(config.error||'Account registration is being configured.');
 if(!window.supabase?.createClient)throw Error('Sign-in library could not load. Please refresh.');
 const client=window.supabase.createClient(config.url,config.anonKey,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true,flowType:'pkce'}});
 async function authFetch(path,options={}){
  const s=await client.auth.getSession();const token=s.data.session?.access_token;
  if(!token)throw Error('Please sign in to continue.');
  const response=await fetch(path,{...options,credentials:'same-origin',headers:{...options.headers,Authorization:'Bearer '+token},cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error||'Request could not be completed.');
  return data;
 }
 async function requireProfile(){try{return (await authFetch('/api/auth/me')).user}catch(e){if(e.message.includes('Sign in')||e.message.includes('verified')){location.href='/auth.html?next='+encodeURIComponent(location.pathname);return null}throw e}}
 async function signOut(){await client.auth.signOut({scope:'global'});location.href='/auth.html'}
 return {client,authFetch,requireProfile,signOut};
})();
