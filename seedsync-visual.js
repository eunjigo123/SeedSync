/* Decorative interactions only; never intercept wheel, touch, navigation or form events. */
(() => {
  "use strict";
  const ready = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const hero = document.querySelector("#hero.showcase-hero");
    if (hero) {
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns,"svg");
      svg.setAttribute("viewBox","0 0 480 480");
      svg.setAttribute("class","ss-hero-graphic");
      svg.setAttribute("aria-hidden","true");
      svg.setAttribute("focusable","false");
      const make = (tag, attrs, parent = svg) => {
        const el = document.createElementNS(ns,tag);
        Object.entries(attrs).forEach(([key,value]) => el.setAttribute(key,String(value)));
        parent.appendChild(el);
        return el;
      };
      const rings = make("g",{fill:"none",stroke:"currentColor","stroke-width":1});
      [94,142,192,216].forEach((r,i)=>make("circle",{cx:240,cy:240,r,opacity:i===2?.6:.24},rings));
      make("path",{d:"M240 14V466 M14 240H466",stroke:"currentColor","stroke-dasharray":"3 9",opacity:.26});
      const outer = make("g",{class:"ss-orbit",fill:"none",stroke:"currentColor"});
      make("circle",{cx:240,cy:240,r:192,"stroke-width":2,"stroke-dasharray":"110 1096","stroke-linecap":"round"},outer);
      make("circle",{cx:432,cy:240,r:5,fill:"#a3e8ba",stroke:"none"},outer);
      const inner = make("g",{class:"ss-orbit-back",fill:"none",stroke:"currentColor"});
      make("circle",{cx:240,cy:240,r:142,"stroke-width":2,"stroke-dasharray":"72 820","stroke-linecap":"round"},inner);
      make("circle",{cx:240,cy:98,r:4,fill:"#35aed1",stroke:"none"},inner);
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24, r=i%4===0?203:209;
        make("line",{x1:240+r*Math.cos(a),y1:240+r*Math.sin(a),x2:240+216*Math.cos(a),y2:240+216*Math.sin(a),stroke:"currentColor",opacity:i%4===0?.65:.2});
      }

      // Multi-layer instrument geometry; no simulated measurements or additional copy.
      const arc=(r,start,end)=>{
        const pt=a=>[240+r*Math.cos(a*Math.PI/180),240+r*Math.sin(a*Math.PI/180)];
        const a=pt(start),b=pt(end);
        return "M"+a.join(" ")+" A"+r+" "+r+" 0 "+(end-start>180?1:0)+" 1 "+b.join(" ");
      };
      const keyline=make("g",{fill:"none",stroke:"#124e5a","stroke-width":3,opacity:.5});
      [71,115,165,225].forEach(r=>make("circle",{cx:240,cy:240,r},keyline));
      const luminous=make("g",{fill:"none",stroke:"#affff0","stroke-width":1.6,opacity:.84});
      [71,115,165,225].forEach(r=>make("circle",{cx:240,cy:240,r},luminous));
      const fast=make("g",{class:"ss-hud-fast",fill:"none","stroke-linecap":"round"});
      [[225,-84,-26],[225,32,79],[225,128,194],[165,-120,-20],[165,65,130]].forEach(([r,a,z],i)=>{
        make("path",{d:arc(r,a,z),stroke:"#0c6370","stroke-width":7,opacity:.65},fast);
        make("path",{d:arc(r,a,z),stroke:i%2?"#76ffd4":"#73f0ff","stroke-width":3.5},fast);
      });
      const slow=make("g",{class:"ss-hud-slow",fill:"none",stroke:"#aaffdf"});
      [0,90,180,270].forEach((a,i)=>{
        make("path",{d:arc(115,a+8,a+65),"stroke-width":5,opacity:.7},slow);
        const rad=(a+45)*Math.PI/180;
        make("rect",{x:240+165*Math.cos(rad)-4,y:240+165*Math.sin(rad)-4,width:8,height:8,rx:2,fill:i%2?"#b7fa87":"#48e7ff",stroke:"#176a70","stroke-width":1},slow);
      });
      for(let i=0;i<72;i++){
        const a=i*Math.PI/36,rr=i%6===0?216:220;
        make("line",{x1:240+rr*Math.cos(a),y1:240+rr*Math.sin(a),x2:240+230*Math.cos(a),y2:240+230*Math.sin(a),stroke:i%6===0?"#d6ffb6":"#a1fff1","stroke-width":i%6===0?2.4:1,opacity:i%6===0?.95:.48},luminous);
      }
      const sweep=make("g",{class:"ss-hud-sweep",fill:"none"});
      make("path",{d:"M240 240 L240 15 A225 225 0 0 1 302 24 Z",fill:"#67f6dc",opacity:.15},sweep);
      make("path",{d:"M240 240 L240 15",stroke:"#8fffe5","stroke-width":1.8,opacity:.8},sweep);
      const pulse=make("g",{class:"ss-hud-pulse",fill:"none",stroke:"#aaffdf"});
      make("circle",{cx:240,cy:240,r:53,"stroke-width":1.8,"stroke-dasharray":"6 8"},pulse);
      make("circle",{cx:240,cy:240,r:13,"stroke-width":2},pulse);
      make("path",{d:"M240 213V233 M240 247V267 M213 240H233 M247 240H267","stroke-width":2},pulse);
      make("circle",{cx:240,cy:240,r:232,fill:"none",stroke:"#d8ffad","stroke-width":3,"stroke-linecap":"round","pathLength":100,"stroke-dasharray":"100","stroke-dashoffset":100,class:"ss-hud-progress",transform:"rotate(-90 240 240)"});
      hero.appendChild(svg);
      [hero,document.querySelector("#middle-scene")].filter(Boolean).forEach(section=>{
        const frame=document.createElement("div");
        frame.className="ss-scene-frame";
        frame.setAttribute("aria-hidden","true");
        section.appendChild(frame);
      });

    }
    if(fine.matches&&!reduced.matches){
      document.querySelectorAll("#products .configuration-choice,#growers .growers-offer,.detail-card,.detail-price-panel").forEach(el=>{
        el.classList.add("ss-spotlight");
        el.addEventListener("pointermove",event=>{
          const rect=el.getBoundingClientRect();
          el.style.setProperty("--ss-x",(event.clientX-rect.left)+"px");
          el.style.setProperty("--ss-y",(event.clientY-rect.top)+"px");
        },{passive:true});
      });
    }
    if(!reduced.matches&&document.body.classList.contains("detail-body")){
      document.querySelectorAll(".detail-hero-grid,.detail-contact-page > .detail-shell > h1").forEach(el=>el.classList.add("ss-detail-enter"));
    }
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});
  else ready();
})();

