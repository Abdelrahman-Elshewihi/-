/* Liquid Glass layer (v31): طبقة إضافية فوق الموقع، مش بتلمس main.js ولا chat-widget.js */
(()=>{"use strict";
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches,D=document,root=D.documentElement;
/* 1) انكسار الحواف: Chromium فقط، الباقي بلور + إضاءة */
if(/Chrome\//.test(navigator.userAgent)){root.classList.add("rf");
const n=160,c=D.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d"),d=x.createImageData(n,n);
for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/(n-1)*2-1,v=j/(n-1)*2-1,r=Math.pow(Math.pow(Math.abs(u),4)+Math.pow(Math.abs(v),4),.25)||1e-6,
t=Math.min(Math.max((r-.6)/.4,0),1),e=t*t*(3-2*t),k=(i+j*n)*4;d.data[k]=128+127*(-u/r*e);d.data[k+1]=128+127*(-v/r*e);d.data[k+2]=128;d.data[k+3]=255}
x.putImageData(d,0,0);
const s=D.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("width","0");s.setAttribute("height","0");s.style.cssText="position:absolute;pointer-events:none";
s.innerHTML=`<filter id="gl-rf" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="m" href="${c.toDataURL()}"/><feDisplacementMap in="SourceGraphic" in2="m" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter>`;
D.body.appendChild(s)}
/* 2) حقن طبقة اللمعان والحافة في العناصر الزجاجية (بما فيها اللي بيتعمل بالـ JS بعدين) */
const SEL=".navbar,.nav-btn,.nav-cta,.btn-primary,.btn-ghost,.contact-btn,.contact-panel,.proj-card,.chip,.filter-bar,.avatar-tag,.chat-fab,.chat-panel,.modal-close";
const skin=el=>{if(el.querySelector(":scope>.gl"))return;if(getComputedStyle(el).position==="static")el.style.position="relative";
const g=D.createElement("i");g.className="gl";g.setAttribute("aria-hidden","true");el.appendChild(g)};
const scan=r=>{(r.matches&&r.matches(SEL)?[r]:[]).concat([...r.querySelectorAll(SEL)]).forEach(skin)};
scan(D.body);let q=0;
new MutationObserver(m=>{if(q)return;q=requestAnimationFrame(()=>{q=0;m.forEach(r=>r.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))})}).observe(D.body,{childList:true,subtree:true});
/* 3) الضوء بيتبع الإصبع/الماوس: متغيّر واحد للحواف + نقطة لمعان لكل عنصر */
let px=0,py=0,pt=null,f=0;
addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY;pt=e.target;if(f)return;f=requestAnimationFrame(()=>{f=0;
root.style.setProperty("--gl-a",(120+px/innerWidth*140)+"deg");
const h=pt&&pt.closest&&pt.closest(SEL);if(h){const r=h.getBoundingClientRect();h.style.setProperty("--mx",((px-r.left)/r.width*100).toFixed(1)+"%");h.style.setProperty("--my",((py-r.top)/r.height*100).toFixed(1)+"%")}})},{passive:true});
/* 4) محرك spring واحد، بيشتغل بس وقت الحركة */
const S=[];let last=0,run=0;
const sp=(k,c)=>{const s={x:0,t:0,v:0,k:RM?900:k,c:RM?60:c};S.push(s);return s};
const go=()=>{if(run)return;run=1;last=performance.now();requestAnimationFrame(tick)};
function tick(n){const dt=Math.min((n-last)/1000,.034)/2;last=n;let a=0;
for(const s of S){if(Math.abs(s.x-s.t)<.05&&Math.abs(s.v)<.5){s.x=s.t;s.v=0;continue}a=1;for(let i=0;i<2;i++){s.v+=(-s.k*(s.x-s.t)-s.c*s.v)*dt;s.x+=s.v*dt}}
P.forEach(p=>p.put());run=a;if(a)requestAnimationFrame(tick)}
const P=[];
/* 5) مؤشر سائل: بيتمدّد ويتضغط حسب السرعة (nav-links و filter-bar) */
function pill(box,itemSel,hover){if(!box||box.querySelector(":scope>.gl-ind"))return;
const ind=D.createElement("i");ind.className="gl-ind";box.insertBefore(ind,box.firstChild);
const X=sp(210,18),W=sp(210,18);let first=1;
const put=()=>{const q=Math.min(Math.abs(X.v)/3500,.22);ind.style.width=W.x*(1+q)+"px";ind.style.transform=`translate3d(${X.x-W.x*q/2}px,0,0) scaleY(${1-q*.5})`};P.push({put});
const cur=()=>box.querySelector(itemSel+".active,"+itemSel+"[aria-selected=true]");
const to=a=>{if(!a){if(ind.classList.contains("on"))ind.classList.remove("on");return}
if(first){X.x=X.t=a.offsetLeft;W.x=W.t=a.offsetWidth;first=0;put()}else{X.t=a.offsetLeft;W.t=a.offsetWidth;go()}if(!ind.classList.contains("on"))ind.classList.add("on")};
box.addEventListener("pointerover",e=>{const a=e.target.closest(itemSel);if(a&&hover!==false)to(a)});
box.addEventListener("pointerleave",()=>to(cur()));
new MutationObserver(m=>{if(m.every(r=>r.target===ind))return;to(cur())}).observe(box,{attributes:true,subtree:true,attributeFilter:["class","aria-selected"]});
addEventListener("resize",()=>to(cur()));
setTimeout(()=>to(cur()),300);D.fonts&&D.fonts.ready.then(()=>to(cur()))}
const boot=()=>{pill(D.querySelector(".nav-links"),"a");pill(D.getElementById("filterBar"),".filter-btn",false)};
boot();new MutationObserver(()=>boot()).observe(D.body,{childList:true,subtree:true});
})();
