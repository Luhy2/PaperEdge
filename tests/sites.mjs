import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { runInNewContext } from 'node:vm'
const source = f => readFileSync(new URL('../extension/'+f,import.meta.url),'utf8')
const manifest=JSON.parse(source('manifest.json'))
assert.deepEqual(manifest.permissions.sort(),['contextMenus','nativeMessaging','storage'])
assert(!manifest.host_permissions)
function evt(){let callback;return {addListener:f=>callback=f,emit:(...args)=>callback(...args)}}
let menu,delivered=[]
const chrome={
 runtime:{id:'fixture',onInstalled:evt(),getManifest:()=>manifest,onMessage:evt(),onConnect:evt()},
 action:{onClicked:evt()},tabs:{sendMessage:(...args)=>{delivered.push(args);return Promise.resolve()}},
 contextMenus:{onClicked:evt(),removeAll:f=>f(),create:data=>menu=data}
}
const context={chrome,URL,importScripts:()=>{}}
runInNewContext(source('sites.js')+'\n'+source('worker.js'),context)
chrome.runtime.onInstalled.emit()
const test=id=>context.paperProject(id)
const path='/project/'+'a'.repeat(24), root='https://www.overleaf.com'
assert.equal(test(root+path+'?x=1#editor'),root+path)
assert.equal(test('https://overleaf.com'+path+'/'),'https://overleaf.com'+path)
for(const pageUrl of [root+'/project',root+'/read/abcd',root+path+'/download','https://example.org'+path,'https://www.overleaf.com.example.org'+path,'http://overleaf.com'+path]){
 assert.equal(test(pageUrl),'')
 chrome.contextMenus.onClicked.emit({pageUrl,selectionText:'abc',menuItemId:menu.id},{id:5})
}
assert.equal(delivered.length,0)
chrome.contextMenus.onClicked.emit({pageUrl:root+path,selectionText:'hello',menuItemId:menu.id},{id:7})
assert.equal(delivered.length,1)
assert.equal(delivered[0][0],7)
assert.equal(delivered[0][1].selection,'hello')
assert.equal(delivered[0][1].project,root+path)
assert.equal(delivered[0][2].frameId,0)
console.log('Cloud project URL and explicit selection routing OK')
