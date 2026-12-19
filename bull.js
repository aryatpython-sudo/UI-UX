(() => {
  const section = document.querySelector('#bull');
  const stage = section.querySelector('.bull-stage');
  const art = section.querySelector('.bull-art');
  const captions = [...section.querySelectorAll('.bull-copy>div')];
  const steps = [...section.querySelectorAll('.bull-steps button')];
  const trigger = section.querySelector('.bull-trigger');
  const desktop = matchMedia('(min-width:801px) and (min-height:480px) and (pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)');
  let stop;

  function configure() {
    const enabled = desktop.matches && document.documentElement.dataset.motion === 'on';
    if (enabled && !stop) stop = mount();
    if (!enabled && stop) stop();
  }
  desktop.addEventListener('change',configure);
  window.addEventListener('qn:motion',configure);
  configure();

  function mount() {
    section.classList.add('cinematic');
    const controller = new AbortController();
    const {signal} = controller;
    const clamp = t => Math.max(0,Math.min(1,t));
    let worker, canvas, send, frame, loading=false, visible=false, ready=false;
    let width, height, travel, lastChapter=-1, previousActive=false;
    let pointer=null, focusClash=false, position=null;

    function dispose() {
      controller.abort();
      preload.disconnect();
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      worker?.terminate();
      if (!worker) send?.({active:false});
      canvas?.remove();
      section.classList.remove('cinematic');
      captions.forEach(el => el.removeAttribute('style'));
      art.removeAttribute('style');
      trigger.disabled=true;
      stop=null;
    }
    async function load() {
      if (loading) return;
      loading=true;
      try {
        const response = await fetch('assets/bull.bin?v=2',{signal});
        if (!response.ok) throw Error('Market sculptures unavailable');
        const model = await response.arrayBuffer();
        if (signal.aborted) return;
        canvas=document.createElement('canvas');
        art.append(canvas);
        if (canvas.transferControlToOffscreen && window.Worker) {
          worker=new Worker('bull-renderer.js',{type:'module'});
          worker.addEventListener('error',dispose,{signal});
          const surface=canvas.transferControlToOffscreen();
          worker.postMessage({surface,model},[surface,model]);
          send=state=>worker.postMessage(state);
        } else {
          const {createBull}=await import('./bull-renderer.js');
          if (signal.aborted) return;
          send=createBull(canvas,model,960);
        }
        request();
      } catch (error) {
        if (!signal.aborted) {
          console.warn(error);
          dispose();
        }
      }
    }
    function request() {
      if (!frame) frame=requestAnimationFrame(update);
    }
    function measure() {
      position=null;
      width=stage.clientWidth;
      height=stage.clientHeight;
      travel=Math.max(1,section.clientHeight-height);
      request();
    }
    function update() {
      frame=0;
      if (!visible || document.hidden) {
        if (previousActive) send?.({active:false});
        previousActive=false;
        pointer=null;
        ready=false;
        trigger.disabled=true;
        return;
      }
      if (!position) position=locate();
      const {enter,exit,bear,arena,p,yOffset}=position;
      const armed=!!send && arena===1 && p<1.16;
      if (armed!==ready) trigger.disabled=!armed;
      ready=armed;
      if (ready && focusClash) {
        focusClash=false;
        trigger.focus({preventScroll:true});
      }
      send?.({active:true, width,height,ratio:Math.min(1.5,devicePixelRatio),
        enter,exit,bear,arena,ready, x:pointer?.clientX, y:pointer ? pointer.clientY-yOffset : null});
      previousActive=true;
    }
    // Pointer-only frames reuse the last camera and never touch layout.
    function locate() {
      const top=section.getBoundingClientRect().top;
      const p=-top/travel;
      const ease=(a,b)=>{
        const t=clamp((p-a)/(b-a));
        return t*t*(3-2*t);
      };
      const enter=ease(-.29,0), exit=ease(.197,.394);
      const bear=ease(.177,.405), arena=ease(.58,.86);
      const chapter=p<.29 ? 0 : p<.73 ? 1 : 2;
      const opacity=[enter*(1-ease(.135,.201)),ease(.37,.43)*(1-ease(.58,.68)),ease(.75,.86)];
      captions.forEach((el,i)=>{
        el.style.opacity=opacity[i];
        el.style.transform='translateY(-50%) translateX('+((1-opacity[i])*(i ? -40 : 40))+'px)';
      });
      if (chapter!==lastChapter) {
        lastChapter=chapter;
        steps.forEach((button,i)=>{
          if (i===chapter) button.setAttribute('aria-current','step');
          else button.removeAttribute('aria-current');
        });
      }
      art.style.setProperty('--bull-light',enter*(1-exit)+arena);
      art.style.setProperty('--bear-light',bear);
      const yOffset=clamp(top/height)*height+Math.min(0,top+travel);
      return {enter,exit,bear,arena,p,yOffset};
    }
    const preload=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) {
        preload.disconnect();
        load();
      }
    },{rootMargin:'400px'});
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      updateVisibility();
    });
    function updateVisibility() {
      position=null;
      if (document.hidden || !visible) {
        cancelAnimationFrame(frame);
        update();
      } else request();
    }
    const resize=new ResizeObserver(measure);
    resize.observe(stage);
    preload.observe(section);
    observer.observe(stage);
    measure();
    window.addEventListener('scroll',()=>{
      position=null;
      if (visible) request();
    },{signal,passive:true});
    document.addEventListener('visibilitychange',updateVisibility,{signal});
    stage.addEventListener('pointermove',event=>{
      if (event.pointerType==='touch') return;
      pointer=event;
      request();
    },{signal,passive:true});
    stage.addEventListener('pointerleave',()=>{pointer=null;request()},{signal});
    steps.forEach((button,i)=>button.addEventListener('click',event=>{
      focusClash=i===2 && event.detail===0;
      const top=window.scrollY+section.getBoundingClientRect().top;
      window.scrollTo({top:top+travel*[.03,.5,.92][i],behavior:'smooth'});
    },{signal}));
    trigger.addEventListener('click',()=>{if (ready) send({clash:true})},{signal});
    document.addEventListener('keydown',event=>{
      if (ready && event.key==='Enter' && !event.repeat && event.target===document.body) send({clash:true});
    },{signal});
    return dispose;
  }
})();
