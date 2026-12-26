const powers='⁰¹²³⁴⁵⁶⁷⁸⁹'
export function tex(s){
 return String(s).replace(/([CZDSAVQ])(\d+)/g,(_,x,n)=>(x==='Z'?'\\mathbb Z':x)+'_{'+n+'}')
 .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g,s=>'^{'+[...s].map(x=>x==='⁻'?'-':powers.indexOf(x)).join('')+'}')
 .replace(/[·∘×⋊→≠]/g,c=>({'·':'\\cdot ','∘':'\\circ ','×':'\\times ','⋊':'\\rtimes ','→':'\\to ','≠':'\\ne '})[c])
 .replace(/(\d) (?=\d)/g,'$1\\,')
}
const cache=new Map()
export function math(formula){
 if(!cache.has(formula)){
 if(cache.size>1000)cache.clear()
 cache.set(formula,katex.renderToString(formula,{throwOnError:false,trust:false,strict:'ignore',output:'htmlAndMathml'}))
 }
 return cache.get(formula)
}
