/* 3D test track. The truck drives toward -x; the camera sits on its right side, so it moves left to right on screen. */
import * as T from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
const NOSE=2.18,R0=.369;
export async function make3D(host,progress){
const R=new T.WebGLRenderer({antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene();S.background=new T.Color('#a9cbe0');S.fog=new T.Fog('#c3d8e2',45,130);const cam=new T.PerspectiveCamera(30,1,.1,260);
{const E=new T.Scene(),g=new T.SphereGeometry(20,48,32),c=[],q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)/20;c.push(...(y<-.02?[.12,.115,.11]:[.5+1.6*y*y,.56+1.7*y*y,.64+1.8*y*y]))}
g.setAttribute('color',new T.Float32BufferAttribute(c,3));E.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));S.environment=new T.PMREMGenerator(R).fromScene(E,.02).texture;S.environmentIntensity=.85}
const sun=new T.DirectionalLight('#fff2dc',3.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.015;Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:24});S.add(sun,sun.target);
const tex=(w,h,d,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;d(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const speck=(base,a,b)=>tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=a+Math.random()*b|0;g.fillStyle=`rgba(${v},${v},${v},.22)`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}},130,4);
const flat=(w,d,m,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;S.add(o);return o},M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.9,...o});
flat(700,300,M('#66733d'),0,-.02,0);flat(400,9,M('#ffffff',{map:speck('#55565a',50,90)}),0,0,.6);
const white=M('#ece9df');for(const z of[-3.6,4.8])flat(400,.12,white,0,.004,z);for(let i=-20;i<20;i++)flat(2.6,.12,white,i*7,.004,2.7);
flat(.5,8.4,M('#d8261c'),0,.006,.6);
// far side: long corrugated depot wall and distance boards every 10 m after the line
const wg=new T.PlaneGeometry(170,5,3400,1),wp=wg.attributes.position;for(let i=0;i<wp.count;i++)wp.setZ(i,.04*Math.sin(wp.getX(i)*Math.PI*2/.3));wg.computeVertexNormals();
const wall=new T.Mesh(wg,M('#b4b9ba',{roughness:.6,metalness:.2}));wall.position.set(-32,2.5,9);wall.rotation.y=Math.PI;S.add(wall);
for(let i=0;i<18;i++){const b=new T.Mesh(new T.BoxGeometry(.35,5.3,.3),M(i%3?'#8c9294':'#c9772b'));b.position.set(48-i*9.4,2.65,8.85);S.add(b)}
const board=(txt,x,bg,fg,w=1.7)=>{const t=tex(512,256,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=12;g.strokeRect(14,14,W-28,H-28);g.fillStyle=fg;g.font='700 130px Barlow,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+8,W-70)});
const o=new T.Mesh(new T.PlaneGeometry(w,w/2),new T.MeshBasicMaterial({map:t,toneMapped:false}));o.rotation.y=Math.PI;o.position.set(x,2.25,6);S.add(o);const q=new T.Mesh(new T.CylinderGeometry(.04,.04,2.2),M('#777'));q.position.set(x,1.1,6.05);S.add(q)};
board('BRAKE',0,'#d8261c','#fff',2.3);for(let d=10;d<=60;d+=10)board(d+' m',-d,'#f4f1e6','#1d2226');
// truck
const g=await new GLTFLoader().loadAsync('truck.glb',e=>progress?.(e.loaded/5188692));const model=g.scene.getObjectByName('Truck')||g.scene,body=new T.Group(),rig=new T.Group(),wheels=[],mats={};
g.scene.traverse(o=>{if(o.isMesh){mats[o.material.name]=o.material;const c=/^(Glass|Lens)$/.test(o.material.name);o.castShadow=!c;o.receiveShadow=!c;if(c){o.material.transparent=true;o.material.depthWrite=false}}});
for(const c of[...model.children]){if(/^Wheel_/.test(c.name)){const n=new T.Group();n.position.copy(c.position);c.position.set(0,0,0);n.add(c);rig.add(n);wheels.push(n)}else body.add(c)}
rig.add(body);S.add(rig);mats.Body.color.set('#6d7075');mats.LED.emissiveIntensity=.4;
// crates: added mass you can see
const ct=tex(256,256,(g,w,h)=>{g.fillStyle='#e58a1f';g.fillRect(0,0,w,h);g.strokeStyle='#9c5708';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#1d1710';g.font='700 72px Barlow,Arial,sans-serif';g.textAlign='center';g.fillText('100 kg',w/2,92,212)});
const crates=[[1.0,-.25],[1.0,.25],[1.62,-.25],[1.62,.25]].map(([x,z])=>{const o=new T.Mesh(new T.BoxGeometry(.5,.84,.46),new T.MeshStandardMaterial({map:ct,roughness:.7}));o.position.set(x,1.13,z);o.castShadow=o.receiveShadow=true;o.visible=false;body.add(o);return o});
// trailer with steel blocks for the two-truck part; hidden unless a lane asks for it
const trailer=new T.Group(),tw=[],steel=tex(256,256,(g,w,h)=>{g.fillStyle='#8a949c';g.fillRect(0,0,w,h);g.strokeStyle='#5d666d';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#12171b';g.font='700 78px Barlow,Arial,sans-serif';g.textAlign='center';g.fillText('2,000',w/2,130,216);g.fillText('kg',w/2,204)});
const bx=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;trailer.add(o);return o},dark=M('#2a2d30',{roughness:.6});
bx(3.3,.14,1.75,dark,4.95,.72,0);bx(1.15,.1,.12,dark,2.78,.6,0);for(const z of[-.8,.8])bx(3.3,.16,.06,M('#c9772b'),4.95,.84,z);bx(.06,.14,1.5,new T.MeshStandardMaterial({color:'#8a0d08'}),6.61,.72,0);
const src=wheels.find(w=>w.position.z>0),far=wheels.find(w=>w.position.z<0);for(const[x,z,o]of[[4.6,.86,src],[5.35,.86,src],[4.6,-.86,far],[5.35,-.86,far]]){const n=o.clone(true);n.scale.setScalar(.8);n.position.set(x,R0*.8,z);trailer.add(n);tw.push(n)}
const blocks=[3.85,4.95,6.05].map(x=>bx(.95,.72,1.1,new T.MeshStandardMaterial({map:steel,roughness:.5,metalness:.3}),x,1.15,0));trailer.visible=false;rig.add(trailer);
const pit=[0,0];
let dx=0,pitch=0,W=1,H=1,duo=false,nc=0;
const mode=d=>{if(d===duo)return;duo=d;Object.assign(sun.shadow.camera,d?{left:-9,right:9}:{left:-6,right:6});sun.shadow.camera.updateProjectionMatrix();R.setScissorTest(d);if(!d){R.setViewport(0,0,W,H);trailer.visible=false;crates.forEach((c,i)=>c.visible=i<nc);one()}};
const one=()=>{cam.aspect=W/H;cam.fov=Math.min(62,2*Math.atan(8.6/cam.aspect/2/11.2)*180/Math.PI);cam.updateProjectionMatrix()};
return{kind:'3d',size(w,h){W=w;H=h;R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.setSize(w,h);one()},
crates(n){nc=n;if(!duo)crates.forEach((c,i)=>c.visible=i<n)},
draw(s,braking,dt,a){mode(false);dx=-s+NOSE;rig.position.x=dx;const sp=s/R0;for(const w of wheels)w.rotation.z=sp;
pitch+=((braking?.004+.0045*a:0)-pitch)*Math.min(1,dt*7);body.rotation.z=pitch;body.position.y=-pitch*.35;mats.Red.emissiveIntensity=braking?5:.08;
cam.position.set(dx-.9,2.75,-11.2);cam.lookAt(dx-.35,1.02,0);sun.position.set(dx+2.5,9,-5.5);sun.target.position.set(dx,0,0);R.render(S,cam)},
// two lanes, one above the other. L = [{s: distance past the line, n: steel blocks, a: braking rate, b: brakes on}]
lanes(L,dt){mode(true);const h=Math.floor(H/2);cam.aspect=W/h;cam.fov=Math.min(60,2*Math.atan(11.6/cam.aspect/2/13)*180/Math.PI);cam.updateProjectionMatrix();
L.forEach((l,i)=>{const x=-l.s+NOSE;rig.position.x=x;trailer.visible=l.n>0;blocks.forEach((b,k)=>b.visible=k<l.n);crates.forEach(c=>c.visible=true);for(const w of wheels)w.rotation.z=l.s/R0;for(const w of tw)w.rotation.z=l.s/R0/.8;
pit[i]+=((l.b?.003+.0035*l.a:0)-pit[i])*Math.min(1,dt*7);body.rotation.z=pit[i];body.position.y=-pit[i]*.35;mats.Red.emissiveIntensity=l.b?5:.08;
cam.position.set(x+1.7,3.3,-13);cam.lookAt(x+2.05,1.0,0);sun.position.set(x+4,9,-5.5);sun.target.position.set(x+2,0,0);const y=i?0:H-h;R.setViewport(0,y,W,h);R.setScissor(0,y,W,h);R.render(S,cam)})},el:R.domElement}}
export async function make2D(){
const c=document.createElement('canvas'),g=c.getContext('2d'),im=new Image();im.src='truck-side.png';await im.decode();let W=1,H=1,n=0;
return{kind:'2d',size(w,h){W=c.width=w;H=c.height=h},crates(k){n=k},el:c,
draw(s,braking){const k=W/9,y=H*.72,ox=W*.62;g.fillStyle='#a9cbe0';g.fillRect(0,0,W,H);g.fillStyle='#b4b9ba';g.fillRect(0,y-k*3.2,W,k*3.2);g.fillStyle='#8c9294';for(let i=-3;i<14;i++)g.fillRect(((i*3-s)%36+36)%36*k-k*8,y-k*3.2,k*.15,k*3.2);g.fillStyle='#55565a';g.fillRect(0,y-k*.4,W,H);
g.textAlign='center';g.font=`700 ${k*.36}px Arial`;for(let d=0;d<=60;d+=10){const x=ox+(d-s)*k;g.fillStyle=d?'#f4f1e6':'#d8261c';g.fillRect(x-k*.75,y-k*2.7,k*1.5,k*.7);if(!d)g.fillRect(x-k*.1,y-k*.4,k*.2,k*1.2);g.fillStyle=d?'#1d2226':'#fff';g.fillText(d?d+' m':'BRAKE',x,y-k*2.23)}
const h=k*4.6*380/920,x=ox-k*4.5;for(let i=0;i<Math.min(n,4);i++){g.fillStyle=i%2?'#d17a14':'#e58a1f';g.fillRect(x+k*(.55+.42*i),y+k*.35-k*1.4,k*.4,k*.6)}g.drawImage(im,x,y+k*.35-h*.93,k*4.6,h);if(braking){g.fillStyle='#ff2a1c';g.fillRect(x+k*.05,y-k*.62,k*.12,k*.25)}},
lanes(L){const h=H/2,k=Math.min(W/11.6,h/3.6);L.forEach((l,i)=>{g.save();g.beginPath();g.rect(0,i*h,W,h);g.clip();g.translate(0,i*h);const y=h*.8,ox=W-k*1.5;g.fillStyle='#a9cbe0';g.fillRect(0,0,W,h);g.fillStyle='#8c9294';for(let j=-2;j<8;j++)g.fillRect((((j*5-l.s)%40+40)%40-5)*k,0,k*.15,y);g.fillStyle='#55565a';g.fillRect(0,y-k*.3,W,h);
g.fillStyle='#d8261c';g.fillRect(ox-l.s*k-k*.1,y-k*.3,k*.25,h);if(l.n){g.fillStyle='#2a2d30';g.fillRect(ox-k*8.7,y-k*.75,k*4.4,k*.14);g.textAlign='center';g.font=`700 ${k*.3}px Arial`;for(let j=0;j<l.n;j++){g.fillStyle='#8a949c';g.fillRect(ox-k*(6.5+j*1.1),y-k*1.5,k*.95,k*.73);g.fillStyle='#12171b';g.fillText('2,000',ox-k*(6.02+j*1.1),y-k*1.03)}g.fillStyle='#111';for(const q of[6.7,7.5]){g.beginPath();g.arc(ox-k*q,y-k*.1,k*.3,0,7);g.fill()}}
g.drawImage(im,ox-k*4.5,y+k*.33-k*1.9*.93,k*4.6,k*1.9);if(l.b){g.fillStyle='#ff2a1c';g.fillRect(ox-k*4.45,y-k*.65,k*.12,k*.25)}g.restore()})}}}
