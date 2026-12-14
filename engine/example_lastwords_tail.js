// ================= LAST WORDS =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
const nightSky = gradTex([[0,'#03050f'],[0.6,'#0b1640'],[1,'#1c2a5a']]);
const dawnSky = gradTex([[0,'#2b3a78'],[0.45,'#b8628a'],[0.8,'#ffb36b'],[1,'#ffe3a8']]);
function nightMode(cx,cz){
  scene.background = nightSky; scene.fog.color.set(0x0b1430); scene.fog.near=30; scene.fog.far=140;
  sun.color.set(0x8fa8ff); sun.intensity = 0.7; sun.position.set(cx-30,40,cz+25); sun.target.position.set(cx,0,cz); sun.target.updateMatrixWorld();
  hemi.color.set(0x5a6aa0); hemi.groundColor.set(0x1a1420); hemi.intensity = 0.95; sun.intensity = 1.3; keyI = 32;
}
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }
function dawnMode(cx,cz){ setSun(cx,cz,true); scene.background = dawnSky; scene.fog.color.set(0xe0a08a); }

// ---- fire / smoke ----
const fires = [];
function makeFire(spots, light){
  const g = new THREE.Group(); scene.add(g); const fl = [];
  const outer = new THREE.MeshBasicMaterial({color:0xff5a1a, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending, depthWrite:false});
  const inner = new THREE.MeshBasicMaterial({color:0xffd24a, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending, depthWrite:false});
  const geo = new THREE.ConeGeometry(0.6,2,6); geo.translate(0,1,0);
  spots.forEach(([x,y,z,s])=>{ for(let k=0;k<3;k++){
    const m = new THREE.Mesh(geo, k===2?inner:outer); const sx = x+(rnd()-0.5)*s, sz = z+(rnd()-0.5)*s*0.4;
    m.position.set(sx,y,sz); g.add(m); fl.push({m, s:s*(k===2?0.55:0.8+rnd()*0.5), ph:rnd()*9, x:sx}); } });
  const L = new THREE.PointLight(0xff7a2a, 0, 70, 1.4); L.position.set(...light); scene.add(L);
  const f = {g, fl, L, base:0, update(t){ fl.forEach(o=>{ o.m.scale.set(o.s*(1+0.2*Math.sin(t*9+o.ph)), o.s*(1+0.4*Math.sin(t*13+o.ph)), o.s); o.m.position.x = o.x + Math.sin(t*5+o.ph)*0.1*o.s; }); L.intensity = f.base*(0.85+0.15*Math.sin(t*17)+0.1*Math.sin(t*7)); },
    on(I){ g.visible=true; f.base=I; }, off(){ g.visible=false; f.base=0; L.intensity=0; } };
  f.off(); fires.push(f); return f;
}
const smokeGeo = new THREE.IcosahedronGeometry(1,1);
function makeSmoke(x,y,z,spread,n,H,size){
  const g = new THREE.Group(); scene.add(g); const ps=[];
  for(let i=0;i<n;i++){ const m = new THREE.Mesh(smokeGeo, new THREE.MeshStandardMaterial({color:0x2c2c30, roughness:1, transparent:true, opacity:0.55, depthWrite:false}));
    g.add(m); ps.push({m, ox:(rnd()-0.5)*spread, oz:(rnd()-0.5)*spread*0.5, ph:rnd(), sp:0.15+rnd()*0.15}); }
  const sm = {g, update(t){ ps.forEach(p=>{ const u = (t*p.sp + p.ph)%1; p.m.position.set(x+p.ox+u*2, y+u*H, z+p.oz); p.m.scale.setScalar(size*(0.5+u*1.5)); p.m.material.opacity = 0.55*(1-u); }); }, on(){g.visible=true;}, off(){g.visible=false;} };
  sm.off(); return sm;
}

