// ================= BATTERY =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null;
function dayMode(cx,cz,ss=false){ setSun(cx,cz,ss); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=2.6,h=3){ cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }

// ---- classroom (x=300) ----
const CRX=300;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#e8e0f3',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,CRX,0,2); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,30,wall,CRX-13,8,2); box(0.4,16,30,wall,CRX+13,8,2);
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 78px "DejaVu Sans",sans-serif'; g.fillText('MATH',60,110); g.font='64px "DejaVu Sans",sans-serif'; g.fillText('3x + 7 = 22',80,220); g.fillText('x = ?',80,320);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const [x,z] of [[-6,1],[0,1],[6,1],[-6,7],[0,7],[6,7]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); }
}
// ---- bedroom (x=450) ----
const BRX=450;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#b8c8ee',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,BRX,0,2); box(34,16,0.4,wall,BRX,8,-9); box(0.4,16,30,wall,BRX-13,8,2); box(0.4,16,30,wall,BRX+13,8,2);
  box(7,1.6,11,std(0x6a4a2a,0.8),BRX,0.8,-3); box(6.6,0.9,10.4,std(0x4a6ad8,0.9),BRX,2.05,-2.6); box(5,0.6,2,std(0xffffff,0.9),BRX,2.7,-7.2); box(7,4,0.6,std(0x6a4a2a,0.8),BRX,2,-8.5);
  box(5.6,4.4,0.3,std(0xffffff,0.6),BRX+7.5,9,-8.7); box(5,3.8,0.35,M(0x1a2a5a),BRX+7.5,9,-8.65);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.8,24),M(0xfff4c0)); moon.position.set(BRX+8.5,9.6,-8.4); scene.add(moon);
  for(const [x,c] of [[-6,0xff8ab0],[-2.5,0x8ad0ff]]){ box(2.4,3,0.25,std(0x5a3a22,0.7),BRX+x,9.5,-8.7); box(2,2.6,0.3,M(c),BRX+x,9.5,-8.65); }
}
// ---- cafeteria (x=750) ----
const CFX=750;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f6e7c6',0.05,128,4), roughness:0.95}); const tile=new THREE.MeshStandardMaterial({map:noiseTex('#d8d8d0',0.06,128,6), roughness:0.8});
  box(40,0.2,34,tile,CFX,0,2); box(40,16,0.4,wall,CFX,8,-11); box(0.4,16,34,wall,CFX-16,8,2); box(0.4,16,34,wall,CFX+16,8,2);
  box(26,3.2,2.4,std(0xb8bcc4,0.3),CFX,1.6,-8); box(26,0.3,3,std(0xe0e4ea,0.2),CFX,3.3,-8); box(26,0.4,1.6,M(0xffe0a0),CFX,6.2,-8.9);
  for(let i=0;i<5;i++){ box(3,0.3,2,std(0xd84a3a,0.6),CFX-10+i*5,3.55,-8); box(2.4,0.2,1.4,M(0xffc84a),CFX-10+i*5,3.75,-8); }
  box(14,0.3,4,std(0x5aa0d8,0.6),CFX,2.6,4); box(0.4,2.5,0.4,std(0x555555,0.5),CFX-6,1.3,4); box(0.4,2.5,0.4,std(0x555555,0.5),CFX+6,1.3,4);
  box(14,0.3,1.4,std(0x5aa0d8,0.6),CFX,1.6,7); box(14,0.3,1.4,std(0x5aa0d8,0.6),CFX,1.6,1);
  // pizza slice on the table
  const pz=new THREE.Group(); pz.position.set(CFX,2.8,3.4); scene.add(pz); box(2,0.15,1.6,std(0xe8e8e8,0.5),0,0,0,pz); const sl=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.14,3),std(0xffc040,0.7)); sl.position.y=0.15; pz.add(sl); for(const [x,z] of [[0.2,0.1],[-0.3,-0.2],[0.1,-0.4]]) box(0.25,0.06,0.25,std(0xc0302a,0.7),x,0.24,z,pz);
}
// ---- bus (x=1000) ----
const BUX=1000;
{ const wall=std(0xf2c230,0.8), seatM=std(0x2a5ad0,0.85);
  box(16,0.2,40,std(0x55585e,0.9),BUX,0,0); box(16,0.3,40,std(0xeeeeee,0.9),BUX,11,0); box(0.4,11,40,wall,BUX-8,5.5,0); box(0.4,11,40,wall,BUX+8,5.5,0); box(16,11,0.4,wall,BUX,5.5,-20);
  for(let z=-16;z<=-4;z+=6){ for(const sx of [-4.4,4.4]){ box(5.6,1.4,2.6,seatM,BUX+sx,2.1,z); box(5.6,4,0.7,seatM,BUX+sx,3.6,z-1.4); }
    for(const sx of [-7.75,7.75]){ box(0.2,3.8,4.6,M(0xbfe6ff),BUX+sx,7.4,z); } }
  const lp=new THREE.PointLight(0xffe8c0,2,40,1.2); lp.position.set(BUX,9,0); scene.add(lp);
}

