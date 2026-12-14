/* GlowCase 3D viewer: a procedural model built from Three.js primitives (concept only). */
window.createGlow3D=function(box,ctl){
if(!box||!window.THREE||!THREE.OrbitControls)return null;
var img=box.querySelector('img'),renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){return null}
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
var cv=renderer.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y';
cv.setAttribute('role','img');cv.setAttribute('aria-label','Interactive 3D model of the open GlowCase. Drag to turn it.');
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(34,1.3,0.1,60);camera.position.set(0,3.5,6.6);
var controls=new THREE.OrbitControls(camera,cv);
controls.target.set(0,1.05,0);controls.enableZoom=false;controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=0.08;
controls.minPolarAngle=0.9;controls.maxPolarAngle=1.62;controls.minAzimuthAngle=-1.1;controls.maxAzimuthAngle=1.1;
controls.update();

function rrShape(w,h,r){var s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function slab(w,h,r,d,mat,bev){var g=new THREE.ExtrudeGeometry(rrShape(w,h,r),{depth:d,bevelEnabled:!!bev,bevelSize:bev||0,bevelThickness:bev||0,bevelSegments:3,curveSegments:10});return new THREE.Mesh(g,mat)}
function flat(w,h,r,d,mat,bev){var m=slab(w,h,r,d,mat,bev);m.rotation.x=-Math.PI/2;return m}
function std(c,o){o=o||{};return new THREE.MeshStandardMaterial({color:c,roughness:o.r==null?0.45:o.r,metalness:o.m||0,emissive:o.e||0x000000,emissiveIntensity:o.ei||0})}
function put(m,x,y,z){m.position.set(x,y,z);return m}

function tex(draw,sz,rp){var c=document.createElement('canvas');c.width=c.height=sz;var x=c.getContext('2d');draw(x,sz);var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rp,rp);return t}
var pebble=tex(function(x,s){x.fillStyle='#707070';x.fillRect(0,0,s,s);for(var i=0;i<900;i++){var px=Math.random()*s,py=Math.random()*s,r=3+Math.random()*4,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(112,112,112,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill()}},256,3);
var felt=tex(function(x,s){x.fillStyle='#888';x.fillRect(0,0,s,s);for(var i=0;i<s*s/2;i++){var v=90+Math.random()*120|0;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(Math.random()*s,Math.random()*s,2,2)}},128,5);
var brushed=tex(function(x,s){x.fillStyle='#888';x.fillRect(0,0,s,s);for(var i=0;i<500;i++){var v=80+Math.random()*130|0;x.strokeStyle='rgb('+v+','+v+','+v+')';x.lineWidth=1;var y=Math.random()*s;x.beginPath();x.moveTo(0,y);x.lineTo(s,y);x.stroke()}},128,2);
var SHELLS={rose:{c:0xd9578a,t:0xd9ae6a},black:{c:0x17171b,t:0x8d8d92},cream:{c:0xefe6d6,t:0x4a4a48}};
var shellMat=new THREE.MeshPhysicalMaterial({color:SHELLS.rose.c,roughness:0.42,metalness:0.12,clearcoat:0.75,clearcoatRoughness:0.22,bumpMap:pebble,bumpScale:0.6}),trimMat=std(SHELLS.rose.t,{r:0.3,m:0.85});trimMat.bumpMap=brushed;trimMat.bumpScale=0.4;
var cream=std(0xfff1e6,{r:0.75}),creamD=std(0xf1ddd0,{r:0.8}),dark=std(0x25202a,{r:0.5,m:0.2});

cream.bumpMap=felt;cream.bumpScale=1.1;creamD.bumpMap=felt;creamD.bumpScale=0.2;dark.bumpMap=pebble;dark.bumpScale=0.8;
var root=new THREE.Group();scene.add(root);
var G=new THREE.Group();root.add(G);

/* ground shadow */
(function(){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(40,10,15,.55)');g.addColorStop(1,'rgba(40,10,15,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
var t=new THREE.CanvasTexture(c);var p=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4.2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.y=-0.01;G.add(p)})();

/* base */
var base=new THREE.Group();G.add(base);
base.add(put(flat(3.2,2.1,0.3,0.28,shellMat,0.04),0,0.04,0));
base.add(put(flat(2.98,1.88,0.2,0.03,cream),0,0.36,0));
[-0.5,0.3].forEach(function(x){base.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.05,0.1,1.7),creamD),x,0.44,0))});
/* lipsticks */
[[0xb5385a,-0.5],[0xd4687a,0],[0x5a1a24,0.5]].forEach(function(l){
 var g=new THREE.Group(),tube=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.45,24),std(l[0],{r:0.35,m:0.2})),cap=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.105,0.34,24),std(0xd9ae6a,{r:0.25,m:0.9}));
 tube.position.y=-0.18;cap.position.y=0.27;g.add(tube,cap);g.rotation.z=Math.PI/2;g.position.set(-0.92,0.53,l[1]);base.add(g)});