// ---- HOME exterior (x=-150) ----
const HX=-150, HZ=-20;
grass(HX,0,90,80,5000,(x,z)=>z<HZ+8 && Math.abs(x-HX)<14);
const homeWin = new THREE.MeshStandardMaterial({color:0x223344, roughness:0.2, emissive:0x000000});
{
  const wm = new THREE.MeshStandardMaterial({map:noiseTex('#c9d6e6',0.06,128,4), roughness:0.95});
  box(26,11,14, wm, HX,5.5,HZ);
  for(let y=1;y<11;y+=1.0) box(26.1,0.07,14.1, std(0xaebccc,0.9), HX,y,HZ);
  const rm = std(0x3b3f4a,0.8);
  const r1 = box(28,0.8,8.6, rm, HX,13.1,HZ-3.4); r1.rotation.x=0.62; const r2 = box(28,0.8,8.6, rm, HX,13.1,HZ+3.4); r2.rotation.x=-0.62;
  box(26,4,0.2, wm, HX,12,HZ+6.4).visible=false;
  for(const [wx,wy] of [[-8,7.2],[8,7.2],[-8,3.2],[8,3.2]]){ box(4.6,3.6,0.2, std(0xffffff,0.6), HX+wx,wy,HZ+7.02); const w = new THREE.Mesh(new THREE.PlaneGeometry(4,3), homeWin); w.position.set(HX+wx,wy,HZ+7.15); scene.add(w); }
  box(3.6,7,0.3, std(0x6b3b2a,0.7), HX,3.5,HZ+7.05);
  box(8,0.4,4, std(0x8a8a8a,0.9), HX,0.2,HZ+9);
  tree(HX-24,HZ-6,1.5); tree(HX+25,HZ-4,1.6); tree(HX-40,HZ+25,1.4); tree(HX+38,HZ+28,1.7);
  // mailbox + fence
  box(0.3,3,0.3, std(0x555555,0.5), HX+9,1.5,HZ+20); box(1.4,1,2, std(0x2f6fd0,0.5), HX+9,3.4,HZ+20);
}
const moon = new THREE.Mesh(new THREE.SphereGeometry(5,24,16), new THREE.MeshBasicMaterial({color:0xf4f1de, fog:false}));
moon.position.set(HX-40,70,HZ-120); scene.add(moon);
const houseFire = makeFire([[HX-8,8.8,HZ+7.4,2.4],[HX+8,8.8,HZ+7.4,2.4],[HX-8,4.8,HZ+7.4,2.2],[HX+8,4.8,HZ+7.4,2.0],[HX-6,14.5,HZ,3.5],[HX+4,15,HZ-1,4],[HX+11,14,HZ+1,3]], [HX,8,HZ+12]);
const houseSmoke = makeSmoke(HX,16,HZ,16,26,22,3.2);

// ---- BEDROOM (x=-300) ----
const BX=-300, BZ=0;
{
  const wood = new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(6,6);
  box(16,0.2,16, wood, BX,0.1,BZ);
  const wall = new THREE.MeshStandardMaterial({map:noiseTex('#7d8fb8',0.05,128,4), roughness:0.95});
  box(16,10,0.4, wall, BX,5,BZ-8); box(0.4,10,16, wall, BX+8,5,BZ);
  box(0.4,10,7, wall, BX-8,5,BZ-4.5); box(0.4,10,6, wall, BX-8,5,BZ+5); box(0.4,3,3, wall, BX-8,8.5,BZ+0.5);
  box(16,0.4,16, wall, BX,10.2,BZ);
  box(4.6,3.6,0.2, std(0xffffff,0.6), BX+3,6.2,BZ-7.75);
  const nw = new THREE.Mesh(new THREE.PlaneGeometry(4,3), new THREE.MeshBasicMaterial({color:0x1a2a5a})); nw.position.set(BX+3,6.2,BZ-7.6); scene.add(nw);
  box(5,1.2,8, std(0x8a5a3a,0.8), BX+3.5,0.6,BZ-3.5);
  box(4.8,0.6,7.8, std(0xf0f0f0,0.9), BX+3.5,1.5,BZ-3.5);
  box(3,0.5,1.4, std(0xffffff,0.9), BX+3.5,2.05,BZ-6.6);
  box(1.6,2,1.6, std(0x9a6a4a,0.8), BX-5.5,1,BZ-6.4); // nightstand
  box(0.8,0.8,0.8, std(0xffd27a,0.4), BX-5.5,2.4,BZ-6.4);
  // poster
  box(3,4,0.1, std(0xff8c1a,0.7), BX-1.5,6,BZ-7.75);
  // hallway behind door
  box(12,0.2,12, wood, BX-14.5,0.1,BZ+0.5); box(0.4,10,12, wall, BX-20.5,5,BZ+0.5);
}
const blanket = box(4.9,0.35,4.8, std(0x2f6fd0,0.9), BX+3.5,2.95,BZ-2.4);
const roomFire = makeFire([[BX-15,0.2,BZ-1,2.6],[BX-17,0.2,BZ+2,3],[BX-13,0.2,BZ+3.5,2.2]], [BX-10,5,BZ+0.5]);
const roomSmoke = makeSmoke(BX-6,7,BZ,10,18,3,1.8);
const doorSmoke = makeSmoke(BX-7.6,0.3,BZ+0.5,2.6,12,1.5,0.7);

