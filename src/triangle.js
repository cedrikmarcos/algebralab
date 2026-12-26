const center = [240, 172];
const radius = 131;
const letters = ['A', 'B', 'C'];
const colors = ['#5044c9', '#b94b44', '#16766c'];
const step = 2 * Math.PI / 3;
const vertex = index => [-radius * Math.sin(index * step), -radius * Math.cos(index * step)];
const destination = (state, index) => (state % 3 + (state < 3 ? index : -index) + 3) % 3;

export function triangle(el, g, report) {
  el.innerHTML = `<svg viewBox="0 0 480 340" role="group" aria-label="Simetrias do triângulo equilátero" style="display:block;width:100%;height:100%">
    <g transform="translate(${center.join(' ')})">
      <circle r="${radius}" fill="none" stroke="#b7afd3" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1 7"/>
      ${letters.map((_, i) => {
        const [x, y] = vertex(i);
        return `<circle cx="${x}" cy="${y}" r="23" fill="#f8f6ff" stroke="#b7afd3" stroke-width="1.4"/>`;
      }).join('')}
      <g data-turn fill="none" stroke="#5044c9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M138.6 80 A160 160 0 0 0 36 -155.9 M45 -147 l-9 -8.9 12 -3.6"/>
        <text x="175" y="-56" text-anchor="middle" stroke="none" fill="#5044c9" font-size="17" font-weight="700">120°</text>
      </g>
      <polygon data-triangle fill="#e7e1fb" fill-opacity=".91" stroke="#5044c9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path data-axis d="M0 -159v318" fill="none" stroke="#6057aa" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 6"/>
      <circle r="3.6" fill="#8174bc" stroke="#f8f6ff" stroke-width="1.2"/>
      ${letters.map((letter, i) => `<g data-vertex tabindex="0" role="img">
        <title></title><circle r="18.5" fill="${colors[i]}" stroke="#fff" stroke-width="2.5"/>
        <text y=".35em" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">${letter}</text>
      </g>`).join('')}
    </g>
  </svg>`;

  const shape = el.querySelector('[data-triangle]');
  const turn = el.querySelector('[data-turn]');
  const axis = el.querySelector('[data-axis]');
  const vertices = [...el.querySelectorAll('[data-vertex]')];
  const history = [];
  let current = 0;
  let frame = 0;
  let busy = false;

  function draw(before, action, progress) {
    const reflecting = action >= 3;
    const angle = reflecting ? action % 3 * step / 2 : -(action === 2 ? -1 : action) * step * progress;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const fold = Math.cos(Math.PI * progress);
    const points = vertices.map((node, i) => {
      const [x, y] = vertex(destination(before, i));
      const along = x * sin + y * cos;
      const across = x * cos - y * sin;
      const point = reflecting
        ? [along * sin + across * fold * cos, along * cos - across * fold * sin]
        : [x * cos - y * sin, x * sin + y * cos];
      node.setAttribute('transform', `translate(${point.join(' ')})`);
      return point.join(',');
    });
    shape.setAttribute('points', points.join(' '));
    turn.style.display = reflecting || action===2 ? 'none' : '';
    axis.style.display = reflecting ? '' : 'none';
    axis.setAttribute('transform', `rotate(${-60 * (action % 3)})`);
  }

  function notify() {
    vertices.forEach((node, i) => {
      const label = `Vértice ${letters[i]} na posição ${letters[destination(current, i)]}`;
      node.setAttribute('aria-label', label);
      node.querySelector('title').textContent = label;
    });
    report(current, [...history], busy);
  }

  function move(action) {
    const before = current;
    current = g.mul(action, before);
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches || !action ? 0 : 540;
    busy = duration > 0;
    if (!busy) {
      draw(before, action, 1);
      notify();
      return;
    }
    draw(before, action, 0);
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      draw(before, action, t * t * (3 - 2 * t));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        busy = false;
        notify();
      }
    }
    frame = requestAnimationFrame(tick);
    notify();
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    busy = false;
    current = 0;
    history.length = 0;
    draw(0, 0, 1);
    notify();
  }

  reset();
  return {
    apply(action) {
      if (busy || !Number.isInteger(action) || action < 0 || action >= g.labels.length) return;
      history.push(action);
      move(action);
    },
    undo() {
      if (!busy && history.length) move(g.inv[history.pop()]);
    },
    reset
  };
}
