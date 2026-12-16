(()=>{
 const root=document.querySelector('#latest-youtube');
 const slots=root.querySelector('.yt-slots');
 let previous='',busy=false;
 async function refresh(){
  if(document.hidden||busy)return;
  busy=true;
  try{
   const response=await fetch('/api/youtube',{signal:AbortSignal.timeout(9500)});
   const {videos}=await response.json();
   if(!videos?.length||JSON.stringify(videos)===previous)return;
   const cards=videos.map(({id,title,time},i)=>{
    if(!/^[-\w]{11}$/.test(id))throw Error();
    const a=document.createElement('a');
    a.href='https://www.youtube.com/watch?v='+id;
    a.target='_blank';a.rel='noopener noreferrer';
    a.innerHTML='<span class="yt-cover"><img alt="" width="480" height="360"><span aria-hidden="true">▶</span></span><span><small></small><strong></strong></span>';
    a.querySelector('img').src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
    a.querySelector('small').textContent=(i?'':'LATEST  ·  ')+new Date(time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lagos'});
    a.querySelector('strong').textContent=title;
    return a;
   });
   if(slots.contains(document.activeElement))return;
   slots.replaceChildren(...cards);previous=JSON.stringify(videos);
  }catch{}finally{busy=false}
 }
 refresh();setInterval(refresh,300000);document.addEventListener('visibilitychange',refresh);
})();