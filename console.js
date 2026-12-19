(() => {
  const toy = document.querySelector('#toy');
  const shell = toy.querySelector('.shell');
  const machine = toy.querySelector('.machine');
  const plate = toy.querySelector('.plate');
  // Build the rounded side wall with a recessed parting line.
  for (let i = 1; i < 24; i++) {
    const layer = document.createElement('div');
    layer.className = 'layer' + (i === 11 || i === 12 ? ' seam' : i > 12 ? ' front' : '');
    layer.style.transform = 'translateZ(' + (i * .11) + 'em)';
    shell.insertBefore(layer, plate);
  }
  const dial = document.getElementById('dial');
  const ticker = document.getElementById('ticker');
  const price = document.getElementById('price');
  const change = document.getElementById('change');
  const graph = document.getElementById('graph');
  const bars = document.getElementById('bars');
  const read = document.getElementById('read');
  const quotes = new Map(
    Array.from(document.querySelectorAll('[data-quote]'), quote => [quote.dataset.quote, quote])
  );
  const stocks = [
    {name:'Cedar', start:100, prices:[99.2,99.6,99.4,100.3,100,99.5,98.9,99.1,99.7,100.3,100.15,100.6,100.3,99.6,99.9,100.6,100.9,100.2,100.75,101.5,102]},
    {name:'Juniper', start:240, prices:[241.2,241.6,241.3,241.1,240.2,239.7,239.2,240.1,239.9,240.6,241,240.3,239.5,240.1,240.73,240.6,240.9,240.5,239.6,239,239.4]},
    {name:'Banyan', start:54, prices:[54.55,55.2,54.7,54.8,54.1,54.4,53.8,53.5,52.7,53.3,53.68,53.4,52.8,53.2,53.3,53.94,53.74,54.7,55.18,55.37,54.93]}
  ];
  let turns = 0;
  const stock = () => stocks[turns % stocks.length];
  function render() {
    const {name, prices, start} = stock();
    const last = prices.at(-1);
    const diff = (last / start - 1) * 100;
    ticker.textContent = name.toUpperCase();
    price.textContent = '₹' + last.toFixed(2);
    change.textContent = (diff >= 0 ? '+' : '−') + Math.abs(diff).toFixed(2) + '%';
    const direction = diff >= 0 ? 'up' : 'down';
    change.dataset.direction = direction;
    const quote = quotes.get(name);
    quote.dataset.direction = direction;
    quote.querySelector('b').textContent = price.textContent;
    quote.querySelector('em').textContent = change.textContent;
    graph.setAttribute('aria-label', name + ' fictional price, from ₹' + prices[0].toFixed(2) + ' to ' + price.textContent);
    const low = Math.min(...prices), high = Math.max(...prices);
    const y = value => 105 - (value - low) / Math.max(.01,high - low) * 93;
    bars.innerHTML = prices.slice(1).map((close, i) => {
      const open = prices[i];
      const top = Math.min(y(open),y(close)), height = Math.max(3,Math.abs(y(open) - y(close)));
      const color = close > open ? 'var(--chart-up)' : 'var(--chart-down)';
      return '<g transform="translate(' + (8.5 + i * 17) + ',0)"><g class="' + (i === 19 ? 'last' : '') +
        '"><path stroke="' + color + '" stroke-width="2" d="M0 ' + (top-5-i%7) + 'V' + (top+height+4+i%5) +
        '"/><rect x="-5" width="10" y="' + top + '" height="' + height + '" fill="' + color + '"/></g></g>';
    }).join('');
  }
  const prompt = read.innerHTML;
  dial.addEventListener('click', () => {
    turns++;
    dial.style.setProperty('--turn', (turns * 120 - 35) + 'deg');
    read.innerHTML = prompt;
    render();
  });
  for (const button of toy.querySelectorAll('.key')) {
    button.addEventListener('click', () => {
      const dir = Math.random() < .5 ? -1 : 1;
      const {prices} = stock();
      prices.push(Number((prices.at(-1) + dir*(.2 + Math.random() * .75)).toFixed(2)));
      prices.shift();
      read.innerHTML = (dir === 1 ? '▲ Up' : '▼ Down') +
        '<span>' + (dir === Number(button.dataset.dir) ? 'Got it! Play again' : 'Try again') + '</span>';
      render();
    });
  }
  render();

  let x = 0, y = 0, toX = 0, toY = 0, scroll = 0, frame = 0;
  const enabled = () => document.documentElement.dataset.motion === 'on';
  function paint() {
    frame = 0;
    if (!enabled()) return;
    x += (toX - x) * .14;
    y += (toY - y) * .14;
    machine.style.setProperty('--pitch', (-y * 8 - scroll * 22) + 'deg');
    machine.style.setProperty('--yaw', (x * 10 + scroll * 20) + 'deg');
    machine.style.setProperty('--roll', (-scroll * 22) + 'deg');
    machine.style.setProperty('--z', (scroll * 9) + 'em');
    if (Math.abs(toX-x) + Math.abs(toY-y) > .005) request();
  }
  function request() {
    if (!frame && enabled()) frame = requestAnimationFrame(paint);
  }
  function move(event) {
    if (!enabled() || event.pointerType !== 'mouse') return;
    const box = toy.getBoundingClientRect();
    toX = (event.clientX - box.left) / box.width * 2 - 1;
    toY = (event.clientY - box.top) / box.height * 2 - 1;
    request();
  }
  toy.addEventListener('pointermove',move);
  toy.addEventListener('pointerleave',() => {toX = toY = 0; request()});
  const refresh = () => {
    const box = toy.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, -box.top / box.height));
    if (fraction !== scroll) {scroll = fraction; request()}
    shell.style.animationPlayState = box.bottom < 0 || document.hidden ? 'paused' : 'running';
  };
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('qn:motion',request);
  refresh();
})();
