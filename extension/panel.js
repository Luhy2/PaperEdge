(() => {
'use strict';
const demo=location.protocol==='file:'&&!!document.currentScript?.hasAttribute('data-demo');
// Match the standard HTTPS project editor, not dashboards, sharing pages or other origins.
function paperProject(url) {
  try {
    const u = new URL(url);
    if (!['https://www.overleaf.com','https://overleaf.com'].includes(u.origin) ||
        u.username || u.password || !/^\/project\/[a-f0-9]{24}\/?$/i.test(u.pathname)) return '';
    return u.origin+u.pathname.replace(/\/$/,'');
  } catch { return '' }
}

const project=paperProject(location.href);
if(!demo&&(!globalThis.chrome?.runtime?.id||!project))return;
function ensureProject(){
  if(!demo&&paperProject(location.href)!==project)throw Error('项目已切换，请刷新页面。')
}
const root=document.createElement('div');
const sh=root.attachShadow({mode:demo?'open':'closed'});
sh.innerHTML=`<style>:host{all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483646!important;display:block!important}
*{box-sizing:border-box}
#box{position:absolute;right:22px;bottom:24px;--panel-width:356px;--panel-height:464px;width:min(var(--panel-width),calc(100% - 16px));height:min(var(--panel-height),calc(100% - 16px));color:#22332f;background:#fff;border:1px solid #d6e0dc;border-radius:18px;box-shadow:0 10px 42px #1c39251b,0 2px 6px #1531210c;font:14px/1.62 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;pointer-events:auto;text-align:left}
#panelContent{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;border-radius:17px}
.resize{position:absolute;z-index:5;touch-action:none;user-select:none}
.resize.n,.resize.s{height:8px;left:12px;right:12px;cursor:ns-resize}
.resize.w,.resize.e{width:8px;top:12px;bottom:12px;cursor:ew-resize}
.resize.nw,.resize.se,.resize.ne,.resize.sw{width:17px;height:17px;cursor:nwse-resize}
.resize.ne,.resize.sw{cursor:nesw-resize}
.resize.n,.resize.nw,.resize.ne{top:-5px}
.resize.s,.resize.sw,.resize.se{bottom:-5px}
.resize.w,.resize.nw,.resize.sw{left:-5px}
.resize.e,.resize.ne,.resize.se{right:-5px}
button,textarea,input{font:inherit;color:inherit;outline:none}
button{background:none;border:0;cursor:pointer;padding:0;display:grid;place-items:center}
button:hover{background:#eef4f0}
button:focus-visible,summary:focus-visible{outline:2px solid #82c2ac;outline-offset:-2px}
button:disabled{cursor:default}
.row{display:flex;align-items:center;gap:7px}
header{cursor:grab;touch-action:none;user-select:none;border-bottom:1px solid #edf1ee;padding:9px 12px 9px 15px;height:46px;flex-shrink:0}
header:active{cursor:grabbing}
header strong{font-size:14px;letter-spacing:1px}
small,#route,#scope{color:#6e8079;font-size:11.5px}
#route{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:auto}
#fold{border-radius:50%;width:26px;height:26px;color:#4e675e;font-size:18px}
#bubble{position:absolute;bottom:0;right:0;padding:0 14px;height:40px;display:none;background:#174f43;color:#fff;font-weight:500;border-radius:25px;box-shadow:0 4px 13px #162e2420}
#box.mini{width:86px;height:40px;background:transparent;box-shadow:none;border:none;overflow:visible;pointer-events:none}
#box.mini>*{display:none}
#box.mini #bubble{display:flex;pointer-events:auto}
#feed{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 15px 4px;scrollbar-width:thin;scrollbar-color:#c5d8cf transparent}
.user{background:#e8f4ee;margin:14px 0 10px auto;padding:7px 11px;border-radius:12px 12px 3px 12px;width:fit-content;max-width:95%;overflow-wrap:anywhere;white-space:pre-wrap}
.badge{color:#16624d;background:#e2efe9;width:22px;height:22px;display:grid;place-items:center;border-radius:7px;font-weight:600}
.agy .badge{color:#54469d;background:#eceaff}

.msg{margin:11px 0 12px}
.msg .row{font-size:12px;font-weight:600}
.body{margin:3px 0 0 29px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13.5px}
.divider{font-size:11px;letter-spacing:1px;color:#748780;display:flex;gap:10px;align-items:center;margin:12px 0}
.divider::after{content:"";height:1px;background:#e5ede9;flex:1}
#bottom{border-top:1px solid #edf1ee;padding:9px 12px 11px;flex-shrink:0;display:flex;flex-direction:column;max-height:calc(100% - 94px);overflow-y:auto;overscroll-behavior:contain}
#peopleRow,#composer{flex:none}
#people{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-bottom:8px}
label{display:flex;align-items:center;gap:4px;color:#61736b;cursor:pointer;user-select:none;font-size:12px;line-height:22px;border-radius:25px;padding:0 7px;border:1px solid #dce6df}
input{accent-color:#246f59;width:12px;height:12px;margin:0;cursor:pointer}
label:has(input:checked){color:#185344;background:#ecf7f1;border-color:#bcdccb}
label:has(input:disabled){opacity:.55;cursor:default}
#composer{border:1px solid #d9e4de;border-radius:13px;padding:5px 6px 5px 10px;display:flex;align-items:flex-end;gap:6px}
#composer:focus-within{border-color:#80b19e}
textarea{display:block;flex:1;min-width:0;background:transparent;padding:3px 0;resize:none;line-height:24px;border:none;height:30px;min-height:30px;max-height:106px;overflow-y:auto;user-select:text}
textarea::placeholder{color:#819188}
#send{background:#20614f;width:30px;height:30px;flex-shrink:0;color:white;border-radius:50%}
#send:disabled{background:#b3c6bf}
#scope{display:block;overflow-wrap:anywhere;max-height:80px;overflow:auto;white-space:pre-wrap}
#scope:not(:empty){margin:0 0 6px 3px}
details{font-size:11.5px;color:#698178;line-height:1.5}
summary{cursor:pointer;text-align:right;overflow-wrap:anywhere}
details p{max-height:130px;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;margin:6px 0}
img{max-width:100%;border-radius:6px;display:block}
#scope summary{text-align:left}
#scope:has(details[open]){max-height:175px}
#scope button{display:inline;color:#165841;text-decoration:underline}
.warn{color:#925120}
#mark{font-size:10px;color:#936438;padding:0 5px;border-radius:4px;background:#fff3df}
[hidden]{display:none!important}
#gear{width:25px;height:25px;border-radius:7px;color:#516b60}
#gear.active{background:#e0efe6;color:#175241}
#stop{color:#99501e;font-size:12px;padding:2px 5px;border-radius:5px}
#settings{position:absolute;inset:46px 0 0;background:white;padding:12px 16px;overflow:auto;overscroll-behavior:contain;z-index:2}
#refetch{margin-left:auto;color:#20614f;font-size:12px;padding:2px;border-radius:4px}
#settings b,#settings label{font-size:12px;color:#485d55;line-height:1.6}
#settings label{display:block;padding:0;border:0;border-radius:0}
.configRow{margin:6px 0}
.configRow>div,.pairs{display:grid;grid-template-columns:minmax(0,1.43fr) minmax(0,1fr);gap:6px}
.pairs{margin-top:9px;border-top:1px solid #ebf0ed;padding-top:9px;grid-template-columns:1fr 1fr;gap:8px 10px}
#settings select{display:block;width:100%;min-width:0;margin-top:2px;padding:4px 6px;height:31px;background:#f7f9f8;font:13px -apple-system,BlinkMacSystemFont,sans-serif;color:#253b34;border:1px solid #d7e1dc;border-radius:7px;cursor:pointer}
#settings select:focus{outline:1px solid #407a66}
#settings select:disabled{opacity:.6}
#actions{justify-content:flex-end;margin-top:13px}
#actions button{padding:5px 13px;border-radius:7px;font-size:13px}
#save{background:#20614f;color:white}
#save:hover{background:#184f40}
.msg .row small{margin-left:auto;font-size:10.5px;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bubble{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
#bubble:active,#box.moving header,#box.moving #bubble{cursor:grabbing}
#box.moving{user-select:none}
.grip{color:#80988e;flex:none;margin-right:-3px;pointer-events:none}
.body:has(.snippet){margin-left:0}
.prose{white-space:pre-wrap}
.snippet{min-width:0;margin:7px 0 9px;border:1px solid #d9e6df;border-radius:9px;background:#f7faf8;overflow:hidden}
.snippet .row{gap:5px;justify-content:space-between;padding:4px 8px 4px 10px;color:#4d665c;background:#edf4f0;font-size:11.5px;line-height:19px}
.snippet .row span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.copy{min-width:43px;border:1px solid #cfdfd6;background:white;color:#195f4c;border-radius:6px;font-size:11.5px;padding:0 6px;line-height:20px;flex-shrink:0}
.copy:hover{background:#d7ede0}
.snippet pre,.snippet textarea,.incomplete{margin:0;min-width:0;max-width:100%;overflow:auto;max-height:190px;padding:9px 10px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;font:12px/1.58 ui-monospace,Menlo,Consolas,monospace;text-align:left;color:#233d35;user-select:text;cursor:text;tab-size:2}
.snippet code{font:inherit;white-space:inherit}
.snippet textarea{height:auto}
#attach{width:23px;color:#416557;font-size:20px;line-height:30px;border-radius:6px}
#scope .remove{margin:0 8px 0 1px;text-decoration:none;color:#356658;font-size:11px}
#pastBtn,#gear,#fold{border-radius:7px;width:25px;height:25px;color:#4c6c64;flex:none}
#pastBtn.active{background:#e0efe6;color:#175241}
#pastBtn:disabled{opacity:.4}
#box header{gap:5px;padding:9px 10px 9px 12px}
#box header .grip{width:10px;margin-right:1px}
#box header strong{letter-spacing:0;font-size:14px}
#box header .brand{width:23px;height:23px;flex:none;pointer-events:none}
#bubble img{pointer-events:none;width:22px;height:22px;flex:none}
#bubble{padding:0 12px 0 8px;gap:6px}
#box.mini #bubble{width:86px;background:#fff;color:#1a5147;box-shadow:0 2px 12px #102f3026;border:1px solid #cedbd5}
.mathSrc{border-radius:4px;color:#12614e;background:#eaf5f0;padding:0 2px;cursor:help;font:12.5px/1.7 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.mathSrc:hover,.mathSrc:focus,.mathSrc[aria-describedby]{background:#d0eee1;outline:1px solid #75b59e}
.mathFloat{position:fixed;z-index:4;pointer-events:auto;background:#fff;border:1px solid #c7dbd1;border-radius:12px;box-shadow:0 6px 24px #0e342127,0 1px 4px #163d2d09;padding:13px 18px;max-width:min(92vw,720px);max-height:min(58vh,350px);overflow:auto;overscroll-behavior:contain;color:#133c34;font:14px/1.4 -apple-system,BlinkMacSystemFont,sans-serif}
.mathFloat math{font-size:24px;font-family:"STIX Two Math","Cambria Math","Latin Modern Math",math;margin:0;white-space:nowrap;display:block;color:#113b32}
.mathFloat .katex-display{display:block;margin:0}
.prose .inline{font:12px/1.6 ui-monospace,Menlo,monospace;color:#344d47;border-radius:4px;background:#f1f3f2;padding:1px 3px}
.prose strong{font-weight:640}
#journal{position:absolute;inset:46px 0 0;z-index:2;display:flex;flex-direction:column;background:#fff;padding:14px 14px 10px}
#journal button{border-radius:7px;font-size:12px;padding:4px 7px}
#journal .row strong{font-size:14px}
#fresh{margin-left:auto;background:#e4f2eb;color:#185343}
#past{flex:1;overflow-y:auto;margin:10px -3px;overscroll-behavior:contain}
#past .empty{font-size:13px;text-align:center;color:#6d8079;margin-top:54px}
.record{display:flex;gap:4px;align-items:center;border-bottom:1px solid #eef1ef;padding:6px 3px;border-radius:8px}
.record.current{background:#f1f7f4}
#past .load{text-align:left;justify-items:start;min-width:0;display:block;flex:1;line-height:1.65}
.load b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:520}
.removeTurn,#clearAll{color:#995234;flex:none}
#clearAll{margin-left:auto}
#journal>small{margin:2px 6px 6px;color:#61736b;line-height:1.5}
#journal .row:last-child{border-top:1px solid #e7eeea;padding-top:7px}
#remember{color:#1b6052}
#feed:empty::before{content:"润色段落 · 推敲论证 · 公式与插图排版";display:block;text-align:center;font-size:14px;color:#315f54;margin:clamp(25px,10vh,84px) 0 5px}
#feed:empty::after{content:"勾一位单独问，多选先独立回答再互评";display:block;text-align:center;color:#63756f;font-size:12px}

.mathSrc{display:inline-block;max-width:100%;vertical-align:baseline}
.snippet .mathSrc{display:inline;padding:0;font:inherit;background-color:transparent;color:inherit;text-decoration:underline dotted #72a99c;text-underline-offset:3px}
.snippet .mathSrc:hover,.snippet .mathSrc:focus{background:#d0eee1}
#box header .brand{border-radius:5px}

#feed .user{margin-top:10px;padding:6px 10px;font-size:13.5px}
#feed .msg{margin:9px 0}
.snippet .row{padding:3px 7px}
.snippet pre,.snippet textarea{padding:7px 9px;line-height:1.5}
.prose .break{display:block;height:6px}

#moreAgents{color:#286454;font-size:12px;padding:0 4px;line-height:24px;border-radius:6px;flex:none}
#peopleRow #people{display:contents}
#bottom #peopleRow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 4px;margin-bottom:8px}
#people .primaryAgents,#people .otherAgents{display:flex;gap:6px;flex-wrap:wrap;grid-column:1;grid-row:1}
#people .otherAgents{grid-column:1/-1;grid-row:2;max-height:146px;overflow:auto;overscroll-behavior:contain}
#people .otherAgents:has(label:not([hidden])){padding-top:6px}
#moreAgents{grid-column:2;grid-row:1}
#moreAgents[aria-expanded=true]{background:#e5f3ec}
#fullButton{grid-column:3;grid-row:1}
#people label{white-space:nowrap}
#extraSettings{margin:8px 0}
#extraSettings summary{text-align:left;font-size:13px;font-weight:550;color:#19584b}
#extraSettings .configRow{margin:10px 0}
#extraSettings small{line-height:1.5;overflow-wrap:anywhere;user-select:text}
#extraSettings input[type=text]{width:100%;height:31px;min-width:0;margin:2px 0 0;border:1px solid #d7e1dc;border-radius:7px;font-size:12px;padding:4px 6px;cursor:text;user-select:text}
#extraSettings input:focus{outline:1px solid #407a66}
.deepseek .badge,.dsh .badge{background:#e6effd;color:#225aa0}
.wbcn .badge,.wbglobal .badge{background:#e6f5fa;color:#165877}
.qodercn .badge{background:#fdf1df;color:#8f5a16}
#peopleRow{display:flex;align-items:flex-start;gap:4px}
#peopleRow #people{flex:1;min-width:0}
#fullButton{font:500 12px/22px -apple-system,BlinkMacSystemFont,sans-serif;border:1px solid #cadfd6;color:#235948;border-radius:7px;padding:0 7px}
#fullButton.linked{background:#185d4c;color:#fff}
#chips{display:flex;flex-wrap:wrap;gap:4px;max-height:54px;overflow:auto}
#chips:not(:empty){margin-bottom:6px}
#chips button{max-width:155px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;background:#edf3f0;padding:2px 7px;font-size:11.5px;border-radius:6px}
#materials{position:absolute;inset:46px 0 0;display:flex;flex-direction:column;background:#fff;z-index:3;padding:12px 15px}
#materials button{color:#185849;border-radius:7px;background:#f1f6f4;border:1px solid #dbe5e0;padding:4px 7px;line-height:18px;font-size:12px}
#materials button:disabled,#fullButton:disabled{opacity:.45}
#materials #doneMat{margin-left:auto}
#materials button:hover{background:#e4efe9}
#materials .primary{background:#185849;color:white}
#materials .primary:hover{background:#13473a}
#materialScroll{overflow:auto;overscroll-behavior:contain;padding:0 2px 12px}
#materials b{display:block;font-size:13px;margin:12px 0 6px}
#materials .row{flex-wrap:wrap;gap:5px;margin:4px 0}
#materials select{max-width:100%;color:#1d4537;background:#fff;border:1px solid #bfd2c9;border-radius:6px;height:26px;margin-top:4px}
#materials small{display:block;margin:7px 0;line-height:1.55}
#materials summary{text-align:left;overflow-wrap:anywhere;color:#1a654e;margin:6px 0}
#materials p{user-select:text;max-height:155px;line-height:1.45;color:#35463f}
#materials .warn{font-size:12px;margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}
#materialError:not(:empty){position:sticky;bottom:0;background:#fff6dc;padding:6px}
#materials .file{border:1px solid #dce7df;border-radius:8px;padding:5px 8px;margin-top:6px}
#materials .file strong{font-size:12px;color:#174b41;overflow-wrap:anywhere}
#materials .file button{font-size:11px;padding:2px 5px}
</style>
<section id="box" aria-label="论文讨论" class="mini">
<button id="bubble" title="点击打开，按住拖动" class="row"><img alt="" src="data:image/png;base64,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">讨论</button>
<div id="panelContent"><header class="row" title="拖动标题栏移动，拖动边缘或四角调整大小"><svg class="grip" width="12" height="18" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.25"/><circle cx="9" cy="4" r="1.25"/><circle cx="3" cy="9" r="1.25"/><circle cx="9" cy="9" r="1.25"/><circle cx="3" cy="14" r="1.25"/><circle cx="9" cy="14" r="1.25"/></svg><img class="brand" alt="" src="data:image/png;base64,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"><strong>纸边</strong><span id="mark" hidden>预设演示</span><span id="route"></span><button hidden id="stop" title="停止当前回答">停止</button><button id="pastBtn" title="项目历史与新对话" aria-label="历史记录" aria-expanded="false"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2.4 7.2M3 5v6h6M12 7v5l3 2"/></svg></button><button id="gear" title="模型与设置" aria-label="模型与设置" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg></button><button id="fold" aria-label="收起" title="收起">−</button></header><div id="settings" hidden>
<div class="row"><strong>模型与思考强度</strong><button id="refetch" type="button">刷新列表</button></div>
<div class="configRow"><b>Codex</b><div><select id="cxModel" aria-label="Codex 模型"></select><select id="cxEffort" aria-label="Codex 思考强度"></select></div></div>
<div class="configRow"><b>Antigravity</b><div><select id="agyModel" aria-label="Antigravity 模型"></select><select id="agyEffort" aria-label="Antigravity 思考强度"></select></div></div>
<details id="extraSettings"><summary>更多 Agent · DeepSeek / WorkBuddy / Qoder</summary>
<small>检测结果只表示找到配置或命令，登录、模型权限和额度由客户端决定。模型 ID 可留空。这里不填写密钥。DSH 和 DeepSeek API 的 Pro 仅支持文字。其他通道能否看图取决于所选模型。macOS 可双击 Connect.command 进行配置。</small></details>
<small id="catalogNote" role="status"></small>
<div class="pairs">
<label>本地 TeX<select id="extent"><option value="expand">补齐选区或图源码</option><option value="exact">不自动补齐</option></select></label>
<label>单次超时<select id="timeout"><option value="60">1 分钟</option><option value="150">2 分 30 秒</option><option value="300">5 分钟</option><option value="600">10 分钟</option></select></label>
<label>回复语言<select id="lang"><option value="zh">中文</option><option value="en">英文</option><option value="auto">跟随问题</option></select></label>
<label>回复长度<select id="length"><option value="short">简短</option><option value="normal">标准</option><option value="long">详细</option></select></label>
</div>
<div class="row" id="actions"><button id="back">取消</button><button id="save">保存设置</button></div>
</div>
<div id="journal" hidden>
<div class="row"><strong>项目历史</strong><button id="fresh">＋ 新对话</button><button id="closePast">返回</button></div>
<div id="past"></div>
<small>本机保留最近 50 条提问与答复。问题中粘贴的文字会保存，附图和单独附加的原文不保存。</small>
<div class="row"><button id="remember">自动保存 · 开</button><button id="clearAll">清空本项目</button></div>
</div>
<section id="materials" hidden>
 <div class="row"><strong>材料</strong><button id="doneMat">返回</button></div>
 <div id="materialScroll">
  <b>图与选段</b>
  <div class="row"><button id="linkPDF">按图号查 PDF</button><button id="watchTex" hidden>本地选段</button></div>
  <small>选择编译后的 PDF，再问「Fig. 3」。发送前请核对裁剪范围。</small>
  <b>本次附件</b>
  <div class="row"><button id="addMore">＋ 选附件</button></div>
  <div id="files"></div>
  <small>只随本题发送。PDF、Word 提取文字，图片请单独添加。</small>
  <b>关联全文</b>
  <div id="sources" class="row"><button id="filePaper">项目 ZIP / TeX</button><button id="folderPaper">文件夹</button><button id="editorPaper" hidden>当前文件</button></div>
  <small>从主文件展开 TeX 正文。关联后，本对话的每次提问和交叉讨论都会发送正文。</small>
  <div id="assembly"></div>
  <details><summary>如何单向备份整个项目？</summary><small>如果账号提供 Git 集成，在电脑上打开 PaperEdge 文件夹里的 Backup.command（macOS），输入官方 Git 地址。可选定时备份，再用这里的“项目 ZIP”关联本地 latest.zip。无 Git 权限时可直接选择网页导出的源码 ZIP。备份不回写。</small></details>
  <div id="materialError" class="warn" role="status"></div>
 </div>
</section>

<div id="feed" role="log" aria-live="polite"></div>
<div id="bottom"><div id="peopleRow"><div id="people" role="group" aria-label="勾一位单独询问，多选先独立回答再交叉讨论"></div><button id="moreAgents" title="更多 Agent，接入方法见模型与设置" aria-controls="people" aria-expanded="false">更多</button><button id="fullButton" title="按图号查 PDF、管理附件或关联全文">材料</button></div><div id="chips"></div><div id="scope"></div>
<div id="composer"><button id="attach" type="button" aria-label="添加本次附件" title="添加本次附件">＋</button><textarea id="q" rows="1" maxlength="8000" placeholder="问这一段，或粘贴内容…" aria-label="提问" spellcheck="false"></textarea><button id="send" disabled title="发送 · Enter" aria-label="发送"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M10 16V4m-6 6 6-6 6 6"/></svg></button></div></div></div></section>`;
document.documentElement.append(root);
const $=id=>sh.getElementById(id),box=$('box'),feed=$('feed'),input=$('q');
const labels={cx:'Codex',agy:'Antigravity'};
let preview=null,ready={},busy=false,history=[],cachedPDF=null,figRequest=null,notice='',pendingImage=null;
function el(parent,tag,cls,text){
 const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;parent.append(e);return e
}
const askHost=async msg=>{
 ensureProject();const res=await chrome.runtime.sendMessage({...msg,project});
 if(!res||res.error)throw Error(res?.error||'请重新加载网页后再试');return res
};
// Extra routes are explicitly selected and never substituted for one another.
const extraAgents={
 deepseek:{label:'DeepSeek API',badge:'D',models:[['deepseek-flash','DeepSeek Flash'],['deepseek-v4-pro','DeepSeek V4 Pro']],efforts:['none','low','high','max'],hint:'在项目目录运行 python3 providers.py key。仅 Flash 可读图。'},
 dsh:{label:'DeepSeek DSH',badge:'D',models:[['','跟随 DSH'],['deepseek-flash','DeepSeek Flash'],['deepseek-v4-pro','DeepSeek V4 Pro']],efforts:[],hint:'使用 DeepSeek Harness 官方 headless 命令和 DSH 自己的登录配置。'},
 wbcn:{label:'WorkBuddy 国内',badge:'W',hint:'登录中国站并确认，运行 python3 providers.py wbcn。'},
 wbglobal:{label:'WorkBuddy 国际',badge:'W',hint:'登录 International Site 并确认，运行 python3 providers.py wbglobal。'},
 qodercn:{label:'Qoder CN',badge:'Q',efforts:['low','medium','high'],hint:'使用官方 qodercn。需要登录时运行 python3 providers.py qodercn。'}
};
const extraIds=Object.keys(extraAgents);
for(const id of extraIds)labels[id]=extraAgents[id].label;
let showExtras=false;
function updateAgents(){
 $('moreAgents').hidden=demo;
 $('moreAgents').disabled=busy;
 $('moreAgents').textContent=showExtras?'收起':'更多';
 $('moreAgents').setAttribute('aria-expanded',String(showExtras));
 for(const c of $('people').querySelectorAll('input')){
  c.parentElement.hidden=!!extraAgents[c.value]&&!showExtras&&!c.checked;
  c.disabled=busy||!ready[c.value]
 }
}
$('moreAgents').onclick=()=>{showExtras=!showExtras;updateAgents()};
function extraControls(){
 const list=$('extraSettings');
 if(demo){list.hidden=true;return}
 for(const id of extraIds){
  const info=extraAgents[id],group=el(list,'div','configRow');
  el(group,'b','',info.label);
  const state=el(group,'small');state.id=id+'Status';
  const row=el(group,'div');
  const model=el(row,info.models?'select':'input');
  model.id=id+'Model';model.setAttribute('aria-label',info.label+' 模型');
  if(info.models){
   for(const [value,name] of info.models)option(model,value,name)
  }else{
   model.type='text';model.placeholder='模型 ID（可留空）';model.autocomplete='off';
   model.spellcheck=false;model.maxLength=100
  }
  const effort=el(row,'select');effort.id=id+'Effort';effort.setAttribute('aria-label',info.label+' 思考强度');
  const choices=info.efforts||['minimal','low','medium','high','xhigh','max'];
  option(effort,'',choices.length?'默认强度':'客户端控制');
  for(const key of choices)option(effort,key,levels[key]+' · '+key);
  effort.disabled=!choices.length;
  el(group,'small','',info.hint)
 }
}
function restoreExtra(id){
 const info=extraAgents[id],p=prefs[id]||{};
 $(id+'Model').value=p.model||info.models?.[0][0]||'';
 $(id+'Effort').value=p.effort||'';
 $(id+'Status').textContent=ready[id]?' · 已检测':' · 未配置'
}
function collectExtras(next){
 if(demo)return true;
 for(const id of extraIds){
  const info=extraAgents[id],model=$(id+'Model').value.trim();
  if(model&&(/^sk-/i.test(model)||!/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,99}$/.test(model))){
   $('extraSettings').open=true;$(id+'Model').focus();
   $('catalogNote').textContent=info.label+' 模型 ID 格式无效。请勿在此填写密钥。';return false
  }
  const label=info.models?.find(([v])=>v===model);
  next[id]={model,name:label?.[1]||model,effort:$(id+'Effort').value}
 }
 return true
}
function validateImageTeam(ids){
 const blocked=ids.filter(id=>id==='dsh'||(id==='deepseek'&&prefs[id]?.model==='deepseek-v4-pro'));
 if(blocked.length)throw Error(blocked.map(id=>labels[id]).join('、')+' 当前只接收文字。本轮尚未发送，请取消勾选或改用支持图片的模型。')
}

const defaults={cx:{model:'',effort:''},agy:{model:'',effort:''},length:'normal',lang:'zh',timeout:150,expand:true};
const levels={none:'关闭',minimal:'极低',low:'低',medium:'中',high:'高',xhigh:'很高',max:'最大',ultra:'超高',persistent:'持续'};
const examples={
 cx:[{name:'GPT-6.3-Astra',model:'gpt-6.3-astra',default:'medium',choices:Object.fromEntries(['low','medium','high','xhigh','max'].map(x=>[x,'gpt-6.3-astra']))}],
 agy:[{name:'Gemini Neon',model:'gemini-4-neon',default:'high',choices:Object.fromEntries(['low','medium','high','xhigh'].map(x=>[x,'gemini-4-neon-'+x]))}]
};
for(const id of extraIds)defaults[id]={model:id==='deepseek'?'deepseek-flash':'',name:id==='deepseek'?'DeepSeek Flash':'',effort:''};
let prefs=structuredClone(defaults),catalog=demo?examples:{cx:[],agy:[]},fetching=false;
const store=demo?null:globalThis.chrome?.storage?.local;
const loaded=(async()=>{
 if(!store)return;
 try{
  const d=await store.get(['options','catalog']);
  if(d.options)prefs={...defaults,...d.options};
  if(d.catalog)catalog=d.catalog;
 }catch{}
})();
const config=$('settings');
function option(list,key,label){list.add(new Option(label,key))}
extraControls();
function fillEfforts(id,desired){
 const model=$(id+'Model').value,select=$(id+'Effort');
 const entry=catalog[id].find(m=>m.model===model);
 select.replaceChildren();
 const available=entry?Object.keys(levels).filter(x=>entry.choices[x]):[];
 if(!available.length){option(select,'',model?'固定':'默认');select.disabled=true;return}
 select.disabled=false;
 if(id==='cx')option(select,'','默认');
 for(const effort of available)option(select,effort,levels[effort]+' · '+effort);
 select.value=[...select.options].some(o=>o.value===desired)?desired:(entry.default||available[0]);
}
function fillModels(id,saved){
 const select=$(id+'Model');
 select.replaceChildren();
 option(select,'','跟随客户端');
 for(const m of catalog[id])option(select,m.model,m.name);
 const exists=catalog[id].some(m=>m.model===saved.model);
 if(saved.model&&!exists)option(select,saved.model,saved.name||saved.model);
 select.value=saved.model||'';
 fillEfforts(id,saved.effort);
 if(!exists&&saved.model){
   const lvl=$(id+'Effort');
   lvl.replaceChildren();option(lvl,saved.effort,saved.effort||'默认')
 }
 select.onchange=()=>fillEfforts(id,undefined)
}
function pick(id){
 const m=$(id+'Model').value,e=$(id+'Effort').value;
 const item=catalog[id].find(i=>i.model===m);
 return {model:m,effort:e,name:item?.name||prefs[id].name||m,
  slug:item?.choices?.[e]||((m===prefs[id].model&&prefs[id].slug)||m)}
}
function settingFor(id){
 const p=prefs[id];
 return {model:p.model?(p.slug||p.model):'',effort:p.effort,timeout:prefs.timeout,length:prefs.length,lang:prefs.lang}
}
function modelTitle(id){
 const p=prefs[id];return (p.model?(p.name||p.model):'跟随客户端')+(p.effort?' · '+levels[p.effort]:'')
}
function statusCatalog(){
 $('catalogNote').textContent=demo?'演示列表 · 不连接模型':Object.values(catalog.errors||{}).join(' ')||'模型与强度随本机客户端更新';
}
async function updateCatalog(){
 if(fetching||demo)return;
 fetching=true;$('refetch').disabled=true;$('catalogNote').textContent='正在读取本机模型…';
 try{
  const next=await askHost({op:'models'});
  for(const id of ['cx','agy']){
   if(!next[id]?.length)continue;
   const prev=pick(id);
   catalog[id]=next[id];fillModels(id,prev)
  }
  catalog.errors=next.errors||{};statusCatalog();
  if(store)await store.set({catalog})
 }catch(e){$('catalogNote').textContent=e.message}
 finally{fetching=false;$('refetch').disabled=false}
}
async function showSettings(show){
 hideMath();if(!recordsPane.hidden)await journal(false);
 await loaded;
 config.hidden=!show;
 $('gear').setAttribute('aria-expanded',String(show));
 $('gear').classList.toggle('active',show);
 feed.inert=show;$('bottom').inert=show;
 if(!show){if(!busy){input.focus({preventScroll:true});readScope()}return}
 for(const id of ['cx','agy'])fillModels(id,prefs[id]);
 if(!demo)for(const id of extraIds)restoreExtra(id);
 for(const key of ['lang','length','timeout'])$(key).value=prefs[key];
 $('extent').value=prefs.expand?'expand':'exact';
 $('refetch').hidden=demo;statusCatalog();
 if(!catalog.cx.length||!catalog.agy.length)updateCatalog();
}
$('refetch').onclick=updateCatalog;
$('gear').onclick=()=>showSettings(config.hidden);
$('back').onclick=()=>showSettings(false);
$('save').onclick=async()=>{
 const next={cx:pick('cx'),agy:pick('agy'),length:$('length').value,lang:$('lang').value,
             timeout:Number($('timeout').value),expand:$('extent').value==='expand'};
 if(!collectExtras(next))return;
 try{if(store)await store.set({options:next})}catch{$('catalogNote').textContent='保存失败，请重新加载扩展。';return}
 prefs=next;preview=null;renderTeam();showSettings(false)
};
config.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')showSettings(false)};
const pending=new Set();
function runReview(request,paint){
 if(!chrome.runtime.connect)return askHost(request);
 return new Promise((resolve,reject)=>{
  const port=chrome.runtime.connect({name:'paper-review'});
  let done=false;
  function finish(data){
   if(done)return;done=true;
   clearTimeout(timer);pending.delete(cancel);port.disconnect();
   if(data.error)reject(Error(data.error));else resolve(data)
  }
  const cancel=()=>finish({error:'已停止本轮。'});
  const timer=setTimeout(()=>finish({error:'等待超时，未收到最终答复。'}),(request.options.timeout+10)*1000);
  pending.add(cancel);
  port.onMessage.addListener(data=>{if(data.delta)paint(data.delta);else finish(data)});
  port.onDisconnect.addListener(()=>{
   const err=chrome.runtime.lastError?.message;
   finish({error:err?'扩展连接断开，请刷新页面。':'助手连接已结束。'})
  });
  try{port.postMessage(request)}catch{finish({error:'无法发送请求，请刷新页面。'})}
 })
}
$('stop').onclick=()=>{for(const cancel of [...pending])cancel()};

function matchCaption(txt,caption){
  let figureSource='';
  if(caption&&txt){
    const words=str=>str.normalize('NFKC').toLowerCase().replace(/\\[a-z]+\*?/g,' ')
      .match(/[a-z]{2,}|\d+|[\u3400-\u9fff]/g)||[];
    const target=words(caption.replace(/^\s*(?:fig(?:ure)?\.?|图)\s*\d+\s*[:.：—–-]?/i,''));
    const matches=[];
    const strip=s=>s.replace(/(^|[^\\])(?:\\\\)*%[^\n]*/gm,'$1');
    const envs=txt.matchAll(/^[ \t]*\\begin\{(figure\*?)\}[\s\S]*?\\end\{\1\}/gm);
    for(const hit of envs){
      const src=hit[0],body=strip(src);
      if(!body.includes('\\end{'+hit[1]+'}')||src.length>5000)continue;
      const start=body.match(/\\caption\s*(?:\[[^\]]*\]\s*)?\{/);
      if(!start)continue;
      let depth=1,k=start.index+start[0].length,j=k;
      for(;j<body.length&&depth;j++){
        if(body[j]==='\\'){j++;continue}
        if(body[j]==='{')depth++;
        if(body[j]==='}')depth--;
      }
      if(depth)continue;
      const tokens=words(body.slice(k,j-1));
      let common=0;
      while(common<tokens.length&&tokens[common]===target[common])common++;
      // PDF tools often drop math accents or expand units such as \ms.
      // A second, longer sequence of distinctive words ignores those tokens.
      const strong=a=>a.filter(v=>/^[a-z]{5,}$/.test(v)).slice(0,10);
      const key=strong(tokens),reference=strong(target);
      const uniqueWords=key.length>=7&&key.every((w,i)=>reference[i]===w);
      if((common>=Math.min(8,tokens.length)&&common>=5)||uniqueWords)matches.push(src);
    }
    if(matches.length===1)figureSource=matches[0]
  }
  return figureSource
}

// Text enters only via a browser context-menu click, a chosen local file, or the composer.
let selected='',texFile=null,baseline='',changed='';
$('attach').hidden=demo;
async function current(source){return source.getFile?source.getFile():source}
async function texText(){
 const f=await current(texFile);
 if(f.size>2*1024*1024)throw Error('TeX 超过 2 MB。');
 return (await f.text()).replace(/\r\n?/g,'\n')
}
function paragraph(doc,from,to){
 const cap=Math.min(1400,Math.floor((3000-(to-from))/2));
 if(cap<1)return doc.slice(from,to);
 return [doc.slice(Math.max(0,from-cap),from).split(/\n\s*\n/).pop(),
  doc.slice(from,to),doc.slice(to,to+cap).split(/\n\s*\n/)[0]].join('').trim()
}
async function localExcerpt(){
 ensureProject();
 if(texFile&&prefs.expand){
   const text=await texText();
   if(selected){
     const at=text.indexOf(selected);
     if(at!==-1&&at===text.lastIndexOf(selected)&&selected.length<2600)
       return {text:paragraph(text,at,at+selected.length),kind:'选区和本地段落',focus:selected}
   }else if(text!==baseline){
     let pos=0;while(pos<text.length&&text[pos]===baseline[pos])pos++;
     changed=paragraph(text,pos,pos);baseline=text
   }
   if(!selected&&changed)return {text:changed,kind:'本地改动段落'}
 }
 return {text:selected,kind:'选区'}
}
function attachmentControls(s){
 for(const [key,label] of [['selection',selected?'选文':''],['tex',texFile?'TeX':''],['pdf',cachedPDF?'PDF':'']]){
  if(!label)continue;
  const btn=el(s,'button','remove',label+' ×');btn.title='移除'+label;
  btn.onclick=e=>{
   if(!trusted(e)||busy)return;
   if(key==='selection')selected='';
   else if(key==='tex'){texFile=null;baseline=changed=''}
   else cachedPDF=null;
   preview=null;queueFigure(true);readScope()
  }
 }
}
async function choose(file){
 if(!file||busy)return;
 try{
  if(/\.tex$/i.test(file.name)){
    texFile=file;changed='';
    try{baseline=await texText()}catch(e){texFile=null;throw e}
  }else if(/\.pdf$/i.test(file.name)){cachedPDF=file}
  else throw Error('仅支持 .tex 或 .pdf');
  preview=null;queueFigure(true);await readScope()
 }catch(e){notice=e.message;scope()}
}

// Keep the position relative to the available space. Save the preferred size in
// CSS pixels so a smaller viewport can temporarily constrain it without loss.
const head=sh.querySelector('header'),bubble=$('bubble');
const margin=8,minPanelWidth=288,minPanelHeight=300;
function trusted(e){return demo||e.isTrusted}
let position=null,drag=null,ignoreTap=false;
function fitQuestion(){
 input.style.height='auto';
 input.style.height=Math.min(106,Math.max(30,input.scrollHeight))+'px'
}
function available(){
 const r=box.getBoundingClientRect();
 return {x:Math.max(0,root.clientWidth-r.width-2*margin),y:Math.max(0,root.clientHeight-r.height-2*margin)}
}
function place(space=available()){
 if(!position){
  box.style.right=Math.min(22,space.x+margin)+'px';
  box.style.bottom=Math.min(24,space.y+margin)+'px';
  return
 }
 box.style.left=(margin+Math.round(position.x*space.x))+'px';
 box.style.top=(margin+Math.round(position.y*space.y))+'px';
 box.style.right=box.style.bottom='auto'
}
function sizePanel(width,height){
 if(Number.isFinite(width)&&width>=minPanelWidth){
  position.width=width;box.style.setProperty('--panel-width',width+'px')
 }
 if(Number.isFinite(height)&&height>=minPanelHeight){
  position.height=height;box.style.setProperty('--panel-height',height+'px')
 }
}
function remember(){
 if(!position)return;
 try{
  if(store)store.set({floatPosition:position}).catch(()=>{});
  else if(demo)localStorage.setItem('paperEdgePosition',JSON.stringify(position))
 }catch{}
}
(async()=>{
 try{
  const last=store?(await store.get('floatPosition')).floatPosition:
      demo?JSON.parse(localStorage.getItem('paperEdgePosition')):null;
  if(!drag&&!position&&last&&[last.x,last.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)){
    position={x:last.x,y:last.y};
    sizePanel(last.width,last.height);place()
  }
 }catch{}
})();
function toggle(){
 finishDrag();hideMath();
 const mini=box.classList.toggle('mini');place();
 if(!mini){
   if(config.hidden&&recordsPane.hidden){input.focus({preventScroll:true});feed.scrollTop=feed.scrollHeight}
   if(!demo&&!busy)connect()
 }
}
$('fold').onclick=e=>{if(trusted(e))toggle()};
bubble.onclick=e=>{
 if(!trusted(e))return;
 if(ignoreTap&&e.detail!==0){e.preventDefault();ignoreTap=false;return}
 toggle()
};
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
 const {rect,edge}=drag;
 if(!drag.moved&&Math.hypot(dx,dy)<(edge?1:4))return;
 drag.moved=true;box.classList.add('moving');
 if(!position)position={x:1,y:1};
 let left=rect.left,top=rect.top;
 if(edge){
  // The opposite edge stays fixed. A one-axis drag preserves the other
  // dimension even when that dimension is constrained by the viewport.
  let width,height;
  if(edge.includes('w')){
   width=Math.min(rect.right-margin,Math.max(minPanelWidth,rect.width-dx));
   left=rect.right-width
  }
  if(edge.includes('e'))width=Math.min(root.clientWidth-margin-left,Math.max(minPanelWidth,rect.width+dx));
  if(edge.includes('n')){
   height=Math.min(rect.bottom-margin,Math.max(minPanelHeight,rect.height-dy));
   top=rect.bottom-height
  }
  if(edge.includes('s'))height=Math.min(root.clientHeight-margin-top,Math.max(minPanelHeight,rect.height+dy));
  sizePanel(width,height)
 }else{left+=dx;top+=dy}
 const space=available(),frac=(v,span)=>Math.min(1,Math.max(0,(v-margin)/span));
 if(space.x)position.x=frac(left,space.x);
 if(space.y)position.y=frac(top,space.y);
 place(space);e.preventDefault();e.stopPropagation()
}
function finishDrag(e){
 if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
 const d=drag;drag=null;box.classList.remove('moving');
 if(d.moved){ignoreTap=d.handle===bubble;remember()}
 if(d.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);
 window.removeEventListener('pointermove',move,true);
 window.removeEventListener('pointerup',finishDrag,true);
 window.removeEventListener('pointercancel',finishDrag,true);
 window.removeEventListener('blur',finishDrag)
}
function bindDrag(handle,edge=''){
 handle.addEventListener('pointerdown',e=>{
  if(!trusted(e)||drag||e.button!==0||e.isPrimary===false||(handle===head&&e.target.closest('button')))return;
  ignoreTap=false;
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,rect:box.getBoundingClientRect(),edge,handle,moved:false};
  if(edge)e.preventDefault();
  try{handle.setPointerCapture(e.pointerId)}catch{}
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',finishDrag,true);
  window.addEventListener('pointercancel',finishDrag,true);
  window.addEventListener('blur',finishDrag);
  e.stopPropagation()
 });
 handle.addEventListener('lostpointercapture',finishDrag);
}
bindDrag(head);bindDrag(bubble);
for(const edge of ['n','s','w','e','nw','sw','ne','se']){
 const handle=el(box,'div','resize '+edge);
 handle.setAttribute('aria-hidden','true');bindDrag(handle,edge)
}
new ResizeObserver(()=>{
 if(!box.classList.contains('mini')&&input.value)fitQuestion()
}).observe(box);
addEventListener('resize',()=>{finishDrag();place()});

