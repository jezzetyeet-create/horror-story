// ================= REFLECTION =================
const {Reflector} = await import('./node_modules/three/examples/jsm/objects/Reflector.js');
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
// time of word w (n-th match) inside phrase p
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
const nightSky = gradTex([[0,'#03050f'],[0.6,'#0b1640'],[1,'#1c2a5a']]);
let keyI = 0, NOW = 0;
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }

// ---- TWIN ROOM (x=-300): mirror wall at z=0. HIS side z<0, MY side z>0 ----
const RX=-300;
const OW=5.8, OH=8.2;                       // mirror opening
const wallG = new THREE.Group(); scene.add(wallG);
const mineF = new THREE.Group(); scene.add(mineF);   // my furniture (vanishes at the reveal)
const voidG = new THREE.Group(); scene.add(voidG);
const hisF  = new THREE.Group(); scene.add(hisF);
const noShadow = m=>{ m.castShadow=false; return m; };
const goldM = new THREE.MeshStandardMaterial({color:0xffc23b, roughness:0.35, metalness:0.35, emissive:0x6a4300, emissiveIntensity:0.5});
{
  const wm = new THREE.MeshStandardMaterial({map:noiseTex('#7a5fb0',0.05,128,4), roughness:0.95});
  const sw=(26-OW)/2;
  noShadow(box(sw,12,0.3,wm, RX-OW/2-sw/2,6,0,wallG)); noShadow(box(sw,12,0.3,wm, RX+OW/2+sw/2,6,0,wallG)); noShadow(box(OW,12-OH-0.3,0.3,wm, RX,OH+0.3+(12-OH-0.3)/2,0,wallG)); 
  for(const s of [-1,1]) noShadow(box(0.6,OH+0.9,0.8,goldM, RX+s*(OW/2+0.1),OH/2+0.3,0,wallG));
  noShadow(box(OW+0.8,0.6,0.8,goldM, RX,OH+0.5,0,wallG)); noShadow(box(OW+0.8,0.35,0.8,goldM, RX,0.35,0,wallG));
}
// glass
const gc=document.createElement('canvas'); gc.width=512; gc.height=720;
const glassTex=new THREE.CanvasTexture(gc); glassTex.colorSpace=THREE.SRGBColorSpace;
let glassState='';
function drawGlass(mode, u=1){ const k=mode+u.toFixed(2); if(k===glassState) return; glassState=k; const g=gc.getContext('2d'); g.clearRect(0,0,512,720);
  g.fillStyle='rgba(190,225,255,0.10)'; g.fillRect(0,0,512,720);
  g.fillStyle='rgba(255,255,255,0.13)'; for(const [x,w] of [[20,60],[110,22],[400,36]]){ g.beginPath(); g.moveTo(x+150,0); g.lineTo(x+150+w,0); g.lineTo(x+w-60,720); g.lineTo(x-60,720); g.fill(); }
  if(mode==='heart'){ const f=g.createRadialGradient(256,300,20,256,300,190); f.addColorStop(0,`rgba(255,255,255,${0.75*Math.min(1,u*2)})`); f.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=f; g.fillRect(0,60,512,480);
    g.strokeStyle='#ff3d6e'; g.lineWidth=17; g.lineCap=g.lineJoin='round'; g.beginPath(); const N=60; for(let i=0;i<=N*Math.max(0.02,Math.min(1,(u-0.15)/0.6));i++){ const a=i/N*Math.PI*2, x=256+4.1*16*Math.pow(Math.sin(a),3), y=270-4.1*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)); i?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); }
  glassTex.needsUpdate=true; }
const glass = new THREE.Mesh(new THREE.PlaneGeometry(OW,OH), new THREE.MeshBasicMaterial({map:glassTex, transparent:true, side:THREE.DoubleSide, depthWrite:false, toneMapped:false}));
glass.position.set(RX,OH/2+0.4,0); glass.renderOrder=5; scene.add(glass);
function textPlane(s,w,h,bg,fg){ const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*h/w); const g=c.getContext('2d'); g.fillStyle=bg; g.fillRect(0,0,512,c.height); g.lineWidth=16; g.strokeStyle=fg; g.strokeRect(12,12,488,c.height-24);
  g.font='900 170px "Noto Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=fg; g.fillText(s,256,c.height/2+8); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:t, roughness:0.7, side:THREE.DoubleSide})); }
