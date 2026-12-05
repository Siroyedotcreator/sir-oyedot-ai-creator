'use strict';
(async()=>{const $=s=>document.querySelector(s);try{
 const auth=await window.oyedotAuth;$('#logout').onclick=auth.signOut;
 const info=await auth.requireProfile();if(!info)return;
 if(info.role!=='admin'){location.replace('/dashboard.html');return}
 const data=await auth.authFetch('/api/admin-portal/overview');
 $('#total').textContent=String(data.stats.total);$('#paid').textContent=String(data.stats.paid);$('#revenue').textContent='₦'+(Number(data.stats.revenue_kobo)/100).toLocaleString('en-NG');
 const tbody=$('#orders');data.orders.forEach(order=>{const tr=document.createElement('tr');[order.reference,order.email,'₦'+(order.amount_kobo/100).toLocaleString('en-NG'),order.status,new Date(order.created_at).toLocaleDateString()].forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td)});tbody.append(tr)});
 $('#status').textContent='Administrator verified.';$('#admin-content').classList.remove('hidden')
}catch(e){$('#status').textContent=e.message}})();