// Do not interpret generated HTML or execute TeX. Only a completed block has a copy button.
function snippetName(code,lang,title){
 if(title)return title.slice(0,35);
 if(/^text|^plain/.test(lang))return '正文';
 if(/\\begin\{figure\*?\}|\\includegraphics\b/.test(code))return '插图';
 if(/\\caption\b/.test(code))return '图注';
 if(/\\begin\{(?:align|equation|gather|multline)\*?\}|\\\[/.test(code))return '公式';
 if(/\\(?:ref|eqref|cref|Cref|autoref|pageref|cite\w*)\b/.test(code))return '引用';
 if(/\\begin\{table\*?\}/.test(code))return '表格';
 return '正文'
}
function snippet(row,code,lang,title){
 const card=el(row,'section','snippet'),bar=el(card,'div','row');
 const tag=/^(?:text|plaintext|plain)$/.test(lang)?'纯文本':'LaTeX';
 const name=snippetName(code,lang,title);
 el(bar,'span','',name===tag?tag:tag+' · '+name);
 const cp=el(bar,'button','copy','复制');
 cp.type='button';cp.title='只复制这一段，不修改原稿';
 cp.setAttribute('aria-label','复制'+name);cp.setAttribute('aria-live','polite');
 const pre=el(card,'pre');
 const content=el(pre,'code');
 const env=code.trim().match(/^\\begin\{(equation\*?|align\*?|gather\*?)\}([\s\S]+)\\end\{\1\}$/);
 if(env){
  const inner=env[2].replace(/\\label\{[^{}]+\}/g,'').trim();
  const mode=env[1].startsWith('align')?'aligned':env[1].startsWith('gather')?'gathered':'';
  mathTarget(content,code,mode?'\\begin{'+mode+'}'+inner+'\\end{'+mode+'}':inner)
 }else formatProse(content,code,0,true);
 let reset;
 cp.onclick=async e=>{
  if(!trusted(e))return;
  e.stopPropagation();clearTimeout(reset);
  try{
   await navigator.clipboard.writeText(code);cp.textContent='已复制';
  }catch{
   // Manual fallback stays inside the floating panel, never the page editor.
   let area=card.querySelector('textarea');
   if(!area){
    area=el(card,'textarea');area.readOnly=true;area.value=code;
    area.setAttribute('aria-label','源码');area.rows=Math.min(9,Math.max(3,code.split('\n').length));
    area.onkeydown=e=>e.stopPropagation();pre.hidden=true
   }
   area.focus();area.select();cp.textContent='按 ⌘C'
  }
  reset=setTimeout(()=>cp.textContent='复制',2100)
 }
}
function renderReply(row,raw){
 const lines=raw.replace(/\r\n?/g,'\n').split('\n');
 row.replaceChildren();
 let text=[],block=null;
 const flush=()=>{
   const prose=text.join('\n').trim();if(prose)formatProse(el(row,'div','prose'),prose);
   text=[]
 };
 for(const line of lines){
   if(block){
     const end=line.trim();
     if(end.length>=block.fence.length&&[...end].every(c=>c===block.fence[0])){
       const code=block.lines.join('\n');
       if(code.trim())snippet(row,code,block.lang,block.title);
       block=null
     }else block.lines.push(line);
     continue
   }
   const open=line.match(/^\s*(`{3,}|~{3,})[ \t]*(latex|tex|plaintext|text|plain)?(?:[ \t]+(.+?))?\s*$/i);
   if(!open){text.push(line);continue}
   flush();
   block={fence:open[1],lang:(open[2]||'tex').toLowerCase(),title:(open[3]||'').trim(),lines:[]}
 }
 if(block){
   el(row,'span','warn','这段源码没有完整结束，请确认后再用。');
   el(row,'pre','incomplete',block.lines.join('\n'))
 }
 flush()
}

// The source stays selectable. Render a single formula on demand in this shadow tree.
const tip=el(sh,'div','mathFloat');
tip.hidden=true;tip.id='formula-preview';tip.setAttribute('role','tooltip');
let activeMath=null,leaveMath;
function hideMath(){
 clearTimeout(leaveMath);
 if(activeMath)activeMath.removeAttribute('aria-describedby');
 activeMath=null;tip.hidden=true;tip.replaceChildren()
}
function scheduleHide(){clearTimeout(leaveMath);leaveMath=setTimeout(hideMath,260)}
function showMath(target,source){
 clearTimeout(leaveMath);
 if(activeMath===target)return;
 hideMath();
 activeMath=target;
 target.setAttribute('aria-describedby',tip.id);
 tip.hidden=false;
 try{
  if(!source||source.length>2400||/\\(?:href|url|includegraphics|html\w*|gdef|def|newcommand|renewcommand|global|let|require|input|write|style|class|cssId)\b/.test(source))throw Error();
  if(typeof katex==='undefined')throw Error();
  katex.render(source,tip,{displayMode:true,output:'mathml',trust:false,throwOnError:true,strict:'error',maxExpand:200,maxSize:8,macros:{}});
  if(!tip.querySelector('math')||tip.querySelector('a,img,script,style'))throw Error()
 }catch{
  tip.textContent='无法预览此公式，已保留原文。'
 }
 const b=target.getBoundingClientRect(),t=tip.getBoundingClientRect();
 const frame=box.getBoundingClientRect();
 if(frame.left>t.width+22||innerWidth-frame.right>t.width+22){
  tip.style.left=(frame.left>t.width+22?frame.left-t.width-9:frame.right+9)+'px';
  tip.style.top=Math.max(7,Math.min(innerHeight-t.height-7,b.top+(b.height-t.height)/2))+'px';
  return
 }
 const up=b.top-t.height-8;
 const y=up>7?up:Math.min(innerHeight-t.height-7,b.bottom+8);
 tip.style.top=Math.max(7,y)+'px';
 tip.style.left=Math.max(7,Math.min(innerWidth-t.width-7,b.left+(b.width-t.width)/2))+'px'
}
tip.onpointerenter=()=>clearTimeout(leaveMath);
tip.onpointerleave=scheduleHide;
tip.onpointerdown=e=>e.stopPropagation();
feed.addEventListener('scroll',hideMath,{passive:true});
window.addEventListener('resize',hideMath);
window.addEventListener('blur',hideMath);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeMath){e.stopPropagation();hideMath()}},true);
sh.addEventListener('pointerdown',e=>{if(!e.target.closest('.mathSrc,.mathFloat'))hideMath()},true);
function mathTarget(parent,raw,source){
 const item=el(parent,'span','mathSrc',raw);
 item.tabIndex=0;
 item.onpointerenter=item.onfocus=()=>showMath(item,source);
 item.onpointerleave=item.onblur=scheduleHide;
 item.onclick=e=>{if(trusted(e))showMath(item,source)};
 item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showMath(item,source)}}
}
// No HTML interpretation. Dollar pairs, backslash pairs, inline code and bold only.
function formatProse(parent,raw,depth=0,verbatim=false){
 const escaped=i=>{let n=0;while(i>0&&raw[--i]==='\\')n++;return n%2===1};
 let start=0;
 function flush(to){
  if(to<=start)return;
  const sub=raw.slice(start,to);
  if(verbatim){parent.append(sub);return}
  sub.split(/\n\n+/).forEach((line,n)=>{if(n)el(parent,'span','break');parent.append(line)})
 }
 for(let i=0;i<raw.length;){
  const c=raw[i];
  if(!'$\\*`'.includes(c)||escaped(i)){i++;continue}
  const pair=raw.slice(i,i+2);
  let open,close;
  if(!verbatim&&c==='`'){open=close='`'}
  else if(!verbatim&&pair==='**'&&!depth){open=close=pair}
  else if(pair==='\\('||pair==='\\['){open=pair;close=pair==='\\('? '\\)' : '\\]'}
  else if(c==='$'){open=close=pair==='$$'?'$$':'$'}
  else{i++;continue}
  const from=i+open.length;
  let j=raw.indexOf(close,from);
  while(j>=0&&escaped(j))j=raw.indexOf(close,j+close.length);
  if(j<0||j===from||(open==='$'&&(/\s/.test(raw[from])||/\s/.test(raw[j-1])||raw.slice(from,j).includes('\n')))){
    i+=open.length;continue
  }
  flush(i);
  const body=raw.slice(from,j),end=j+close.length;
  if(open==='`')el(parent,'code','inline',body);
  else if(open==='**')formatProse(el(parent,'strong'),body,1);
  else mathTarget(parent,raw.slice(i,end),body.trim());
  i=start=end
 }
 flush(raw.length)
}

// Sources remain in tab memory. No file handles or excerpts are written to history.
const mat=$('materials'),MiB=1024*1024;
let linked=null,draft=null,extras=[],reading=false;
const asFile=async f=>f.getFile?await f.getFile():f;
const readUtf=async f=>new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
const maxBytes=22*MiB;
function syncControls(){
 const locked=busy||reading;
 for(const b of mat.querySelectorAll('button,select'))b.disabled=locked;
 $('fullButton').disabled=locked;$('attach').disabled=locked;
 $('fullButton').classList.toggle('linked',!!linked);
 $('fullButton').textContent=linked?'全文 ✓':'材料';
 const chips=$('chips');chips.replaceChildren();
 if(linked){
  const b=el(chips,'button','',linked.doc.used.length+' 个文件 · '+linked.doc.length.toLocaleString()+' 字符');
  b.onclick=()=>showMaterials(true)
 }
 for(const a of extras){
  const b=el(chips,'button','',a.name+' ×');b.title='移除 '+a.name;
  b.disabled=locked;b.onclick=()=>{if(!busy&&!reading){extras=extras.filter(v=>v!==a);syncControls();queueFigure(true)}}
 }
}
function showMaterials(show){
 if(busy||reading)return;
 hideMath();mat.hidden=!show;
 feed.inert=show;$('bottom').inert=show;
 for(const id of ['gear','pastBtn'])$(id).disabled=show;
 if(show){
  draft=linked;paintMaterials();$('materialScroll').scrollTop=0;
  if(linked)$('assembly').scrollIntoView({block:'nearest'})
 }
 else{draft=null;syncControls();input.focus({preventScroll:true});scope();readScope()}
}
function paintMaterials(){
 const out=$('assembly');out.replaceChildren();
 if(draft){
  const info=draft.doc,card=el(out,'div','file');
  el(card,'strong','',draft.source.name+' · '+info.length.toLocaleString()+' 字符');
  const roots=el(card,'select');roots.setAttribute('aria-label','主 TeX 文件');
  for(const root of info.roots)roots.add(new Option(root,root));
  roots.value=info.main;
  roots.onchange=()=>loading(async()=>{draft=await assemble(draft.source,roots.value)});
  details(card,'正文预览 · '+info.used.length+' 个文件',info.used.join('\n')+'\n\n'+info.text);
  if(info.warnings.length)el(card,'div','warn','部分内容未展开\n'+info.warnings.join('\n'));
  const bar=el(card,'div','row');
  el(bar,'button','primary',draft===linked?'已关联 · 返回':info.warnings.length?'使用已读部分':'关联全文').onclick=()=>{
    linked=draft;showMaterials(false)
  };
  el(bar,'button','','重新读取').onclick=()=>loading(async()=>{draft=await assemble(draft.source,info.main)});
  el(bar,'button','','移除').onclick=()=>{draft=linked=null;paintMaterials()}
 }
 const fs=$('files');fs.replaceChildren();
 for(const item of extras){
   const card=el(fs,'div','file');
   details(card,item.name+' · '+item.note+(item.text?' · '+item.text.length+' 字符':''),item.text,item.image);
   el(card,'button','','移除').onclick=()=>{extras=extras.filter(v=>v!==item);paintMaterials();queueFigure(true)}
 }
 $('materialError').textContent='';syncControls()
}
async function loading(fn){
 if(busy||reading||demo)return;
 if(mat.hidden)showMaterials(true);
 const previous=draft;
 reading=true;syncControls();$('materialError').textContent='本机读取中…';
 let err='';
 try{await fn()}catch(e){err=e.message||'无法读取文件。'}
 finally{
  reading=false;paintMaterials();
  if(err){$('materialError').textContent=err;$('materialScroll').scrollTop=$('materialScroll').scrollHeight}
  else if(draft!==previous)$('assembly').scrollIntoView({block:'nearest'});
  else if(extras.length)$('files').scrollIntoView({block:'nearest'})
 }
}
async function folderFiles(source){
 const items=[];let bytes=0,seen=0;
 async function one(f,name){
  if(!/\.tex$/i.test(name)||/(?:^|\/)\./.test(name))return;
  bytes+=f.size;
  if(bytes>8*MiB||items.length>=400)throw Error('请选择更小的正文目录。');
  items.push({name,text:await readUtf(f)})
 }
 async function walk(folder,pre,depth){
  if(depth>24)throw Error('目录层级太深。');
  for await(const [n,h] of folder.entries()){
   if(n.startsWith('.')||n==='node_modules')continue;
   if(++seen>8000)throw Error('文件过多，请选择论文子目录。');
   if(h.kind==='directory')await walk(h,pre+n+'/',depth+1);
   else if(/\.tex$/i.test(n))await one(await h.getFile(),pre+n)
  }
 }
 if(source.folder)await walk(source.folder,'',0);
 else for(const f of source.list)await one(f,f.webkitRelativePath.split('/').slice(1).join('/'));
 return items
}
async function assemble(source,main=''){
 let payload={op:'paper',main};
 if(source.editor){
   const a=await askHost({op:'excerpt',whole:true});
   if(!a.source)throw Error('请重新加载扩展并打开主稿的源码编辑器。');
   payload.files=[{name:'current.tex',text:a.source}];
 }else if(source.folder||source.list)payload.files=await folderFiles(source);
 else{
   const f=await asFile(source.file);
   if(f.size>maxBytes)throw Error('文件超过 22 MB，请解压后选文件夹。');
   if(/\.zip$/i.test(f.name))payload.archive=(await fileURL(f)).split(',')[1];
   else if(/\.tex$/i.test(f.name))payload.files=[{name:f.name,text:await readUtf(f)}];
   else throw Error('请选择 .tex 或 .zip');
 }
 const doc=await askHost(payload);
 return {source,doc}
}
async function chooseFiles(accept,multi,dir=false){
 const type=accept.split(',');
 if(dir&&window.showDirectoryPicker){
  try{const folder=await window.showDirectoryPicker({mode:'read'});return {folder,name:folder.name}}
  catch(e){if(e.name==='AbortError')return null}
 }
 if(!dir&&window.showOpenFilePicker){
  try{return await window.showOpenFilePicker({multiple:multi,types:[{description:'PaperEdge',accept:{'application/octet-stream':type}}]})}
  catch(e){if(e.name==='AbortError')return null}
 }
 return new Promise(resolve=>{
  const f=document.createElement('input');f.type='file';f.multiple=multi;f.accept=accept;
  if(dir)f.webkitdirectory=true;
  f.oncancel=()=>resolve(null);
  f.onchange=()=>resolve(dir?{list:[...f.files],name:f.files[0]?.webkitRelativePath?.split('/')[0]||'目录'}:[...f.files]);
  f.click()
 })
}
async function pickProject(dir){
 const files=await chooseFiles('.tex,.zip',false,dir);if(!files)return;
 const source=dir?files:{file:files[0],name:files[0].name};
 await loading(async()=>{draft=await assemble(source)})
}
async function addFile(handle){
 const f=await asFile(handle);
 if(extras.length>=6)throw Error('本次最多选 6 份附件。');
 if(!f.size||f.size>maxBytes)throw Error('文件为空或超过 22 MB。');
 const ext=f.name.toLowerCase().split('.').pop(),name=f.name.slice(0,180);
 let item={name};
 if(ext==='zip'){
  draft=await assemble({name,file:handle});return
 }else if(['jpg','png','jpeg','webp'].includes(ext)){
   if(f.size>5*MiB||extras.filter(a=>a.image).length>=4)throw Error('每张图最多 5 MB，合计最多 4 张。');
   item.image=await fileURL(f);item.note='图片';
 }else if(['pdf','docx'].includes(ext)){
   const a=await askHost({op:'attachment',format:ext,data:(await fileURL(f)).split(',')[1]});
   item.text=a.text;item.note=a.note;if(ext==='pdf')item.pdf=f;
 }else if(['tex','txt','bib','md','csv','log'].includes(ext)){
   if(f.size>400000)throw Error('文本过大，请选择节选。');
   item.text=await readUtf(f);item.note='原始文字';
   if(!item.text.trim()||item.text.includes('\0')||item.text.length>90000)throw Error('请使用非空 UTF-8 文本，每份最多 9 万字符。')
 }else throw Error('不支持此格式。');
 extras.push(item);if(item.pdf)queueFigure(true)
}
function attachmentPdf(){
 const papers=extras.filter(f=>f.pdf);
 if(papers.length>1&&!cachedPDF)throw Error('本轮有多份 PDF，请点“按图号查 PDF”指定一份。');
 return cachedPDF||papers[0]?.pdf
}
async function addFiles(){
 const files=await chooseFiles('.txt,.tex,.md,.bib,.csv,.log,.pdf,.docx,.png,.jpg,.jpeg,.webp,.zip',true);
 if(!files?.length)return;
 await loading(async()=>{
   const errors=[];
   for(const item of files){
    try{await addFile(item)}catch(e){errors.push(item.name+' · '+e.message)}
   }
   if(errors.length)throw Error(errors.join(' / '))
 });
}
function resetMaterials(){
 selected=baseline=changed='';texFile=null;extras=[];linked=draft=null;pendingImage=null;cachedPDF=null;figRequest=null;preview=null;notice='';
 syncControls();scope()
}
async function checkDocument(){
 if(!linked)return null;
 let latest;
 try{latest=await assemble(linked.source,linked.doc.main)}
 catch(e){throw Error('全文读取失败，请重新关联或移除。'+e.message)}
 const prev=linked.doc;
 if(latest.doc.text!==prev.text||JSON.stringify(latest.doc.used)!==JSON.stringify(prev.used)||JSON.stringify(latest.doc.warnings)!==JSON.stringify(prev.warnings)){
  linked=latest;throw Error('正文已更新。请点「全文 ✓」查看新版本，确认后再次发送。')
 }
 return {text:prev.text,partial:!!prev.warnings.length}
}
$('fullButton').onclick=e=>{if(trusted(e))showMaterials(true)};
$('doneMat').onclick=()=>showMaterials(false);
$('filePaper').onclick=e=>{if(trusted(e))pickProject(false)};
$('folderPaper').onclick=e=>{if(trusted(e))pickProject(true)};
$('addMore').onclick=$('attach').onclick=e=>{if(trusted(e))addFiles()};
$('linkPDF').onclick=async e=>{
 if(!trusted(e))return;
 const files=await chooseFiles('.pdf',false);
 if(files?.length){cachedPDF=await asFile(files[0]);showMaterials(false);queueFigure(true)}
};
mat.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')showMaterials(false)};
if(demo){$('attach').hidden=true;$('fullButton').hidden=true}

$('watchTex').hidden=demo;
$('watchTex').onclick=async e=>{
 if(!trusted(e))return;
 const fs=await chooseFiles('.tex',false);
 if(fs?.length){await choose(fs[0]);showMaterials(false)}
};
// Store completed turns per project, separately from the brief model context.
// Never persist pasted images, attachment handles, inferred excerpts or local paths.
const recordsPane=$('journal');
const recordRoot='pe.history.v1.';
const recordPrefix=recordRoot+encodeURIComponent(demo?'demo':location.origin+location.pathname.replace(/\/$/,''))+'.';
const optKey='pe.off.'+recordPrefix;
let saveHistory=true,thread=crypto.randomUUID(),currentTurns=[],newActivity=false,restored=false;
const demoRecords={};
async function recordKeys(){
 if(!store)return Object.keys(demoRecords);
 return store.getKeys?await store.getKeys():Object.keys(await store.get(null))
}
async function fetchTurns(){
 const keys=(await recordKeys()).filter(key=>key.startsWith(recordPrefix));
 const all=store?await store.get(keys):demoRecords;
 return keys.map(k=>all[k]).filter(x=>x&&x.key?.startsWith(recordPrefix)&&Array.isArray(x.steps))
  .sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key))
}
async function forgetTurns(turns){
 const keys=turns.filter(x=>x.key.startsWith(recordPrefix)).map(x=>x.key);
 if(store&&keys.length)await store.remove(keys);
 else keys.forEach(k=>delete demoRecords[k])
}
function setMemory(turns){
 history=turns.slice(-6).map(turn=>{
  const answers={};
  for(const m of turn.steps)if(!m.cross&&!m.failed)answers[m.id]=m.text;
  return {q:turn.q,answers}
 })
}
function openThread(turns=[]){
 if(restored&&newActivity)resetMaterials();
 hideMath();feed.replaceChildren();currentTurns=turns;
 thread=turns[0]?.thread||crypto.randomUUID();
 for(const turn of turns){
  el(feed,'div','user',turn.q);
  let phase=null;
  for(const step of turn.steps){
   if(phase!==step.cross&&turn.group)el(feed,'div','divider',step.cross?'交叉讨论':'独立意见');
   phase=step.cross;
   const {row,badge}=answer(step.id);
   badge.textContent=step.meta;
   if(step.failed){row.classList.add('warn');row.textContent=step.text}
   else renderReply(row,step.text)
  }
  if(turn.skipped)el(feed,'small','warn','独立意见未收齐，已跳过交叉讨论。')
 }
 setMemory(turns);follow()
}
function stamp(t){
 const d=new Date(t),pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
async function initHistory(){
 if(restored)return;
 restored=true;
 try{
  if(store)saveHistory=!(await store.get(optKey))[optKey];
  if(saveHistory&&!demo){
   const turns=await fetchTurns();
   if(turns.length&&!busy&&!newActivity)openThread(turns.filter(t=>t.thread===turns.at(-1).thread))
  }
 }catch{el(feed,'small','warn','历史读取失败，当前对话仍可使用。')}
}
async function saveTurn(turn){
 newActivity=true;
 currentTurns.push(turn);
 currentTurns=currentTurns.slice(-50);
 setMemory(currentTurns);
 if(!saveHistory)return;
 try{
  if(store){
    if((await store.get(optKey))[optKey]){saveHistory=false;return}
    await store.set({[turn.key]:turn})
  }else demoRecords[turn.key]=structuredClone(turn);
  const entries=await fetchTurns();
  if(entries.length>50)await forgetTurns(entries.slice(0,-50))
 }catch{el(feed,'small','warn','本轮仅在当前标签页中可用。请检查浏览器本地存储空间。')}
}
function askDelete(button,action){
 let armed=false,timer;
 const original=button.textContent;
 button.onclick=async e=>{
  if(!trusted(e))return;
  if(!armed){
   armed=true;button.textContent='确认删除';
   timer=setTimeout(()=>{armed=false;button.textContent=original},3500);return
  }
  clearTimeout(timer);button.disabled=true;
  try{await action()}catch{button.textContent='删除失败';button.disabled=false}
 }
}
async function listHistory(){
 const list=$('past');list.replaceChildren();
 $('remember').textContent=saveHistory?'自动保存 · 开':'自动保存 · 关';
 const turns=await fetchTurns();
 const groups=new Map();
 for(const turn of turns){
  if(!groups.has(turn.thread))groups.set(turn.thread,[]);
  groups.get(turn.thread).push(turn)
 }
 const sessions=[...groups.values()].sort((a,b)=>b.at(-1).at-a.at(-1).at);
 if(!sessions.length)el(list,'p','empty','此项目还没有保存的讨论。');
 $('clearAll').hidden=!sessions.length;
 for(const session of sessions){
  const item=el(list,'div','record'+(thread===session[0].thread?' current':''));
  const rejoin=el(item,'button','load');
  el(rejoin,'b','',session[0].q);el(rejoin,'small','',stamp(session.at(-1).at)+' · '+session.length+' 条提问');
  rejoin.onclick=()=>{newActivity=true;openThread(session);journal(false);follow()};
  const remove=el(item,'button','removeTurn','删除');
  askDelete(remove,async()=>{
    await forgetTurns(session);
    if(thread===session[0].thread)openThread();
    await listHistory()
  })
 }
 askDelete($('clearAll'),async()=>{await forgetTurns(await fetchTurns());openThread();await listHistory()})
}
async function journal(show){
 hideMath();
 if(!config.hidden)await showSettings(false);
 recordsPane.hidden=!show;$('pastBtn').classList.toggle('active',show);
 $('pastBtn').setAttribute('aria-expanded',String(show));
 feed.inert=show;$('bottom').inert=show;
 if(show){try{await listHistory()}catch{$('past').textContent='无法读取本地记录。'}}
 else{input.focus({preventScroll:true});follow()}
}
$('pastBtn').onclick=()=>journal(recordsPane.hidden);
$('closePast').onclick=()=>journal(false);
$('fresh').onclick=()=>{newActivity=true;openThread();journal(false)};
$('remember').onclick=async()=>{
 try{
  if(store)await store.set({[optKey]:saveHistory});
  saveHistory=!saveHistory;
  await listHistory()
 }catch{$('past').textContent='无法保存设置。'}
};
recordsPane.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')journal(false)};

if(!demo)chrome.runtime.onMessage.addListener(m=>{
 if(paperProject(location.href)!==project)return;
 if(m.toggle)toggle();
 if(!busy&&mat.hidden&&m.selection&&m.project===project){
   if(box.classList.contains('mini'))toggle();
   selected=m.selection; notice='';readScope();input.focus({preventScroll:true});
 }
});
const team=()=>[...$('people').querySelectorAll('input:checked')].map(c=>c.value);
function refresh(){
 syncControls();
 $('pastBtn').disabled=busy;$('gear').disabled=busy;$('attach').disabled=busy; $('stop').hidden=true;
 const n=team().length;$('route').textContent=busy?'正在准备…':n>1?'独立 → 交叉 · '+(2*n)+' 次':n?'单独询问':'选择参与者';
 $('route').title=n>1?n+' 位分别回答，再互看所有首轮意见，各回应一次。完整讨论共 '+(2*n)+' 次调用。':n?'仅向勾选的 Agent 提问一次。':'';
 $('send').disabled=busy||!n||!input.value.trim();
 fitQuestion();
 updateAgents()
}
function renderTeam(){
 const selected=team(),first=!$('people').children.length;$('people').replaceChildren();
 const basic=el($('people'),'div','primaryAgents'),extra=el($('people'),'div','otherAgents');
 for(const id of Object.keys(labels)){
  if(demo&&extraAgents[id])continue;

  const l=el(extraAgents[id]?extra:basic,'label'),c=el(l,'input');c.type='checkbox';c.value=id;
  c.checked=!!ready[id]&&(first?id==='cx'||(demo&&id==='agy'):selected.includes(id));
  if(!ready[id])l.title=extraAgents[id]?.hint||(id==='agy'?'需要官方 agy CLI':'本机尚未连接');
  if(ready[id])l.title=modelTitle(id);l.append(labels[id]);c.onchange=refresh
 }
 if(first&&!team().length){const c=[...$('people').querySelectorAll('input')].find(c=>ready[c.value]);if(c)c.checked=true}
 refresh()
}
async function connect(){
 await loaded;await initHistory();
 try{ready=await askHost({op:'check'});notice='';if(!Object.values(ready).some(Boolean))notice='未找到可用的本机 Agent'}
 catch(e){ready={};notice=e.message}
 renderTeam();scope();readScope()
}
function details(target,title,text,image){
 const d=el(target,'details');el(d,'summary','',title);
 if(image){const im=el(d,'img');im.src=image;im.alt='本轮图片'}
 if(text)el(d,'p','',text);return d
}
function editingSource(){
 return /latex|插入|排版|改写|修改|图注|图题|插图|引用|排成|代码|源码|宽度|图片格式|缩放|图宽|字号|caption|includegraphics|label|\\ref|resize|insert|reference/i.test(input.value)
}
function figNum(){
 const a=[...input.value.matchAll(/(?:\bfig(?:ure)?\.?|图)\s*([1-9]\d{0,2})(?!\d)/gi)].map(m=>+m[1]);
 return new Set(a).size>1?-1:a[0]||0
}
async function readScope(){
 if(demo||busy||notice||figNum()||pendingImage)return;
 try{preview=await localExcerpt();if(!busy)scope()}catch{preview=null;notice='本地文件已变更，请重新选择。';scope()}
}
input.onfocus=()=>{if(!demo&&!busy)readScope()};
function scope(){
 const s=$('scope');s.replaceChildren();
 if(notice){el(s,'span','warn',notice);return}
 if(pendingImage){details(s,'已粘贴图片 · 点开预览','',pendingImage);const b=el(s,'button','','移除');b.onclick=()=>{pendingImage=null;queueFigure()};return}
 const num=figNum();
 if(num<0){s.textContent='一次讨论一张图，请保留一个图号';return}
 if(!num){
  if(!demo&&preview?.text)details(s,preview.kind+' · '+preview.text.replace(/\s+/g,' ').slice(0,23)+'…',preview.text);
  if(!demo&&!linked&&!extras.length&&!feed.children.length&&!preview?.text&&!selected&&!texFile&&!cachedPDF)s.textContent='选中文字后右键，选择「用纸边讨论所选文字」。';
  if(!demo)attachmentControls(s);
  return
 }
 if(figRequest?.num!==num||!figRequest.done){s.textContent='正在定位 Fig. '+num+'…';return}
 if(figRequest.error){
  if(!demo&&(editingSource()||extras.some(a=>a.image))){
   el(s,'span','warn','未定位图号，仅按手动提供的材料讨论。');
   return
  }
  el(s,'span','warn',figRequest.error+' ');
  if(!demo)attachmentControls(s);
  return
 }
 const a=figRequest.result;
 details(s,'Fig. '+num+' · '+a.source+(a.figureSource&&prefs.expand?' · 含插图源码':'')+' · 预览',
   [a.caption,prefs.expand&&a.figureSource,selected].filter(Boolean).join('\n\n'),a.image);
 if(!demo)attachmentControls(s);
}
function fileURL(blob){
 return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error('读取失败'));r.readAsDataURL(blob)})
}
async function extract(num){
 if(demo){
  if(num!==3)throw Error('演示稿只有 Fig. 3');
  return {caption:'Fig. 3 · 示意曲线，无实验数据',source:'示例稿',image:document.getElementById('chart').src}
 }
 if(!attachmentPdf())throw Error('点「材料 → 按图号查 PDF」，或直接粘贴截图。');
 const blob=await current(attachmentPdf());
 if(blob.size>22*1024*1024)throw Error('PDF 超过 22 MB，可粘贴图片。');
 if(!(await blob.slice(0,5).text()).startsWith('%PDF-'))throw Error('请先编译。');
 const a=await askHost({op:'figure',num,pdf:(await fileURL(blob)).split(',')[1]});
 a.source='PDF 第 '+a.page+' 页';
 if(prefs.expand&&texFile)a.figureSource=matchCaption(await texText(),a.caption);
 return a
}
let timer=0;
function queueFigure(force=false){
 notice='';const num=figNum();
 if(!num||num<0||pendingImage){figRequest=null;clearTimeout(timer);scope();return}
 if(force||num!==figRequest?.num){
  clearTimeout(timer);const req=figRequest={num,done:false};
  timer=setTimeout(()=>locate(req),300)
 }
 scope()
}
function locate(req){
 if(!req.promise)req.promise=extract(req.num).then(a=>req.result=a,e=>{req.error=e.message||'读图失败，请粘贴图片。'}).finally(()=>{req.done=true;if(req===figRequest)scope()});
 return req.promise
}
function answer(id){
 const m=el(feed,'div','msg '+id),bar=el(m,'div','row');
 el(bar,'span','badge',extraAgents[id]?.badge||(id==='cx'?'C':'A'));el(bar,'span','',labels[id]);
 const badge=el(bar,'small','',modelTitle(id));
 return {row:el(m,'div','body','正在等待…'),badge}
}
function follow(){feed.scrollTop=feed.scrollHeight}
function fake(id,q,peers){
 const cross=Object.keys(peers).length>0;
 const block=(title,src)=>'```latex '+title+'\n'+src+'\n```';
 const ref=String.raw`Figure~\ref{fig:profiles} compares the two radial profiles.`;
 if(/fig|图/i.test(q)){
   if(cross)return id==='cx'?'引用应使用图注后的标签。\n'+block('正文引用',ref):'建议图注说明曲线只作示意。\n'+block('图注',String.raw`\caption{Illustrative radial profiles of the reference and reduced models.}`);
   return id==='cx'?'将插图放在首次引用附近。示例文件名需换成你的实际路径。\n'+block('插图',String.raw`\begin{figure}[tbp]
  \centering
  \includegraphics[width=0.92\linewidth]{figures/profiles.pdf}
  \caption{Normalized radial profiles of the two models.}
  \label{fig:profiles}
\end{figure}`)+'\n在正文中引用这张图。\n'+block('正文引用',ref):'建议在正文中先说明比较对象。\n'+block('正文引用',ref)
 }
 if(/悬停|预览|hover/i.test(q))return String.raw`**方差** 的一种写法是 $\sigma^2=\frac{1}{N}\sum_{i=1}^{N}(x_i-\bar{x})^2$。将鼠标移到公式上即可预览。`;
 if(/公式|equation|eqref/i.test(q)){
  if(cross)return '使用同一标签，避免手写公式编号。';
  return id==='cx'?'定义误差，并在正文引用。\n'+block('公式',String.raw`\begin{equation}
  \varepsilon_T = \lvert T_{\mathrm{red}} - T_{\mathrm{ref}} \rvert
  \label{eq:temperature-error}
\end{equation}`)+'\n'+block('公式引用',String.raw`Equation~\eqref{eq:temperature-error} defines the temperature discrepancy.`):'若没有加载 amsmath，可使用普通引用。\n'+block('公式引用',String.raw`The error is defined in Eq.~(\ref{eq:temperature-error}).`)
 }
 if(cross)return id==='cx'?'同意分开写。要保留比较级，需给出两个模型在相同测站相对实验值的误差。':'我会保留“四个测站”。如果下文没有实验对比，就删掉我建议补的那一句。';
 return id==='cx'?'两个模型吻合，推不出哪个更接近实验。\n'+block('正文替换','The reduced model closely follows the reference model at the four stations examined.'):'“more accurately” 是和谁比？建议另写一句。\n'+block('正文补充','We assess agreement with the measurements separately.')
}
async function stage(ids,ctx,turn,prev={}){
 const cross=Object.keys(prev).length>0;
 $('route').textContent=cross?'交叉讨论中…':ids.length>1?'独立思考中…':'回答中…';
 if(ids.length>1)el(feed,'div','divider',cross?'交叉讨论':'独立意见');
 $('stop').hidden=demo||!chrome.runtime.connect;
 const out={};
 await Promise.all(ids.map(async id=>{
  const peers=Object.fromEntries(Object.entries(prev).filter(([k])=>k!==id));
  const ownHistory=history.filter(h=>h.answers[id]).slice(-2).map(h=>({question:h.q,answer:h.answers[id].slice(0,1600)}));
  const step={id,cross,text:'',meta:'',failed:false};turn.steps.push(step);
  const {row,badge}=answer(id),start=Date.now(),title=modelTitle(id);follow();
  let partial='';
  function setTime(){badge.textContent=title+' · '+Math.floor((Date.now()-start)/1000)+' 秒'}
  setTime();const ticker=setInterval(setTime,1000);
  function paint(s){
    const scroll=feed.scrollHeight-feed.scrollTop-feed.clientHeight<60;
    partial+=s;row.textContent=partial;if(scroll)follow()
  }
  try{
   ensureProject();const request={op:'review',project,id,...ctx,options:settingFor(id),history:ownHistory,own:prev[id]||'',peers};
   const result=demo?(await new Promise(r=>setTimeout(()=>r({text:fake(id,ctx.q,peers)}),300))):await runReview(request,paint);
   if(!result.text)throw Error('未收到答复');
   out[id]=step.text=result.text;renderReply(row,result.text)
   }catch(e){
   step.failed=true;row.classList.add('warn');step.text=row.textContent=(partial?partial+'\n（未完成）':'')+e.message
  }finally{clearInterval(ticker);setTime();step.meta=badge.textContent}
  if(feed.scrollHeight-feed.scrollTop-feed.clientHeight<row.offsetHeight+65)follow()
 }));return out
}
async function send(e){
 if(!trusted(e)||$('send').disabled||!config.hidden||!recordsPane.hidden||!mat.hidden)return;
 busy=true;input.readOnly=true;refresh();
 try{
  const q=input.value.trim(),ids=team(),num=pendingImage?0:figNum();
  notice='';
  if(num<0){scope();return}
  const manuscript=await checkDocument();
  const snap=demo?window.readExample():await localExcerpt();
  if(!demo&&!num&&!pendingImage&&snap.text&&preview?.text!==snap.text){
   preview=snap;
   notice='';
   input.focus({preventScroll:true});scope();
   el($('scope'),'span','warn',' 文字已更新，请确认后再次发送。');
   return
  }
  let img=pendingImage,caption='',source='',figureSource='',missing=false;
  if(num){
   if(!figRequest||figRequest.num!==num||figRequest.error)queueFigure(true);
   const req=figRequest;clearTimeout(timer);await locate(req);if(req.error){
    if(demo||(!editingSource()&&!extras.some(a=>a.image))){scope();return}
    missing=true;
   }else{
    img=req.result.image;caption=req.result.caption;source=req.result.source;
    if(!demo&&prefs.expand)figureSource=req.result.figureSource||'';
   }
  }
  const selection=img?(demo?'':selected):(snap.focus||'');
  const context=img?(figureSource||selection):snap.text||'';

  const title=img?(num?'Fig. '+num+' · '+source+(figureSource?' · 含插图源码':''):'粘贴图片'):(context?snap.kind+' · '+context.length+' 字符':'仅问题和对话');
  ensureProject();const pictures=extras.filter(f=>f.image).map(f=>f.image);
  if(pictures.length+(img?1:0)>4)throw Error('图片过多，一次最多 4 张（含截图）。');
  if(img||pictures.length)validateImageTeam(ids);
  let photo=img?1:0;
  const attachments=extras.map(a=>({name:a.name,note:a.image?'图 '+(++photo):a.note,text:a.text||''}));
  const ctx={q,context,caption,image:img||'',selection,manuscript,attachments,pictures};
  if((manuscript?.text.length||0)+attachments.reduce((sum,f)=>sum+f.text.length,0)>210000)throw Error('正文和附件合计超过 21 万字符，请减少附件。');
  if(manuscript||extras.length){
    const list=[...(manuscript?['主稿 · '+manuscript.text.length+' 字符'+(manuscript.partial?'（部分展开）':'')]:[]),...extras.map(a=>a.name)];
    details(feed,'本轮材料 · '+list.length+' 项',list.join('\n'));
    extras=[]
  }
  preview=null;
  showExtras=false;
  el(feed,'div','user',q);if(context||caption||img||missing)details(feed,(missing?'未读到图片 · ':'')+title,
   [selection&&figureSource&&!figureSource.includes(selection)?selection:'',context,caption].filter(Boolean).join('\n'),img);
  selected='';changed='';pendingImage=null;figRequest=null;notice='';input.value='';scope();refresh();follow();
  const turn={key:recordPrefix+crypto.randomUUID(),thread,at:Date.now(),q,group:ids.length>1,steps:[]};
  const first=await stage(ids,ctx,turn);

  if(ids.length>1){
   if(ids.every(k=>first[k]))await stage(ids,ctx,turn,first);
   else {turn.skipped=true;el(feed,'small','warn','独立意见未收齐，已跳过交叉讨论。')}
  }
  await saveTurn(turn)
 }catch(err){notice=err.message;scope()}
 finally{busy=false;input.readOnly=false;refresh();if(!box.classList.contains('mini')&&sh.activeElement)input.focus({preventScroll:true})}
}
$('send').onclick=send;
input.oninput=e=>{if(trusted(e)){refresh();queueFigure()}};
input.onpaste=async e=>{
 if(!trusted(e)||busy)return;
 e.stopPropagation();
 const f=[...e.clipboardData.files].find(f=>/^image\/(png|jpeg|webp)$/.test(f.type));
 if(f){e.preventDefault();if(f.size>5*1024*1024){notice='图片请控制在 5 MB 以内';scope();return}
  pendingImage=await fileURL(f);queueFigure()}
};
input.onkeydown=e=>{
 e.stopPropagation();if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(e)}
 if(e.key==='Escape')toggle()
};
if(demo){
 root.id='paper-demo';$('mark').hidden=false;ready={cx:true,agy:true};renderTeam();toggle();
 input.value='这里用 therefore 合适吗？怎么改？';refresh();send({}).then(()=>feed.scrollTop=0)
}else refresh()
})();