/* Daylight interaction edition: native cursor + bounded neon particles, no input interception. */
(() => {
 "use strict";
 const init=()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  const hero=document.querySelector("#hero .ss-hero-graphic");
  const auroras=Array.from(document.querySelectorAll("#problem,#products,.crop-section.equipment,#growers,#premium-feature,#crop-data,#field-stories,.detail-hero,.detail-section.dark"));
  if("IntersectionObserver" in window){
   const observer=new IntersectionObserver(entries=>{
    entries.forEach(e=>e.target.classList.toggle("ss-aurora-live",e.isIntersecting&&!reduced.matches));
   },{rootMargin:"-12% 0px -12% 0px",threshold:0});
   auroras.forEach(el=>observer.observe(el));
   const change=()=>{if(reduced.matches)auroras.forEach(el=>el.classList.remove("ss-aurora-live"));else auroras.forEach(el=>{observer.unobserve(el);observer.observe(el);});};
   if(reduced.addEventListener)reduced.addEventListener("change",change);
  }
  if(!fine.matches||reduced.matches)return;
  const canvas=document.createElement("canvas");
  canvas.className="ss-cursor-fx";canvas.setAttribute("aria-hidden","true");
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  document.body.append(canvas);
  let w=0,h=0,dpr=1,x=0,y=0,rx=0,ry=0,seen=false,inside=false,hover=false,raf=0,last=0,lastMove=0;
  const particles=[],ripples=[];
  const palette=["#76ffd4","#48e7ff","#b7fa87"];
  const resize=()=>{w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();window.addEventListener("resize",resize,{passive:true});
  const schedule=()=>{if(!raf&&!document.hidden&&!reduced.matches&&fine.matches)raf=requestAnimationFrame(draw);};
  function reset(){
   inside=false;seen=false;particles.length=0;ripples.length=0;
   if(raf)cancelAnimationFrame(raf);raf=0;last=0;ctx.clearRect(0,0,w,h);
   if(hero){hero.style.removeProperty("--ss-dx");hero.style.removeProperty("--ss-dy");}
  }
  const move=e=>{
   if(e.pointerType==="touch"||reduced.matches||!fine.matches)return;
   const nx=e.clientX,ny=e.clientY,now=performance.now();
   if(!inside||!seen){rx=nx;ry=ny;seen=true;}
   else if(now-lastMove>13&&Math.hypot(nx-x,ny-y)>5){
    particles.push({x:nx,y:ny,vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,age:0,life:420+Math.random()*200,c:palette[particles.length%3],r:1.2+Math.random()*1.7});
    if(particles.length>32)particles.shift();
    lastMove=now;
   }
   x=nx;y=ny;inside=true;
   hover=!!(e.target instanceof Element&&e.target.closest("a,button,summary,input,select,textarea"));
   if(hero){
    const rect=hero.getBoundingClientRect();
    if(rect.bottom>0&&rect.top<h){
     hero.style.setProperty("--ss-dx",((x/w-.5)*38).toFixed(1)+"px");
     hero.style.setProperty("--ss-dy",((y/h-.5)*25).toFixed(1)+"px");
    }
   }
   schedule();
  };
  const press=e=>{
   if(e.pointerType==="touch"||reduced.matches||!fine.matches)return;
   ripples.push({x:e.clientX,y:e.clientY,age:0});
   for(let i=0;i<10;i++){const a=i*Math.PI/5;particles.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*1.8,vy:Math.sin(a)*1.8,age:0,life:500,c:palette[i%3],r:2.3});}
   while(particles.length>40)particles.shift();
   if(ripples.length>5)ripples.shift();schedule();
  };
  function draw(t){
   raf=0;if(document.hidden||reduced.matches||!fine.matches){reset();return;}
   const dt=last?Math.min(40,t-last):16;last=t;
   ctx.clearRect(0,0,w,h);
   if(inside){
    const ease=1-Math.pow(.78,dt/16);rx+=(x-rx)*ease;ry+=(y-ry)*ease;
    const radius=hover?21:12;
    ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle="#48e7ff";ctx.lineWidth=1.3;ctx.shadowColor="#28dcca";ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(rx,ry,radius,0,Math.PI*2);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle="#146d78";ctx.globalAlpha=.3;ctx.lineWidth=.7;
    ctx.beginPath();ctx.arc(rx,ry,radius+3,0,Math.PI*2);ctx.stroke();ctx.restore();
   }
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue;}
    p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;
    const a=1-p.age/p.life;ctx.save();ctx.globalAlpha=a*.75;ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=7;ctx.beginPath();ctx.arc(p.x,p.y,p.r*a+.5,0,Math.PI*2);ctx.fill();ctx.restore();
   }
   for(let i=ripples.length-1;i>=0;i--){
    const p=ripples[i];p.age+=dt;if(p.age>=480){ripples.splice(i,1);continue;}
    const a=p.age/480;ctx.save();ctx.globalAlpha=(1-a)*.8;ctx.strokeStyle="#24c9ba";ctx.shadowColor="#48e7ff";ctx.shadowBlur=10;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,9+48*a,0,Math.PI*2);ctx.stroke();ctx.restore();
   }
   if(particles.length||ripples.length||(inside&&Math.hypot(x-rx,y-ry)>.2))schedule();else last=0;
  }
  document.addEventListener("pointermove",move,{passive:true});
  document.addEventListener("pointerdown",press,{passive:true});
  document.documentElement.addEventListener("pointerleave",reset,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)reset();});
  window.addEventListener("blur",reset);
  if(reduced.addEventListener)reduced.addEventListener("change",reset);
  if(fine.addEventListener)fine.addEventListener("change",reset);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

