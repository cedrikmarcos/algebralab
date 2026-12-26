import { generated, covers, witness } from './core.js'

const NS = 'http://www.w3.org/2000/svg'
const W = 860, H = 510
const palette = ['#385bb0', '#c34b38', '#24846b', '#8e4d9e', '#b77512', '#447f9c']
const ink = '#203341', border = '#adbac3', accent = '#146b65'
let figureId = 0

function html(parent, tag, label = '', cls = '') {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (label) e.textContent = label
  parent.append(e)
  return e
}
function svg(parent, tag, attrs, label) {
  const e = document.createElementNS(NS, tag)
  for (const [key, value] of Object.entries(attrs)) e.setAttribute(key, value)
  if (label !== undefined) e.textContent = label
  parent.append(e)
  return e
}
function button(parent, label, action, title = '') {
  const e = html(parent, 'button', label)
  e.type = 'button'
  if (title) { e.title = title; e.setAttribute('aria-label', title) }
  e.addEventListener('click', action)
  return e
}
function selectBox(parent, label, values, handler) {
  const wrap = html(parent, 'label', label + ' ', 'ag-label')
  const e = html(wrap, 'select')
  values.forEach(([value, name]) => { const opt = html(e, 'option', name); opt.value = value })
  e.addEventListener('change', () => handler(e.value))
  return e
}
function download(blob, filename) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(blob)
  a.href = url; a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1200)
}
function stage(el, title, file) {
  const id = 'ag-' + (++figureId)
  const tools = html(el, 'div', '', 'ag-tools row')
  const frame = html(el, 'div', '', 'ag-frame')
  const canvas = svg(frame, 'svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-label': title, role: 'group' })
  svg(canvas, 'title', {}, title)
  svg(canvas, 'rect', { width: W, height: H, fill: '#fcfcfa' })
  const defs = svg(canvas, 'defs', {})
  const map = svg(canvas, 'g', { 'font-family': 'Arial, sans-serif' })
  const actions = html(el, 'div', '', 'ag-actions row')
  let k = 1, x = 0, y = 0, skipClick = false
  const pointers = new Map()
  const interaction = { moveNode:null }
  const transform = () => map.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + k + ')')
  function zoom(factor, p = { x: W / 2, y: H / 2 }) {
    const next = Math.min(8, Math.max(.2, k * factor))
    x = p.x - (p.x - x) * next / k; y = p.y - (p.y - y) * next / k
    k = next; transform()
  }
  const reset = () => { k = 1; x = 0; y = 0; transform() }
  function pos(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(canvas.getScreenCTM().inverse())
  }
  const mid = (a,b) => ({ x: (a.x + b.x)/2, y: (a.y + b.y)/2 })
  const dist = (a,b) => Math.hypot(a.x - b.x, a.y - b.y)
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-Math.sign(e.deltaY)*.15), pos(e)) }, { passive:false })
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return
    const p = pos(e)
    if (!pointers.size) skipClick = false
    const node=e.target.closest('[data-node]')
    pointers.set(e.pointerId, {p, origin:p, index:node ? +node.getAttribute('data-node') : null})
    e.target.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', e => {
    const active = pointers.get(e.pointerId)
    if (!active) return
    const next = pos(e)
    const other = [...pointers].find(([i]) => i !== e.pointerId)?.[1].p
    if (other) {
      const before = mid(other, active.p), after = mid(other, next)
      zoom(dist(other,next)/Math.max(.01,dist(other,active.p)), before)
      x += after.x - before.x; y += after.y - before.y; skipClick = true
    } else {
      if (!skipClick && dist(active.origin, next) < 4) return
      if(active.index!==null && interaction.moveNode) {
        skipClick=true
        canvas.setPointerCapture(e.pointerId)
        interaction.moveNode(active.index,(next.x-x)/k,(next.y-y)/k)
        active.p=next
        return
      }
      x += next.x - active.p.x; y += next.y - active.p.y; skipClick = true
    }
    active.p = next; transform()
  })
  for (const kind of ['pointerup','pointercancel']) canvas.addEventListener(kind,e=>pointers.delete(e.pointerId))
  canvas.addEventListener('click', e => { if(skipClick && e.detail !== 0) { e.stopPropagation(); e.preventDefault() } },true)
  const controls = html(actions,'div','','ag-group')
  button(controls, '−', () => zoom(1/1.25), 'Diminuir zoom')
  button(controls, '+', () => zoom(1.25), 'Aumentar zoom')
  button(controls, 'Enquadrar', reset)
  const outputs = html(actions,'div','','ag-group')
  function blob() {
    const clone = canvas.cloneNode(true)
    return new Blob([new XMLSerializer().serializeToString(clone)], {type:'image/svg+xml;charset=utf-8'})
  }
  button(outputs, 'SVG', () => download(blob(),file+'.svg'), 'Exportar SVG')
  const error = html(el,'div','','ag-error')
  button(outputs, 'PNG', async () => {
    const img = new Image(), url = URL.createObjectURL(blob())
    try {
      img.src = url; await img.decode()
      const out = document.createElement('canvas'); out.width = W*2; out.height = H*2
      out.getContext('2d').drawImage(img,0,0,out.width,out.height)
      const png = await new Promise(resolve => out.toBlob(resolve,'image/png'))
      if (!png) throw Error()
      download(png,file+'.png')
    } catch { error.textContent = 'Não foi possível exportar o PNG neste navegador.' }
    finally { URL.revokeObjectURL(url) }
  }, 'Exportar PNG')
  return {id,tools,defs,map,reset,frame,interaction}
}