function clockFace(){ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.fillStyle='#fff'; g.beginPath(); g.arc(128,128,126,0,7); g.fill(); g.fillStyle='#222'; g.font='900 34px "Noto Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  for(let i=1;i<=12;i++){ const a=i/12*Math.PI*2; g.fillText(String(i),128+Math.sin(a)*98,130-Math.cos(a)*98); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const clocks={};
let hisDoor;
function buildSide(s, G){   // s=-1 his, +1 mine (a true mirror image)
  const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,4);
  const wall=new THREE.MeshStandardMaterial({map:noiseTex('#8fd0c4',0.05,128,4), roughness:0.95});
  noShadow(box(26,0.2,13, wood, RX,0.1,s*6.5, G)); noShadow(box(26,12,0.4, wall, RX,6,s*13, G));
  noShadow(box(0.4,12,13, wall, RX-13,6,s*6.5, G)); noShadow(box(0.4,12,13, wall, RX+13,6,s*6.5, G));
  box(7,0.14,6, std(0xff8c5a,1), RX,0.24,s*5, G);
  // door
  box(4,7.6,0.3, std(0xffffff,0.6), RX+3.2,3.8,s*12.75, G); const d=box(3.3,7,0.35, std(0xd0553a,0.6), RX+3.2,3.6,s*12.65, G); box(0.35,0.35,0.35, std(0xffd23b,0.3), RX+2,3.6,s*12.4, G); if(s<0) hisDoor=d;
  // bed + window + shelf
  box(5,1.2,8, std(0x8a5a3a,0.8), RX-7.5,0.8,s*8.6, G); box(4.8,0.7,7.8, std(0xffffff,0.9), RX-7.5,1.7,s*8.6, G); box(4.9,0.4,5, std(0x2f6fd0,0.9), RX-7.5,2.0,s*7.2, G); box(3,0.5,1.4, std(0xffffff,0.9), RX-7.5,2.3,s*11.6, G);
  box(4.6,3.8,0.2, std(0xffffff,0.6), RX-7.5,7,s*12.75, G); box(4,3.2,0.25, new THREE.MeshBasicMaterial({color:0x6fb6f0}), RX-7.5,7,s*12.72, G);
  box(5,5,1.6, std(0xb98b5e,0.8), RX+8.5,2.6,s*12, G); for(let i=0;i<6;i++) box(1,1,1, std([0xff3b5c,0xffd23b,0x3ba7ff,0x2fd18a,0x9b5bff,0xff8c1a][i],0.6), RX+7+(i%3)*1.5,5.6-(i>2?2.2:0),s*(i>2?11.1:12), G);
}
buildSide(-1,hisF); buildSide(1,mineF);
// things that exist on both sides: clock, name sign, phone table
const tablePhones={};
for(const s of [-1,1]){
  const C=new THREE.Group(); C.position.set(RX+0.1,9.6,s*12.7); if(s>0) C.scale.z=-1; scene.add(C);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(1.45,0.18,8,32), goldM); C.add(rim);
  const f=new THREE.Mesh(new THREE.CircleGeometry(1.42,32), new THREE.MeshStandardMaterial({map:clockFace(), roughness:0.6, side:THREE.DoubleSide})); f.position.z=0.05; C.add(f);
  const h1=new THREE.Group(), h2=new THREE.Group(); h1.position.z=h2.position.z=0.12; C.add(h1); C.add(h2); box(0.12,1.1,0.05, std(0x111111,0.5),0,0.45,0,h1); box(0.17,0.75,0.05, std(0xe01b24,0.5),0,0.3,0.04,h2); clocks[s]=[h1,h2];
  const n=textPlane('MAX',3.6,1.8,'#2b6cff','#ffffff'); n.position.set(RX-1.9,6.4,s*12.7); if(s>0) n.scale.z=-1; scene.add(n);
  box(1.5,0.2,1.5, std(0x9a6a4a,0.8), RX+2.0,2.6,s*1.35); for(const a of [-0.6,0.6]) for(const b of [-0.6,0.6]) box(0.16,2.5,0.16, std(0x7a5233,0.8), RX+2.0+a,1.25,s*(1.35+b));
  const p=new THREE.Group(); p.position.set(RX+2.0,2.75,s*1.35); scene.add(p); box(1,0.35,0.9, std(0xd01828,0.4),0,0.15,0,p); box(1.25,0.26,0.36, std(0xff2a3a,0.35),0,0.5,0,p); tablePhones[s]=p;
}
{ // the void behind me
  noShadow(box(60,0.2,60, std(0x1a2450,0.8), RX,0.05,30.2, voidG)); noShadow(box(60,40,0.4, new THREE.MeshBasicMaterial({color:0x0a1030, fog:false}), RX,15,13.2, voidG));
  for(let i=0;i<70;i++){ const s=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.1), new THREE.MeshBasicMaterial({color:0x9fd0ff, fog:false})); s.position.set(RX+(rnd()-0.5)*26, rnd()*12, 12+rnd()*0.8); voidG.add(s); }
}
const lampH = new THREE.PointLight(0xffd9a0,0,30,1.1); lampH.position.set(RX-2,9,-6); scene.add(lampH);
const lampM = new THREE.PointLight(0x9fc8ff,0,30,1.1); lampM.position.set(RX-2,9,6); scene.add(lampM);
// side: which way the light comes from (+1 lights faces looking toward +z)
function room(side, mode='day', empty=false){
  scene.fog.near=45; scene.fog.far=170; scene.background=mode==='night'?nightSky:daySky; scene.fog.color.set(mode==='night'?0x0b1430:0xcfe6f5);
  sun.position.set(RX-14,30,side*34); sun.target.position.set(RX,0,0); sun.target.updateMatrixWorld();
  if(mode==='night'){ sun.color.set(0xa8bcff); sun.intensity=1.25; hemi.color.set(0x8a9ae0); hemi.groundColor.set(0x3a3050); hemi.intensity=0.95; lampH.intensity=38; lampM.intensity=empty?14:22; }
  else if(mode==='morning'){ sun.color.set(0xffdca0); sun.intensity=2.5; hemi.color.set(0xfff0d8); hemi.groundColor.set(0x8a6a50); hemi.intensity=0.95; lampH.intensity=10; lampM.intensity=10; }
  else { sun.color.set(0xfff1d6); sun.intensity=2.2; hemi.color.set(0xeaf4ff); hemi.groundColor.set(0x8a7a6a); hemi.intensity=1.0; }
  mineF.visible=!empty; voidG.visible=empty; drawGlass('plain');
}

// ---- real standing mirror (true reflections) for the "everybody" shots ----
const stand = new THREE.Group(); scene.add(stand);
{ const r=new Reflector(new THREE.PlaneGeometry(5,7.4), {textureWidth:1024, textureHeight:1500, color:0xf4f8ff}); r.position.set(0,4.2,0.12); stand.add(r);
  box(5.8,0.5,0.4,goldM,0,8.1,0,stand); box(5.8,0.5,0.4,goldM,0,0.35,0,stand); box(0.5,8.2,0.4,goldM,-2.7,4.2,0,stand); box(0.5,8.2,0.4,goldM,2.7,4.2,0,stand); box(5,7.4,0.1,std(0x5a3a20,0.9),0,4.2,-0.05,stand); }

// ---- ambulance + house (x=-150) ----
const HX=-150, HZ=-20; grass(HX,5,70,60,4000,(x,z)=>z<HZ+8||(z>-4&&z<8));
{ const wm=new THREE.MeshStandardMaterial({map:noiseTex('#e6d2c0',0.06,128,4), roughness:0.95}); box(30,12,12,wm,HX,6,HZ);
  const r=box(32,0.8,9,std(0x8a3b4e,0.8),HX,14,HZ+2.4); r.rotation.x=0.6; for(const x of [-9,9]){ box(5,4.4,0.2,std(0xffffff,0.6),HX+x,6,HZ+6.05); box(4.4,3.8,0.25,new THREE.MeshBasicMaterial({color:0xffd98a}),HX+x,6,HZ+6.1); }
  box(4,7.4,0.3,std(0xd0553a,0.6),HX,3.7,HZ+6.1); const road=box(80,0.06,11,std(0x44484f,0.95),HX,0.04,2); for(let i=-5;i<=5;i++) box(3,0.05,0.35,std(0xffffff,0.8),HX+i*7,0.09,2);
  tree(HX-22,HZ+2,1.5); tree(HX+23,HZ+1,1.6); }
