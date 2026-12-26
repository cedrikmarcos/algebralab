import { group } from './core.js';

const tools = [
  ['explorar', 'Explorador de grupos', 'Conheça os elementos, a ordem e as propriedades de cada grupo.', 'book', 'blue'],
  ['grafo', 'Grafo de Cayley', 'Siga os geradores e veja como eles conectam os elementos.', 'graph', 'purple'],
  ['subgrupos', 'Subgrupos', 'Encontre subgrupos e investigue os elementos que os geram.', 'layers', 'teal'],
  ['classes', 'Classes laterais', 'Compare as partições à esquerda e à direita de um subgrupo.', 'orbit', 'orange'],
  ['reticulado', 'Reticulado de subgrupos', 'Visualize as relações de inclusão entre os subgrupos.', 'lattice', 'purple'],
  ['tabela', 'Tabela de Cayley', 'Consulte o resultado da operação para cada par de elementos.', 'table', 'teal'],
  ['quociente', 'Grupos quocientes', 'Explore classes laterais e a operação no grupo quociente.', 'quotient', 'orange'],
  ['geometria', 'Simetrias geométricas', 'Aplique rotações e reflexões a um polígono regular.', 'geometry', 'blue']
];

const icons = {
  book: '<path d="M3 5.5c3-1 5.8-.5 9 1.4 3.2-1.9 6-2.4 9-1.4v13c-3-1-5.8-.5-9 1.4-3.2-1.9-6-2.4-9-1.4zM12 7v12"/>',
  graph: '<path d="m7 6 10 3M6 8l3 9m2 0 6-6"/><circle cx="5" cy="5.5" r="2.4"/><circle cx="19" cy="9.5" r="2.4"/><circle cx="9.5" cy="19" r="2.4"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  orbit: '<ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(-38 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="5" transform="rotate(38 12 12)"/><circle cx="12" cy="12" r="1"/>',
  lattice: '<path d="m11 5-5.5 5.5m7.5-5.5 5.5 5.5M5.5 13.5 11 19m7.5-5.5L13 19"/><circle cx="12" cy="4" r="1.8"/><circle cx="4.5" cy="12" r="1.8"/><circle cx="19.5" cy="12" r="1.8"/><circle cx="12" cy="20" r="1.8"/>',
  table: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M4 9h16M4 14.5h16M9 4v16m5.5-16v16"/>',
  quotient: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m6 18 6-12m1 12 6-12"/>',
  geometry: '<path d="m12 3 8.7 5v9L12 22l-8.7-5V8zM12 3v19" /><path d="m4 8 16 9" stroke-dasharray="2.5 3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal: '<path d="M6 18 18 6M7 6h11v11"/>'
};

function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}

const palette = [
  ['#dce7ff', '#6481bf'], ['#e3ddf7', '#9784bb'], ['#f4dce6', '#b98096'],
  ['#f8e3cc', '#bd966b'], ['#e7edcc', '#99a86d'], ['#ceebe4', '#70a99d']
];
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function graphMarkup(n) {
  const g = group('D' + n);
  const coords = Array.from({ length: n * 2 }, (_, i) => {
    const angle = -Math.PI / 2 + (i % n) * 2 * Math.PI / n;
    const radius = i < n ? 133 : 71;
    return [210 + radius * Math.cos(angle), 159 + radius * Math.sin(angle)];
  });
  let edges = '';
  function edge(a, b, rotation) {
    const [x, y] = coords[a], [u, v] = coords[b];
    const midX = (x + u) / 2, midY = (y + v) / 2;
    const angle = Math.atan2(v - y, u - x) * 180 / Math.PI;
    edges += '<g class="' + (rotation ? 'h-rotation' : 'h-reflection') + '"><path d="M' + x + ' ' + y + 'L' + u + ' ' + v + '"/>';
    if (rotation) edges += '<path d="m-4 -3 5 3-5 3" transform="translate(' + midX + ' ' + midY + ') rotate(' + angle + ')" class="h-head"/>';
    edges += '</g>';
  }
  for (let i = 0; i < n * 2; i++) {
    edge(i, g.mul(i, 1), true);
    if (i < n) edge(i, g.mul(i, n), false);
  }
  const nodes = coords.map(([x, y], i) => {
    const k = i % n, [fill, stroke] = palette[k];
    const label = (k ? 'r' + (k === 1 ? '' : superscripts[k]) : '') + (i >= n ? 's' : k ? '' : 'e');
    return '<g transform="translate(' + x + ' ' + y + ')"><circle r="15" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/><text class="h-node-label" text-anchor="middle" dy=".33em">' + label + '</text></g>';
  }).join('');
  return '<svg class="h-graph" role="img" aria-label="Grafo de Cayley do grupo diedral de ordem ' + (2 * n) + '. As rotações percorrem dois ciclos e as reflexões unem os ciclos." viewBox="0 0 420 318">' + edges + nodes + '</svg>';
}

export function home(el, go) {
  const cards = tools.map(([id, title, summary, symbol, color]) =>
    '<button class="h-card" data-route="' + id + '"><span class="h-card-top"><span class="h-icon h-' + color + '">' + icon(symbol) + '</span><span class="h-card-arrow">' + icon('diagonal') + '</span></span><strong>' + title + '</strong><span class="h-summary">' + summary + '</span></button>'
  ).join('');
  el.innerHTML = `<div class="home">
    <section class="h-hero" aria-labelledby="h-title">
      <div class="h-intro"><div class="h-kicker"><span></span>Laboratório de álgebra abstrata</div>
        <h1 id="h-title">Teoria dos grupos<br><em>em movimento.</em></h1>
        <p>Explore grupos finitos com grafos, tabelas e simetrias. Escolha um exemplo e descubra como seus elementos se relacionam.</p>
        <div class="h-actions"><button class="h-primary" data-route="explorar">Explorar grupos ${icon('arrow')}</button><button class="h-guide" data-route="guia">${icon('book')} Guia</button></div>
      </div>
      <figure class="h-figure"><div class="h-figure-top"><strong>Grafo de Cayley</strong><select aria-label="Grupo do grafo de Cayley"><option value="6">D₆ · Hexágono</option><option value="4">D₄ · Quadrado</option><option value="3">D₃ · Triângulo</option></select></div>
        <div class="h-plot"></div><figcaption><span class="h-key h-key-r"></span>Rotação <i>r</i><span class="h-key h-key-s"></span>Reflexão <i>s</i></figcaption>
      </figure>
    </section>
    <section class="h-tools" id="ferramentas" aria-labelledby="h-tools-title"><h2 id="h-tools-title">Ferramentas</h2>
      <p>Escolha uma ferramenta para investigar a estrutura de um grupo.</p>
      <div class="h-grid">${cards}</div>
    </section></div>`;
  const select = el.querySelector('.h-figure select');
  const plot = el.querySelector('.h-plot');
  function draw() { plot.innerHTML = graphMarkup(Number(select.value)); }
  select.addEventListener('change', draw);
  draw();
  for (const link of el.querySelectorAll('[data-route]')) {
    link.addEventListener('click', () => go(link.dataset.route, link.dataset.route === 'explorar' ? 'D' + select.value : undefined));
  }
}

