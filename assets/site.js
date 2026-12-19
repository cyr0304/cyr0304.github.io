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

function fetchScript(name,attempt=0){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='assets/'+name+'.js'+(attempt?'?retry=1':'');
  script.onload=resolve;
  script.onerror=()=>attempt?reject(new Error(name)):resolve(fetchScript(name,1));
  document.head.append(script)
 })
}
// Minimal orthographic WebGL renderer for the two existing materials.
function makeStage(el,span,fragment,isArt=false){
 const gl=el.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false});
 if(!gl)throw new Error('WebGL2 unavailable');
 const program=gl.createProgram();
 function shader(type,src){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 detail;
 uniform mat3 rot; uniform vec2 lens; uniform float scale,offset;
 out vec3 N,P;out vec2 U;out float ao;
 void main(){
  N=rot*normal;P=position;U=vec2(detail.x,0.);ao=detail.y;
  vec3 p=rot*(position+vec3(0.,offset,0.))*scale;
  gl_Position=vec4(p.xy*lens,-p.z*.06,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,'out vec4 pixel;\n'+fragment.replaceAll('varying ','in ').replaceAll('gl_FragColor','pixel'));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 const u=Object.fromEntries(['rot','lens','kind','scale','offset'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const parts=[];
 function mesh(p,n,idx,detail){
  const buffers=[];const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  function upload(data,type){const buf=gl.createBuffer();buffers.push(buf);gl.bindBuffer(type,buf);gl.bufferData(type,data,gl.STATIC_DRAW)}
  [p,n,detail].forEach((x,i)=>{if(!x)return;upload(x,gl.ARRAY_BUFFER);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,0,0)});
  upload(idx,gl.ELEMENT_ARRAY_BUFFER);parts.push({vao,buffers,count:idx.length})
 }
 const {sin,cos}=Math;
 const X=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)];
 const Y=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)];
 const Z=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1];
 const mul=(a,b)=>a.map((_,i)=>{const r=i%3,c=i-r;return a[r]*b[c]+a[r+3]*b[c+1]+a[r+6]*b[c+2]});
 const base=isArt?[X(-.28),Y(.28),Z(-.72)]:[X(.44),Y(-.62),Z(.08)];
 const offsets=[-28,52,-60,10,10,37,10,37,8,8,-37,-37,-64,-64,-64,-64];
 let pitch=0,yaw=0,k=.56,start,frame=0,on=false,shown=false,prev=0,ts=0,w=0,h=0;
 function draw(){
  if(!w||!h)return;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const rot=[Y(yaw),X(pitch),X(.12*sin(ts*.44)),Y(.34*sin(ts*.27)),...base].reduce(mul);
  gl.uniformMatrix3fv(u.rot,false,rot);gl.uniform1f(u.scale,isArt?1:46/(1+.73*k));
  parts.forEach(({vao,count},i)=>{
   gl.bindVertexArray(vao);gl.uniform1f(u.kind,i);
   gl.uniform1f(u.offset,isArt?0:-.041+(.001*offsets[i]+.002)*k);
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  })
 }
 function resize(){
  w=el.clientWidth;h=el.clientHeight;
  if(!w||!h)return;
  const d=Math.min(2,(isArt?1140:1500)/Math.max(w,h),Math.max(1.35,devicePixelRatio));
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
  gl.viewport(0,0,el.width,el.height);
  const z=2*Math.min(w,h)/span;
  gl.uniform2f(u.lens,z/w,z/h);draw()
 }
 el.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,pitch,yaw];el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(!start)return;pitch=start[2]+(e.clientY-start[1])*.009;yaw=start[3]+(e.clientX-start[0])*.009;draw()});
 el.onlostpointercapture=()=>start=null;
 el.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
  e.preventDefault();if(e.key==='Home')pitch=yaw=0;
  yaw+=(e.key==='ArrowRight')*.12-(e.key==='ArrowLeft')*.12;
  pitch+=(e.key==='ArrowDown')*.12-(e.key==='ArrowUp')*.12;draw()
 });
 function tick(t){
  if(!on||!shown||document.hidden){frame=prev=0;return}
  frame=requestAnimationFrame(tick);if(t-prev<32)return;
  if(!start){ts+=Math.min(70,t-prev)*.001;draw()}prev=t
 }
 function run(){if(!frame&&on&&shown&&!document.hidden)frame=requestAnimationFrame(tick)}
 new ResizeObserver(resize).observe(el);
 if(isArt){
  new IntersectionObserver(([e])=>{shown=e.isIntersecting;run()}).observe(el);
  document.addEventListener('visibilitychange',run)
 }
 el.addEventListener('webglcontextlost',()=>{on=false;el.classList.remove('ready');el.hidden=true;if(isArt)$('.control').hidden=true;else $('.slide').hidden=true});
 return {mesh,resize,upgrade(bodies){
  for(const item of parts){ gl.deleteVertexArray(item.vao);item.buffers.forEach(b=>gl.deleteBuffer(b)) }
  parts.length=0;bodies.forEach(body=>mesh(...body));draw()
 },reset(){pitch=yaw=0;draw()},play(val){on=val;run()},expand(val){k=val;draw()}}
}
// Arc-length spacing keeps the sculpture's metallic ribs uniform.
function sculpture(el){
 const s=makeStage(el,8.15,`
 varying vec3 N;varying vec2 U;varying float ao;
 float strip(float x,float width){return exp(-x*x/(width*width));}
 void main(){
 vec3 n=normalize(N);
 vec3 r=reflect(vec3(0,0,-1),n);
 float f=pow(1.-max(0.,n.z),2.4);
 vec3 white=vec3(.95,.965,1.);
 vec3 pink=vec3(1.,.29,.56);
 float u=U.x*224.;
 float wave=fract(u);
 float aa=clamp(fwidth(u)*.63,.004,.5);
 float fine=1.-smoothstep(.18,.48,aa);
 float rib=smoothstep(.07-aa,.13+aa,wave)-smoothstep(.86-aa,.92+aa,wave);
 float edge=strip(wave-.19,.058+aa*.48);
 float spec=r.y+.48*r.x+.25*r.z;
 float side=r.x-.38*r.y-.17*r.z;
 float light=.86*strip(spec-.72,.25)+.66*strip(spec-.88,.072)+.35*strip(side+.84,.23)+.38*strip(spec+.84,.07);
 float rose=strip(side-.79,.16)*1.16+strip(spec+.58,.18)*.73+.68*strip(side+.53,.07);
 vec3 base=vec3(.034,.028,.045)+white*(.07*n.y+.07+light*.7)+pink*rose*.78;
 vec3 c=base*mix(.65,.23+.68*rib-.19*wave,fine);
 c+=edge*fine*(.23+.78*light+.7*rose)*mix(white,pink,smoothstep(-.45,.35,n.x-n.y));
 c+=vec3(.98,.64,.78)*f*.8;
 c*=mix(.16,1.,ao);
 c+=vec3(.015,.01,.025);
 gl_FragColor=vec4(c,1.);
 }`,true);
 const {sin,cos,hypot,PI}=Math;
 const point=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.12*sin(3*t)];
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const unit=v=>{const l=hypot(...v);return v.map(x=>x/l)};
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const len=[0],steps=1600,step=PI*2/steps;
 for(let i=1;i<=steps;i++)len.push(len[i-1]+hypot(...sub(point(i*step),point((i-1)*step))));
 const L=512,R=64,points=[];let id=1;
 for(let i=0;i<=L;i++){
  const d=len[steps]*i/L;while(id<steps&&len[id]<d)id++;
  points.push(point(step*(id-1+(d-len[id-1])/(len[id]-len[id-1]))))
 }
 const count=(L+1)*(R+1);
 const p=new Float32Array(count*3),n=new Float32Array(count*3),detail=new Float32Array(count*2),idx=new Uint16Array(L*R*6);
 let at=0;
 for(let i=0;i<=L;i++){
  const axis=unit(sub(points[(i+1)%L],points[(i+L-1)%L]));
  const A=unit(cross(axis,[0,0,1])),B=cross(axis,A);
  for(let j=0;j<=R;j++){
   const a=j*2*PI/R,ix=i*(R+1)+j,off=3*ix;
   for(let r=0;r<3;r++){
    n[off+r]=-cos(a)*A[r]+sin(a)*B[r];p[off+r]=points[i][r]+.77*n[off+r]
   }
   let sum=0;
   for(let h=0;h<L;h+=8){
    const center=points[h],x=p[off]-center[0],y=p[off+1]-center[1],z=p[off+2]-center[2],q=x*x+y*y+z*z;
    sum+=1/(q*q)
   }
   detail[ix*2]=i/L;detail[ix*2+1]=Math.min(1,Math.max(.12,1.12-(sum-7.1)*.27));
   if(i<L&&j<R){const b=ix+R+1;idx.set([ix,b,ix+1,b,b+1,ix+1],at);at+=6}
  }
 }
 s.mesh(p,n,idx,detail);s.resize();el.classList.add('ready');return s
}
function buildPump(el,parts){
 const s=makeStage(el,8,`
  varying vec3 N,P;uniform float kind;
  void main(){
   vec3 n=normalize(N);vec3 r=reflect(vec3(0.,0.,-1.),n);
   vec3 tone=vec3(.74,.8,.92);
   if(kind==3.||kind==4.)tone=vec3(1.,.65,.7);
   if(kind>=8.||kind==2.)tone*=.56;
   float diffuse=.38+.32*n.y-.22*n.x;
   float k=r.y+.48*r.x;
   vec3 c=tone*(diffuse+.44*exp(-pow(abs(k-.45)*5.,2.))+.37*exp(-pow(abs(k+.8)*7.,2.)));
   c+=vec3(.65,.72,.9)*pow(1.-abs(n.z),3.)+vec3(.63,.34,.4)*pow(max(0.,r.x),8.);
   c+=.02*fract(sin(dot(gl_FragCoord.xy,vec2(41.6,76.1)))*4242.);
   gl_FragColor=vec4(c,1.);
  }`);
 parts.forEach(data=>s.mesh(...data));s.resize();el.classList.add('ready');return s
}
function shaded(points,index){
 const normal=new Float32Array(index.length*3),adj=Array.from({length:points.length/3},()=>[]);
 const flat=new Float32Array(index.length*3),out=new Float32Array(index.length*3);
 for(let j=0;j<index.length;j++){const v=index[j];adj[v].push(j);flat.set(points.subarray(v*3,v*3+3),j*3)}
 for(let j=0;j<flat.length;j+=9){
  const ax=flat[j+3]-flat[j],ay=flat[j+4]-flat[j+1],az=flat[j+5]-flat[j+2],
   bx=flat[j+6]-flat[j],by=flat[j+7]-flat[j+1],bz=flat[j+8]-flat[j+2];
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,m=Math.hypot(x,y,z)||1;
  for(let o=j;o<j+9;o+=3)normal.set([x/m,y/m,z/m],o)
 }
 for(let j=0;j<index.length;j++){
  let x=0,y=0,z=0;const o=j*3;
  for(const id of adj[index[j]]){
   const r=id*3;
   if(normal[o]*normal[r]+normal[o+1]*normal[r+1]+normal[o+2]*normal[r+2]>.8){
    x+=normal[r];y+=normal[r+1];z+=normal[r+2]
   }
  }
  const m=Math.hypot(x,y,z)||1;out.set([x/m,y/m,z/m],o)
 }
 return [flat,out,Uint16Array.from(index,(_,i)=>i)]
}
function unpack(bytes,coarse=false){
 const a=new Int16Array(bytes);
 let pos=0;
 function read(count,scale){
  const output=scale?new Float32Array(count):new Uint16Array(count);
  for(let i=0;i<3;i++){
   let value=0;
   for(let j=i;j<count;j+=3){value=(value+a[pos++])<<16>>16;output[j]=scale?value/scale:value}
  }
  return output
 }
 const bodies=Array.from({length:16},()=>{
  const verts=3*a[pos++],indices=a[pos++];
  if(verts<=0||indices<=0||indices%3)throw Error('mesh');
  if(coarse)return shaded(read(verts,100000),read(indices,0));
  return [read(verts,320000),read(verts,32767),read(indices,0)]
 });
 if(pos!==a.length)throw Error('mesh size');
 return bodies
}
async function readPump(){
 if(typeof DecompressionStream!=='undefined'){
  for(let i=0;i<2;i++){
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),i?17000:10000);
   try{
    const res=await fetch('assets/sw16-v1.bin'+(i?'?retry=1':''),{signal:abort.signal});
    if(!res.ok)throw Error('model');
    return unpack(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
   }catch{}finally{clearTimeout(timer)}
  }
 }
 // Compatibility path for older browsers.
 if(!window.pumpMesh)await fetchScript('pump');
 const data=(x,type)=>new type(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer);
 return window.pumpMesh.map(([p,n,i])=>[data(p,Float32Array),data(n,Float32Array),data(i,Uint16Array)])
}
let original,preview;
function detailed(){
 return loading??=readPump().then(data=>{
  original=data;
  if(pump){pump.upgrade(data);$('.viewer .hint').innerHTML=(english?en:zh).hint}
  return data
 }).catch(err=>{loading=null;throw err})
}
async function loadPump(){
 if(original)return original;
 const full=detailed();full.catch(()=>{});
 if(typeof DecompressionStream==='undefined'||!window.previewMesh)return full;
 try{
  if(!preview){
   const data=Uint8Array.from(atob(window.previewMesh),c=>c.charCodeAt(0));
   const input=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
   preview=unpack(await new Response(input).arrayBuffer(),true)
  }
  return original||preview
 }catch{return full}
}
function warmModel(){
 if(!navigator.connection?.saveData&&!navigator.connection?.effectiveType?.includes('2g'))detailed().catch(()=>{})
}
$('#iva').addEventListener('pointerenter',warmModel,{once:true});
$('#iva').addEventListener('focus',warmModel,{once:true});
if('IntersectionObserver' in window){
 const observe=new IntersectionObserver(([e])=>{if(e.isIntersecting){observe.disconnect();warmModel()}},{threshold:.16});
 observe.observe($('#iva'))
}
requestAnimationFrame(()=>{
 try{art=sculpture($('#knot'));$('.control').hidden=false;motion()}catch{$('#knot').hidden=true}
});