/* palette + swatches */
base.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.7,0.08,0.5),dark),-0.1,0.43,-0.5));
[[0xf2a0b8,-0.27],[0xd9ae6a,0.06]].forEach(function(d){var m=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.02,24),std(d[0],{r:0.3}));m.position.set(-0.1+d[1]+0.05,0.48,-0.5);base.add(m)});
base.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,0.34),std(0xc9b8f0,{r:0.5})),-0.28,0.42,0.28));
base.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,0.34),std(0xa9dcc7,{r:0.5})),0.1,0.42,0.28));
/* module bay */
var bay=new THREE.Group();bay.position.set(0.9,0.39,0);base.add(bay);
bay.add(put(flat(1.1,1.7,0.12,0.12,dark,0.01),0,0,0));
var modG=new THREE.Group();modG.position.y=0.13;bay.add(modG);
var modLight=new THREE.PointLight(0x8a5cff,0.9,3);modLight.position.set(0,0.5,-0.1);bay.add(modLight);
function label(txt,col,w){var c=document.createElement('canvas');c.width=512;c.height=96;var x=c.getContext('2d');x.fillStyle=col;x.font='600 46px system-ui,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,50);
 var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;var m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.rotation.x=-Math.PI/2;return m}
function clear(g){while(g.children.length){var c=g.children.pop();if(c.geometry)c.geometry.dispose()}}
function buildModule(kind){
 clear(modG);
 if(kind==='uvc'){
  var fl=flat(0.92,1.2,0.08,0.02,new THREE.MeshBasicMaterial({color:0x7a4dff}));fl.position.set(0,-0.001,-0.15);modG.add(fl);
  [-0.25,0,0.25].forEach(function(x){var s=new THREE.Mesh(new THREE.SphereGeometry(0.035,12,8),new THREE.MeshBasicMaterial({color:0xe8e0ff}));s.position.set(x,0.05,-0.62);modG.add(s)});
  var cl=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.035,0.12),std(0xd8dde4,{r:0.2,m:0.95})),lv=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.03,0.07),std(0xc2c8d0,{r:0.2,m:0.95}));
  lv.position.set(0.12,0.035,0);cl.add(b,lv);cl.position.set(0,0.04,-0.1);cl.rotation.y=0.12;modG.add(cl);
  var lb=label('UV STERILIZER','#e7dfd6',0.85);lb.position.set(0,0.005,0.65);modG.add(lb);
  modLight.color.set(0x8a5cff);modLight.intensity=0.9;
 }else{
  var pad=flat(0.98,1.56,0.12,0.05,std(0xf4d9e3,{r:0.5}));pad.position.y=-0.001;modG.add(pad);
  var s=new THREE.Shape();s.moveTo(-0.46,0);s.absellipse(0,0,0.46,0.42,Math.PI,0,true);s.lineTo(0.38,0);s.absellipse(0,0,0.38,0.34,0,Math.PI,false);s.closePath();
  var arch=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:1.0,bevelEnabled:false,curveSegments:24}),std(0xf9e8ee,{r:0.45}));arch.position.set(0,0.05,-0.5);modG.add(arch);
  var glow=flat(0.74,0.98,0.05,0.01,new THREE.MeshBasicMaterial({color:0xb48aff}));glow.position.set(0,0.052,0.0);modG.add(glow);
  [[-0.2,-0.3],[0,-0.3],[0.2,-0.3],[-0.1,-0.05],[0.1,-0.05]].forEach(function(p){var m=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.02,0.07),new THREE.MeshBasicMaterial({color:0xf2eaff}));m.position.set(p[0],0.36,p[1]);modG.add(m)});
  var lb=label('NAIL LAMP','#8a6a78',0.7);lb.position.set(0,0.056,0.64);modG.add(lb);
  modLight.color.set(0xb98cff);modLight.intensity=0.8;
 }
}
buildModule('nail');

