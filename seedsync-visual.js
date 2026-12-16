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
      hero.appendChild(svg);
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
