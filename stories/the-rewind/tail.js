// ================= THE REWIND =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (w, n=0)=>{ let k=0; for(const c of CAPS) if(clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+w+' '+n); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
const nightSky = gradTex([[0,'#03050f'],[0.6,'#0b1640'],[1,'#1c2a5a']]);
let keyI = 0;
function nightMode(cx,cz){
  scene.background = nightSky; scene.fog.color.set(0x0b1430); scene.fog.near=30; scene.fog.far=140;
  sun.color.set(0x8fa8ff); sun.position.set(cx-30,40,cz+25); sun.target.position.set(cx,0,cz); sun.target.updateMatrixWorld();
  hemi.color.set(0x5a6aa0); hemi.groundColor.set(0x1a1420); hemi.intensity = 0.95; sun.intensity = 1.3; keyI = 32;
}
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }

// ---- button builder ----
function emojiTex(e, bg){ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
  g.fillStyle=bg; g.beginPath(); g.arc(128,128,128,0,7); g.fill(); g.font='170px "Noto Color Emoji"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(e,128,140);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const capM = new THREE.MeshStandardMaterial({color:0xe02030, roughness:0.35, emissive:0xff1020, emissiveIntensity:0.5});
const labelM = new THREE.MeshBasicMaterial({map:emojiTex('⏪','#e02030'), transparent:true});
const glassM = new THREE.MeshPhysicalMaterial({color:0xddeeff, roughness:0.05, transmission:0.0, transparent:true, opacity:0.22, metalness:0.1, side:THREE.DoubleSide, depthWrite:false});
function buttonSet(used){ if(used){ capM.color.set(0x6a6a70); capM.emissive.set(0x000000); labelM.color.set(0x777777); } else { capM.color.set(0xe02030); capM.emissive.set(0xff1020); labelM.color.set(0xffffff); } }
function makeButton(x,y,z,s){
  const g = new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(s); scene.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.1,0.7,32), std(0x2a2a33,0.4)); base.position.y=0.35; base.castShadow=true; g.add(base);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.5,0.9,32), capM); cap.position.y=1.1; cap.castShadow=true; g.add(cap);
  const lab = new THREE.Mesh(new THREE.CircleGeometry(1.3,32), labelM); lab.rotation.x=-Math.PI/2; lab.position.y=1.56; g.add(lab);
  const capG = {cap, lab};
  const glass = new THREE.Mesh(new THREE.BoxGeometry(5,4.2,5), glassM); glass.position.y=2.1; g.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5,4.2,5)), new THREE.LineBasicMaterial({color:0xcfe8ff})); edges.position.y=2.1; g.add(edges);
  return {g, glass, edges, press(u){ cap.position.y = 1.1 - 0.5*u; lab.position.y = 1.56 - 0.5*u; }};
}

// ---- PROP STAGE (x=300) ----
const AX=300, AZ=0;
box(90,50,1, new THREE.MeshBasicMaterial({color:0x080612}), AX,10,AZ-14);
box(90,0.5,40, std(0x15121f,0.7), AX,-0.2,AZ);
box(7,4,7, std(0x2c2638,0.5), AX,2,AZ);
const bigBtn = makeButton(AX,4,AZ,1);
const btnGlow = new THREE.PointLight(0xff3040, 0, 30, 1.3); btnGlow.position.set(AX,7,AZ+3); scene.add(btnGlow);
const spot = new THREE.PointLight(0xfff0dd, 0, 40, 1.2); spot.position.set(AX+3,14,AZ+8); scene.add(spot);
const hand = new THREE.Group(); scene.add(hand);
{ const sk = std(new THREE.Color('#f2c9a0'),0.8);
  box(1.5,6,1.5, sk, 0,3.4,0, hand); box(1.9,6.2,1.9, std(0xff6f91,0.85), 0,7.5,0, hand); box(0.55,1.2,0.55, sk, 0,0,0, hand); }

