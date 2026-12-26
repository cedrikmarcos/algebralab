import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
try{
for(const width of [390,1280]){
 const p=await browser.newPage({viewport:{width,height:850}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.setDefaultTimeout(4000)
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.locator('.h-primary').click()
 for(const tool of ['explorar','grafo','subgrupos','classes','reticulado','tabela','quociente','geometria']){
  await p.locator('#module').selectOption(tool)
  console.log(width,tool,await p.locator('h1').innerText())
  assert.equal(errors.length,0)
  assert.ok(await p.locator('#view').innerText())
  if(['grafo','reticulado','tabela'].includes(tool)){
   for(const ext of (tool==='tabela'?['CSV','SVG']:['SVG','PNG'])){
    const download=p.waitForEvent('download')
    await p.getByRole('button',{name:'Exportar '+ext,exact:true}).click()
    assert.ok((await download).suggestedFilename().endsWith('.'+ext.toLowerCase()))
   }
  }
  if(tool==='classes'){
   for(const mode of ['ring','graph','blocks'])await p.locator('[data-view]').selectOption(mode)
   await p.locator('[data-side]').selectOption('right')
  }
  if(tool==='quociente'){
   assert.match(await p.locator('#view').innerText(),/não é normal/)
   await p.locator('#h').selectOption('0')
   await p.locator('#qt table').waitFor()
  }
  if(tool==='geometria'){
   await p.locator('[data-ref]').click()
   await p.locator('#preset').selectOption('S3')
   await p.locator('[data-notation]').waitFor()
  }
  assert.equal(errors.length,0)
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  console.log('overflow',overflow)
  assert.ok(overflow<=1)
 }
 await p.locator('#theme').click()
 await p.locator('nav [data-go=guia]').click()
 assert.equal(await p.locator('[data-lesson]').count(),8)
 await p.close()
}
}finally{await browser.close()}