const amb=new THREE.Group(); scene.add(amb); const sirA=new THREE.MeshBasicMaterial({color:0xff2030}), sirB=new THREE.MeshBasicMaterial({color:0x2060ff});
{ const w=std(0xffffff,0.4), red=std(0xe01b24,0.5), dk=std(0x22262e,0.2); box(9,6,5,w,-1.5,4.2,0,amb); box(3.6,4.2,5,w,4.7,3.3,0,amb); box(9.05,0.9,5.05,red,-1.5,3.2,0,amb); box(3.65,0.9,5.05,red,4.7,3.2,0,amb); box(2,1.6,5.1,dk,5.2,4.5,0,amb); box(0.1,1.7,4.2,dk,6.52,4.5,0,amb);
  box(0.8,2.6,0.1,red,-1.5,5.5,2.56,amb); box(2.6,0.8,0.1,red,-1.5,5.5,2.56,amb);
  for(const x of [-4,4]) for(const z of [-2.3,2.3]){ const q=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,0.7,16),std(0x15171b,0.9)); q.rotation.x=Math.PI/2; q.position.set(x,1.1,z); amb.add(q); }
  box(1.4,0.7,1.6,sirA,3.6,5.8,-1.2,amb); box(1.4,0.7,1.6,sirB,3.6,5.8,1.2,amb); }
const sirL=new THREE.PointLight(0xff2030,0,45,1); scene.add(sirL);

// ---- cast ----
const me=max, him=kid({shirt:0x2b6cff, pants:0x2d2d3a, hair:0x2a1a10, hairStyle:'cap'});
const sis2=kid({shirt:0xc86bff, pants:0x4b3a7a, hair:0x5a3418, hairStyle:'pigtails', scale:0.72});
const mom=kid({shirt:0xff6f91, pants:0x3a3a5a, hair:0x2a1a12, hairStyle:'long', scale:1.2});
const medic=kid({shirt:0xf4f7f8, pants:0xd0303a, skin:'#8a5a3c', hair:0x111111, scale:1.2});
function handset(arm){ const g=new THREE.Group(); g.position.set(0,-1.75,0.35); arm.add(g); box(0.45,1.7,0.45,std(0xff2a3a,0.35),0,0,0,g); box(0.6,0.5,0.8,std(0xd01828,0.4),0,0.75,-0.1,g); box(0.6,0.5,0.8,std(0xd01828,0.4),0,-0.75,-0.1,g); g.visible=false; return g; }
const phMe=handset(me.armL), phHim=handset(him.armR);
const cubes=[]; for(let i=0;i<46;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,0.22), new THREE.MeshBasicMaterial({color:i%2?0x9fe8ff:0xffffff, transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:(rnd()-0.5)*2.6,y:rnd()*5,z:(rnd()-0.5)*1.4,s:0.6+rnd()}); }
function dissolve(x,z,u,k=1){ cubes.forEach((c,i)=>{ c.m.visible=u>0.02&&u<1.6; c.m.position.set(x+c.x*(0.8+u*0.8)*k,(c.y+u*3.2*c.s)*k,z+c.z*(1+u)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*k*Math.max(0.05,1-u*0.5)); c.m.material.opacity=Math.max(0,1-u*0.6); }); }
function alpha(k,a){ k.root.traverse(o=>{ if(!o.isMesh) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.transparent=a<1; m.opacity=a; }); o.castShadow=a>0.5; }); k.root.visible=a>0.01; }
const FADERS=[me,sis2];
const ALL=[max,him,sis,sis2,bully,mom,medic,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){
  ALL.forEach(k=>{ k.root.position.set(900,0,0); }); [me,him].forEach(k=>k.root.scale.setScalar(1)); FADERS.forEach(k=>{ alpha(k,1); k.headG.visible=true; });
  dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; lampH.intensity=lampM.intensity=0; stand.position.set(900,0,0); stand.rotation.set(0,0,0); stand.visible=false;
  amb.position.set(900,0,0); sirL.intensity=0; phMe.visible=phHim.visible=false; tablePhones[1].visible=tablePhones[-1].visible=true; wallG.visible=true; glass.visible=true; cubes.forEach(c=>c.m.visible=false);
  const T=NOW; for(const s of [-1,1]){ clocks[s][0].rotation.z=-T*0.8; clocks[s][1].rotation.z=-T*0.1-2; }
}
// me on my side facing the glass; him = exact mirror copy
function place(k, side, z, mood, x=0){ k.reset(); k.mood(mood); k.root.position.set(RX+x,0,side*z); k.root.rotation.y=side>0?Math.PI:0; }
function copy(a,b){ b.reset(); b.root.position.set(a.root.position.x,a.root.position.y,-a.root.position.z); b.root.rotation.set(a.root.rotation.x,Math.PI-a.root.rotation.y,-a.root.rotation.z); b.root.scale.copy(a.root.scale);
  const M=(p,q)=>q.rotation.set(p.rotation.x,-p.rotation.y,-p.rotation.z); M(a.armL,b.armR); M(a.armR,b.armL); M(a.legL,b.legR); M(a.legR,b.legL); M(a.headG,b.headG); }
function wave(k,t,left=true){ (left?k.armL:k.armR).rotation.set(0,0,(left?-1:1)*(2.6+Math.sin(t*13)*0.35)); }
function dance(k,t){ const w=t*13; k.armL.rotation.set(-1.4-Math.sin(w)*1.2,0,-0.3); k.armR.rotation.set(-1.4+Math.sin(w)*1.2,0,0.3); k.legL.rotation.x=Math.sin(w)*0.5; k.legR.rotation.x=-Math.sin(w)*0.5; k.root.position.y=Math.abs(Math.cos(w))*0.4; k.root.rotation.z=Math.sin(w)*0.12; k.headG.rotation.z=Math.sin(w)*0.2; }
function palms(k,w=0){ k.armL.rotation.set(-1.75+w,0,0.1); k.armR.rotation.set(-1.75-w,0,-0.1); }
function momDown(mood='sleep'){ mom.reset(); mom.mood(mood); mom.root.rotation.set(-Math.PI/2,Math.PI/2,0); mom.root.position.set(RX+4.6,0.9,-6.8); mom.armL.rotation.z=-0.8; mom.headG.rotation.y=-1.0; }
// camera presets: C = from my side over my shoulder, R = from his side looking at me
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(RX+x,y,z); camera.lookAt(RX+lx,ly,lz); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const M0={n:'MISSED 0',c:'#3bff8a'}, M1={n:'MISSED 1',c:'#ff4060'};

// 1 HOOK
sh(0,t=>{ room(1,'night'); place(me,1,3.2,'scared',-1.3); place(him,-1,1.7,'grin',0.3); palms(him); keyI=14;
  cam(lerp(50,38,ease(t/0.9)),1.8,5.2,9.5-t,0.2,4.3,-1); popText={s:"HE'S REAL", c:'#ff4060', t0:0, y:0.17, size:170, shake:t<0.4}; stickers=[{e:'🪞',x:0.2,y:0.29,s:150,t0:0.1},{e:'😱',x:0.82,y:0.31,s:140,t0:0.25}]; });
