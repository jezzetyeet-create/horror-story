// ================= SWAP =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null;
function dayMode(cx,cz,ss=false){ setSun(cx,cz,ss); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xb98aff,0xffffff,0x40e0ff,0xffe08a][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=3,h=4){ cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }

// ---- classroom (x=300) ----
const CRX=300;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#e8e0f3',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,34,wood,CRX,0,4); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,34,wall,CRX-13,8,4); box(0.4,16,34,wall,CRX+13,8,4); box(34,16,0.4,wall,CRX,8,21);
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 96px "DejaVu Sans",sans-serif'; g.fillText('MATH TEST',60,130); g.font='64px "DejaVu Sans",sans-serif'; g.fillText('3x + 7 = 22',80,250); g.fillText('x = ?',80,340);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const [x,z] of [[-6,2],[0,2],[6,2],[-6,9],[0,9],[6,9],[0,15]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); }
  box(6,2.6,2.6,std(0x8a5a3a,0.8),CRX+6,1.3,-5.5); // teacher desk
}
// pizza boxes (shown in pizza shots)
const pizzas=new THREE.Group(); scene.add(pizzas);
for(const [x,z] of [[-6,2],[0,2],[6,2],[-6,9],[0,9],[6,9]]){ const g=new THREE.Group(); g.position.set(CRX+x,2.6,z); pizzas.add(g); box(2.4,0.12,2.0,std(0xe8e0d0,0.8),0,0,0,g); const sl=new THREE.Mesh(new THREE.CylinderGeometry(0.95,0.95,0.12,16),std(0xffc040,0.7)); sl.position.y=0.12; g.add(sl); for(const [a,b] of [[0.3,0.2],[-0.35,-0.15],[0.05,-0.45],[-0.2,0.4]]) box(0.26,0.06,0.26,std(0xc0302a,0.7),a,0.2,b,g); }
// ---- bedroom (x=450) ----
const BRX=450;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#b8c8ee',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,BRX,0,2); box(34,16,0.4,wall,BRX,8,-9); box(0.4,16,30,wall,BRX-13,8,2); box(0.4,16,30,wall,BRX+13,8,2);
  box(7,1.6,11,std(0x6a4a2a,0.8),BRX,0.8,-3); box(6.6,0.9,10.4,std(0x4a6ad8,0.9),BRX,2.05,-2.6); box(5,0.6,2,std(0xffffff,0.9),BRX,2.7,-7.2); box(7,4,0.6,std(0x6a4a2a,0.8),BRX,2,-8.5);
  box(5.6,4.4,0.3,std(0xffffff,0.6),BRX+7.5,9,-8.7); box(5,3.8,0.35,M(0x1a2a5a),BRX+7.5,9,-8.65);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.8,24),M(0xfff4c0)); moon.position.set(BRX+8.5,9.6,-8.4); scene.add(moon);
  // gaming desk + monitor
  box(6,0.3,3,std(0x333344,0.6),BRX-8,3,-6.5); box(0.3,3,0.3,std(0x222222,0.5),BRX-10.5,1.5,-6.5); box(0.3,3,0.3,std(0x222222,0.5),BRX-5.5,1.5,-6.5);
  box(4.6,2.8,0.3,std(0x111111,0.4),BRX-8,5,-7.6); box(4.2,2.4,0.35,M(0x40e0ff),BRX-8,5,-7.5);
  // calendar on wall
  box(2.6,3,0.2,M(0xffffff),BRX-3.5,9,-8.7); box(2.6,0.7,0.25,M(0xe63946),BRX-3.5,10.2,-8.65);
}
// ---- stage (x=600) ----
const STX=600;
{ box(40,0.2,34,std(0x1a1030,0.6),STX,0,2); box(40,20,0.4,std(0x2a1050,0.9),STX,10,-10); box(18,1.6,10,std(0x222233,0.4),STX,0.8,-5);
  for(let i=0;i<7;i++){ const b=box(0.3,14,0.3,M([0xff7ab8,0x40e0ff,0xffd23b][i%3]),STX-12+i*4,8,-9.6); b.rotation.z=(i-3)*0.12; }
  const sp=new THREE.PointLight(0xff7ab8,3,40,1.2); sp.position.set(STX,12,4); scene.add(sp); }