function vertices(parent, pos, labels, style, onSelect) {
  pos.forEach(([x,y],i) => {
    const {r,fill,stroke,width,text,tip} = style(i)
    const node = svg(parent,'g',{ transform:'translate('+x+' '+y+')', role:'button', tabindex:0, 'data-node':i, 'aria-label':tip || labels[i], cursor:'pointer' })
    svg(node,'title',{},tip || labels[i])
    svg(node,'circle',{r,fill,stroke,'stroke-width':width})
    const size = Math.max(7,Math.min(14, r*2.8/Math.max(2,Array.from(labels[i]).length)))
    svg(node,'text',{x:0,y:1,'text-anchor':'middle','dominant-baseline':'central','font-size':size,'font-weight':'600',fill:text||ink},labels[i])
    node.addEventListener('click',()=>onSelect(i))
    node.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(i)} })
  })
}
function ring(ids, pos, cx,cy,rx,ry, offset=-Math.PI/2) {
  ids.forEach((id,i) => {
    const a=offset+2*Math.PI*i/ids.length
    pos[id]=ids.length===1?[cx,cy]:[cx+rx*Math.cos(a),cy+ry*Math.sin(a)]
  })
}
function layout(g, gens, mode) {
  const ids = g.labels.map((_,i)=>i), p = []
  if(mode==='circular' || !gens.length){ ring(ids,p,W/2,H/2,W*.43,H*.42); return p }
  // Each orbit of right multiplication by a generator is a left coset.
  const s = gens.reduce((best,v)=>g.orders[v]>g.orders[best]?v:best,gens[0])
  const seen = new Set(), cycles = []
  for(const a of ids) {
    if(seen.has(a))continue
    const orbit=[]; let v=a
    while(!seen.has(v)){seen.add(v); orbit.push(v); v=g.mul(v,s)}
    cycles.push(orbit)
  }
  if(cycles.length===1){ring(cycles[0],p,W/2,H/2,W*.43,H*.42); return p}
  if(cycles.length===2 && mode==='auto' && cycles[0].length>2){
    // Align adjacent cosets using the second generator whenever possible.
    const t=gens.find(v=>cycles[1].includes(v))
    const outer=t===undefined?cycles[1]:cycles[0].map(a=>g.mul(a,t))
    ring(cycles[0],p,W/2,H/2,W*.235,H*.225)
    ring(outer,p,W/2,H/2,W*.43,H*.43)
    return p
  }
  const cols=Math.ceil(Math.sqrt(cycles.length*W/H)), rows=Math.ceil(cycles.length/cols)
  cycles.forEach((cycle,i)=>{
    const col=i%cols,row=Math.floor(i/cols)
    ring(cycle,p,(col+.5)*W/cols,(row+.5)*H/rows,W/cols*.36,H/rows*.36)
  })
  return p
}
const genColor = i => palette[i] || ('hsl('+Math.round((i*137.508)%360)+',50%,40%)')

