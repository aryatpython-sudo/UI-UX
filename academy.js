(() => {
  'use strict';

  // Each print is drawn on a 160 × 118 plate, scaled to the file cover.
  const subjects = {
    'market-basics': {
      question: ['What is a', 'share?'],
      tokens: [['1', 'Share held'], ['4', 'Shares issued'], ['25%', 'Yours'], ['75%', 'Others']],
      teaser: ['1 held', '4 total'],
      intro: 'A share is a unit of ownership in a company. How much you own depends on how many shares there are.',
      example: 'A bakery in four parts',
      rows: [['Equal shares issued', '4'], ['Shares you hold', '1'], ['Your stake', '1 ÷ 4 = 25%']],
      note: 'Imagine the bakery issues four more equal shares. If you still hold one, your stake falls to one eighth, or 12.5%.',
      diagram: 'A disc split into four equal parts, with one quarter lifted out.',
      ink: `
        <path fill="currentColor" d="M20 59v20c0 39 105 39 105 0V59H20Z"/>
        <path fill="var(--stock)" d="M73 29C43 29 20 42 20 59s23 30 53 30 52-13 52-30L73 59Z"/>
        <path stroke="var(--stock)" stroke-width="1.7" d="M26 79v5m6-1v7m7-4v8m8-5v8m8-6v8m8-6v7m8-7v8m8-8v8m8-9v8m8-10v8m8-10v8m8-12v8m7-13v7"/>
        <path fill="currentColor" d="M88 36V9c28 0 50 13 50 28v10H88Z"/>
        <path fill="var(--stock)" d="M88 8c28 0 50 13 50 29H88Z"/>
        <path d="M82 75h9m-16 4h8m-37-31-9 6m21-11L41 55M26 13v17m-9-8h18m101 45v11m-5-6h10"/>`,
    },
    options: {
      question: ['What is an', 'option?'],
      tokens: [['Call', 'To buy'], ['Put', 'To sell'], ['₹5', 'Premium'], ['₹100', 'Strike']],
      intro: 'A call gives its buyer the right to buy at a set price. A put gives the right to sell. The buyer pays a premium for that choice.',
      example: 'A call at expiry',
      rows: [['Share price', '₹112'], ['Value above the ₹100 strike', '₹12'], ['After the ₹5 premium', '+₹7']],
      note: 'Per share, the call breaks even at ₹105. At ₹100 or lower, it expires worthless and the buyer loses the ₹5 premium. This example excludes fees.',
      diagram: 'Call profit per share at expiry. It stays at minus ₹5 up to ₹100, then rises one for one and crosses zero at ₹105.',
      ink: `
        <path fill="currentColor" d="M64 108V66C64 45 47 42 37 42v14L9 32 37 8v14c18 0 35 8 43 20 10-14 25-20 43-20V8l28 24-28 24V42c-11 0-27 4-27 24v42Z"/>
        <path stroke="var(--stock)" stroke-width="2" d="M80 102V67Q80 32 34 32m46 35q0-35 46-35M26 32h-6m111 0h8M80 86v5"/>
        <path d="M13 83h26m-13-13v26m94-13h27"/>
        <path d="M54 30c-4-2-9-3-13-3m62 18q5-6 13-7" stroke="var(--stock)" stroke-width="1.8"/>`,
    },
    trading: {
      question: ['Read a', 'candlestick.'],
      tokens: [['Open', '₹100'], ['Close', '₹104'], ['₹106', 'High'], ['₹98', 'Low']],
      intro: 'One candle records four prices for a stretch of time. Its body connects the open and close. The wicks reach the high and low.',
      example: 'One minute of trading',
      rows: [['Open to close', '₹100 to ₹104'], ['Low to high', '₹98 to ₹106'], ['Full price range', '₹8']],
      note: 'This minute ended ₹4 higher than it started. The candle alone can’t tell you whether the high or the low came first.',
      diagram: 'A rising candle with a ₹100 open, ₹104 close, ₹106 high and ₹98 low.',
      ink: `
        <path stroke-dasharray="3 6" stroke-width="1.8" d="M13 26h134M13 60h134M13 94h134"/>
        <path d="M36 30v76M80 9v76m44-69v88"/>
        <path fill="currentColor" d="M23 48h26v42H23Zm88-9h26v39h-26Z"/>
        <path fill="var(--stock)" d="M67 20h26v49H67Z"/>
        <path stroke-width="1.8" d="m68 33 12-12M68 45l24-24M68 57l24-24M68 68l24-23M80 68l12-11"/>
        <path stroke="var(--stock)" stroke-width="2" d="M29 54v16m0 6v5m88-36v15m0 6v5"/>`,
    },
    investing: {
      question: ['How do deposits', 'add up?'],
      tokens: [['Jan', '₹100'], ['Feb', '₹100'], ['₹300', 'Total'], ['Mar', '₹100']],
      intro: 'Each deposit adds to the money you’ve put in. To measure how an investment has done, compare its value with those contributions.',
      example: 'Three monthly deposits',
      rows: [['Each deposit', '₹100'], ['Number of deposits', '3'], ['Total contributed', '₹300']],
      note: 'If the holding is worth ₹315 today, the ₹15 difference is a gain. At ₹280, the same deposits would show a ₹20 loss. Assume no fees or withdrawals.',
      diagram: 'Three sprouting coins represent three separate deposits of ₹100 each.',
      ink: `
        <path fill="currentColor" d="M80 60C44 61 30 49 24 21c38 1 55 17 56 39Zm1-16C85 19 103 8 133 7c-6 26-24 37-52 37Z"/>
        <path d="M80 77V45"/>
        <path stroke="var(--stock)" stroke-width="2" d="M44 34q19 10 31 23M88 40q10-11 29-22"/>
        <path fill="currentColor" d="M39 78v17c0 19 82 19 82 0V78Z"/>
        <ellipse fill="var(--stock)" cx="80" cy="78" rx="41" ry="12"/>
        <path stroke="var(--stock)" stroke-width="1.6" d="M46 91v5m6-3v6m6-5v7m6-6v7m6-7v8m6-8v8m6-8v8m6-8v8m6-8v7m6-8v7m6-8v6m6-8v6"/>
        <path d="M70 77h20m-72-7h10m-5-5v10m100-17h16m-8-8v16"/>`,
    },
    risk: {
      question: ['How far from', 'the peak?'],
      tokens: [['Peak', '₹100'], ['Now', '₹80'], ['−20%', 'Drop'], ['+25%', 'Recovery']],
      intro: 'Drawdown measures the fall from a previous high. It tells you how far below that peak you are now.',
      example: 'The climb back',
      rows: [['Previous high', '₹100'], ['Value after a 20% drop', '₹80'], ['Gain needed to recover', '₹20 ÷ ₹80 = 25%']],
      note: 'Both moves are ₹20. The recovery takes a bigger percentage because it starts from ₹80. A 20% gain from there would only reach ₹96.',
      diagram: 'An illustrative price line falls from a ₹100 peak to ₹80, a drawdown of 20%.',
      ink: `
        <path d="m82 8-2 9M18 28l-7 13m23-29-7 13m22-19-5 10m77-8-7 13m26-2-7 13m17 6-6 11M25 77l-7 13m26-13-8 15m102-14-7 13m-17-14-8 15"/>
        <path stroke-width="6" d="M80 36v58a12 12 0 0 1-24 0"/>
        <path fill="currentColor" d="M20 67c8-64 112-64 120 0q-14-13-31 0-29-14-58 0-15-13-31 0Z"/>
        <path fill="var(--stock)" d="M51 67Q55 25 80 19q25 6 29 48-29-14-58 0Z"/>
        <path stroke-width="1.8" d="M69 33 60 50m21-23L64 54m25-23L76 52m19-14L87 52m13-6-4 8"/>`,
    },
  };

  const shelf = document.querySelector('#academy .ac-subjects');
  const preview = document.querySelector('#ac-preview');
  const files = [...shelf.querySelectorAll('[data-topic]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canMove = () => !reduced.matches && document.documentElement.dataset.motion !== 'off';
  let active, frame;
  function highlight(current) {
    for (const file of files) file.classList.toggle('ac-lift', file === current);
  }

  function bindFiles() {
    files.forEach((file, i) => {
      const { question, ink, tokens, teaser = [tokens[0][0],tokens[1][0]] } = subjects[file.dataset.topic];
      const topic = file.textContent.trim();
      const number = String(i + 1).padStart(2, '0');
      file.innerHTML = `
        <span class="ac-folder" aria-hidden="true">
          <svg class="ac-back" viewBox="0 0 284 332" aria-hidden="true">
            <path fill="currentColor" d="M0 16Q0 0 16 0H98Q108 0 115 8L129 22Q135 28 145 28H268Q284 28 284 44V316Q284 332 268 332H16Q0 332 0 316Z"/>
          </svg>
          <span class="ac-tab" aria-hidden="true">File ${number}</span>
          <span class="ac-sheet"></span>
          <span class="ac-slip">${teaser[0]}</span>
          <span class="ac-slip">${teaser[1]}</span>
          <span class="ac-lesson">
            <span>Preview</span>
            <strong>${question[0]} <em>${question[1]}</em></strong>
          </span>
          <span class="ac-cover">
            <span class="ac-name"></span>
            <svg class="ac-print" viewBox="0 0 160 118" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ink}</svg>
            <span class="ac-footer" aria-hidden="true">
              <span class="ac-code"></span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M4 20 20 4M4 4h16v16"/>
              </svg>
            </span>
          </span>
        </span>`;
      file.querySelector('.ac-name').textContent = topic;
      file.setAttribute('aria-label', topic + ' preview');
      file.setAttribute('aria-expanded', 'false');
      file.setAttribute('aria-controls', preview.id);
      // Scrolling back to the shelf should not highlight an unrelated file.
      file.addEventListener('pointermove', event => {
        if (event.pointerType !== 'touch' && !file.classList.contains('ac-lift')) highlight(file);
      });
      file.addEventListener('pointerleave', () => {
        highlight(shelf.querySelector(':focus-visible'));
      });
      file.addEventListener('focus', () => highlight(file));
      file.addEventListener('blur', () => {
        if (file.classList.contains('ac-lift')) highlight(null);
      });
      file.addEventListener('click', () => {
        const method = history.state?.academyPreview ? 'replaceState' : 'pushState';
        const returnUrl = history.state?.returnUrl || location.href;
        history[method]({academyPreview:file.dataset.topic, returnUrl}, '', '#academy');
        openFile(file);
      });
    });
    shelf.classList.add('ac-files');
    if (!('IntersectionObserver' in window) || !canMove()) return;

    const reveal = () => {
      shelf.classList.remove('ac-stacked');
      observer.disconnect();
      shelf.removeEventListener('focusin', reveal);
      window.removeEventListener('qn:motion', reveal);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) reveal();
    }, { rootMargin: '0px 0px -10% 0px' });
    shelf.classList.add('ac-stacked');
    shelf.addEventListener('focusin', reveal);
    window.addEventListener('qn:motion', reveal);
    observer.observe(shelf);
  }

  // The preview is an extension of the shelf. Its public content never loads a lesson.
  function contents(file) {
    const key = file.dataset.topic;
    const { question, intro, example, rows, note, diagram, tokens } = subjects[key];
    const topic = file.querySelector('.ac-name').textContent;
    const number = file.querySelector('.ac-tab').textContent;
    return `
      <div class="ac-stage">
        <div class="ac-sky" aria-hidden="true"></div>
        <div class="ac-paths" aria-hidden="true">
          <svg viewBox="0 0 1000 700" preserveAspectRatio="none" fill="none" stroke="currentColor">
            <g stroke-dasharray="3 6">
              <path d="M500 505Q350 88 118 180T-5 422"/>
              <path d="M500 505Q680 50 896 202T995 429"/>
              <path d="M500 505Q320 322 164 470T-4 490"/>
              <path d="M500 505Q721 302 840 466T1022 429"/>
            </g>
            <ellipse cx="500" cy="560" rx="155" ry="29"/>
            <ellipse cx="500" cy="560" rx="214" ry="41" opacity=".45"/>
          </svg>
        </div>
        <div class="ac-tools">
          <span class="ac-file-no">${number}</span><span class="ac-topic">${topic}</span>
          <button type="button" class="ac-close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/>
            </svg>
            All subjects
          </button>
        </div>
        <div class="ac-pocket" aria-hidden="true">${file.querySelector('.ac-folder').outerHTML}</div>
        <div class="ac-lead">
          <h2 id="ac-title"><span>${question[0]}</span> <em>${question[1]}</em></h2>
          <p id="ac-intro">${intro}</p>
        </div>
        <button type="button" class="ac-jump">Scroll to explore <span aria-hidden="true">↓</span></button>
        <div class="ac-visual">
          <div class="ac-plate">
            <svg class="ac-chart" role="img" aria-label="${diagram}" viewBox="0 0 560 380">
              <use href="assets/academy-prints.svg#${key}"></use>
            </svg>
            ${tokens.map(([word, caption], i) => `
              <div aria-hidden="true" class="ac-piece ac-piece-${i}">
                <span class="ac-token"><b>${word}</b><span>${caption}</span></span>
              </div>`).join('')}
          </div>
        </div>
        <div class="ac-example">
          <p class="eyebrow">Worked example</p>
          <h3 id="ac-case" tabindex="-1">${example}</h3>
          <dl>${rows.map(([term,value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl>
          <p>${note}</p>
          <button class="ac-return button hot" type="button">Back to subjects</button>
        </div>
        <div class="ac-progress" aria-hidden="true"></div>
      </div>`;
  }

  // One clock for both parts of the flight. Only the opening plays on its
  // own. Scrolling the subject scrubs the remaining, reversible keyframes.
  const OPEN = 1150, END = 3150;
  const clamp = n => Math.max(0, Math.min(1, n));
  const small = matchMedia('(max-width: 850px)');
  const short = matchMedia('(max-height: 619px), (max-width: 850px) and (max-height: 679px)');
  const resting = 'translate(0px, 0px) rotate(0deg) scale(1)';
  const one = selector => preview.querySelector(selector);

  function track(node, points) {
    const start = points[0][0], duration = points.at(-1)[0] - start;
    const frames = points.map(([time, transform, opacity = 1, easing = 'ease-in-out']) => ({
      offset:(time-start)/duration, transform, opacity, easing
    }));
    const animation = node.animate(frames, {duration, delay:start, fill:'both'});
    animation.pause();
    active.tracks.push({animation, start, end:start+duration});
  }

  function choreograph(source) {
    const bounds = active.stage.getBoundingClientRect();
    const {width:w, height:h} = bounds;
    // Measure before applying any transforms. Each item finishes in its own
    // responsive CSS grid cell. Its earlier poses use viewport coordinates.
    const elements = [...preview.querySelectorAll(
      '.ac-pocket, #ac-title > *, #ac-intro, .ac-piece, .ac-chart, .ac-example > *, .ac-example dl > div'
    )];
    const rects = new Map(elements.map(el => [el, el.getBoundingClientRect()]));
    function pose(el, x, y, scale, turn) {
      const r = rects.get(el);
      const dx = bounds.left + x*w - r.left - r.width/2;
      const dy = bounds.top + y*h - r.top - r.height/2;
      return `translate(${dx}px,${dy}px) rotate(${turn}deg) scale(${scale})`;
    }
    const narrow = small.matches;
    const pocket = one('.ac-pocket');
    const width = rects.get(pocket).width;
    const origin = source ? pose(pocket, (source.left + source.width/2)/w,
      (source.top + source.height/2)/h, source.width/width, 0) : resting;
    track(pocket, [
      [0,origin,1,'cubic-bezier(.2,.75,.22,1)'],
      [470,'translateY(-4%) rotate(-5deg) scale(1.06)'],
      [890,'rotate(-3deg)'], [1690,'rotate(3deg) scale(1.08)'],
      [2160,'translateY(45%) rotate(-5deg) scale(.88)'],
      [2540,'translateY(130%) rotate(-12deg) scale(.5)',0]
    ]);
    track(one('.ac-pocket .ac-cover'), [
      [100,'perspective(850px) rotateX(-6deg)'],[650,'perspective(850px) rotateX(-35deg)'],
      [1150,'perspective(850px) rotateX(-33deg)'],[1870,'perspective(850px) rotateX(-44deg)']
    ]);
    // Pick up the exact fan shown on hover before it separates into the print.
    track(one('.ac-pocket .ac-lesson'), [
      [0,'translateY(-45%) rotate(-1.8deg)'],[325,'translateY(-20%) rotate(-3deg)'],[520,resting,0]
    ]);
    preview.querySelectorAll('.ac-pocket .ac-slip').forEach((slip,i) => {
      const tilt = i ? 'rotate(12deg)' : 'rotate(-12deg)';
      track(slip, [[0,'translateY(-143%) '+tilt],[300,'translateY(-75%) '+tilt],
        [510,'translateY(-160%) '+tilt,0],[660,tilt,0]]);
    });
    track(one('.ac-sky'), [[0,resting,0],[550,resting]]);
    track(one('.ac-tools'), [[310,'translateY(-12px)',0],[830,resting]]);
    track(one('.ac-paths'), [[330,'scale(.5)',0],[1100,resting],[1730,'scale(1.12)'],[2120,'scale(1.3)',0]]);
    track(one('.ac-jump'), [[800,'translateY(16px)',0],[OPEN,resting],[1730,resting],[1920,resting,0]]);

    const intro = one('#ac-intro');
    preview.querySelectorAll('#ac-title > *').forEach((line,i) => {
      const dir = i ? 1 : -1;
      track(line, [
        [315+i*95,pose(line,.5,.66,.12,dir*11),0,'cubic-bezier(.14,.76,.27,1)'],
        [840+i*105,'translateY(-6%) rotate(1deg) scale(1.035)'],[OPEN,resting],
        [1580,`translate(${dir*3}%,-10%) scale(1.04)`],
        [1930+i*60,`translate(${dir*30}%,-160%) rotate(${dir*11}deg) scale(1.15)`,0]
      ]);
    });
    track(intro, [
      [575,pose(intro,.5,.67,.25,4),0,'ease-out'],[1070,resting],
      [narrow ? 1510 : 1700,resting],[narrow ? 1900 : 2100,'translateY(-115%)',0]
    ]);

    // First the tickets clear the pocket. Scrolling fans them out to the
    // edges before they sweep around the text and dock around the print.
    const launch = narrow
      ? [[.25,.54],[.75,.54],[.18,.78],[.82,.77]]
      : [[.195,.44],[.805,.44],[.31,.72],[.69,.72]];
    const spread = narrow
      ? [[.15,.478],[.85,.478],[.15,.68],[.85,.68]]
      : [[.14,.24],[.86,.24],[.15,.7],[.85,.7]];
    preview.querySelectorAll('.ac-piece').forEach((el,i) => {
      const side = i%2 ? 1 : -1;
      const [x,y] = launch[i], [farX,farY] = spread[i];
      const at = (x,y,s,turn) => pose(el,x,y,s,side*turn);
      const size = Math.min((narrow ? .235 : .128)*w/rects.get(el).width, narrow ? 1.25 : 1.48);
      const begin = 315 + i*75;
      track(el, [
        [begin,at(.5,.68,.13,43),0,'ease-out'],
        [begin+345,at(x-side*.035,y-.09,size*1.03,21),1,'ease-out'],
        [OPEN,at(x,y,size,12)],
        [narrow ? 1740 : 1700+i*45,at(farX,farY,size*1.07,side>0 ? 21 : 17)],
        [2080+i*40,at(narrow ? farX : (i%2 ? .91 : .39), i<2 ? .155 : (narrow ? .48 : .86),size*.85,-12)],
        [2670+i*70,resting]
      ]);
    });

    const chart = one('.ac-chart');
    track(chart, [
      [1830,pose(chart,.5,.66,.1,12),0,'ease-out'],
      [2460,'translateY(-3%) rotate(-2deg) scale(1.04)'], [2810,resting]
    ]);
    const text = preview.querySelectorAll('.ac-example > :not(dl), .ac-example dl > div');
    text.forEach((el,i) => {
      const from = 1920 + 91*i;
      track(el, [
        [from,pose(el,.5,.68,.28,i%2 ? 6 : -7),0,'cubic-bezier(.24,.72,.24,1)'],
        [from+510,resting]
      ]);
    });

    // Only a handful of sparkles. Their second, wider arc follows the scroll.
    const sparks = document.createDocumentFragment();
    for (let i=0; i<16; i++) {
      const spark = document.createElement('i');
      spark.className = 'ac-fleck';
      spark.setAttribute('aria-hidden','true');
      spark.textContent = ['✦', '+', '', ''][i%4];
      sparks.append(spark);
      const side = i%2 ? 1 : -1;
      const x = side*w*(.13 + (i*11%16)*.022);
      const y = -h*(.04 + (i*7%16)*.034);
      const fly = (k,dy) => `translate(${x*k}px,${y*k+dy}px) rotate(${i*31*k}deg)`;
      track(spark, [
        [325+i*11,'scale(.2)',0,'ease-out'],[850,fly(.88,-36),1],
        [OPEN,fly(.85,8),.74],[1670,fly(1.24,-8),.9],[2200,fly(1.52,38),0]
      ]);
    }
    active.stage.append(sparks);
  }

  function request() {
    if (active && !frame) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    if (!active) return;
    const {tracks,started} = active;
    if (!tracks.length) return;
    const travel = preview.scrollHeight - preview.clientHeight;
    const p = clamp(preview.scrollTop/Math.max(1,travel));
    const elapsed = Math.min(OPEN, Math.max(now-started, OPEN*clamp(p*5)));
    const time = elapsed + (END-OPEN)*p;
    // The first rAF timestamp can precede the click handler's start time.
    if (elapsed < OPEN) request();
    const previous = active.time;
    if (time === previous) return;
    active.time = time;
    for (const {animation, start, end} of tracks) {
      if (previous != null && ((time <= start && previous <= start) || (time >= end && previous >= end))) continue;
      animation.currentTime = time;
    }
    active.progress.style.transform = `scaleX(${p})`;
    // Keep keyboard scrolling in the subject when a control leaves the scene.
    if ((time > 1890 && document.activeElement === active.jump) ||
        (time < 2480 && active.example.contains(document.activeElement))) {
      preview.focus({preventScroll:true});
    }
    if (active.jump.inert !== (time > 1890)) active.jump.inert = time > 1890;
    if (active.example.inert !== (time < 2480)) active.example.inert = time < 2480;
    if (active.jumpToCase && p >= .99) {
      one('#ac-case').focus({preventScroll:true});
      active.jumpToCase = false;
    }
  }

  function clearTracks() {
    for (const {animation} of active.tracks) animation.cancel();
    active.tracks.length = 0;
    active.time = null;
    active.jump.inert = active.example.inert = false;
    active.progress.style.removeProperty('transform');
    preview.querySelectorAll('.ac-fleck').forEach(el => el.remove());
  }

  function layout(source) {
    clearTracks();
    const animate = canMove() && !short.matches && !!preview.animate;
    preview.classList.toggle('ac-live', animate);
    if (animate) choreograph(source);
    active.started = source ? performance.now() : -OPEN;
    render(performance.now());
  }

  function openFile(file) {
    const source = file.querySelector('.ac-folder').getBoundingClientRect();
    if (active) clearPreview();
    const key = file.dataset.topic;
    file.setAttribute('aria-expanded','true');
    preview.style.setProperty('--file-color', getComputedStyle(file).getPropertyValue('--file-color'));
    preview.dataset.topic = key;
    preview.innerHTML = contents(file);
    preview.hidden = false;
    active = {
      file, y:scrollY, returnUrl:history.state?.returnUrl, stage:one('.ac-stage'), tracks:[],
      jump:one('.ac-jump'), example:one('.ac-example'), progress:one('.ac-progress')
    };
    document.documentElement.classList.add('ac-pinned');
    preview.scrollTop = 0;
    preview.focus({preventScroll:true});
    // Remove off-screen controls from the tab order until the visitor exits.
    active.background = [...document.querySelectorAll(
      'body > .skip, body > .mast, body > footer, main > :not(#academy), #academy > .wrap'
    )].filter(el => !el.inert);
    active.background.forEach(el => { el.inert = true; });
    layout(source);
    if (active.tracks.length) {
      active.fade = shelf.parentElement.animate([
        {transform:'scale(1)'}, {transform:'scale(.96)',opacity:0,filter:'blur(3px)'}
      ],{duration:520,easing:'ease-out'});
      active.hideFile = file.animate([{opacity:0},{opacity:0}],520);
    }
  }

  function clearPreview() {
    cancelAnimationFrame(frame);
    frame = 0;
    active.fade?.cancel();
    active.hideFile?.cancel();
    clearTracks();
    active.background.forEach(el => { el.inert = false; });
    active.file.setAttribute('aria-expanded','false');
    active = null;
    preview.hidden = true;
    preview.classList.remove('ac-live');
    document.documentElement.classList.remove('ac-pinned');
    preview.replaceChildren();
  }

  function leave() {
    if (!active || active.leaving) return;
    active.leaving = true;
    if (history.state?.academyPreview) history.back();
    else restore();
  }

  function restore() {
    const {file,y} = active;
    clearPreview();
    window.scrollTo({top:y,behavior:'instant'});
    file.focus({preventScroll:true});
    highlight(file);
    const rect = file.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) {
      file.scrollIntoView({block:'center',behavior:'instant'});
    }
  }

  preview.addEventListener('click', event => {
    if (event.target.closest('.ac-close,.ac-return')) leave();
    if (event.target.closest('.ac-jump')) {
      const top = active.tracks.length
        ? preview.scrollHeight - preview.clientHeight
        : active.example.offsetTop - 16;
      preview.scrollTo({top,behavior:canMove() ? 'smooth' : 'instant'});
      if (active.tracks.length) active.jumpToCase = true;
      else one('#ac-case').focus({preventScroll:true});
    }
  });
  window.addEventListener('keydown', event => {
    if (active && event.key === 'Escape') leave();
  });
  preview.addEventListener('scroll', request, {passive:true});
  window.addEventListener('resize', () => { if (active) layout(); });
  window.addEventListener('qn:motion', () => { if (active) layout(); });
  reduced.addEventListener('change', () => { if (active) layout(); });
  if (history.state?.academyPreview) history.replaceState(null, '');
  window.addEventListener('popstate', event => {
    const file = files.find(item => item.dataset.topic === event.state?.academyPreview);
    if (active && (active.leaving || (!file && location.href === active.returnUrl))) {
      // Let the browser finish restoring the fragment before returning focus.
      const closing = active;
      requestAnimationFrame(() => { if (active === closing) restore(); });
    } else if (file) openFile(file);
    else if (active) clearPreview();
  });
  bindFiles();
})();

