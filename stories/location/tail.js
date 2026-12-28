// ================= LOCATION =================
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
const bff=kids[2];
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }
const phMe=mkPhone(me), phMe2=mkPhone(me2), phMom=mkPhone(mom), phK=[0,1,2,3].map(i=>mkPhone(kids[i])), phMax=mkPhone(max);
const ALL=[max,sis,bully,me,me2,mom,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; k.root.rotation.set(0,0,0); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; msg=null; mapUI=null;
  [phMe,phMe2,phMom,phMax,...phK].forEach(p=>p.visible=false); spr.forEach(s=>s.visible=false); sprN=0; glowL.intensity=0; nite(); porchL.intensity=0; doorG.rotation.y=0; blanket.visible=true;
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
// ---- map places (normalized 0..1 inside the phone map) ----
const PL={school:{x:0.24,y:0.22,e:'🏫',n:'SCHOOL'}, mall:{x:0.78,y:0.2,e:'🛍️',n:'MALL'}, lib:{x:0.22,y:0.62,e:'📚',n:'LIBRARY'}, crush:{x:0.74,y:0.52,e:'💘',n:''}, home:{x:0.55,y:0.84,e:'🏠',n:'HOME'}};
const ROUTE=[[0.24,0.22],[0.24,0.4],[0.55,0.4],[0.55,0.84]];
function along(u){ u=Math.max(0,Math.min(1,u)); const L=[]; let tot=0; for(let i=1;i<ROUTE.length;i++){ const d=Math.hypot(ROUTE[i][0]-ROUTE[i-1][0],ROUTE[i][1]-ROUTE[i-1][1]); L.push(d); tot+=d; } let r=u*tot; for(let i=0;i<L.length;i++){ if(r<=L[i]){ const f=r/L[i]; return [lerp(ROUTE[i][0],ROUTE[i+1][0],f),lerp(ROUTE[i][1],ROUTE[i+1][1],f)]; } r-=L[i]; } return ROUTE[ROUTE.length-1]; }
const crowdPos=[[kids[0],-12,-8],[kids[1],-8,-10],[kids[2],10,-9],[kids[3],14,-7],[max,-4,-14],[bully,6,-15]];
const crowd=(t,tags=true,phones=false)=>{ crowdPos.forEach(([k,x,z],i)=>{ put(k,SX+x,z,'grin',(i%2?-0.5:0.5)); idle(k,t,i); if(phones&&i<5) holdPhone(k,[...phK,phMax][i],t); if(tags&&i<5) tag(k,'📍',[R,B_,GR,Y,PK][i],0,0.8); }); };

// 0 HOOK
const hook=(t,q)=>{ school(7); crowd(t); put(me,SX,0,'scared',0); idle(me,t,9); tag(me,'📍 ME',R,0,1.1); orb(SX,4,-4,24-ease(t/1.2)*6,0.2-t*0.1,0.1,40); flash=t<0.06&&!q?0.5:0;
  pop(q?'WOULD YOU TURN IT OFF? 👇':'LOCATION: ALWAYS ON 📍',q?Y:W_,120,0,0.2,!q); stickers=[{e:'📍',x:0.85,y:0.32,s:120,t0:0.1},{e:'🛰️',x:0.15,y:0.32,s:110,t0:0.2}]; };
sh(0,t=>hook(t));
sh(at(0,'shared'),t=>{ school(7); mapUI={title:'EVERYONE 🌍',zoom:1,dots:[{p:[0.25,0.25],c:R,l:'😎'},{p:[0.3,0.2],c:B_,l:'🤓'},{p:[0.8,0.22],c:GR,l:'💅'},{p:[0.7,0.5],c:Y,l:'😴'},{p:[0.5,0.82],c:PK,l:'👵'},{p:[0.2,0.6],c:B_,l:'🤠'},{p:[0.45,0.4],c:GR,l:'🐶'}].map((d,i)=>({...d,p:[d.p[0]+Math.sin(NOW*2+i)*0.02,d.p[1]+Math.cos(NOW*2+i)*0.02]}))}; crowd(t,false,true); orb(SX,5,-6,30,0.1,0.3,44); });
sh(at(0,'forever'),t=>{ school(9); put(me,SX,0,'scared',0); tag(me,'📍 ME',R,0.6,0.45); on(me,4.6-t*0.6,0.3-t*0.3,0.03,30,-0.1); flash=t<0.05?0.35:0; pop('FOREVER 😳',R,140,0.03,0.82,1); });
// 1 Mom knows mall not library
sh(PH[1],t=>{ yard(8); put(mom,0,-8,'angry',0); holdPhone(mom,phMom,t); mom.headG.rotation.x=0.2; tag(mom,'📍 MOM',PK,0,0.8); orb(0,5.5,-8,12-t*1.5,0.5-t*0.2,0.1,38); stickers=[{e:'📱',x:0.82,y:0.32,s:120,t0:0.05}]; pop('MOM SEES ALL 👀',PK,120,0.05,0.82,0); });
sh(at(1,'mall'),t=>{ yard(8); mapUI={title:"MOM'S PHONE",zoom:1,dots:[{p:[PL.mall.x+0.02,PL.mall.y+0.06],c:R,l:'ME'}],ring:PL.mall}; put(mom,0,-8,'angry',0); orb(0,5,-8,14,0.4,0.2,40); });
sh(at(1,'library'),t=>{ yard(9); put(mom,0,-8,'angry',0); mom.armR.rotation.x=-2.6; mom.root.position.y=Math.abs(Math.sin(t*10))*0.3; on(mom,4.4-t*0.4,0.2-t*0.3,0.03,30,-0.2); camera.position.x+=nshake(t,0.06); flash=t<0.05?0.3:0; pop('NOT THE LIBRARY 😤',R,110,0.03,0.82,1); stickers=[{e:'📚',x:0.2,y:0.3,s:110,t0:0.03},{e:'❌',x:0.24,y:0.32,s:120,t0:0.15}]; });
// 2 best friend saw me walk past crush's house, eleven times
sh(PH[2],t=>{ school(8); put(bff,SX-1,0,'laugh',0.4); holdPhone(bff,phK[2],t); bff.headG.rotation.x=0.25; tag(bff,'📍',GR,0,0.8); on(bff,6-t*0.8,0.5-t*0.3,0.08,34,-0.3); stickers=[{e:'😂',x:0.82,y:0.32,s:120,t0:0.05}]; pop('BEST FRIEND',GR,120,0.05,0.82,0); });
sh(at(2,'walk'),t=>{ school(8); const u=(NOW-at(2,'walk'))*3.2; const ph=u%2<1?u%1:1-(u%1); mapUI={title:"BFF'S PHONE",zoom:1.6,cx:PL.crush.x,cy:PL.crush.y,trail:true,dots:[{p:[lerp(PL.crush.x-0.18,PL.crush.x+0.18,ph),PL.crush.y+0.05],c:R,l:'ME'}]}; put(bff,SX,0,'laugh',0); orb(SX,5,0,14,0.2,0.2,40); });
sh(at(2,'eleven'),t=>{ school(9); put(me,SX,0,'sad',0); me.headG.rotation.x=0.25; on(me,4.2-t*0.4,-0.3+t*0.3,0.03,30,-0.1); cnt('11x',R,'💘'); glow={x:0.5,y:0.45,r:600,a:0.25,c:'255,90,140'}; pop('ELEVEN TIMES 💀',PK,120,0.03,0.82,1); });
// 3 nobody can hide anything
sh(PH[3],t=>{ school(7); crowd(t,true,false); put(me,SX+18,-19.5,'scared',0); me.root.position.y=0; orb(SX+18,3.8,-19,10-t*1.5,0.6-t*0.2,0.15,38); tag(me,'📍 ME',R,0,1); stickers=[{e:'🙈',x:0.8,y:0.32,s:130,t0:0.05}]; });
sh(at(3,'hide'),t=>{ school(8); put(me,SX+18,-17.5,'scared',0); me.legL.rotation.x=-Math.PI/2; me.legR.rotation.x=-Math.PI/2; me.root.position.y=-1.6; tag(me,'📍 ME',R,-0.5,1.1+0.3*Math.max(0,1-t*5)); orb(SX+18,3,-17.5,9-t*1,-0.5+t*0.3,0.12,38); pop('NO SECRETS 🔓',Y,130,0.03,0.82,1); flash=t<0.05?0.3:0; });
// 4 one night, check the map, dot at school
const bedNight=(k=4)=>{ night(BX,-2,k); };
sh(PH[4],t=>{ bedNight(4); lie(me,'smile'); blanket.visible=false; me.armR.rotation.set(-2.6,0,0); phMe.visible=true; glowL.position.set(BX,6,-2); glowL.intensity=3; orb(BX,3.5,-3,14-t*2,0.5-t*0.3,0.5,40); stickers=[{e:'🌙',x:0.82,y:0.14,s:130,t0:0}]; pop('ONE NIGHT 🌙',B_,120,0.05,0.82,0); });
sh(at(4,'map'),t=>{ bedNight(4); lie(me,'smile'); blanket.visible=false; me.armR.rotation.set(-2.6,0,0); phMe.visible=true; glowL.position.set(BX,6,-2); glowL.intensity=4; face(me,5.5-t*0.6,0.1); mapUI={title:'MY MAP 🌙',zoom:1,night:true,dots:[{p:[0.25,0.6],c:B_,l:'😴'},{p:[0.8,0.25],c:GR,l:'😴'}]}; });
sh(at(4,'dot'),t=>{ bedNight(4); mapUI={title:'MY MAP 🌙',zoom:1+ease(t/0.6)*0.8,cx:PL.school.x,cy:PL.school.y,night:true,ring:PL.school,dots:[{p:[PL.school.x+0.03,PL.school.y+0.06],c:R,l:'ME'}]}; lie(me,'scared'); blanket.visible=false; orb(BX,3.5,-3,14,0.3,0.5,40); });
sh(at(4,'school'),t=>{ bedNight(5); lie(me,'scared'); blanket.visible=false; me.armR.rotation.set(-2.6,0,0); phMe.visible=true; glowL.position.set(BX,6,-2); glowL.intensity=4; face(me,3.4-t*0.4,-0.2); flash=t<0.05?0.3:0; pop('ME?? 🏫',R,140,0.03,0.82,1); });
// 5 but I'm in bed
sh(PH[5],t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0; glowL.position.set(BX,6,1); glowL.intensity=3; tag(me,'📍 ME',R,0,0.9); on(me,7-t*1.2,-0.3+t*0.3,0.08,34,0.2); camera.position.x+=nshake(t,0.05); pop("BUT I'M IN BED 🛏️",W_,110,0.03,0.82,1); tint='rgba(0,0,40,0.2)'; });
// 6 zoom in, dot moving, toward my house
sh(PH[6],t=>{ bedNight(5); mapUI={title:'MY MAP 🌙',zoom:1.8-ease(t/0.5)*0.6,cx:0.4,cy:0.45,night:true,dots:[{p:along(0.02),c:R,l:'ME'}]}; sitUp(me,'scared'); orb(BX,4,-4,12,0.2,0.3,40); stickers=[{e:'🔍',x:0.85,y:0.6,s:120,t0:0.05}]; });
sh(at(6,'moving'),t=>{ bedNight(5); const u=(NOW-at(6,'moving'))/2.4; mapUI={title:'MY MAP 🌙',zoom:1.25,cx:0.4,cy:0.5,night:true,path:true,dots:[{p:along(u*0.75),c:R,l:'ME'}],ring:PL.home}; cnt((0.9*(1-u*0.75)).toFixed(1)+' mi',R,'📍'); });
sh(at(6,'toward'),t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0; glowL.position.set(BX,6,1); glowL.intensity=3; on(me,4-t*0.5,0.4-t*0.3,0.03,30,-0.1); cnt('0.2 mi',R,'📍'); pop('TOWARD MY HOUSE 🏠',R,110,0.03,0.82,1); flash=t<0.05?0.3:0; });
// 7 stops at my front door — night exterior, figure walks up
sh(PH[7],t=>{ night(0,-15,4); nite(); porchL.intensity=6; put(me2,0+Math.sin(t)*0.1,-12-t*3.5,'smile',Math.PI); walk(me2,t,8,0.4); orb(0,4.5,-16,22-t*2,0.15,0.12,40); cnt('0.0 mi',R,'📍'); stickers=[{e:'👣',x:0.18,y:0.32,s:110,t0:0.05}]; });
sh(at(7,'front'),t=>{ night(0,-15,5); nite(); porchL.intensity=6; put(me2,0,-21.5,'smile',Math.PI); orb(0,5,-23,11-t*1.2,-0.4+t*0.2,0.05,36); tag(me2,'📍 ME',R,0,1); camera.position.x+=nshake(t,0.03); cnt('HOME',R,'📍'); });
sh(at(7,'door'),t=>{ night(0,-15,5); nite(); porchL.intensity=7; orb(0,4,-25,9-t*0.6,0.05,0.04,36); camera.position.x+=nshake(t,0.08); flash=t<0.05?0.3:0; pop('KNOCK KNOCK 🚪',Y,110,0.03,0.82,1); stickers=[{e:'✊',x:0.75,y:0.42,s:130,t0:0.02,shake:1}]; });
// 8 I open it. It's me. Holding my phone.
sh(PH[8],t=>{ night(0,-15,5); nite(); porchL.intensity=7; doorG.rotation.y=-ease(t/0.5)*1.6; put(me,0,-24.4,'scared',0); put(me2,0,-21.5,'smile',Math.PI); cam(40,5.5,5.8,-17,0,4.6,-24.5); });
sh(at(8,'me'),t=>{ night(0,-15,7); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; put(me2,0,-21.5,'grin',Math.PI); tag(me2,'📍 ME',R,0,0.9); cam(46,0.4+t*0.2,5.2,-25.3,0,5.0,-21.5); flash=t<0.06?0.6:0; pop("IT'S ME 😱",R,140,0.03,0.82,1); });
sh(at(8,'holding'),t=>{ night(0,-15,6); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; put(me,0,-24.4,'scared',0); put(me2,0,-21.5,'grin',Math.PI); holdPhone(me2,phMe2,t); me2.headG.rotation.x=0.1; orb(0,4.5,-23.5,10-t*0.8,0.9-t*0.15,0.1,38); tag(me2,'📍 ME',R,0,0.8); tag(me,'📍 ?',Y,0,0.8); stickers=[{e:'📱',x:0.8,y:0.32,s:120,t0:0.05}]; });
// 9 C: Finally. You're the copy.
sh(PH[9],t=>{ night(0,-15,7); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; put(me2,0,-21.5,'grin',Math.PI); cam(44,-0.6+t*0.2,5.2,-25.3,0,5.0,-21.5); glow={x:0.5,y:0.4,r:600,a:0.2,c:'255,60,80'}; });
sh(at(9,"you're"),t=>{ night(0,-15,7); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; put(me,0,-24.4,'scared',0); on(me,4.4-t*0.5,0.15,0.02,30,-0.2); tag(me,'📍 ME',R,0.5,0.45); camera.position.x+=nshake(t,0.04); });
sh(at(9,'copy'),t=>{ night(0,-15,8); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; put(me,0,-24.4,'scared',0); put(me2,0,-21.5,'grin',Math.PI); tag(me,'📍 COPY',Y,0,1.1+0.3*Math.max(0,1-t*5)); tag(me2,'📍 ME',R,0,0.9); orb(0,4.4,-23.2,12-t*1.2,0.75,-0.03,38); camera.position.x+=nshake(t,0.06); flash=t<0.06?0.5:0; tint='rgba(120,0,20,0.18)'; pop("YOU'RE THE COPY 😳",R,110,0.03,0.82,1); });
// 10 question + loop
sh(PH[10],t=>{ night(0,-15,6); nite(); porchL.intensity=8; doorG.rotation.y=-1.6; mapUI={title:'YOUR MAP 📍',zoom:1,night:true,dots:[{p:[PL.home.x-0.03,PL.home.y-0.04],c:R,l:'ME'},{p:[PL.home.x+0.04,PL.home.y-0.03],c:Y,l:'ME'}],ring:PL.home,toggle:true}; put(me,0,-24.4,'scared',0); put(me2,0,-21.5,'grin',Math.PI); orb(0,5,-23.6,16,0.9,0.15,40); pop('WOULD YOU TURN IT OFF? 👇',Y,100,0.05,0.82,0); });
sh(at(10,'because'),t=>{ school(7); crowd(t); put(me,SX,0,'scared',0); tag(me,'📍 ME',R,0,1.1); orb(SX,6,-6,30-t*3,-0.3+t*0.2,0.25,44); });
sh(at(10,'everyone'),t=>hook(t,1));