const mic=new THREE.Group(); scene.add(mic); box(0.25,1.2,0.25,std(0x222222,0.4),0,0,0,mic); box(0.5,0.5,0.5,std(0x888888,0.3),0,0.7,0,mic); mic.visible=false;
const headset=new THREE.Group(); scene.add(headset); box(1.6,0.25,0.3,std(0x111111,0.4),0,0.7,0,headset); box(0.3,0.7,0.7,std(0x3bff8a,0.4),-0.75,0.1,0,headset); box(0.3,0.7,0.7,std(0x3bff8a,0.4),0.75,0.1,0,headset); headset.visible=false;

// ---- sprites: head tags (who is INSIDE the body) ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=512; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,484,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=110; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>440&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),256,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,txt,col='#3bff8a',dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; const lying=Math.abs(k.root.rotation.x)>1; const yy=lying?p.y+3.2*s:p.y+s*6.25; const zz=lying?p.z+1.4*s:p.z; if(lying) b*=0.6; const sc=Math.min(s,1.1); sprAt(tagT(txt,col),p.x,yy+dy+Math.sin(NOW*5)*0.06,zz,3.4*sc*b,1.28*sc*b); }
const ME_T=()=>'ME 😱', TE_T=()=>'MR. T 👓';

// ---- cast ----
const me=kid({shirt:0x7a5aff, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const tch=kid({shirt:0xf4f4f0, pants:0x5a4a3a, skin:'#e8b890', hair:0xe8b890, scale:1.3});
{ const blk=std(0x111111,0.3); box(0.42,0.3,0.06,blk,-0.3,0.78,0.66,tch.headG); box(0.42,0.3,0.06,blk,0.3,0.78,0.66,tch.headG); box(0.25,0.06,0.06,blk,0,0.82,0.66,tch.headG);
  box(0.3,0.2,0.07,M(0xbfe6ff),-0.3,0.78,0.68,tch.headG); box(0.3,0.2,0.07,M(0xbfe6ff),0.3,0.78,0.68,tch.headG);
  box(0.36,1.6,0.08,std(0xd62839,0.6),0,3.1,0.52,tch.root); box(0.25,0.25,1.27,std(0x9a7a5a,0.9),-0.63,0.95,0,tch.headG); box(0.25,0.25,1.27,std(0x9a7a5a,0.9),0.63,0.95,0,tch.headG); }
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
const phMe=mkPhone(me);
const PHONES=[phMe];
const ALL=[max,sis,bully,me,tch,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
const glowL=new THREE.PointLight(0x9fd8ff,0,14,1.5); scene.add(glowL);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; spr.forEach(m=>m.visible=false); sprN=0; cubes.forEach(c=>c.m.visible=false); PHONES.forEach(p=>p.visible=false); glowL.intensity=0; pizzas.visible=false; mic.visible=false; headset.visible=false; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function sit(k){ k.legL.rotation.x=k.legR.rotation.x=-1.5; k.root.position.y=2.3-2*k.root.scale.y; }
function lie(k){ k.root.rotation.x=-Math.PI/2; k.root.position.y=0.55*k.root.scale.y; k.armL.rotation.z=-0.3; k.armR.rotation.z=0.3; }
function dance(k,t){ const b=Math.floor(t*4)%2; k.armL.rotation.set(0,0,b?-2.7:-0.6); k.armR.rotation.set(0,0,b?0.6:2.7); k.root.rotation.z=Math.sin(t*12)*0.15; k.headG.rotation.z=Math.sin(t*12+1)*0.25; k.legL.rotation.z=b?-0.3:0; k.legR.rotation.z=b?0:0.3; k.root.position.y=Math.abs(Math.sin(t*12))*0.6; }
function flail(k,t){ k.armL.rotation.set(Math.sin(t*23)*1.5,0,-1.2+Math.sin(t*17)); k.armR.rotation.set(Math.cos(t*19)*1.5,0,1.2+Math.cos(t*13)); k.legL.rotation.x=Math.sin(t*15)*0.7; k.root.rotation.z=Math.min(1.45,t*t*1.6); }
function inBed(k,mood){ put(k,BRX,-3,mood); lie(k); k.root.position.y=2.6+0.3*(k===tch?1:0); k.root.position.z=k===tch?-1.4:-2.6; return k; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8',PU='#b98aff';
const yard=(k=7)=>{ dayMode(SX,-5); keyI=k; };
const cls=(k=8)=>{ dayMode(CRX,3); keyI=k; };
const bed=(k=8)=>{ dayMode(BRX,-2); keyI=k; };
const stg=(k=6)=>{ dayMode(STX,-5); keyI=k; };
const night='rgba(10,16,60,0.5)';
const seatDesk=(k,x,z,mood)=>{ put(k,CRX+x,z+1.3,mood,Math.PI); sit(k); return k; };
const students=(mood='grin',skip=-1)=>{ [[max,-6,2],[kids[0],0,2],[kids[1],6,2],[kids[2],-6,9],[kids[3],0,9],[sis,6,9]].forEach(([k,x,z],i)=>{ if(i!==skip) seatDesk(k,x,z,mood); }); };
const studentsFace=(mood='grin')=>{ [[max,-6,2],[kids[0],0,2],[kids[1],6,2],[kids[2],-6,9],[kids[3],0,9],[bully,6,9]].forEach(([k,x,z])=>{ seatDesk(k,x,z,mood); }); };

// 0 HOOK: I'm asleep in bed... POOF, the teacher is in my bed
const hook=(t,q)=>{ bed(9); const sw=t>0.45; if(sw){ inBed(tch,'scared'); tag(tch,ME_T(),R); } else { inBed(me,'sleep'); }
  poof(BRX,3.4,-2.6,(t-0.4)*2.2,4,3); flash=Math.abs(t-0.46)<0.05?0.7:0;
  orb(BRX,3.2,-4.6,12-ease(Math.min(1,t/1.2))*3,0.4-t*0.2,0.85,40);
  pop(q?'WHO WOULD YOU GET? 👇':'BODY SWAP DAY 🔄',q?Y:PU,q?110:130,0,0.77,!q); stickers=[{e:'🔄',x:0.16,y:0.2,s:140,t0:0},...(sw?[{e:'😱',x:0.84,y:0.22,s:140,t0:0.47}]:[{e:'💤',x:0.84,y:0.22,s:130,t0:0}])]; };
sh(0,t=>hook(t));
sh(at(0,'once'),t=>{ yard(8); put(me,SX,-5,'grin'); me.armR.rotation.set(0,0,2.6); on(me,6-t*1,-0.3+t*0.3,0.08,32,0.4); counter={n:'1 DAY / YEAR',c:PU,e:'📅'}; });
sh(at(0,'swap'),t=>{ yard(8); const s=t>0.25; put(kids[2],SX-2.2,-5,s?'scared':'smile',0.3); put(kids[3],SX+2.2,-5,s?'shout':'smile',-0.3); tag(kids[2],s?'JAY':'LEO',s?Y:B_); tag(kids[3],s?'LEO':'JAY',s?B_:Y); poof(SX-2.2,4,-5,(t-0.2)*2.5); flash=Math.abs(t-0.25)<0.04?0.5:0; orb(SX,5,-5,15-t*2,-0.2+t*0.3,0.08,38); pop('SWAP! 🔄',PU,160,0.2,0.77); });
sh(at(0,'random'),t=>{ yard(8); [[kids[0],-8,-8],[kids[1],-3,-2],[max,3,-9],[bully,8,-3],[sis,0,-14]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,i%2?'scared':'grin',(i-2)*0.3); poof(SX-3,4,-2,((t*2+i*0.3)%1)*1.4); }); orb(SX,4,-6,30-t*4,0.3-t*0.3,0.28,46); stickers=[{e:'❓',x:0.2,y:0.2,s:150,t0:0},{e:'❓',x:0.8,y:0.26,s:130,t0:0.15}]; pop('RANDOM PERSON',Y,120,0.05,0.77,0); });
// 4 sister -> pop star
sh(PH[1],t=>{ stg(7); put(kids[1],STX,-5,'laugh'); kids[1].root.position.y=1.6+Math.abs(Math.sin(t*9))*0.4; kids[1].armR.rotation.set(-1.6,0,0.2); mic.visible=true; mic.position.set(STX+0.9,5.7+kids[1].root.position.y-1.6,-3.9); tag(kids[1],'MY SISTER 👧',PK); orb(STX,6.5,-5,11-t*2,0.35-t*0.4,0.12,36); tint='rgba(120,40,160,0.15)'; stickers=[{e:'🎤',x:0.16,y:0.2,s:140,t0:0},{e:'✨',x:0.84,y:0.24,s:140,t0:0.1}]; pop('POP STAR 🎤',PK,140,0.25,0.77,0); });
sh(at(1,'best'),t=>{ bed(7); put(kids[0],BRX-8,-3.6,'determined',Math.PI); sit(kids[0]); kids[0].armL.rotation.set(-1.4+Math.sin(t*30)*0.1,0,0); kids[0].armR.rotation.set(-1.4+Math.cos(t*30)*0.1,0,0); headset.visible=true; headset.position.set(BRX-8,kids[0].root.position.y+4.6+0.62,-3.6); tag(kids[0],'BESTIE 🤝',B_); glowL.position.set(BRX-8,5,-5); glowL.intensity=4; on(kids[0],11-t*1.5,1.9-t*0.2,0.15,38,0); stickers=[{e:'🎮',x:0.16,y:0.2,s:140,t0:0},{e:'🏆',x:0.84,y:0.22,s:130,t0:0.2}]; pop('PRO GAMER 🎮',B_,140,0.1,0.77,0); });
// 6 me? I wake up as my math teacher
sh(PH[2],t=>{ bed(8); inBed(me,'sleep'); orb(BRX,3.4,-2.6,6-t*1,-0.3+t*0.2,0.6,36); stickers=[{e:'⏰',x:0.82,y:0.2,s:150,t0:0.1,shake:1}]; pop('ME? 🤔',Y,140,0.02,0.77,0); });
sh(at(2,'wake'),t=>{ bed(9); put(tch,BRX,-3.5,'scared'); sit(tch); tch.root.position.y+=1.2; tch.armL.rotation.set(-0.5,0,-0.6); tch.armR.rotation.set(-0.5,0,0.6); tag(tch,ME_T(),R); on(tch,9-t*2,0.35-t*0.3,0.08,36,0.2); flash=t<0.05?0.5:0; });
sh(at(2,'math'),t=>{ bed(10); put(tch,BRX,-3.5,'shout'); sit(tch); tch.root.position.y+=1.2; tch.root.position.x+=nshake(t,0.06,60); on(tch,4.4-t*0.8,0,0.04,32,0.1); pop('MY MATH TEACHER 😱',R,110,0.02,0.77); stickers=[{e:'😱',x:0.16,y:0.2,s:150,t0:0.05}]; });
// 9 bald, tiny glasses
sh(PH[3],t=>{ bed(10); put(tch,BRX,-3.5,'sad'); sit(tch); tch.root.position.y+=1.2; tch.headG.rotation.x=0.35; on(tch,4.2-t*0.5,0.2,0.5,32,0.4); stickers=[{e:'✨',x:0.5,y:0.3,s:140,t0:0.15}]; pop('BALD 🥚',Y,150,0.05,0.77,0); });
sh(at(3,'tiny'),t=>{ bed(10); put(tch,BRX,-3.5,'scared'); sit(tch); tch.root.position.y+=1.2; on(tch,2.8-t*0.4,-0.25+t*0.2,0.02,30,-0.15); pop('TINY GLASSES 👓',B_,120,0.05,0.77,0); });
sh(at(3,'thirty'),t=>{ cls(9); studentsFace('grin'); cam(50,CRX+nshake(t,0.05),9,-7+t*0.8,CRX,3,8); counter={n:'30 👀',c:Y,e:'🧑‍🎓'}; });
sh(at(3,'staring'),t=>{ cls(9); studentsFace('angry'); max.mood('grin'); on(kids[0],4.6-t*1,Math.PI+0.1,0.04,32,0.4); stickers=[{e:'👀',x:0.82,y:0.2,s:150,t0:0.05}]; pop('STARING 👀',W_,130,0.05,0.77,0); });
// 13 cancel the test
sh(PH[4],t=>{ cls(9); put(tch,CRX-3,-5,'grin'); tch.armR.rotation.set(0,0,2.2+Math.sin(t*12)*0.4); tag(tch,ME_T().replace('😱','😎'),GR); orb(CRX-1,6.5,-6,15-t*2,0.3-t*0.3,0.08,40); stickers=[{e:'❌',x:0.5,y:0.32,s:260,t0:0.35,shake:1}]; pop('TEST CANCELLED',R,120,0.35,0.77); flash=Math.abs(t-0.35)<0.04?0.4:0; });
sh(at(4,'pizza'),t=>{ cls(9); studentsFace('laugh'); pizzas.visible=true; [max,kids[0],kids[1]].forEach((k,i)=>cheer(k,t+i*0.2,0.6)); [max,kids[0],kids[1]].forEach((k,i)=>{ sit(k); k.root.position.y+=Math.abs(Math.sin(t*10+i))*0.3; }); orb(CRX,3,5,10-t*1.5,Math.PI-0.3+t*0.2,0.35,42); stickers=[{e:'🍕',x:0.16,y:0.2,s:150,t0:0},{e:'🍕',x:0.84,y:0.24,s:140,t0:0.12},{e:'🤤',x:0.5,y:0.14,s:120,t0:0.25}]; pop('PIZZA PARTY 🍕',Y,120,0.05,0.77,0); });
sh(at(4,'no'),t=>{ cls(9); put(tch,CRX,-5,'laugh'); cheer(tch,t); tag(tch,'ME 😎',GR); on(tch,9-t*1.5,-0.3+t*0.4,0.06,36,0.4); stickers=[{e:'🎉',x:0.16,y:0.2,s:150,t0:0},{e:'📚',x:0.84,y:0.22,s:130,t0:0.1}]; pop('NO HOMEWORK! 🎉',GR,120,0.05,0.77); });
// 16 best day ever / then I see my body
sh(PH[5],t=>{ cls(9); studentsFace('laugh'); pizzas.visible=true; put(tch,CRX,-5.5,'laugh'); cheer(tch,t,1.2); orb(CRX,4.5,-1,16-t*2,0.15-t*0.2,0.2,46); stickers=[{e:'🥳',x:0.16,y:0.18,s:140,t0:0},{e:'🎊',x:0.84,y:0.2,s:140,t0:0.1}]; pop('BEST DAY EVER',GR,130,0.05,0.77,0); });
sh(at(5,'then'),t=>{ cls(8); put(tch,CRX,-5,t<0.3?'laugh':'scared'); tch.headG.rotation.y=-0.25*Math.min(1,t*4); on(tch,4.6-t*0.8,0.1,0.04,32,0.6); stickers=[{e:'❗',x:0.82,y:0.2,s:160,t0:0.3,shake:1}]; });
sh(at(5,'body'),t=>{ cls(8); seatDesk(me,0,15,'grin'); tag(me,TE_T(),Y); on(me,6-t*0.8,Math.PI+0.2,0.1,34,0); stickers=[{e:'😳',x:0.82,y:0.2,s:140,t0:0.1}]; pop('MY BODY?!',Y,140,0.05,0.77); });
// 19 filming dance videos
sh(PH[6],t=>{ cls(9); put(me,CRX,12,'laugh',Math.PI); dance(me,t); tag(me,TE_T(),Y); cam(40,CRX+nshake(t,0.1,20),6.5,1,CRX,5,12); stickers=[{e:'📱',x:0.16,y:0.2,s:140,t0:0},{e:'🕺',x:0.84,y:0.22,s:150,t0:0.1}]; pop('DANCE VIDEOS 🕺',PK,120,0.05,0.77,0); });
sh(at(6,'ten'),t=>{ cls(10); put(me,CRX,12,'grin',Math.PI); dance(me,t+0.5); on(me,7-t*1.5,Math.PI+0.3-t*0.5,0.08,34,0.2); counter={n:Math.round(lerp(120000,10000000,Math.min(1,t/0.9))).toLocaleString('en-US'),c:R,e:'👁️'}; stickers=[{e:'🔥',x:0.16,y:0.24,s:150,t0:0.1},{e:'❤️',x:0.84,y:0.28,s:130,t0:0.2}]; });
// 21 midnight swap back
sh(PH[7],t=>{ bed(5); tint=night; const sw=t>0.55; if(sw){ inBed(me,'scared'); } else inBed(tch,'sleep'); poof(BRX,3.4,-2.6,(t-0.5)*2.2,4,3); flash=Math.abs(t-0.56)<0.05?0.6:0; orb(BRX,3.3,-2.6,12-t*2,-0.5+t*0.3,0.5,40); counter={n:'12:00',c:B_,e:'🕛'}; });
sh(at(7,'now'),t=>{ yard(8); put(me,SX,-5,'scared'); [[max,-4,-1,0.6],[kids[0],4,-1,-0.6],[kids[1],-6,-4,0.9],[kids[3],6,-4,-0.9]].forEach(([k,x,z,r])=>{ put(k,SX+x,z,'laugh',r+Math.PI*0); k.root.rotation.y=Math.atan2(-x,-5-z); k.armR.rotation.set(-1.5,0,0); }); orb(SX,4,-3,20-t*3,0.2-t*0.3,0.45,44); stickers=[{e:'📱',x:0.16,y:0.2,s:130,t0:0},{e:'📱',x:0.84,y:0.24,s:130,t0:0.1}]; pop('WHOLE SCHOOL 😳',Y,120,0.05,0.77,0); });
sh(at(7,'dance'),t=>{ yard(8); put(me,SX,-5,'scared'); me.root.position.x+=nshake(t,0.05,50); on(me,5-t*1,0,0.05,32,0.4); stickers=[{e:'😰',x:0.82,y:0.2,s:150,t0:0.05}]; });
// 24 "Do the dance!"
sh(PH[8],t=>{ yard(9); [[max,-2.4],[kids[0],0],[kids[1],2.4]].forEach(([k,x],i)=>{ put(k,SX+x,-5,'shout'); k.armR.rotation.set(0,0,2.4+Math.sin(t*14+i)*0.4); k.root.position.y=Math.abs(Math.sin(t*10+i))*0.5; }); orb(SX,5.5,-5,12-t*2,-0.2+t*0.3,0.06,40); stickers=[{e:'📣',x:0.16,y:0.2,s:140,t0:0}]; });
// 25 I can't dance
sh(PH[9],t=>{ yard(9); put(me,SX,-5,t>0.6?'cry':'determined'); flail(me,t); orb(SX,4.5,-5,12-t*1,0.3,0.08,38); stickers=t>0.7?[{e:'💥',x:0.5,y:0.6,s:200,t0:0.7}]:[]; pop("I CAN'T DANCE 😭",R,115,0.1,0.77); });
sh(at(9,'wait'),t=>{ bed(8); put(me,BRX-3.5,-6.5,'determined',Math.PI); me.armR.rotation.set(-2.6,0,0.2); orb(BRX-3.5,8,-7,9-t*1.5,0.3-t*0.3,0.08,38); counter={n:Math.round(lerp(365,364,Math.min(1,t*2)))+' DAYS',c:PU,e:'📅'}; stickers=[{e:'⏳',x:0.84,y:0.22,s:130,t0:0.1}]; });
sh(at(9,'because'),t=>{ cls(9); put(tch,CRX,-5,'grin'); dance(tch,t); put(me,CRX-5,-2,'scared',0.6); orb(CRX-1.5,5,-4,16-t*2,0.25-t*0.3,0.1,40); stickers=[{e:'🕺',x:0.84,y:0.2,s:150,t0:0.05},{e:'😑',x:0.16,y:0.24,s:130,t0:0.2}]; pop('HE KEPT THE MOVES',Y,110,0.05,0.77,0); });
sh(at(9,'once'),t=>hook(t,1));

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
  if(phoneUI){ const FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; ctx.save(); const y0=H*0.1, pw=340, ph=600;
    const drawPh=(cx,lvl,name,col)=>{ const x0=cx-pw/2; rrect(x0-14,y0-14,pw+28,ph+28,56); ctx.fillStyle='#111'; ctx.fill(); rrect(x0,y0,pw,ph,44); ctx.fillStyle='#f7f7fb'; ctx.fill();
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#334'; ctx.font=`900 48px ${FN}`; ctx.fillText(name,cx,y0+70);
      const bx=cx-90, by=y0+150, bw=180, bh=320; rrect(cx-36,by-26,72,30,8); ctx.fillStyle='#334'; ctx.fill(); rrect(bx,by,bw,bh,26); ctx.lineWidth=12; ctx.strokeStyle='#334'; ctx.stroke();
      const f=Math.max(0,Math.min(1,lvl/100)); if(f>0){ rrect(bx+16,by+16+(bh-32)*(1-f),bw-32,(bh-32)*f,14); ctx.fillStyle=col; ctx.fill(); }
      ctx.fillStyle=col; ctx.font=`900 80px ${FN}`; ctx.fillText(Math.round(lvl)+'%',cx,y0+540); };
    const L=W*0.27, Rr=W*0.73; drawPh(L,phoneUI.a,phoneUI.an,phoneUI.a>50?'#2fd16a':phoneUI.a>15?'#ffb020':'#ff4060'); drawPh(Rr,phoneUI.b,phoneUI.bn,phoneUI.b>50?'#2fd16a':phoneUI.b>15?'#ffb020':'#ff4060');
    ctx.beginPath(); ctx.moveTo(L,y0+ph+14); ctx.bezierCurveTo(L,y0+ph+220,Rr,y0+ph+220,Rr,y0+ph+14); ctx.lineWidth=18; ctx.strokeStyle='#eee'; ctx.stroke();
    for(let k=0;k<6;k++){ const u=((NOW*0.9+k/6)%1); const v=phoneUI.dir>0?u:1-u; const x=(1-v)**3*L+3*(1-v)**2*v*L+3*(1-v)*v*v*Rr+v**3*Rr, y=(1-v)**3*(y0+ph+14)+3*(1-v)**2*v*(y0+ph+220)+3*(1-v)*v*v*(y0+ph+220)+v**3*(y0+ph+14); ctx.font='60px "Noto Color Emoji"'; ctx.fillText('⚡',x,y); }
    ctx.restore(); }
  stickers.forEach((s,j)=>drawPop(s.e, s.x, s.y, s.s, t - s.t0, (j%2?0.15:-0.12), s.shake));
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
