const tau = 2*Math.PI
const range = n => Array.from({length:n}, (_,i) => i)
const color = i => ['#5044c9','#b94b44','#16766c'][i] || `hsl(${(207+i*137.508)%360} 58% 38%)`
const letter = i => (i>=26 ? "A" : "")+String.fromCharCode(65+i%26)
const vertex = (i,n) => [240-110*Math.sin(tau*i/n),148-110*Math.cos(tau*i/n)]
const option = (text,i) => `<option value="${i}">${text}</option>`
const point = (x,y,i,label,r) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${color(i)}" stroke="var(--surface)" stroke-width="2"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" fill="white" font-size="${r+1}" font-weight="700">${label}</text></g>`
const line = (a,b,attr="") => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${attr}/>`
function polygon(n, dihedral, before, action, t, axis) {
  const reflec = dihedral && action>=n
  const axisAngle = Math.PI*(action%n)/n
  const u = [-Math.sin(axisAngle),-Math.cos(axisAngle)]
  let rotation = action%n
  if(rotation>n/2) rotation-=n
  const spin = -tau*rotation*t/n
  const points = range(n).map(i => {
    const j = before%n+(dihedral && before>=n ? -i : i)
    const [px,py] = vertex(j,n)
    const x=px-240,y=py-148
    if(reflec) {
      const dot=x*u[0]+y*u[1], c=Math.cos(Math.PI*t)
      return [240+dot*u[0]+c*(x-dot*u[0]),148+dot*u[1]+c*(y-dot*u[1])]
    }
    return [240+x*Math.cos(spin)-y*Math.sin(spin),148+x*Math.sin(spin)+y*Math.cos(spin)]
  })
  const angle = Math.PI*axis/n
  const dx=138*Math.sin(angle),dy=138*Math.cos(angle)
  const guide = dihedral ? line([240-dx,148-dy],[240+dx,148+dy],'stroke="var(--muted)" stroke-width="1.8" stroke-dasharray="5 5"') : ""
  return `<circle cx="240" cy="148" r="110" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/><polygon points="${points.map(p=>p.join(",")).join(" ")}" fill="var(--soft)" stroke="var(--accent)" stroke-width="2.5"/>${guide}<circle cx="240" cy="148" r="3" fill="var(--muted)"/>${points.map(([x,y],i)=>point(x,y,i,letter(i),n>22?9:13)).join("")}`
}
function permutation(g,before,after,t) {
  const n=g.perms[before].length
  const x = i => n===1 ? 240 : 52+376*i/(n-1)
  return range(n).map(i => {
    const dest=x(g.perms[before][i])*(1-t)+x(g.perms[after][i])*t
    const start=[x(i),54],end=[dest,223]
    const angle=Math.atan2(end[1]-start[1],end[0]-start[0])
    const tip=[end[0]-19*Math.cos(angle),end[1]-19*Math.sin(angle)]
    const wing = a => [tip[0]-11*Math.cos(angle+a),tip[1]-11*Math.sin(angle+a)].join(",")
    return line(start,tip,`stroke="${color(i)}" stroke-width="2.5"`)+`<polygon points="${tip.join(",")} ${wing(.5)} ${wing(-.5)}" fill="${color(i)}"/>`
  }).join("")+range(n).map(i => {
    const dest=x(g.perms[before][i])*(1-t)+x(g.perms[after][i])*t
    return point(x(i),54,i,i+1,16)+point(dest,223,i,i+1,16)+`<text x="${x(i)}" y="260" text-anchor="middle" fill="var(--muted)" font-size="14">${i+1}</text>`
  }).join("")
}