// ---- phone map overlay ----
function drawMap(){ if(!mapUI) return; const m=mapUI, FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; const pw=720, ph=880, x0=W/2-pw/2, y0=H*0.13; ctx.save();
  rrect(x0-20,y0-20,pw+40,ph+40,80); ctx.fillStyle='#111'; ctx.fill(); rrect(x0,y0,pw,ph,62); ctx.fillStyle=m.night?'#1c2a3a':'#dff0d8'; ctx.fill();
  ctx.save(); rrect(x0,y0,pw,ph,62); ctx.clip();
  const z=m.zoom||1, cx=m.cx??0.5, cy=m.cy??0.5; const P=(u,v)=>[x0+pw/2+(u-cx)*pw*z, y0+ph*0.55+(v-cy)*(ph-150)*z];
  // parks/blocks
  ctx.fillStyle=m.night?'#24384a':'#bfe3b0'; for(const [u,v,w,h] of [[0.05,0.05,0.35,0.3],[0.6,0.05,0.35,0.28],[0.05,0.47,0.4,0.28],[0.62,0.45,0.32,0.3],[0.05,0.78,0.42,0.2],[0.65,0.78,0.3,0.2]]){ const [a,b]=P(u,v), [c,d]=P(u+w,v+h); ctx.fillRect(a,b,c-a,d-b); }
  // streets
  ctx.strokeStyle=m.night?'#4a5f78':'#ffffff'; ctx.lineWidth=26*z; ctx.lineCap='round';
  for(const v of [0.4,0.76]){ ctx.beginPath(); ctx.moveTo(...P(-0.5,v)); ctx.lineTo(...P(1.5,v)); ctx.stroke(); }
  for(const u of [0.24,0.55,0.5*0+0.92]){ ctx.beginPath(); ctx.moveTo(...P(u,-0.5)); ctx.lineTo(...P(u,1.5)); ctx.stroke(); }
  if(m.path){ ctx.strokeStyle='rgba(255,64,96,0.55)'; ctx.lineWidth=12*z; ctx.setLineDash([24,18]); ctx.beginPath(); ROUTE.forEach((r,i)=>i?ctx.lineTo(...P(...r)):ctx.moveTo(...P(...r))); ctx.stroke(); ctx.setLineDash([]); }
  if(m.trail){ ctx.strokeStyle='rgba(255,64,96,0.45)'; ctx.lineWidth=10*z; ctx.setLineDash([20,16]); for(let k=0;k<3;k++){ ctx.beginPath(); ctx.moveTo(...P(PL.crush.x-0.18,PL.crush.y+0.05+k*0.012)); ctx.lineTo(...P(PL.crush.x+0.18,PL.crush.y+0.05+k*0.012)); ctx.stroke(); } ctx.setLineDash([]); }
  // places
  for(const p of Object.values(PL)){ const [a,b]=P(p.x,p.y); if(m.ring===p){ const r=(50+((NOW*1.6)%1)*70)*z; ctx.beginPath(); ctx.arc(a,b,r,0,7); ctx.strokeStyle=`rgba(255,64,96,${1-((NOW*1.6)%1)})`; ctx.lineWidth=8; ctx.stroke(); }
    ctx.font=`${Math.round(70*Math.min(z,1.6))}px "Noto Color Emoji"`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(p.e,a,b);
    if(p.n){ ctx.font=`900 ${Math.round(30*Math.min(z,1.5))}px ${FN}`; ctx.lineWidth=7; ctx.strokeStyle=m.night?'#0c1520':'#ffffff'; ctx.strokeText(p.n,a,b+58*Math.min(z,1.6)); ctx.fillStyle=m.night?'#dfe8ff':'#334'; ctx.fillText(p.n,a,b+58*Math.min(z,1.6)); } }
  // dots
  (m.dots||[]).forEach((d,i)=>{ const [a,b]=P(...d.p); const pul=1+0.15*Math.sin(NOW*8+i); ctx.beginPath(); ctx.arc(a,b,34*pul,0,7); ctx.fillStyle=d.c; ctx.shadowColor=d.c; ctx.shadowBlur=30; ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=8; ctx.strokeStyle='#fff'; ctx.stroke();
    ctx.font=`900 ${d.l.length>2?40:46}px ${FN}`; ctx.textAlign='center'; ctx.textBaseline='middle'; const tw=ctx.measureText(d.l).width+34; rrect(a-tw/2,b-112,tw,64,24); ctx.fillStyle='rgba(10,12,24,0.88)'; ctx.fill(); ctx.fillStyle=d.c==='#ffd23b'?'#ffd23b':'#fff'; ctx.fillText(d.l,a,b-79); });
  ctx.restore();
  // header
  rrect(x0+40,y0+30,pw-80,90,40); ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.fill(); ctx.fillStyle='#223'; ctx.font=`900 48px ${FN}`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('📍 '+(m.title||'MAP'),W/2,y0+76);
  if(m.toggle){ const on=Math.floor(NOW*2)%2===0; rrect(x0+pw/2-120,y0+ph-130,240,96,48); ctx.fillStyle=on?'#3bff8a':'#888'; ctx.fill(); ctx.beginPath(); ctx.arc(on?x0+pw/2+72:x0+pw/2-72,y0+ph-82,40,0,7); ctx.fillStyle='#fff'; ctx.fill(); }
  ctx.restore(); }
function drawMsg(){ if(!msg) return; const age=NOW-msg.t0; if(age<0) return; const FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; const s=Math.min(1,age/0.12);
  ctx.save(); ctx.translate(W/2,H*0.3); ctx.scale(s,s); const pw=780, ph=150+msg.lines.length*92; rrect(-pw/2,-ph/2,pw,ph,50); ctx.fillStyle='rgba(255,255,255,0.96)'; ctx.fill(); ctx.lineWidth=8; ctx.strokeStyle='#b06bff'; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#778'; ctx.font=`800 42px ${FN}`; ctx.fillText('💬 her text', 0, -ph/2+55);
  const shown=Math.floor(age*6)+1; ctx.fillStyle='#223'; ctx.font=`900 76px ${FN}`; msg.lines.slice(0,shown).forEach((l,i)=>ctx.fillText(l,0,-ph/2+140+i*92)); ctx.restore(); }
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
  drawMsg(); drawMap(); stickers.forEach((s,j)=>drawPop(s.e, s.x, s.y, s.s, t - s.t0, (j%2?0.15:-0.12), s.shake));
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
