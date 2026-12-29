// ================= ALMOST SENT =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null, msg = null, mapUI = null;
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const nightSky = gradTex([[0,'#070b22'],[0.6,'#16204a'],[1,'#2a3566']]);
function night(cx,cz,k=9){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0c1230); scene.fog.near=40; scene.fog.far=160;
  sun.color.set(0x9fb8ff); sun.intensity=0.9; sun.position.set(cx+20,40,cz+40); hemi.color.set(0x8aa0ff); hemi.groundColor.set(0x2a2240); hemi.intensity=0.75; keyI=k; }

// ---- my bedroom at BX=700 ----
const BX=700;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#5a6aa8',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(8,5);
  box(30,0.2,30,wood,BX,0,4); box(30,18,0.4,wall,BX,9,-9.2); box(0.4,18,30,wall,BX-15,9,4); box(0.4,18,30,wall,BX+15,9,4);
  box(10,0.1,7,std(0x6a4ab0,0.95),BX,0.12,3);
  box(6,5,0.3,std(0xf2f2ee,0.6),BX-7,11,-9); box(5.2,4.2,0.35,M(0x1a2a5a),BX-7,11,-8.95);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.9,24),M(0xfff6cc)); moon.position.set(BX-5.8,11.8,-8.7); scene.add(moon);
  for(let i=0;i<9;i++){ const s=new THREE.Mesh(new THREE.CircleGeometry(0.18,5),M(0xfff07a)); s.position.set(BX-2+i*1.8,14+Math.sin(i*2.3)*1.0,-8.95); scene.add(s); }
  const w=5; for(const lx of [-w/2+0.3,w/2-0.3]) for(const lz of [-8.6,-0.6]) box(0.4,1.6,0.4,std(0x6a4426,0.8),BX+lx,0.8,lz);
  box(w,0.5,8.4,std(0x7a5030,0.8),BX,1.6,-4.6); box(w,2.6,0.4,std(0x7a5030,0.8),BX,2.6,-8.9); box(w-0.2,0.6,8,std(0xf4f4f8,0.9),BX,2.1,-4.6); box(w-0.6,0.5,1.6,std(0xffffff,0.9),BX,2.6,-7.7);
  box(1.8,2.4,1.8,std(0x8a5a34,0.8),BX+4.2,1.2,-7.8);
  // poster
  box(3.4,4.4,0.1,M(0xff7ab8),BX+8,9,-8.95); box(2.6,1.2,0.12,M(0xffffff),BX+8,9.6,-8.9);
}
const blanket=box(4.8,0.5,4.4,std(0xff8a2a,0.9),BX,3.6,-4.0);
const glowL=new THREE.PointLight(0x9fd8ff,0,12,1.3); scene.add(glowL);
// front door of the house (x=0): a door that can swing open, dark hallway behind
const doorG=new THREE.Group(); doorG.position.set(-2.1,0,-25.05); scene.add(doorG); box(4.2,8,0.3,std(0x4a6b8a,0.6),2.1,4,0,doorG); box(0.4,0.4,0.4,std(0xffd23b,0.4),3.6,4,0.3,doorG);
box(4.2,8,0.2,M(0x0a0a14),0,4,-25.6); const porchL=new THREE.PointLight(0xffd8a0,0,16,1.4); porchL.position.set(0,8.6,-22.5); scene.add(porchL);
box(0.8,0.5,0.5,M(0xfff0c0),0,8.8,-25.2);

// ---- pin tags over heads ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=100; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>320&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,txt,col='#ff4060',dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; sprAt(tagT(txt,col),p.x,p.y+s*6.25+dy+Math.sin(NOW*5+p.x)*0.06,p.z,2.6*s*b,1.3*s*b); }

