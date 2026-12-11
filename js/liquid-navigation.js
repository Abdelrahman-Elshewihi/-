/* =========================================================
   ELSHEWIHI — Signature Liquid Navigation
   Native pointer + RAF implementation; no extra dependencies.
========================================================= */
(function(){
  "use strict";
  const root=document.querySelector("[data-liquid-navigation]");
  if(!root) return;
  const track=root.querySelector(".liquid-nav__track");
  const thumb=root.querySelector(".liquid-nav__thumb");
  const shape=root.querySelector(".liquid-nav__drop");
  const items=[...root.querySelectorAll(".liquid-nav__link")];
  const ids=items.map(el=>el.getAttribute("href").slice(1));
  const sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  if(!track||!thumb||!shape||!sections.length) {root.hidden=true;return;}

  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse=window.matchMedia("(pointer: coarse)").matches;
  let anchors=[], trackRange=0, currentY=0, targetY=0, velocity=0, lastY=0, lastTime=0;
  let dragging=false, pointerId=null, raf=0, lastActive=-1, lastRipple=0, resizeObserver;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const maxScroll=()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight);

  function measure(){
    const rect=track.getBoundingClientRect();
    const thumbH=thumb.getBoundingClientRect().height||52;
    trackRange=Math.max(1,rect.height-thumbH);
    items.forEach((item,index)=>{ item.style.top=`${thumbH/2+(items.length<2?0:index/(items.length-1)*trackRange)}px`; });
    anchors=sections.map((section,index)=>{
      const top=section.getBoundingClientRect().top+window.scrollY-((index===0)?0:96);
      return clamp(top,0,maxScroll());
    });
    // Keep anchors monotonic if adjacent sections are unusually short.
    for(let i=1;i<anchors.length;i++) anchors[i]=Math.max(anchors[i],anchors[i-1]);
    syncFromScroll(true);
  }
  function scrollTo(y,immediate){
    const target=clamp(y,0,maxScroll());
    const engine=window.portfolioLenis;
    if(engine&&typeof engine.scrollTo==="function"){
      engine.scrollTo(target,immediate?{immediate:true,force:true}:{duration:.95,easing:t=>1-Math.pow(1-t,4),force:true});
    }else if(immediate){window.scrollTo(0,target);}
    else{window.scrollTo({top:target,behavior:reduceMotion.matches?"auto":"smooth"});}
  }
  function interpolateScroll(progress){
    if(anchors.length===1)return anchors[0]||0;
    const scaled=clamp(progress,0,1)*(anchors.length-1),i=Math.min(anchors.length-2,Math.floor(scaled));
    const f=scaled-i;return anchors[i]+(anchors[i+1]-anchors[i])*f;
  }
  function progressFromScroll(y){
    if(anchors.length===1)return 0;
    for(let i=0;i<anchors.length-1;i++){
      if(y<=anchors[i+1]){
        const span=Math.max(1,anchors[i+1]-anchors[i]);
        return (i+clamp((y-anchors[i])/span,0,1))/(anchors.length-1);
      }
    }
    return 1;
  }
  function setActive(y){
    let active=0;
    anchors.forEach((anchor,i)=>{if(y>=anchor-36)active=i;});
    if(active===lastActive)return;
    lastActive=active;
    items.forEach((item,i)=>{
      if(i===active)item.setAttribute("aria-current","location");
      else item.removeAttribute("aria-current");
    });
  }
  function syncFromScroll(immediate){
    if(dragging)return;
    const p=progressFromScroll(window.scrollY||window.pageYOffset||0);
    targetY=p*trackRange;
    setActive(window.scrollY||window.pageYOffset||0);
    if(immediate){currentY=targetY;render(0);}
    else startLoop();
  }
  function render(dt){
    const delta=targetY-currentY;
    if(reduceMotion.matches){currentY=targetY;velocity=0;}
    else{
      const stiffness=dragging?.42:.22;
      currentY+=delta*(1-Math.pow(1-stiffness,Math.max(1,dt/16.67)));
      velocity=delta;
    }
    currentY=clamp(currentY,0,trackRange);
    thumb.style.transform=`translate3d(0,${currentY}px,0)`;
    thumb.setAttribute("aria-valuenow",String(Math.round(trackRange?currentY/trackRange*100:0)));
    const speed=clamp(Math.abs(velocity)/18,0,1);
    const stretch=1+speed*.22;
    const direction=velocity>=0?1:-1;
    shape.style.transform=`scale(${1-speed*.07},${stretch}) rotate(${direction*speed*2.5}deg)`;
    if(Math.abs(targetY-currentY)<.12&&!dragging){currentY=targetY;thumb.style.transform=`translate3d(0,${currentY}px,0)`;velocity*=.7;return false;}
    return true;
  }
  function startLoop(){if(raf||reduceMotion.matches)return;lastTime=0;raf=requestAnimationFrame(loop);}
  function loop(time){
    const dt=lastTime?Math.min(32,time-lastTime):16.67;lastTime=time;
    if(render(dt))raf=requestAnimationFrame(loop);else raf=0;
  }
  function ripple(){
    const now=performance.now();if(now-lastRipple<220)return;lastRipple=now;
    root.classList.remove("is-arriving");void root.offsetWidth;root.classList.add("is-arriving");
    window.setTimeout(()=>root.classList.remove("is-arriving"),680);
  }
  function progressFromPointer(clientY){
    const rect=track.getBoundingClientRect();
    const thumbH=thumb.getBoundingClientRect().height||52;
    return clamp((clientY-rect.top-thumbH/2)/trackRange,0,1);
  }
  function onPointerDown(event){
    if(event.button!==undefined&&event.button!==0)return;
    dragging=true;pointerId=event.pointerId;root.classList.add("is-dragging");
    thumb.setPointerCapture?.(pointerId);
    const p=progressFromPointer(event.clientY);targetY=p*trackRange;currentY=targetY;
    scrollTo(interpolateScroll(p),true);render(16.67);
    event.preventDefault();
  }
  function onPointerMove(event){
    if(!dragging||event.pointerId!==pointerId)return;
    const p=progressFromPointer(event.clientY);targetY=p*trackRange;currentY=targetY;
    scrollTo(interpolateScroll(p),true);
    setActive(interpolateScroll(p));render(16.67);event.preventDefault();
  }
  function onPointerUp(event){
    if(!dragging||event.pointerId!==pointerId)return;
    dragging=false;pointerId=null;root.classList.remove("is-dragging");
    syncFromScroll(true);ripple();
  }
  thumb.addEventListener("pointerdown",onPointerDown);
  thumb.addEventListener("pointermove",onPointerMove);
  thumb.addEventListener("pointerup",onPointerUp);
  thumb.addEventListener("pointercancel",onPointerUp);
  thumb.addEventListener("lostpointercapture",onPointerUp);

  items.forEach((item,index)=>{
    item.addEventListener("click",event=>{
      event.preventDefault();
      const target=anchors[index]??sections[index].offsetTop;
      targetY=(index/Math.max(1,sections.length-1))*trackRange;startLoop();
      scrollTo(target,false);ripple();
    });
  });
  thumb.addEventListener("keydown",event=>{
    if(!["ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(event.key))return;
    event.preventDefault();
    const p=progressFromScroll(window.scrollY||0);let index=Math.round(p*(sections.length-1));
    if(event.key==="ArrowUp"||event.key==="PageUp")index--;
    if(event.key==="ArrowDown"||event.key==="PageDown")index++;
    if(event.key==="Home")index=0;if(event.key==="End")index=sections.length-1;
    index=clamp(index,0,sections.length-1);items[index].click();
  });

  let scrollTick=false;
  window.addEventListener("scroll",()=>{
    if(scrollTick)return;scrollTick=true;
    requestAnimationFrame(()=>{scrollTick=false;syncFromScroll(false);});
  },{passive:true});
  window.addEventListener("resize",()=>{measure();},{passive:true});
  window.addEventListener("load",measure,{once:true});
  if("ResizeObserver" in window){resizeObserver=new ResizeObserver(()=>measure());resizeObserver.observe(document.documentElement);}
  if(reduceMotion.addEventListener)reduceMotion.addEventListener("change",()=>syncFromScroll(true));

  // Keep labels localized with the site's existing language toggle.
  const languageObserver=new MutationObserver(()=>{
    const lang=document.documentElement.lang||"ar";
    items.forEach(item=>{const label=item.querySelector(".liquid-nav__label");if(label)label.textContent=item.dataset[lang]||item.dataset.ar||label.textContent;});
  });
  languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  const initialLang=document.documentElement.lang||"ar";
  items.forEach(item=>{const label=item.querySelector(".liquid-nav__label");if(label)label.textContent=item.dataset[initialLang]||item.dataset.ar||label.textContent;});
  measure();
  // Expose a tiny refresh hook for pages that load dynamic content.
  window.refreshLiquidNavigation=measure;
  window.addEventListener("pagehide",()=>{if(raf)cancelAnimationFrame(raf);resizeObserver?.disconnect();languageObserver.disconnect();});
})();