// ---- DIARY STAGE (x=420) ----
const DX=420, DZ=0;
box(60,40,1, new THREE.MeshBasicMaterial({color:0x0c0806}), DX,10,DZ-12);
box(30,1,20, new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}), DX,-0.5,DZ);
function pageTex(lines, heart){ const c=document.createElement('canvas'); c.width=512; c.height=640; const g=c.getContext('2d');
  g.fillStyle='#f6ecd2'; g.fillRect(0,0,512,640); g.strokeStyle='rgba(80,120,200,0.35)'; g.lineWidth=2;
  for(let y=90;y<640;y+=56){ g.beginPath(); g.moveTo(20,y); g.lineTo(492,y); g.stroke(); }
  g.fillStyle='#22305a'; g.font='italic 700 46px "DejaVu Serif",serif'; g.textAlign='left';
  lines.forEach((l,i)=>g.fillText(l, 36, 136+i*112));
  if(heart){ g.font='120px "Noto Color Emoji"'; g.textAlign='center'; g.fillText('❤️',256,520); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
const diary = new THREE.Group(); diary.position.set(DX,0.1,DZ); scene.add(diary);
{ box(9.4,0.3,6.4, std(0x6b2f2a,0.8), 0,0,0, diary);
  const pL = new THREE.Mesh(new THREE.PlaneGeometry(4.4,6), new THREE.MeshStandardMaterial({map:pageTex(['The day you','were born,','you weren\'t','breathing.']), roughness:0.9}));
  pL.rotation.set(-Math.PI/2,0.06,0); pL.position.set(-2.3,0.22,0); diary.add(pL);
  const pR = new THREE.Mesh(new THREE.PlaneGeometry(4.4,6), new THREE.MeshStandardMaterial({map:pageTex(['So I pressed it.','','',''],true), roughness:0.9}));
  pR.rotation.set(-Math.PI/2,-0.06,0); pR.position.set(2.3,0.22,0); diary.add(pR); }
const lamp = new THREE.PointLight(0xffc27a, 0, 30, 1.2); lamp.position.set(DX+3,8,DZ+4); scene.add(lamp);

// ---- LIVING ROOM (x=-450) ----
const LX=-450, LZ=0;
let shelfBtn;
{
  const wood = new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(6,6);
  box(22,0.2,20, wood, LX,0.1,LZ);
  const wall = new THREE.MeshStandardMaterial({map:noiseTex('#e8c98f',0.05,128,4), roughness:0.95});
  box(22,11,0.4, wall, LX,5.5,LZ-9); box(0.4,11,20, wall, LX-11,5.5,LZ);
  box(10,0.15,7, std(0x3b7bd0,1), LX-2,0.25,LZ-2); // rug
  box(8,1.6,3, std(0x8a4a7a,0.9), LX-4,0.9,LZ-7); box(8,2.6,0.9, std(0x8a4a7a,0.9), LX-4,2.2,LZ-8.4); // couch
  box(0.9,2.2,3, std(0x7a3a6a,0.9), LX-8.2,1.2,LZ-7); box(0.9,2.2,3, std(0x7a3a6a,0.9), LX+0.2,1.2,LZ-7);
  box(6,0.35,1.8, std(0x7a5233,0.8), LX+6,4.6,LZ-8.0); // shelf
  box(0.3,1,1.5, std(0x7a5233,0.8), LX+3.5,4.1,LZ-8.1); box(0.3,1,1.5, std(0x7a5233,0.8), LX+8.5,4.1,LZ-8.1);
  shelfBtn = makeButton(LX+6,4.78,LZ-8.0,0.36);
  box(3.4,2.6,0.15, std(0xffffff,0.6), LX-4,7.2,LZ-8.75); box(3,2.2,0.2, std(0x7fc6ff,0.6), LX-4,7.2,LZ-8.7); // picture
  box(1,4,1, std(0x444444,0.5), LX+9,2,LZ-5); box(2,1.4,2, std(0xfff2c0,0.5), LX+9,4.6,LZ-5); // lamp
}

// ---- BEDROOM (x=-300) ----
const BX=-300, BZ=0;
{
  const wood = new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(6,6);
  box(16,0.2,16, wood, BX,0.1,BZ);
  const wall = new THREE.MeshStandardMaterial({map:noiseTex('#7d8fb8',0.05,128,4), roughness:0.95});
  box(16,10,0.4, wall, BX,5,BZ-8); box(0.4,10,16, wall, BX+8,5,BZ); box(0.4,10,16, wall, BX-8,5,BZ);
  box(4.6,3.6,0.2, std(0xffffff,0.6), BX+3,6.2,BZ-7.75);
  const nw = new THREE.Mesh(new THREE.PlaneGeometry(4,3), new THREE.MeshBasicMaterial({color:0x1a2a5a})); nw.position.set(BX+3,6.2,BZ-7.6); scene.add(nw);
  box(5,1.2,8, std(0x8a5a3a,0.8), BX+3.5,0.6,BZ-3.5);
  box(4.8,0.6,7.8, std(0xf0f0f0,0.9), BX+3.5,1.5,BZ-3.5);
  box(3,0.5,1.4, std(0xffffff,0.9), BX+3.5,2.05,BZ-6.6);
  box(4.9,0.35,4.8, std(0x2f6fd0,0.9), BX+3.5,1.95,BZ-2.4);
  box(1.6,2,1.6, std(0x9a6a4a,0.8), BX-0.5,1,BZ-6.4);
  box(0.8,0.8,0.8, std(0xffd27a,0.4), BX-0.5,2.4,BZ-6.4);
  box(3,4,0.1, std(0x2fd18a,0.7), BX-4.5,6,BZ-7.75);
}
const smallDiary = box(1.3,0.25,1.8, std(0x6b2f2a,0.8), 0,0,0); smallDiary.visible=false;

// ---- HOSPITAL (x=-600) ----
const PX=-600, PZ=0;
const clockHand = new THREE.Group(), clockHand2 = new THREE.Group();
{
  box(22,0.2,20, new THREE.MeshStandardMaterial({map:noiseTex('#d9e3e6',0.05,128,8), roughness:0.7}), PX,0.1,PZ);
  const wall = new THREE.MeshStandardMaterial({map:noiseTex('#bfe3d6',0.04,128,4), roughness:0.95});
  box(22,11,0.4, wall, PX,5.5,PZ-9); box(0.4,11,20, wall, PX-11,5.5,PZ); box(0.4,11,20, wall, PX+11,5.5,PZ);
  box(5.4,0.6,9, std(0xaab4bc,0.3), PX,1.3,PZ-4.2); for(const [lx,lz] of [[-2.4,-8.4],[2.4,-8.4],[-2.4,0],[2.4,0]]) box(0.25,1.3,0.25, std(0xaab4bc,0.3), PX+lx,0.65,PZ+lz);
  box(5.2,0.7,8.8, std(0xffffff,0.9), PX,1.9,PZ-4.2); box(5.4,2.6,0.3, std(0xaab4bc,0.3), PX,2.4,PZ-8.6);
  box(4.8,0.5,4.6, std(0x9fd3ff,0.9), PX,2.4,PZ-1.8); // blanket
  box(2.4,6,0.25, std(0x8a9aa8,0.3), PX+5,3,PZ-7.4); box(2.6,1.8,0.6, std(0x1a1f26,0.4), PX+5,6,PZ-7.2); // monitor
  box(4.6,3.6,0.2, std(0xffffff,0.6), PX-6,6.4,PZ-8.75); box(4,3,0.25, std(0x9fd0ff,0.2), PX-6,6.4,PZ-8.7);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.4,32), std(0xffffff,0.5)); face.position.set(PX+1,8.6,PZ-8.75); scene.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.45,0.15,8,32), std(0x333333,0.4)); rim.position.copy(face.position); scene.add(rim);
  clockHand.position.set(PX+1,8.6,PZ-8.7); clockHand2.position.copy(clockHand.position); scene.add(clockHand); scene.add(clockHand2);
  box(0.12,1.15,0.05, std(0x111111,0.4), 0,0.5,0, clockHand); box(0.16,0.8,0.05, std(0xcc2222,0.4), 0,0.35,0.03, clockHand2);
}
const baby = new THREE.Group(); scene.add(baby);
{ box(1.0,0.75,1.5, std(0x9fd3ff,0.95), 0,0,0, baby); box(1.05,0.8,0.4, std(0xffffff,0.95), 0,0.05,0.55, baby);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(0.62,0.62,0.62), [std(0xf2c9a0,0.8),std(0xf2c9a0,0.8),std(0xf2c9a0,0.8),std(0xf2c9a0,0.8),
    new THREE.MeshStandardMaterial({map:faceTex('#f2c9a0','sleep'),roughness:0.8}),std(0xf2c9a0,0.8)]);
  bf.position.set(0,0.45,0.62); baby.add(bf); baby.userData.face = bf; }
