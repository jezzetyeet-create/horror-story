// ================= FOLLOWERS =================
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

// ---- living room (x=600) ----
const LX=600;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f0dcea',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,LX,0,2); box(34,16,0.4,wall,LX,8,-9); box(0.4,16,30,wall,LX-13,8,2); box(0.4,16,30,wall,LX+13,8,2);
  box(14,0.1,8,std(0x4a7ac0,0.95),LX,0.12,1);
  const sf=std(0x8a5a3a,0.9); box(10,1.7,3,sf,LX,0.85,-6); box(10,3,0.9,sf,LX,2.7,-7.4); box(0.9,2.6,3,sf,LX-5,1.3,-6); box(0.9,2.6,3,sf,LX+5,1.3,-6);
  for(const [x,c] of [[-4,0xffd23b],[0,0x8ad0ff],[4,0xff8ab0]]){ box(2.6,2,0.25,std(0x5a3a22,0.7),LX+x,9.5,-8.7); box(2.2,1.6,0.3,M(c),LX+x,9.5,-8.65); }
  // ring light for the dance video
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,0.18,10,32),M(0xffffff)); ring.position.set(LX+6,6,4); ring.rotation.y=-0.6; scene.add(ring); box(0.15,5.5,0.15,std(0x222222,0.5),LX+6,2.9,4);
  const lp=new THREE.PointLight(0xffd8a0,2.5,30,1.5); lp.position.set(LX-8,6,-6); scene.add(lp);
}

// ---- sprites: head tags ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=130; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>320&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,n,col='#ffffff',dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; sprAt(tagT(n,col),p.x,p.y+s*6.25+dy+Math.sin(NOW*5)*0.06,p.z,2.4*s*b,1.2*s*b); }
function fadeKid(k,a){ k.root.traverse(o=>{ if(o.isMesh){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ const tr=a<0.999; if(m.transparent!==tr){ m.transparent=tr; m.needsUpdate=true; } m.opacity=a; m.depthWrite=!tr; }); } }); k.faded=a<0.999; }

