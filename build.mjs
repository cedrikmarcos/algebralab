import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync('src/'+p,'utf8')
let js='"use strict";\n'
for(const file of ['core.ts','math.js','triangle.js','home.js','graphs.js','geometry.js','guide.js','table.js','cosets.js','app.js']){
 const code=file.endsWith('.ts')?stripTypeScriptTypes(read(file)):read(file)
 const names=Array.from(code.matchAll(/export\s+(?:function|const|class)\s+(\w+)/g),m=>m[1])
 js+='const {' + names.join(',') + '}=(()=>{\n'+code.replace(/^import\s*\{[^}]*\}\s*from[^\n]+/gm,'').replace(/\bexport\s+/g,'')+'\nreturn {'+names.join(',')+'}})();\n'
}
new Function(js)
if(process.argv.includes('--syntax')) process.exit(0)
const dir='node_modules/katex/dist/'
const fontCSS=readFileSync(dir+'katex.min.css','utf8').replace(/url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,p)=>'url(data:font/woff2;base64,'+readFileSync(dir+p).toString('base64')+') format("woff2")')
const vendor='<style>'+fontCSS+'</style><script>'+readFileSync(dir+'katex.min.js','utf8').replace(/<\/script/gi,'<\\/script')+'</script><!--\n'+readFileSync(dir+'../LICENSE','utf8')+'\n-->'
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',read('shell.html').replace('<!--katex-->',()=>vendor).replace('/*css*/',()=>['base','home','graphs'].map(n=>read(n+'.css')).join('\n')).replace('/*js*/',()=>js))
