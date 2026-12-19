(() => {
  const trade = document.querySelector('#trade');
  const stage = trade.querySelector('.replay');
  const market = trade.querySelector('.replay-market');
  const canvas = market.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const header = trade.querySelector('.replay-header');
  const steps = [...trade.querySelectorAll('.replay-steps button')];
  const scenes = [...trade.querySelectorAll('.replay-scenes section')];
  const narrow = matchMedia('(max-width:720px),(max-aspect-ratio:4/5)');
  const short = matchMedia('(max-height:550px) and (max-width:720px),(max-height:390px)');
  const clamp = t => Math.max(0,Math.min(t,1));
  const smooth = t => t*t*(3-2*t);
  const lerp = (a,b,t) => a+(b-a)*t;
  const stops = [0,.5,.96];
  let visible=false, running=false, frame=0;
  let width, height, travel, resolution, lastPose, compact, scrollPose;
  let targetX=0, targetY=0, tiltX=0, tiltY=0;

  // One continuous simulated price history. The close of each bar opens the next.
  const prices=[93,94.8,96.6,95.1,97.8,99,97.3,100,101.4,98.7,99.8,97.3,96,98.3,97.1,100.4,103.3,106];
  const keyframes=[7,12,17];
  const violet=['#f5e6ff','#d3a1ff','#9651ea','#492088','#1d103e'];
  const rose=['#ffe2ed','#ff91ad','#ec426c','#8f1e51','#3c1028'];
  const mint=['#e4fffa','#71f9e6','#21ccb7','#097973','#063136'];

  function shape(points,fill,stroke,line=1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth=line;
      ctx.strokeStyle=stroke;
      ctx.stroke();
    }
  }
  function gradient(a,b,colors) {
    const paint=ctx.createLinearGradient(...a,...b);
    colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color));
    return paint;
  }
  function glow(x,y,r,color,stretch=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,stretch);
    const light=ctx.createRadialGradient(0,0,0,0,0,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=light;
    ctx.fillRect(-r,-r,2*r,2*r);
    ctx.restore();
  }
  function label(text,x,y,size,color,display=false) {
    ctx.fillStyle=color;
    ctx.font=display ? '800 '+size+'px "Barlow Condensed",sans-serif' : '700 '+size+'px "Space Mono",monospace';
    ctx.fillText(text,x,y);
  }

  // Project the deck, wicks and faceted candle bodies with the same camera.
  // Camera and price depend only on scroll position, including on reverse.
  function chart(chapter,t,flight,overview) {
    const between = (a,b,c) => chapter ? lerp(b,c,t) : lerp(a,b,t);
    const cursor=overview ? 17 : between(...keyframes);
    const spacing=overview ? 39 : 86;
    const mid=overview ? 100 : between(96.7,98.7,101.4);
    const unit=overview ? 30 : between(46,56,39);
    const priceY=price=>(price-mid)*unit;
    const yaw=overview ? .12 : between(.44,-.43,.36)+tiltX*.13;
    const pitch=overview ? .27 : .29+flight*.27+tiltY*.08;
    const ca=Math.cos(yaw), sa=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
    function project(x,y,z=0) {
      const depth=z*ca-x*sa;
      const k=1650/(1650-y*sp-depth*cp);
      return [449+(x*ca+z*sa)*k,311+(depth*sp-y*cp)*k];
    }
    ctx.setTransform(resolution,0,0,resolution,0,0);
    ctx.clearRect(0,0,960,720);
    const tint=overview || cursor===17 ? mint : cursor===12 ? rose : violet;
    const floor=-238;
    const base=(x,z,lift=0)=>project(x,floor+lift,z);
    const deck=lift=>[base(-382,-140,lift),base(320,-140,lift),base(320,140,lift),base(-382,140,lift)];
    const rim=deck(0), bottom=deck(-14);
    glow(437,592,404,'#030207e0',.19);
    // Smoked glass edge, etched trading grid and alternating ruler ticks.
    for (const i of [sa>0 ? 3 : 1,2]) {
      const j=(i+1)%4;
      shape([rim[i],rim[j],bottom[j],bottom[i]],
        gradient(rim[i],rim[j],['#55406d','#140f25','#221933','#64567b']),'#b59cde80');
    }
    shape(rim,gradient([260,450],[420,660],['#211b31','#100f1ae6','#322641']),'#c9b7ea98',1.5);
    for(let x=-360;x<=320;x+=40) shape([base(x,-140),base(x,140)],null,'#d5b8ff25');
    for(let z=-120;z<=120;z+=40) shape([base(-382,z),base(320,z)],null,'#d5b8ff30');
    for(let x=-370;x<320;x+=10) {
      shape([base(x,138),base(x,x%50 ? 130 : 120)],null,'#e7dcff7a',1.3);
    }
    shape([base(-372,0),base(311,0)],null,tint[1]+'9a',2);
    for (const x of [-354,292]) {
      for (const z of [-106,106]) {
        shape([base(x-8,z),base(x+8,z)],null,'#efe2ffb0',2);
        shape([base(x,z-8),base(x,z+8)],null,'#efe2ffb0',2);
      }
    }
    // The last quote grows out of its open, continuously shifting older bars left.
    const bars=[];
    // Clear space first, then grow the new candle at the quote marker.
    const fraction=cursor%1;
    const slide=cursor+fraction*(1-fraction)*.78;
    const xAt=i=>overview ? (i-9)*spacing-30 : Math.min(0,i-slide)*spacing+212;
    const latest=Math.ceil(cursor);
    for (let i=Math.max(1,latest-(overview ? 16 : 7));i<=latest;i++) {
      const x=xAt(i);
      const progress=clamp(cursor-i+1);
      const open=prices[i-1], close=lerp(open,prices[i],progress);
      const top=priceY(Math.max(open,close)), low=priceY(Math.min(open,close));
      const high=top+progress*(.57+(i*7%5)*.16)*unit;
      const wick=low-progress*(.58+(i*3%4)*.13)*unit;
      const tone=prices[i]<open ? rose : i>12 ? mint : violet;
      const grow=smooth(clamp((progress-.2)*2));
      const alpha=overview ? 1 : smooth(clamp((x+390)/86))*grow;
      if (alpha) bars.push({x,top,low,high,wick,tone,alpha,grow});
    }
    if (sa>0) bars.reverse();
    for (const {x,top,low,high,wick,tone,alpha,grow} of bars) {
      ctx.globalAlpha=alpha;
      const [white,light,body,shade,dark]=tone;
      const r=spacing*.285*grow;
      const corners=y=>[project(x-r,y,r),project(x+r,y,r),project(x+r,y,-r),project(x-r,y,-r)];
      const a=corners(top), b=corners(Math.min(low,top-2));
      const foot=base(x,0);
      glow(...foot,spacing*1.08,body+'85',.34);
      shape([base(x-r,0),base(x+r,0),base(x+r,116),base(x-r,116)],gradient(foot,base(x,116),[light+'6a',body+'00']));
      shape([foot,project(x,wick)],null,light+'60');
      const center=project(x,(top+low)/2);
      glow(...center,r*3.1,body+'4a',1.55);
      const stem=[project(x,high),project(x,wick)];
      shape(stem,null,body,2*r*.14);
      shape(stem,null,white,r*.115);
      const side=sa>0 ? 0 : 1, back=3-side;
      shape([a[side],a[back],b[back],b[side]],gradient(a[side],a[back],[body,dark,shade]),light,1.4);
      shape([a[0],a[1],b[1],b[0]],gradient(a[0],b[1],[light,body,shade,dark,body]),light,1.4);
      shape([a[0],a[1],b[1],b[0]],gradient(a[0],a[1],[white+'80',light+'19',body+'08',white+'46',light+'11',white+'70']));
      shape(a,gradient(a[3],a[1],[white,light,body]),white,1.6);
      shape([b[side],a[side],a[1-side]],null,white,1.9);
      // Thin internal bevels and the narrow reflection along the glass.
      shape([project(x-r*.78,top,r),project(x-r*.78,low,r)],null,white+'94',1.7);
      shape([b[0],b[1]],null,white+'aa',1.8);
      glow(...a[side],r*.94,white+'9a',.75);
    }
    ctx.globalAlpha=1;
    if (overview) {
      for (const i of keyframes) {
        const [x,y]=project(xAt(i),priceY(prices[i]));
        label('₹'+prices[i],x-36,y+(i===12 ? 85 : -99),39,'#faf4ff');
      }
      return;
    }
    const value=lerp(prices[latest-1],prices[latest],cursor-latest+1);
    const [x,y]=project(212,priceY(value));
    const tagScale=compact ? 1.16 : 1;
    const tagX=942-195*tagScale;
    const tagY=Math.max(28,Math.min(496,y-100*tagScale));
    if (cursor>7) {
      ctx.globalAlpha=clamp(cursor-7);
      const entry=priceY(prices[7]);
      const mark=project(270,entry);
      ctx.setLineDash([7,7]);
      shape([project(-350,entry),mark],null,'#f0d9ffba',2);
      ctx.setLineDash([]);
      // Fade the reference as the moving quote crosses its entry price.
      const gap=Math.max(tagY-mark[1],mark[1]-tagY-166*tagScale);
      ctx.globalAlpha*=smooth(clamp((gap-20)/48));
      shape([mark,[tagX,mark[1]]],null,'#f0d9ffba',2);
      label('ENTRY ₹100',tagX+10,mark[1]+8,26*tagScale,'#ebd2ff');
      ctx.globalAlpha=1;
    }
    const color=tint[1];
    const settled=Number.isInteger(cursor) && keyframes.includes(cursor);
    const change=cursor===7 ? 'BUY' : cursor===12 ? 'HOLD' : cursor===17 ? 'SELL' : '';
    const amount=settled ? '₹'+value : '₹'+value.toFixed(1);
    shape([[x,y],[x+25,y],[tagX,tagY+83*tagScale]],null,color,2.2);
    glow(x,y,42,color+'ab');
    ctx.beginPath();
    ctx.arc(x,y,9,0,Math.PI*2);
    ctx.fillStyle='#160e21';
    ctx.fill();
    ctx.strokeStyle=color;
    ctx.lineWidth=4;
    ctx.stroke();
    ctx.save();
    ctx.translate(tagX,tagY);
    ctx.scale(tagScale,tagScale);
    shape([[0,0],[171,0],[195,24],[195,166],[0,166]],
      gradient([0,0],[160,150],['#2e263c','#100e18','#18141e']),color,1.6);
    shape([[0,2],[64,2]],null,color,4);
    label('CEDAR',15,39,24,'#fff6ff');
    label(change,110,39,24,color);
    label(amount,13,111,settled ? 77 : 61,'#fffaff',true);
    const detail=cursor===7 ? '1 SHARE' : !settled ? 'REPLAY' : cursor===12 ? '−₹4 OPEN' : '+₹6 CLOSED';
    label(detail,15,148,23,color);
    ctx.restore();
  }

  function positionStage() {
    const top=trade.getBoundingClientRect().top;
    const progress=clamp(-top/travel);
    const entrance=clamp(top/height);
    const index=progress<.5 ? 0 : 1;
    const phase=progress*2-index;
    const t=clamp((phase-.26)/.60);
    const turn=smooth(t);
    const flight=Math.sin(Math.PI*turn);
    const stop=index+(t>=.5 ? 1 : 0);
    const impact=clamp((phase-.86)/.14);
    const bounce=Math.sin(impact*Math.PI)*(1-impact);
    const side=(index ? -1 : 1)*(1-2*turn);
    const portrait=narrow.matches;
    const x=width*side*(portrait ? 0 : .239);
    // Fall, sweep across the viewport, then settle at the next quote.
    const drop=t<.32 ? .12*(t/.32)**2 :
      t<.64 ? .12-.225*smooth((t-.32)/.32) : -.105+.105*((t-.64)/.36)**2;
    const y=height*((portrait ? .36 : 1)*drop-.043*bounce-.51*entrance+(portrait ? .17*flight : 0));
    const scale=1+flight*(portrait ? .15 : .34)-.38*entrance;
    market.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0) rotate('+
      (side*flight*13-entrance*14)+'deg) scale('+scale+')';
    header.style.opacity=clamp(1-flight*1.6);
    if (trade.dataset.stop!==String(stop)) {
      trade.dataset.stop=stop;
      steps.forEach((step,i)=>{
        scenes[i].classList.toggle('current',stop===i);
        if (stop===i) step.setAttribute('aria-current','step');
        else step.removeAttribute('aria-current');
      });
    }
    const fade=smooth(clamp(Math.min(t,1-t)*3.4));
    scenes.forEach((scene,i)=>{
      scene.style.opacity=stop===i ? 1-fade : 0;
      scene.style.transform='translateY(calc(-50% + '+(fade*(t<.5 ? -56 : 56))+'px))';
      steps[i].style.setProperty('--fill',clamp(progress*3.2-i+.08));
    });
    return {index,turn,flight};
  }
  function render() {
    frame=0;
    if (!visible || document.hidden || !ctx) return;
    if (!running) {
      if (!lastPose) chart(0,0,0,true);
      lastPose='overview';
      return;
    }
    // Tilt frames redraw just the chart without reading layout or writing styles.
    if (!scrollPose) scrollPose=positionStage();
    const {index,turn,flight}=scrollPose;
    const moving=Math.abs(targetX-tiltX)+Math.abs(targetY-tiltY)>.006;
    tiltX=moving ? lerp(tiltX,targetX,.18) : targetX;
    tiltY=moving ? lerp(tiltY,targetY,.18) : targetY;
    const pose=[index+turn,tiltX,tiltY].join('/');
    if (lastPose!==pose) chart(index,turn,flight,false);
    lastPose=pose;
    if (moving) request();
  }
  function request() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(render);
  }
  function reposition() {
    scrollPose=null;
    if (running) request();
  }
  function measure() {
    running=document.documentElement.dataset.motion==='on' && !short.matches;
    trade.classList.toggle('running',running);
    width=market.parentElement.clientWidth;
    height=stage.clientHeight;
    travel=Math.max(1,trade.offsetHeight-height-2);
    compact=market.offsetWidth<540;
    const size=Math.min(1600,Math.ceil(market.offsetWidth*Math.min(2,devicePixelRatio)*1.3/4)*4);
    if (size!==canvas.width) {
      canvas.width=size;
      canvas.height=size*.75;
    }
    resolution=size/960;
    scrollPose=lastPose=null;
    if (!running) {
      delete trade.dataset.stop;
      for (const el of [market,header,...scenes]) el.removeAttribute('style');
      for (const step of steps) step.removeAttribute('aria-current');
      targetX=targetY=tiltX=tiltY=0;
    }
    request();
  }
  steps.forEach((button,i)=>button.addEventListener('click',()=>{
    const top=window.scrollY+trade.getBoundingClientRect().top;
    window.scrollTo({top:top+travel*stops[i],behavior:'smooth'});
  }));
  stage.addEventListener('pointermove',event=>{
    if (!running || !visible || event.pointerType!=='mouse') return;
    targetX=event.clientX/innerWidth*2-1;
    targetY=event.clientY/innerHeight*2-1;
    request();
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{targetX=targetY=0;request()});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    scrollPose=null;
    request();
  }).observe(trade);
  window.addEventListener('scroll',reposition,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('qn:motion',measure);
  document.addEventListener('visibilitychange',request);
  document.fonts.ready.then(()=>{lastPose=null;request()});
  measure();
})();