$('#motion').onclick=()=>{playing=!playing;motion()};
matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',e=>{playing=!e.matches;motion()});
function update(val){
 range.value=val;$('output').textContent=val+'%';pump?.expand(val/100)
}
range.oninput=()=>update(+range.value);
$('#reset').onclick=()=>{pump?.reset();update(0)};

async function showPump(){
 vid.pause();vid.hidden=true;viewer.hidden=false;
 $('#mode3d').classList.add('selected');$('#modeVid').classList.remove('selected');
 try{
  range.disabled=true;
  $('.viewer .hint').textContent=l('正在加载模型，可先看项目视频…','Loading model. Video is available while you wait.');
  const bodies=await loadPump();
  if(!modal.open||viewer.hidden)return;
  if(!pump)pump=buildPump($('#gear'),bodies);
  $('#gear').hidden=false;$('.slide').hidden=false;
  pump.reset();update(56);pump.resize();range.disabled=false;if(!original){$('.viewer .hint').textContent=l('轻量模型 · 可拖动旋转和展开，画面仅用于观察结构','Lightweight preview · Drag to rotate or use the slider to inspect the structure');return}
  $('.viewer .hint').innerHTML=(english?en:zh).hint
 }catch{
  $('#gear').hidden=true;$('.slide').hidden=true;
  $('.viewer .hint').textContent=l('当前设备显示静态预览，可切换至项目视频查看展开过程。','Static preview on this device. Switch to video to see the exploded view.')
 }
}

