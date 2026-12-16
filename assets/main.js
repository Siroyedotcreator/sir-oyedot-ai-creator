
// Keep the mobile navigation accessible, dismissible and in sync across screen sizes.
const menuButton = document.querySelector('.menu-toggle');
const primaryMenu = document.getElementById('primary-nav');
const closeMobileMenu = () => {
  if (!menuButton || !primaryMenu) return;
  primaryMenu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Open menu');
};
const yearLabel = document.getElementById('year');
if (yearLabel) yearLabel.textContent = new Date().getFullYear();

menuButton?.addEventListener('click', () => {
  const isOpen = primaryMenu?.classList.toggle('is-open') ?? false;
  menuButton.setAttribute('aria-expanded',String(isOpen));
  menuButton.setAttribute('aria-label',isOpen ? 'Close menu' : 'Open menu');
});
primaryMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMobileMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && primaryMenu?.classList.contains('is-open')) {
    closeMobileMenu();
    menuButton?.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (primaryMenu?.classList.contains('is-open') &&
      !event.target.closest('.nav-wrap')) closeMobileMenu();
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 720) closeMobileMenu();
});


// Load video players only when people choose to watch. This keeps mobile browsing fast.
const createYouTubeFrame = (id, title) => {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&autoplay=1&playsinline=1';
  frame.title = title;
  frame.loading = 'eager';
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  return frame;
};

const reelDialog = document.getElementById('showreel-dialog');
const reelDialogContainer = document.getElementById('showreel-dialog-video');
const resetReelPlayer = () => {
  if (reelDialogContainer) reelDialogContainer.replaceChildren();
};
document.querySelectorAll('[data-video-open]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.getAttribute('data-video-open');
    if (!id || !reelDialog || !reelDialogContainer || typeof reelDialog.showModal !== 'function') {
      if (id) window.open('https://www.youtube.com/shorts/' + encodeURIComponent(id), '_blank', 'noopener');
      return;
    }
    const frame = createYouTubeFrame(id, 'Sir Oyedot AI Creator selected video');
    if (!frame) return;
    reelDialogContainer.replaceChildren(frame);
    reelDialog.showModal();
  });
});
reelDialog?.querySelector('.showreel-close')?.addEventListener('click', () => reelDialog.close());
reelDialog?.addEventListener('close', resetReelPlayer);
reelDialog?.addEventListener('click', e => { if (e.target === reelDialog) reelDialog.close(); });

document.querySelectorAll('[data-inline-youtube]').forEach(button => {
  button.addEventListener('click', () => {
    const id = button.getAttribute('data-inline-youtube');
    const container = button.closest('.youtube-preview');
    if (!id || !container) return;
    const frame = createYouTubeFrame(id, button.getAttribute('aria-label') || 'Creator video');
    if (frame) container.replaceChildren(frame);
  }, {once:true});
});

// Mobile contact actions use the existing Work and Contact pages, not an unconfirmed phone number.
if (!document.querySelector('.mobile-action-bar')) {
  const bar = document.createElement('nav');
  bar.className = 'mobile-action-bar';
  bar.setAttribute('aria-label','Quick mobile actions');
  const portfolioLink = document.createElement('a');
  portfolioLink.href = 'projects.html#featured-clips';
  portfolioLink.textContent = 'Watch my work';
  const contactLink = document.createElement('a');
  contactLink.href = 'contact.html';
  contactLink.textContent = "Let's connect ↗";
  bar.append(portfolioLink,contactLink);
  document.body.appendChild(bar);
  document.body.classList.add('has-mobile-bar');
}

// Balanced motion is progressive: content is never hidden while waiting for JavaScript.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealSelector = '.service-card,.process-step,.process-tile,.feature-card,.project-row,.clip-card,.contact-card,.episode-card,.doc-stat,.creator-feature-layout,.home-documentary-content,.section-title-row';
let revealObserver;
const initializeMotion = () => {
  if (revealObserver) revealObserver.disconnect();
  document.querySelectorAll('.motion-pending').forEach(el => el.classList.remove('motion-pending'));
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('motion-pending');
      entry.target.classList.add('motion-in');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -28px 0px',threshold:0.06});
  document.querySelectorAll(revealSelector).forEach(el => {
    if (el.classList.contains('motion-in')) return;
    el.classList.add('motion-item');
    if (el.getBoundingClientRect().top > window.innerHeight + 55) {
      el.classList.add('motion-pending');
      revealObserver.observe(el);
    } else el.classList.add('motion-in');
  });
};
initializeMotion();
reducedMotion.addEventListener?.('change', initializeMotion);