// ---- cast ----
const LOOK={shirt:0xff8a2a, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.02};
const me=kid(LOOK), me2=kid(LOOK);
const mom=kid({shirt:0xe94b8a, pants:0x4a3a6a, skin:'#e0a878', hair:0x5a3418, hairStyle:'long', scale:1.2});
const bff=kids[2], crush=kids[1];
const dad=kid({shirt:0x3a6ea5, pants:0x2d2d3a, skin:'#e0a878', hair:0x3a2a1a, scale:1.25});
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }
const phMe=mkPhone(me), phMe2=mkPhone(me2), phMom=mkPhone(mom), phK=[0,1,2,3].map(i=>mkPhone(kids[i])), phMax=mkPhone(max), phDad=mkPhone(dad);
const ALL=[max,sis,bully,me,me2,mom,dad,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; k.root.rotation.set(0,0,0); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; msg=null; mapUI=null;
  [phMe,phMe2,phMom,phMax,phDad,...phK].forEach(p=>p.visible=false); spr.forEach(s=>s.visible=false); sprN=0; glowL.intensity=0; nite(); porchL.intensity=0; doorG.rotation.y=0; blanket.visible=true;
  scene.fog.near=60; scene.fog.far=220; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function lie(k,mood='scared'){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.rotation.set(-Math.PI/2,0,0); k.root.position.set(BX,2.4+0.5*s,-7.4+4.9*s); k.armL.rotation.z=-0.1; k.armR.rotation.z=0.1; return k; }
function sitUp(k,mood){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.position.set(BX,2.4-2*s,-5.6); k.legL.rotation.x=-Math.PI/2; k.legR.rotation.x=-Math.PI/2; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function face(k,H,az=0){ const s=k.root.scale.y,p=k.root.position; const hz=p.z-4.62*s; orb(p.x,p.y+0.6,hz,H,az,1.05,34); }
function talk(k,t,m='grin'){ k.mood(Math.floor(t*9)%2?m:'shout'); k.armR.rotation.x=-0.6+Math.sin(t*9)*0.3; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const nite=()=>{ if(!tint) tint='rgba(0,0,50,0.28)'; };
const pop=(s,c,size=170,t0=0,y=0.2,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const school=(k=6)=>{ setSun(SX,-5,false); scene.fog.color.set(0xcfe6f5); keyI=k; };
const yard=(k=7)=>{ setSun(0,-10,false); keyI=k; };
const cnt=(n,c=B_,e='📍')=>{ counter={n:String(n),c,e}; };
// ---- crowd with "almost" bubbles ----
const crowdPos=[[kids[0],-12,-8],[kids[1],-8,-10],[kids[2],10,-9],[kids[3],14,-7],[max,-4,-14],[bully,6,-15]];
const crowd=(t,tags=true,phones=false)=>{ crowdPos.forEach(([k,x,z],i)=>{ put(k,SX+x,z,'grin',(i%2?-0.5:0.5)); idle(k,t,i); if(phones&&i<5) holdPhone(k,[...phK,phMax][i],t); if(tags&&i<5) tag(k,['💬','💭','📳','💬','💭'][i],[R,B_,GR,Y,PK][i],0,0.8); }); };
const card=(hdr,lines,o={})=>{ msg={t0:o.t0??NOW-0.5,hdr,lines,col:o.col||'#b06bff',del:o.del,sent:o.sent,stack:o.stack||0,y:o.y||0.3,green:o.green}; };
const DX=BX+9, DZ=-4;
const porch=(k=5)=>{ night(BX,-2,k*2.2); hemi.intensity=1.2; };
const bedNight=(k=4)=>{ night(BX,-2,k); };
const T0=s=>NOW-s; // helper unused
// 0 HOOK
const hook=(t,q)=>{ school(7); crowd(t); put(me,SX,0,'scared',0); idle(me,t,9); holdPhone(me,phMe,t); tag(me,'📳 ME',R,0,1.1); orb(SX,4,-4,24-ease(t/1.2)*6,0.2-t*0.1,0.1,40); flash=t<0.06&&!q?0.5:0;
  pop(q?'WHAT WOULD YOURS SAY? 👇':'ALMOST SENT 💬',q?Y:W_,q?110:150,0,0.2,!q); stickers=[{e:'💬',x:0.85,y:0.32,s:120,t0:0.1},{e:'👂',x:0.15,y:0.32,s:110,t0:0.2}]; };
sh(0,t=>hook(t));
sh(at(0,'hear'),t=>{ school(9); put(me,SX,0,'scared',0); holdPhone(me,phMe,t); me.headG.rotation.x=0.1; on(me,4.6-t*0.6,0.3-t*0.3,0.03,30,-0.1); stickers=[{e:'👂',x:0.2,y:0.36,s:140,t0:0.02,shake:1},{e:'🔊',x:0.82,y:0.36,s:120,t0:0.1}]; flash=t<0.05?0.3:0; });
sh(at(0,'message'),t=>{ school(7); card('✏️ typing...',['hey so...','never mind'],{del:true}); crowd(t,false,true); orb(SX,5,-6,30,0.1-t*0.1,0.3,44); });
sh(at(0,'almost'),t=>{ school(9); put(me,SX,0,'grin',0); holdPhone(me,phMe,t); me.headG.rotation.x=0.35; on(me,4.4-t*0.5,0.2,0.25,30,-0.2); stickers=[{e:'🗑️',x:0.8,y:0.3,s:130,t0:0.03}]; pop('NEVER SENT 🚫',R,120,0.03,0.82,1); });
// 1 best friend: your haircut is brave
sh(PH[1],t=>{ school(8); put(bff,SX-1,0,'laugh',0.4); holdPhone(bff,phK[2],t); bff.headG.rotation.x=0.25; tag(bff,'💬',GR,0,0.8); on(bff,6-t*0.8,0.5-t*0.3,0.08,34,-0.3); stickers=[{e:'😂',x:0.82,y:0.32,s:120,t0:0.05}]; pop('BEST FRIEND',GR,120,0.05,0.82,0); });
sh(at(1,'your'),t=>{ school(8); card('💬 almost sent · BFF',['your haircut','is... brave 😬'],{del:true,col:GR,t0:at(1,'your')}); put(me,SX,0,'scared',0); orb(SX,5,0,13-t,0.2,0.15,40); });
sh(at(1,'brave'),t=>{ school(9); put(me,SX,0,'sad',0); me.armL.rotation.set(-2.9,0,-0.3); on(me,4.2-t*0.4,-0.3+t*0.3,0.03,30,-0.1); stickers=[{e:'💇',x:0.2,y:0.3,s:130,t0:0.02}]; pop('BRAVE?? 😭',PK,140,0.03,0.82,1); camera.position.x+=nshake(t,0.03); });
// 2 crush: hi x47
sh(PH[2],t=>{ school(8); put(crush,SX+1,-2,'smile',-0.3); holdPhone(crush,phK[1],t); crush.headG.rotation.x=0.3; tag(crush,'💘',PK,0,0.8); on(crush,6.5-t*0.8,-0.5+t*0.3,0.08,34,-0.3); stickers=[{e:'💘',x:0.18,y:0.32,s:120,t0:0.05}]; pop('MY CRUSH 💘',PK,120,0.05,0.82,0); });
sh(at(2,'almost'),t=>{ school(8); card('💬 almost sent · 💘',['hi'],{del:NOW>at(2,'forty')-0.25,col:PK,t0:at(2,'hi')}); put(crush,SX+1,-2,'smile',0); orb(SX+1,5,-2,12,-0.3,0.15,40); });
sh(at(2,'forty'),t=>{ school(9); put(me,SX,0,'laugh',0); me.root.position.y=Math.abs(Math.sin(t*9))*0.8; me.armL.rotation.z=-2.6; me.armR.rotation.z=2.6; on(me,6.5,0.4-t*0.4,0.08,34,-0.2); cnt(Math.min(47,Math.floor(1+t*60))+'x',PK,'👋'); glow={x:0.5,y:0.45,r:600,a:0.25,c:'255,90,140'}; pop('FORTY SEVEN 😍',PK,120,0.03,0.82,1); stickers=[{e:'💕',x:0.8,y:0.3,s:110,t0:0.1}]; });
// 3 everyone buzzing
sh(PH[3],t=>{ school(7); crowd(t,true,true); orb(SX,5,-9,30-t*3,0.4-t*0.3,0.3,44); camera.position.x+=nshake(t,0.05); pop('BZZZ 📳',Y,150,0.03,0.82,1); stickers=[{e:'📳',x:0.2,y:0.3,s:120,t0:0,shake:1},{e:'📳',x:0.8,y:0.36,s:110,t0:0.15,shake:1}]; });
sh(at(3,'almost'),t=>{ school(8); put(kids[0],SX-2,0,'laugh',0.3); holdPhone(kids[0],phK[0],t); put(kids[3],SX+2.5,-1,'grin',-0.4); holdPhone(kids[3],phK[3],t); tag(kids[0],'💬 12',R,0,0.8); tag(kids[3],'💬 30',Y,0,0.8); orb(SX,5,-0.5,13-t,-0.2+t*0.2,0.12,38); });
// 4 except mine, from my dad. zero. ever.
sh(PH[4],t=>{ school(7); put(me,SX+18,-19.5,'sad',0); holdPhone(me,phMe,t); orb(SX+18,3.8,-19,10-t*1.5,0.6-t*0.2,0.15,38); tag(me,'💬',R,0,1); stickers=[{e:'😶',x:0.8,y:0.32,s:120,t0:0.05}]; });
sh(at(4,'from'),t=>{ yard(8); put(dad,0,-8,'smile',0.3); idle(dad,t,3); tag(dad,'DAD 💬 0',B_,0,0.8); orb(0,6.5,-8,15-t*1.5,0.5-t*0.2,0.1,38); stickers=[{e:'👨',x:0.82,y:0.32,s:120,t0:0.05}]; });
sh(at(4,'zero'),t=>{ yard(8); put(me,0,-6,'sad',0); holdPhone(me,phMe,t); me.headG.rotation.x=0.3; on(me,4.4-t*0.4,-0.2,0.2,30,-0.2); cnt('0',B_,'👨'); pop('ZERO. EVER. 😶',B_,120,0.03,0.82,1); tint='rgba(0,10,40,0.18)'; });
// 5 one night, phone won't stop
sh(PH[5],t=>{ bedNight(4); lie(me,'sleep'); face(me,6.5-t*0.8,0.3); stickers=[{e:'🌙',x:0.82,y:0.14,s:130,t0:0}]; pop('ONE NIGHT 🌙',B_,120,0.05,0.82,0); });
sh(at(5,'phone'),t=>{ bedNight(5); lie(me,'scared'); me.armR.rotation.set(-2.6,0,0); phMe.visible=true; glowL.position.set(BX,6,-2); glowL.intensity=3+Math.sin(t*40)*1.5; face(me,5-t*0.6,0.1); camera.position.x+=nshake(t,0.08); flash=t<0.05?0.35:0; stickers=[{e:'📳',x:0.25,y:0.3,s:140,t0:0,shake:1},{e:'📳',x:0.78,y:0.34,s:120,t0:0.1,shake:1}]; pop("BZZZZZZ 📳",Y,130,0.03,0.82,1); });
// 6 312 almost messages all from dad, all the same
sh(PH[6],t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0.2; glowL.position.set(BX,6,1); glowL.intensity=3; on(me,7-t*1.2,-0.3+t*0.3,0.08,34,0.2); cnt(Math.min(312,Math.floor(ease(Math.min(1,t/1.4))*312)),Y,'💬'); camera.position.x+=nshake(t,0.03); });
sh(at(6,'almost'),t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=0.8; card('💬 almost sent · ???',['...','...'],{stack:Math.min(6,1+Math.floor(t*8)),col:Y}); cnt(312,Y,'💬'); on(me,8.5,0.2,0.12,36,0.4); });
sh(at(6,'all'),t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=0.8; card('💬 almost sent · DAD 👨',['...'],{stack:6,col:B_}); cnt(312,B_,'👨'); on(me,8-t,-0.3,0.12,36,0.4); flash=t<0.05?0.3:0; pop('ALL FROM DAD 👨',B_,110,0.03,0.82,1); });
sh(at(6,'all',1),t=>{ bedNight(7); sitUp(me,'scared'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0; glowL.position.set(BX,6,1); glowL.intensity=3; on(me,4-t*0.5,0.4-t*0.3,0.03,30,-0.1); stickers=[{e:'😳',x:0.8,y:0.3,s:120,t0:0.03}]; pop('ALL THE SAME',W_,120,0.03,0.82,1); });
// 7 C: Proud of you, buddy. (dad alone on the porch, typing and deleting)
sh(PH[7],t=>{ porch(6); put(dad,DX,DZ,'sad',0); holdPhone(dad,phDad,t); orb(DX,6.5,DZ,14-t*1.5,0.4-t*0.2,0.12,38); tag(dad,'✏️',B_,0,0.8); glow={x:0.5,y:0.4,r:600,a:0.18,c:'255,200,120'}; });
sh(at(7,'you'),t=>{ porch(6); card('💬 DAD · typing...',['Proud of you,','buddy. ❤️'],{col:B_,t0:at(7,'proud'),green:true}); put(dad,DX,DZ,'sad',0); holdPhone(dad,phDad,t); orb(DX,6.5,DZ,11,0.2,0.12,38); });
sh(at(7,'buddy'),t=>{ porch(7); put(dad,DX,DZ,'sad',0); holdPhone(dad,phDad,t); dad.headG.rotation.x=0.3; dad.headG.rotation.x=0.25; on(dad,4.6-t*0.5,0.2,0.15,30,-0.2); glow={x:0.5,y:0.4,r:600,a:0.22,c:'255,200,120'}; stickers=[{e:'🥲',x:0.8,y:0.3,s:120,t0:0.1}]; });
// 8 never knew how to press send
sh(PH[8],t=>{ porch(6); card('💬 DAD · typing...',['Proud of you,','buddy. ❤️'],{col:B_,t0:NOW-2,del:t>0.6}); put(dad,DX,DZ,'sad',0); holdPhone(dad,phDad,t); orb(DX,6.5,DZ,12,-0.4+t*0.2,0.12,38); });
sh(at(8,'press'),t=>{ porch(6); put(dad,DX,DZ,'sad',0); dad.headG.rotation.x=0.4; dad.armR.rotation.set(-0.3,0,0.1); phDad.visible=true; on(dad,6-t*0.6,0.6-t*0.2,0.06,34,-0.3); stickers=[{e:'👆',x:0.3,y:0.3,s:130,t0:0.03},{e:'❌',x:0.36,y:0.32,s:120,t0:0.3}]; pop('SEND? ❌',R,130,0.03,0.82,1); tint='rgba(0,10,40,0.2)'; });
// 9 I pressed it first
sh(PH[9],t=>{ bedNight(6); sitUp(me,'determined'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0.1; glowL.position.set(BX,6,1); glowL.intensity=3; on(me,5-t*0.6,0.3-t*0.3,0.05,32,0); pop('MY TURN 👆',GR,120,0.03,0.82,1); });
sh(at(9,'first'),t=>{ bedNight(6); card('💬 me → DAD',['Proud of you','too, Dad ❤️'],{col:GR,sent:t>0.95,t0:at(9,'first')+0.1}); sitUp(me,'smile'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0.1; on(me,8-t,0.3,0.12,36,0.4); });
sh(at(9,'too'),t=>{ porch(8); put(dad,DX,DZ,'cry',0); holdPhone(dad,phDad,t); dad.headG.rotation.x=0.1; on(dad,4.6-t*0.5,0.2-t*0.2,0.03,30,-0.1); glow={x:0.5,y:0.4,r:700,a:0.3,c:'255,200,120'}; flash=t<0.06?0.4:0; stickers=[{e:'❤️',x:0.8,y:0.3,s:130,t0:0.05},{e:'🥹',x:0.2,y:0.32,s:120,t0:0.15}]; });
// 10 question + loop
sh(PH[10],t=>{ porch(8); put(dad,DX+1,DZ,'laugh',-0.4); put(me,DX-1.6,DZ+0.6,'laugh',0.4); dad.armR.rotation.set(0,0,0.5); orb(DX,6,DZ,14-t,0.3,0.12,38); glow={x:0.5,y:0.4,r:700,a:0.25,c:'255,200,120'}; pop('WHAT WOULD YOURS SAY? 👇',Y,100,0.05,0.82,0); stickers=[{e:'💬',x:0.8,y:0.3,s:120,t0:0.1}]; });
sh(at(10,'because'),t=>{ school(7); crowd(t); put(me,SX,0,'scared',0); tag(me,'📳 ME',R,0,1.1); orb(SX,6,-6,30-t*3,-0.3+t*0.2,0.25,44); });
sh(at(10,'every'),t=>hook(t,1));
sh(at(10,'world'),t=>{ school(9); put(me,SX,0,'smile',0); holdPhone(me,phMe,t); me.headG.rotation.x=0.1; on(me,4.8-t*0.5,-0.3+t*0.3,0.03,30,-0.1); stickers=[{e:'💬',x:0.2,y:0.32,s:130,t0:0.02},{e:'👇',x:0.8,y:0.34,s:120,t0:0.1}]; pop('WHAT WOULD YOURS SAY? 👇',Y,100,0,0.82,0); });

// ---- chat card overlay ----
function drawMap(){}
function drawMsg(){ if(!msg) return; const age=NOW-msg.t0; if(age<0) return; const FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; const s=Math.min(1,age/0.12+0.0001);
  ctx.save(); ctx.translate(W/2,H*msg.y); ctx.scale(s,s); const pw=800, ph=150+msg.lines.length*92;
  for(let k=msg.stack;k>0;k--){ ctx.save(); ctx.translate(k*14,-k*26); ctx.rotate(k*0.02); rrect(-pw/2,-ph/2,pw,ph,50); ctx.fillStyle='rgba(235,240,255,0.9)'; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle=msg.col; ctx.stroke(); ctx.restore(); }
  rrect(-pw/2,-ph/2,pw,ph,50); ctx.fillStyle='rgba(255,255,255,0.97)'; ctx.fill(); ctx.lineWidth=8; ctx.strokeStyle=msg.col; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#778'; ctx.font=`800 42px ${FN}`; ctx.fillText(msg.hdr, 0, -ph/2+55);
  const tot=msg.lines.join(' ').length, shown=Math.floor(age*28); let used=0; ctx.fillStyle='#223'; ctx.font=`900 74px ${FN}`;
  msg.lines.forEach((l,i)=>{ const n=Math.max(0,Math.min(l.length,shown-used)); used+=l.length+1; if(n>0) ctx.fillText(l.slice(0,n),0,-ph/2+140+i*92); });
  if(msg.del && age>0.8){ ctx.save(); ctx.rotate(-0.15); ctx.font=`900 96px ${FN}`; ctx.lineWidth=10; ctx.strokeStyle='#fff'; ctx.strokeText('DELETED ✖',0,10); ctx.fillStyle='#ff4060'; ctx.fillText('DELETED ✖',0,10); ctx.restore(); }
  if(msg.sent){ ctx.font=`900 52px ${FN}`; ctx.fillStyle='#16b85a'; ctx.textAlign='right'; ctx.fillText('SENT ✓✓',pw/2-40,ph/2-40); }
  ctx.restore(); }
S.sort((a,b)=>a[0]-b[0]);
const B = S.map(s=>s[0]).concat([END]).map(b=>Math.round(b*30)/30+(b?1e-6:0));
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
  if(frame){ ctx.save(); ctx.lineWidth=70; ctx.strokeStyle='#fbfbf4'; ctx.strokeRect(35,35,W-70,H-70); ctx.fillStyle='#fbfbf4'; ctx.fillRect(0,H-300,W,300); ctx.fillStyle='#223'; ctx.font='900 90px "Noto Sans","DejaVu Sans",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(frame.txt,W/2,H-150); ctx.restore(); }
  if(phoneUI){ const pw=620, ph=820, x0=W/2-pw/2, y0=H*0.06, FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; ctx.save();
    rrect(x0-18,y0-18,pw+36,ph+36,72); ctx.fillStyle='#111'; ctx.fill(); rrect(x0,y0,pw,ph,56); ctx.fillStyle='#f7f7fb'; ctx.fill();
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#223'; ctx.font=`900 52px ${FN}`; ctx.fillText(phoneUI.title||'@me', W/2, y0+80);
    ctx.fillStyle='#778'; ctx.font=`800 40px ${FN}`; ctx.fillText('FOLLOWERS', W/2, y0+150);
    let fs=120; ctx.font=`900 ${fs}px ${FN}`; while(ctx.measureText(phoneUI.n).width>pw-60){ fs-=6; ctx.font=`900 ${fs}px ${FN}`; } ctx.fillStyle='#e8336a'; ctx.fillText(phoneUI.n, W/2, y0+245);
    ctx.fillStyle='#dde'; ctx.fillRect(x0+40,y0+320,pw-80,4);
    ctx.save(); ctx.beginPath(); ctx.rect(x0,y0+330,pw,ph-360); ctx.clip(); const off=-(phoneUI.scroll||0)*260;
    phoneUI.rows.forEach((r,i)=>{ const y=y0+400+i*115+off; rrect(x0+30,y-48,pw-60,96,30); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle='#e2e2ee'; ctx.lineWidth=3; ctx.stroke();
      ctx.font=`66px "Noto Color Emoji"`; ctx.textAlign='left'; ctx.fillText(r.e,x0+55,y+4); ctx.font=`800 50px ${FN}`; ctx.fillStyle='#223'; ctx.fillText(r.name,x0+150,y+2); });
    ctx.restore();
    if(phoneUI.tap!==undefined){ const u=ease(phoneUI.tap/0.35); ctx.font='130px "Noto Color Emoji"'; ctx.textAlign='center'; ctx.fillText('👆', x0+pw*0.72, y0+400+80+(1-u)*260); if(phoneUI.tap>0.3&&phoneUI.tap<0.5){ ctx.beginPath(); ctx.arc(x0+pw*0.66,y0+400,30+(phoneUI.tap-0.3)*300,0,7); ctx.strokeStyle='rgba(232,51,106,0.7)'; ctx.lineWidth=8; ctx.stroke(); } }
    ctx.restore(); }
  drawMsg(); stickers.forEach((s,j)=>drawPop(s.e, s.x, s.y, s.s, t - s.t0, (j%2?0.15:-0.12), s.shake));
  if(counter){
    const txt = String(counter.n); ctx.save(); ctx.translate(W*0.5, H*0.085);
    ctx.font = '900 96px "DejaVu Sans Mono",monospace'; const tw = ctx.measureText(txt).width + 150;
    rrect(-tw/2,-62,tw,124,40); ctx.fillStyle='rgba(5,8,18,0.82)'; ctx.fill(); ctx.lineWidth=6; ctx.strokeStyle=counter.c; ctx.stroke();
    ctx.font='70px "Noto Color Emoji"'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(counter.e||'🧠', -tw/2+22, 4);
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
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
</script>
</body></html>