const tools=document.createElement('div'),progress=document.createElement('span'),quality=document.createElement('button'),retry=document.createElement('button');
tools.className='filmtools';tools.hidden=true;
progress.setAttribute('role','status');tools.append(progress,retry,quality);vid.after(tools);
let chapter=0,objectUrl,fileName='',hd=false,trial=0,watchdog=0,serial=0;
// Each clip is an independent fragmented MP4. The reel appends the
// very same samples on one timeline. A second view reuses received bytes.
const mime='video/mp4; codecs="avc1.64001f"';
const canStream=!!window.MediaSource?.isTypeSupported(mime)&&!!window.ReadableStream;
const clipInfo={
 iva:[169086,16,[23975,35640,67279,91210,117707,146404,168886]],
 wis:[182550,15.75,[29654,56088,78755,106056,129350,155450,182350]]
};
const streams=new Map();
function partsOf(key){
 if(streams.has(key))return streams.get(key);
 const [size,,ends]=clipInfo[key];
 const chunks=ends.map(()=>{
  let done,fail;
  const result=new Promise((res,rej)=>{done=res;fail=rej});
  result.catch(()=>{});
  return {done,fail,result}
 });
 const list=chunks.map(c=>c.result);streams.set(key,list);
 (async()=>{
  const path='assets/'+key+'-stream.mp4';
  const cache=await (async()=>{try{return await caches.open('yurui-stream-v1')}catch{return null}})();
  const saved=await cache?.match(path).catch(()=>null);
  const bytes=new Uint8Array(size);
  let cursor=0,pos=0;
  for(let n=0;n<4;n++){
   const controller=new AbortController();if('serviceWorker' in navigator&&location.protocol==='https:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true})
}
let timer;
   function arm(){clearTimeout(timer);timer=setTimeout(()=>controller.abort(),[5200,6500,9500,12000][n])}
   try{
    arm();
    const resp=!n&&saved?saved:await fetch(path,{signal:controller.signal,cache:n?'no-store':'default',
      headers:pos?{Range:'bytes='+pos+'-'}:{}});
    if(!resp.ok)throw Error('video unavailable');
    if(resp.status===206){
     if(resp.headers.get('Content-Range')!=='bytes '+pos+'-'+(size-1)+'/'+size)throw Error('bad range')
    }else pos=0;
    const reader=resp.body.getReader();
    while(pos<size){
     const {done,value}=await reader.read();
     if(done)throw Error('incomplete video');
     arm();bytes.set(value,pos);pos+=value.length;
     while(cursor<ends.length&&pos>=ends[cursor]){
      chunks[cursor].done(bytes.slice(ends[cursor-1]||0,ends[cursor]));cursor++
     }
    }
    if(!saved||n)cache?.put(path,new Response(bytes,{headers:{'Content-Type':'video/mp4'}})).catch(()=>{});
    return
   }catch(err){
    if(n===3){streams.delete(key);chunks.forEach(c=>c.fail(err))}
   }finally{clearTimeout(timer)}
  }
 })().catch(err=>{streams.delete(key);chunks.forEach(c=>c.fail(err))});
 return list
}
function attachStream(file,sid){
 const reel=file==='reel',keys=reel?['iva','wis']:[file],queues=keys.map(partsOf);
 const media=new MediaSource();
 objectUrl=URL.createObjectURL(media);
 media.addEventListener('sourceopen',async()=>{
  if(sid!==serial)return;
  try{
   media.duration=reel?31.75:clipInfo[file][1];
   const buffer=media.addSourceBuffer(mime);
   // Serialize writes, not downloads. Re-append the correct decoder
   // configuration when switching between the two fragmented MP4s.
   let pending=Promise.resolve(),active=-1;
   const append=bytes=>new Promise((resolve,reject)=>{
      const finish=()=>{buffer.onupdateend=buffer.onerror=buffer.onabort=null};
      buffer.onupdateend=()=>{finish();resolve()};
      buffer.onerror=buffer.onabort=()=>{finish();reject(Error('decode'))};
      buffer.appendBuffer(bytes)
   });
   await Promise.all(queues.map(async(parts,i)=>{
    let init;
    for(const chunk of parts){
     const bytes=await chunk;
     const first=!init;
     if(first){
      const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
      const ftyp=d.getUint32(0);
      init=bytes.slice(0,ftyp+d.getUint32(ftyp))
     }
     if(sid!==serial)return;
     pending=pending.then(async()=>{
      if(sid!==serial||media.readyState!=='open')return;
      if(active!==i){
       buffer.timestampOffset=i*16;
       if(!first)await append(init);
       active=i
      }
      await append(bytes)
     });
     await pending
    }
   }));
   if(sid===serial&&media.readyState==='open')media.endOfStream()
  }catch{if(sid===serial)vid.onerror?.()}
 },{once:true});
 vid.src=objectUrl
}
if(canStream&&!navigator.connection?.saveData&&!navigator.connection?.effectiveType?.includes('2g')){
 const prime=()=>partsOf('iva');
 const btn=$('[data-open="reel"]');
 btn.addEventListener('pointerenter',prime,{once:true});
 btn.addEventListener('focus',prime,{once:true});
 setTimeout(()=>{if(!document.hidden&&!modal.open)prime()},1000)
}

