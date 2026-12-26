import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync('src/'+p,'utf8')
let js='"use strict";\n'
for(const file of ['core.ts','home.js','graphs.js','geometry.js','guide.js','table.js','cosets.js','app.js']){
 const code=file.endsWith('.ts')?stripTypeScriptTypes(read(file)):read(file)
 const names=Array.from(code.matchAll(/export\s+(?:function|const|class)\s+(\w+)/g),m=>m[1])
 js+='const {' + names.join(',') + '}=(()=>{\n'+code.replace(/^import\s*\{[^}]*\}\s*from[^\n]+/gm,'').replace(/\bexport\s+/g,'')+'\nreturn {'+names.join(',')+'}})();\n'
}
new Function(js)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',read('shell.html').replace('/*css*/',()=>['base','home','graphs'].map(n=>read(n+'.css')).join('\n')).replace('/*js*/',()=>js))
