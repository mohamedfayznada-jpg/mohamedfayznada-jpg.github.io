const g=document.getElementById('gallery'),modal=document.getElementById('modal'),mb=document.getElementById('mbody'),nav=document.getElementById('nav');
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover=matchMedia('(hover:hover) and (pointer:fine)').matches;
const saveData=!!(navigator.connection&&navigator.connection.saveData);
const GROUPS=[{k:'qc',t:'الجودة من أرض المصنع'},{k:'horror',t:'قصص رعب'}];

/* ---------- modal ---------- */
function open(w){
  if(!w||!w.src)return;
  mb.innerHTML='';
  const v=document.createElement('video');
  v.src=w.src; v.controls=true; v.autoplay=true; v.loop=true; v.playsInline=true;
  v.setAttribute('playsinline','');
  mb.appendChild(v);
  modal.hidden=false;
  document.body.style.overflow='hidden';
  const p=v.play(); if(p&&p.catch)p.catch(()=>{});
}
function close(){
  modal.hidden=true; mb.innerHTML='';
  document.body.style.overflow='';
}
modal.querySelector('.close').onclick=close;
modal.onclick=ev=>{if(ev.target===modal)close()};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!modal.hidden)close()});

/* ---------- reveal engine ---------- */
const io=new IntersectionObserver(es=>{
  es.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
function rv(el,d,cls){
  if(!el)return;
  el.classList.add(cls||'rv');
  if(d)el.style.setProperty('--d',d+'ms');
  io.observe(el);
}

/* ---------- cards ---------- */
function attachPreview(el,w){
  let t=null,v=null;
  const start=()=>{
    if(t||v)return;
    t=setTimeout(()=>{
      v=document.createElement('video');
      v.src=w.src; v.muted=true; v.loop=true; v.playsInline=true; v.preload='auto';
      v.setAttribute('muted',''); v.setAttribute('playsinline','');
      el.querySelector('.thumb').appendChild(v);
      const p=v.play(); if(p&&p.catch)p.catch(()=>{});
      el.classList.add('playing');
    },200);
  };
  const stop=()=>{
    clearTimeout(t); t=null;
    el.classList.remove('playing');
    if(v){ try{v.pause(); v.removeAttribute('src'); v.load();}catch(_){} v.remove(); v=null; }
  };
  el.addEventListener('mouseenter',start);
  el.addEventListener('mouseleave',stop);
  el.addEventListener('focus',start);
  el.addEventListener('blur',stop);
}

function workCard(w){
  const b=document.createElement('button');
  b.type='button'; b.className='work';
  b.innerHTML='<div class="thumb"><img loading="lazy" decoding="async" src="'+e(w.poster)+'" alt="'+e(w.title)+'">'
    +(w.dur?'<span class="wdur" dir="ltr">'+e(w.dur)+'</span>':'')
    +'<span class="play" aria-hidden="true">▶</span></div>'
    +'<div class="wmeta"><h3>'+e(w.title)+'</h3><span>'+e(w.tag)+'</span></div>';
  b.onclick=()=>open(w);
  if(canHover&&w.src)attachPreview(b,w);
  return b;
}

function featured(w,pos,total){
  const f=document.createElement('article');
  f.className='featured rv-s';
  f.innerHTML='<div class="fthumb"><img src="'+e(w.poster)+'" alt="'+e(w.title)+'">'
    +'<span class="fbadge">الحلقة الافتتاحية</span>'
    +'<span class="play fplay" aria-hidden="true">▶</span></div>'
    +'<div class="fmeta"><p class="eyebrow">'+e(w.tag)+'</p><h3>'+e(w.title)+'</h3>'
    +'<p>'+e(w.desc||'')+'</p>'
    +'<p class="fdet">'+(w.dur?'المدة <b dir="ltr">'+e(w.dur)+'</b> · ':'')+ar(pos)+' من '+ar(total)+' في السلسلة</p>'
    +'<button class="btn" type="button">شوف الحلقة</button></div>';
  const th=f.querySelector('.fthumb');
  th.onclick=()=>open(w);
  f.querySelector('.fmeta .btn').onclick=()=>open(w);

  if(w.src&&!reduce&&!saveData){
    const v=document.createElement('video');
    v.muted=true; v.loop=true; v.playsInline=true; v.preload='none';
    v.setAttribute('muted',''); v.setAttribute('playsinline','');
    th.appendChild(v);
    let started=false;
    const vio=new IntersectionObserver(es=>{
      es.forEach(en=>{
        if(en.isIntersecting){
          if(!started){ started=true; v.src=w.src; v.load(); }
          const p=v.play(); if(p&&p.then)p.then(()=>th.classList.add('on')).catch(()=>{});
        } else { v.pause(); th.classList.remove('on'); }
      });
    },{threshold:.5});
    vio.observe(th);
  }
  io.observe(f);
  return f;
}

/* ---------- render ---------- */
function render(f){
  g.innerHTML='';
  const list=WORKS.filter(w=>f==='all'||w.type===f);
  const feat=list.find(w=>w.featured);
  if(feat){
    const same=WORKS.filter(w=>w.type===feat.type);
    g.appendChild(featured(feat,same.indexOf(feat)+1,same.length));
  }
  GROUPS.forEach(gr=>{
    const items=list.filter(w=>w.type===gr.k&&w!==feat);
    if(!items.length)return;
    if(f==='all'||f===gr.k){
      const h=document.createElement('div');
      h.className='group';
      h.innerHTML='<h3>'+e(gr.t)+'</h3><span class="gline"></span><span class="gcount">'+ar(items.length)+' فيديو</span>';
      g.appendChild(h);
    }
    const grid=document.createElement('div');
    grid.className='wgrid';
    items.forEach((w,i)=>{ const c=workCard(w); rv(c,i*70); grid.appendChild(c); });
    g.appendChild(grid);
  });
}

/* ---------- tabs ---------- */
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));
  t.classList.add('on');
  g.style.opacity='0';
  setTimeout(()=>{ render(t.dataset.f); g.style.opacity='1'; },reduce?0:160);
});
g.style.transition='opacity .28s ease';

