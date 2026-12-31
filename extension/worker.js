importScripts('sites.js');
const host='org.paperedge.local';
const ok = s=>!!paperProject(s);
const menu='discuss-selection';
chrome.runtime.onInstalled.addListener(()=>{
  chrome.contextMenus.removeAll(()=>chrome.contextMenus.create({
    id:menu,title:'用纸边讨论所选文字',contexts:['selection'],
    documentUrlPatterns:chrome.runtime.getManifest().content_scripts[0].matches
  }))
});
function deliver(tab,msg){
 if(tab?.id!=null)chrome.tabs.sendMessage(tab.id,msg,{frameId:0}).catch(()=>{});
}
chrome.action.onClicked.addListener(tab=>deliver(tab,{toggle:true}));
chrome.contextMenus.onClicked.addListener((info,tab)=>{
 if(info.menuItemId!==menu||!ok(info.pageUrl)||info.frameId>0||!info.selectionText)return;
 deliver(tab,{selection:info.selectionText.slice(0,8000),project:paperProject(info.pageUrl)});
});
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(!ok(sender.url)||paperProject(sender.url)!==msg.project||sender.frameId!==0||!sender.tab||sender.id!==chrome.runtime.id)return;
 (async()=>{
  if(!['check','figure','paper','attachment','models'].includes(msg.op))throw Error('请求无效');
  return new Promise((resolve,reject)=>{
    const port=chrome.runtime.connectNative(host);
    port.onDisconnect.addListener(()=>reject(Error(chrome.runtime.lastError?.message||'Native host closed')));
    port.onMessage.addListener(answer=>{resolve(answer);port.disconnect()});
    const {project,...payload}=msg;port.postMessage(payload)
  });
 })().then(reply,()=>reply({error:'本机助手未连接，请按安装说明注册本机助手。'}));
 return true;
});

// Each review owns one port. Closing the tab or cancelling terminates its native helper.
chrome.runtime.onConnect.addListener(client=>{
 const s=client.sender;
 if(client.name!=='paper-review'||!ok(s?.url)||s.frameId!==0||!s.tab||s.id!==chrome.runtime.id){client.disconnect();return}
 let sent=false,done=false,native=null;
 client.onDisconnect.addListener(()=>{done=true;native?.disconnect()});
 function finish(reply){
   if(done)return;done=true;
   try{client.postMessage(reply)}finally{native?.disconnect()}
 }
 client.onMessage.addListener(msg=>{
   if(done||sent||msg.op!=='review'||msg.project!==paperProject(s.url)){client.disconnect();return}
   sent=true;
   try{
     native=chrome.runtime.connectNative(host);
     native.onMessage.addListener(reply=>{
       if(!done&&reply.delta)client.postMessage(reply);
       else finish(reply)
     });
     native.onDisconnect.addListener(()=>{
       const error=chrome.runtime.lastError?.message;
       finish({error:error?'本机助手连接中断，请检查浏览器连接。':'客户端已退出，没有返回最终答复。'})
     });
     const {project,...payload}=msg;native.postMessage({...payload,stream:true})
   }catch{finish({error:'无法启动本机助手。'})}
 });
});