// 2 sis at a real mirror
sh(at(0,'your'),t=>{ dayMode(0,0); stand.visible=true; stand.position.set(0,0,-4); sis.reset(); sis.root.position.set(0.6,0,-0.4); sis.root.rotation.y=Math.PI-0.2; sis.mood('grin'); wave(sis,t,false);
  camera.fov=42; camera.position.set(3.2-t*0.5,4.6,8-t); camera.lookAt(0,3.4,-3); stickers=[{e:'👋',x:0.78,y:0.3,s:140,t0:0.1}]; });
// 3 real person — zoom on his face
sh(at(0,'real'),t=>{ room(1,'day'); place(him,-1,1.5,'smile'); him.headG.rotation.z=0.12*Math.sin(t*6); cam(26-5*Math.min(1,t/0.1),0.5,4.9,6.5-t*0.6,0,4.6,-1.5); popText={s:'REAL PERSON',c:'#40e0ff',t0:0,y:0.2,size:140}; });
// 4 copy — bully flexing at school
sh(at(1,'they'),t=>{ dayMode(SX,-5); stand.visible=true; stand.position.set(SX,0,-9); bully.reset(); bully.root.position.set(SX-1.6,0,-5); bully.root.rotation.y=Math.PI-0.25; bully.mood('grin'); const a=2.2+Math.sin(t*10)*0.3; bully.armL.rotation.set(0,0,-a); bully.armR.rotation.set(0,0,a);
  camera.fov=48; camera.position.set(SX+1.6,6.2,5.5-t*0.8); camera.lookAt(SX+0.2,4.4,-8); stickers=[{e:'💪',x:0.22,y:0.3,s:150,t0:0.05}]; });
// 5 every move you make
sh(at(1,'every'),t=>{ dayMode(0,0); stand.visible=true; stand.position.set(6,0,0); stand.rotation.y=-0.3; const k=kids[1]; k.reset(); k.root.position.set(4.0,0,3.4); k.mood('laugh'); k.root.rotation.y=Math.PI-0.3; dance(k,t); k.root.rotation.y=Math.PI-0.3;
  camera.fov=46; camera.position.set(6.4+t*0.4,5.6,12.5-t); camera.lookAt(5.5,3.8,0); popText={s:'COPY!',c:'#ffd23b',t0:0.02,y:0.2,size:190,shake:1}; stickers=[{e:'🕺',x:0.2,y:0.32,s:130,t0:0.15}]; });
// 6 if they ever stop
sh(PH[2],t=>{ room(1,'day'); sis.reset(); sis.mood('smile'); sis.root.position.set(RX-0.6,0,2.2); sis.root.rotation.y=Math.PI; wave(sis,t,false); sis2.reset(); sis2.root.position.set(RX-0.4,0,-2); sis2.mood('scared');
  cam(40,1.6,4.6,8-t*0.8,-0.3,3,-1.5); popText={s:'STOP?',c:'#ff4060',t0:at(2,'stop')-PH[2],y:0.2,size:190,shake:1}; stickers=[{e:'🛑',x:0.8,y:0.33,s:150,t0:at(2,'stop')-PH[2]}]; });
// 7 they disappear
sh(at(2,'they',1),t=>{ room(1,'day'); sis2.reset(); sis2.root.position.set(RX-0.2,0,-1.8); sis2.mood('scared'); const u=ease(t/0.7); alpha(sis2,1-u); dissolve(RX-0.2,-1.8,u*1.1,0.8);
  cam(34,0.6,3.6,6.5-t*0.7,-0.1,3,-1.8); stickers=[{e:'💨',x:0.78,y:0.3,s:140,t0:0.2}]; });
// 8 forever
sh(at(2,'forever'),t=>{ room(-1,'day'); sis.reset(); sis.mood('cry'); sis.root.position.set(RX,0,2); sis.root.rotation.y=Math.PI; sis.armL.rotation.x=sis.armR.rotation.x=-1.6; cam(32,-0.9,3.7,-5+t*0.7,0,3.1,2); popText={s:'FOREVER',c:'#ff4060',t0:0,y:0.2,size:180,shake:1}; stickers=[{e:'💔',x:0.8,y:0.32,s:140,t0:0.1}]; });
// 9 mine never missed
sh(PH[3],t=>{ room(1,'day'); place(him,-1,2.3,'grin'); wave(him,t,true); wave(him,t,false); him.root.position.y=Math.abs(Math.sin(t*9))*0.4; cam(44,0.8,4.8,7.6-t,0,4.4,-2); counter=M0; stickers=[{e:'👯',x:0.8,y:0.28,s:130,t0:0.1}]; });
// 10-13 danced / cried
sh(PH[4],t=>{ room(-1,'day'); place(me,1,2.3,'laugh'); dance(me,t); cam(40,-1.2,4.6,-6+t,0,3.9,2.3); counter=M0; stickers=[{e:'🎵',x:0.2,y:0.3,s:140,t0:0},{e:'🎶',x:0.8,y:0.36,s:130,t0:0.15}]; });
sh(at(4,'he'),t=>{ room(1,'day'); const d=at(4,'he')-PH[4]; place(me,1,2.3,'laugh'); dance(me,t+d); copy(me,him); him.mood('laugh'); me.root.position.x=900; cam(40,1.2,4.6,6-t,0,3.9,-2.3); counter=M0; stickers=[{e:'🕺',x:0.8,y:0.3,s:150,t0:0}]; });
sh(at(4,'i',1),t=>{ room(-1,'day'); place(me,1,1.9,'cry'); me.headG.rotation.x=0.2; me.armL.rotation.set(-2.2,0,0.5); cam(26,-0.8,4.4,-4.5+t*0.8,0,4.5,1.9); counter=M0; tint='rgba(40,80,200,0.15)'; stickers=[{e:'😭',x:0.8,y:0.29,s:140,t0:0.05}]; });
sh(at(4,'he',1),t=>{ room(1,'day'); place(him,-1,1.9,'cry'); him.headG.rotation.x=0.2; him.armR.rotation.set(-2.2,0,-0.5); cam(26,0.8,4.4,4.5-t*0.8,0,4.5,-1.9); counter=M0; tint='rgba(40,80,200,0.15)'; stickers=[{e:'💧',x:0.2,y:0.29,s:140,t0:0.05}]; });
// 14-16 growing up (side view, glass between us)
function sideView(t,sc,mA,mB,fov,y,d,ly){ room(-0.3,'day'); sun.position.set(RX+34,30,4); wallG.visible=false; [me,him].forEach(k=>k.root.scale.setScalar(sc)); place(me,1,1.75*sc+0.1,mA); place(him,-1,1.75*sc+0.1,mB); tablePhones[1].visible=tablePhones[-1].visible=true;
  camera.fov=fov; camera.position.set(RX+d,y,Math.sin(t*1.5)*1.2-0.5); camera.lookAt(RX,ly,0); }
