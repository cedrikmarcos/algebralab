function cellColor(i) {
  return i === 0 ? '#eef1f6' : 'hsl(' + Math.round(i * 137.508 % 360) + ',59%,86%)'
}

export function table(el, g, H = [0], only = false) {
  el.replaceChildren()
  const items = g.labels.map((_, i) => i), members = new Set(H), pageSize = 12
  let rowPage = 0, colPage = 0, a = 0, b = 0, ordered = []
  el.innerHTML = `<style>
    .ct-scroll{overflow:auto;margin:14px 0}.ct-grid{border-collapse:separate;border-spacing:2px;text-align:center}
    .ct-grid th,.ct-grid td{white-space:nowrap;padding:0}.ct-grid th{background:var(--soft);padding:3px 7px}
    .ct-grid th.ct-h{text-decoration:underline;text-underline-offset:4px}
    .ct-grid th.ct-neutral{border:2px solid var(--accent)}
    .ct-grid button{color:#192d47;min-width:44px;padding:6px;border-radius:5px;border:0}
    .ct-grid button.ct-inv{border:2px dashed #506484}.ct-grid [data-cross]{box-shadow:inset 0 -3px #526886}
    .ct-grid button[aria-pressed=true]{outline:3px solid #233f65;outline-offset:-3px}
    .ct-answer{display:block;margin:16px 0;padding:12px 16px;background:var(--soft);border-radius:8px}
    </style><div class="row"><label>Ordenar por <select data-sort><option value="natural">Ordem natural</option><option value="order">Ordem do elemento</option><option value="label">Rótulo</option><option value="sub">Subgrupo primeiro</option></select></label>
    <label><input type="checkbox" data-only>Apenas H</label><label><input type="checkbox" data-color>Cores por resultado</label>
    <button type="button" data-csv>Exportar CSV</button><button type="button" data-svg>Exportar SVG</button></div>
    <output class="ct-answer" aria-live="polite"></output><div class="row" data-pages></div>
    <div class="ct-scroll"><table class="ct-grid" aria-label="Tabela de Cayley"></table></div>
    <p class="muted">Escolha uma célula para comparar os produtos. O sublinhado identifica H, a moldura nos cabeçalhos indica o neutro e as células tracejadas mostram pares inversos.</p>`
  const get = s => el.querySelector(s), scope = get('[data-only]'), sort = get('[data-sort]'), color = get('[data-color]')
  const grid = get('.ct-grid'), pages = get('[data-pages]')
  scope.checked = only
  function setSelection() {
    const ab = g.mul(a,b), ba = g.mul(b,a)
    const product=(x,y)=>math(tex(g.labels[x]+' '+g.op+' '+g.labels[y]+' = '+g.labels[g.mul(x,y)]))
    const show=(i,j)=>'<span class="product">'+mini(g.mul(i,j))+product(i,j)+'</span>'
    if(g.name==='D3')get('output').innerHTML='<span class="examples">'+show(a,b)+show(b,a)+'</span><small>'+(ab===ba?'Os vértices terminam nas mesmas posições.':'Compare as letras. Trocar a ordem mudou o resultado.')+'</small>'
    else get('output').innerHTML=product(a,b)+' &nbsp; · &nbsp; '+product(b,a)+'<br><small>'+(ab===ba?'A ordem não alterou o resultado.':'A ordem mudou o resultado.')+'</small>'
    for (const node of grid.querySelectorAll('[data-r],[data-c]')) {
      const r = node.dataset.r, c = node.dataset.c
      node.toggleAttribute('data-cross', Number(r) === a || Number(c) === b)
      if (r !== undefined && c !== undefined) node.setAttribute('aria-pressed', String(+r === a && +c === b))
    }
  }
  function header(row, i, axis) {
    const th = document.createElement('th')
    th.innerHTML = math(tex(g.labels[i]))
    th.scope = axis === 'r' ? 'row' : 'col'
    th.dataset[axis] = i
    th.classList.toggle('ct-h',members.has(i))
    th.classList.toggle('ct-neutral',i === 0)
    row.append(th)
  }
  function pageControl(name, current, update) {
    const label = document.createElement('label'), select = document.createElement('select')
    label.append(name+' ', select)
    for (let start = 0; start < ordered.length; start += pageSize) {
      select.add(new Option((start+1)+'–'+Math.min(start+pageSize,ordered.length),String(start/pageSize)))
    }
    select.value = current
    select.onchange = () => { update(+select.value); draw(); pages.querySelectorAll('select')[name==='Linhas'?0:1]?.focus() }
    pages.append(label)
  }
  function draw() {
    ordered = [...(scope.checked ? H : items)]
    if (sort.value === 'order') ordered.sort((x,y) => g.orders[x]-g.orders[y] || x-y)
    if (sort.value === 'sub') ordered.sort((x,y) => members.has(y)-members.has(x) || x-y)
    if (sort.value === 'label') ordered.sort((x,y) => g.labels[x].localeCompare(g.labels[y],'pt-BR',{numeric:true}))
    pages.replaceChildren()
    if (ordered.length > pageSize) {
      pageControl('Linhas',rowPage,i=>{rowPage=i})
      pageControl('Colunas',colPage,i=>{colPage=i})
    }
    grid.replaceChildren()
    const head = grid.createTHead().insertRow(), corner = document.createElement('th')
    corner.textContent = g.op; head.append(corner)
    const cols = ordered.slice(colPage*pageSize,(colPage+1)*pageSize)
    cols.forEach(i=>header(head,i,'c'))
    const body = grid.createTBody()
    for (const i of ordered.slice(rowPage*pageSize,(rowPage+1)*pageSize)) {
      const row = body.insertRow()
      header(row,i,'r')
      for (const j of cols) {
        const value = g.mul(i,j), button = document.createElement('button')
        button.type = 'button'; button.dataset.r = i; button.dataset.c = j; button.innerHTML = math(tex(g.labels[value]))
        button.setAttribute('aria-label',g.labels[i]+' '+g.op+' '+g.labels[j]+' = '+g.labels[value])
        button.style.background = color.checked ? cellColor(value) : '#f5f7fa'
        button.classList.toggle('ct-inv',value===0)
        row.insertCell().append(button)
      }
    }
    setSelection()
  }
  grid.onclick = event => {
    const cell = event.target.closest('button[data-r]')
    if (cell) { a = +cell.dataset.r; b = +cell.dataset.c; setSelection() }
  }
  scope.onchange = sort.onchange = () => {
    rowPage = colPage = 0
    if (scope.checked && (!members.has(a) || !members.has(b))) a = b = 0
    draw()
  }
  color.onchange = draw
  function save(data,type,ext) {
    const link = document.createElement('a'), url = URL.createObjectURL(new Blob([data],{type}))
    link.href = url; link.download = 'cayley-'+g.name.replace(/[^\w-]/g,'_')+'.'+ext
    link.click(); setTimeout(()=>URL.revokeObjectURL(url),1200)
  }
  function exportRows() {
    return [[g.op,...ordered.map(i=>g.labels[i])],...ordered.map(i=>[g.labels[i],...ordered.map(j=>g.labels[g.mul(i,j)])])]
  }
  get('[data-csv]').onclick = () => save('\ufeff'+exportRows().map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8','csv')
  get('[data-svg]').onclick = () => {
    const rows = exportRows(), width = Math.max(52,Math.max(...g.labels.map(s=>s.length))*9+14), height = 32
    const lines = ['<svg xmlns="http://www.w3.org/2000/svg" width="'+rows.length*width+'" height="'+rows.length*height+'" font-family="sans-serif" font-size="14" text-anchor="middle"><title>Tabela de Cayley</title>']
    rows.forEach((row,i)=>row.forEach((s,j)=>{
      const x = j*width, y = i*height
      const fill = i && j ? (color.checked ? cellColor(g.mul(ordered[i-1],ordered[j-1])) : '#f5f7fa') : '#dce6f2'
      const label = s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
      lines.push('<rect x="'+x+'" y="'+y+'" width="'+(width-1)+'" height="31" fill="'+fill+'"/><text x="'+(x+width/2)+'" y="'+(y+21)+'" fill="#192d47">'+label+'</text>')
    }))
    lines.push('</svg>'); save(lines.join(''),'image/svg+xml;charset=utf-8','svg')
  }
  draw()
}
