import {group,generated,generators,subgroups,isSubgroup,witness,quotient,cosets} from './core.js'
import {home} from './home.js'
import {guide} from './guide.js'
import {graph,lattice} from './graphs.js'
import {geometry} from './geometry.js'
import {table} from './table.js'
import {classes} from './cosets.js'
const $=s=>document.querySelector(s),root=$('#root')
const pages={explorar:'Explorador de grupos',grafo:'Grafo de Cayley',subgrupos:'Subgrupos',classes:'Classes laterais',reticulado:'Reticulado de subgrupos',tabela:'Tabela de Cayley',quociente:'Grupo quociente',geometria:'Geometria e permutações'}
const codes=['C1','C2','C6','C12','Z6','Z12','D3','D4','D6','S3','S4','S5','A4','A5','V4','Q8','C2xC4','T7_3_2']
const fmt=s=>s.replace(/\^(\d+)/g,(_,n)=>[...n].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join(''))
let code,g,H,a,page,subs,L,N,only=false
const pref=(k,v)=>{try{if(v==null)return localStorage.getItem('alg-'+k);localStorage.setItem('alg-'+k,v)}catch{}}
const set=S=>'{ '+S.map(i=>math(tex(L[i]))).join(', ')+' }'
const hint={explorar:'Combine dois movimentos. Observe o resultado e descubra como desfazer cada um.',grafo:'Cada ponto representa um elemento. Siga as setas usando os botões abaixo do desenho.',subgrupos:'Escolha alguns elementos. Descubra quais outros aparecem ao repetir a operação.',classes:'O que muda quando você aplica o mesmo movimento antes ou depois de cada elemento de um subgrupo?',reticulado:'Toque em um ponto para selecionar um subgrupo. Subir por uma linha leva a um subgrupo maior que o contém.',tabela:'Escolha uma célula para comparar o produto da linha pela coluna com o produto na ordem inversa.',quociente:'Podemos tratar cada classe como um único elemento? Teste diferentes subgrupos.',geometria:'Escolha um movimento e aplique-o. Para desfazer, aplique a inversa do mesmo movimento.'}
const options=(arr,v)=>arr.map((x,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+x+'</option>').join('')
function change(c,h,x){
 c=c.trim().toUpperCase().replace(/[×]/g,'X').replace(/\s/g,'')
 if(c.length>40||!c||c.split('X').some(s=>/^D\d+$/.test(s)&&+s.slice(1)<3))throw Error('Escolha um código válido. Para Dₙ use n ≥ 3.')
 const base=group(c)
 g={...base,labels:base.labels.map(fmt)}
 L=g.labels;N=L.length;code=c;subs=null
 a=Number.isInteger(x)&&x>=0&&x<N?x:g.gens[0]||0
 H=h&&isSubgroup(g,h)?[...new Set(h)].sort((i,j)=>i-j):generated(g,g.gens.slice(-1))
}
function sync(push=false){
 const str=new URLSearchParams({p:page,g:code,h:H.join(','),a})
 pref('state',String(str))
 try{history[push?'pushState':'replaceState'](null,'','#'+str)}catch{}
}
function go(p,c){
 if(c!==undefined)change(c)
 only=p==='ht';page=only?'tabela':p
 sync(true);render();window.scrollTo(0,0);root.focus({preventScroll:true})
}
function restore(){
 const s=new URLSearchParams(location.hash.slice(1)||pref('state')||'')
 page=location.hash?s.get('p'):'inicio'
 try{change(s.get('g')||'D3',s.has('h')?s.get('h').split(',').slice(0,256).map(Number):null,s.has('a')?Number(s.get('a')):undefined)}catch{change('D3')}
 only=false;render()
}
document.documentElement.classList.toggle('dark',pref('dark')==='1')
$('#theme').onclick=()=>pref('dark',document.documentElement.classList.toggle('dark')?'1':'0')
const menu=$('#menu'),tools=$('#tools')
menu.innerHTML=Object.entries(pages).map(([k,v])=>'<button data-go="'+k+'">'+v+'</button>').join('')
function toggle(open){menu.hidden=!open;tools.setAttribute('aria-expanded',open)}
tools.onclick=()=>toggle(menu.hidden)
document.addEventListener('click',e=>{if(!tools.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);tools.focus()}})
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b?.dataset.go)go(b.dataset.go)})
window.onpopstate=restore
function render(){
 root.className=''
 document.querySelectorAll('nav [data-go]').forEach(b=>b.classList.toggle('current',b.dataset.go===page))
 document.title=(pages[page]|| (page==='guia'?'Guia':'Teoria dos grupos'))+' · AlgebraLab'
 if(page==='guia'){root.className='lab';return guide(root,go)}
 if(!Object.hasOwn(pages,page))return home(root,go)
 root.className='lab'
 root.innerHTML=`<div class="topline"><label>Ferramenta <select id="module">${Object.entries(pages).map(([k,v])=>'<option value="'+k+'" '+(k===page?'selected':'')+'>'+v+'</option>').join('')}</select></label>
 <label>Grupo <select id="preset">${[...new Set([code,...codes.map(x=>x.toUpperCase())])].map(c=>'<option value="'+c+'">'+group(c).name+'</option>').join('')}</select></label>
 <button id="custom">Outro grupo</button><button id="share">Copiar link</button></div>
 <form hidden id="form" class="panel"><label>Código <input maxlength="40" required id="code"></label> <button class="primary">Aplicar</button>
 <p>Use Cn ou Zn (1 a 256), Dn (3 a 128), Sn ou An (1 a 5), V4 ou Q8. Para produtos diretos, escreva C2xD4, por exemplo. Para Cₙ ⋊ Cₘ, use Tn_m_k, como T7_3_2, com ação x ↦ kx módulo n. Ordem máxima 256.</p><strong role="alert"></strong></form>
 <h1>${pages[page]} <span class="muted">${math(tex(g.name))}</span></h1><p class="intro">${hint[page]}</p><div id="sub"></div><div id="view"></div>`
 $('#module').onchange=e=>go(e.target.value)
 $('#preset').onchange=e=>go(page,e.target.value)
 $('#code').value=code
 $('#custom').onclick=()=>{$('#form').hidden=!$('#form').hidden;if(!$('#form').hidden)$('#code').select()}
 $('#form').onsubmit=e=>{e.preventDefault();try{go(page,$('#code').value)}catch(err){$('#form strong').textContent=err.message}}
 $('#share').onclick=async e=>{sync();try{await navigator.clipboard.writeText(location.href);e.target.textContent='Link copiado'}catch{prompt('Copie o endereço',location.href)}}
 const el=$('#view')
 if(['subgrupos','reticulado','tabela','classes','quociente','grafo'].includes(page)){
 subs=N<=64?subgroups(g):[...new Map([[0],H,L.map((_,i)=>i)].map(h=>[String(h),h])).values()]
 subpanel()
 }
 if(page==='explorar')explore(el)
 if(page==='geometria')geometry(el,g,code)
 if(page==='grafo')graph(el,g,{highlight:H,start:a,select:i=>{a=i;sync()}})
 if(page==='tabela')table(el,g,H,only)
 if(page==='classes')classes(el,g,H,a,i=>{a=i;sync()})
 if(page==='subgrupos')subview(el)
 if(page==='reticulado'&&N<=64)lattice(el,g,subs,subs.findIndex(h=>String(h)===String(H)),i=>{H=subs[i];sync();subpanel()})
 if(page==='quociente')quot(el)
}
function subpanel(){
 const w=witness(g,H),ord=H.length
 $('#sub').innerHTML=`<section class="panel"><div class="row"><label>Subgrupo H <select id="h">${options(subs.map((h,i)=>'H'+(i+1)+' · ordem '+h.length+' · ⟨'+(generators(g,h).map(x=>L[x]).join(', ')||L[0])+'⟩'),subs.findIndex(h=>String(h)===String(H)))}</select></label><b>Índice ${N/ord} · ${w===null?'Normal':'Não normal'}</b></div>
 <details><summary>Ver elementos e abrir em outra ferramenta</summary><p>${math("H = ")} ${set(H)}</p>${N>64?'<p>Enumeração completa e reticulado disponíveis até ordem 64. A lista parcial inclui o trivial, H e G. Construa outro H em Subgrupos.</p>':''}
 <div class="row">${Object.entries({subgrupos:'Subgrupos',classes:'Classes',ht:'Tabela de H',grafo:'Grafo de G',reticulado:'Reticulado',quociente:'Quociente'}).filter(([k])=>k!==page).map(([k,v])=>'<button data-go="'+k+'">'+v+'</button>').join('')}</div></details></section>`
 $('#h').onchange=e=>{H=subs[+e.target.value];sync();render()}
}
function explore(el){
 el.innerHTML=`<div class="facts">${[['Ordem',N],['Expoente',g.exp],['Neutro',math(tex(L[0]))],['Abeliano',g.abelian?'Sim':'Não']].map(([t,v])=>'<div><small>'+t+'</small><strong>'+v+'</strong></div>').join('')}</div>
 <div class="panel"><h2>Combine dois elementos</h2>
 <div class="row"><label>a <select id="a">${options(L,a)}</select></label>${g.op}<label>b <select id="b">${options(L,g.gens[1]||a)}</select></label><strong id="result" aria-live="polite"></strong></div>
 <div class="examples" id="sequence"></div><div id="props" class="formula"></div><details><summary>Geradores e relações</summary>Geradores ${set(g.gens)} · ${g.relation.includes("=")?math(tex(fmt(g.relation))):g.relation}</details><button id="cyclic">Explorar ⟨a⟩</button></div>
 <div class="panel"><h2>Elementos</h2><input type="search" placeholder="Buscar elemento" aria-label="Buscar elemento"><p class="muted">Cada elemento aparece com sua ordem. Selecione um para usá-lo como a.</p><div class="chips"></div></div>`
 function update(){
 a=+$('#a').value;sync()
 $('#result').innerHTML=math('='+tex(L[g.mul(a,+$('#b').value)]))
 if(code==='D3'){
  const b=+$('#b').value
  $('#sequence').innerHTML=[0,b,g.mul(a,b)].map((k,i)=>'<div>'+mini(k)+'<br>'+['Início','Aplique '+math(tex(L[b])),'Depois '+math(tex(L[a]))][i]+'</div>').join('<span aria-hidden="true">→</span>')
 }
 const v=tex(L[a])
 $('#props').innerHTML='Ordem '+math('\\operatorname{ord}('+v+')='+g.orders[a])+' · Inverso '+math(tex(L[g.inv[a]]))+'<br>Subgrupo gerado '+math('\\langle '+v+'\\rangle=')+set(generated(g,[a]))
 el.querySelectorAll('.chips button').forEach((b,i)=>b.classList.toggle('active',i===a))
 }
 $('.chips').innerHTML=L.map((l,i)=>'<button>'+math(tex(l))+' <small>· '+g.orders[i]+'</small></button>').join('')
 el.querySelectorAll('.chips button').forEach((b,i)=>b.onclick=()=>{$('#a').value=i;update()})
 el.querySelector('input').oninput=e=>el.querySelectorAll('.chips button').forEach((b,i)=>b.hidden=!L[i].toLowerCase().includes(fmt(e.target.value.toLowerCase())))
 $('#cyclic').onclick=()=>{H=generated(g,[a]);go('subgrupos')}
 $('#a').onchange=$('#b').onchange=update;update()
}
function subview(el){
 el.innerHTML=`<div class="panel"><h2>Gerar ou verificar um subconjunto</h2>
 <p>Um subconjunto não vazio é subgrupo se, para todo par x, y nele, também contém ${math(g.op==='+'?'x-y':'xy^{-1}')}.</p>
 <div class="chips">${L.map(l=>'<button aria-pressed="false">'+math(tex(l))+'</button>').join('')}</div>
 <p role="status" id="test"></p><button id="gen" class="primary">Usar subgrupo gerado</button></div>
 <div class="panel"><h2>${N<=64?'Todos os subgrupos':'Lista parcial'} · ${subs.length}</h2>
 <div class="row"><select aria-label="Ordem" id="order"><option value="0">Qualquer ordem</option>${[...new Set(subs.map(h=>h.length))].map(n=>'<option>'+n+'</option>').join('')}</select>
 <label><input type="checkbox" id="normal">Normais</label><label><input type="checkbox" id="cyc">Cíclicos</label></div><p></p><div class="grid" id="results"></div></div>`
 const pick=new Set()
 function verify(){
 const s=[...pick],h=generated(g,s)
 $('#test').innerHTML=(isSubgroup(g,s)?'É subgrupo. ':s.length?'Não é subgrupo. Falta '+L[h.find(x=>!pick.has(x))]+'. ':'Seleção vazia. ')+'Subgrupo gerado = '+set(h)
 $('#gen').onclick=()=>{H=h;sync();render()}
 }
 el.querySelectorAll('.chips button').forEach((b,i)=>b.onclick=()=>{if(pick.has(i))pick.delete(i);else pick.add(i);b.setAttribute('aria-pressed',pick.has(i));verify()})
 verify()
 function filter(){
 const box=$('#results');box.replaceChildren()
 subs.forEach((h,i)=>{
 const norm=witness(g,h)===null,cyc=h.some(x=>g.orders[x]===h.length)
 if(+$('#order').value&&+$('#order').value!==h.length||$('#normal').checked&&!norm||$('#cyc').checked&&!cyc)return
 const b=document.createElement('button')
 b.innerHTML=math('H_{'+(i+1)+'}')+' · ordem '+h.length+(norm?' · normal':'')+(cyc?' · cíclico':'')+' '+set(h)
 b.onclick=()=>{H=h;sync();render();$('#sub').scrollIntoView()};box.append(b)
 })
 if(!box.childElementCount)box.textContent='Nenhum resultado.'
 }
 $('#order').onchange=$('#normal').onchange=$('#cyc').onchange=filter;filter()
}
function quot(el){
 const w=witness(g,H)
 if(w!==null){
 const h=H.find(x=>!H.includes(g.mul(g.mul(w,x),g.inv[w])))
 el.innerHTML='<div class="panel"><h2>H não é normal</h2><p>Escolha '+math('g='+tex(L[w]))+' e '+math('h='+tex(L[h]))+'. Ao conjugar, obtemos '+math('ghg^{-1}='+tex(L[g.mul(g.mul(w,h),g.inv[w])])+'\\notin H')+'. Por isso '+math('gH\\ne Hg')+'. Usar os representantes '+math('e')+' ou '+math('h')+' na primeira classe do produto '+math('H \\cdot g^{-1}H')+' produz classes diferentes. Não há uma operação bem definida.</p><button data-go="classes">Comparar as classes</button></div>'
 el.querySelector('button').onclick=()=>{a=w};return
 }
 const q=quotient(g,H)
 el.innerHTML=`<div class="panel"><h2>Projeção canônica</h2><p>Ordem ${q.labels.length} · Neutro H · ${math(g.op==='+'?'(a + H) + (b + H) = (a + b) + H':'(aH)(bH) = (ab)H')}</p><div class="grid">${cosets(g,H).map((h,i)=>'<button aria-pressed="false" data-k="'+i+'">'+set(h)+' → '+math(tex(q.labels[i]))+'</button>').join('')}</div><p>Selecione uma classe para reuni-la em um único elemento. Selecione de novo para expandir.</p></div><div id="qt"></div><div id="qg"></div>`
 el.querySelectorAll('[data-k]').forEach(b=>{const orig=b.innerHTML;b.onclick=()=>{const open=b.getAttribute('aria-pressed')!=='true';b.innerHTML=open?math(tex(q.labels[b.dataset.k])):orig;b.setAttribute('aria-pressed',open)}})
 table($('#qt'),q,[0]);graph($('#qg'),q)
}
restore()

