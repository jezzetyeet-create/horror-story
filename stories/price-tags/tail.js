// ================= PRICE TAGS =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null;
function dayMode(cx,cz,ss=false){ setSun(cx,cz,ss); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});

// ---- living room (x=600) ----
const LX=600;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#dfe8f4',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,LX,0,2); box(34,16,0.4,wall,LX,8,-9); box(0.4,16,30,wall,LX-13,8,2); box(0.4,16,30,wall,LX+13,8,2);
  box(14,0.1,8,std(0xc04a5a,0.95),LX,0.12,1);
  const sf=std(0x4a6a8a,0.9); box(10,1.7,3,sf,LX,0.85,-6); box(10,3,0.9,sf,LX,2.7,-7.4); box(0.9,2.6,3,sf,LX-5,1.3,-6); box(0.9,2.6,3,sf,LX+5,1.3,-6);
  for(const [x,c] of [[-4,0xffd23b],[0,0x8ad0ff],[4,0xff8ab0]]){ box(2.6,2,0.25,std(0x5a3a22,0.7),LX+x,9.5,-8.7); box(2.2,1.6,0.3,M(c),LX+x,9.5,-8.65); }
  // kitchen counter + cookie jar
  box(8,3.6,2.5,std(0xf2f2ee,0.7),LX+9,1.8,-7.4); const jar=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,1.4,16),new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:0.7})); jar.position.set(LX+8,4.3,-7.4); scene.add(jar);
  const lp=new THREE.PointLight(0xffd8a0,2.5,30,1.5); lp.position.set(LX-8,6,-6); scene.add(lp);
}

