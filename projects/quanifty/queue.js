(() => {
  const wrap = document.querySelector('#queue > .wrap');
  if (!wrap || wrap.querySelector('.queue-lab')) return;

  const header = document.createElement('div');
  header.className = 'queue-intro';
  const title = document.createElement('div');
  const copy = document.createElement('div');
  title.append(wrap.querySelector('.eyebrow'), wrap.querySelector('h2'));
  copy.append(...wrap.children);
  header.append(title, copy);

  // Each ticket represents a 100-share order, served in arrival order.
  const lab = document.createElement('div');
  lab.className = 'queue-lab';
  const tickets = Array.from({length: 10}, (_, i) => `
    <div class="queue-ticket" style="--i:${i}">
      <div class="queue-stamp">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3">
          <circle cx="24" cy="24" r="21"/><path d="M13 24l8 8 14-16" stroke-width="5"/>
        </svg>
        Filled
      </div>
      <div class="queue-slip">
        <span>${i === 9 ? 'You' : 'Buy'}</span>
        <b>${String(i + 1).padStart(2, '0')}</b>
        <span>100 SH</span>
      </div>
      <div class="queue-stub"></div>
    </div>`).join('');

  lab.innerHTML = `
    <div class="queue-roll" aria-hidden="true">${tickets}</div>
    <div class="queue-controls">
      <div class="queue-input">
        <label for="queue-range">Shares sold <b aria-hidden="true">0</b></label>
        <button type="button" class="queue-reset">
          <svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9a7 7 0 1 1 1.2 5M3 3v6h6"/></svg>
          Reset
        </button>
        <input id="queue-range" type="range" value="0" min="0" max="1000" step="100">
        <div class="queue-ticks">
          <span>0</span>
          <button type="button" class="queue-jump">Jump to 600</button>
          <span>1,000</span>
        </div>
      </div>
      <div class="queue-feedback" role="status" aria-atomic="true">
        <strong></strong>
        <p></p>
      </div>
    </div>`;
  wrap.append(header, lab);

  const slider = lab.querySelector('input');
  const number = lab.querySelector('label b');
  const slips = lab.querySelectorAll('.queue-ticket');
  const headline = lab.querySelector('strong');
  const explanation = lab.querySelector('p');
  let previous = 0;

  function update() {
    const shares = Number(slider.value);
    const sold = shares / 100;
    const formatted = shares.toLocaleString('en-IN');
    slider.style.setProperty('--sold', `${sold * 10}%`);
    slider.setAttribute('aria-valuetext', `${formatted} shares`);
    number.textContent = formatted;
    slips.forEach((ticket, i) => {
      if (ticket.classList.contains('queue-filled') === (i < sold)) return;
      // A single jump through the queue peels several slips in order.
      const delay = sold > previous ? i - previous : previous - i - 1;
      ticket.style.setProperty('--lag', `${delay * 28}ms`);
      ticket.classList.toggle('queue-filled', i < sold);
    });
    previous = sold;

    let message;
    if (!sold) {
      message = ['You’re tenth in line.', 'Earlier orders go first at the same price. Move the slider to 600 to replay the sale.'];
    } else if (sold === 6) {
      message = ['Your order stays open.', 'The first six buyers took all 600 shares. There are still 300 shares ahead of you.'];
    } else if (sold === 9) {
      message = ['You’re next in line.', 'All nine earlier orders have filled. Your order for 100 shares is still waiting.'];
    } else if (sold === 10) {
      message = ['Your order fills.', 'If sellers traded 1,000 shares, the last 100 would reach you.'];
    } else {
      message = [`${900 - shares} shares ahead.`, sold < 6
        ? 'Each ticket represents 100 shares. Keep going to 600 to see the original sale.'
        : `What if sellers traded ${shares} shares? You’d still be waiting behind ${9 - sold === 1 ? 'one buyer' : 'two buyers'}.`];
    }
    [headline.textContent, explanation.textContent] = message;
  }

  slider.addEventListener('input', update);
  lab.querySelector('.queue-jump').addEventListener('click', () => {
    slider.value = 600;
    update();
  });
  lab.querySelector('.queue-reset').addEventListener('click', () => {
    slider.value = 0;
    update();
  });
  update();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      lab.classList.add('queue-arrive');
      observer.disconnect();
    });
    observer.observe(lab);
  }
})();