// Public owner-managed content. Existing static pages remain the fallback.
(async () => {
  if (!document.querySelector('main')) return;
  try {
    const response = await fetch('/api/site', {cache:'no-store'});
    if (!response.ok) return;
    const data = await response.json();
    if (typeof data.whatsapp === 'string' && /^[1-9]\d{7,14}$/.test(data.whatsapp)) {
      document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => {
        a.href='https://wa.me/'+data.whatsapp+new URL(a.href).search;
        if (a.textContent.includes('WhatsApp ·')) a.textContent='WhatsApp · +'+data.whatsapp+' ↗';
        if(a.classList.contains('contact-card')){const strong=a.querySelector('strong');if(strong)strong.textContent='+'+data.whatsapp+' ↗';}
      });
    }
    if (!document.body.classList.contains('homepage')) return;
    const main = document.querySelector('main');
    const section = document.createElement('section');
    section.className='managed-section shell';
    section.setAttribute('aria-label','Creator updates');
    const heading=document.createElement('h2');heading.textContent='Latest from the creator';
    section.append(heading);
    if (typeof data.announcement==='string' && data.announcement.trim()) {
      const announcement=document.createElement('p');announcement.className='managed-announcement';announcement.textContent=data.announcement;section.append(announcement);
    }
    if (typeof data.about==='string' && data.about.trim()) {
      const about=document.createElement('p');about.className='managed-about';about.textContent=data.about;section.append(about);
    }
    if(section.childElementCount>1){
      const final=main.querySelector('.final-cta');
      if(final)main.insertBefore(section,final);else main.append(section);
    }
  }catch(error){/* Site remains usable without managed content. */}
})();


