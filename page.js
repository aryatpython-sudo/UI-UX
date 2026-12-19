(() => {
  const root = document.documentElement;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButtons = document.querySelectorAll('.motion');
  const mast = document.querySelector('.mast');
  const menu = document.querySelector('#menu');
  const progress = document.getElementById('progress');
  const lab = document.getElementById('candle');
  const pin = lab.querySelector('.case-pin');
  const plot = lab.querySelector('.plot');
  const choices = [...document.querySelectorAll('[data-view]')];
  const result = document.getElementById('finding');
  const slip = document.querySelector('.slip');
  const queue = document.getElementById('queue');
  const mark = document.querySelector('.wordmark');
  const clamp = n => Math.max(0,Math.min(n,1));
  let selected = 'both';
  let comparing = false;
  let motion = !media.matches;
  let frame = 0, lastY = window.scrollY, anchor = lastY;
  function update() {
    frame = 0;
    const y = Math.max(0,window.scrollY);
    const height = innerHeight;
    const docked = y > height * .7;
    if (Math.sign(y-lastY) !== Math.sign(lastY-anchor)) anchor = lastY;
    mast.classList.toggle('docked',docked);
    if (!docked || y-anchor > 26) mast.classList.remove('show');
    else if (anchor-y > 12) mast.classList.add('show');
    lastY = y;
    progress.style.transform = 'scaleX(' + clamp(y/Math.max(1,root.scrollHeight-height)) + ')';

    const box = lab.getBoundingClientRect();
    const run = box.height - pin.offsetHeight;
    if (box.bottom > 0 && box.top < height) {
      // The native sticky interval gives the chart space to unfold and settle.
      const progress = run > 5 ? -box.top/(run*.79) :
        (.94*height - plot.getBoundingClientRect().top) / (.48*height);
      const t = comparing || !motion ? 1 : clamp(progress);
      const split = t*t*(3-2*t);
      lab.style.setProperty('--split',split);
      lab.style.setProperty('--fade',1 - .89*split);
    } else comparing = false;
    const roll = queue.getBoundingClientRect();
    if (motion && roll.top < height && roll.bottom > 0) {
      const t = clamp((height-roll.top)/(height+roll.height));
      queue.style.setProperty('--drift', (1-2*t)*Math.min(innerWidth*.023,36) + 'px');
    } else if (!motion) queue.style.removeProperty('--drift');
    const logo = mark.getBoundingClientRect();
    if (motion && logo.top < height && logo.bottom > 0) {
      const t = clamp((height-logo.top)/logo.height);
      mark.style.setProperty('--rise', 110*(1-t)*(1-t)+'px');
    }
    const option = slip.parentElement.getBoundingClientRect();
    if (motion && option.top < height && option.bottom > 0) {
      const portion = clamp((height-option.top)/(height+option.height));
      slip.style.setProperty('--slant',(-12 + 15*portion) + 'deg');
    } else if (!motion) slip.style.removeProperty('--slant');
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function setMotion(on) {
    motion = on;
    root.dataset.motion = on ? 'on' : 'off';
    motionButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('span').textContent = on ? 'on' : 'off';
    });
    window.dispatchEvent(new Event('qn:motion'));
    schedule();
  }
  setMotion(motion);
  media.addEventListener('change', () => setMotion(!media.matches));
  motionButtons.forEach(button => button.addEventListener('click', () => setMotion(!motion)));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('load',schedule);
  document.fonts.ready.then(schedule);

  function closeMenu() {
    menu.setAttribute('aria-expanded','false');
    mast.classList.remove('open');
  }
  menu.addEventListener('click',() => {
    if (mast.classList.contains('open')) return closeMenu();
    mast.classList.add('open','show');
    menu.setAttribute('aria-expanded','true');
    mast.querySelector('nav a').focus({preventScroll:true});
  });
  document.addEventListener('click',event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && mast.classList.contains('open')) {
      closeMenu();
      menu.focus();
    }
  });
  mast.addEventListener('focusout',event => {
    if (!mast.contains(event.relatedTarget)) closeMenu();
  });
  matchMedia('(min-width:851px)').addEventListener('change',closeMenu);

  const findings = {
    both:'Same four prices. Two possible sequences.',
    a:'Path A hits ₹104 first. The trade closes there.',
    b:'Path B hits ₹96 first. The trade closes there.'
  };
  choices.forEach(button => {
    const view = button.dataset.view;
    button.addEventListener('click',() => {
      comparing = true;
      selected = view;
      plot.dataset.show = view;
      result.textContent = findings[view];
      choices.forEach(choice => choice.setAttribute('aria-pressed',String(choice === button)));
      schedule();
    });
    button.addEventListener('pointerenter',event => {
      if (event.pointerType === 'mouse') plot.dataset.show = view;
    });
    button.addEventListener('pointerleave',() => {plot.dataset.show = selected});
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion) entry.target.classList.add('in-view');
      }
    },{threshold:.14});
    document.querySelectorAll('main h2,.case-list a,.outro').forEach(element => observer.observe(element));
  }
  const word = document.querySelector('.wordmark text');
  const letters = [...word.textContent].map(letter => {
    const char = document.createElementNS('http://www.w3.org/2000/svg','tspan');
    char.textContent = letter;
    return char;
  });
  word.replaceChildren(...letters);
  const wave = index => letters.forEach((letter,i) => {
    letter.setAttribute('dy',index === i ? '-12' : index === i-1 ? '12' : '0');
  });
  letters.forEach((letter,i) => letter.addEventListener('pointerenter',() => {if (motion) wave(i)}));
  word.parentElement.addEventListener('pointerleave',() => wave(-1));
  window.addEventListener('qn:motion',() => wave(-1));

  // Audio exists only after a user explicitly enables it.
  const sound = document.getElementById('sound');
  let audio, audible = false;
  if (!window.AudioContext) sound.hidden = true;
  function ping(frequency) {
    if (!audible) return;
    const osc = audio.createOscillator(), gain = audio.createGain();
    const now = audio.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency,now);
    osc.frequency.exponentialRampToValueAtTime(frequency*.74,now+.11);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(.065,now+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.15);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now+.16);
  }
  sound.addEventListener('click',() => {
    if (!audio) audio = new AudioContext();
    audible = !audible;
    if (audible) audio.resume();
    sound.setAttribute('aria-pressed',String(audible));
    sound.lastElementChild.textContent = audible ? 'on' : 'off';
  });
  document.addEventListener('click',event => {
    const hit = event.target.closest('button,summary');
    if (hit) ping(hit.dataset.dir === '1' ? 740 : hit.dataset.dir === '-1' ? 330 : 545);
  });

  // Scratch foil is a local canvas. The same clue is available from the button.
  const foil = document.getElementById('foil');
  const ctx = foil.getContext('2d');
  const reveal = document.getElementById('reveal');
  const clue = foil.previousElementSibling;
  if (!ctx) return;
  reveal.hidden = false;
  let previous, pointer, uncovered = false;
  const erased = new Set();
  function cover() {
    uncovered = false;
    erased.clear();
    clue.setAttribute('aria-hidden','true');
    foil.width = 720;
    foil.height = 240;
    const foilGradient = ctx.createLinearGradient(0,80,650,150);
    ['#61566c','#d3c7dd','#a19aaa','#897f94','#c8bcd3','#756982'].forEach((color,i) => foilGradient.addColorStop(i/5,color));
    ctx.fillStyle = foilGradient;
    ctx.fillRect(0,0,720,240);
    const ink = ctx.getImageData(0,0,720,240);
    for (let i = 0; i < ink.data.length; i += 4) {
      const speckle = Math.random()*52 - 26;
      for (let k=0;k<3;k++) ink.data[i+k] += speckle;
    }
    ctx.putImageData(ink,0,0);
    ctx.fillStyle = '#0d0c10';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✦  SCRATCH HERE  ✦',360,132);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 76;
    ctx.lineCap = 'round';
    foil.style.opacity = '1';
    foil.style.pointerEvents = 'auto';
    reveal.setAttribute('aria-expanded','false');
    reveal.textContent = 'Reveal clue';
  }
  function open() {
    uncovered = true;
    pointer = previous = null;
    foil.style.opacity = '0';
    foil.style.pointerEvents = 'none';
    clue.removeAttribute('aria-hidden');
    reveal.setAttribute('aria-expanded','true');
    reveal.textContent = 'Cover clue';
  }
  function scratch(e) {
    if (pointer !== e.pointerId || uncovered) return;
    const x = e.offsetX*720/foil.clientWidth, y = e.offsetY*240/foil.clientHeight;
    ctx.beginPath();
    ctx.moveTo(previous?.x ?? x,previous?.y ?? y);
    ctx.lineTo(x,y);
    ctx.stroke();
    const distance = previous ? Math.hypot(x-previous.x,y-previous.y) : 0;
    const steps = Math.max(1,Math.ceil(distance/20));
    for (let i=0;i<=steps;i++) {
      const u = x + ((previous?.x ?? x) - x)*i/steps;
      const v = y + ((previous?.y ?? y) - y)*i/steps;
      if (u>=0 && u<720 && v>=0 && v<240) erased.add(Math.floor(u/60)+12*Math.floor(v/60));
    }
    previous = {x,y};
    if (erased.size >= 16) open();
  }
  foil.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    foil.setPointerCapture(pointer);
    scratch(e);
  });
  foil.addEventListener('pointermove',scratch);
  foil.addEventListener('lostpointercapture',() => {previous = pointer = null});
  reveal.addEventListener('click',() => uncovered ? cover() : open());
  cover();
})();