export function geometry(el,g,code) {
  const family=/^([CZD])(\d+)$/i.exec(code)
  const n=family ? Number(family[2]) : 0
  const dihedral=family?.[1].toUpperCase()==="D"
  if(!g.perms && (!n || n>32)) {
    el.innerHTML='<section class="panel"><h2>Geometria</h2><p>Escolha um grupo cíclico ou diedral com até 32 vértices, ou um grupo de permutações, para explorar sua ação.</p></section>'
    return
  }
  el.innerHTML=`<section class="panel"><h2>${g.perms?"Ação sobre permutações":"Simetrias no plano"}</h2><p>${g.perms?"Cada seta acompanha o número de origem até sua posição na linha inferior.":"Cada letra acompanha um vértice. As rotações positivas seguem o sentido anti-horário."}</p><div class="row"><label>Transformação <select data-element>${g.labels.map(option).join("")}</select></label><button class="primary" data-go>Aplicar</button><button data-inv>Aplicar inversa</button><button data-reset>Reiniciar</button></div>${dihedral?`<div class="row"><label>Eixo de reflexão <select data-axis>${range(n).map(i=>option(g.labels[n+i],i)).join("")}</select></label><button data-ref>Refletir</button></div>`:""}<svg data-figure viewBox="0 0 480 296" role="img" style="display:block;width:min(100%,600px);margin:12px auto"></svg><div class="formula" data-result aria-live="polite" aria-atomic="true"></div><p class="muted" data-map></p>${g.perms ? '<table data-notation style="border-spacing:.65em .15em;text-align:center"><caption>Notação em duas linhas</caption><tbody></tbody></table>' : ""}</section>`
  const get=s=>el.querySelector(s)
  const fig=get('[data-figure]'), pick=get('[data-element]'), axis=get('[data-axis]')
  const result=get('[data-result]'), mapping=get('[data-map]')
  pick.value=String(g.gens[0]??0)
  let current=0,frame=0,revision=0
  function draw(before,action,after,t) {
    fig.innerHTML=g.perms ? permutation(g,before,after,t) : polygon(n,dihedral,before,action,t,Number(axis?.value??0))
  }
  function describe(prefix) {
    const label=g.labels[current]
    result.innerHTML=(prefix.startsWith('Identidade')?'Identidade '+math(tex(label)):math(tex(prefix)))+' · Ordem '+math(String(g.orders[current]))
    const index=i=>((current%n+(dihedral && current>=n?-i:i))%n+n)%n
    const pairs=g.perms ? g.perms[current].map((d,i)=>`${i+1} → ${d+1}`) : range(n).map(i=>`${letter(i)} → ${letter(index(i))}`)
    mapping.textContent=(g.perms ? "Ciclos: "+(label==="e"?"identidade":label)+". Imagens: " : "Posições dos vértices: ")+pairs.join(", ")+"."
    fig.setAttribute("aria-label",mapping.textContent)
    if(g.perms) {
      const cells = row => row.map(v=>`<td>${v+1}</td>`).join("")
      const body=get("[data-notation] tbody")
      body.innerHTML=`<tr><th scope="row">Origem</th>${cells(range(g.perms[current].length))}</tr><tr><th scope="row">Imagem</th>${cells(g.perms[current])}</tr>`
    }
  }
  function apply(action) {
    cancelAnimationFrame(frame)
    const ticket=++revision, before=current, after=g.mul(action,before)
    current=after
    if(dihedral && action>=n) axis.value=String(action-n)
    describe(`${g.labels[action]} ${g.op} ${g.labels[before]} = ${g.labels[current]}`)
    const start=performance.now()
    const duration=window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 550
    function tick(now) {
      if(ticket!==revision || !fig.isConnected) return
      const t=duration ? Math.min(1,Math.max(0,(now-start)/duration)) : 1
      draw(before,action,after,t*t*(3-2*t))
      if(t<1) frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  function reset(){
    cancelAnimationFrame(frame); revision++; current=0
    draw(0,0,0,1); describe("Identidade "+g.labels[0])
  }
  get('[data-go]').onclick=()=>apply(Number(pick.value))
  get('[data-inv]').onclick=()=>apply(g.inv[Number(pick.value)])
  get('[data-reset]').onclick=reset
  if(axis) {
    axis.onchange=()=>{
      cancelAnimationFrame(frame); revision++
      pick.value=String(n+Number(axis.value)); draw(current,0,current,1)
    }
    pick.onchange=()=>{if(Number(pick.value)>=n){axis.value=String(Number(pick.value)-n);axis.onchange()}}
    get('[data-ref]').onclick=()=>apply(n+Number(axis.value))
  }
  reset()
}