/* usb-c port on the right side */
var metal=std(0xc9ccd2,{r:0.22,m:0.95});metal.bumpMap=brushed;metal.bumpScale=0.3;
var port=new THREE.Group();port.position.set(1.645,0.18,0.35);port.rotation.y=Math.PI/2;base.add(port);
port.add(put(slab(0.4,0.17,0.08,0.02,metal,0.004),0,0,-0.01));
port.add(put(slab(0.31,0.1,0.05,0.03,new THREE.MeshBasicMaterial({color:0x050506})),0,0,0.0));
port.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.2,0.022,0.02),std(0x9aa0a8,{r:0.3,m:0.9})),0,0,0.028));
var led=new THREE.Mesh(new THREE.SphereGeometry(0.03,12,8),new THREE.MeshBasicMaterial({color:0xffa030}));led.position.set(-0.3,0,0.012);port.add(led);
var cable=new THREE.Group();cable.visible=false;base.add(cable);
(function(){var rub=std(0x16161a,{r:0.6});
 var plug=slab(0.34,0.12,0.055,0.24,metal,0.004);plug.rotation.y=Math.PI/2;plug.position.set(1.64,0.18,0.35);cable.add(plug);
 var boot=slab(0.46,0.22,0.09,0.3,rub,0.01);boot.rotation.y=Math.PI/2;boot.position.set(1.86,0.18,0.35);cable.add(boot);
 var cv3=new THREE.CatmullRomCurve3([new THREE.Vector3(2.16,0.18,0.35),new THREE.Vector3(2.5,0.12,0.45),new THREE.Vector3(2.8,0.04,0.9),new THREE.Vector3(2.7,0.04,1.5),new THREE.Vector3(2.2,0.04,1.9)]);
 cable.add(new THREE.Mesh(new THREE.TubeGeometry(cv3,48,0.045,10,false),rub))})();

