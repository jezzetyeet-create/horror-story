// ================= NAME DING =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null, msg = null, mapUI = null, rings = [];
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const nightSky = gradTex([[0,'#070b22'],[0.6,'#16204a'],[1,'#2a3566']]);
function night(cx,cz,k=9){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0c1230); scene.fog.near=40; scene.fog.far=160;
  sun.color.set(0x9fb8ff); sun.intensity=0.9; sun.position.set(cx+20,40,cz+40); hemi.color.set(0x8aa0ff); hemi.groundColor.set(0x2a2240); hemi.intensity=0.75; keyI=k; }

// ---- my bedroom at BX=700 ----
const BX=700;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#5a7ad0',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(8,5);
  box(34,0.2,30,wood,BX+2,0,4); box(34,18,0.4,wall,BX+2,9,-9.2); box(0.4,18,30,wall,BX-15,9,4); box(0.4,18,30,wall,BX+19,9,4);
  box(10,0.1,7,std(0xffb02a,0.95),BX,0.12,3);
  box(6,5,0.3,std(0xf2f2ee,0.6),BX-7,11,-9); box(5.2,4.2,0.35,M(0x1a2a5a),BX-7,11,-8.95);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.9,24),M(0xfff6cc)); moon.position.set(BX-5.8,11.8,-8.7); scene.add(moon);
  const w=5; for(const lx of [-w/2+0.3,w/2-0.3]) for(const lz of [-8.6,-0.6]) box(0.4,1.6,0.4,std(0x6a4426,0.8),BX+lx,0.8,lz);
  box(w,0.5,8.4,std(0x7a5030,0.8),BX,1.6,-4.6); box(w,2.6,0.4,std(0x7a5030,0.8),BX,2.6,-8.9); box(w-0.2,0.6,8,std(0xf4f4f8,0.9),BX,2.1,-4.6); box(w-0.6,0.5,1.6,std(0xffffff,0.9),BX,2.6,-7.7);
  box(3.4,4.4,0.1,M(0xffd23b),BX+5,9,-8.95); box(2.6,1.2,0.12,M(0xffffff),BX+5,9.6,-8.9);
}
const blanket=box(4.8,0.5,4.4,std(0xff8c1a,0.9),BX,3.6,-4.0);
const glowL=new THREE.PointLight(0x9fd8ff,0,12,1.3); scene.add(glowL);
const yardL=new THREE.PointLight(0xffe0a0,0,40,1.1); scene.add(yardL);

// ---- tags over heads ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=100; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>320&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,txt,col='#ff4060',dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; sprAt(tagT(txt,col),p.x,p.y+s*6.25+dy+Math.sin(NOW*5+p.x)*0.06,p.z,2.6*s*b,1.3*s*b); }
function dtag(d,txt,col,dy=0,b=1){ const s=d.root.scale.y,p=d.root.position; sprAt(tagT(txt,col),p.x,p.y+s*11+dy+Math.sin(NOW*5)*0.06,p.z,2.6*b,1.3*b); }

// ---- cast ----
const me=kid({shirt:0x2a9aff, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.02});
const dad=kid({shirt:0x3a8a5a, pants:0x2a2a3a, skin:'#e0a878', hair:0x2a1a10, scale:1.25});
const crush=kids[1];
const pup=dogs[0];
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
const leash=new THREE.Group(); crush.armR.add(leash); leash.position.set(0,-1.8,0.2); box(0.12,0.12,3.2,std(0xff2050,0.5),0,-0.9,1.4,leash).rotation.x=0.6; leash.visible=false;
const ALL=[max,sis,bully,me,dad,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; k.root.rotation.set(0,0,0); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); pup.root.scale.setScalar(0.4); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; msg=null; mapUI=null; rings=[];
  leash.visible=false; spr.forEach(s=>s.visible=false); sprN=0; glowL.intensity=0; yardL.intensity=0; blanket.visible=true;
  scene.fog.near=60; scene.fog.far=220; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function lie(k,mood='scared'){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.rotation.set(-Math.PI/2,0,0); k.root.position.set(BX,2.4+0.5*s,-7.4+4.9*s); k.armL.rotation.z=-0.1; k.armR.rotation.z=0.1; return k; }