/* Kinetic edition: chapter jump navigation, scroll-linked progress, and bounded hover effects. */
(() => {
 "use strict";
 const init=()=>{
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  const sections=[...document.querySelectorAll("main#home section")].filter(el=>!el.parentElement.closest("section"));
  if(sections.length){
   const header=document.querySelector("#header");
   const nav=document.createElement("nav");nav.className="ss-section-rail ss-chapter-nav";nav.setAttribute("aria-label","페이지 섹션 이동");
   const meter=document.createElement("div");meter.className="ss-chapter-meter";meter.setAttribute("aria-hidden","true");
   const count=document.createElement("b"),track=document.createElement("span"),fill=document.createElement("i");track.append(fill);meter.append(count,track);
   const pad=n=>String(n).padStart(2,"0");
   const wrapper=el=>el.parentElement.matches(".scroll-hold-track,.research-hold,.pathways-hold")?el.parentElement:el;
   const labels=sections.map(el=>(el.querySelector("h1,h2")?.textContent||el.getAttribute("aria-label")||"").replace(/\s+/g," ").trim());
   const buttons=sections.map((el,i)=>{
    const button=document.createElement("button");button.type="button";button.textContent=pad(i+1);
    const label=labels[i]||("섹션 "+pad(i+1));button.setAttribute("aria-label",label+" 이동");
    const tip=document.createElement("span");tip.className="ss-chapter-tip";tip.setAttribute("aria-hidden","true");tip.textContent=label;button.append(tip);
    button.addEventListener("click",()=>{
     const top=wrapper(el).getBoundingClientRect().top+window.scrollY;
     const offset=header?.getBoundingClientRect().height||70;
     window.scrollTo({top:Math.max(0,top-offset),behavior:reduced.matches?"instant":"smooth"});
    });
    nav.append(button);return button;
   });
   document.body.append(nav,meter);
   let pending=false,active=-1;
   const update=()=>{
    pending=false;
    const headerH=header?.getBoundingClientRect().height||70;
    const scroll=window.scrollY;
    const point=scroll+headerH+Math.max(0,(innerHeight-headerH)*.32);
    const starts=sections.map(el=>wrapper(el).getBoundingClientRect().top+scroll);
    let next=0;for(let i=0;i<starts.length;i++){if(starts[i]<=point)next=i;}
    const end=next+1<starts.length?starts[next+1]:starts[next]+wrapper(sections[next]).offsetHeight;
    const frac=Math.max(0,Math.min(1,(scroll+headerH-starts[next])/Math.max(1,end-starts[next])));
    if(next!==active){buttons.forEach((button,i)=>{if(i===next)button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");button.style.setProperty("--ss-step","0");});active=next;count.textContent=pad(next+1)+" / "+pad(sections.length);}
    buttons[next].style.setProperty("--ss-step",frac.toFixed(3));
    const whole=Math.max(0,Math.min(1,scroll/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    meter.style.setProperty("--ss-page",whole.toFixed(4));
    meter.hidden=!!document.querySelector("dialog[open]")||document.body.classList.contains("menu-open");
    const ring=document.querySelector(".ss-hud-progress");
    if(ring)ring.setAttribute("stroke-dashoffset",String(100-100*Math.max(.08,Math.min(1,frac||whole))));
   };
   const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(update);}};
   addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});addEventListener("load",schedule,{once:true});
   const stateObserver=new MutationObserver(schedule);
   stateObserver.observe(document.body,{attributes:true,attributeFilter:["class"]});
   document.querySelectorAll("dialog").forEach(el=>stateObserver.observe(el,{attributes:true,attributeFilter:["open"]}));
   schedule();
   if("IntersectionObserver" in window&&!reduced.matches){
    const seen=new WeakSet();
    const watcher=new IntersectionObserver(entries=>{
     for(const entry of entries){
      if(!entry.isIntersecting||seen.has(entry.target))continue;
      seen.add(entry.target);watcher.unobserve(entry.target);
      if(reduced.matches)continue;
      const el=entry.target;
      const items=[...el.querySelectorAll(".why-now-kicker,.configuration-eyebrow,.growers-eyebrow,.pathways-overline,.section-kicker,.crop-research-panel-head,.configuration-tray,.growers-offer-label")].slice(0,5);
      items.forEach((item,i)=>{item.style.setProperty("--ss-enter-delay",i*80+"ms");item.classList.add("ss-kinetic-enter");item.addEventListener("animationend",()=>item.classList.remove("ss-kinetic-enter"),{once:true});});
     }
    },{rootMargin:"-12% 0px -12% 0px",threshold:.1});
    sections.forEach(el=>watcher.observe(el));
   }
  }
  if(!fine.matches||reduced.matches)return;
  const magnets=document.querySelectorAll(".header-actions .contact-link,.showcase-last-button-primary,.detail-button,.detail-contact");
  magnets.forEach(el=>{
   el.classList.add("ss-magnetic");
   const reset=()=>{el.style.setProperty("--ss-mx","0px");el.style.setProperty("--ss-my","0px");};
   el.addEventListener("pointermove",e=>{
    if(reduced.matches||!fine.matches||e.pointerType==="touch")return;
    const r=el.getBoundingClientRect();const x=Math.max(-5,Math.min(5,(e.clientX-r.left-r.width/2)*.085));const y=Math.max(-4,Math.min(4,(e.clientY-r.top-r.height/2)*.10));
    el.style.setProperty("--ss-mx",x.toFixed(1)+"px");el.style.setProperty("--ss-my",y.toFixed(1)+"px");
   },{passive:true});el.addEventListener("pointerleave",reset);el.addEventListener("blur",reset);
  });
  document.querySelectorAll(".configuration-choice,.detail-card").forEach(el=>{
   el.classList.add("ss-tilt");
   el.addEventListener("pointermove",e=>{
    if(reduced.matches||!fine.matches||e.pointerType==="touch")return;
    const r=el.getBoundingClientRect();el.style.setProperty("--ss-rx",((.5-(e.clientY-r.top)/Math.max(1,r.height))*8).toFixed(2)+"deg");
    el.style.setProperty("--ss-ry",(((e.clientX-r.left)/Math.max(1,r.width)-.5)*9).toFixed(2)+"deg");
   },{passive:true});
   el.addEventListener("pointerleave",()=>{el.style.removeProperty("--ss-rx");el.style.removeProperty("--ss-ry");});
  });
  document.querySelectorAll(".crop-card,.detail-crop").forEach(el=>{
   el.classList.add("ss-spotlight");
   el.addEventListener("pointermove",e=>{
    if(reduced.matches||!fine.matches||e.pointerType==="touch")return;
    const r=el.getBoundingClientRect();el.style.setProperty("--ss-x",(e.clientX-r.left)+"px");el.style.setProperty("--ss-y",(e.clientY-r.top)+"px");
   },{passive:true});
  });
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