async function seek(time){
 chapter=time;
 if(!vid.readyState)return;
 if(time>0&&(!vid.seekable.length||vid.seekable.end(vid.seekable.length-1)<time)&&!objectUrl){
  const src=vid.currentSrc,sid=serial;
  try{
   const res=await fetch(src);
   if(!res.ok)throw Error();
   const data=await res.blob();
   if(vid.currentSrc!==src||vid.hidden||!modal.open||sid!==serial)return;
   objectUrl=URL.createObjectURL(data);vid.src=objectUrl
  }catch{if(sid!==serial)return;vid.currentTime=time}
 }else vid.currentTime=time;
 vid.play().catch(()=>{})
}
function cancelFilm(){
 clearTimeout(watchdog);serial++;
 vid.pause();vid.onloadedmetadata=vid.onplaying=vid.onerror=vid.onwaiting=vid.onpause=vid.onended=null;
 tools.hidden=true;vid.removeAttribute('src');vid.load();
 if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null
}
function switchQuality(isHD,userRetry=false){
 const time=vid.seeking||!vid.readyState?chapter:vid.currentTime;
 startClip(fileName,isHD,time,userRetry?1:0)
}
function startClip(file,isHD,time,attempt){
 cancelFilm();
 fileName=file;chapter=time;hd=isHD;trial=attempt;tools.hidden=false;
 quality.textContent=hd?l('切换流畅版','Use smaller video'):l('切换高清版','Higher quality');
 retry.hidden=true;retry.textContent=l('重新加载','Reload');
 const sid=serial;
 function busy(){
  clearTimeout(watchdog);
  progress.textContent=l('正在加载…','Loading…');
  const from=vid.currentTime;
  watchdog=setTimeout(()=>{
   if(sid!==serial||vid.ended||vid.currentTime>from+.15)return;
   retry.hidden=false;progress.textContent=l('网络较慢','Slow connection')
  },6500)
 }
 function clear(){
  clearTimeout(watchdog);retry.hidden=true;
  progress.textContent=hd?l('高清 · 576p','Higher · 576p'):l('流畅 · 360p','Lite · 360p')
 }
 vid.onloadedmetadata=()=>{if(chapter>0)vid.currentTime=chapter};
 vid.onplaying=clear;vid.onwaiting=busy;
 vid.onpause=()=>{if(!vid.error)clear()};vid.onended=clear;
 vid.onerror=()=>{
  if(sid!==serial)return;
  if(!trial)return switchQuality(false,true);
  clearTimeout(watchdog);progress.textContent=l('加载失败','Load failed');retry.hidden=false
 };
 busy();
 if(!hd&&canStream&&!trial)attachStream(file,sid);
 else vid.src='assets/'+file+(hd?'-web':'-smooth')+'.mp4'+(trial?'?retry=1':'');
 vid.play().catch(()=>{if(serial===sid&&!vid.error)clear()})
}
quality.onclick=()=>switchQuality(!hd);
retry.onclick=()=>switchQuality(hd,true);
function film(file){
 vid.muted=true;viewer.hidden=true;vid.hidden=false;
 $('#modeVid').classList.add('selected');$('#mode3d').classList.remove('selected');
 startClip(file,false,0,0)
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
 if(key==='credits')content='<p>'+l('首页三叶结由参数曲线实时生成。三维渲染使用原生 WebGL，早期版本使用','The homepage trefoil is generated from a parametric curve. Rendering uses native WebGL. Earlier versions used')+' <a href="assets/three-license.txt" target="_blank" rel="noopener">Three.js · MIT</a>'+l('。','.')+'</p><p>'+l('Wisland 展示个人定制功能，包含面板示意图及本机演示片段。','Wisland shows personal customizations, a reconstructed panel and local demo footage.')+'</p>';
 if(key!=='wisland')content+='<small>'+credit()+'</small>';
 $('#explain').innerHTML=content;
 all('[data-time]').forEach(btn=>btn.onclick=()=>seek(+btn.dataset.time))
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
modal.addEventListener('close',()=>{cancelFilm();motion()});
if(['#iva','#wisland'].includes(location.hash))window.addEventListener('DOMContentLoaded',()=>open(location.hash.slice(1)),{once:true});
if('serviceWorker' in navigator&&location.protocol==='https:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}),{once:true})
}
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