sh(PH[5],t=>{ room(1,'day'); me.root.scale.setScalar(0.42); place(me,1,1.2,'grin',-0.5); wave(me,t,true); wave(me,t,false); me.root.position.y=Math.abs(Math.sin(t*12))*0.3; copy(me,him); him.mood('grin'); cam(36,1.2,3.6,6.8-t,-0.1,1.7,-0.6); popText={s:'AGE 3',c:'#ffd23b',t0:0,y:0.2,size:150}; stickers=[{e:'👶',x:0.8,y:0.32,s:130,t0:0.08}]; });
sh(at(5,'together'),t=>{ room(1,'day'); me.root.scale.setScalar(0.72); place(me,1,1.8,'grin',-0.5); dance(me,t); copy(me,him); him.mood('grin'); cam(40,1.5,4.4,8-t,0,2.9,-1); popText={s:'AGE 7',c:'#3bff8a',t0:0,y:0.2,size:150}; stickers=[{e:'🎈',x:0.2,y:0.32,s:130,t0:0.05}]; });
sh(at(5,'one'),t=>{ sideView(t,1,'smile','smile',48,4.4,8.5-t,3.5); palms(me); palms(him); popText={s:'1 INCH',c:'#40e0ff',t0:0.05,y:0.2,size:170}; stickers=[{e:'🖐️',x:0.8,y:0.3,s:130,t0:0.15}]; });
// 17 best friend
sh(PH[6],t=>{ sideView(t,1,'laugh','laugh',44,3.6,8-t,3.7); const b=Math.sin(t*14)*0.25; me.armL.rotation.set(-1.57+b,0,0); him.armR.rotation.set(-1.57+b,0,0); stickers=[{e:'🤜',x:0.3,y:0.28,s:140,t0:0.05},{e:'🤛',x:0.7,y:0.28,s:140,t0:0.05}]; popText={s:'BEST FRIEND',c:'#ffd23b',t0:0.25,y:0.18,size:130}; });
// 18 never said a word
sh(at(6,'and'),t=>{ room(1,'day'); place(him,-1,1.6,'default'); him.headG.rotation.y=Math.sin(t*3)*0.15; him.armR.rotation.set(-2.3,0,-0.6); cam(28,-0.8,4.8,6-t*0.8,0,4.4,-1.6); counter=M0; stickers=[{e:'🤫',x:0.78,y:0.3,s:150,t0:0.1}]; });
// 19 one night
sh(PH[7],t=>{ room(1,'night'); keyI=10; place(him,-1,2.3,'smile'); wave(him,t,true); cam(44,-0.8,4.8,7.4-t,-0.2,4.4,-2); counter=M0; stickers=[{e:'🌙',x:0.8,y:0.24,s:130,t0:0.02}]; });
// 20 he stopped
sh(at(7,'he'),t=>{ room(1,'night'); keyI=12; place(me,1,2.3,'scared',-1.9); place(him,-1,1.9,'scared',0.4); cam(36-6*Math.min(1,t/0.1),1.6,5,8.4-t*0.5,0.2,4.2,-1.5); counter=M1; tint='rgba(180,0,30,0.12)'; popText={s:'HE STOPPED',c:'#ff4060',t0:at(7,'stopped')-at(7,'he'),y:0.2,size:150,shake:1}; });
// 21 didn't disappear
sh(PH[8],t=>{ room(1,'night'); keyI=14; place(him,-1,1.7,'cry'); him.root.position.x+=nshake(t,0.03,40); cam(27,-0.9,4.7,5.8-t*0.9,0,4.5,-1.7); counter=M1; stickers=[{e:'❓',x:0.2,y:0.28,s:140,t0:0.1},{e:'❓',x:0.8,y:0.31,s:120,t0:0.3}]; });
// 22 banged on the glass
sh(at(8,'he',1),t=>{ room(1,'night'); keyI=14; place(him,-1,1.45,'shout'); const b=Math.sin(t*24)*0.45; him.armL.rotation.set(-2.1+b,0,0); him.armR.rotation.set(-2.1-b,0,0); cam(38,nshake(t,0.12,40)+0.8,3.6,7-t*0.6,0,4.1,-1.4); counter=M1; tint='rgba(180,0,30,0.12)'; popText={s:'BANG!',c:'#ffd23b',t0:0.2,y:0.2,size:210,shake:1}; stickers=[{e:'💥',x:0.25,y:0.42,s:150,t0:0.2},{e:'💥',x:0.75,y:0.4,s:150,t0:0.35}]; });
// 23 screaming — my face
sh(at(8,'screaming'),t=>{ room(-1,'night'); keyI=14; place(me,1,2.4,'scared'); me.root.position.z+=t*1.2; me.armL.rotation.z=-0.7; me.armR.rotation.z=0.7; cam(30,-0.8,4.8,-3.5,0,4.5,2.4); stickers=[{e:'😱',x:0.8,y:0.29,s:150,t0:0.05}]; });
// 24 help  25 please
sh(PH[9],t=>{ room(1,'night'); keyI=16; place(him,-1,1.3,'shout'); palms(him,Math.sin(t*30)*0.3); cam(22,nshake(t,0.07,40),4.6,5,0,4.5,-1.3); flash=t<0.07?0.5:0; tint='rgba(200,0,30,0.12)'; popText={s:'HELP!',c:'#ff4060',t0:0,y:0.2,size:240,shake:1}; });
sh(at(9,'please'),t=>{ room(1,'night'); keyI=14; place(him,-1,1.5,'cry'); palms(him); him.headG.rotation.x=0.15; cam(32,-1.6,3.2,5.5-t,0,4.2,-1.5); popText={s:'PLEASE!',c:'#ff6f91',t0:0,y:0.2,size:180,shake:1}; stickers=[{e:'🙏',x:0.8,y:0.33,s:140,t0:0.05}]; });
// 26 behind him  27 his mom on the floor
sh(PH[10],t=>{ room(1,'night'); keyI=12; place(him,-1,1.6,'cry',-1.7); him.root.rotation.y=-0.5; him.headG.rotation.y=0.5; momDown(); cam(40,lerp(0,1.2,t),5.2,6.8-t*1.5,lerp(-0.6,0.6,t),3.0,-5); stickers=[{e:'👉',x:0.25,y:0.3,s:140,t0:0.1}]; });
sh(at(10,'mom'),t=>{ room(1,'night'); keyI=16; momDown(); cam(38,0.4+t*0.3,5.4,0.6-t*1.1,-0.5,1.9,-6.8); tint='rgba(20,40,140,0.18)'; popText={s:'MOM?!',c:'#ff6f91',t0:0,y:0.2,size:200,shake:1}; stickers=[{e:'💔',x:0.8,y:0.33,s:140,t0:0.15}]; });
// 28 I turned around
sh(PH[11],t=>{ room(1,'night',true); keyI=14; place(me,1,2,'scared'); me.root.rotation.y=lerp(Math.PI,0,ease(t/0.45)); cam(34,1,4.9,9-t*1.2,0,4.3,2); stickers=[{e:'👀',x:0.8,y:0.28,s:140,t0:0.35}]; });
// 29 my room was empty
sh(at(11,'but'),t=>{ room(-1,'night',true); place(me,1,4,'scared'); me.root.rotation.y=0; me.root.position.x=RX-0.4; keyI=8; cam(56,1.2,6,-1+t*1.0,0,4.6,12); popText={s:'EMPTY',c:'#40e0ff',t0:at(11,'empty')-at(11,'but'),y:0.2,size:200,shake:1}; });
// 30 no mom 31 no door
sh(at(11,'no'),t=>{ room(1,'night',true); keyI=12; place(me,1,5,'cry'); me.root.rotation.y=Math.sin(t*9)*0.7; cam(28,0.4,5,11.5-t,0,4.5,5); popText={s:'NO MOM',c:'#ff6f91',t0:0,y:0.2,size:180}; });
sh(at(11,'no',1),t=>{ room(-1,'night',true); keyI=12; place(me,1,10,'scared',2.2); me.root.rotation.y=0; palms(me,Math.sin(t*20)*0.3); cam(44,0.5,5,3+t,2.2,4,12); popText={s:'NO DOOR',c:'#ff4060',t0:0,y:0.2,size:180,shake:1}; stickers=[{e:'🚪',x:0.22,y:0.32,s:140,t0:0.05},{e:'❌',x:0.22,y:0.32,s:130,t0:0.15}]; });
// 32 clock
sh(PH[12],t=>{ room(-1,'night',true); keyI=16; clocks[1][0].rotation.z=t*-9; clocks[1][1].rotation.z=t*-2; cam(34,lerp(-0.8,0.6,t),9,5.2+t*0.8,0.1,9.2,12.7); stickers=[{e:'🕰️',x:0.2,y:0.28,s:140,t0:0.05},{e:'↩️',x:0.8,y:0.31,s:130,t0:0.25}]; });
// 33 name backwards
sh(at(12,'even'),t=>{ room(-1,'night',true); keyI=16; cam(50-11*ease(t/0.9),-1.2+t*-0.4,6.2,4.6+t*0.6,-1.9,6.2,12.7); popText={s:'BACKWARDS?!',c:'#ff4060',t0:at(12,'backwards')-at(12,'even'),y:0.2,size:130,shake:1}; stickers=[{e:'🤯',x:0.8,y:0.32,s:140,t0:0.4}]; });
// 34 he wasn't my reflection
sh(PH[13],t=>{ room(1,'night',true); keyI=12; place(him,-1,1.7,'cry'); cam(30-6*ease(t),lerp(1,0.2,t),4.7,6.5,0,4.5,-1.7); popText={s:"NOT MINE",c:'#40e0ff',t0:0.3,y:0.2,size:150}; });
// 35 I was his — over HIS shoulder, I'm the one in the mirror
sh(PH[14],t=>{ room(-1,'night',true); keyI=16; place(him,-1,3.4,'cry',1.6); him.root.rotation.y=0; place(me,1,1.9,'scared',-0.2); flash=t<0.08?0.9:0; cam(lerp(40,48,ease(t/0.5)),-1.3,5.4,-9.5-t*0.8,-0.1,4.3,1); popText={s:'I WAS HIS',c:'#ff4060',t0:0,y:0.17,size:180,shake:1}; stickers=[{e:'🪞',x:0.22,y:0.3,s:140,t0:0.12}]; glow={x:0.5,y:0.42,r:420,a:0.22,c:'120,200,255'}; });
// 36 too scared to move
sh(PH[15],t=>{ room(1,'night',true); keyI=14; place(him,-1,1.7,'cry'); him.root.position.x+=nshake(t,0.05,45); him.armL.rotation.set(-1.9,0,0.35); him.armR.rotation.set(-1.9,0,-0.35); momDown(); cam(34,-1.2,4.9,6.6-t*0.8,0.1,4.1,-2); stickers=[{e:'🥶',x:0.8,y:0.29,s:140,t0:0.1}]; });
// 37 if I moved first
sh(at(15,'but'),t=>{ room(-1,'night',true); keyI=14; place(me,1,1.8,'sad'); me.headG.rotation.y=lerp(0,0.6,ease(t/0.4)); cam(28,0.9,4.8,-4.6+t*0.7,0,4.5,1.8); stickers=[{e:'☎️',x:0.2,y:0.3,s:140,t0:0.1},{e:'⚠️',x:0.8,y:0.3,s:130,t0:0.3}]; });
// 38 I'd be gone
sh(at(15,"i'd"),t=>{ room(-1,'night',true); keyI=14; place(me,1,2,'scared'); const f=0.35+0.3*Math.sin(t*22); alpha(me,f+0.2); dissolve(RX,2,t*0.8); cam(36,-1,4.6,-6+t,0,3.9,2); popText={s:'GONE',c:'#ff4060',t0:0.12,y:0.2,size:220,shake:1}; });
// 39 looked at his mom
sh(PH[16],t=>{ room(1,'night',true); keyI=14; momDown(); cam(34,-0.2,4.8,-1.6-t*0.6,-0.8,1.6,-6.8); tint='rgba(20,40,140,0.15)'; glow={x:0.5,y:0.45,r:500,a:0.15,c:'255,200,160'}; stickers=[{e:'🥺',x:0.8,y:0.3,s:140,t0:0.1}]; });
// 40 did it anyway
sh(at(16,'and'),t=>{ room(-1,'night',true); keyI=16; place(me,1,1.8,'determined'); cam(30-9*ease(t/0.6),0.5,4.5,-4.6,0,4.55,1.8); tint='rgba(255,160,0,0.08)'; popText={s:'DO IT!',c:'#ffd23b',t0:0.25,y:0.2,size:200,shake:1}; stickers=[{e:'🔥',x:0.2,y:0.33,s:140,t0:0.3}]; });
// 41 grabbed the phone
sh(PH[17],t=>{ room(1,'night',true); keyI=16; const g=ease(t/0.3); place(me,1,2.7,'determined',0.1); me.armL.rotation.set(lerp(0,-1.3,g),0,0); if(t>0.35){ phMe.visible=true; tablePhones[1].visible=false; me.armL.rotation.set(-1.6,0,0); } cam(56,0.2,4.8,-1.3+t*0.4,1.1,3.7,2); popText={s:'GRAB!',c:'#ffd23b',t0:0.3,y:0.2,size:200,shake:1}; });
// 42 his hand followed mine
sh(at(17,'and'),t=>{ sideView(t,1,'determined','scared',48,4.6,10-t,3.8); room(1,'night',false); sun.position.set(RX+34,30,4); keyI=16; const u=ease(t/0.5); me.armL.rotation.set(-1.75,0,0); him.armR.rotation.set(lerp(0,-1.75,u),0,0); phMe.visible=true; phHim.visible=u>0.3; tablePhones[1].visible=tablePhones[-1].visible=false; wallG.visible=false; stickers=[{e:'✨',x:0.5,y:0.3,s:150,t0:0.35}]; glow={x:0.5,y:0.45,r:380,a:0.2,c:'120,220,255'}; });
// 43-45 9 1 1
const call=(k,side,fl)=>t=>{ room(side,'night',true); keyI=16; place(k,-side,1.7,'shout'); const L=k===me; (L?k.armL:k.armR).rotation.set(-2.7,0,L?0.35:-0.35); (L?phMe:phHim).visible=true; tablePhones[1].visible=tablePhones[-1].visible=false; cam(27,side*0.7+nshake(t,0.05,40),4.7,side*(5-t*0.6),0,4.4,-side*1.7); flash=t<0.06?0.4:0; popText={s:fl,c:'#ff4060',t0:0,y:0.2,size:330,shake:1}; };
sh(PH[18],call(me,-1,'9')); sh(at(18,'one'),call(him,1,'1')); sh(at(18,'one',1),t=>{ call(me,-1,'1')(t); const a=0.85; alpha(me,a); dissolve(RX,1.7,t*0.5); });
// 46 ambulance
sh(PH[19],t=>{ dayMode(HX,0); scene.background=nightSky; scene.fog.color.set(0x0b1430); sun.color.set(0xa8bcff); sun.intensity=1.4; hemi.intensity=0.9; amb.position.set(HX-13+ease(t/0.9)*13,0,2); const on=Math.sin(t*28)>0; sirA.color.set(on?0xff4050:0x500008); sirB.color.set(on?0x001050:0x4080ff); sirL.color.set(on?0xff2030:0x2060ff); sirL.intensity=26; sirL.position.set(amb.position.x+3.6,8,5);
  camera.fov=52; camera.position.set(HX+17+nshake(t,0.06,30),5,21-t*1.5); camera.lookAt(HX+1,5,0); stickers=[{e:'🚑',x:0.2,y:0.28,s:150,t0:0.1},{e:'🚨',x:0.8,y:0.26,s:150,t0:0.2}]; });
