import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
try{
for(const width of [360,390,1280]){
 const p=await browser.newPage({viewport:{width,height:850}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.setDefaultTimeout(4000)
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.locator('#eq .katex').waitFor()
 await p.evaluate(()=>document.fonts.ready.then(()=>true))
 assert.ok(await p.locator('.eyeline .katex').evaluate(el=>el.getBoundingClientRect().height>10 && getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'))
 assert.equal(await p.locator('[data-sym]').count(),6)
 for(let j=0;j<3;j++)await p.locator('#rotate').click()
 await p.locator('#rotate:enabled').waitFor()
 assert.equal(await p.locator('[data-sym="0"]').getAttribute('aria-pressed'),'true')
 await p.locator('#next').click()
 for(let j=0;j<2;j++)await p.locator('#reflect').click()
 await p.locator('#reflect:enabled').waitFor()
 assert.equal(await p.locator('[data-sym="0"]').getAttribute('aria-pressed'),'true')
 await p.locator('#next').click()
 await p.locator('#rotate').click()
 await p.locator('#reflect').click()
 await p.locator('#reflect:enabled').waitFor()
 assert.equal(await p.locator('[data-sym="5"]').getAttribute('aria-pressed'),'true')
 assert.equal(await p.locator('.katex-error').count(),0)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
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
  assert.equal(await p.locator('.katex-error').count(),0); const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  console.log('overflow',overflow)
  assert.ok(overflow<=1)
 }
 await p.locator('#theme').click()
 await p.locator('nav [data-go=guia]').click()
 assert.equal(await p.locator('[data-lesson]').count(),8)
 assert.equal(await p.locator('.katex-error').count(),0); assert.equal(errors.length,0); await p.close()
}
}finally{await browser.close()}


