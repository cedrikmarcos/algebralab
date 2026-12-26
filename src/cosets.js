import { cosets, witness } from './core.js'
import { graph } from './graphs.js'

export function classes(el, g, H, a = 0, onSelect) {
  const additive = g.op === '+'
  const op = additive ? '+' : '\\,'
  const left = cosets(g, H), right = cosets(g, H, true)
  const counterexample = witness(g, H)
  const label = i => tex(g.labels[i])
  const classLabel = values => '{' + values.map(x => g.labels[x]).join(', ') + '}'
  const expression = (factor, isRight) => isRight ? 'H' + op + factor : factor + op + 'H'
  const pastel = i => 'hsl(' + Math.round((205 + i * 137.508) % 360) + ',58%,85%)'
  const vertices = [[30,10], [9,46], [51,46]]
  const letters = ['A', 'B', 'C']
  function triangle(x) {
    if (g.name !== 'D3') return ''
    const positions = letters.map((_,i) => (x % 3 + (x < 3 ? i : -i) + 3) % 3)
    const caption = vertices.map((_,i) => letters[positions.indexOf(i)]).join(', ')
    return `<svg class="cs-triangle" viewBox="0 0 60 55" role="img" aria-label="Do topo em sentido anti-horário: ${caption}">
      <polygon points="30,10 9,46 51,46" fill="none" stroke="currentColor" stroke-width="1.5"/>
      ${positions.map((pos,i) => {
        const [vx,vy] = vertices[pos]
        const color = ['#5044c9','#b94b44','#16766c'][i]
        return `<circle cx="${vx}" cy="${vy}" r="8" fill="${color}"/><text x="${vx}" y="${vy}" dominant-baseline="central" text-anchor="middle" fill="#fff" font-size="10" font-weight="bold">${letters[i]}</text>`
      }).join('')}
    </svg>`
  }

  el.innerHTML = `<style>
    .cs-pair,.cs-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(225px,100%),1fr));gap:12px;margin:16px 0}
    .cs-box{min-width:0;border-radius:12px;padding:12px 16px;border:1px solid var(--line);background:var(--bg)}
    .cs-box output,.cs-set{display:flex;flex-wrap:wrap;gap:.25em;align-items:center;margin-top:8px}
    .cs-different{border-radius:5px;background:var(--soft);color:var(--accent);box-shadow:inset 0 -2px currentColor;padding:1px 4px}
    .cs-steps{max-height:22rem;overflow:auto;margin-top:8px}
    .cs-steps table{width:100%;text-align:left;border-collapse:collapse}
    .cs-steps td,.cs-steps th{border-bottom:1px solid var(--line);padding:8px;white-space:nowrap}
    .cs-card{text-align:left;color:#192d47;border:1px solid #b7c6d7;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0}
    .cs-card:hover,.cs-card[aria-current=true]{color:#192d47;box-shadow:inset 0 0 0 2px #334e69}
    .cs-pieces{display:flex;flex-wrap:wrap;gap:5px}.cs-piece{display:grid;justify-items:center}
    .cs-triangle{width:43px;height:40px;display:block}
    .cs-ring{display:block;margin:14px auto;max-height:360px}
    .cs-area details{margin:12px 0}.cs-area summary{cursor:pointer}
    </style>
    <section class="panel cs-area">
      <h2>Forme uma classe lateral</h2>
      <p>Fixe ${math('g')} e use a mesma ${additive ? 'soma' : 'multiplicação'} em cada peça de ${math('H')}. Os resultados reunidos formam uma classe.</p>
      <div class="row"><label>Elemento fixo <select data-element></select></label><span class="cs-set" data-subgroup></span></div>
      <div class="cs-pair">
        <div class="cs-box"><strong>À esquerda</strong><output data-left></output></div>
        <div class="cs-box"><strong>À direita</strong><output data-right></output></div>
      </div>
      <p data-compare aria-live="polite"></p>
      <details><summary>Ver passo a passo</summary>
        <p class="muted">Em cada linha, mantenha ${math('g')} fixo e use a próxima peça ${math('h')} de ${math('H')}. ${g.name === 'D3' ? 'Para compor as simetrias, aplique primeiro a que está à direita.' : 'Compare as duas ordens.'}</p>
        <div class="cs-steps"><table><thead><tr><th scope="col">Peça de ${math('H')}</th><th scope="col">${math('g'+op+'h')}</th><th scope="col">${math('h'+op+'g')}</th></tr></thead><tbody data-steps></tbody></table></div>
      </details>
      <details><summary>Normalidade e contagem</summary><p data-normal></p><p data-lagrange></p></details>
    </section>
    <section class="panel">
      <h2>Como as classes dividem o grupo</h2>
      <p>Para cada lado, cada peça do grupo aparece em um único bloco. Selecione um bloco para explorar um de seus elementos.</p>
      ${g.name === 'D3' ? '<p class="muted">As letras acompanham os vértices. A letra no topo e a ordem das outras duas distinguem as posições do triângulo.</p>' : ''}
      <div class="row"><label>Lado <select data-side><option value="left">Esquerdas</option><option value="right">Direitas</option></select></label>
      <label>Visualização <select data-view><option value="blocks">Blocos</option><option value="ring">Circular</option><option value="graph">Grafo de Cayley</option></select></label></div>
      <div data-drawing></div><div class="cs-list" data-list></div>
    </section>`
  const get = s => el.querySelector(s)
  const picker = get('[data-element]'), side = get('[data-side]'), view = get('[data-view]')
  const drawing = get('[data-drawing]'), list = get('[data-list]')
  g.labels.forEach((text,i) => picker.add(new Option(text,i)))
  if (!Number.isInteger(a) || a < 0 || a >= g.labels.length) a = 0
  const piece = (x, diff) => `<span${diff ? ' class="cs-different"' : ''}>${math(label(x))}</span>`
  function comparedSet(block, other = block) {
    return math('\\{') + block.map((x,i) => `<span>${piece(x, !other.includes(x))}${i + 1 < block.length ? math(',') : ''}</span>`).join('') + math('\\}')
  }
  get('[data-subgroup]').innerHTML = math('H=') + comparedSet(H)
  function choose(i, notify = true) {
    a = i
    picker.value = String(a)
    const l = left.find(block => block.includes(a)), r = right.find(block => block.includes(a))
    get('[data-left]').innerHTML = math(expression(label(a), false) + '=') + comparedSet(l, r)
    get('[data-right]').innerHTML = math(expression(label(a), true) + '=') + comparedSet(r, l)
    get('[data-compare]').innerHTML = l.every(x => r.includes(x))
      ? math(expression('g', false) + '=' + expression('g', true)) + ' para o elemento escolhido.'
      : 'As classes diferem. O destaque marca as peças que aparecem em apenas um lado.'
    get('[data-steps]').innerHTML = H.map(h => {
      const lh = g.mul(a, h), rh = g.mul(h, a)
      return `<tr><th scope="row">${math(label(h))}</th>
        <td>${math(label(a) + op + label(h) + '=')}${piece(lh, !r.includes(lh))}</td>
        <td>${math(label(h) + op + label(a) + '=')}${piece(rh, !l.includes(rh))}</td></tr>`
    }).join('')
    const blocks = side.value === 'right' ? right : left
    Array.from(list.children).forEach((card,index) => card.setAttribute('aria-current', String(blocks[index].includes(a))))
    if (notify) onSelect?.(i)
  }
  picker.onchange = () => choose(+picker.value)
  const normal = get('[data-normal]')
  if (counterexample === null) {
    normal.innerHTML = math('H') + ' é normal. As classes coincidem para toda escolha de ' + math('g') + '.'
  } else {
    const x = counterexample
    const conjugate = h => g.mul(g.mul(x,h),g.inv[x])
    const h = H.find(i => !H.includes(conjugate(i)))
    const product = additive
      ? label(x) + '+' + label(h) + '-(' + label(x) + ')'
      : label(x) + '\\,' + label(h) + '\\,(' + label(x) + ')^{-1}'
    normal.innerHTML = math('H') + ' não é normal. ' + math(product + '=' + label(conjugate(h)) + '\\notin H') + '. '
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = 'Ver testemunha'
    button.onclick = () => { choose(counterexample); picker.focus() }
    normal.append(button)
  }
  get('[data-lagrange]').innerHTML = `Pelo teorema de Lagrange, ${math('|G|=[G:H]\\,|H|=' + left.length + '\\cdot' + H.length + '=' + g.labels.length)}.`
  function ring(blocks) {
    const ns = 'http://www.w3.org/2000/svg'
    function add(parent,tag,attrs,label) {
      const node = document.createElementNS(ns,tag)
      for (const [key,v] of Object.entries(attrs)) node.setAttribute(key,v)
      if (label !== undefined) node.textContent = label
      parent.append(node); return node
    }
    const chart = add(drawing,'svg',{viewBox:'0 0 320 320',class:'cs-ring',role:'img','aria-label':'Partição circular em '+blocks.length+' classes de '+H.length+' elementos'})
    const n = g.labels.length, radius = 110, length = 2*Math.PI*radius
    let offset = 0
    for (const [i,block] of blocks.entries()) {
      const arc = length*block.length/n
      const band = add(chart,'circle',{cx:160,cy:160,r:radius,fill:'none',stroke:pastel(i),'stroke-width':60,'stroke-dasharray':arc+' '+(length-arc),'stroke-dashoffset':-offset,transform:'rotate(-90 160 160)'})
      add(band,'title',{},classLabel(block))
      if (n <= 32) block.forEach((x,j)=>{
        const angle = 2*Math.PI*((offset/length)+(j+.5)/n)-Math.PI/2
        add(chart,'text',{x:160+radius*Math.cos(angle),y:160+radius*Math.sin(angle),'dominant-baseline':'central','text-anchor':'middle','font-size':Math.max(6,Math.min(13,26/g.labels[x].length)),fill:'#192d47'},g.labels[x])
      })
      offset += arc
    }
    add(chart,'text',{x:160,y:156,'text-anchor':'middle','font-size':32,fill:'var(--ink)'},String(blocks.length))
    add(chart,'text',{x:160,y:180,'text-anchor':'middle','font-size':14,fill:'var(--muted)'},blocks.length === 1 ? 'classe' : 'classes')
  }
  function draw() {
    drawing.replaceChildren()
    list.replaceChildren()
    const isRight = side.value === 'right'
    const blocks = isRight ? right : left
    const colors = []
    blocks.forEach((block,i) => {
      const rep = block[0], card = document.createElement('button')
      card.type = 'button'
      card.className = 'cs-card'
      card.style.background = pastel(i)
      const contents = g.name === 'D3'
        ? `<span class="cs-pieces">${block.map(x => `<span class="cs-piece">${triangle(x)}${math(label(x))}</span>`).join('')}</span>`
        : `<span class="cs-set">${comparedSet(block)}</span>`
      card.innerHTML = `<strong>${math(expression(label(rep), isRight))}</strong>${contents}`
      card.onclick = () => choose(rep)
      list.append(card)
      block.forEach(x => { colors[x] = pastel(i) })
    })
    if (view.value === 'ring') ring(blocks)
    if (view.value === 'graph') graph(drawing, g, { colors, start:a, select:i => choose(i) })
    choose(a, false)
  }
  side.onchange = view.onchange = draw
  draw()
}
