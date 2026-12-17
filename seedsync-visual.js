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
      const rings = make("g",{fill:"none",stroke:"currentColor","stroke-width":1.45});
      [94,142,192,216].forEach((r,i)=>make("circle",{cx:240,cy:240,r,opacity:i===2?.82:.43},rings));
      make("path",{d:"M240 14V466 M14 240H466",stroke:"currentColor","stroke-dasharray":"3 9",opacity:.26});
      const outer = make("g",{class:"ss-orbit",fill:"none",stroke:"currentColor"});
      make("circle",{cx:240,cy:240,r:192,"stroke-width":3,"stroke-dasharray":"110 1096","stroke-linecap":"round"},outer);
      make("circle",{cx:432,cy:240,r:5,fill:"#a3e8ba",stroke:"none"},outer);
      const inner = make("g",{class:"ss-orbit-back",fill:"none",stroke:"currentColor"});
      make("circle",{cx:240,cy:240,r:142,"stroke-width":2.7,"stroke-dasharray":"72 820","stroke-linecap":"round"},inner);
      make("circle",{cx:240,cy:98,r:4,fill:"#35aed1",stroke:"none"},inner);
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24, r=i%4===0?203:209;
        make("line",{x1:240+r*Math.cos(a),y1:240+r*Math.sin(a),x2:240+216*Math.cos(a),y2:240+216*Math.sin(a),stroke:"currentColor",opacity:i%4===0?.83:.33});
      }
      hero.appendChild(svg);
      // Independent compositor-friendly HUD parallax; no layout reads during pointer movement.
      let hudFrame=0,hudX=0,hudY=0,targetX=0,targetY=0,lastHUD=0;
      let hudVisible=true,vw=window.innerWidth,vh=window.innerHeight;
      const hudAllowed=()=>fine.matches&&!reduced.matches&&!document.hidden&&hudVisible;
      const scheduleHUD=()=>{if(!hudFrame&&hudAllowed())hudFrame=requestAnimationFrame(drawHUD);};
      function drawHUD(t){
        hudFrame=0;
        if(!hudAllowed()){lastHUD=0;return;}
        const dt=lastHUD?Math.min(50,t-lastHUD):16.7;lastHUD=t;
        const ease=1-Math.exp(-dt/65);
        hudX+=(targetX-hudX)*ease;hudY+=(targetY-hudY)*ease;
        const settled=Math.abs(targetX-hudX)+Math.abs(targetY-hudY)<.15;
        if(settled){hudX=targetX;hudY=targetY;}
        svg.style.transform="translate3d("+hudX.toFixed(2)+"px,"+hudY.toFixed(2)+"px,0)";
        if(!settled)scheduleHUD();else lastHUD=0;
      }
      const resetHUD=()=>{
        targetX=targetY=0;
        if(hudAllowed())scheduleHUD();
        else{if(hudFrame)cancelAnimationFrame(hudFrame);hudFrame=0;lastHUD=0;hudX=hudY=0;svg.style.transform="";}
      };
      document.addEventListener("pointermove",e=>{
        if(e.pointerType==="touch"||!hudAllowed())return;
        targetX=(Math.max(0,Math.min(1,e.clientX/Math.max(1,vw)))-.5)*Math.min(156,vw*.105);
        targetY=(Math.max(0,Math.min(1,e.clientY/Math.max(1,vh)))-.5)*Math.min(112,vh*.14);
        scheduleHUD();
      },{passive:true});
      window.addEventListener("resize",()=>{vw=window.innerWidth;vh=window.innerHeight;resetHUD();},{passive:true});
      document.documentElement.addEventListener("pointerleave",resetHUD,{passive:true});
      window.addEventListener("blur",resetHUD);
      document.addEventListener("visibilitychange",resetHUD);
      reduced.addEventListener?.("change",resetHUD);
      fine.addEventListener?.("change",resetHUD);
      if("IntersectionObserver" in window){
        const hudObserver=new IntersectionObserver(entries=>{hudVisible=entries[0].isIntersecting;if(!hudVisible)resetHUD();});
        hudObserver.observe(hero);
      }
      [hero,document.querySelector("#middle-scene")].filter(Boolean).forEach(section=>{
        const frame=document.createElement("div");
        frame.className="ss-scene-frame";
        frame.setAttribute("aria-hidden","true");
        section.appendChild(frame);
      });
      // Read-only visual scene indicator; existing scroll locks remain in charge.
      const sections=Array.from(document.querySelectorAll("main#home section")).filter(el=>el.closest("main") && !el.parentElement.closest("section"));
      if(sections.length>1){
        const rail=document.createElement("div");
        rail.className="ss-section-rail";
        rail.setAttribute("aria-hidden","true");
        const dots=sections.map(()=>{const dot=document.createElement("i");rail.appendChild(dot);return dot;});
        document.body.appendChild(rail);
        let pending=false,active=-1;
        const update=()=>{
          pending=false;
          const line=window.innerHeight*.5;
          let next=0, best=Infinity;
          sections.forEach((section,i)=>{
            const rect=section.getBoundingClientRect();
            const dist=rect.top<=line&&rect.bottom>=line?0:Math.min(Math.abs(rect.top-line),Math.abs(rect.bottom-line));
            if(dist<best){best=dist;next=i;}
          });
          if(next!==active){dots.forEach((dot,i)=>dot.classList.toggle("ss-active",i===next));active=next;}
        };
        const schedule=()=>{if(!pending){pending=true;window.requestAnimationFrame(update);}};
        window.addEventListener("scroll",schedule,{passive:true});
        window.addEventListener("resize",schedule,{passive:true});
        schedule();
      }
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
  const resize=()=>{w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();window.addEventListener("resize",resize,{passive:true});
  const schedule=()=>{if(!raf&&!document.hidden&&!reduced.matches&&fine.matches)raf=requestAnimationFrame(draw);};
  function reset(){
   inside=false;seen=false;particles.length=0;ripples.length=0;
   if(raf)cancelAnimationFrame(raf);raf=0;last=0;ctx.clearRect(0,0,w,h);
  }
  const move=e=>{
   if(e.pointerType==="touch"||reduced.matches||!fine.matches)return;
   const nx=e.clientX,ny=e.clientY,now=performance.now();
   if(!inside||!seen){rx=nx;ry=ny;seen=true;}
   else if(now-lastMove>13&&Math.hypot(nx-x,ny-y)>5){
    particles.push({x:nx,y:ny,vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,age:0,life:420+Math.random()*200,c:palette[particles.length%3],r:1.2+Math.random()*1.7});
    if(particles.length>24)particles.shift();
    lastMove=now;
   }
   x=nx;y=ny;inside=true;
   hover=!!(e.target instanceof Element&&e.target.closest("a,button,summary,input,select,textarea"));
   schedule();
  };
  const press=e=>{
   if(e.pointerType==="touch"||reduced.matches||!fine.matches)return;
   ripples.push({x:e.clientX,y:e.clientY,age:0});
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
    const a=1-p.age/p.life;ctx.save();ctx.globalAlpha=a*.75;ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=0;ctx.beginPath();ctx.arc(p.x,p.y,p.r*a+.5,0,Math.PI*2);ctx.fill();ctx.restore();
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