function sitUp(k,mood){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.position.set(BX,2.4-2*s+0.8,-5.6); k.legL.rotation.x=-Math.PI/2; k.legR.rotation.x=-Math.PI/2; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function face(k,H,az=0){ const s=k.root.scale.y,p=k.root.position; const hz=p.z-4.62*s; orb(p.x,p.y+0.6,hz,H,az,1.05,34); }
function onDog(d,H,az=0,el=0.1,fov=34){ const s=d.root.scale.y,p=d.root.position; orb(p.x,p.y+7*s,p.z+2*s,H,az,el,fov); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.2,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const school=(k=6)=>{ setSun(SX,-5,false); scene.fog.color.set(0xcfe6f5); keyI=k; };
const bedNight=(k=4)=>{ night(BX,-2,k); };
const yard=(k=6)=>{ night(0,-4,k); hemi.intensity=1.0; yardL.position.set(0,12,6); yardL.intensity=2.2; };
const cnt=(n,c=Y,e='🔔')=>{ counter={n:String(n),c,e}; };
// ding: bell pops near my head, gold rings spread, camera jolts
const ding=(t,t0=0,x=0.5,y=0.3)=>{ const a=t-t0; if(a<0) return; rings.push({x,y,a}); stickers.push({e:'🔔',x:x+(x<0.5?0.22:-0.22),y:y-0.06,s:150,t0}); if(a<0.18){ camera.position.x+=nshake(a,0.08); camera.position.y+=nshake(a+1,0.06); } if(a<0.05) flash=Math.max(flash,0.22); };
const crowdPos=[[kids[0],-12,-8],[kids[2],10,-9],[kids[3],14,-7],[max,-4,-14],[bully,6,-15]];
const crowd=(t)=>{ crowdPos.forEach(([k,x,z],i)=>{ put(k,SX+x,z,'grin',(i%2?-0.5:0.5)); idle(k,t,i); }); };
const card=(hdr,lines,o={})=>{ msg={t0:o.t0??NOW-0.5,hdr,lines,col:o.col||'#b06bff',del:o.del,sent:o.sent,stack:o.stack||0,y:o.y||0.3,green:o.green,shot:o.shot}; };
const meTag=(b=1)=>tag(me,'🔔 SAM',Y,0,b);

// 0 HOOK
const hook=(t,q)=>{ school(7); crowd(t); put(crush,SX+5,-3,'smile',-0.4); idle(crush,t,3); put(me,SX,0,'scared',0); idle(me,t,9); meTag(1.1); orb(SX,4,-3,24-ease(t/1.2)*6,0.2-t*0.1,0.1,40); if(!q){ ding(t,0.05,0.5,0.34); }
  pop(q?"WHAT'S YOUR NAME? 👇":'NAME = DING 🔔',q?Y:W_,q?110:130,0,0.2,!q); };
sh(0,t=>hook(t));
sh(at(0,'ding'),t=>{ school(9); put(me,SX,0,'scared',0); me.headG.rotation.z=-0.2; on(me,4.6-t*0.6,0.3-t*0.3,0.03,30,-0.1); ding(t,0.02,0.5,0.32); pop('DING! 🔔',Y,150,0.05,0.82,1); });
sh(at(0,'someone'),t=>{ school(7); crowd(t); put(me,SX,0,'smile',0); card('🗣️ someone says',['"SAM!"'],{t0:at(0,'someone')-0.1,col:Y}); orb(SX,5,-6,30,0.1-t*0.1,0.3,44); });
sh(at(0,'name'),t=>{ school(9); put(me,SX,0,'shout',0); on(me,5-t*0.5,-0.4+t*0.2,0.05,32,-0.1); stickers.push({e:'📛',x:0.8,y:0.3,s:120,t0:0}); pop('SAM 📛',W_,130,0.03,0.82,0); });
// 1 crush said my name
sh(PH[1],t=>{ school(8); put(crush,SX+3,-2,'laugh',-0.3); idle(crush,t,1); on(crush,5-t*0.6,-0.3+t*0.2,0.05,32,-0.1); ding(t,0.02,0.5,0.34); pop('DING! 🔔',Y,140,0.02,0.82,1); });
sh(at(1,'crush'),t=>{ school(8); put(crush,SX+3,-2,'smile',-0.6); put(me,SX-2,0,'grin',0.6); orb(SX+0.5,4.5,-1,14-t*1.5,0.1,0.15,38); stickers.push({e:'💘',x:0.5,y:0.2,s:140,t0:0.05}); pop('MY CRUSH 💘',PK,120,0.05,0.82,0); });
sh(at(1,'name'),t=>{ school(9); put(me,SX-2,0,'laugh',0.2); me.armL.rotation.z=-2.6; me.armR.rotation.z=2.6; me.root.position.y=Math.abs(Math.sin(t*10))*0.5; on(me,7-t,0.2,0.1,34,0.2); meTag(); stickers.push({e:'😍',x:0.82,y:0.3,s:120,t0:0.05},{e:'💕',x:0.18,y:0.34,s:110,t0:0.15}); });
// 2 ding ding ding, fifty
sh(at(2,'ding',0),t=>{ school(8); put(me,SX,0,'scared',0); on(me,4.6,0.4,0.05,30,-0.1); ding(t,0.02,0.3,0.32); cnt(1); });
sh(at(2,'ding',1),t=>{ school(8); put(me,SX,0,'grin',0); me.headG.rotation.z=0.25; on(me,4.4,-0.4,0.05,30,-0.1); ding(t,0.02,0.7,0.32); cnt(2); });
sh(at(2,'ding',2),t=>{ school(8); put(me,SX,0,'shout',0); on(me,5.4,0,0.2,32,-0.1); ding(t,0.02,0.5,0.3); cnt(3); });
sh(at(2,'fifty'),t=>{ school(8); crowd(t); put(crush,SX+5,-3,'laugh',-0.4); put(me,SX,0,'laugh',0); me.root.position.y=Math.abs(Math.sin(t*12))*0.5; me.armL.rotation.z=-2.6; me.armR.rotation.z=2.6; orb(SX,4,-2,20-t*3,-0.3+t*0.3,0.2,40); cnt(Math.min(50,3+Math.floor(t*40))); pop('FIFTY?! 😳',Y,130,0.03,0.82,1); for(let k=0;k<5;k++) ding(t,0.05+k*0.2,k%2?0.75:0.25,0.3+(k%3)*0.05); });
// 3 she definitely likes me
sh(PH[3],t=>{ school(9); put(me,SX-18,-19,'laugh',0); me.legL.rotation.x=-Math.PI/2; me.legR.rotation.x=-Math.PI/2; me.root.position.y=0.35; on(me,6.5-t*0.8,0.5-t*0.3,0.1,34,-0.3); glow={x:0.5,y:0.35,r:700,a:0.3,c:'255,120,170'}; stickers.push({e:'😍',x:0.2,y:0.3,s:130,t0:0.05},{e:'💘',x:0.8,y:0.28,s:130,t0:0.15}); pop('SHE LIKES ME 😍',PK,120,0.05,0.82,0); });
// 4 one night, a thousand dings
sh(PH[4],t=>{ bedNight(4); lie(me,'sleep'); face(me,6.5-t*0.8,0.3); stickers.push({e:'🌙',x:0.82,y:0.14,s:130,t0:0}); pop('ONE NIGHT 🌙',B_,120,0.05,0.82,0); });
sh(at(4,'heard'),t=>{ bedNight(5); lie(me,'scared'); me.root.position.y+=Math.abs(Math.sin(t*30))*0.3; face(me,5-t*0.6,0.1); for(let k=0;k<5;k++) ding(t,k*0.14,k%2?0.72:0.28,0.28+(k%3)*0.06); });
sh(at(4,'thousand'),t=>{ bedNight(6); sitUp(me,'scared'); me.root.position.y+=Math.abs(Math.sin(t*25))*0.25; me.armL.rotation.set(-2.7,0,-0.3); me.armR.rotation.set(-2.7,0,0.3); on(me,7-t,-0.3+t*0.3,0.08,34,0.2); cnt(Math.min(1000,Math.floor(ease(Math.min(1,t/0.9))*1000))); for(let k=0;k<7;k++) ding(t,k*0.11,[0.2,0.8,0.35,0.65,0.5,0.15,0.85][k],0.26+(k%3)*0.05); pop('1,000 DINGS 😵',R,130,0.03,0.82,1); });
// 5 followed them to the backyard
sh(PH[5],t=>{ yard(9); yardL.intensity=2.6; yardL.position.set(10,10,14); put(me,14,14,'scared',-2.4+t*0.2); me.root.position.x-=t*2.5; me.root.position.z-=t*2; walk(me,t); on(me,8,-2.6,0.12,36,-0.5); stickers.push({e:'🔔',x:0.2,y:0.36,s:110,t0:0.1},{e:'🔔',x:0.36,y:0.42,s:90,t0:0.3}); tint='rgba(0,0,40,0.2)'; });
sh(at(5,'backyard'),t=>{ yard(6); put(dad,0,-2,'laugh',Math.PI); pup.root.position.set(-2,0,-6); pup.root.rotation.y=0.4; dogAnim(pup,t,0); orb(0,4,-3,22-t*2,-0.15,0.25,40); ding(t,0.1,0.5,0.35); pop('THE BACKYARD?! 🌙',B_,110,0.05,0.82,1); });
// 6 dad got a new puppy
sh(PH[6],t=>{ yard(8); put(dad,0,-2,'laugh',0.3); dad.armL.rotation.z=-2.4; dad.armR.rotation.z=2.4; on(dad,6-t*0.6,0.3-t*0.2,0.05,32,-0.2); tag(dad,'DAD',GR,0,0.8); flash=t<0.06?0.35:0; });
sh(at(6,'puppy'),t=>{ yard(8); pup.root.position.set(2,0,0); pup.root.rotation.y=-0.2+Math.sin(t*3)*0.2; dogAnim(pup,t,0); pup.root.position.y=Math.abs(Math.sin(t*9))*0.4; onDog(pup,6-t*0.8,0.1,0.15,34); stickers.push({e:'🐶',x:0.2,y:0.3,s:130,t0:0.03},{e:'❤️',x:0.82,y:0.32,s:110,t0:0.15}); pop('A PUPPY?! 🐶',Y,130,0.03,0.82,1); });
// 7 C: good boy, sam! sit, sam!
sh(PH[7],t=>{ yard(8); put(dad,0,-2,'laugh',0.4); dad.armR.rotation.x=-1.4; dad.root.position.y=Math.abs(Math.sin(t*8))*0.3; pup.root.position.set(3,0,1.5); pup.root.rotation.y=-1.6; dogAnim(pup,t,0); orb(1.5,4.2,0,15-t*0.8,0.5,0.12,38); });
sh(at(7,'sam',0),t=>{ yard(8); pup.root.position.set(2,0,0); pup.root.rotation.y=0; dogAnim(pup,t,0); onDog(pup,5.5,-0.3+t*0.3,0.15,34); dtag(pup,'🔔 SAM',Y,0,1); ding(t,0.02,0.5,0.3); });
sh(at(7,'sit'),t=>{ yard(8); put(dad,-1,-3,'grin',0.5); dad.armR.rotation.x=-1.6; dad.armR.rotation.z=0.3; pup.root.position.set(2.5,0,0); pup.root.rotation.y=-0.9; dogAnim(pup,t,0); pup.body.rotation.x=-Math.min(0.35,t*1.2); orb(0.7,4.5,-1.5,17-t,0.9,0.15,38); });
sh(at(7,'sam',1),t=>{ yard(9); put(me,-3,5,'scared',0.4); me.headG.rotation.z=-0.2; on(me,4.6-t*0.5,0.3-t*0.2,0.03,30,-0.1); ding(t,0.02,0.5,0.32); pop('DING! 🔔',Y,140,0.03,0.82,1); });
// 8 he named the dog after me
sh(PH[8],t=>{ yard(9); put(me,-3,5,'cry',0.6); me.armL.rotation.set(-2.6,0,-0.3); me.armR.rotation.set(-2.6,0,0.3); on(me,7-t,-0.2,0.08,34,0.2); stickers.push({e:'😭',x:0.82,y:0.3,s:130,t0:0.03}); pop('HE NAMED THE DOG... 😭',PK,110,0.03,0.82,1); });
sh(at(8,'dog'),t=>{ yard(9); put(me,-2.5,1,'shout',0.4); meTag(0.8); pup.root.position.set(2.2,0,1); pup.root.rotation.y=-0.6; dogAnim(pup,t,0); dtag(pup,'🔔 SAM',Y,0,1); orb(0,4,1,13-t,0.15,0.12,38); pop('SAM = SAM?! 🐶',Y,120,0.03,0.82,1); });
// 9 and my crush? she's his new dog walker
sh(PH[9],t=>{ yard(9); put(me,-2,3,'scared',-1.2); me.headG.rotation.y=-0.4; on(me,5.5-t*0.5,-0.5,0.05,32,-0.1); stickers.push({e:'💘',x:0.2,y:0.3,s:120,t0:0.05},{e:'❓',x:0.8,y:0.3,s:120,t0:0.15}); pop('MY CRUSH?! 💘',PK,120,0.03,0.82,1); });
sh(at(9,"she's"),t=>{ yard(9); put(crush,-6+t*2.2,6,'laugh',1.5); walk(crush,t); leash.visible=true; crush.armR.rotation.x=-0.5; pup.root.position.set(-2.5+t*2.2,0,6.5); pup.root.rotation.y=1.5; dogAnim(pup,t,0,true); orb(-3+t*2.2,3.5,6,16,0.2,0.12,40); dtag(pup,'🔔 SAM',Y,0,1); stickers.push({e:'🦮',x:0.82,y:0.3,s:130,t0:0.05}); pop('DOG WALKER 🦮',GR,120,0.05,0.82,1); });
sh(at(9,'walker'),t=>{ yard(9); put(crush,0,5,'laugh',0.5); leash.visible=true; crush.armR.rotation.x=-0.6; on(crush,5.2-t*0.5,0.4,0.05,32,-0.1); card('🗣️ my crush',['"Good boy, Sam!"'],{col:PK,t0:at(9,'walker')+0.1,y:0.22}); ding(t,0.2,0.5,0.4); });
// 10 question + loop
sh(PH[10],t=>{ yard(9); put(crush,-1.5,4,'laugh',0.5); put(me,2.5,4.5,'cry',-0.4); pup.root.position.set(0.5,0,6.5); pup.root.rotation.y=0.2; dogAnim(pup,t,0); orb(0.5,4.5,5,16-t,0.2,0.12,38); pop("WHAT'S YOUR NAME? 👇",Y,100,0.05,0.82,0); stickers.push({e:'🔔',x:0.82,y:0.3,s:120,t0:0.1}); });
sh(at(10,'because'),t=>{ school(7); crowd(t); put(me,SX,0,'scared',0); meTag(1.1); orb(SX,6,-6,30-t*3,-0.3+t*0.2,0.25,44); });
sh(at(10,'ding'),t=>hook(t,1));
sh(at(10,'someone'),t=>{ school(9); put(me,SX,0,'scared',0); me.headG.rotation.x=0.1; on(me,4.8-t*0.5,-0.3+t*0.3,0.03,30,-0.1); ding(t,0.3,0.5,0.32); pop("WHAT'S YOUR NAME? 👇",Y,100,0,0.82,0); });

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
  if(msg.shot && age>0.4){ ctx.save(); ctx.rotate(0.06); ctx.font=`900 70px ${FN}`; const tx='📸 SCREENSHOT'; ctx.lineWidth=10; ctx.strokeStyle='#fff'; ctx.strokeText(tx,0,ph/2+20); ctx.fillStyle='#ff4060'; ctx.fillText(tx,0,ph/2+20); ctx.restore(); }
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
  rings.forEach(r=>{ for(let j=0;j<3;j++){ const u=r.a*2.2-j*0.18; if(u<0||u>1) continue; ctx.beginPath(); ctx.arc(r.x*W,r.y*H,60+u*420,0,7); ctx.lineWidth=18*(1-u); ctx.strokeStyle=`rgba(255,210,59,${0.9*(1-u)})`; ctx.stroke(); } });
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
