import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource-variable/anek-devanagari';
import './style.css';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const stage=document.querySelector('#stage'),story=document.querySelector('#story'),frames=[...document.querySelectorAll('.frame')],reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:767px)').matches;
const state={time:0},total=mobile?4.0:5.0,durations=mobile?[.8,1.1,1.1,1]:[1,1.5,1.5,1];
let cinema,tl,lenis,raf,staticObserver,scrollStart=0,scrollEnd=0,stageVisible=true,started=performance.now(),lastT=-1,activeScene=-1;
const progress=document.querySelector('.progress i'),second=document.querySelector('.second'),heroCopy=document.querySelector('.hero-copy'),revealCopy=document.querySelector('.reveal-copy'),productCopy=document.querySelector('.product-copy');
const clamp=x=>Math.max(0,Math.min(1,x));const smooth=(a,b,x)=>{let y=clamp((x-a)/(b-a));return y*y*(3-2*y)};
const rail=[...document.querySelectorAll('.story-rail a')];
function setRail(scene){rail.forEach((a,i)=>i===scene?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'))}
function ui(t){
  const scene=t<.96?0:t<2.18?1:t<3.13?2:3;
  if(activeScene!==scene){activeScene=scene;setRail(scene);frames.forEach((f,i)=>{let is=scene===i;f.classList.toggle('active',is);f.inert=!is;f.setAttribute('aria-hidden',String(!is))});}
  stage.style.setProperty('--reveal',String(smooth(2.48,2.74,t)*(1-smooth(2.99,3.28,t))));
  stage.style.setProperty('--light-x',(50-23*smooth(2.77,2.95,t))+'%');
  stage.style.setProperty('--shop-light',String(smooth(3.04,3.45,t)));
  const heroAlpha=1-smooth(.63,.95,t);heroCopy.style.opacity=heroAlpha;second.style.opacity=1-smooth(.04,.38,t);
  frames[1].querySelector('.yantra-copy').style.opacity=smooth(.95,1.15,t)*(1-smooth(2.01,2.25,t));
  revealCopy.style.opacity=smooth(2.80,2.95,t)*(1-smooth(3.04,3.18,t));
  productCopy.style.opacity=smooth(3.61,3.86,t);
  progress.style.width=(tl?.scrollTrigger?.progress??0)*100+'%';
}
function observeStatic(){
  staticObserver?.disconnect();
  staticObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)setRail(frames.indexOf(e.target))},{rootMargin:'-38% 0px -38% 0px'});
  frames.forEach(f=>staticObserver.observe(f));
}
function staticMode(){
  cancelAnimationFrame(raf);tl?.scrollTrigger?.kill();tl?.kill();lenis?.destroy();cinema?.dispose();document.body.classList.remove('animated');document.body.classList.add('static');
  frames.forEach(f=>{f.inert=false;f.removeAttribute('aria-hidden');f.style.opacity='';f.style.visibility=''});[heroCopy,second,revealCopy,productCopy,frames[1].querySelector('.yantra-copy')].forEach(e=>e.style.opacity='');observeStatic();
}
function jump(n){
  const targets={offering:0,yantra:1.78,bindi:2.97,shop:3.96};
  if(document.body.classList.contains('animated')&&tl){
    const t=targets[n]??0,i=Math.min(3,Math.floor(t));
    const fraction=(durations.slice(0,i).reduce((a,b)=>a+b,0)+durations[i]*(t-i))/total;
    const y=scrollStart+(scrollEnd-scrollStart)*fraction;
    lenis?lenis.scrollTo(y,{immediate:true,force:true}):window.scrollTo(0,y);ScrollTrigger.update();
  }else document.getElementById(n)?.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
}
document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();jump(a.dataset.jump)}));
async function init(){
  if(reduce.matches){staticMode();return}
  try{
    const {createCinema}=await import('./cinema.js');cinema=await createCinema(document.querySelector('#world'),mobile);
    staticObserver?.disconnect();document.body.classList.add('animated');document.body.classList.remove('static');
    if(!mobile&&matchMedia('(pointer:fine)').matches){lenis=new Lenis({smoothWheel:true,autoRaf:false});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis?.raf(t*1000));gsap.ticker.lagSmoothing(0)}
    tl=gsap.timeline({scrollTrigger:{trigger:story,start:'top top',end:()=>'+='+Math.round(stage.clientHeight*total),pin:stage,scrub:true,anticipatePin:1,invalidateOnRefresh:true,onRefresh:self=>{scrollStart=self.start;scrollEnd=self.end;cinema.resize();},onUpdate:()=>ui(state.time)}});
    durations.forEach((duration,i)=>tl.to(state,{time:i+1,duration,ease:'none'}));
    ScrollTrigger.refresh();ui(state.time);started=performance.now();
    const watch=new IntersectionObserver(e=>stageVisible=e[0].isIntersecting);watch.observe(stage);
    function tick(now){raf=requestAnimationFrame(tick);if(document.hidden||!stageVisible)return;const t=state.time,open=t>.04?1:smooth(0,2,(now-started)/1000);if(t!==lastT||t<.65||(!mobile&&t>3.72)){cinema.draw(t,(now-started)/1000,open);ui(t);lastT=t}}
    raf=requestAnimationFrame(tick);
    window.addEventListener('resize',()=>cinema?.resize(),{passive:true});
  }catch(err){console.warn('Still version:',err);staticMode()}
}
window.addEventListener('cinema-failed',staticMode);reduce.addEventListener('change',()=>{if(reduce.matches)staticMode();else location.reload()});
const wa=msg=>'https://wa.me/919286156600?text='+encodeURIComponent(msg),price=n=>'₹'+n.toLocaleString('en-IN');
const message='Namaste Priyanka ji, I would like to order Kamakhya Sindoor (₹11,000). Please share payment and delivery details.\n\nName:\nDelivery address:\nPhone:';
document.querySelectorAll('.order').forEach(a=>a.href=wa(message));
let quantity=0;try{quantity=Math.max(0,Math.min(99,parseInt(localStorage.getItem('priyanka-thali')||'0',10)||0))}catch{}
const thali=document.querySelector('#thali'),details=document.querySelector('#details'),content=document.querySelector('#thali-content');
function renderThali(){
  document.body.dataset.thaliEmpty=String(quantity===0);document.querySelectorAll('.count').forEach(e=>e.textContent=quantity);
  try{localStorage.setItem('priyanka-thali',String(quantity))}catch{}
  content.innerHTML=quantity?'<div class="item"><img src="/assets/kamakhya.webp" alt=""><div><strong>Kamakhya Sindoor</strong><p>₹11,000</p><div class="quantity"><button data-change="-1" aria-label="Decrease quantity">−</button><span>'+quantity+'</span><button data-change="1" aria-label="Increase quantity">+</button><button data-remove>Remove</button></div></div></div><div class="total"><span>Total</span><span>'+price(quantity*11000)+'</span></div><p>Delivery and payment are confirmed personally on WhatsApp.</p><a class="primary" target="_blank" rel="noopener" href="'+wa('Namaste Priyanka ji, I would like to order:\n'+quantity+' x Kamakhya Sindoor ('+price(quantity*11000)+')\nTotal: '+price(quantity*11000)+'\nPlease share payment and delivery details.\n\nName:\nDelivery address:\nPhone:')+'">Send order on WhatsApp</a>':'<p>Your thali is empty.</p><button class="text-link" data-to-shop>Shop sacred products</button>';
}
function openDialog(d){lenis?.stop();d.showModal()}
document.querySelectorAll('.thali-trigger').forEach(b=>b.addEventListener('click',()=>openDialog(thali)));
document.querySelector('#details-open').addEventListener('click',()=>openDialog(details));
document.querySelector('#add').addEventListener('click',()=>{
  if(quantity>=99)return;
  quantity++;renderThali();document.querySelector('#thali-status').textContent=quantity+' in your thali';
  if(reduce.matches)return;
  const end=document.querySelector(mobile?'.mobile-nav .thali-trigger':'.desktop-thali'),r=end.getBoundingClientRect();
  const img=document.createElement('img');img.className='add-flight';img.src='/assets/kamakhya.webp';img.alt='';
  const from=mobile?{x:innerWidth/2,y:innerHeight*.35}:{x:innerWidth*.27,y:innerHeight*.48};
  document.body.append(img);
  gsap.set(img,{left:from.x-35,top:from.y-35,scale:1.1,opacity:1});
  gsap.to(img,{x:r.left+r.width/2-from.x,y:r.top+r.height/2-from.y,scale:.16,opacity:.25,duration:.70,ease:'power2.inOut',onComplete:()=>{img.remove();gsap.fromTo(end.querySelector('.count'),{scale:1.45},{scale:1,duration:.30,ease:'back.out(2)'})}});
});
content.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-change'))quantity=Math.max(0,Math.min(99,quantity+Number(b.dataset.change)));if(b.hasAttribute('data-remove'))quantity=0;if(b.hasAttribute('data-to-shop')){thali.close();jump('shop')}renderThali()});
for(const d of [thali,details]){d.querySelector('.close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>lenis?.start())}
renderThali();
document.body.classList.add('static');
observeStatic();init();
