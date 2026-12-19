// Real-time studio studies. All geometry and lighting are local.
(() => {
const {Scene,OrthographicCamera,WebGLRenderer,Mesh,Group,Vector3,BufferAttribute,BufferGeometry,ShaderMaterial,TubeGeometry,Curve} = window.T;
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
function stage(canvas,span){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 const scene=new Scene(),group=new Group(),camera=new OrthographicCamera(-1,1,1,-1,.1,100);
 camera.position.z=22; scene.add(group);
 let pitch=0,yaw=0,start,frame=0,on=false,shown=false,previous,ts=0;
 const draw=()=>{if(!canvas.clientWidth)return;renderer.render(scene,camera)};
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(2,1500/Math.max(w,h),Math.max(1.5,devicePixelRatio)));
  renderer.setSize(w,h,false);
  const size=span/2*Math.max(1,h/w);
  Object.assign(camera,{left:-size*w/h,right:size*w/h,top:size,bottom:-size});camera.updateProjectionMatrix();draw()
 }
 function rotate(){group.rotation.set(pitch,yaw,0,'YXZ');draw()}
 canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,pitch,yaw];canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!start)return;
  pitch=start[2]+(e.clientY-start[1])*.009;yaw=start[3]+(e.clientX-start[0])*.009;rotate()});
 canvas.onlostpointercapture=()=>start=null;
 canvas.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();
  if(e.key==='Home')pitch=yaw=0;
  yaw+=(e.key==='ArrowRight')*.12-(e.key==='ArrowLeft')*.12;
  pitch+=(e.key==='ArrowDown')*.12-(e.key==='ArrowUp')*.12;rotate()
 });
 new ResizeObserver(resize).observe(canvas);
 function tick(t){
  if(!on||!shown||document.hidden){previous=0;frame=0;return}
  frame=requestAnimationFrame(tick);
  if(t-previous<32)return;
  if(!start){ts+=Math.min(70,t-previous)*.001;group.children[0].rotation.y=.34*Math.sin(ts*.27);group.children[0].rotation.x=.12*Math.sin(ts*.44);draw()}
  previous=t
 }
 function run(){if(!frame)frame=requestAnimationFrame(tick)}
 new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;run()}).observe(canvas);
 document.addEventListener('visibilitychange',run);
 return {group,draw,resize,reset(){pitch=yaw=0;rotate()},play(val){on=val;run()}};
}
function sculpture(el){
 const s=stage(el,8.15);
 class Knot extends Curve{
  getPoint(t,v=new Vector3()){
   t*=Math.PI*2;
   return v.set(Math.sin(t)+2*Math.sin(2*t),Math.cos(t)-2*Math.cos(2*t),-1.12*Math.sin(3*t))
  }
 }
 const curve=new Knot();curve.arcLengthDivisions=1200;
 const geo=new TubeGeometry(curve,720,.77,96,true);
 const pos=geo.attributes.position,occ=new Float32Array(pos.count),v=new Vector3(),pts=curve.getSpacedPoints(64);
 for(let i=0;i<pos.count;i++){
  v.fromBufferAttribute(pos,i);let sum=0;
  for(let j=0;j<64;j++){let d=v.distanceToSquared(pts[j]);sum+=1/(d*d)}
  occ[i]=Math.min(1,Math.max(.12,1.12-(sum-7.1)*.27))
 }
 geo.setAttribute('occlusion',new BufferAttribute(occ,1));
 const mat=new ShaderMaterial({vertexShader:`
 varying vec3 N;varying vec2 U;varying float ao;attribute float occlusion;
 void main(){U=uv;ao=occlusion; N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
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
 }`});
 const spin=new Group(),object=new Mesh(geo,mat);
 object.rotation.set(-.28,.28,-.72);spin.add(object);s.group.add(spin);s.resize();el.classList.add('ready');
 s.play(!reduced.matches); return s
}
function pump(el){
 const s=stage(el,8),obj=new Group();
 const decode=(str,type)=>new type(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer);
 window.pumpMesh.forEach(([position,normal,index],i)=>{
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(decode(position,Float32Array),3));
  if(index)g.setIndex(new BufferAttribute(decode(index,Uint16Array),1));
  if(normal)g.setAttribute('normal',new BufferAttribute(decode(normal,Float32Array),3));else g.computeVertexNormals();
  const mat=new ShaderMaterial({uniforms:{kind:{value:i}},vertexShader:`
  varying vec3 N,P;
  void main(){N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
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
  }`});
  const m=new Mesh(g,mat);obj.add(m)
 });
 obj.rotation.set(.44,-.62,.08,'XYZ');s.group.add(obj);
 function expand(k){
  const offsets=[-28,52,-60,10,10,37,10,37,8,8,-37,-37,-64,-64,-64,-64];
  obj.children.forEach((m,i)=>m.position.y=-.041+(.001*offsets[i]+.002)*k);
  obj.scale.setScalar(46/(1+.73*k));s.draw()
 }
 expand(.56);s.resize();el.classList.add('ready');return {...s,expand}
}
window.portfolio3D={sculpture,pump};
})();

