const channel='UC4t0bcHVtMrtx4htYhG8Fsw';
function decode(s){
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt);/gi,(_,k)=>k[0]==='#'?String.fromCodePoint(k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1))):({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'})[k]);
}
export default async function handler(req,res){
  res.setHeader('Content-Type','application/json; charset=utf-8');
  if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
  try{
    const upstream=await fetch('https://www.youtube.com/feeds/videos.xml?channel_id='+channel,{signal:AbortSignal.timeout(6500)});
    if(!upstream.ok)throw Error('Feed status '+upstream.status);
    const xml=await upstream.text();
    const videos=[];
    for(const [,entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)){
      const field=k=>entry.split('<'+k+'>')[1]?.split('</'+k+'>')[0]?.trim()||'';
      const id=field('yt:videoId'),title=decode(field('title')),time=Date.parse(field('published'));
      if(field('yt:channelId')!==channel||!/^[-\w]{11}$/.test(id)||!title||!Number.isFinite(time)||time>Date.now()||videos.some(v=>v.id===id))continue;
      videos.push({id,title,time});
    }
    if(!videos.length)throw Error('No public entries');
    res.setHeader('Cache-Control','public, max-age=30, s-maxage=240');
    res.end(JSON.stringify({videos:videos.sort((a,b)=>b.time-a.time).slice(0,3)}));
  }catch(e){
    console.warn('Channel feed unavailable',e.message);
    res.setHeader('Cache-Control','public, max-age=30, s-maxage=60');
    res.end(JSON.stringify({videos:[],fallback:'uploads'}));
  }
}