/* Portfolio, screening room and private WhatsApp brief */
;(() => {
  const find = selector => document.querySelector(selector);
  const gallery = find('.oy-screenings');
  const work = find('#latest-shorts');
  const contact = find('.contact-grid') || find('main a[href^="https://wa.me/"][href*="discuss"]')?.closest('.section');
  const course = find('#course-overview');
  if (!(gallery || work || contact || course) || !window.HTMLDialogElement) return;
  const make = (tag, cls, html='') => {
    const node = document.createElement(tag);
    node.className = cls;
    node.innerHTML = html;
    return node;
  };
  document.head.append(make('style','',`
    .so-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:20px 0}
    .so-btn,.so-box button,.so-box a.so-send{font:600 14px/1.35 'DM Sans',sans-serif;border:1px solid #10192845;border-radius:30px;padding:12px 18px;cursor:pointer;color:#101928;background:#fff;min-height:44px;text-decoration:none}
    .so-btn[aria-pressed=true],.so-btn.so-primary,.so-box button.so-primary,.so-box a.so-send{background:#101928;color:white}
    .so-btn:hover,.so-box button:hover,.so-box a.so-send:hover{background:#f4ad5e;color:#101928}
    .so-box{box-sizing:border-box;margin:auto;width:min(94vw,690px);max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain;padding:clamp(14px,3vw,30px);border:none;border-radius:22px;background:#f8f6ef;color:#101928}
    .so-box::backdrop{background:#071421cf}
    body:has(.so-box[open]){overflow:hidden}
    .so-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px}
    .so-top strong{font:800 clamp(18px,3vw,26px)/1.25 Manrope,sans-serif}
    .so-box form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
    .so-box label{font-size:14px;font-weight:700}
    .so-box :is(input,select,textarea){display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;background:white;color:#101928;border:1px solid #a4acb5;border-radius:10px;padding:11px;margin-top:5px;font:400 16px/1.35 'DM Sans',sans-serif}
    .so-box textarea{resize:vertical}
    .so-wide{grid-column:1/-1}
    .so-box p,.so-note p{font-size:15px;line-height:1.55;margin:8px 0 14px;color:#384656}
    .so-box pre{white-space:pre-wrap;overflow-wrap:anywhere;font:400 16px/1.6 'DM Sans',sans-serif;background:white;padding:16px;border-radius:12px}
    .so-cinema{background:#101928;color:white;width:min(94vw,610px)}
    .so-cinema iframe{width:100%;height:52vh;height:52dvh;border:0;display:block;background:black;border-radius:14px}
    .so-cinema a{color:#a5e5d3;text-decoration:underline;font-size:14px}
    .so-cinema .so-tools{margin:12px 0 0}
    .so-note{background:#e6efeb;color:#101928;padding:clamp(16px,3vw,28px);border-radius:18px;margin-top:24px}
    .so-note summary{cursor:pointer;font:700 18px/1.4 Manrope,sans-serif}
    .so-note a{text-decoration:underline}
    .so-note label{display:block;padding:8px 0;cursor:pointer}
    .so-note input{width:18px;height:18px;vertical-align:middle;accent-color:#101928}
    .oy-screenings article[hidden],.latest-video-grid article[hidden]{display:none!important}
    .so-link{display:inline-block;margin-top:10px;font:700 14px 'DM Sans',sans-serif;cursor:pointer;padding:8px 0;background:none;border:0;color:#101928;text-decoration:underline;text-underline-offset:4px}
    @media(max-width:550px){.so-box form{grid-template-columns:minmax(0,1fr)}.so-tools{gap:7px}.so-btn,.so-box button{padding:11px 13px}}
    @media(prefers-reduced-motion:no-preference){.so-box[open]{animation:soEnter .2s ease-out}.so-btn{transition:background .18s,color .18s}@keyframes soEnter{from{opacity:0;transform:translateY(10px)}}}
  `));
  if(course){
    const tasks=['Choose one business or product to feature.','Write one sentence about the person you want to reach.','Choose a product photo you have permission to use.','Write the one thing you want viewers to do next.'];
    const prep=make('details','so-note','<summary>Plan your first video before class</summary><p>Try this short exercise with a product you know.</p>'+tasks.map(t=>'<label><input type="checkbox"> '+t+'</label>').join('')+'<p role="status"></p>');
    const key='oyedot.prep.v1';
    const inputs=[...prep.querySelectorAll('input')];
    try{const saved=JSON.parse(localStorage.getItem(key)||'[]');inputs.forEach((el,i)=>el.checked=saved[i]===true)}catch{}
    function update(){
      prep.querySelector('[role=status]').textContent=inputs.filter(el=>el.checked).length+' of 4 complete';
      try{localStorage.setItem(key,JSON.stringify(inputs.map(el=>el.checked)))}catch{}
    }
    prep.onchange=update;update();course.append(prep);return;
  }
  const button=(label,action,cls='so-btn')=>{
    const el=make('button',cls);el.type='button';el.textContent=label;el.onclick=action;return el;
  };
  const dialog=make('dialog','so-box','<div class="so-top"><strong id="so-title"></strong><button type="button">Close</button></div><div class="so-body"></div>');
  dialog.setAttribute('aria-labelledby','so-title');
  document.body.append(dialog);
  const body=dialog.lastElementChild;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>body.replaceChildren());
  const open=(title,cinema=false)=>{
    dialog.classList.toggle('so-cinema',cinema);
    find('#so-title').textContent=title;
    body.replaceChildren();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('button').focus();
  };
  const form=make('form','','<p class="so-wide">Tell me what you want to make. You can review your message before opening WhatsApp. Only the project idea is required.</p>'+ `
    <label>Your name<input name="Name" autocomplete="name" maxlength="60"></label>
    <label>Business<input name="Business" autocomplete="organization" maxlength="70"></label>
    <label>Project type<select name="Project"><option>Product advert</option><option>UGC video</option><option>Short film</option><option>Documentary</option><option>Editing</option><option>Collaboration</option><option>Help me decide</option></select></label>
    <label>Duration<select name="Duration"><option>Open to advice</option><option>15 seconds</option><option>30 seconds</option><option>60 seconds</option><option>Longer film</option></select></label>
    <label>Format<select name="Format"><option>Open to advice</option><option>Vertical 9:16</option><option>Landscape 16:9</option><option>Square 1:1</option></select></label>
    <label>Voiceover<select name="Voiceover"><option>Open to advice</option><option>English</option><option>Yoruba</option><option>Other language</option><option>No voiceover</option></select></label>
    <label>Budget and currency<input name="Budget" placeholder="NGN or USD" maxlength="45"></label>
    <label>Preferred delivery date<input name="Delivery" type="date"></label>
    <label class="so-wide">Project idea *<textarea name="Idea" required maxlength="500" rows="3" placeholder="What are you promoting, who is it for and what should they do next?"></textarea></label>
    <label class="so-wide">Reference link<input name="Reference" type="url" maxlength="240" placeholder="https://"></label>
    <button class="so-primary so-wide" type="submit">Review my brief →</button>`);
  const now=new Date();
  form.elements.Delivery.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  form.elements.Idea.oninput=()=>form.elements.Idea.setCustomValidity('');
  function brief(){
    open('Start a project');body.append(form);
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!form.elements.Idea.value.trim()){form.elements.Idea.setCustomValidity('Please describe your idea.');form.reportValidity();return}
    const message=['Hello Sir Oyedot, I would like a quote for this project.','',...Array.from(new FormData(form)).filter(([,v])=>v.trim()).map(([k,v])=>k+': '+v.trim())].join('\n');
    open('Review your brief');
    const preview=make('pre','');preview.textContent=message;
    const actions=make('div','so-tools');
    const send=make('a','so-send','Open WhatsApp ↗');
    send.href='https://wa.me/2347066461764?text='+encodeURIComponent(message);
    send.target='_blank';send.rel='noopener noreferrer';
    actions.append(button('Edit',brief),button('Copy brief',async e=>{
      const el=e.currentTarget;
      try{await navigator.clipboard.writeText(message);el.textContent='Copied'}catch{window.getSelection().selectAllChildren(preview);el.textContent='Select Copy'}
    }),send);
    body.append(preview,make('p','','Tap Send in WhatsApp to share your brief. You can attach photos there. Your booking is confirmed only after we agree on the details.'),actions);
  };
  const start=()=>button('Start a project ↗',brief,'so-btn so-primary');
  const actions=make('div','so-tools');
  actions.append(start());
  if(gallery)find('.hero-main .actions')?.after(actions);
  else if(work || contact)find('.page-hero')?.append(actions);
  if(!gallery && !work)return;
  const grid=gallery||work.querySelector('.latest-video-grid');
  if(!grid)return;
  const clips=[...grid.querySelectorAll('article')].map(card=>{
    const link=card.querySelector('a[href*="youtube.com/"]');
    if(!link)return null;
    const id=new URL(link.href).searchParams.get('v')||new URL(link.href).pathname.split('/').pop();
    if(!/^[\w-]{11}$/.test(id))return null;
    const title=card.querySelector('h3').textContent.replace('↗','').trim();
    const category=/cobra|wildlife/i.test(title)?'Wildlife':/custard/i.test(title)?'UGC':/glam/i.test(title)?'Beauty':/QWloKeYbOmg/.test(id)?'Comedy':'Product ads';
    return {card,title,id,category,link};
  }).filter(Boolean);
  if(!clips.length)return;
  let list=clips;
  function play(clip){
    open(clip.title,true);
    const frame=createYouTubeFrame(clip.id,clip.title);
    const controls=make('div','so-tools');
    const i=list.indexOf(clip);
    const direct=make('a','','Watch on YouTube ↗');direct.href=clip.link.href;direct.target='_blank';direct.rel='noopener noreferrer';
    if(list.length>1)controls.append(button('← Previous',()=>play(list[(i+list.length-1)%list.length])),button('Next →',()=>play(list[(i+1)%list.length])));
    controls.append(direct,start());body.append(frame,controls);
  }
  actions.append(button('▶ Watch selected work',()=>play(list[0])));
  const filters=make('div','so-tools');
  filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter clips');
  const count=make('span','');count.setAttribute('role','status');
  for(const category of new Set(['All',...clips.map(c=>c.category)])){
    const chip=button(category,()=>{
      list=clips.filter(c=>category==='All'||c.category===category);
      for(const c of clips)c.card.hidden=!list.includes(c);
      for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===chip));
      count.textContent=list.length+(list.length===1?' clip':' clips');
      grid.scrollLeft=0;
    });
    chip.setAttribute('aria-pressed',String(category==='All'));filters.append(chip);
  }
  filters.append(count);grid.before(filters);
  for(const c of clips)c.card.append(button('View in cinema mode',()=>play(c),'so-link'));
  if(gallery){
    const notes=make('details','so-note',`<summary>Behind the advert · VELORA</summary>
    <p><strong>The idea</strong> · How do you show someone what a perfume smells like? Start with the moment someone asks, “What are you wearing?”</p>
    <p><strong>The story</strong> · A final spray before stepping out turns a familiar routine into a reason to remember the fragrance. The closing question invites viewers to imagine wearing it themselves.</p>`);
    const perfume=clips.find(c=>c.id==='bOouX0UHHRY');
    if(perfume){notes.append(button('Watch VELORA',()=>{list=clips;filters.firstElementChild.click();play(perfume)}),start());grid.after(notes)}
  }
})();

;(()=>{
 if(!/^\/(?:index|about|contact|projects|training|press|media-kit|creative-process|documentaries|asejire|ai-video-adverts|ai-filmmaking|video-brief-guide)?(?:\.html)?$/.test(location.pathname))return;
 const script=document.createElement('script');
 script.src='/_vercel/insights/script.js';document.head.append(script);
})();
