// The same oblique projection is used for every object on the miniature floor.
// X and Y run along the floor tiles. Z is height above the floor.
(() => {
  const section = document.querySelector('#contests');
  const wrap = section?.querySelector('.wrap');
  if (!wrap || wrap.querySelector('.floor-stage')) return;

  const ink = '#0d0c10';
  const light = '#b1adbd';
  const lavender = '#c899f5';
  const teal = '#55dbcf';
  const amber = '#f2ca73';
  const dark = '#3b3546';
  const deskLight = [light, '#81788f', '#51495f'];
  const steel = ['#81788f', '#51495f', ink];
  const enamel = ['#c899f5', lavender, '#6b478f'];
  const slope = 0.435;
  const pos = (x, y, z = 0) => [x - y, +(slope * (x + y) - z).toFixed(2)];
  const point = (...args) => pos(...args).join(',');
  const poly = (color, ...points) =>
    `<polygon fill="${color}" points="${points.map(p => point(...p)).join(' ')}"/>`;
  const oval = (x, y, rx, ry, fill, attrs = '') =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attrs}/>`;
  const planar = (x, y, z, content) =>
    `<g transform="matrix(1 ${slope} -1 ${slope} ${pos(x, y, z).join(' ')})">${content}</g>`;

  function block(x, y, z, w, d, h, [top, left, right]) {
    const X = x + w, Y = y + d, Z = z + h;
    return poly(right, [X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])
      + poly(left, [x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])
      + poly(top, [x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]);
  }

  function platform() {
    const size = 428;
    let grid = '';
    for (let i = 1; i < 8; i++) {
      const n = size * i / 8;
      grid += `M${point(n, 0)}L${point(n, size)}M${point(0, n)}L${point(size, n)}`;
    }
    return `<g transform="translate(470 231)">
      <g class="floor-base">
        <g transform="translate(0 39)" opacity=".22" stroke="none">
          ${poly('#54376c', [0, 0], [size, 0], [size, size], [0, size])}
        </g>
        ${block(0, 0, -27, size, size, 19, ['#2b2336', '#51495f', '#352b42'])}
        ${block(0, 0, -8, size, size, 8, ['#332b3c', '#5b4d68', '#3d3149'])}
        <path d="${grid}" fill="none" stroke="#c899f54f" stroke-width="1.5"/>
        <path d="M-406 195l14 6m8 3.5 14 6m8 3.5 14 6M406 195l-14 6m-8 3.5-14 6m-8 3.5-14 6" stroke-width="4"/>
      </g>
    </g>`;
  }

  function chair(color) {
    return `<g transform="translate(-58 39)">
      <g fill="none" stroke-width="7">
        <path d="M-35 -1L0 -9L35 -3M-15 10L0 -9L14 -22M0 -9V-40"/>
        <path d="M-34 -1L0 -9L34 -3M-15 10L0 -9L14 -22M0 -9V-40" stroke="#9b82b4" stroke-width="2"/>
      </g>
      ${[[-35, 2], [-15, 12], [35, 0], [14, -20]].map(([x, y]) => oval(x, y, 5, 5, dark)).join('')}
      <path d="M-45 -46l42 -20q4 -2 8 0l38 17q6 3 4 11l-1 3q-1 3 -5 5l-38 16q-4 2 -9 0l-38 -18q-7 -5 -1 -14Z" fill="${color[2]}"/>
      <path d="M-45 -46l42 -20q4 -2 8 0l38 17q9 4 0 9L3 -23q-4 2 -9 0l-39 -18q-4 -3 0 -5Z" fill="${color[0]}"/>
      <path d="M-30 -56v-14l-19 8v14M34 -32v-14l-18 8v13" fill="none" stroke-width="5"/>
      <path d="M-45 -47q-7 -7 -6 -41q0 -9 9 -10l44 19q6 3 5 12l-3 39q-1 6 -8 5Z" fill="${color[2]}"/>
      <path d="M-39 -95q-13 -6 -13 6l3 34q1 8 7 11l34 16q10 5 10 -3v-37q0 -8 -8 -12Z" fill="${color[1]}"/>
      <path d="M-44 -85l36 16" fill="none" stroke="${color[0]}" stroke-width="4"/>
      <path d="M-31 -60l14 6v20" fill="none" stroke-width="6"/>
    </g>`;
  }

  const screens = [
    `<g stroke-width="2.6">
      <path d="M9 18H40M9 27H29M9 38H20M9 47H26" stroke="${teal}"/>
      <g class="floor-ticket" transform="translate(57 42)">
        <path d="M-23 -16H23V-5a5 5 0 0 0 0 10v11H-23V5a5 5 0 0 0 0 -10Z" fill="${amber}"/>
        <path d="M-13 -13V13" stroke-dasharray="2 4"/>
        <path d="M-3 -1l6 6 11 -11" fill="none" stroke-width="4"/>
      </g>
      <path d="M89 20h13M89 29h18M89 39h15M89 49h10M9 64h98" stroke="${lavender}"/>
    </g>`,
    `<g stroke-width="1"><path d="M8 23H108M8 40H108M8 57H108" stroke="#5b4878"/>
      ${[42, 36, 39, 47, 33, 23, 27, 30, 17].map((y, i) =>
        `<g fill="${[2, 3, 6, 7].includes(i) ? '#ff8598' : teal}" stroke="none">
          <rect x="${14 + i * 11}" y="${y - 6}" width="2" height="23"/>
          <rect x="${11 + i * 11}" y="${y}" width="8" height="11"/>
        </g>`).join('')}
      <path class="floor-trace" pathLength="1" d="M8 62l18 -10 17 8 24 -21 20 5 20 -13" fill="none" stroke="${amber}" stroke-width="3"/>
    </g>`,
    `<g stroke="none">
      ${[23, 37, 16].map((h, i) =>
        `<rect class="floor-score" x="${21 + i * 26}" y="${60 - h}" width="22" height="${h}" rx="2" fill="${[teal, lavender, amber][i]}"/>`).join('')}
      <path d="M58 6l2.5 5.3 6 .7 -4.5 4.2 1.2 5.8 -5.2 -3 -5.2 3 1.2 -5.8 -4.5 -4.2 6 -.7Z" fill="${amber}"/>
      <path d="M13 65H103" stroke="${light}" stroke-width="2.5"/>
    </g>`
  ];

  function monitor(index) {
    return `${block(-19, -30, 77, 38, 21, 3, steel)}
      ${block(-5, -26, 80, 10, 7, 24, steel)}
      <g transform="translate(${point(-58, -17, 174)}) skewY(23.51)">
        <rect x="7" y="-6" width="116" height="79" rx="5" fill="#51495f"/>
        <rect width="116" height="79" rx="5" fill="${dark}"/>
        <rect x="4" y="4" width="108" height="66" rx="2" fill="${ink}"/>
        <rect class="floor-display" x="5" y="5" width="106" height="64" rx="2" fill="#25212e" stroke="none"/>
        <path d="M9 10h14m5 0h3" stroke="${light}" stroke-width="2"/>
        ${screens[index]}
        ${oval(105, 74, 1.8, 1.8, teal, 'stroke="none"')}
      </g>`;
  }

  function coffee() {
    return `<g transform="translate(${point(70, -2, 78)})">
      ${oval(0, 0, 14, 6, '#51495f', 'stroke="none"')}
      <path d="M7 -16C24 -19 20 -2 7 -5" fill="none" stroke-width="5"/>
      <path d="M7 -16C24 -19 20 -2 7 -5" fill="none" stroke="${lavender}" stroke-width="2"/>
      <path d="M-10 -21l2 18Q0 4 8 -3l2 -18Z" fill="${lavender}"/>
      ${oval(0, -21, 10, 4, light)}
      ${oval(0, -20, 7, 2, '#231438', 'stroke="none"')}
      <path class="floor-steam" d="M-2 -31q-4 -4 0 -8t0 -8M6 -30q4 -4 0 -8" fill="none" stroke-width="2"/>
    </g>`;
  }

  function workstation(index) {
    const x = [464, 253, 687][index];
    const y = [313, 410, 410][index];
    const face = index === 2 ? -1 : 1;
    const seat = [deskLight, enamel, ['#55dbcf', '#4d9189', '#24695f']][index];
    return `<g class="floor-space" data-space="${index}" transform="translate(${x} ${y})">
      ${planar(-86, -46, 0, '<rect width="188" height="122" rx="16" fill="#51495f" stroke="none" opacity=".46"/>')}
      ${oval(face * -62, 48, 49, 20, '#10081a', 'opacity=".32" stroke="none"')}
      <g class="floor-lift">
        <g transform="scale(${face} 1)">
          ${[-78, 68].flatMap(a => [-32, 26].map(b => block(a, b, 0, 10, 10, 69, steel))).join('')}
          ${block(42, -34, 9, 43, 64, 57, deskLight)}
          ${[12, 30, 48].map(z => `${block(44, 31, z, 39, 3, 15, deskLight)}
             <path d="M${point(58, 35, z + 9)}l10 4.35" stroke-width="3"/>`).join('')}
          ${block(-90, -46, 67, 180, 92, 10, deskLight)}
          ${monitor(index)}
          ${block(-38, 9, 77, 74, 22, 3, steel)}
          ${planar(-38, 9, 80, '<path d="M3 5H71M3 11H71M3 17H19M22 17H50M53 17H71" stroke="#e9e3ef" stroke-width="3" stroke-dasharray="3 4"/><path d="M22 17H47" stroke="#e9e3ef" stroke-width="3"/>')}
          ${planar(47, 13, 78, '<rect width="22" height="23" rx="5" fill="#796292" stroke="none"/><rect x="5" y="2" width="11" height="16" rx="5" fill="#b1adbd"/>')}
          ${block(-79, -10, 77, 27, 32, index === 1 ? 4 : 11, deskLight)}
          ${planar(-79, -10, index === 1 ? 81 : 88, `<rect width="27" height="32" fill="${index === 0 ? amber : light}"/><path d="M5 7H20M5 13H23M5 19H16" stroke-width="1.8"/>`)}
          ${coffee()}
          ${chair(seat)}
        </g>
      </g>
    </g>`;
  }

  function plant() {
    return `<g transform="translate(470 536)">
      ${oval(4, 1, 47, 18, '#160d22', 'stroke="none" opacity=".5"')}
      <g class="floor-plant">
        <path d="M-31 -52L-23 -5C-20 10 20 10 23 -5L31 -52Z" fill="${lavender}"/>
        <path d="M-26 -42l6 33" stroke="#c899f5" stroke-width="5"/>
        <path d="M-34 -57v12c0 18 68 18 68 0v-12Z" fill="#9e78bf"/>
        ${oval(0, -57, 34, 13, light)}${oval(0, -57, 29, 10, dark)}
        ${[[-47, 74], [22, 81], [66, 61], [-11, 91], [-73, 58], [42, 55], [-33, 56]].map(([angle, h], i) =>
          `<g transform="translate(0 -58) rotate(${angle})">
            <path d="M0 -8Q-27 -35 0 ${-h}Q27 -38 0 -8Z" fill="${['#405a62', '#4d9189', '#55dbcf', '#396e72'][i % 4]}"/>
            <path d="M0 0V${13 - h}" stroke-width="2" stroke="#333862"/>
          </g>`).join('')}
      </g>
    </g>`;
  }
  const steps = [
    ['Enter', 'Pick a contest', 'Check the rules and start time, then enter for free.'],
    ['Trade', 'Trade together', 'Everyone trades in the same fictional market using virtual cash.'],
    ['Rank', 'Check the standings', 'Your final virtual balance determines your rank.']
  ];
  const symbols = [
    '<path d="M4 9h32v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8Z" fill="#f2ca73"/><path d="M13 11v18" stroke-dasharray="2 4"/><path d="m18 20 4 4 8-8"/>',
    '<path d="M8 9v24m12-21v22M32 4v22"/><rect x="4" y="13" width="8" height="14" fill="#55dbcf"/><rect x="16" y="18" width="8" height="11" fill="#c899f5"/><rect x="28" y="9" width="8" height="12" fill="#55dbcf"/>',
    '<path d="M4 34V23h11v11Z" fill="#55dbcf"/><path d="M15 34V17h10v17Z" fill="#c899f5"/><path d="M25 34v-8h11v8Z" fill="#55dbcf"/><path d="m20 2 2 4 5 .5-3.5 3.5.5 4-4-2-4 2 .5-4-3.5-3.5 5-.5Z" fill="#f2ca73"/>'
  ];
  const copy = document.createElement('div');
  copy.className = 'floor-copy';
  copy.append(...wrap.childNodes);
  const interactive = document.createElement('div');
  interactive.className = 'floor-interactive';
  interactive.innerHTML = `
    <div class="floor-stage" role="group" aria-label="Select a desk to explore how contests work">
      <svg viewBox="0 0 940 660" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">
        <g stroke-width="3.8">
          <path d="M268 42v32m-16-16h32M90 277l12 12m-12 0 12-12M855 248v22m-11-11h22"/>
          <path d="M690 40q0 24 21 24-21 0-21 24 0-24-21-24 21 0 21-24Z" fill="${amber}"/>
          <circle cx="324" cy="127" r="6" fill="${lavender}"/><circle cx="810" cy="322" r="5" fill="${light}"/>
        </g>
        ${platform()}${steps.map((_, i) => workstation(i)).join('')}${plant()}
      </svg>
      ${steps.map(([label, title], i) => `<button class="floor-select" type="button" aria-controls="floor-note"
        aria-label="Step ${i + 1}. ${label}. ${title}" aria-pressed="false"><span><b>0${i + 1}</b>${label}</span></button>`).join('')}
    </div>
    <div id="floor-note" role="status" aria-atomic="true"></div>`;
  wrap.append(copy, interactive);

  const controls = [...interactive.querySelectorAll('.floor-select')];
  const desks = [...interactive.querySelectorAll('.floor-space')];
  const note = interactive.querySelector('#floor-note');
  function activate(index) {
    if (controls[index].getAttribute('aria-pressed') === 'true') return;
    controls.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      desks[i].classList.toggle('is-lit', index === i);
    });
    const [, title, body] = steps[index];
    note.innerHTML = `<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${symbols[index]}</svg>
      <div><strong>${title}</strong><span>${body}</span></div>`;
  }
  controls.forEach((button, i) => {
    button.addEventListener('click', () => activate(i));
    button.addEventListener('focus', () => activate(i));
    button.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') activate(i);
    });
  });
  activate(0);

  if (!('IntersectionObserver' in window)) return;
  const intro = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    intro.disconnect();
    if (document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    interactive.classList.add('floor-assembling');
    const finish = () => {
      interactive.classList.remove('floor-assembling');
      window.removeEventListener('qn:motion', finish);
    };
    window.addEventListener('qn:motion', finish);
    setTimeout(finish, 1200);
  });
  intro.observe(interactive);
})();