// ---- cast ----
const me=kid({shirt:0xff8a2a, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const ava=kid({shirt:0xffffff, pants:0xff6fae, skin:'#f2c9a0', hair:0xf2d070, hairStyle:'long', scale:1.0});
const shades=new THREE.Group(); ava.headG.add(shades); for(const x of [-0.3,0.3]) box(0.46,0.3,0.05,M(0x111111),x,1.42,0.3,shades); shades.rotation.x=-0.5;
const bud=kid({shirt:0x2fbf71, pants:0x2d2d3a, skin:'#8a5a3c', hair:0x111111, hairStyle:'cap', scale:1.05});
const mom=kid({shirt:0xe85a7a, pants:0x3a3a44, skin:'#e0a878', hair:0x3a2414, hairStyle:'long', scale:1.2});
const gran=kid({shirt:0x9a7ad0, pants:0x4a4a5a, skin:'#f2c9a0', hair:0xd8d8d8, scale:1.12});
const specs=new THREE.Group(); gran.headG.add(specs); for(const x of [-0.3,0.3]) box(0.42,0.32,0.05,std(0x111111,0.4),x,0.72,0.64,specs); box(0.2,0.06,0.05,std(0x111111,0.4),0,0.76,0.64,specs);
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }
const phMe=mkPhone(me), phAva=mkPhone(ava), phMom=mkPhone(mom), phGran=mkPhone(gran), phBud=mkPhone(bud), phK=[0,1,2,3].map(i=>mkPhone(kids[i])), phMax=mkPhone(max);
const PHONES=[phMe,phAva,phMom,phGran,phBud,phMax,...phK];
const ALL=[max,sis,bully,me,ava,bud,mom,gran,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; if(k.faded) fadeKid(k,1); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; spr.forEach(m=>m.visible=false); sprN=0; cubes.forEach(c=>c.m.visible=false); PHONES.forEach(p=>p.visible=false); shades.visible=true; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function dance(k,t){ k.armL.rotation.set(Math.sin(t*12)*1.2,0,-1.2-Math.sin(t*12)*0.8); k.armR.rotation.set(-Math.sin(t*12)*1.2,0,1.2+Math.cos(t*12)*0.8); k.legL.rotation.x=Math.sin(t*12)*0.5; k.legR.rotation.x=-Math.sin(t*12)*0.5; k.root.position.y=Math.abs(Math.sin(t*12))*0.4; k.root.rotation.z=Math.sin(t*6)*0.15; k.headG.rotation.z=Math.sin(t*12)*0.3; }
function sit(k){ k.legL.rotation.x=k.legR.rotation.x=-1.5; k.root.position.y=2.3-2*k.root.scale.y; }
const sofa=(k,x,mood='smile',ry=0)=>{ put(k,LX+x,-5.6,mood,ry); sit(k); k.root.position.y-=0.13; return k; };
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const yard=(k=7)=>{ dayMode(SX,-5); keyI=k; };
const liv=(k=9)=>{ dayMode(LX,-2); keyI=k; };
const roll=(t,from,to,d=0.5)=>Math.round(lerp(from,to,ease(t/d)));
const fmt=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.0','')+'M':n>=1e3?Math.round(n/1e3)+'K':String(n);
const avaFans=(t,ph=1)=>{ [[kids[0],-4,-1.5,2.4],[kids[1],4,-1.5,-2.4],[kids[2],-5.5,-6,1.3],[kids[3],5.5,-6,-1.3],[max,0,1.2,Math.PI]].forEach(([k,x,z,ry],i)=>{ put(k,SX+x,z,'grin',ry); if(ph){ holdPhone(k,i<4?phK[i]:phMax,t+i); k.headG.rotation.x=0; } }); };

// 0 HOOK: a kid's count hits 0 and he poofs
const hook=(t,q)=>{ yard(8); put(me,SX-1.9,-4,t>0.55?'scared':'smile',0.35); holdPhone(me,phMe,t); tag(me,3,W_);
  if(t<0.55){ put(kids[2],SX+1.9,-5,'scared',-0.35); tag(kids[2],t<0.3?1:0,R,0,1+(t>0.3?0.3*Math.max(0,1-(t-0.3)*5):0)); kids[2].root.position.x+=nshake(t,0.05,50); }
  poof(SX+1.9,4,-5,(t-0.55)*1.4,3,4.5); flash=Math.abs(t-0.56)<0.05?0.6:0;
  orb(SX,5.6,-4.5,17-ease(t/1.2)*2.5,0.15-t*0.12,0.08,38);
  pop(q?'HOW MANY DO YOU HAVE? 👇':'0 FOLLOWERS = GONE 👻',q?Y:R,130,0,0.77,!q); stickers=[{e:'👥',x:0.85,y:0.22,s:130,t0:0.1}]; };
sh(0,t=>hook(t));
sh(at(0,'lose'),t=>{ yard(8); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); tag(me,3,W_,0,1.15); on(me,7.5-t*1.4,-0.35+t*0.3,0.08,34,0.5); counter={n:'3',c:'#ffffff',e:'👥'}; });
sh(at(0,'disappear'),t=>{ yard(8); put(kids[1],SX,-5,'scared',0); fadeKid(kids[1],Math.max(0,1-t*2.2)); tag(kids[1],0,R); orb(SX,4.6,-5,9-t*2,0.4-t*0.3,0.08,36); poof(SX,4,-5,(t-0.35)*1.5,3,4.5); pop('POOF 💨',W_,150,0.3,0.77,0); });
// 3 best friend 10K
sh(PH[1],t=>{ yard(9); put(bud,SX,-5,'grin'); cheer(bud,t,0.6); tag(bud,fmt(roll(t,2000,10000,0.6)),GR,0,1.2); on(bud,9-t*1.5,0.3-t*0.3,0.06,34,0.6); stickers=[{e:'😎',x:0.82,y:0.2,s:140,t0:0.1}]; });
sh(at(1,'ava'),t=>{ yard(9); put(ava,SX,-8+t*2.5,'smile'); walk(ava,t,5,0.3); tag(ava,'1M',Y,0,1.2); orb(SX,5.6,-8+t*2.5,9-t*1.2,-0.3+t*0.3,0.05,36); glow={x:0.5,y:0.3,r:520,a:0.3,c:'255,220,90'}; stickers=[{e:'👑',x:0.8,y:0.14,s:150,t0:0.1},{e:'✨',x:0.2,y:0.22,s:120,t0:0.2}]; });
sh(at(1,'popular'),t=>{ yard(8); put(ava,SX,-4,'grin'); ava.armR.rotation.set(0,0,2.4+Math.sin(t*10)*0.2); avaFans(t); tag(ava,'1M',Y); orb(SX,6,-4,24-t*3,0.25-t*0.25,0.2,46); stickers=[{e:'📸',x:0.18,y:0.2,s:130,t0:0.05},{e:'📸',x:0.82,y:0.24,s:130,t0:0.2}]; flash=(Math.floor(t*6)%3===0)?0.25:0; });
sh(at(1,'million'),t=>{ yard(9); put(ava,SX,-5,'grin'); ava.headG.rotation.z=0.15; on(ava,4.8-t*0.8,-0.2+t*0.2,0.25,32,1.4); tag(ava,'1M',Y,0,1+0.25*Math.max(0,1-t*4)); counter={n:Math.floor(lerp(900000,1000000,Math.min(1,t*2))).toLocaleString('en-US'),c:'#ffd23b',e:'👥'}; flash=t<0.05?0.4:0; });
// 7 I have three
sh(PH[2],t=>{ yard(8); put(me,SX,-5,'sad'); holdPhone(me,phMe,t); tag(me,3,W_,0,1.1); on(me,7-t*1.2,0.3-t*0.3,0.05,34,0.6); pop('3 😬',W_,170,0.05,0.77,0); });
sh(at(2,'mom'),t=>{ liv(9); put(mom,LX-2,-1,'smile',0.3); mom.armR.rotation.set(0,0,2.5+Math.sin(t*12)*0.3); on(mom,7-t*1,0.4-t*0.3,0.05,34,0.3); stickers=[{e:'👩',x:0.82,y:0.18,s:140,t0:0.05},{e:'❤️',x:0.2,y:0.22,s:110,t0:0.15}]; });
sh(at(2,'grandma'),t=>{ liv(9); sofa(gran,1,'grin',0); holdPhone(gran,phGran,t); gran.headG.rotation.x=0.1; on(gran,6.4-t*1,-0.3+t*0.3,0.08,34,-0.4); stickers=[{e:'👵',x:0.82,y:0.18,s:140,t0:0.05}]; });
sh(at(2,'dog'),t=>{ liv(9); const d=dogs[0]; d.root.position.set(LX,0,-1); d.root.rotation.y=0.3; dogAnim(d,t,0); orb(LX+1,8.0,2.2,10-t*1.2,0.4-t*0.3,0.08,36); stickers=[{e:'🐶',x:0.8,y:0.18,s:150,t0:0.05}]; pop('+ MY DOG',W_,130,0.05,0.77,0); });
// 11 cringe dance video
sh(PH[3],t=>{ liv(9); put(me,LX+2,0,'grin',0.5); dance(me,t); orb(LX+2,4.8,0,13-t*2,0.6-t*0.2,0.06,42); stickers=[{e:'🔴',x:0.12,y:0.08,s:80,t0:0}]; frame=null; pop('REC ●',R,90,0,0.08,0); });
sh(at(3,'cringe'),t=>{ liv(9); put(me,LX+2,0,'laugh',0.5); dance(me,t+0.3); on(me,6.5-t*0.6,0.5+t*0.4,0.08,34,0.4); stickers=[{e:'💃',x:0.82,y:0.18,s:150,t0:0.05}]; pop('CRINGE DANCE',PK,130,0.05,0.77,0); });
sh(at(3,'video'),t=>{ liv(9); put(me,LX+2,0,'grin',0.5); dance(me,t+0.6); orb(LX+2,4.6,0,9-t,-0.4+t*0.3,0.3,40); stickers=[{e:'😬',x:0.8,y:0.18,s:160,t0:0.05},{e:'📤',x:0.2,y:0.2,s:120,t0:0.15}]; });
// 14 even mom unfollows
sh(PH[4],t=>{ liv(9); sofa(mom,-1,'scared',0.2); holdPhone(mom,phMom,t); mom.headG.rotation.x=0.15; on(mom,6.2-t,0.3-t*0.2,0.06,34,-0.3); stickers=[{e:'😳',x:0.82,y:0.18,s:150,t0:0.05}]; pop('UNFOLLOWED ❌',R,130,0.15,0.77,1); });
sh(at(4,'two'),t=>{ yard(8); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); tag(me,2,R,0,1.2+0.3*Math.max(0,1-t*5)); me.root.position.x+=nshake(t,0.04,50); on(me,6.4-t,-0.3,0.05,32,0.8); flash=t<0.05?0.35:0; });
sh(at(4,'one'),t=>{ yard(8); put(me,SX,-5,'cry'); holdPhone(me,phMe,t); tag(me,1,R,0,1.3+0.3*Math.max(0,1-t*5)); me.root.position.x+=nshake(t,0.06,50); on(me,5.6-t,0.35,0.05,32,0.8); flash=t<0.05?0.5:0; tint='rgba(255,40,60,0.12)'; });
sh(at(4,'hands'),t=>{ yard(8); put(me,SX,-5,'scared'); me.armL.rotation.set(-1.3,0,0.3); me.armR.rotation.set(-1.3,0,-0.3); me.headG.rotation.x=0.4; fadeKid(me,0.75-t*0.3+Math.sin(t*40)*0.08); orb(SX,4.8,-5,7-t*1.3,0.25-t*0.3,0.35,36); tint='rgba(120,160,255,0.12)'; pop('FADING 👻',B_,140,0.05,0.77,0); });
// 18 one follower left. who is it?
sh(PH[5],t=>{ liv(0); phoneUI={n:'1',rows:[{e:'❔',name:'???'}]}; tint='rgba(10,12,30,0.55)'; yard(6); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); fadeKid(me,0.5); orb(SX,5.4,-5,8-t*1.5,0.2,0.1,36); });
sh(at(5,'who'),t=>{ yard(8); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); fadeKid(me,0.5+Math.sin(t*30)*0.06); tag(me,1,R); on(me,5.2-t,-0.3+t*0.4,0.04,32,0.7); stickers=[{e:'❓',x:0.82,y:0.2,s:160,t0:0.05}]; });
// 20 I tap it. It's Ava.
sh(PH[6],t=>{ yard(6); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); fadeKid(me,0.5); orb(SX,5.4,-5,8,0.2-t*0.2,0.1,36); tint='rgba(10,12,30,0.55)'; const rev=t>0.35; phoneUI={n:'1',rows:[{e:rev?'👱‍♀️':'❔',name:rev?'ava ✓':'???'}],tap:t}; flash=Math.abs(t-0.36)<0.04?0.4:0; });
sh(at(6,'ava'),t=>{ yard(9); put(ava,SX,-5,'smile'); tag(ava,'1M',Y); on(ava,6.6-t*1.2,0.25-t*0.3,0.05,34,0.6); glow={x:0.5,y:0.32,r:520,a:0.3,c:'255,220,90'}; flash=t<0.05?0.5:0; pop('AVA?! 😳',Y,150,0.03,0.77); });
// 22 her million followers? fake.
sh(PH[7],t=>{ liv(0); yard(6); put(ava,SX,-5,'smile'); orb(SX,5,-5,9,0.2,0.1,36); tint='rgba(10,12,30,0.55)'; phoneUI={n:'1,000,000',title:'@ava',rows:[{e:'🤖',name:'user8812931'},{e:'🤖',name:'user8812932'},{e:'🤖',name:'user8812933'},{e:'🤖',name:'user8812934'}],scroll:t}; });
sh(at(7,'fake'),t=>{ yard(9); put(ava,SX,-5,'scared'); tag(ava,t<0.12?'1M':'FAKE',R,0,1.3); ava.root.position.x+=nshake(t,0.05,50); on(ava,6-t,-0.3,0.05,32,0.7); flash=t<0.06?0.6:0; stickers=[{e:'🤖',x:0.18,y:0.2,s:140,t0:0.05},{e:'🤖',x:0.82,y:0.24,s:140,t0:0.12}]; tint='rgba(255,40,60,0.1)'; });
sh(at(7,'bought'),t=>{ yard(8); put(ava,SX,-5,'sad'); avaFans(t,0); [kids[0],kids[1],kids[2],kids[3],max].forEach((k,i)=>{ fadeKid(k,Math.max(0,1-t*1.6+i*0.1)); }); orb(SX,6,-4,22-t*3,-0.2+t*0.25,0.18,46); pop('SHE BOUGHT THEM 💸',Y,120,0.05,0.77,0); stickers=[{e:'💸',x:0.82,y:0.14,s:140,t0:0.1}]; });
// 25 her only real follower... is me
sh(PH[8],t=>{ yard(7); put(ava,SX,-5,'sad'); tag(ava,1,W_); shades.visible=false; on(ava,7.5-t*2,0.15-t*0.1,0.04,34,0.5); tint='rgba(20,20,50,0.25)'; });
sh(at(8,'me'),t=>{ yard(9); put(ava,SX-2.2,-5,'sad',0.9); shades.visible=false; put(me,SX+2.2,-5,'scared',-0.9); holdPhone(me,phMe,t); fadeKid(me,0.5); tag(me,1,R); orb(SX,5.2,-5,9.5-t*1.5,0.05,0.05,38); flash=t<0.05?0.5:0; pop("IT'S ME 😳",W_,140,0.03,0.77); });
// 27 please don't unfollow me
sh(PH[9],t=>{ yard(9); put(ava,SX,-5,'cry'); shades.visible=false; ava.armL.rotation.set(-1.5,0,0.4); ava.armR.rotation.set(-1.5,0,-0.4); on(ava,5.2-t*0.8,0.15,0.04,32,0.7); stickers=[{e:'🥺',x:0.82,y:0.18,s:150,t0:0.05}]; });
sh(at(9,'unfollow'),t=>{ yard(8); put(ava,SX,-5,'cry'); shades.visible=false; ava.armL.rotation.set(-1.5,0,0.4); ava.armR.rotation.set(-1.5,0,-0.4); on(ava,8-t*1.2,-0.7+t*0.2,0.04,34,-0.3); tag(ava,1,W_); });
// 29 so we follow each other
sh(PH[10],t=>{ yard(9); put(ava,SX-2,-5,'smile',0.7); shades.visible=false; holdPhone(ava,phAva,t); ava.headG.rotation.x=0; put(me,SX+2,-5,'smile',-0.7); holdPhone(me,phMe,t); me.headG.rotation.x=0; fadeKid(me,Math.min(1,0.5+t)); const on2=t>0.45; tag(me,on2?2:1,on2?GR:R); tag(ava,on2?2:1,on2?GR:W_); orb(SX,5.5,-5,15-t*1.5,-0.2+t*0.25,0.08,38); flash=Math.abs(t-0.46)<0.05?0.5:0; stickers=on2?[{e:'🤝',x:0.82,y:0.2,s:150,t0:0.46},{e:'💚',x:0.18,y:0.22,s:130,t0:0.55}]:[]; pop('FOLLOW BACK ✅',GR,130,0.46,0.77,0); });
sh(at(10,'because'),t=>{ yard(8); put(ava,SX-1.5,-5,'laugh',0.3); shades.visible=true; put(me,SX+1.5,-5,'laugh',-0.3); cheer(me,t,0.5); tag(me,2,GR); tag(ava,2,GR); orb(SX,5.8,-5,18-t*3,0.3-t*0.3,0.14,44); });
sh(at(10,'lose'),t=>hook(t,1));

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