function babyMood(m){ baby.userData.face.material[4].map = faceTex('#f2c9a0', m); baby.userData.face.material[4].needsUpdate=true; }

// ---- backyard props ----
const shoebox = new THREE.Group(); scene.add(shoebox);
{ const cb = std(0xc8a06a,0.9); box(3.2,0.2,2.2, cb, 0,0.1,0, shoebox); box(3.2,1,0.15, cb, 0,0.6,1.05, shoebox); box(3.2,1,0.15, cb, 0,0.6,-1.05, shoebox);
  box(0.15,1,2.2, cb, 1.55,0.6,0, shoebox); box(0.15,1,2.2, cb, -1.55,0.6,0, shoebox); box(2.9,0.15,1.9, std(0xffe0f0,1), 0,0.25,0, shoebox); }
const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.1), new THREE.MeshStandardMaterial({map:(()=>{ const c=document.createElement('canvas'); c.width=256; c.height=336; const g=c.getContext('2d');
  g.fillStyle='#fff'; g.fillRect(0,0,256,336); g.strokeStyle='#9ab'; for(let y=60;y<336;y+=28){ g.beginPath(); g.moveTo(14,y); g.lineTo(242,y); g.stroke(); }
  g.strokeStyle='#e01b24'; g.lineWidth=10; g.beginPath(); g.arc(188,70,48,0,7); g.stroke(); g.fillStyle='#e01b24'; g.font='900 80px "Noto Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('F',188,74);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })(), roughness:0.9, side:THREE.DoubleSide}));
scene.add(paper);

// ---- cast ----
const mom = kid({shirt:0xff6f91, pants:0x3a3a5a, hair:0x2a1a12, hairStyle:'long', scale:1.2});
const docs = [kid({shirt:0xf4f7f8, pants:0x6fa8b8, skin:'#c98d62', hair:0x111111, scale:1.25}), kid({shirt:0xf4f7f8, pants:0x6fa8b8, skin:'#e8c09a', hair:0x8a5a2a, scale:1.22, hairStyle:'long'})];
const cast = box(1.02,1.6,1.06, std(0xffffff,0.9), 0,-0.75,0, max.armL); cast.visible=false;
const ALL = [max,sis,bully,mom,...docs,...kids];
const key = new THREE.PointLight(0xffb070, 0, 45, 1.2); scene.add(key);
function park(){
  ALL.forEach(k=>{ k.root.position.set(900,0,0); });
  dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; ham.inner.rotation.set(0,0,0); burst(0,0,-1); flash=0;
  keyI = 0; btnGlow.intensity=0; spot.intensity=0; lamp.intensity=0; hand.position.set(900,0,0); baby.position.set(900,0,0); baby.rotation.set(0,0,0);
  shoebox.position.set(900,0,0); paper.position.set(900,0,0); cast.visible=false; smallDiary.visible=false; bigBtn.press(0); bigBtn.glass.visible=true; bigBtn.edges.visible=true;
  shelfBtn.press(0); buttonSet(false); clockHand.rotation.z=0; clockHand2.rotation.z=0;
}
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;

// --- helpers ---
function stage(t, used, glowI=60){ nightMode(AX,AZ); keyI=0; scene.background = new THREE.Color(0x06040c); hemi.intensity=0.55; sun.intensity=1.0;
  buttonSet(used); btnGlow.intensity = used?0:glowI*(0.85+0.15*Math.sin(t*10)); spot.intensity=40; }
function living(t, night=false){ if(night){ nightMode(LX,LZ); hemi.intensity=0.6; } else dayMode(LX,LZ); shelfBtn.press(1); buttonSet(true); }
function hospital(t, dim=false){ dayMode(PX,PZ); if(dim){ sun.intensity=1.4; hemi.intensity=0.6; } }
function momInBed(t, mood){ mom.reset(); mom.mood(mood); mom.root.position.set(PX,0.3,PZ-6.2); mom.legL.rotation.x=-1.5; mom.legR.rotation.x=-1.5;
  mom.armL.rotation.set(-1.15,0,0.35); mom.armR.rotation.set(-1.15,0,-0.35); mom.headG.rotation.x=0.35;
  baby.position.set(PX,0.3+3.45*1.2-0.3,PZ-6.2+1.6); baby.rotation.set(0.15,0,0); }
function doctors(t, mood, back=0){ docs.forEach((d,i)=>{ d.reset(); d.mood(mood); d.root.position.set(PX+(i?-4.6:4.4), 0, PZ-1.5+i*0.6+back); d.root.rotation.y=(i?0.7:-0.7); }); }
function maxInBed(t, mood, sit=0){
  max.reset(); max.mood(mood); max.root.rotation.x = lerp(-Math.PI/2, 0, sit);
  max.root.position.set(BX+3.5, lerp(2.3, 1.8, sit), lerp(BZ-1.4, BZ-3.6, sit));
  if(sit>0.5){ max.legL.rotation.x=-1.5; max.legR.rotation.x=-1.5; max.root.position.y = 1.6; }
}
const pressCam = (t)=>{ camera.fov=40; camera.position.set(AX+0.5, 9.5, AZ+11-t*0.8); camera.lookAt(AX,4.8,AZ); };

const S = [];
const sh = (t0, f)=>S.push([t0,f]);

// 1 HOOK — glowing button, ONE REWIND
sh(0, t=>{ stage(t,false,80); camera.fov=lerp(60,40,ease(t/1.0)); camera.position.set(AX+1, 8.5, AZ+14-t*2); camera.lookAt(AX,5,AZ);
  counter={n:1,c:'#ff4060'}; popText={s:'ONE REWIND', c:'#ff4060', t0:0.0, y:0.2, size:140}; stickers=[{e:'⏪',x:0.2,y:0.33,s:150,t0:0.15}]; });
// 2 every family — home row
sh(at('family'), t=>{ dayMode(0,0); const Pk=[[-3,-1,0.3],[0,-2,0],[3,-1,-0.3]];
  [mom,max,sis].forEach((k,i)=>{ k.reset(); k.root.position.set(Pk[i][0],0,Pk[i][1]); k.root.rotation.y=Pk[i][2]; k.mood('grin'); idle(k,t,i); k.armR.rotation.set(-2.6+Math.sin(t*12+i)*0.3,0,0); });
  camera.fov=50; camera.position.set(lerp(-3,2,t),5,10-t); camera.lookAt(0,4,-2);
  stickers=[{e:'👨‍👩‍👦',x:0.78,y:0.3,s:140,t0:0.1}]; counter={n:1,c:'#ff4060'}; });
// 3 rewind — button punch-in
sh(at('rewind'), t=>{ stage(t,false,100); const z=1-0.4*Math.min(1,t/0.12); camera.fov=44*z; camera.position.set(AX, 11, AZ+8); camera.lookAt(AX,5,AZ);
  flash = t<0.08?0.5:0; popText={s:'⏪ REWIND', c:'#ffd23b', t0:0.05, y:0.2, size:130, shake:1}; });
// 4 just one
sh(at('just'), t=>{ stage(t,false,70); camera.fov=34; camera.position.set(AX-5+t*2, 6, AZ+9); camera.lookAt(AX,5,AZ);
  counter={n:1,c:'#ff4060'}; popText={s:'JUST ONE', c:'#fff', t0:0.02, y:0.2, size:150}; stickers=[{e:'☝️',x:0.78,y:0.33,s:160,t0:0.1}]; });
// 5 undo anything — vase rebuilds (reverse burst)
sh(at('undo'), t=>{ dayMode(0,0); burst(0,-4, Math.max(0, 0.8-t*1.0)); rew=1;
  camera.fov=48; camera.position.set(2,6,8-t); camera.lookAt(0,2.5,-4); popText={s:'UNDO ANYTHING', c:'#3ba7ff', t0:0.05, y:0.2, size:120}; });
// 6 any mistake — school spill rewinding
sh(at('any'), t=>{ dayMode(SX,-5); const k=kids[0]; k.reset(); k.root.position.set(SX,0,-4); k.mood('scared'); k.root.rotation.z = lerp(0.6,0,ease(t/0.5)); k.armL.rotation.set(-2.5,0,0); k.armR.rotation.set(-2.5,0,0); rew=1;
  camera.fov=50; camera.position.set(SX+3,5,5-t*0.6); camera.lookAt(SX,3.2,-4); stickers=[{e:'😬',x:0.78,y:0.32,s:140,t0:0.05}]; });
// 7 any accident — dog knocks kid, rewinds
sh(at('any',1), t=>{ dayMode(0,0); const k=kids[2]; k.reset(); k.root.position.set(4,lerp(0.8,0,ease(t/0.5)),2); k.root.rotation.x = lerp(-1.2,0,ease(t/0.5)); k.mood('scared');
  const d=dogs[0]; d.root.position.set(lerp(1,-4,t),0,0); d.root.rotation.y=-Math.PI/2; dogAnim(d,t,0,true); rew=1;
  camera.fov=50; camera.position.set(2,5,13-t); camera.lookAt(1,2.5,1); stickers=[{e:'💥',x:0.6,y:0.4,s:150,t0:0}]; });
// 8 only one press — hand comes down
sh(at('but'), t=>{ stage(t,false,70); bigBtn.glass.visible=false; bigBtn.edges.visible=false; hand.position.set(AX, lerp(12,6.6,ease(t/0.9)), AZ); pressCam(t);
  popText={s:'ONE PRESS', c:'#ff4060', t0:0.05, y:0.2, size:140}; counter={n:1,c:'#ff4060'}; });
// 9 Ever.
sh(at('ever'), t=>{ stage(t,false,90); const z=1-0.45*Math.min(1,t/0.1); camera.fov=40*z; camera.position.set(AX+1.5, 6, AZ+12); camera.lookAt(AX,5,AZ);
  popText={s:'EVER.', c:'#ff4060', t0:0.0, y:0.2, size:220, shake:1}; stickers=[{e:'⚠️',x:0.8,y:0.3,s:150,t0:0.05}]; });
// 10 Ours — living room shelf
sh(at('ours'), t=>{ living(t); mom.reset(); mom.root.position.set(LX-2,0,LZ-3); mom.root.rotation.y=0.3; mom.mood('smile'); idle(mom,t,0);
  camera.fov=54; camera.position.set(LX+1-t, 6.5, LZ+13-t*1.5); camera.lookAt(LX+2,4,LZ-6); stickers=[{e:'🏠',x:0.2,y:0.3,s:130,t0:0.1}]; });
// 11 glass box close
sh(at('glass'), t=>{ living(t); camera.fov=30; camera.position.set(LX+6.6, 5.9, LZ-8+4.5-t*1.0); camera.lookAt(LX+6,5.3,LZ-8); });
// 12 already used — counter 0
sh(at('already'), t=>{ stage(t,true); bigBtn.press(1); const z=1-0.35*Math.min(1,t/0.1); camera.fov=40*z; camera.position.set(AX+1, 9, AZ+10); camera.lookAt(AX,4.8,AZ);
  counter={n:0,c:'#888'}; popText={s:'USED', c:'#ff4060', t0:0.15, y:0.2, size:200, shake:1}; tint='rgba(120,0,20,0.15)'; });
// 13 nobody would tell me — Max confused
sh(at('and'), t=>{ living(t); max.reset(); max.root.position.set(LX+3,0,LZ-3); max.root.rotation.y=-0.2; max.mood('sad'); max.headG.rotation.z=0.2+Math.sin(t*4)*0.05;
  camera.fov=32; camera.position.set(LX+3-1,4.6,LZ-3+7-t*0.8); camera.lookAt(LX+3,4.4,LZ-3); stickers=[{e:'❓',x:0.25,y:0.3,s:150,t0:0.05},{e:'❓',x:0.78,y:0.26,s:120,t0:0.3}]; });
// 14 why — Mom turns away
sh(at('me'), t=>{ living(t); mom.reset(); mom.root.position.set(LX,0,LZ-3); mom.root.rotation.y=lerp(0,-1.6,ease(t/0.35)); mom.mood('sad');
  camera.fov=30; camera.position.set(LX+1.5,5.6,LZ+5); camera.lookAt(LX,5.2,LZ-3); stickers=[{e:'🤐',x:0.78,y:0.3,s:140,t0:0.1}]; });
// 15 broke my arm
sh(at('when'), t=>{ dayMode(0,0); max.reset(); max.root.position.set(5,0,4); max.root.rotation.y=-0.3; max.mood('cry'); cast.visible=true; max.armL.rotation.set(-0.9,0,0.2);
  camera.fov=40; camera.position.set(5+nshake(t,0.06,30)+1.6,4.2,4+6.5-t*0.8); camera.lookAt(5,3.6,4);
  stickers=[{e:'🩹',x:0.25,y:0.32,s:140,t0:0.05},{e:'😭',x:0.78,y:0.26,s:130,t0:0.3}]; });
// 16 Mom said we can't
sh(at('mom'), t=>{ dayMode(0,0); mom.reset(); mom.root.position.set(1,0,3); mom.root.rotation.y=0.3; mom.mood('sad'); mom.headG.rotation.y=Math.sin(t*14)*0.3;
  camera.fov=30; camera.position.set(2.5,5.6,3+7-t*0.6); camera.lookAt(1,5.4,3); popText={s:"WE CAN'T", c:'#ff4060', t0:at('we')-at('mom'), y:0.2, size:160}; });
// 17 hamster died
sh(at('when',1), t=>{ dayMode(0,0); shoebox.position.set(-6,0,6); ham.root.visible=true; ham.root.position.set(-6,0.35,6); ham.inner.rotation.z=Math.PI/2; ham.root.rotation.y=0.4;
  max.reset(); max.root.position.set(-6,-1.4,3.2); max.root.rotation.y=0; max.legL.rotation.x=-1.4; max.legR.rotation.x=0.1; max.mood('cry'); max.headG.rotation.x=0.5;
  camera.fov=44; camera.position.set(-3.2,5.8,14-t*0.6); camera.lookAt(-6,1.4,5); stickers=[{e:'🐹',x:0.22,y:0.3,s:130,t0:0.05},{e:'💔',x:0.78,y:0.3,s:140,t0:0.2}]; });
// 18 we can't — Max crying close
sh(at('we',1), t=>{ dayMode(0,0); max.reset(); max.root.position.set(0,0,3); max.root.rotation.y=0.2; max.mood('cry'); max.headG.rotation.x=0.2;
  camera.fov=28; camera.position.set(1.2,4.6,3+6.5-t*0.8); camera.lookAt(0,4.6,3); popText={s:"WE CAN'T", c:'#ff4060', t0:0.0, y:0.2, size:160}; });
// 19 failed test
sh(at('when',2), t=>{ dayMode(SX,-5); max.reset(); max.root.position.set(SX,0,0); max.root.rotation.y=0; max.mood('scared'); max.armL.rotation.set(-1.4,0,0.4); max.armR.rotation.set(-1.4,0,-0.4);
  paper.position.set(SX,3.6,1.9); paper.rotation.set(-0.15,0,0);
  camera.fov=38; camera.position.set(SX+0.4,4.6,7.5-t*1.4); camera.lookAt(SX,3.8,0); stickers=[{e:'📝',x:0.22,y:0.3,s:130,t0:0.05}];
  popText={s:'F', c:'#ff2a3a', t0:at('test')-at('when',2), y:0.2, size:260, shake:1}; });
// 20 we can't! — Mom + Max argue
sh(at('we',2), t=>{ living(t); mom.reset(); mom.root.position.set(LX-2,0,LZ-2); mom.root.rotation.y=Math.PI/2-0.4; mom.mood('sad'); mom.headG.rotation.y=Math.sin(t*14)*0.3;
  max.reset(); max.root.position.set(LX+2,0,LZ-2); max.root.rotation.y=-Math.PI/2+0.4; max.mood('angry');
  camera.fov=46; camera.position.set(LX,5,LZ+9-t); camera.lookAt(LX,4,LZ-2); popText={s:"WE CAN'T!!", c:'#ff4060', t0:0.0, y:0.2, size:160, shake:1}; });
// 21 So one day — Max fists
sh(at('so'), t=>{ living(t); max.reset(); max.root.position.set(LX+2,0,LZ-2); max.root.rotation.y=-0.3; max.mood('angry'); max.armL.rotation.set(0,0,0.5); max.armR.rotation.set(0,0,-0.5);
  camera.fov=36; camera.position.set(LX+2-1.5,3,LZ-2+8-t*1.5); camera.lookAt(LX+2,4,LZ-2); tint='rgba(200,0,20,0.15)'; stickers=[{e:'😤',x:0.78,y:0.3,s:150,t0:0.1}]; });
// 22 screamed
sh(at('screamed'), t=>{ living(t); max.reset(); max.root.position.set(LX+2,0,LZ-2); max.root.rotation.y=-0.3; max.mood('shout'); max.armL.rotation.set(0,0,0.5); max.armR.rotation.set(0,0,-0.5);
  camera.fov=24; camera.position.set(LX+2-1.5+nshake(t,0.08,40),4.7,LZ-2+6.5); camera.lookAt(LX+2,4.7,LZ-2); tint='rgba(200,0,20,0.2)'; stickers=[{e:'💢',x:0.75,y:0.28,s:150,t0:0.05}]; });
// 23 You — pointing at shelf
sh(at('you',1), t=>{ living(t); max.reset(); max.root.position.set(LX+2,0,LZ-2); max.root.rotation.y=Math.PI*0.85; max.mood('shout'); max.armR.rotation.set(-1.7,0,0);
  camera.fov=42; camera.position.set(LX-1.5,7.2,LZ+3); camera.lookAt(LX+5,4.8,LZ-8); tint='rgba(200,0,20,0.15)'; popText={s:'YOU!', c:'#7dff9e', t0:0, y:0.2, size:170, shake:1}; });
// 24 wasted — glass box zoom
sh(at('wasted'), t=>{ living(t); const z=1-0.4*Math.min(1,t/0.1); camera.fov=34*z; camera.position.set(LX+6+nshake(t,0.06,40),5.8,LZ-8+5); camera.lookAt(LX+6,5.3,LZ-8);
  flash=t<0.06?0.5:0; tint='rgba(200,0,20,0.2)'; popText={s:'WASTED', c:'#ff4060', t0:0, y:0.2, size:170, shake:1}; });
// 25 it! — Mom shocked
sh(at('it',1), t=>{ living(t); mom.reset(); mom.root.position.set(LX-2,0,LZ-2); mom.root.rotation.y=0.3; mom.mood('scared');
  camera.fov=26; camera.position.set(LX-2+2,5.6,LZ-2+6.5-t*0.5); camera.lookAt(LX-2,5.5,LZ-2); stickers=[{e:'😨',x:0.78,y:0.28,s:140,t0:0.05}]; });
// 26 Mom didn't say a word
sh(at('mom',1), t=>{ living(t); mom.reset(); mom.root.position.set(LX-2,0,LZ-2); mom.root.rotation.y=0.2; mom.mood('sad');
  camera.fov=30; camera.position.set(LX-2-1.5,5.4,LZ-2+7-t*0.6); camera.lookAt(LX-2,5.2,LZ-2); stickers=[{e:'🤐',x:0.25,y:0.3,s:140,t0:0.1}]; });
// 27 she just cried
sh(at('she'), t=>{ living(t); mom.reset(); mom.root.position.set(LX-4,0.4,LZ-6.5); mom.legL.rotation.x=-1.5; mom.legR.rotation.x=-1.5; mom.mood('cry'); mom.headG.rotation.x=0.35;
  mom.root.position.y = -0.3; camera.fov=36; camera.position.set(LX-4+1.4,4.5,LZ-6.5+7.5-t*0.6); camera.lookAt(LX-4,3.9,LZ-6.5); stickers=[{e:'💧',x:0.75,y:0.3,s:120,t0:0.1}]; });
// 28 That night — Max in bed with diary
sh(at('that'), t=>{ nightMode(BX,BZ); hemi.intensity=0.6; maxInBed(t,'scared',1); max.armL.rotation.set(-1.2,0,0.2); max.armR.rotation.set(-1.2,0,-0.2);
  smallDiary.visible=true; smallDiary.position.set(BX+3.5,3.9,BZ-1.9); smallDiary.rotation.set(0.5,0,0);
  camera.fov=46; camera.position.set(BX+1, 6.5, BZ+7-t); camera.lookAt(BX+3.5,3.2,BZ-3); stickers=[{e:'🌙',x:0.8,y:0.24,s:130,t0:0.05}]; });
// 29 her old diary — book close
sh(at('her',1), t=>{ nightMode(DX,DZ); keyI=0; scene.background=new THREE.Color(0x0c0806); lamp.intensity=60; hemi.intensity=0.5;
  camera.fov=38; camera.position.set(DX+1, 10-t*1.2, DZ+7); camera.lookAt(DX,0,DZ); stickers=[{e:'📔',x:0.22,y:0.3,s:140,t0:0.05}]; });
// 30 the day I was born — page close (left page)
sh(at('the'), t=>{ nightMode(DX,DZ); keyI=0; scene.background=new THREE.Color(0x0c0806); lamp.intensity=60; hemi.intensity=0.5;
  camera.fov=32; camera.position.set(DX-2.3, 10.5-t*0.6, DZ+3); camera.lookAt(DX-2.3,0,DZ-0.3); });
// 31 wasn't breathing — hospital
sh(at('wasn\'t'), t=>{ hospital(t,true); momInBed(t,'scared'); babyMood('sleep'); doctors(t,'sad');
  camera.fov=46; camera.position.set(PX+1, 7, PZ+8-t); camera.lookAt(PX,3.6,PZ-5); tint='rgba(20,60,140,0.22)'; ecg={alive:false}; });
// 32 doctors said gone
sh(at('the',1), t=>{ hospital(t,true); momInBed(t,'cry'); doctors(t,'sad'); docs.forEach(d=>d.headG.rotation.x=0.45);
  camera.fov=34; camera.position.set(PX+6,5.4,PZ+5-t*0.6); camera.lookAt(PX+4,5.2,PZ-1.5); tint='rgba(20,60,140,0.25)'; ecg={alive:false}; stickers=[{e:'💔',x:0.25,y:0.3,s:140,t0:0.2}]; });
// 33 Mom held me and begged
sh(at('mom',2), t=>{ hospital(t,true); momInBed(t,'cry');
  camera.fov=30; camera.position.set(PX-1.5,6.6,PZ-6.2+7-t*0.8); camera.lookAt(PX,4.6,PZ-5.5); tint='rgba(20,60,140,0.2)'; stickers=[{e:'🙏',x:0.78,y:0.3,s:140,t0:0.1}]; });
// 34 one more chance — mom face, glow
sh(at('one',4), t=>{ hospital(t,true); momInBed(t,'cry'); mom.headG.rotation.x=0;
  camera.fov=22; camera.position.set(PX+0.8,5.7,PZ-6.2+6.5-t*0.6); camera.lookAt(PX,5.6,PZ-6.2); tint='rgba(20,60,140,0.18)'; glow={x:0.5,y:0.4,r:300+t*200,a:0.25}; });
// 35 So Mom pressed the button
sh(at('so',1), t=>{ stage(t,false,90); bigBtn.glass.visible=false; bigBtn.edges.visible=false; const u=ease(t/0.45); hand.position.set(AX, lerp(9,5.85,u), AZ); bigBtn.press(u>0.95?1:0);
  if(t>0.5) buttonSet(true); camera.fov=36; camera.position.set(AX+1+nshake(t,t>0.45?0.1:0,40), 9, AZ+10); camera.lookAt(AX,5,AZ);
  flash = (t>0.45&&t<0.55)?0.8:0; counter={n:t>0.5?0:1,c:t>0.5?'#888':'#ff4060'}; popText={s:'PRESS', c:'#ffd23b', t0:0.42, y:0.2, size:180, shake:1}; });
// 36 rewound the whole day — hospital in reverse
sh(at('and',2), t=>{ hospital(t); momInBed(t,'sad'); doctors(t,'smile', -t*5+5); docs.forEach((d,i)=>{ walk(d,-t,9,0.6); d.root.rotation.y = Math.PI; });
  clockHand.rotation.z = t*25; clockHand2.rotation.z = t*3; rew=1;
  camera.fov=50; camera.position.set(PX+2,6.5,PZ+9); camera.lookAt(PX,4,PZ-4); popText={s:'⏪ REWIND', c:'#40e0ff', t0:0, y:0.2, size:130, shake:1}; });
// 37 And this time...
sh(at('and',3), t=>{ hospital(t); momInBed(t,'scared'); doctors(t,'scared');
  camera.fov=44; camera.position.set(PX-2,6,PZ+7-t*1.4); camera.lookAt(PX,4,PZ-5); ecg={alive:false}; stickers=[{e:'🤞',x:0.78,y:0.3,s:140,t0:0.2}]; });
// 38 I cried — baby close
sh(at('cried',1), t=>{ hospital(t); momInBed(t,'scared'); babyMood('cry');
  camera.fov=24; camera.position.set(PX+0.6,5.6,PZ-4.6+4.5); camera.lookAt(PX,4.15,PZ-4.6); flash=t<0.1?0.6:0;
  popText={s:'WAAAH!', c:'#ffd23b', t0:0, y:0.2, size:170, shake:1}; stickers=[{e:'😭',x:0.78,y:0.33,s:140,t0:0.05}]; });
// 39 I was alive — Mom joy
sh(at('alive'), t=>{ hospital(t); momInBed(t,'laugh'); mom.headG.rotation.x=0.1; babyMood('smile'); doctors(t,'grin'); docs.forEach((d,i)=>{ d.armL.rotation.z=-2.4; d.armR.rotation.z=2.4; });
  camera.fov=48; camera.position.set(PX+1,6,PZ+7-t*0.8); camera.lookAt(PX,4,PZ-4); ecg={alive:true};
  stickers=[{e:'❤️',x:0.2,y:0.32,s:140,t0:0.05},{e:'🥹',x:0.8,y:0.36,s:130,t0:0.2}]; });
// 40 I ran to her room
sh(at('ran')-0.12, t=>{ living(t,true); const u=t*6; max.reset(); max.root.position.set(LX+8-u,0,LZ); max.root.rotation.y=-Math.PI/2; max.mood('cry'); walk(max,t,14,0.9);
  camera.fov=46; camera.position.set(LX+2,4.5,LZ+9); camera.lookAt(LX+8-u,3.5,LZ); stickers=[{e:'🏃',x:0.22,y:0.3,s:140,t0:0.05}]; });
// 41 hugged her so tight
sh(at('hugged'), t=>{ nightMode(BX,BZ); hemi.intensity=0.7;
  mom.reset(); mom.root.position.set(BX,0,BZ-1); mom.root.rotation.y=0.5; mom.mood('cry'); mom.armL.rotation.set(-1.3,0,0.5); mom.armR.rotation.set(-1.3,0,-0.5);
  max.reset(); max.root.position.set(BX+0.7,0,BZ+0.3); max.root.rotation.y=Math.PI+0.5; max.mood('cry'); max.armL.rotation.set(-1.4,0,0.3); max.armR.rotation.set(-1.4,0,-0.3);
  camera.fov=40; camera.position.set(BX+6.5-t*0.5,9,BZ+4.5); camera.lookAt(BX+0.2,4.6,BZ-0.6);
  stickers=[{e:'🥹',x:0.78,y:0.3,s:140,t0:0.1},{e:'❤️',x:0.22,y:0.34,s:130,t0:0.25}]; });
// 42 She didn't waste it — button glows gold
sh(at('she',1), t=>{ stage(t,true); bigBtn.press(1); capM.color.set(0xffc23b); capM.emissive.set(0xffa020); btnGlow.color.set(0xffc060); btnGlow.intensity=70;
  camera.fov=36; camera.position.set(AX-2+t*2,8,AZ+10); camera.lookAt(AX,5,AZ); glow={x:0.5,y:0.45,r:350+t*150,a:0.25,c:'255,210,120'}; stickers=[{e:'✨',x:0.75,y:0.3,s:140,t0:0.1}]; });
// 43 She spent it on me — hug wide, fade white
sh(at('she',2), t=>{ nightMode(BX,BZ); hemi.intensity=0.8;
  mom.reset(); mom.root.position.set(BX,0,BZ-1); mom.root.rotation.y=0.5; mom.mood('smile'); mom.armL.rotation.set(-1.3,0,0.5); mom.armR.rotation.set(-1.3,0,-0.5);
  max.reset(); max.root.position.set(BX+0.7,0,BZ+0.3); max.root.rotation.y=Math.PI+0.5; max.mood('smile'); max.armL.rotation.set(-1.4,0,0.3); max.armR.rotation.set(-1.4,0,-0.3);
  camera.fov=46; camera.position.set(BX+6.5, 9.5, BZ+7-t*1.0); camera.lookAt(BX+0.2,4.2,BZ-0.6); glow={x:0.5,y:0.4,r:400+t*200,a:0.2,c:'255,210,150'};
  stickers=[{e:'🤍',x:0.5,y:0.2,s:150,t0:0.3}]; });

buttonSet(false);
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
  park(); stickers=[]; popText=null; tint=null; glow=null; counter=null; rew=0; ecg=null; btnGlow.color.set(0xff3040);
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
    ctx.font='70px "Noto Color Emoji"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText('⏪', -tw/2+22, 4);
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