// 47 mom opened her eyes
sh(at(19,'and'),t=>{ room(1,'night'); keyI=18; place(mom,-1,6,t>0.5?'smile':'sleep'); mom.root.position.y=-1.9; mom.legL.rotation.x=mom.legR.rotation.x=-1.57; mom.armR.rotation.set(-1.0,0,-0.6); him.reset(); him.mood('cry'); him.root.position.set(RX+1.7,-0.6,-5.6); him.root.rotation.y=-1.2; him.legL.rotation.x=-1.3; him.armR.rotation.set(-0.9,0,-0.2);
  medic.reset(); medic.mood('smile'); medic.root.position.set(RX-2.5,0,-7.5); medic.root.rotation.y=0.6; medic.armR.rotation.x=-0.9; cam(44,0.2,4.9,3.0-t*0.9,0.4,3.5,-6); stickers=[{e:'❤️',x:0.22,y:0.3,s:150,t0:0.5},{e:'🥹',x:0.8,y:0.27,s:140,t0:0.65}]; });
// 48 hands fade (my own eyes: my hands, him behind the glass)
sh(PH[20],t=>{ room(1,'night',true); keyI=12; place(me,1,2.6,'sad'); me.headG.visible=false; me.armL.rotation.set(-1.5,0,0.45); me.armR.rotation.set(-1.5,0,-0.45); me.armL.rotation.x+=Math.sin(t*9)*0.05; alpha(me,lerp(0.75,0.35,t)); dissolve(RX,0.6,0.15+t*0.5,0.8); place(him,-1,2.6,'cry'); cam(58,0,5.6,3.4,0,4.0,-0.6); stickers=[{e:'✋',x:0.2,y:0.26,s:130,t0:0.1},{e:'✨',x:0.8,y:0.3,s:130,t0:0.3}]; });
// 49 fade — smiling
sh(at(20,'started'),t=>{ room(-1,'night',true); keyI=16; place(me,1,2,'smile'); wave(me,t*0.6,true); const u=ease(t/0.62); alpha(me,lerp(0.5,0.0,u)); dissolve(RX,2,0.2+u*1.1); cam(34,0.4,4.6,-5.6-t*0.6,0,4.2,2); glow={x:0.5,y:0.42,r:520,a:0.25,c:'150,225,255'}; stickers=[{e:'🥺',x:0.8,y:0.3,s:130,t0:0.1}]; });
// 50 every morning, he waves
sh(PH[21],t=>{ room(1,'morning'); him.reset(); const u=Math.min(1,t/0.6); him.mood('smile'); him.root.position.set(RX,0,lerp(-6,-2,u)); if(u<1) walk(him,t,13,0.7); mom.reset(); mom.mood('smile'); mom.root.position.set(RX+2.9,0,-9); cam(44,-1,5.2,8.5-t,0.3,4,-2); stickers=[{e:'☀️',x:0.8,y:0.24,s:140,t0:0.05}]; });
sh(at(21,'he'),t=>{ room(1,'morning'); place(him,-1,1.8,'grin'); wave(him,t,true); cam(32,0.8,4.8,6.6-t*0.6,-0.1,4.4,-1.8); stickers=[{e:'👋',x:0.8,y:0.3,s:150,t0:0.1}]; });
// 52 nobody waves back — empty mirror
sh(PH[22],t=>{ room(-1,'morning'); place(him,-1,3.4,'sad',1.0); const w=Math.max(0,1-Math.max(0,t-0.35)*2.2); him.armL.rotation.set(0,0,-(0.1+w*(2.5+Math.sin(t*12)*0.3))); cam(44,-1.6,5.4,-10.5+t*0.8,0,4.2,0); });
// 53 a heart appears on the glass
sh(PH[22]+1.0,t=>{ room(-1,'morning'); drawGlass('heart',Math.min(1,t/0.75)); place(him,-1,3.0,'smile',2.5); him.headG.rotation.y=-0.4; cam(44,-0.7,5,-9+t*0.9,0.1,4.8,0); glow={x:0.5,y:0.42,r:420,a:0.2,c:'255,220,190'}; });

