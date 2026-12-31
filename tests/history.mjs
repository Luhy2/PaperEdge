import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {runInNewContext} from 'node:vm'
import {randomUUID} from 'node:crypto'
const src=readFileSync(new URL('../records.js',import.meta.url),'utf8')
const data={}
const store={
 getKeys:async()=>Object.keys(data),
 get:async k=>Object.fromEntries([k].flat().map(i=>[i,data[i]])),
 set:async values=>Object.assign(data,structuredClone(values)),
 remove:async keys=>keys.forEach(k=>delete data[k])
}
function fixture(project) {
 const scope={store,$:()=>({}),crypto:{randomUUID},demo:false,location:{origin:'https://www.overleaf.com',pathname:'/project/'+project},
  history:[],feed:{replaceChildren(){}},el:()=>({}),hideMath(){},follow(){},busy:false,answer:()=>({badge:{},row:{}}),renderReply(){}}
 runInNewContext(src+`
 this.append=async at=>saveTurn({key:recordPrefix+at,at,thread,q:String(at),steps:[
 {id:'cx',text:'independent '+at},{id:'cx',text:'exchange',cross:true}]});
 this.load=initHistory;this.get=fetchTurns;this.clear=async()=>forgetTurns(await fetchTurns());
 this.off=async()=>store.set({[optKey]:true});
 `,scope)
 return scope
}
const a=fixture('a'.repeat(24)),b=fixture('b'.repeat(24))
await b.append(100)
for(let i=1;i<=51;i++)await a.append(i)
assert.equal((await a.get()).length,50)
assert.equal((await a.get())[0].at,2)
assert.equal((await b.get()).length,1)
const restored=fixture('a'.repeat(24))
await restored.load()
assert.equal(restored.history.at(-1).answers.cx,'independent 51')
await restored.off()
await a.append(52)
assert.equal((await a.get()).at(-1).at,51)
await a.clear()
assert.equal((await a.get()).length,0)
assert.equal((await b.get()).length,1)
console.log('PASS project isolation, retention, restore, independent context, disabling and clearing')
