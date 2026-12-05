const g=document.getElementById('gallery'),modal=document.getElementById('modal'),mb=document.getElementById('mbody');
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(f){g.innerHTML='';WORKS.filter(w=>f==='all'||w.type===f).forEach(w=>{
 const b=document.createElement('button');b.className='work';
 const th=w.poster?`<div class="thumb"><img loading="lazy" src="${e(w.poster)}" alt="${e(w.title)}">${w.src?'<span class="play">▶</span>':''}</div>`
  :`<div class="thumb card-title ${w.type}"><b>${e(w.title)}</b><small>${e(w.tag)}</small></div>`;
 b.innerHTML=th+`<div class="wmeta"><h3>${e(w.title)}</h3><span>${e(w.tag)}</span></div>`;
 b.onclick=()=>{ if(w.src){mb.innerHTML=`<video src="${e(w.src)}" controls autoplay playsinline></video>`;modal.hidden=false}
  else if(w.link){window.open(w.link,'_blank','noopener')} else if(w.poster){mb.innerHTML=`<img src="${e(w.poster)}" alt="">`;modal.hidden=false}};
 g.appendChild(b)})}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));t.classList.add('on');render(t.dataset.f)});
const close=()=>{modal.hidden=true;mb.innerHTML=''};
modal.querySelector('.close').onclick=close;modal.onclick=ev=>{if(ev.target===modal)close()};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')close()});
render('all');
document.querySelectorAll('a[href^="https://wa.me"]').forEach(a=>{const n=CONFIG.whatsapp;a.href=n?'https://wa.me/'+n:'#contact'});
document.querySelectorAll('a[href*="facebook.com"]').forEach(a=>a.href=CONFIG.facebook);