/* ---------- header + parallax ---------- */
let ticking=false;
function onScroll(){
  if(ticking)return;
  ticking=true;
  requestAnimationFrame(()=>{
    ticking=false;
    const y=window.scrollY||0;
    nav.classList.toggle('scrolled',y>16);
    if(!reduce&&y<1600){
      document.documentElement.style.setProperty('--py',y+'px');
      document.documentElement.style.setProperty('--py2',y+'px');
    }
  });
}
addEventListener('scroll',onScroll,{passive:true});

/* ---------- counters ---------- */
function countUp(el){
  const target=+el.dataset.count||0;
  if(reduce||!target)return;
  const t0=performance.now();
  const step=t=>{
    const p=Math.min(1,(t-t0)/900);
    el.textContent=ar(Math.round(target*(1-Math.pow(1-p,3))));
    if(p<1)requestAnimationFrame(step);
  };
  el.textContent=ar(0);
  requestAnimationFrame(step);
}
const cio=new IntersectionObserver(es=>{
  es.forEach(en=>{ if(en.isIntersecting){ countUp(en.target); cio.unobserve(en.target); } });
},{threshold:.6});
document.querySelectorAll('.stat b').forEach(b=>cio.observe(b));

/* ---------- init ---------- */
render('all');
document.querySelectorAll('.hero-in > *').forEach((el,i)=>{ if(el.classList.contains('hero-rule'))return; rv(el,i*110); });
document.querySelectorAll('.sec > h2').forEach(h=>rv(h));
document.querySelector('.about-wrap').querySelectorAll('figure,.about').forEach((el,i)=>rv(el,i*120,'rv-x'));
document.querySelectorAll('#services .card').forEach((c,i)=>rv(c,i*80));
document.querySelectorAll('.clients li').forEach((c,i)=>rv(c,i*90));
document.querySelectorAll('.stats .stat').forEach((s,i)=>rv(s,i*100));
document.querySelectorAll('#contact > *').forEach((c,i)=>rv(c,i*100));
document.querySelector('footer p').classList.add('rv');io.observe(document.querySelector('footer p'));

addEventListener('load',()=>document.body.classList.add('loaded'));
onScroll();

document.querySelectorAll('a[href^="https://wa.me"]').forEach(a=>{const n=CONFIG.whatsapp;a.href=n?'https://wa.me/'+n:'#contact'});
document.querySelectorAll('a[href*="facebook.com"]').forEach(a=>a.href=CONFIG.facebook);
