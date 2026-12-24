// Maximum modern animation, buttery smooth: GPU transform/opacity only, rAF-throttled.
(function(){
"use strict";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;

// Header + scroll progress (rAF throttle)
const header=document.querySelector(".header"), progress=document.querySelector(".progress");
let ticking=false;
function onScroll(){
  if(ticking) return; ticking=true;
  requestAnimationFrame(()=>{
    const y=scrollY, h=document.documentElement.scrollHeight-innerHeight;
    header.classList.toggle("scrolled", y>30);
    progress.style.transform=`scaleX(${h>0?y/h:0})`;
    ticking=false;
  });
}
addEventListener("scroll",onScroll,{passive:true}); onScroll();

// Mobile menu
const btn=document.getElementById("menuBtn"), nav=document.getElementById("nav");
btn.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  btn.classList.toggle("open",open);
  btn.setAttribute("aria-expanded",open);
  btn.setAttribute("aria-label",open?"Close menu":"Open menu");
});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");btn.classList.remove("open");btn.setAttribute("aria-expanded","false")}));

// Scroll reveal (stagger via CSS nth-child delays)
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add("inview");io.unobserve(e.target)}
}),{threshold:.14,rootMargin:"0px 0px -6% 0px"});
document.querySelectorAll(".reveal,.bars").forEach(el=>io.observe(el));

// Animated counters — real numbers only, easeOutExpo, once
function animateCounter(el){
  const target=parseFloat(el.dataset.counter), dec=parseInt(el.dataset.decimals||"0",10);
  if(reduced){el.textContent=target.toLocaleString("en-IN",{minimumFractionDigits:dec,maximumFractionDigits:dec});return}
  const dur=1800, start=performance.now();
  (function frame(now){
    const p=Math.min((now-start)/dur,1), eased=1-Math.pow(2,-10*p);
    el.textContent=(target*eased).toLocaleString("en-IN",{minimumFractionDigits:dec,maximumFractionDigits:dec});
    if(p<1) requestAnimationFrame(frame);
  })(start);
}
const cio=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){animateCounter(e.target);cio.unobserve(e.target)}
}),{threshold:.5});
document.querySelectorAll("[data-counter]").forEach(el=>cio.observe(el));

// Magnetic buttons + custom cursor (desktop fine-pointer only, mobile-safe)
if(fine && !reduced){
  document.querySelectorAll(".magnetic").forEach(el=>{
    el.addEventListener("pointermove",e=>{
      const r=el.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
      el.style.transform=`translate3d(${x*.18}px,${y*.28}px,0)`;
    });
    el.addEventListener("pointerleave",()=>{el.style.transform=""});
  });
  const cursor=document.querySelector(".cursor");
  let cx=innerWidth/2, cy=innerHeight/2, tx=cx, ty=cy;
  addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;cursor.classList.add("on")},{passive:true});
  (function loop(){
    cx+=(tx-cx)*.16; cy+=(ty-cy)*.16; // lerp = buttery lag
    cursor.style.left=cx+"px"; cursor.style.top=cy+"px";
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll("a,button,summary").forEach(el=>{
    el.addEventListener("pointerenter",()=>cursor.classList.add("grow"));
    el.addEventListener("pointerleave",()=>cursor.classList.remove("grow"));
  });
  // Restrained hero parallax (transform only, rAF)
  const card=document.querySelector(".hero-card");
  let px=0,py=0,raf=null;
  document.querySelector(".hero").addEventListener("pointermove",e=>{
    px=(e.clientX/innerWidth-.5)*10; py=(e.clientY/innerHeight-.5)*8;
    if(!raf) raf=requestAnimationFrame(()=>{card.style.translate=`${px}px ${py}px`;raf=null});
  },{passive:true});
}

// Prepare-your-call chips (no data leaves the page — call-first honesty)
const tips={
  "Tooth pain":"Tell the clinic: where the pain is, since when, and whether it hurts on biting or with hot/cold.",
  "Missing tooth":"Tell the clinic: which tooth is missing, since when, and whether you want a fixed option like an implant.",
  "Cleaning":"Tell the clinic: when your last cleaning was, and any bleeding gums or sensitivity.",
  "Something else":"Tell the clinic: your concern in one line, since when, and your preferred time today."
};
const out=document.getElementById("prepareText");
document.querySelectorAll(".chip-btn").forEach(chip=>{
  chip.addEventListener("click",()=>{
    document.querySelectorAll(".chip-btn").forEach(c=>c.classList.remove("active"));
    chip.classList.add("active");
    out.textContent=tips[chip.textContent.trim()]||tips["Something else"];
  });
});
})();
