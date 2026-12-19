(() => {
'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const en={about:'About',research:'Research',thinking:'Thinking',contact:'Contact',name:'Yurui Chen',roman:'陈煜睿',school:'Zhejiang Wanli University',major:'Logistics Management',intro:'I use code and AI to turn CAD files into interactive 3D demos. I also build Windows tools for everyday tasks.',explore:'View projects',watch:'Play reel',rotate:'Drag to rotate',work:'Selected work',iva:'Industrial 3D visualization workbench',wisland:'Windows productivity panel',interact:'Interactive 3D',researchHeading:'Research',thinkingHeading:'Thinking',contactHeading:'Contact',invitation:'I welcome conversations about digital manufacturing, product design and internships.',credits:'Credits',top:'Back to top',model:'3D model',film:'Video',explode:'Explode',hint:'Drag to rotate. Use the slider to separate parts for inspection, not as a disassembly guide.'};
const zh={};all('[data-t]').forEach(x=>zh[x.dataset.t]=x.innerHTML);
let english=false,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,art,pump,loading;
const l=(cn,us)=>english?us:cn;
const articles=[
[['工业 AI','能让 AI 给齿轮泵里的零件命名吗？','在 IVA 的齿轮泵样件里，我能数到 16 个几何实例。可如果采购同事问我需要买几种零件，光看这个数字就答不上来。同一种紧固件可能出现多次，几何相似的零件也可能有不同的材料要求。','我会把原始文件里的名称、模型中的位置和 AI 猜测的名称分开保存。没有出处的名字，界面先显示“实体 01”。有了工程人员确认的物料表，才有依据判断建议名称是否正确。','下一步想做一次盲测。把有标准答案的样件隐去名称，记录 AI 正确命名、误命名和主动留空的比例，再比较人工复核花了多久。'],
['Industrial AI','Can AI name the parts inside a gear pump?','The IVA gear pump contains 16 geometric instances. That count alone cannot tell a buyer how many different parts to order. Fasteners repeat, and identical shapes can call for different materials.','I would keep the source name, location in the model and AI suggestion in separate fields. An unsupported name stays “Body 01” until an engineer can check it against a parts list.','My proposed test is to hide known labels, then measure correct answers, mistakes, abstentions and the time required for human review.']],
[['数字化','怎样判断三维演示有没有帮到业务员？','如果客户问两枚齿轮藏在哪里，业务员可以翻图纸、播放视频，也可以直接拉开展示模型。这三种方式都能给出答案，区别在于对方能不能自己找到它。','我想用同一个样件安排三项任务。找到齿轮，指出它们与轴的位置关系，再恢复整体。让参与者轮换使用图纸、短片和交互模型，分别记录完成时间、错误次数和求助次数。','如果视频已经足够快，交付视频就好。只有需要反复切换角度、定位零件的任务，才值得额外维护交互版本。这是我希望通过测试验证的判断。'],
['Digitalization','Does a 3D demo help a sales engineer?','A drawing, a video and an interactive model can all show where two gears sit. I want to know whether a customer can find them without help.','I would ask participants to locate the gears, show where the shafts fit and return to the overall view. Each participant would try the three formats in a different order. I would track time, mistakes and requests for help.','My hypothesis is that video works well for quick explanations, while repeated inspection from different angles may justify the extra cost of an interactive model.']],
[['工程思维','我为什么要保留一个“复原”按钮？','一台泵拆开以后很好看，但演示时更常见的问题是，转了几次、拉开几层，下一位观众已经看不出原来是什么。','所以我把“能回去”也写进验收步骤。转动模型，展开到一半，再点复原。位置、方向和滑块要同时回到起点。你可以在这个网站的 IVA 模型上试一次。'],
['Engineering','Why I keep a reset button','An exploded pump looks good. After a few rotations and adjustments, though, the next person may struggle to recognize the original assembly.','I made recovery part of the test. Rotate the model, separate the parts halfway and press reset. The orientation, parts and slider should return together. You can try it in the IVA viewer here.']],
[['效率思维','什么时候值得在桌面上多放一个数字？','我常想知道 Codex 的任务跑完没有，但如果为了确认这件事反复切窗口，手上的工作就被打断了。Wisland 里的一枚角标，能让我扫一眼就决定要不要回去。','至于用量趋势和缓存比例，我只在排查问题时需要它们。做桌面工具时，我会先问自己，看见这条信息后，我会立刻改变哪个动作？答不上来，就把它放到下一层。'],
['Productivity','Which numbers deserve desktop space?','Switching windows just to check a Codex task interrupts what I am doing. A small status badge in Wisland lets me decide at a glance whether to switch back.','Usage trends and cache ratios matter when I investigate a problem. My test for a persistent indicator is simple. What would I do differently the moment I saw it? If I have no answer, it can live one level deeper.']],
[['商业思考','第一次和工厂聊 IVA，我会带什么？','我会带一台能离线演示的电脑和一个齿轮泵样件。先请对方讲讲最近一次给客户解释产品时，卡在哪个细节，再用样件试着重现那段对话。','我更想知道对方下次愿不愿意拿一个获准使用的非保密样件来试，谁来判断结果，怎样才算讲清楚了。只有这些问题有了具体答案，我才能估算交付范围和报价。'],
['Business','What would I bring to a first factory meeting?','I would bring a laptop with an offline demo and a gear pump sample. I would ask where the last customer explanation got difficult, then try to recreate that moment with the sample.','Would the team try an authorized, non-confidential part next time? Who would review the result, and what would count as a clear explanation? Those answers would help me scope and price the work.']]
];
function notes(){
 const state=all('details').map(d=>d.open);
 all('.notes').forEach((box,index)=>{
  box.innerHTML=articles.map((pair,i)=>{
   if((i<2)!==(index===0))return '';
   const [tag,head,...paras]=pair[+english];
   return '<details '+(state[i]?'open':'')+'><summary><small>'+tag+'</small>'+head+'<svg><use href="#plus"/></svg></summary>'+paras.map(x=>'<p>'+x+'</p>').join('')+'</details>'
  }).join('')
 })
}
const modal=$('#modal'),vid=$('video'),viewer=$('.viewer'),range=$('#range');
const credit=()=>l('齿轮泵原始模型','Original gear pump')+' <a target="_blank" rel="noopener" href="https://www.schutawill.com/cad/step/SW-GP12_assembly.step">SW-GP12 · Schutawill</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · '+l('经 IVA 转换、着色并制作展开演示。','Converted, shaded and animated with IVA.');
function motion(){
 $('#motion').setAttribute('aria-label',playing?l('暂停旋转','Pause rotation'):l('继续旋转','Resume rotation'));
 $('#motion use').setAttribute('href',playing?'#pause':'#play');
 art?.play(playing&&!modal.open)
}
function localize(){
 document.documentElement.lang=english?'en':'zh-CN';
 document.title=l('陈煜睿 · 个人作品集 | Yurui Chen','Yurui Chen · Portfolio | 陈煜睿');
 all('[data-t]').forEach(x=>x.innerHTML=(english?en:zh)[x.dataset.t]);
 const labels={language:l('Switch to English','切换为中文'),toggle:l('菜单','Menu'),close:l('关闭','Close'),reset:l('复原','Reset'),copyMail:l('复制邮箱','Copy email'),knot:l('三叶结，可拖动或按方向键旋转','Trefoil. Drag or use arrow keys to rotate'),gear:l('齿轮泵，可拖动或按方向键旋转','Gear pump. Drag or use arrow keys to rotate')};
 Object.entries(labels).forEach(([key,val])=>$('#'+key).setAttribute('aria-label',val));
 notes();motion();$('#notice').textContent=''
}
try{english=localStorage.getItem('cyr-language')==='en'}catch{}
localize();
$('#language').onclick=()=>{english=!english;try{localStorage.setItem('cyr-language',english?'en':'zh')}catch{}localize()};
const nav=$('nav');
function menu(show){
 nav.classList.toggle('open',show);$('#toggle').setAttribute('aria-expanded',String(show));$('#toggle use').setAttribute('href',show?'#xMark':'#burger')
}
$('#toggle').onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function highlight(){
 const sections=['about','work','research','thinking','contact'];
 let id=sections.filter(s=>$('#'+s).getBoundingClientRect().top<=window.innerHeight*.32).pop()||'about';
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)id='contact';
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id||id==='work'&&a.hasAttribute('data-open')))
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
try{
 art=portfolio3D.sculpture($('#knot'));$('.control').hidden=false;motion()
}catch{$('#knot').hidden=true}
$('#motion').onclick=()=>{playing=!playing;motion()};
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{playing=!e.matches;motion()});
function update(val){
 range.value=val;$('output').textContent=val+'%';pump?.expand(val/100)
}
range.oninput=()=>update(+range.value);
$('#reset').onclick=()=>{pump?.reset();update(0)};
function loadPump(){
 if(window.pumpMesh)return Promise.resolve();if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='assets/pump.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
 });return loading
}
async function showPump(){
 vid.pause();vid.hidden=true;viewer.hidden=false;
 $('#mode3d').classList.add('selected');$('#modeVid').classList.remove('selected');
 try{
  await loadPump();
  if(!modal.open||viewer.hidden)return;
  if(!pump)pump=portfolio3D.pump($('#gear'));
  pump.reset();update(56);pump.resize()
 }catch{
  $('#gear').hidden=true;$('.slide').hidden=true;
  $('.hint').textContent=l('当前设备显示静态预览，可切换至项目视频查看展开过程。','Static preview on this device. Switch to video to see the exploded view.')
 }
}
// The static host may respond 200 to byte range requests. Local blob URLs
// keep native seeking and chapter buttons working on these short clips.
const clips=new Map();
const progress=document.createElement('div');
progress.setAttribute('role','status');progress.className='hint';progress.hidden=true;
vid.before(progress);
let videoSession=0,chapter=0;
function cancelFilm(){
 videoSession++;vid.pause();vid.onloadedmetadata=null;progress.hidden=true;
}
async function film(file){
 cancelFilm();const id=videoSession;chapter=0;vid.muted=true;
 vid.removeAttribute('src');vid.load();
 viewer.hidden=true;vid.hidden=false;
 $('#modeVid').classList.add('selected');$('#mode3d').classList.remove('selected');
 const source='assets/'+file+'.mp4';
 progress.textContent=l('正在载入短片…','Loading video…');progress.hidden=false;
 if(!clips.has(file))clips.set(file,fetch(source).then(response=>{
  if(!response.ok)throw new Error('video');return response.blob()
 }).then(blob=>URL.createObjectURL(blob)).catch(()=>{clips.delete(file);return source}));
 const url=await clips.get(file);
 if(id!==videoSession||!modal.open||vid.hidden)return;
 progress.hidden=true;
 vid.onloadedmetadata=()=>{if(id===videoSession&&chapter)vid.currentTime=chapter};
 vid.src=url;vid.play().catch(()=>{});
}
$('#modeVid').onclick=()=>film('iva');$('#mode3d').onclick=()=>{cancelFilm();showPump()};
function describe(key){
 const title={iva:l('IVA · 工业三维可视化工作台','IVA · Industrial 3D workbench'),wisland:l('Wisland · Windows 桌面效率工具','Wisland · Windows productivity panel'),reel:l('作品短片','Project reel'),credits:l('素材与署名','Credits')};
 $('#title').textContent=title[key];vid.setAttribute('aria-label',title[key]);
 const text={
 iva:l([
 ['两枚齿轮藏在哪里？','拿到一份 STEP 装配文件后，我想让没有 CAD 软件的人也能看清泵体里面的结构。试试把滑块拉到最左边，再慢慢展开，观察粉色齿轮和两根轴的相对位置。'],
 ['我做了什么','我用 AI 辅助开发了从 STEP 导入、三维预览到演示成片的工作流程，并用同一份样件核对模型与画面。这里保留了 IVA 转换出的 16 个几何实例，重新制作了网页交互和配色。'],
 ['演示范围','视频前 6 秒节选自 IVA 输出的多角度影片，后半段展示网页模型的几何展开。位移只为看清结构，不能作为实际拆装步骤。']
 ],[
 ['Where are the two gears?','I wanted someone without CAD software to see inside a pump from a STEP assembly. Slide all the way left, then separate the parts slowly and follow the pink gears and shafts.'],
 ['My contribution','With AI assistance, I built a workflow for STEP import, 3D inspection and video output. I checked the model and film against the same sample. This web viewer uses the 16 geometric instances converted by IVA, with new controls and shading.'],
 ['What the clip shows','The first six seconds come from an IVA multi-angle render. The rest shows the web model separating for inspection. The offsets do not describe a physical disassembly procedure.']
 ]),
 wisland:l([
 ['少切一次窗口','我在现有 Wisland 项目上做了个人定制。查看 Codex 用量、调整屏幕亮度和控制音乐，都可以在同一个 Windows 面板里完成。'],
 ['让任务状态看得见','我把本机 Codex 的任务事件接到海滩上的像素伙伴。任务结束时，伙伴会做出反馈。拖动伙伴可以叠到三层，重新打开面板也能保留队形。'],
 ['画面说明','视频先展示悬停面板，再展示伙伴互动。封面是按功能重绘的示意图，数值为示例。细分任务状态依赖本机日志推断，可能有延迟或误判。']
 ],[
 ['Fewer window switches','I customized an existing Wisland installation to bring Codex usage, screen brightness and media controls together in one Windows panel.'],
 ['Making task status visible','I connected local Codex task events to pixel companions on the beach. They react when work finishes. You can drag them into stacks of three, and the formation survives a restart.'],
 ['About the footage','The video shows the hover panel followed by the companion interaction. The cover is a UI reconstruction with sample values. Detailed task states are inferred from local logs and can be delayed or incorrect.']
 ])};
 let content='';
 if(text[key])content=text[key].map(([h,p])=>'<h4>'+h+'</h4><p>'+p+'</p>').join('');
 if(key==='reel')content='<button class="chapter" data-time="0">00:00　IVA</button><button class="chapter" data-time="16">00:16　Wisland</button><p style="margin-top:12px">'+l('从齿轮泵外观到内部结构，再到 Windows 悬停面板与像素伙伴互动。','From a gear pump and its internal geometry to a Windows hover panel and interactive pixel companions.')+'</p>';
 if(key==='credits')content='<p>'+l('首页三叶结由参数曲线实时生成。三维渲染使用','The homepage trefoil is generated from a parametric curve. 3D rendering uses')+' <a href="assets/three-license.txt" target="_blank" rel="noopener">Three.js · MIT</a>'+l('。','.')+'</p><p>'+l('Wisland 展示个人定制功能，包含面板示意图及本机演示片段。','Wisland shows personal customizations, a reconstructed panel and local demo footage.')+'</p>';
 if(key!=='wisland')content+='<small>'+credit()+'</small>';
 $('#explain').innerHTML=content;
 all('[data-time]').forEach(btn=>btn.onclick=()=>{chapter=+btn.dataset.time;if(vid.readyState){vid.currentTime=chapter;vid.play().catch(()=>{})}})
}
function open(key){
 menu(false);describe(key);$('#modes').hidden=key!=='iva';viewer.hidden=true;vid.hidden=true;
 modal.showModal();modal.scrollTop=0;motion();
 if(key==='iva')showPump();
 if(key==='reel'||key==='wisland')film(key==='reel'?'reel':'wis')
}
all('[data-open]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();open(a.dataset.open)}));
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()});
modal.addEventListener('close',()=>{cancelFilm();vid.removeAttribute('src');vid.load();motion()});
if(['#iva','#wisland'].includes(location.hash))open(location.hash.slice(1));
let timer;
$('#copyMail').onclick=async()=>{
 const address=$('.mail a').textContent;let ok=false;
 try{await navigator.clipboard.writeText(address);ok=true}catch{
  const node=document.createElement('textarea');node.value=address;node.style.cssText='position:fixed;opacity:0';document.body.append(node);node.select();
  try{ok=document.execCommand('copy')}catch{}node.remove()
 }
 $('#notice').textContent=ok?l('邮箱已复制','Email copied'):l('请选中邮箱手动复制','Select the address to copy it');
 clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2600)
}
})();