S.sort((a,b)=>a[0]-b[0]);
const B = S.map(s=>s[0]).concat([END]);
window.STARTS = B.slice(0,-1); window.DURS = B.slice(1).map((b,i)=>b-B[i]); window.TOTAL = END;
function caption(T){ for(const c of CAPS) if(T>=c.t0 && T<c.t1+0.05) return c; return null; }
function drawPop(e, x, y, size, age, rot=0, shake=0){
  const s = age<0 ? 0 : age<0.12 ? (age/0.12)*1.25 : age<0.22 ? 1.25-(age-0.12)/0.1*0.25 : 1;
  if(s<=0) return;
  ctx.save(); ctx.translate(x*W + (shake?nshake(age,6,50):0), y*H); ctx.rotate(rot + Math.sin(age*6)*0.06); ctx.scale(s,s);
  ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(e,0,0); ctx.restore();
}
function rrect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
window.renderAt = function(T){
  let i = 0; while(i<S.length-1 && T >= B[i+1]) i++;
  const t = T - B[i]; NOW = T;
  park(); stickers=[]; popText=null; tint=null; glow=null; counter=null; rew=0; ecg=null;
  animated.forEach(f=>f(T));
  S[i][1](t);
  if(keyI>0){ const d = new THREE.Vector3(); camera.getWorldDirection(d); key.position.copy(camera.position).addScaledVector(d, -1).add(new THREE.Vector3(2.5,2.5,0)); key.intensity = keyI; } else key.intensity = 0;
  camera.aspect = W/H; camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.4)'); ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
  if(tint){ ctx.fillStyle=tint; ctx.fillRect(0,0,W,H); }
  if(rew){ // VHS rewind look
    ctx.fillStyle='rgba(60,180,255,0.12)'; ctx.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=6){ ctx.fillStyle='rgba(0,0,0,0.12)'; ctx.fillRect(0,y,W,2); }
    for(let k=0;k<3;k++){ const y = ((T*900 + k*700) % (H+200)) - 100; ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(0,y,W,22+k*10); }
    if(Math.floor(T*4)%2===0){ ctx.save(); ctx.font='900 70px "Noto Sans","DejaVu Sans",sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.lineWidth=12; ctx.strokeStyle='#000'; ctx.strokeText('◀◀ REW', 60, H*0.86); ctx.fillStyle='#fff'; ctx.fillText('◀◀ REW', 60, H*0.86); ctx.restore(); }
  }
  if(glow){ const c=glow.c||'255,90,110'; const g = ctx.createRadialGradient(glow.x*W,glow.y*H,0,glow.x*W,glow.y*H,glow.r); g.addColorStop(0,`rgba(${c},${glow.a})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(ecg){ ctx.save(); const x0=W*0.5-330, y0=H*0.06, w=660, h=150; rrect(x0,y0,w,h,30); ctx.fillStyle='rgba(5,10,12,0.85)'; ctx.fill(); ctx.lineWidth=5; ctx.strokeStyle=ecg.alive?'#3bff8a':'#ff4060'; ctx.stroke();
    ctx.beginPath(); ctx.lineWidth=7; ctx.shadowColor=ctx.strokeStyle; ctx.shadowBlur=18;
    for(let k=0;k<=120;k++){ const u=k/120, x=x0+20+u*(w-40); let y=y0+h/2;
      if(ecg.alive){ const ph=((u*3 - T*1.5)%1+1)%1; if(ph>0.45&&ph<0.5) y-=55*(ph-0.45)/0.05; else if(ph>=0.5&&ph<0.55) y+=55-110*(ph-0.5)/0.05*0.7; }
      k?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); ctx.restore(); }
  stickers.forEach((s,j)=>drawPop(s.e, s.x, s.y, s.s, t - s.t0, (j%2?0.15:-0.12), s.shake));
  if(counter){
    const txt = String(counter.n); ctx.save(); ctx.translate(W*0.5, H*0.085);
    ctx.font = '900 96px "DejaVu Sans Mono",monospace'; const tw = ctx.measureText(txt).width + 150;
    rrect(-tw/2,-62,tw,124,40); ctx.fillStyle='rgba(5,8,18,0.82)'; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle=counter.c; ctx.stroke();
    ctx.font='70px "Noto Color Emoji"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(counter.e||'🪞', -tw/2+22, 4);
    ctx.font='900 96px "DejaVu Sans Mono",monospace'; ctx.shadowColor=counter.c; ctx.shadowBlur=24; ctx.fillStyle=counter.c; ctx.textAlign='right'; ctx.fillText(txt, tw/2-30, 6);
    ctx.restore();
  }
  if(popText){
    const age = t - popText.t0;
    if(age >= 0){
      const s = age<0.1 ? age/0.1*1.2 : age<0.2 ? 1.2-(age-0.1)*2 : 1;
      ctx.save(); ctx.translate(W/2 + (popText.shake?nshake(age,8,40):0), H*popText.y); ctx.rotate(-0.04); ctx.scale(s,s);
      let size = popText.size; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`;
      while(ctx.measureText(popText.s).width > W*0.9 && size > 40){ size -= 4; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; }
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      ctx.lineWidth = size*0.2; ctx.strokeStyle='#111'; ctx.strokeText(popText.s,0,0); ctx.fillStyle = popText.c; ctx.fillText(popText.s,0,0); ctx.restore();
    }
  }
  if(flash>0){ ctx.fillStyle=`rgba(255,255,255,${flash*0.9})`; ctx.fillRect(0,0,W,H); }
  const c = caption(T);
  if(c){
    const f = T - c.t0, pop = 1 + 0.2*Math.max(0, 1 - f*10);
    ctx.save(); ctx.translate(W/2, H*0.64); ctx.scale(pop,pop);
    let size = c.leo ? 120 : 100; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans",sans-serif`;
    while(ctx.measureText(c.w).width > W*0.86 && size>60){ size-=6; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans",sans-serif`; }
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
    ctx.lineWidth=18; ctx.strokeStyle='#000'; ctx.strokeText(c.w,0,0); ctx.fillStyle= c.leo ? '#7dff9e' : '#fff'; ctx.fillText(c.w,0,0); ctx.restore();
  }
  const fw = Math.max(0, (T - (END-0.5))/0.5);
  if(fw>0){ ctx.fillStyle=`rgba(255,255,255,${Math.min(1,fw)})`; ctx.fillRect(0,0,W,H); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
</script>
</body></html>