export function graph(el,g,options={}) {
  el.replaceChildren()
  const n=g.labels.length
  if(n>96){html(el,'p','O grafo de Cayley está disponível para grupos de até 96 elementos.','muted');return}
  const chart=stage(el,'Grafo de Cayley de '+g.name,'grafo-cayley')
  const gens=[...new Set(g.gens)].filter(v=>v!==0)
  let mode='auto', start=Number.isInteger(options.start)&&options.start>=0&&options.start<n?options.start:0
  let path=[start], steps=[]
  const pinned=new Map()
  const high = new Set(options.highlight || [])
  const legend = html(chart.tools,'div','','ag-legend')
  const add = selectBox(chart.tools,'Gerador',[],v=>{ if(v!==''){gens.push(+v); pinned.clear();update();chart.reset()} })
  selectBox(chart.tools,'Disposição',[['auto','Automática'],['circular','Circular'],['geom','Geométrica']],v=>{mode=v;pinned.clear();draw();chart.reset()})
  const status = html(chart.tools,'p','','ag-status muted')
  const walk = html(el,'div','','ag-walk')
  const startBox = selectBox(walk,'Início',g.labels.map((s,i)=>[i,s]),v=>pick(+v))
  const stepButtons = html(walk,'span','','ag-group')
  const undo = button(walk,'Desfazer passo',()=>{ if(steps.length){steps.pop();path.pop();draw()} })
  const clear = button(walk,'Limpar caminho',()=>{path=[start];steps=[];draw()})
  const trace = html(walk,'output','','ag-path')
  function pick(i) {start=i;path=[i];steps=[];draw();options.select?.(i)}
  function update(){
    legend.replaceChildren();stepButtons.replaceChildren();add.replaceChildren()
    const opt=html(add,'option','Adicionar…');opt.value=''
    g.labels.forEach((s,i)=>{if(i && !gens.includes(i)){const o=html(add,'option',s);o.value=i}})
    add.disabled=add.options.length===1
    gens.forEach((s,i)=>{
      const b=button(legend,g.labels[s]+' ×',()=>{gens.splice(i,1);path=[start];steps=[];pinned.clear();update()},'Remover gerador '+g.labels[s])
      b.style.setProperty('--ag-color',genColor(i));b.className='ag-gen'
      const step=button(stepButtons,g.op+' '+g.labels[s],()=>{path.push(g.mul(path.at(-1),s));steps.push(s);draw()},'Multiplicar à direita por '+g.labels[s])
      step.style.setProperty('--ag-color',genColor(i));step.className='ag-gen'
    })
    const size=Array.from(generated(g,gens)).length, components=n/size
    status.textContent=components===1?'Grafo conexo · os geradores alcançam os '+n+' elementos.':components+' componentes · '+size+' elemento(s) por componente.'
    draw()
  }
  function draw(){
    chart.map.replaceChildren();chart.defs.replaceChildren()
    const pos=layout(g,gens,mode), r=Math.min(23,Math.max(8,68/Math.sqrt(n)))
    pinned.forEach((point,i)=>{pos[i]=point})
    const final=path.at(-1)
    startBox.value=start; undo.disabled=clear.disabled=!steps.length
    trace.textContent=path.map((v,i)=>i?' '+g.op+' '+g.labels[steps[i-1]]+' → '+g.labels[v]:g.labels[v]).join('')
    const traversed=new Set(steps.map((s,i)=>path[i]+','+s))
    gens.forEach((s,j)=>{
      const color=genColor(j), invol=g.orders[s]===2, marker=chart.id+'-tip-'+j
      if(!invol){ const arr=svg(chart.defs,'marker',{id:marker,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:6,markerHeight:6,orient:'auto'});svg(arr,'path',{d:'M0 0 L8 4 L0 8 Z',fill:color}) }
      pos.forEach(([x,y],i)=>{
        const v=g.mul(i,s); if(invol && v<i)return
        const [xx,yy]=pos[v], dx=xx-x,dy=yy-y,d=Math.hypot(dx,dy)||1
        const bend=!invol && gens.some(t=>t!==s&&g.mul(v,t)===i)?Math.min(34,d*.2):0
        const cx=(x+xx)/2-dy/d*bend,cy=(y+yy)/2+dx/d*bend
        const da=Math.hypot(cx-x,cy-y)||1, db=Math.hypot(cx-xx,cy-yy)||1
        const a=[x+(cx-x)*r/da,y+(cy-y)*r/da], b=[xx+(cx-xx)*(r+1)/db,yy+(cy-yy)*(r+1)/db]
        const active=traversed.has(i+','+s)||(invol&&traversed.has(v+','+s))
        const attrs={ d:'M'+a.join(' ')+' Q'+cx+' '+cy+' '+b.join(' '),fill:'none',stroke:color,'stroke-width':active?4:1.65,opacity:active?1:.78 }
        if(!invol)attrs['marker-end']='url(#'+marker+')'
        svg(chart.map,'path',attrs)
      })
    })
    vertices(chart.map,pos,g.labels,i=>({r,fill:options.colors?.[i]||(high.has(i)?'#d2eee7':'#ffffff'),stroke:i===final?accent:high.has(i)?'#3b9382':border,width:i===final?3.7:high.has(i)?2.6:1.4,tip:g.labels[i]+' · ordem '+g.orders[i]}),pick)
  }
  chart.interaction.moveNode=(i,x,y)=>{pinned.set(i,[x,y]);draw()}
  update()
}

