import { cosets, witness } from './core.js'
import { graph } from './graphs.js'

export function classes(el, g, H, a = 0, onSelect) {
  el.replaceChildren()
  const plus=g.op==='+'?' + ':''
  const left = cosets(g,H), right = cosets(g,H,true), counterexample = witness(g,H)
  const classLabel = values => '{'+values.map(x=>g.labels[x]).join(', ')+'}'
  const pastel = i => 'hsl('+Math.round((205+i*137.508)%360)+',58%,85%)'
  el.innerHTML = `<style>
    .cs-pair{margin:16px 0}.cs-box{border-radius:10px;padding:12px 16px;border:1px solid var(--line);background:var(--bg)}
    .cs-box output{display:block}.cs-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:9px;margin:16px 0}
    .cs-card{text-align:left;color:#192d47;border:1px solid #b7c6d7;display:flex;flex-direction:column;align-items:flex-start;gap:3px;overflow-wrap:anywhere}
    .cs-card:hover,.cs-card[aria-current=true]{color:#192d47;box-shadow:inset 0 0 0 2px #334e69}
    .cs-ring{display:block;margin:14px auto;max-height:360px}.cs-note{display:block;margin:12px 0}
    </style><div class="row"><label>Elemento g <select data-element></select></label></div>
    <div class="grid cs-pair"><div class="cs-box"><strong>Classe à esquerda · gH</strong><output data-left></output></div>
    <div class="cs-box"><strong>Classe à direita · Hg</strong><output data-right></output></div></div>
    <p data-compare aria-live="polite"></p><div class="row" data-normal></div>
    <p class="formula" data-lagrange></p><h3>Partição em classes laterais</h3>
    <div class="row"><label>Lado <select data-side><option value="left">Esquerdas · gH</option><option value="right">Direitas · Hg</option></select></label>
    <label>Visualização <select data-view><option value="blocks">Blocos</option><option value="ring">Circular</option><option value="graph">Grafo de Cayley</option></select></label></div>
    <div data-drawing></div><div class="cs-list" data-list></div>`
  const get = s => el.querySelector(s), picker = get('[data-element]'), side = get('[data-side]'), view = get('[data-view]')
  const drawing = get('[data-drawing]'), list = get('[data-list]')
  g.labels.forEach((label,i)=>picker.add(new Option(label,i)))
  if (!Number.isInteger(a) || a < 0 || a >= g.labels.length) a = 0
  function choose(i, notify = true) {
    a = i; picker.value = String(a)
    const l = left.find(block=>block.includes(a)), r = right.find(block=>block.includes(a))
    get('[data-left]').textContent = g.labels[a]+plus+'H = '+classLabel(l)
    get('[data-right]').textContent = 'H'+plus+g.labels[a]+' = '+classLabel(r)
    const diff = l.find(x=>!r.includes(x))
    get('[data-compare]').textContent = diff === undefined ? 'Para este elemento, gH = Hg.' : 'Para este elemento, gH ≠ Hg. '+g.labels[diff]+' pertence a gH e não pertence a Hg.'
    const blocks = side.value === 'right' ? right : left
    for (const [index,card] of Array.from(list.children).entries()) card.setAttribute('aria-current',String(blocks[index].includes(a)))
    if (notify) onSelect?.(i)
  }
  picker.onchange = () => choose(+picker.value)
  const normal = get('[data-normal]')
  if (counterexample === null) normal.textContent = 'H é normal. As classes à esquerda e à direita coincidem para todo g.'
  else {
    const x = counterexample, h = H.find(i=>!H.includes(g.mul(g.mul(x,i),g.inv[x])))
    const conjugate = g.mul(g.mul(x,h),g.inv[x])
    const note = document.createElement('span')
    note.textContent = 'H não é normal. Para g = '+g.labels[x]+' e h = '+g.labels[h]+', ghg⁻¹ = '+g.labels[conjugate]+' ∉ H.'
    const button = document.createElement('button')
    button.type = 'button'; button.textContent = 'Ver testemunha'; button.onclick = () => choose(x)
    normal.append(note,button)
  }
  get('[data-lagrange]').textContent = 'Lagrange · |G| = [G : H] × |H| = '+left.length+' × '+H.length+' = '+g.labels.length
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
    drawing.replaceChildren(); list.replaceChildren()
    const isRight = side.value === 'right', blocks = isRight ? right : left, colors = []
    blocks.forEach((block,i)=>{
      const rep = block[0], name = g.labels[rep], card = document.createElement('button')
      const title = document.createElement('strong'), content = document.createElement('span'), caption = document.createElement('span')
      card.type = 'button'; card.className = 'cs-card'; card.style.background = pastel(i)
      title.textContent = isRight ? 'H'+plus+name : name+plus+'H'; content.textContent = classLabel(block)
      caption.textContent = 'Representante '+name
      card.append(title,content,caption); card.onclick = () => choose(rep)
      list.append(card)
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)card.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,delay:Math.min(10,i)*25,fill:'backwards'})
      block.forEach(x=>{colors[x]=pastel(i)})
    })
    if (view.value === 'ring') ring(blocks)
    if (view.value === 'graph') graph(drawing,g,{colors,start:a,select:i=>choose(i)})
    choose(a,false)
  }
  side.onchange = view.onchange = draw
  draw()
}