/* lid */
var pivot=new THREE.Group();pivot.position.set(0,0.36,-1.0);pivot.rotation.x=-0.2;G.add(pivot);
var lid=new THREE.Group();pivot.add(lid);
var shell=slab(3.2,2.1,0.3,0.2,shellMat,0.04);shell.position.set(0,1.1,-0.28);lid.add(shell);
var inner=slab(3.0,1.9,0.22,0.02,cream);inner.position.set(0,1.1,-0.05);lid.add(inner);
var mc=document.createElement('canvas');mc.width=256;mc.height=150;var mx=mc.getContext('2d'),mg=mx.createLinearGradient(0,0,256,150);mg.addColorStop(0,'#d9e1e8');mg.addColorStop(1,'#aab6c0');mx.fillStyle=mg;mx.fillRect(0,0,256,150);
mx.fillStyle='rgba(255,255,255,.35)';mx.beginPath();mx.moveTo(150,0);mx.lineTo(215,0);mx.lineTo(95,150);mx.lineTo(30,150);mx.fill();
var mt=new THREE.CanvasTexture(mc);mt.encoding=THREE.sRGBEncoding;
var mir=slab(2.62,1.46,0.16,0.01,new THREE.MeshBasicMaterial({map:mt}));mir.position.set(0,1.1,-0.03);lid.add(mir);
/* led ring */
var gc=document.createElement('canvas');gc.width=gc.height=64;var gx=gc.getContext('2d'),gg=gx.createRadialGradient(32,32,2,32,32,30);gg.addColorStop(0,'rgba(255,236,190,1)');gg.addColorStop(0.35,'rgba(255,214,140,.55)');gg.addColorStop(1,'rgba(255,200,120,0)');gx.fillStyle=gg;gx.fillRect(0,0,64,64);
var gt=new THREE.CanvasTexture(gc);
var pts=rrShape(2.84,1.68,0.22).getSpacedPoints(46);pts.pop();
pts.forEach(function(p){
 var b=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,8),new THREE.MeshBasicMaterial({color:0xfff6d6}));b.position.set(p.x,1.1+p.y,0.0);lid.add(b);
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));s.scale.set(0.3,0.3,1);s.position.set(p.x,1.1+p.y,0.02);lid.add(s)});
/* touch switch */
var tr=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.011,8,24),new THREE.MeshBasicMaterial({color:0xffffff}));tr.position.set(1.02,0.5,-0.02);lid.add(tr);
/* clasp + hinge */
var clasp=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.12,0.16),trimMat);clasp.position.set(0,2.2,-0.18);lid.add(clasp);
var hinge=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,2.4,16),trimMat);hinge.rotation.z=Math.PI/2;hinge.position.set(0,0.02,-0.05);pivot.add(hinge);

/* lights */
scene.add(new THREE.AmbientLight(0xffffff,0.62));
var key=new THREE.DirectionalLight(0xfff1e0,0.85);key.position.set(2.5,5,4);scene.add(key);
var warm=new THREE.PointLight(0xffdca8,1.15,9);warm.position.set(0,1.9,1.6);scene.add(warm);

/* mount */
box.appendChild(cv);if(img)img.style.visibility='hidden';
function size(){var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
size();if(window.ResizeObserver)new ResizeObserver(size).observe(box);else window.addEventListener('resize',size);

/* sway when idle */
var charging=false,bias=0;
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,sway=reduce?0:1,idleAt=0,drag=false,on=true;
cv.addEventListener('pointerdown',function(){drag=true;cv.style.cursor='grabbing'});
window.addEventListener('pointerup',function(){drag=false;idleAt=performance.now();cv.style.cursor='grab'});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){on=e[0].isIntersecting}).observe(box);
function frame(now){
 requestAnimationFrame(frame);if(!on)return;
 var want=(!reduce&&!drag&&now-idleAt>2500)?1:0;sway+=(want-sway)*0.04;
 bias+=((charging?-0.95:0)-bias)*0.06;
 G.rotation.y=bias+Math.sin(now*0.0006)*0.32*sway*(charging?0:1);
 if(charging){var pl=0.55+0.45*Math.sin(now*0.004);led.material.color.setRGB(0.15*pl,1*pl,0.5*pl)}else led.material.color.setHex(0xffa030);
 controls.update();renderer.render(scene,camera)}
requestAnimationFrame(frame);

/* UI */
function setShell(k){var s=SHELLS[k];shellMat.color.set(s.c);trimMat.color.set(s.t)}
function setCharge(on){charging=on;cable.visible=on}
var api={module:buildModule,shell:setShell,charge:setCharge};
if(ctl){ctl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.dataset.mod){buildModule(b.dataset.mod);ctl.querySelectorAll('[data-mod]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
 if(b.dataset.act==='charge'){var on=b.getAttribute('aria-pressed')!=='true';setCharge(on);b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'Unplug':'Charge it'}
 if(b.dataset.shell){setShell(b.dataset.shell);ctl.querySelectorAll('[data-shell]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}})}
return api};
window.hero3d=window.createGlow3D(document.getElementById('gc3d'),document.getElementById('ctl3d'));
window.look3d=window.createGlow3D(document.getElementById('look3d'),null);
