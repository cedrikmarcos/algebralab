import {group} from './core.js'
import {triangle} from './triangle.js'
import {math,tex} from './math.js'
const paths={left:'M19 12H5m6-6-6 6 6 6',right:'M5 12h14m-6-6 6 6-6 6',spin:'M4 10a8 8 0 1 1 1 7M4 4v6h6',mirror:'M12 2v3m0 4v6m0 4v3M8 6l-6 12h6ZM16 6l6 12h-6Z',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8'}
const icon=id=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
export function mini(k){
 const xy=[[42,13],[14,60],[70,60]]
 return '<svg aria-hidden="true" viewBox="0 0 84 74"><path d="M42 13 14 60H70Z" stroke="#938bcf" stroke-width="2.5" fill="#eae7ff"/>'+['#5044c9','#b94b44','#16766c'].map((c,i)=>{
 const [x,y]=xy[(k%3+(k<3?i:-i)+3)%3]
 return '<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+c+'"/><text x="'+x+'" y="'+(y+4)+'" font-size="11.5" font-weight="600" fill="white" text-anchor="middle">'+'ABC'[i]+'</text>'
 }).join('')+'</svg>'
}
export function home(el,go){
 const g=group('D3'),m=math,labels=['e','r','r^2','s','rs','r^2s']
 const lessons=[
 ['Gire o triângulo','Acompanhe o vértice A. Quantos giros de 120° são necessários para que ele volte ao topo?'],
 ['Espelhe a figura','A reflexão troca os lados do triângulo. Observe B e C. O que acontece se você refletir a figura duas vezes?'],
 ['Troque a ordem','Primeiro gire e depois reflita. Tente também a ordem inversa. O vértice A termina no mesmo lugar?']]
 el.innerHTML=`<section class="lesson">
 <div class="story"><div class="eyeline">Simetrias do triângulo <span></span> ${m('D_3')}</div>
 <h1></h1><p id="prompt"></p></div>
 <div class="board">
 <div class="boardTools"><button id="undo" title="Desfazer" aria-label="Desfazer">${icon('undo')}</button><button id="reset" aria-label="Reiniciar">${icon('spin')} Reiniciar</button></div>
 <div id="triangle"></div>
 <div class="moves"><button id="rotate" class="primary">${icon('spin')} Girar 120°</button><button id="reflect">${icon('mirror')} Refletir</button></div></div>
 <div class="response"><div id="feedback" aria-live="polite"><div id="eq"></div><div id="explain"></div></div>
 <div class="steps"><button id="prev" aria-label="Etapa anterior">${icon('left')}</button><div id="progress"></div><button id="next">Próxima etapa ${icon('right')}</button></div></div>
 </section>
 <section class="collection"><div class="sectionHead"><h2>As seis simetrias</h2><button class="h-primary">Explorar o grupo ${icon('right')}</button></div>
 <p>Escolha uma posição para ver o movimento que leva até ela a partir do início.</p>
 <div class="six">${labels.map((s,i)=>'<button data-sym="'+i+'" aria-label="Mostrar '+g.labels[i]+'">'+mini(i)+m(s)+'</button>').join('')}</div></section>`
 const $=s=>el.querySelector(s)
 let stage=0,seen=new Set(),preview=false
 function report(k,h,busy){
  const n=h.length,seq=h.join(''),pure=h.every(i=>i===1),flip=h.every(i=>i===3)
  let eq=labels[k],note='A figura está na posição inicial. Chamamos esse movimento de identidade.'
  if(n){
   if(pure&&n>1)eq='r^{'+n+'}='+labels[k]
   else if(flip&&n>1)eq='s^{'+n+'}='+labels[k]
   else if(n>1)eq=(n>5?labels[h.at(-1)]+'\\cdot ('+labels[h.slice(0,-1).reduce((t,i)=>g.mul(i,t),0)]+')':h.slice().reverse().map(i=>labels[i].length>1?'('+labels[i]+')':labels[i]).join('\\, '))+'='+labels[k]
   note=preview?['A identidade deixa todos os vértices no lugar.','Um giro de 120° no sentido anti-horário.','Dois giros de 120° equivalem a um giro de 120° no sentido horário.','Uma reflexão pelo eixo vertical.','Reflita e depois gire uma vez.','Reflita e depois gire duas vezes.'][k]:
    k===0?'De volta ao início! Cada letra voltou à sua posição original.':
    pure?'A está '+(k===1?'embaixo, à esquerda.':'embaixo, à direita.')+' Cada giro é representado por '+m('r')+'.':
    flip?'A ficou no topo. B e C trocaram de lugar. A letra '+m('s')+' indica a reflexão.':'Leia da direita para a esquerda. A última transformação aparece à esquerda.'
  }else if(stage===1)note='Comece com a reflexão. O eixo tracejado funciona como um espelho.'
  else if(stage===2)note='Use Reiniciar entre as duas tentativas.'
  if(stage===2&&!preview&&['13','31'].includes(seq)){
   seen.add(seq);note=seen.size===2?m('sr\\ne rs')+' — a ordem importa! Em um caso A vai para a direita, no outro para a esquerda.':'A terminou à '+(k===5?'direita':'esquerda')+'. Reinicie e inverta a ordem.'
  }
  $('#eq').innerHTML=m(eq);$('#explain').innerHTML=note
  $('#undo').disabled=busy||!n
  el.querySelectorAll('.moves button,[data-sym]').forEach(b=>b.disabled=busy)
  el.querySelectorAll('[data-sym]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
 }
 const t=triangle($('#triangle'),g,report)
 function lesson(i){
  stage=i;seen.clear();preview=false;t.reset()
  $('h1').textContent=lessons[i][0];$('#prompt').textContent=lessons[i][1]
  $('#prev').disabled=!i;$('#progress').textContent='Etapa '+(i+1)+' de 3'
  $('#next').innerHTML=(i===2?'Ver as classes':'Próxima etapa')+icon('right')
  $('#rotate').classList.toggle('primary',i!==1);$('#reflect').classList.toggle('primary',i===1)
  if(i===1){$('[data-axis]').style.display='';$('[data-turn]').style.display='none'}
 }
 $('#rotate').onclick=()=>{preview=false;t.apply(1)}
 $('#reflect').onclick=()=>{preview=false;t.apply(3)}
 $('#undo').onclick=()=>{preview=false;t.undo()}
 $('#reset').onclick=()=>{preview=false;t.reset();if(stage===1){$('[data-axis]').style.display='';$('[data-turn]').style.display='none'}}
 $('#prev').onclick=()=>lesson(stage-1)
 $('#next').onclick=()=>stage===2?go('classes','D3'):lesson(stage+1)
 $('.h-primary').onclick=()=>go('explorar','D3')
 el.querySelectorAll('[data-sym]').forEach((b,i)=>b.onclick=()=>{preview=true;t.reset();t.apply(i);if(innerWidth<760)$('#triangle').scrollIntoView({block:'center'})})
 lesson(0)
}