// ---- ARM stage (x=300) ----
const AX=300, AZ=0;
const digitCanvas = document.createElement('canvas'); digitCanvas.width=512; digitCanvas.height=256;
const digitTex = new THREE.CanvasTexture(digitCanvas); digitTex.colorSpace = THREE.SRGBColorSpace;
function drawDigits(n, col){
  const g = digitCanvas.getContext('2d'); g.fillStyle='#05070d'; g.fillRect(0,0,512,256);
  g.strokeStyle=col; g.lineWidth=8; g.strokeRect(10,10,492,236);
  const s = n.toLocaleString('en-US'); let fs = 170; g.font=`900 ${fs}px "DejaVu Sans Mono",monospace`;
  while(g.measureText(s).width>470 && fs>40){ fs-=6; g.font=`900 ${fs}px "DejaVu Sans Mono",monospace`; }
  g.textAlign='center'; g.textBaseline='middle'; g.shadowColor=col; g.shadowBlur=30; g.fillStyle=col; g.fillText(s,256,134);
  digitTex.needsUpdate = true;
}
{
  box(80,40,1, new THREE.MeshBasicMaterial({color:0x070a16}), AX,10,AZ-12);
  const skinA = std(new THREE.Color('#f2c9a0'),0.8);
  const arm = new THREE.Group(); arm.position.set(AX,-1.5,AZ); arm.rotation.set(-1.22,0,0.1); scene.add(arm);
  box(3.4,2.6,14, skinA, 0,0,0, arm); box(3.7,2.9,4, std(0x3bbf6b,0.85), 0,0,-7.5, arm);
  box(3.6,2.2,3, skinA, 0,0.1,8.2, arm);
  for(const fx of [-1.2,-0.4,0.4,1.2]) box(0.7,0.8,2.2, skinA, fx,-0.4,10.6, arm); box(0.8,0.8,1.6, skinA, -1.9,-0.6,8.8, arm);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(3.0,1.5), new THREE.MeshBasicMaterial({map:digitTex}));
  plate.rotation.x = Math.PI/2; plate.position.set(0,-1.32,5.4); arm.add(plate);
}
const armGlow = new THREE.PointLight(0x40e0ff, 0, 25, 1.3); armGlow.position.set(AX,4,AZ+5); scene.add(armGlow);