// ---- price tag sprites ----
const texC={};
function priceT(txt,bg,sub){ const key=txt+bg+(sub||''); if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=440; c.height=280; const g=c.getContext('2d');
  g.beginPath(); g.moveTo(14,140); g.lineTo(100,18); g.lineTo(420,18); g.quadraticCurveTo(428,18,428,30); g.lineTo(428,250); g.quadraticCurveTo(428,262,416,262); g.lineTo(100,262); g.closePath();
  g.fillStyle=bg; g.fill(); g.lineWidth=12; g.strokeStyle='#1a1a22'; g.stroke(); g.beginPath(); g.arc(78,140,17,0,7); g.fillStyle='#1a1a22'; g.fill();
  const lines=String(txt).split('\n'); const FF=fs=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; let fs=lines.length>1?92:140; g.font=FF(fs);
  while(Math.max(...lines.map(l=>g.measureText(l).width))>300&&fs>30){ fs-=4; g.font=FF(fs); }
  g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#111'; const cy=sub?118:142, lh=fs*1.0;
  lines.forEach((l,i)=>g.fillText(l,262,cy+(i-(lines.length-1)/2)*lh));
  if(sub){ g.font='900 40px "Noto Sans","DejaVu Sans",sans-serif'; g.fillStyle='#d01030'; g.fillText(sub,262,222); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h,rot=0){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.rotation=rot; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,txt,bg='#ffd23b',sub=null,b=1,dy=0){ const s=k.root.scale.y,p=k.root.position; sprAt(priceT(txt,bg,sub),p.x,p.y+s*6.5+dy+Math.sin(NOW*4+p.x)*0.06,p.z,2.9*s*b,1.85*s*b,Math.sin(NOW*3+p.x*1.3)*0.1); }

// ---- cast ----
const me=kid({shirt:0xff8a2a, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const zoe=kid({shirt:0x8a5ae8, pants:0x2d2d3a, skin:'#c98d62', hair:0x1a1010, hairStyle:'long', scale:1.02});
const bro=kid({shirt:0x40c0ff, pants:0x33405a, skin:'#e0a878', hair:0x2a1a10, scale:0.74});
const rich=kid({shirt:0xf2c230, pants:0x222230, skin:'#f2c9a0', hair:0xe8d070, scale:1.1});
const shades=new THREE.Group(); rich.headG.add(shades); for(const x of [-0.3,0.3]) box(0.46,0.3,0.05,M(0x111111),x,0.75,0.64,shades);
function mkHand(k,mesh){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); g.add(mesh); g.visible=false; return g; }
const cookie=mkHand(bro,new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.18,20),std(0xc08040,0.9))); cookie.children[0].rotation.x=Math.PI/2;
const ph=new THREE.Group(); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,ph); box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,ph); const phone=mkHand(rich,ph);
const cash=new THREE.Group(); for(let i=0;i<5;i++) box(1.3,0.12,0.7,std(0x3aa860,0.8),0,i*0.13,0,cash); const zcash=mkHand(zoe,cash);
const ALL=[max,sis,bully,me,zoe,bro,rich,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; spr.forEach(m=>m.visible=false); sprN=0; [cookie,phone,zcash].forEach(g=>g.visible=false); }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function cross(k){ k.armL.rotation.set(-1.4,0,-0.9); k.armR.rotation.set(-1.4,0,0.9); }
function hold(k,g,t=0){ g.visible=true; k.armR.rotation.set(-1.2+Math.sin(t*12)*0.05,0,0.25); }
function nope(k,t){ k.headG.rotation.y=Math.sin(t*16)*0.45; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const yard=(k=8)=>{ dayMode(SX,-5); keyI=k; };
const liv=(k=9)=>{ dayMode(LX,-2); keyI=k; };
const SOLD='SOLD TO ZOE';
const CROWD=[[kids[0],-4.6,-7,'$5'],[kids[1],4.6,-7,'$2'],[kids[2],-2.4,-10,'🍕x1'],[kids[3],2.4,-10,'$10'],[max,0,-12.5,'$1']];
const crowd=(t,sub=null,mood='smile')=>{ CROWD.forEach(([k,x,z,p],i)=>{ put(k,SX+x,z,mood,-x*0.06); idle(k,t,i); tag(k,p,Y,sub); }); };

// 0 HOOK: the whole courtyard has price tags
const hook=(t,q)=>{ yard(8); crowd(t); put(me,SX,-3.5,'grin',0); tag(me,'$1M',Y,null,1.1);
  orb(SX,6.4,-6.5,15-ease(t/1.3)*3,0.2-t*0.15,0.1,40); flash=t<0.06&&!q?0.5:0;
  pop(q?"YOUR PRICE? 👇":'PRICE TAGS 🏷️',q?Y:W_,150,0,0.2,!q); stickers=[{e:'🏷️',x:0.85,y:0.08,s:120,t0:0.1},{e:'💸',x:0.15,y:0.08,s:110,t0:0.2}]; };
sh(0,t=>hook(t));
sh(at(0,'price'),t=>{ yard(9); put(kids[0],SX,-5,'grin'); tag(kids[0],'$5',Y,null,1.25); on(kids[0],5.2-t*1.2,-0.3+t*0.3,0.12,34,1.8); flash=t<0.05?0.35:0; });
sh(at(0,'over'),t=>{ yard(8); crowd(t+1); orb(SX,8.5,-9,15+t*2,-0.5+t*0.3,0.35,42); stickers=[{e:'👀',x:0.82,y:0.14,s:130,t0:0.05}]; });
// 1 what you'd sell your best friend for
sh(PH[1],t=>{ yard(9); put(me,SX-1.4,-5,'grin',0.15); put(zoe,SX+1.4,-5,'laugh',-0.15); me.armR.rotation.set(0,0,2.0); zoe.armL.rotation.set(0,0,-2.0); orb(SX,5.4,-5,11-t*1.6,0.25-t*0.3,0.06,36); stickers=[{e:'🤝',x:0.82,y:0.16,s:140,t0:0.05}]; pop('BEST FRIENDS',W_,120,0.05,0.2,0); });
sh(at(1,'sell'),t=>{ yard(9); put(kids[3],SX,-5,'grin'); tag(kids[3],'$'+Math.round(lerp(99,10,ease(t/0.6))),Y,null,1.0); on(kids[3],6.5-t,0.4-t*0.3,0.1,34,1.8); stickers=[{e:'💸',x:0.18,y:0.18,s:130,t0:0.05}]; pop('SELL OUT 💰',Y,130,0.1,0.2,0); });
// 2 popular kids five bucks
sh(PH[2],t=>{ yard(8); [[kids[1],-2.6],[kids[0],0],[max,2.6]].forEach(([k,x],i)=>{ put(k,SX+x,-5,'grin',-x*0.1); k.armR.rotation.set(0,0,2.2+Math.sin(t*10+i)*0.2); }); orb(SX,4.6,-5,13-t*2,-0.3+t*0.3,0.04,38); stickers=[{e:'😎',x:0.82,y:0.14,s:140,t0:0.05},{e:'👑',x:0.18,y:0.16,s:120,t0:0.15}]; pop('POPULAR KIDS',PK,120,0.05,0.2,0); });
sh(at(2,'five'),t=>{ yard(9); [[kids[1],-2.6],[kids[0],0],[max,2.6]].forEach(([k,x])=>{ put(k,SX+x,-5,'smile',-x*0.1); tag(k,'$5',Y,null,1+0.3*Math.max(0,1-t*5)); }); orb(SX,6.6,-5,10-t*1.2,0.2,0.06,38); flash=t<0.05?0.4:0; pop('$5 😬',Y,170,0.05,0.2); });
// 3 little brother, one cookie
sh(PH[3],t=>{ liv(9); put(bro,LX+1,0,'grin',-0.3); hold(bro,cookie,t); put(me,LX-2.5,-1,'angry',0.5); orb(LX,4,0,12-t*1.6,-0.3+t*0.3,0.08,38); stickers=[{e:'😤',x:0.18,y:0.16,s:130,t0:0.1}]; });
sh(at(3,'sold'),t=>{ liv(9); put(bro,LX+1,0,'laugh',-0.3); bro.armL.rotation.set(-1.5,0.5,0); hold(bro,cookie,t); on(bro,5-t*0.8,-0.5+t*0.3,0.1,34,0.3); stickers=[{e:'👉',x:0.2,y:0.4,s:130,t0:0.05}]; pop('TRAITOR 🐍',R,130,0.05,0.2,0); });
sh(at(3,'cookie'),t=>{ liv(9); put(bro,LX+1,0,'grin',0); hold(bro,cookie,t); bro.armR.rotation.set(-2.2,0,0.3); tag(bro,'🍪 x1',Y,null,1.2); on(bro,6.5-t*1.2,0.3-t*0.3,0.08,34,0.6); stickers=[{e:'🍪',x:0.82,y:0.18,s:150,t0:0.05}]; pop('ONE COOKIE',Y,130,0.05,0.2,0); });
// 4 but Zoe's tag says...
sh(PH[4],t=>{ yard(9); put(zoe,SX,-9+t*2.5,'smile'); walk(zoe,t,6,0.35); orb(SX,5,-9+t*2.5,9-t*1.2,-0.3+t*0.3,0.05,36); glow={x:0.5,y:0.35,r:520,a:0.25,c:'200,150,255'}; stickers=[{e:'✨',x:0.2,y:0.2,s:120,t0:0.1}]; pop('ZOE 💜',PK,130,0.05,0.2,0); });
sh(at(4,'tag'),t=>{ yard(9); put(zoe,SX,-5,'smile'); tag(zoe,'?',W_); orb(SX,6+t*1.5,-5,6-t*0.6,0.15,0.1+t*0.4,34); stickers=[{e:'❓',x:0.8,y:0.12,s:140,t0:0.05}]; });
// 5 NOT FOR SALE
sh(PH[5],t=>{ yard(9); put(zoe,SX,-5,'grin'); cross(zoe); tag(zoe,'NOT FOR\nSALE',GR,null,1.25+0.3*Math.max(0,1-t*5)); on(zoe,7.2-t*1.2,0.2-t*0.3,0.1,34,0.9); flash=t<0.06?0.6:0; glow={x:0.5,y:0.28,r:500,a:0.35,c:'60,255,140'}; });
sh(at(5,'sale'),t=>{ yard(9); put(zoe,SX,-5,'laugh'); cross(zoe); tag(zoe,'NOT FOR\nSALE',GR); on(zoe,9.5-t*1.5,-0.5+t*0.3,0.06,36,0.4); stickers=[{e:'🚫',x:0.18,y:0.14,s:130,t0:0.02},{e:'💚',x:0.82,y:0.16,s:120,t0:0.1}]; });
// 6 nobody can buy her: phones, cars, mansion
sh(PH[6],t=>{ yard(9); put(zoe,SX-2,-5,'smile',0.7); cross(zoe); tag(zoe,'NOT FOR\nSALE',GR); put(rich,SX+2.2,-5,'grin',-0.7); orb(SX,5.4,-5,12-t*1.5,0.1-t*0.2,0.05,38); stickers=[{e:'💰',x:0.82,y:0.16,s:140,t0:0.05}]; pop('NEW RICH KID',Y,120,0.05,0.2,0); });
sh(at(6,'phones'),t=>{ yard(9); put(rich,SX,-5,'grin'); hold(rich,phone,t); on(rich,5.5-t,0.4-t*0.3,0.06,34,0.2); stickers=[{e:'📱',x:0.8,y:0.16,s:160,t0:0.02}]; });
sh(at(6,'cars'),t=>{ yard(9); put(zoe,SX,-5,'smile'); cross(zoe); nope(zoe,t); on(zoe,5.5-t,-0.3+t*0.3,0.06,34,0.6); stickers=[{e:'🚗',x:0.2,y:0.16,s:160,t0:0.02},{e:'❌',x:0.8,y:0.16,s:130,t0:0.12}]; });
sh(at(6,'mansion'),t=>{ yard(9); put(rich,SX+2,-5,'scared',-0.6); rich.armL.rotation.set(0,0,-2.4); rich.armR.rotation.set(0,0,2.4); put(zoe,SX-2,-5,'smile',0.6); cross(zoe); nope(zoe,t); tag(zoe,'NOT FOR\nSALE',GR); orb(SX,5,-5,13+t*1.5,-0.25,0.06,40); stickers=[{e:'🏰',x:0.8,y:0.14,s:170,t0:0.02},{e:'❌',x:0.2,y:0.16,s:130,t0:0.12}]; });
// 7 then I notice tiny words
sh(PH[7],t=>{ yard(8); put(me,SX,-4,'scared',Math.PI); crowd(t,null,'smile'); orb(SX,6,-1,9-t*1.2,0.3-t*0.2,0.12,38); stickers=[{e:'🤔',x:0.82,y:0.14,s:130,t0:0.05}]; });
sh(at(7,'tiny'),t=>{ yard(9); put(kids[0],SX,-5,'smile'); tag(kids[0],'$5',Y,SOLD,1.3); orb(SX,5.6,-5,6-t*0.8,0.05,0.02,30); stickers=[{e:'🔍',x:0.8,y:0.42,s:150,t0:0.05}]; });
sh(at(7,'every'),t=>{ yard(7); crowd(t,SOLD); orb(SX,8.2,-9.5,13-t*1.5,0.4-t*0.4,0.2,40); tint='rgba(40,0,20,0.18)'; pop('EVERY TAG 😨',R,130,0.05,0.2,0); });
// 8 SOLD TO ZOE. even mine.
sh(PH[8],t=>{ yard(8); put(kids[1],SX,-5,'scared'); tag(kids[1],'$2',Y,SOLD,1.3); on(kids[1],7-t,0.3,0.08,32,0.5); flash=t<0.06?0.5:0; pop('SOLD TO ZOE',R,140,0.03,0.2); tint='rgba(255,40,60,0.12)'; });
sh(at(8,'even'),t=>{ yard(8); put(me,SX,-5,'scared'); me.headG.rotation.x=-0.4; tag(me,'$1M',Y,SOLD,1.3); me.root.position.x+=nshake(t,0.05,50); on(me,7.4-t*1.2,-0.3,0.12,32,0.4); flash=t<0.05?0.5:0; stickers=[{e:'😱',x:0.82,y:0.16,s:150,t0:0.05}]; tint='rgba(255,40,60,0.14)'; });
// 9 she's the one buying
sh(PH[9],t=>{ yard(6); put(zoe,SX,-5,'grin'); hold(zoe,zcash,t); tag(zoe,'NOT FOR\nSALE',GR); orb(SX,4.2,-5,8.5-t*1.4,0.25-t*0.3,-0.05,36); tint='rgba(20,0,30,0.3)'; glow={x:0.5,y:0.3,r:520,a:0.3,c:'255,60,90'}; stickers=[{e:'💸',x:0.82,y:0.18,s:140,t0:0.1}]; });
sh(at(9,'because'),t=>{ yard(6); put(zoe,SX,-4,'grin'); cross(zoe); CROWD.forEach(([k,x,z],i)=>{ put(k,SX+x*0.9,z+1,'sad'); tag(k,CROWD[i][3],Y,SOLD,0.8); }); orb(SX,3.5,-6,15-t*2,-0.2+t*0.3,-0.06,44); tint='rgba(20,0,30,0.3)'; });
sh(at(9,'buying'),t=>{ yard(6); put(zoe,SX,-5,'laugh'); cheer(zoe,t,0.6); on(zoe,5-t*0.8,0.2,0.04,32,0.6); flash=t<0.05?0.4:0; tint='rgba(20,0,30,0.25)'; stickers=[{e:'💰',x:0.18,y:0.16,s:140,t0:0.02},{e:'👑',x:0.82,y:0.14,s:140,t0:0.1}]; pop("SHE'S BUYING 💰",Y,130,0.05,0.2); });
// 10 so what's your price? + loop
sh(PH[10],t=>{ yard(9); put(me,SX,-5,'scared'); tag(me,'$1M',Y,SOLD); on(me,7-t*1.5,0.1,0.06,34,0.8); pop("WHAT'S YOUR PRICE? 👇",Y,120,0.05,0.2,0); });
sh(at(10,'because'),t=>{ yard(8); crowd(t,SOLD); put(zoe,SX,-4,'grin'); tag(zoe,'NOT FOR\nSALE',GR); orb(SX,6,-7,18-t*3,-0.3+t*0.3,0.12,42); });
sh(at(10,'everyone'),t=>hook(t,1));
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