// ---- sprites: head tags ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=118; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>320&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
const bcol=n=>n>50?'#3bff8a':n>15?'#ffd23b':'#ff4060';
// battery tag over a kid's head: n = percent
function tag(k,n,dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; const lying=Math.abs(k.root.rotation.x)>1; const yy=lying?p.y+2.2*s:p.y+s*6.25; const zz=lying?p.z-2.5*s:p.z; sprAt(tagT('🔋'+Math.round(n)+'%',bcol(n)),p.x,yy+dy+Math.sin(NOW*5)*0.06,zz,2.6*s*b,1.3*s*b); }

// ---- cast ----
const me=kid({shirt:0x7a5aff, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const zoe=kid({shirt:0x2fd1a0, pants:0x3a3a5a, skin:'#8a5a3c', hair:0x1a1010, hairStyle:'pigtails', scale:1.0});
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }
const phMe=mkPhone(me), phZoe=mkPhone(zoe), phK=[0,1,2,3].map(i=>mkPhone(kids[i]));
const PHONES=[phMe,phZoe,...phK];
const ALL=[max,sis,bully,me,zoe,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
const glowL=new THREE.PointLight(0x9fd8ff,0,14,1.5); scene.add(glowL);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; spr.forEach(m=>m.visible=false); sprN=0; cubes.forEach(c=>c.m.visible=false); PHONES.forEach(p=>p.visible=false); glowL.intensity=0; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function sit(k){ k.legL.rotation.x=k.legR.rotation.x=-1.5; k.root.position.y=2.3-2*k.root.scale.y; }
function lie(k){ k.root.rotation.x=-Math.PI/2; k.root.position.y=0.55*k.root.scale.y; k.armL.rotation.z=-0.3; k.armR.rotation.z=0.3; }
function droop(k,t){ k.headG.rotation.x=0.35+Math.sin(t*3)*0.12; k.armL.rotation.z=0.1; k.armR.rotation.z=-0.1; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const yard=(k=7)=>{ dayMode(SX,-5); keyI=k; };
const cls=(k=8)=>{ dayMode(CRX,0); keyI=k; };
const bed=(k=8)=>{ dayMode(BRX,-2); keyI=k; };
const caf=(k=8)=>{ dayMode(CFX,0); keyI=k; };
const bus=(k=7)=>{ dayMode(BUX,0); keyI=k; };
const night='rgba(10,16,60,0.5)';
const Z=(x=0.82,y=0.2,t0=0.05)=>({e:'💤',x,y,s:150,t0});
const seatBus=(k,x,z,mood,ry=0)=>{ put(k,BUX+x,z,mood,ry); sit(k); k.root.position.y+=0.45; return k; };

// 0 HOOK: my battery hits 0% and I drop asleep in the middle of school
const hook=(t,q)=>{ yard(8); const down=t>0.5; put(me,SX,-5,down?'sleep':'scared',0.2); holdPhone(me,phMe,t);
  if(down){ lie(me); me.root.position.z+=0; } else me.root.position.x+=nshake(t,0.05,50);
  tag(me,down?0:1,0,1+(down?0.3*Math.max(0,1-(t-0.5)*5):0));
  flash=Math.abs(t-0.51)<0.05?0.6:0; orb(SX,down?2.5:5.4,-5,(down?12:13)-ease(t/1.2)*2.5,0.35-t*0.15,down?0.5:0.1,38);
  pop(q?'YOUR BATTERY? 👇':'0% = YOU SLEEP 😴',q?Y:R,125,0,0.77,!q); stickers=down?[Z(0.82,0.24,0.5),{e:'🔋',x:0.16,y:0.22,s:130,t0:0}]:[{e:'🔋',x:0.16,y:0.22,s:130,t0:0}]; };
sh(0,t=>hook(t));
sh(at(0,'battery'),t=>{ yard(8); put(me,SX,-5,'smile'); holdPhone(me,phMe,t); on(me,5.2-t*1,-0.4+t*0.3,0.3,32,0.2); counter={n:Math.round(lerp(100,82,Math.min(1,t)))+'%',c:'#3bff8a',e:'🔋'}; });
sh(at(0,'energy'),t=>{ yard(9); put(me,SX,-5,'laugh'); cheer(me,t); tag(me,100,0,1.15); on(me,8-t*1.3,0.3-t*0.3,0.06,34,0.6); stickers=[{e:'⚡',x:0.18,y:0.2,s:150,t0:0.05},{e:'⚡',x:0.82,y:0.26,s:130,t0:0.15}]; pop('BATTERY = ENERGY',GR,120,0.05,0.77,0); });
sh(at(0,'hit'),t=>{ yard(8); put(kids[2],SX,-5,'scared'); droop(kids[2],t); tag(kids[2],t<0.3?3:0,0,1.2+(t>0.3?0.3*Math.max(0,1-(t-0.3)*5):0)); kids[2].root.position.x+=nshake(t,0.04,50); on(kids[2],6.5-t*1.2,-0.3+t*0.2,0.05,32,0.7); flash=Math.abs(t-0.3)<0.04?0.4:0; });
sh(at(0,'fall'),t=>{ yard(8); put(kids[2],SX,-5,'sleep'); if(t>0.15) lie(kids[2]); else kids[2].root.rotation.x=-t/0.15*1.4; tag(kids[2],0); orb(SX,1.6,-5.5,9-t*1.5,0.6-t*0.3,0.55,38); stickers=[Z(0.8,0.2,0.15)]; });
sh(at(0,'wherever'),t=>{ yard(8); put(kids[0],SX-5,-3,'sleep'); lie(kids[0]); tag(kids[0],0); put(kids[1],SX+18,-20,'sleep'); sit(kids[1]); kids[1].root.position.y+=1.4; kids[1].headG.rotation.z=0.5; tag(kids[1],0); put(max,SX+6,-10,'sleep'); max.headG.rotation.x=0.5; tag(max,0); orb(SX+5,4,-9,30-t*4,-0.3+t*0.25,0.28,46); pop('ANYWHERE 💤',B_,140,0.05,0.77,0); });
// 6 Zoe always 100
sh(at(1,'zoe'),t=>{ yard(9); put(zoe,SX,-5,'laugh'); cheer(zoe,t); tag(zoe,100,0,1.15); on(zoe,8.5-t*1.4,0.3-t*0.3,0.06,34,0.6); stickers=[{e:'⚡',x:0.82,y:0.2,s:150,t0:0.05},{e:'😁',x:0.18,y:0.22,s:130,t0:0.15}]; pop('ZOE',GR,140,0.05,0.77,0); });
sh(at(1,'hundred'),t=>{ yard(9); put(zoe,SX,-5,'grin'); zoe.root.position.y=Math.abs(Math.sin(t*9))*1.2; zoe.armR.rotation.set(0,0,2.6); on(zoe,5.6-t,-0.35+t*0.3,0.2,32,0.6); counter={n:'100%',c:'#3bff8a',e:'🔋'}; flash=t<0.05?0.35:0; });
sh(at(1,"i'm"),t=>{ yard(8); put(me,SX,-5,'sad'); droop(me,t); tag(me,5,0,1.15); on(me,8-t*1.2,0.3-t*0.2,0.05,34,0.6); stickers=[{e:'🥱',x:0.82,y:0.2,s:150,t0:0.05}]; });
sh(at(1,'five'),t=>{ yard(8); put(me,SX,-5,(Math.floor(t*5)%2)?'sleep':'sad'); droop(me,t); on(me,6-t*0.6,0.2,0.08,32,0.2); pop('5% 🪫',R,160,0.03,0.8); counter={n:'5%',c:'#ff4060',e:'🪫'}; });
// 10 scroll all night
sh(PH[2],t=>{ bed(4); put(me,BRX,-4,'grin'); lie(me); me.root.position.y=2.9; me.root.position.z=-3; me.armR.rotation.set(-2.6,0,0); phMe.visible=true; glowL.position.set(BRX,6,-2); glowL.intensity=3; tint=night; orb(BRX,3.5,-3,13-t*2,0.5-t*0.3,0.5,40); counter={n:Math.round(lerp(60,4,Math.min(1,t/1.0)))+'%',c:'#ffd23b',e:'🔋'}; stickers=[{e:'🌙',x:0.82,y:0.12,s:130,t0:0},{e:'📱',x:0.18,y:0.2,s:120,t0:0.2}]; pop((2+Math.floor(t*3))+':00 AM',W_,110,0,0.77,0); });
sh(at(2,'morning'),t=>{ bed(10); put(me,BRX,-1.5,'scared'); sit(me); me.root.position.y+=0.8; droop(me,t); on(me,7.5-t*1,-0.3+t*0.3,0.06,34,0.4); stickers=[{e:'⏰',x:0.82,y:0.18,s:160,t0:0,shake:1}]; pop('MORNING ☀️',Y,140,0.03,0.77,0); flash=t<0.05?0.4:0; });
sh(at(2,'two'),t=>{ bed(9); put(me,BRX,-1.5,'sleep'); sit(me); me.root.position.y+=0.8; droop(me,t); tag(me,2,0,1.3+0.3*Math.max(0,1-t*5)); on(me,4.6-t*0.6,0.3,0.05,32,1.2); counter={n:'2%',c:'#ff4060',e:'🪫'}; tint=(Math.floor(t*6)%2)?'rgba(255,40,60,0.15)':null; });
// 13 asleep in math
sh(PH[3],t=>{ cls(8); put(me,CRX,-1.2,'sleep'); sit(me); me.headG.rotation.x=1.0; me.armL.rotation.set(-1.4,0,0.4); me.armR.rotation.set(-1.4,0,-0.4); tag(me,1); [[kids[0],-6],[kids[1],6]].forEach(([k,x])=>{ put(k,CRX+x,-1.2,'grin',x>0?-0.4:0.4); sit(k); }); orb(CRX,4.5,0,14-t*2.5,0.35-t*0.3,0.25,42); stickers=[Z(0.5,0.32,0.1),{e:'➗',x:0.18,y:0.14,s:120,t0:0.05}]; pop('MATH',W_,130,0.05,0.77,0); });
sh(at(3,'lunch'),t=>{ caf(8); put(me,CFX,-4,'sleep',Math.PI); me.headG.rotation.x=0.4; me.root.rotation.z=Math.sin(t*3)*0.06; put(kids[0],CFX+4,-4,'angry',Math.PI); put(kids[3],CFX+8,-4,'angry',Math.PI+0.3); put(kids[1],CFX-4,-4,'grin',Math.PI); tag(me,1); orb(CFX+2,5,-4,14-t*2,0.95-t*0.2,0.12,50); stickers=[Z(0.5,0.3,0.05),{e:'😤',x:0.82,y:0.2,s:130,t0:0.2}]; pop('LUNCH LINE',Y,120,0.05,0.77,0); });
sh(at(3,'face'),t=>{ caf(9); put(me,CFX,6.3,'sleep',Math.PI); sit(me); me.root.position.y+=0.1; const u=ease(Math.min(1,t/0.35)); me.headG.rotation.x=u*1.35; me.armL.rotation.set(-1.0,0,0.3); me.armR.rotation.set(-1.0,0,-0.3); orb(CFX,3.6,4.2,7.5-t*1.2,-2.4+t*0.3,0.3,36); flash=Math.abs(t-0.35)<0.04?0.5:0; stickers=[{e:'🍕',x:0.18,y:0.2,s:150,t0:0.33},Z(0.82,0.22,0.4)]; pop('FACE FIRST 🍕',R,130,0.33,0.77); });
// 16 bus home
sh(PH[4],t=>{ bus(8); seatBus(me,4.4,-4,'sad'); droop(me,t); holdPhone(me,phMe,t); seatBus(zoe,4.4,-10,'smile'); seatBus(kids[3],-4.4,-4,'grin'); tag(me,1); orb(BUX+3.4,5,-4,15-t*2.5,0.25-t*0.15,0.15,44); stickers=[{e:'🚌',x:0.82,y:0.14,s:140,t0:0.05}]; pop('BUS HOME',Y,120,0.05,0.77,0); });
sh(at(4,'hit'),t=>{ bus(6); seatBus(me,4.4,-4,'sleep'); me.headG.rotation.x=0.6; me.headG.rotation.z=0.4; tag(me,0,0,1.3+0.4*Math.max(0,1-t*5)); on(me,5.4-t*0.8,-0.4,0.05,32,0.6); flash=t<0.05?0.7:0; tint='rgba(0,0,10,'+Math.min(0.7,t*0.9)+')'; pop('0%',R,180,0.02,0.77); });
// 18 wake up at 90
sh(PH[5],t=>{ bus(9); seatBus(me,4.4,-4,t<0.25?'sleep':'scared',-0.4); me.headG.rotation.y=-0.5; tag(me,90,0,1.2); on(me,5.6-t,0.35-t*0.2,0.05,32,0.6); flash=t<0.08?0.8:0; pop('90%?! 😳',GR,150,0.1,0.77); });
sh(at(5,'zoe'),t=>{ bus(7); const x=BUX+4.4; seatBus(me,4.4,-4,'scared'); me.headG.rotation.y=0.6; put(zoe,x-2.4,-4,'sleep',0); sit(zoe); zoe.root.position.y+=0.45; zoe.root.rotation.z=-0.32; zoe.headG.rotation.z=-0.3; me.root.position.x+=0.8; tag(zoe,0); orb(x-0.8,4.6,-4,11-t*1.5,-0.15+t*0.2,0.1,38); stickers=[Z(0.2,0.24,0.1)]; tint='rgba(255,150,80,0.08)'; });
sh(at(5,'shoulder'),t=>{ bus(7); const x=BUX+4.4; seatBus(me,4.4,-4,'sad'); me.headG.rotation.y=0.6; me.root.position.x+=0.8; put(zoe,x-2.4,-4,'sleep',0); sit(zoe); zoe.root.position.y+=0.45; zoe.root.rotation.z=-0.32; zoe.headG.rotation.z=-0.3; orb(x-0.6,4.9,-4,7-t*0.8,0.15-t*0.1,0.08,34); stickers=[{e:'🥺',x:0.82,y:0.18,s:140,t0:0.1}]; });
// 21 phones plugged together (charge UI)
sh(PH[6],t=>{ bus(4); tint='rgba(8,10,30,0.6)'; seatBus(me,4.4,-4,'sad'); orb(BUX+3,5,-4,10,0.2,0.1,38); phoneUI={a:Math.max(0,8-t*6),an:'ZOE',b:Math.min(92,84+t*6),bn:'ME',dir:1}; });
sh(at(6,'gave'),t=>{ bus(7); const x=BUX+4.4; seatBus(me,4.4,-4,'cry'); me.headG.rotation.y=0.6; me.root.position.x+=0.8; put(zoe,x-2.4,-4,'sleep',0); sit(zoe); zoe.root.position.y+=0.45; zoe.root.rotation.z=-0.32; zoe.headG.rotation.z=-0.3; tag(zoe,0); tag(me,90); orb(x-0.8,4.8,-4,13-t*2,0.35-t*0.3,0.12,40); pop('ALL HER BATTERY 🔋',Y,115,0.05,0.77,0); });
// 23 "You needed it more."
sh(PH[7],t=>{ bus(8); put(zoe,BUX+2,-4,'smile',0); sit(zoe); zoe.root.position.y+=0.45; zoe.headG.rotation.z=-0.2; on(zoe,5.6-t*0.7,-0.2+t*0.15,0.06,32,-0.7); glow={x:0.5,y:0.35,r:520,a:0.25,c:'120,255,170'}; stickers=[{e:'💚',x:0.82,y:0.2,s:140,t0:0.2}]; });
sh(at(7,'more'),t=>{ bus(7); seatBus(me,4.4,-4,'cry'); me.headG.rotation.y=0.5; on(me,4.4-t*0.5,0.4,0.05,32,0.5); stickers=[{e:'🥹',x:0.82,y:0.2,s:150,t0:0.05}]; });
// 25 now I charge her every night
sh(PH[8],t=>{ bed(4); tint=night; put(me,BRX-1.6,-1,'smile',0.5); sit(me); me.root.position.y+=0.8; holdPhone(me,phMe,t); me.headG.rotation.x=0; put(zoe,BRX+1.6,-1,'smile',-0.5); sit(zoe); zoe.root.position.y+=0.8; holdPhone(zoe,phZoe,t); zoe.headG.rotation.x=0; glowL.position.set(BRX,6,1); glowL.intensity=3; tag(me,lerp(90,55,Math.min(1,t))); tag(zoe,lerp(5,55,Math.min(1,t))); orb(BRX,5,-1,14-t*2,-0.3+t*0.3,0.12,40); stickers=[{e:'🌙',x:0.82,y:0.12,s:120,t0:0},{e:'🔌',x:0.18,y:0.2,s:130,t0:0.1}]; pop('EVERY NIGHT 🔌',GR,120,0.05,0.77,0); });
sh(at(8,'because'),t=>{ yard(9); put(zoe,SX-1.5,-5,'laugh',0.3); put(me,SX+1.5,-5,'laugh',-0.3); cheer(me,t,0.5); cheer(zoe,t+0.3,0.5); tag(me,50); tag(zoe,50); orb(SX,5.8,-5,18-t*3,0.3-t*0.3,0.14,44); stickers=[{e:'🤝',x:0.82,y:0.18,s:140,t0:0.1}]; });
sh(at(8,'your'),t=>hook(t,1));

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
