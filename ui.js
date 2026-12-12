(()=>{'use strict';
const bar=document.getElementById('scroll-progress'),links=[...document.querySelectorAll('.nav a')];
const upd=()=>{const h=document.documentElement;bar.style.transform='scaleX('+h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)+')';};
addEventListener('scroll',upd,{passive:true});upd();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
links.forEach(a=>a.getAttribute('href')==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(s=>io.observe(s));})();