export function lattice(el,g,subs,selectedIndex,select) {
  el.replaceChildren()
  if(!subs.length){html(el,'p','Nenhum subgrupo disponível.','muted');return}
  const chart=stage(el,'Diagrama de Hasse dos subgrupos de '+g.name,'diagrama-hasse')
  const selection = html(chart.tools,'p','','ag-status muted')
  const items=subs.map(s=>Array.from(s)), sizes=items.map(h=>h.length)
  const orders=[...new Set(sizes)].sort((a,b)=>a-b)
  const edges=covers(subs), normals=subs.map(h=>witness(g,h)===null)
  const pos=[], per=orders.map(order=>sizes.flatMap((n,i)=>n===order?[i]:[]))
  per.forEach((indices,level)=>indices.forEach((i,j)=>{
    pos[i]=[64+(W-94)*(j+.5)/indices.length,orders.length===1?H/2:H-44-(H-88)*level/(orders.length-1)]
  }))
  const labels=sizes.map((v,i)=>v===1?'{'+g.labels[0]+'}':v===g.labels.length?'G':'H'+(i+1))
  const r=Math.max(7,Math.min(22,310/Math.max(...per.map(a=>a.length)),160/orders.length))
  let chosen=selectedIndex
  const filter=selectBox(chart.tools,'Exibir',[['all','Reticulado completo'],['adj','Recorte · vizinhos imediatos'],['normal','Recorte · normais'],...orders.map(n=>[String(n),'Recorte · ordem '+n])],()=>draw())
  function draw(){
    chart.map.replaceChildren()
    per.forEach((indices,j)=>{const y=pos[indices[0]][1];svg(chart.map,'line',{x1:48,x2:W-15,y1:y,y2:y,stroke:'#e2e6e7','stroke-dasharray':'3 6'});svg(chart.map,'text',{x:10,y:y+4,fill:'#596974','font-size':12},'|H|='+orders[j])})
    const visible=i=>filter.value==='all'||(filter.value==='normal'?normals[i]:filter.value==='adj'?i===chosen||edges.some(([a,b])=>(a===chosen&&b===i)||(b===chosen&&a===i)):sizes[i]===Number(filter.value))
    edges.forEach(([a,b])=>{if(!visible(a)||!visible(b))return;const active=a===chosen||b===chosen;svg(chart.map,'line',{x1:pos[a][0],y1:pos[a][1],x2:pos[b][0],y2:pos[b][1],stroke:active?accent:border,'stroke-width':active?3:1.5})})
    vertices(chart.map,pos,labels,i=>({r,fill:i===chosen?'#146b65':normals[i]?'#def1e9':'#fff',text:i===chosen?'white':ink,stroke:i===chosen?ink:normals[i]?accent:border,width:i===chosen?3:1.4,tip:labels[i]+' = {'+items[i].map(v=>g.labels[v]).join(', ')+'}'+(normals[i]?' · normal':'')}),i=>{chosen=i;draw();select?.(i)})
    chart.map.querySelectorAll('[data-node]').forEach(node=>{if(!visible(+node.dataset.node))node.remove()})
    if(filter.value!=='all')svg(chart.map,'text',{x:8,y:15,fill:ink,'font-size':13},'Recorte parcial · apenas coberturas originais')
    selection.textContent=(filter.value==='all'?'':'Recorte parcial. As arestas mantêm as coberturas originais. ')+(items[chosen]?labels[chosen]+' · ordem '+sizes[chosen]+' · '+(normals[chosen]?'normal':'não normal')+'. ':'')+'Verde claro indica subgrupo normal. As linhas destacadas indicam inclusões imediatas do subgrupo selecionado.'
  }
  chart.interaction.moveNode=(i,x)=>{pos[i][0]=x;draw()}
  draw()
}