// ---- cast ----
const leo = kid({shirt:0x3bbf6b, pants:0x34405a, hair:0x6a3a1a, scale:0.74});
const mom = kid({shirt:0xff6f91, pants:0x3a3a5a, hair:0x2a1a12, hairStyle:'long', scale:1.2});
const leoCanvas = document.createElement('canvas'); leoCanvas.width=128; leoCanvas.height=64;
const leoTex = new THREE.CanvasTexture(leoCanvas); leoTex.colorSpace = THREE.SRGBColorSpace;
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85,0.42), new THREE.MeshBasicMaterial({map:leoTex})); p.position.set(0,-1.15,0.52); leo.armL.add(p); }
let leoN = -1;
function setLeo(n){ if(n===leoN) return; leoN=n; const g=leoCanvas.getContext('2d'); g.fillStyle='#05070d'; g.fillRect(0,0,128,64);
  g.fillStyle = n<=3 ? '#ff4060' : '#40e0ff'; g.font='900 48px "DejaVu Sans Mono",monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,34); leoTex.needsUpdate = true; }
setLeo(10);
const ALL = [max,sis,bully,leo,mom,...kids];
const key = new THREE.PointLight(0xffb070, 0, 45, 1.2); scene.add(key); let keyI = 0;
function park(){
  ALL.forEach(k=>{ k.root.position.set(900,0,0); });
  dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0;
  keyI = 0; fires.forEach(f=>f.off()); [houseSmoke, roomSmoke, doorSmoke].forEach(s=>s.off()); homeWin.emissive.set(0x000000); armGlow.intensity=0;
}
// overlays
let stickers=[], popText=null, tint=null, glow=null, counter=null;

// --- scene helpers ---
function schoolCrowd(t, laughAt){
  dayMode(SX,-5);
  const Pk=[[SX-3,-4,0.5],[SX+3,-3,-0.5],[SX-6,-8,0.3],[SX+5.5,-8.5,-0.4]];
  kids.forEach((k,i)=>{ k.reset(); k.root.position.set(Pk[i][0],0,Pk[i][1]); k.root.rotation.y=Pk[i][2]; k.mood(laughAt?'laugh':(i%2?'grin':'smile')); idle(k,t,i);
    if(laughAt){ k.root.position.y=Math.abs(Math.sin(t*10+i))*0.25; k.armL.rotation.set(-0.7,0,0.5); k.armR.rotation.set(-0.7,0,-0.5); }
    else { k.armR.rotation.x = -0.6 + Math.sin(t*6+i)*0.4; } });
}
function bedroom(night=true){ nightMode(BX,BZ); hemi.intensity=0.55; }
function maxInBed(t, mood, sit=0){
  max.reset(); max.mood(mood); max.root.rotation.x = lerp(-Math.PI/2, 0, sit);
  max.root.position.set(BX+3.5, lerp(2.3, 1.8, sit), lerp(BZ-1.4, BZ-3.6, sit));
  if(sit>0.5){ max.legL.rotation.x=-1.5; max.legR.rotation.x=-1.5; max.root.position.y = 0.0+1.8-0.2; }
}
function exterior(t, burning=true){
  nightMode(HX,HZ);
  if(burning){ houseFire.on(260); houseSmoke.on(); homeWin.emissive.set(0xff6a1a); homeWin.emissiveIntensity = 1.2+0.3*Math.sin(t*15); }
}
function arm(t, n, col, glowI=60){ nightMode(AX,AZ); keyI = 0; scene.background = new THREE.Color(0x05070f); hemi.intensity=0.8; sun.intensity=1.6; drawDigits(n,col); armGlow.color.set(col); armGlow.intensity=glowI; }

const W0 = CAPS.filter(c=>c.leo);  // Leo's 10 words
const S = [];  // [start, fn]
const sh = (t0, f)=>S.push([t0,f]);

// 1 HOOK — wrist counter rolling
sh(0, t=>{ const n = Math.floor(Math.min(1,t/0.8)**2*2480000) + 1; arm(t, n, '#40e0ff');
  camera.fov=lerp(52,40,ease(t/1.0)); camera.position.set(AX+1.5, 5.5, AZ+16); camera.lookAt(AX+0.4,3.6,AZ);
  popText={s:'WORDS LEFT:', c:'#40e0ff', t0:0.05, y:0.2, size:120}; stickers=[{e:'🗣️',x:0.18,y:0.75,s:140,t0:0.3}]; });
// 2 crowd chatting
sh(1.1, t=>{ schoolCrowd(t,false); camera.fov=56; camera.position.set(SX+lerp(-6,4,t/1.2),6,9); camera.lookAt(SX,4,-6);
  stickers=[{e:'💬',x:0.25,y:0.3,s:120,t0:0},{e:'💬',x:0.72,y:0.26,s:130,t0:0.2},{e:'💬',x:0.5,y:0.38,s:100,t0:0.4}]; });
// 3 talking kid, counter going down
sh(PH[1], t=>{ schoolCrowd(t,false); const k=kids[1]; k.mood('grin'); camera.fov=36; camera.position.set(SX+3-4.2+t*0.3,5.2,-3+5.6-t*0.5); camera.lookAt(SX+3,4.6,-3);
  counter={n: 2481302 - Math.floor(t*37), c:'#40e0ff'}; stickers=[{e:'💬',x:0.75,y:0.3,s:140,t0:0.05}]; });
// 4 Ever. zoom punch on wrist
sh(PH[1]+0.95, t=>{ arm(t, 2481267, '#ffcc33'); const z=1-0.45*Math.min(1,t/0.1); camera.fov=40*z; camera.position.set(AX+1.5, 5.5, AZ+16); camera.lookAt(AX+0.4,3.6,AZ);
  stickers=[{e:'⚠️',x:0.78,y:0.27,s:170,t0:0}]; });
// 5 millions — party chatter
sh(PH[2], t=>{ dayMode(0,0); const Pk=[[-3,-1,0.4],[2.5,-2,-0.4],[-1,-5,0.1],[4.5,-6,-0.3]];
  kids.forEach((k,i)=>{ k.reset(); k.root.position.set(Pk[i][0],0,Pk[i][1]); k.root.rotation.y=Pk[i][2]; k.mood('grin'); idle(k,t,i); k.armR.rotation.x=-0.5+Math.sin(t*7+i)*0.5; });
  camera.fov=56; camera.position.set(lerp(-3,3,t),5.5,9-t); camera.lookAt(0.5,4,-3);
  popText={s:'MILLIONS', c:'#3bff8a', t0:0.1, y:0.2, size:150}; stickers=[{e:'🤑',x:0.2,y:0.32,s:130,t0:0.2},{e:'💬',x:0.8,y:0.36,s:120,t0:0.35}]; });
// 6 Leo intro
sh(PH[3], t=>{ dayMode(0,0); leo.reset(); leo.root.position.set(0,0,3); leo.root.rotation.y=-0.2; leo.mood('smile'); idle(leo,t,0); setLeo(10);
  camera.fov=34; camera.position.set(-1.2, 3.6, 3+6.2-t*0.8); camera.lookAt(0,3.2,3);
  popText={s:'LEO', c:'#3bbf6b', t0:0.05, y:0.2, size:200}; stickers=[{e:'👦',x:0.8,y:0.3,s:130,t0:0.2}]; });
// 7 He got ten — wrist 10 red
sh(PH[4], t=>{ arm(t, 10, '#ff4060', 90); const z=1-0.45*Math.min(1,t/0.1); camera.fov=40*z; camera.position.set(AX+1.5, 5.5, AZ+16); camera.lookAt(AX+0.4,3.6,AZ);
  stickers=[{e:'😱',x:0.8,y:0.25,s:150,t0:0.15}]; });
// 8 Just ten — Max shocked
sh(PH[4]+0.55, t=>{ dayMode(0,0); max.reset(); max.root.position.set(0,0,3); max.root.rotation.y=0.2; max.mood('scared'); max.armL.rotation.z=-0.6; max.armR.rotation.z=0.6;
  camera.fov=32; camera.position.set(1.4+nshake(t,0.03),5,3+7-t*1.2); camera.lookAt(0.2,4.6,3);
  stickers=[{e:'❗',x:0.75,y:0.27,s:160,t0:0},{e:'🔟',x:0.25,y:0.3,s:130,t0:0.15}]; });
// 9 never talked — Leo alone on bench
sh(PH[5], t=>{ schoolCrowd(t,false); kids.forEach(k=>k.root.position.x+=0); leo.reset(); leo.root.position.set(SX-18,0,-18.2); leo.root.rotation.y=0; leo.mood('sad');
  leo.root.position.y = 1.0; leo.legL.rotation.x=-1.5; leo.legR.rotation.x=-1.5; leo.headG.rotation.x=0.3; setLeo(10);
  camera.fov=40; camera.position.set(SX-18+2-t, 4.5, -18+8-t*0.6); camera.lookAt(SX-18,2.8,-18.5);
  stickers=[{e:'🤐',x:0.72,y:0.3,s:150,t0:0.1}]; });
// 10 kids laughing at him
sh(PH[6], t=>{ schoolCrowd(t,true); kids[0].armR.rotation.set(-1.6,0,0); kids[2].armL.rotation.set(-1.6,0,0);
  leo.reset(); leo.root.position.set(SX,0,2); leo.root.rotation.y=Math.PI; leo.mood('sad');
  camera.fov=52; camera.position.set(SX+1.5+nshake(t,0.05,40),5.2,9.5-t); camera.lookAt(SX,3.8,-5);
  stickers=[{e:'😂',x:0.2,y:0.27,s:140,t0:0},{e:'👉',x:0.78,y:0.33,s:140,t0:0.15},{e:'🤣',x:0.55,y:0.2,s:120,t0:0.35}]; });
// 11 called him a freak — Leo close, head down
sh(PH[6]+0.85, t=>{ schoolCrowd(t,true); leo.reset(); leo.root.position.set(SX,0,2); leo.root.rotation.y=0.1; leo.mood('cry'); leo.headG.rotation.x=0.35; setLeo(10);
  camera.fov=30; camera.position.set(SX+0.8,3.2,2+6.5-t*0.6); camera.lookAt(SX,3.3,2);
  popText={s:'FREAK', c:'#ff4060', t0:0.25, y:0.2, size:170, shake:1}; stickers=[{e:'😢',x:0.78,y:0.33,s:130,t0:0.1}]; });
// 12 birthday — Leo silent with cake
sh(PH[7], t=>{ dayMode(0,0); leo.reset(); leo.root.position.set(0.8,0,-8.6); leo.root.rotation.y=0.1; leo.mood('default'); setLeo(10);
  const Pk=[[-3.8,-14.2,0.3],[3.8,-14.0,-0.3],[-6,-12,0.6]]; [kids[0],kids[1],kids[3]].forEach((k,i)=>{ k.reset(); k.root.position.set(Pk[i][0],0,Pk[i][1]); k.root.rotation.y=Pk[i][2]; k.mood('grin'); k.armL.rotation.z=-2.5; k.armR.rotation.z=2.5+Math.sin(t*9)*0.3; });
  camera.fov=46; camera.position.set(1.8,4.3,-1.2-t*0.6); camera.lookAt(0.6,3.9,-11);
  stickers=[{e:'🎂',x:0.2,y:0.3,s:140,t0:0.05},{e:'🤐',x:0.8,y:0.36,s:120,t0:0.3}]; });
// 13 I begged him — Max kneeling
sh(PH[8], t=>{ dayMode(0,0); leo.reset(); leo.root.position.set(0,0,0); leo.root.rotation.y=Math.PI/2; leo.mood('default'); setLeo(10);
  max.reset(); max.root.position.set(3.3,-1.2,0); max.root.rotation.y=-Math.PI/2; max.mood('sad'); max.legL.rotation.x=-1.4; max.legR.rotation.x=0.2;
  max.armL.rotation.set(-1.6+Math.sin(t*8)*0.15,0,0.3); max.armR.rotation.set(-1.6+Math.sin(t*8)*0.15,0,-0.3);
  camera.fov=44; camera.position.set(1.7, 3.2, 8.5-t*0.8); camera.lookAt(1.6,2.8,0);
  stickers=[{e:'🙏',x:0.75,y:0.3,s:150,t0:0.1}]; });
// 14 say my name — Leo looks away
sh(PH[8]+0.9, t=>{ dayMode(0,0); leo.reset(); leo.root.position.set(0,0,0); leo.root.rotation.y=Math.PI/2; leo.headG.rotation.y=lerp(0,-1.0,ease(t/0.4)); leo.mood('sad'); setLeo(10);
  camera.fov=30; camera.position.set(5.5,3.2,2.2); camera.lookAt(0,3.1,0);
  stickers=[{e:'❓',x:0.25,y:0.28,s:150,t0:0.05}]; });
// 15 hated me — Max close-up, red tint
sh(PH[9], t=>{ dayMode(0,0); max.reset(); max.root.position.set(0,0,0); max.root.rotation.y=0.3; max.mood('angry');
  camera.fov=30; camera.position.set(1.6,4.9,6.5-t*1.0); camera.lookAt(0,4.6,0); tint='rgba(180,0,30,0.18)';
  stickers=[{e:'💔',x:0.78,y:0.27,s:160,t0:0.1}]; });
// 16 one night I woke up — bedroom
sh(PH[10], t=>{ bedroom(); maxInBed(t, t<0.35?'sleep':'scared'); roomSmoke.on();
  camera.fov=48; camera.position.set(BX+3.5, 10-t*0.6, BZ+2.5); camera.lookAt(BX+3.5,2.4,BZ-3.2);
  stickers= t>0.35 ? [{e:'👀',x:0.75,y:0.28,s:140,t0:0.35}] : [{e:'💤',x:0.7,y:0.3,s:120,t0:0}]; });
// 17 smoke under door
sh(PH[10]+0.85, t=>{ bedroom(); doorSmoke.on(); roomFire.on(60);
  camera.fov=44; camera.position.set(BX-4.5,1.2,BZ+5.5-t*0.6); camera.lookAt(BX-7.8,0.8,BZ+0.5);
  stickers=[{e:'⚠️',x:0.75,y:0.27,s:160,t0:0.1}]; tint='rgba(255,90,20,0.08)'; });
// 18 house on fire
sh(PH[11], t=>{ exterior(t); camera.fov=58; camera.position.set(HX+nshake(t,0.12,30), 4+t*0.5, HZ+38-t*1.5); camera.lookAt(HX,8,HZ);
  stickers=[{e:'🔥',x:0.18,y:0.3,s:150,t0:0},{e:'🔥',x:0.82,y:0.36,s:130,t0:0.15},{e:'😨',x:0.5,y:0.22,s:120,t0:0.35}]; });
// 19 Leo at my door
sh(PH[12], t=>{ bedroom(); roomFire.on(140); roomSmoke.on(); doorSmoke.on(); maxInBed(t,'sleep');
  leo.reset(); leo.root.position.set(BX-8.6,0,BZ+0.5); leo.root.rotation.y=Math.PI/2; leo.mood('scared'); setLeo(10);
  camera.fov=46; camera.position.set(BX+4,4.5,BZ+9-t*0.8); camera.lookAt(BX-6,3,BZ);
  stickers=[{e:'🔥',x:0.2,y:0.4,s:120,t0:0.1}]; });
// 20 shaking me
sh(PH[12]+0.9, t=>{ bedroom(); roomFire.on(140); roomSmoke.on(); maxInBed(t, t<0.3?'sleep':'scared');
  max.root.position.x += nshake(t,0.12,35);
  leo.reset(); leo.root.position.set(BX+0.4,0,BZ-2.2); leo.root.rotation.y=Math.PI/2; leo.mood('scared'); leo.armL.rotation.x=-1.5+Math.sin(t*30)*0.3; leo.armR.rotation.x=-1.5-Math.sin(t*30)*0.3; setLeo(10);
  camera.fov=46; camera.position.set(BX+0.2+nshake(t,0.1,40),7.5,BZ+5); camera.lookAt(BX+1.8,2.4,BZ-2.4);
  stickers=[{e:'😫',x:0.78,y:0.3,s:130,t0:0.1}]; });
// 21 And then... he spoke — Leo face, glow
sh(PH[13], t=>{ bedroom(); roomFire.on(160); roomSmoke.on(); leo.reset(); leo.root.position.set(BX,0,BZ-1); leo.root.rotation.y=0.2; leo.mood('determined'); setLeo(10);
  camera.fov=24; camera.position.set(BX+0.8,2.9,BZ-1+7-t*1.2); camera.lookAt(BX,2.95,BZ-1);
  glow={x:0.5,y:0.42,r:300+t*200,a:0.2+t*0.3}; counter={n:10,c:'#40e0ff'}; });
// 22-25 Leo's words: Wake up / Fire / Get Mom / Go — each cut
const leoShot = (t, n, word, cam, extra)=>{ bedroom(); roomFire.on(180); roomSmoke.on(); doorSmoke.on();
  leo.reset(); leo.root.position.set(BX,0,BZ-1); leo.root.rotation.y=cam.ry||0.2; leo.mood('shout'); setLeo(n);
  leo.armL.rotation.z=-0.4; leo.armR.rotation.z=0.4;
  camera.fov=cam.fov; camera.position.set(BX+cam.x+nshake(t,0.06,40), cam.y, BZ-1+cam.z-t*0.8); camera.lookAt(BX+(cam.lx||0), cam.ly, BZ-1);
  counter={n, c: n<=3?'#ff4060':'#40e0ff'}; if(extra) extra(t); };
sh(W0[0].t0, t=>{ leoShot(t, t<W0[1].t0-W0[0].t0?9:8, '', {fov:26,x:0.6,y:3.0,z:6.5,ly:3.0});
  popText={s:'WAKE UP!', c:'#ffd23b', t0:0.02, y:0.22, size:170, shake:1}; });
sh(W0[2].t0, t=>{ exterior(t); counter={n:7,c:'#40e0ff'}; camera.fov=52; camera.position.set(HX-6+nshake(t,0.2,40),3,HZ+26-t*2); camera.lookAt(HX,9,HZ);
  flash = t<0.12?0.6:0; popText={s:'FIRE!', c:'#ff5a1a', t0:0.0, y:0.22, size:210, shake:1}; stickers=[{e:'🔥',x:0.2,y:0.4,s:150,t0:0}]; });
sh(W0[3].t0, t=>{ leoShot(t, t<W0[4].t0-W0[3].t0?6:5, '', {fov:40,x:3.5,y:4,z:6,ly:3.2,ry:0.8}, ()=>{ leo.armR.rotation.set(-1.6,0,0); });
  popText={s:'GET MOM!', c:'#ff6f91', t0:0.02, y:0.22, size:170, shake:1}; stickers=[{e:'👩',x:0.8,y:0.36,s:130,t0:0.1}]; });
sh(W0[5].t0, t=>{ bedroom(); roomFire.on(180); roomSmoke.on(); maxInBed(t,'scared', ease(t/0.25)); max.root.position.y = 1.6;
  leo.reset(); leo.root.position.set(BX+0.4,0,BZ-2.2); leo.root.rotation.y=Math.PI/2; leo.mood('shout'); setLeo(4); leo.armR.rotation.set(-1.6,0,0);
  camera.fov=50; camera.position.set(BX+1+nshake(t,0.12,40),5,BZ+7); camera.lookAt(BX+2,2.8,BZ-2.5);
  counter={n:4,c:'#40e0ff'}; popText={s:'GO!', c:'#3bff8a', t0:0.0, y:0.22, size:230, shake:1}; });
// 26 we ran outside
sh(PH[15], t=>{ exterior(t); const u = t*5.5;
  max.reset(); max.root.position.set(HX-1.5, 0, HZ+8.5+u); max.root.rotation.y=0; max.mood('scared'); walk(max,t,13,0.9);
  leo.reset(); leo.root.position.set(HX+1.5, 0, HZ+8+u); leo.root.rotation.y=0; leo.mood('scared'); walk(leo,t,14,0.9); setLeo(4);
  camera.fov=50; camera.position.set(HX+5, 3.5, HZ+30); camera.lookAt(HX, 5, HZ+8+u);
  stickers=[{e:'🏃',x:0.2,y:0.3,s:140,t0:0.05},{e:'💨',x:0.78,y:0.62,s:120,t0:0.2}]; });
// 27 Mom was safe — hug
sh(PH[15]+0.75, t=>{ exterior(t); mom.reset(); mom.root.position.set(HX,0,HZ+24); mom.root.rotation.y=Math.PI; mom.mood('cry'); mom.armL.rotation.set(-1.3,0,0.5); mom.armR.rotation.set(-1.3,0,-0.5);
  max.reset(); max.root.position.set(HX-1.2,0,HZ+22); max.mood('cry'); max.armL.rotation.set(-1.2,0,0); max.armR.rotation.set(-1.2,0,0);
  leo.reset(); leo.root.position.set(HX+1.3,0,HZ+22.4); leo.mood('sad'); setLeo(4);
  camera.fov=44; camera.position.set(HX+2,6,HZ+34-t); camera.lookAt(HX,4,HZ+22);
  stickers=[{e:'🥹',x:0.78,y:0.3,s:140,t0:0.1},{e:'❤️',x:0.22,y:0.34,s:120,t0:0.25}]; });
// 28 Leo looked at me
sh(PH[16], t=>{ exterior(t); leo.reset(); leo.root.position.set(HX+1.3,0,HZ+22.4); leo.root.rotation.y=-0.6; leo.mood('smile'); setLeo(4);
  camera.fov=26; camera.position.set(HX+1.3-2.5,3.2,HZ+22.4+6-t*0.8); camera.lookAt(HX+1.3,3.1,HZ+22.4);
  counter={n:4,c:'#40e0ff'}; });
// 29 last four words — Max
sh(PH[16]+1.1, t=>{ exterior(t); max.reset(); max.root.position.set(HX-1.2,0,HZ+22); max.root.rotation.y=0.6; max.mood('cry');
  camera.fov=28; camera.position.set(HX-1.2+3.2,4.9,HZ+22+6-t*0.8); camera.lookAt(HX-1.2,4.6,HZ+22);
  counter={n:4,c:'#40e0ff'}; stickers=[{e:'🥺',x:0.75,y:0.28,s:140,t0:0.2}]; });
// 30 I love you, bro — words count down, hug
const hugScene = (t)=>{ exterior(t); leo.reset(); leo.root.position.set(HX+0.6,0,HZ+22.6); leo.root.rotation.y=-Math.PI/2; leo.mood('smile'); leo.armL.rotation.set(-1.4,0,0.3); leo.armR.rotation.set(-1.4,0,-0.3);
  max.reset(); max.root.position.set(HX-1.0,0,HZ+22.6); max.root.rotation.y=Math.PI/2; max.mood('cry'); max.armL.rotation.set(-1.0,0,0.4); max.armR.rotation.set(-1.0,0,-0.4); };
sh(W0[6].t0, t=>{ const n = t < W0[7].t0-W0[6].t0 ? 3 : 2; exterior(t); leo.reset(); leo.root.position.set(HX+1.3,0,HZ+22.4); leo.root.rotation.y=-0.6; leo.mood('smile'); setLeo(n);
  camera.fov=22; camera.position.set(HX+1.3-2.2,3.0,HZ+22.4+5.5-t*0.6); camera.lookAt(HX+1.3,3.0,HZ+22.4);
  counter={n, c:'#ff4060'}; stickers=[{e:'❤️',x:0.22,y:0.3,s:130,t0:0.1}]; });
sh(W0[8].t0, t=>{ const n = t < W0[9].t0-W0[8].t0 ? 1 : 0; hugScene(t); setLeo(n);
  camera.fov=40; camera.position.set(HX-0.2,4.2,HZ+22.6+9-t*1.2); camera.lookAt(HX-0.2,3.2,HZ+22.6);
  counter={n, c:'#ff4060'}; stickers=[{e:'❤️',x:0.2,y:0.3,s:150,t0:0},{e:'❤️',x:0.8,y:0.36,s:130,t0:0.2},{e:'🥹',x:0.5,y:0.2,s:120,t0:0.4}]; });
// 31 wrist hit zero
sh(PH[18], t=>{ arm(t, 0, '#ff4060', Math.max(0, 80-t*90)); camera.fov=26; camera.position.set(AX+1.5, 3.0, AZ+16+t); camera.lookAt(AX+0.4,1.6,AZ);
  if(t>0.45) drawDigits(0, '#552030'); });
// 32 never said another word — dawn, brothers sitting
sh(PH[19], t=>{ dawnMode(HX,HZ); houseSmoke.on();
  max.reset(); max.root.position.set(HX-0.9,-1.25,HZ+26); max.root.rotation.y=0; max.mood('smile'); max.legL.rotation.x=-1.5; max.legR.rotation.x=-1.5;
  leo.reset(); leo.root.position.set(HX+0.9,-0.95,HZ+26); leo.root.rotation.y=0; leo.mood('smile'); leo.legL.rotation.x=-1.5; leo.legR.rotation.x=-1.5; leo.headG.rotation.z=0.3; setLeo(0);
  max.armR.rotation.z = 1.9; // arm around brother
  mom.reset(); mom.root.position.set(HX-4,0,HZ+24); mom.root.rotation.y=0.4; mom.mood('smile');
  camera.fov=46; camera.position.set(HX+1, 3.5, HZ+36-t*1.0); camera.lookAt(HX,3,HZ+24);
  stickers=[{e:'🌅',x:0.8,y:0.24,s:130,t0:0.2}]; });
// 33 But he never had to — close and fade
sh(PH[19]+1.0, t=>{ dawnMode(HX,HZ);
  max.reset(); max.root.position.set(HX-0.9,-1.25,HZ+26); max.mood('smile'); max.legL.rotation.x=-1.5; max.legR.rotation.x=-1.5; max.armR.rotation.z=1.9;
  leo.reset(); leo.root.position.set(HX+0.9,-0.95,HZ+26); leo.mood('smile'); leo.legL.rotation.x=-1.5; leo.legR.rotation.x=-1.5; leo.headG.rotation.z=0.3; setLeo(0);
  camera.fov=30; camera.position.set(HX+0.3, 2.9, HZ+26+8-t*1.3); camera.lookAt(HX,2.4,HZ+26);
  stickers=[{e:'🤍',x:0.5,y:0.22,s:150,t0:0.3}]; });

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
  const t = T - B[i];
  park(); stickers=[]; popText=null; tint=null; glow=null; counter=null;
  animated.forEach(f=>f(T));
  S[i][1](t);
  if(keyI>0){ const d = new THREE.Vector3(); camera.getWorldDirection(d); key.position.copy(camera.position).addScaledVector(d, -1).add(new THREE.Vector3(2.5,2.5,0)); key.intensity = keyI; } else key.intensity = 0;
  fires.forEach(f=>f.update(T)); houseSmoke.update(T); roomSmoke.update(T); doorSmoke.update(T);
  camera.aspect = W/H; camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  const vg = ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.4)'); ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
  if(tint){ ctx.fillStyle=tint; ctx.fillRect(0,0,W,H); }
  if(glow){ const g = ctx.createRadialGradient(glow.x*W,glow.y*H,0,glow.x*W,glow.y*H,glow.r); g.addColorStop(0,`rgba(120,230,255,${glow.a})`); g.addColorStop(1,'rgba(120,230,255,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  stickers.forEach((s,j)=>drawPop(s.e, s.x, s.y, s.s, t - s.t0, (j%2?0.15:-0.12), s.shake));
  if(counter){
    const txt = String(counter.n); ctx.save(); ctx.translate(W*0.5, H*0.085);
    ctx.font = '900 96px "DejaVu Sans Mono",monospace'; const tw = ctx.measureText(txt).width + 150;
    rrect(-tw/2,-62,tw,124,40); ctx.fillStyle='rgba(5,8,18,0.82)'; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle=counter.c; ctx.stroke();
    ctx.font='70px "Noto Color Emoji"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('🗣️', -tw/2+22, 4);
    ctx.font='900 96px "DejaVu Sans Mono",monospace'; ctx.shadowColor=counter.c; ctx.shadowBlur=24; ctx.fillStyle=counter.c; ctx.textAlign='right'; ctx.fillText(txt, tw/2-30, 6);
    ctx.restore();
  }
  if(popText){
    const age = t - popText.t0;
    if(age >= 0){
      const s = age<0.1 ? age/0.1*1.2 : age<0.2 ? 1.2-(age-0.1)*2 : 1;
      ctx.save(); ctx.translate(W/2 + (popText.shake?nshake(age,8,40):0), H*popText.y); ctx.rotate(-0.04); ctx.scale(s,s);
      let size = popText.size; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans",sans-serif`;
      while(ctx.measureText(popText.s).width > W*0.9 && size > 40){ size -= 4; ctx.font = `900 ${size}px "Noto Sans","DejaVu Sans",sans-serif`; }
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
