// ================= GROUP CHAT =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phone = null;
function dayMode(cx,cz,ss=false){ setSun(cx,cz,ss); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=2.6,h=3){ cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }
// snow
const snow=[]; for(let i=0;i<160;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.28,0.28), M(0xffffff)); m.visible=false; scene.add(m); snow.push({m,x:(rnd()-0.5)*30,y:rnd()*16,z:(rnd()-0.5)*20,sp:2+rnd()*2}); }
function snowAt(cx,cz,T){ snow.forEach((s,i)=>{ s.m.visible=true; const y=((s.y - T*s.sp)%16+16)%16; s.m.position.set(cx+s.x+Math.sin(T*2+i)*0.3, y, cz+s.z); s.m.rotation.set(T+i,T*0.7,0); }); }
const snowGround=new THREE.Mesh(new THREE.PlaneGeometry(70,40), new THREE.MeshStandardMaterial({color:0xffffff, roughness:1})); snowGround.rotation.x=-Math.PI/2; snowGround.position.set(900,0.06,0); scene.add(snowGround);

// ---- classroom (x=300) ----
const CRX=300;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#dfe9f3',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,CRX,0,2); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,30,wall,CRX-13,8,2); box(0.4,16,30,wall,CRX+13,8,2);
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 78px "DejaVu Sans",sans-serif'; g.fillText('HOMEWORK:',60,110); g.font='60px "DejaVu Sans",sans-serif'; g.fillText('pages 40 - 95',80,220); g.fillText('due tomorrow!!',80,320);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const [x,z] of [[-6,1],[0,1],[6,1],[-6,7],[0,7],[6,7]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); }
}
// ---- kitchen (x=500) ----
const KX=500;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f6dcc0',0.05,128,4), roughness:0.95}); const tile=new THREE.MeshStandardMaterial({map:noiseTex('#c9b8a6',0.08,128,8), roughness:0.9});
  box(34,0.2,30,tile,KX,0,2); box(34,16,0.4,wall,KX,8,-9); box(0.4,16,30,wall,KX-13,8,2); box(0.4,16,30,wall,KX+13,8,2);
  box(10,4,2.4,std(0xffffff,0.6),KX-6,2,-7.6); box(10,0.3,2.6,std(0x6a6a72,0.4),KX-6,4.1,-7.6); box(4,6,0.3,std(0xffffff,0.6),KX+6,8,-8.7); box(3.4,5.4,0.35,M(0xffd9a0),KX+6,8,-8.65);
  box(8,0.35,4.4,std(0x9a6a3a,0.7),KX,2.6,0); for(const [x,z] of [[-3.6,-1.9],[3.6,-1.9],[-3.6,1.9],[3.6,1.9]]) box(0.3,2.5,0.3,std(0x6a4a2a,0.7),KX+x,1.25,z);
  // chairs: back (z-), left, right ; front chair (mine) missing
  const ch=(x,z,ry)=>{ const g=new THREE.Group(); g.position.set(KX+x,0,z); g.rotation.y=ry; scene.add(g); box(2,0.25,2,std(0xd65a3a,0.7),0,1.7,0,g); box(2,2.6,0.25,std(0xd65a3a,0.7),0,3,-0.9,g); for(const [a,b] of [[-0.8,-0.8],[0.8,-0.8],[-0.8,0.8],[0.8,0.8]]) box(0.2,1.6,0.2,std(0x5a3a2a,0.7),a,0.8,b,g); };
  ch(0,-3.6,0); ch(-5.4,0,Math.PI/2); ch(5.4,0,-Math.PI/2);
  for(const [x,z] of [[0,-1.4],[-2.8,0],[2.8,0]]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,0.08,20),std(0xffffff,0.4)); p.position.set(KX+x,2.82,z); scene.add(p); box(0.6,0.25,0.6,std(0xe0a040,0.6),KX+x,2.95,z); }
}

// ---- phones in hands ----
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }

// ---- cast ----
const me=kid({shirt:0xff5a36, pants:0x23304a, skin:'#7a4c32', hair:0x111111, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x111111,0.95),x,y,z,me.headG);
const bestie=kid({shirt:0x2fbf71, pants:0x2d2d3a, skin:'#f2c9a0', hair:0xb5651d, hairStyle:'long', scale:1.0});
const mom=kid({shirt:0x5a7bd6, pants:0x3a3a44, skin:'#7a4c32', hair:0x1a1010, hairStyle:'long', scale:1.2});
const dad=kid({shirt:0x8a8a3a, pants:0x2a2a30, skin:'#7a4c32', hair:0x111111, scale:1.25});
const phMe=mkPhone(me), phB=mkPhone(bestie), phK0=mkPhone(kids[0]), phK1=mkPhone(kids[1]), phK3=mkPhone(kids[3]);
max.root.scale.setScalar(1.0);
const ALL=[max,sis,bully,me,bestie,mom,dad,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
const hw=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.1), new THREE.MeshStandardMaterial({map:(()=>{ const c=document.createElement('canvas'); c.width=512; c.height=660; const g=c.getContext('2d'); g.fillStyle='#fbfbf4'; g.fillRect(0,0,512,660); g.strokeStyle='#9cc4e8'; g.lineWidth=3; for(let y=120;y<660;y+=44){ g.beginPath(); g.moveTo(0,y); g.lineTo(512,y); g.stroke(); } g.fillStyle='#223'; g.font='bold 52px "DejaVu Sans",sans-serif'; g.fillText('HOMEWORK',90,80); g.font='34px "DejaVu Sans",sans-serif'; for(let i=0;i<9;i++) g.fillText((i+1)+'.  ___________',90,170+i*52); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })(), roughness:0.9, side:THREE.DoubleSide})); scene.add(hw);
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phone=null; cubes.forEach(c=>c.m.visible=false); snow.forEach(s=>s.m.visible=false); snowGround.position.x=900; [phMe,phB,phK0,phK1,phK3].forEach(p=>p.visible=false); hw.position.set(900,0,0); hw.rotation.set(0,0,0); hw.visible=true; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+5.0*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function point(k,t){ k.armR.rotation.set(-1.5,0,0); k.root.position.y=Math.abs(Math.sin(t*14))*0.15; }
function sit(k){ k.legL.rotation.x=k.legR.rotation.x=-1.5; k.root.position.y=2.3-2*k.root.scale.y; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff';
const yard=(k=7)=>{ dayMode(SX,-5); keyI=k; };
const cls=(k=8)=>{ dayMode(CRX,0); keyI=k; };
const kit=(k=9)=>{ dayMode(KX,0); keyI=k; };
const SQ=[{f:'Maya',txt:'snow day ❄️',c:'#ff9ad0'},{f:'Leo (best friend)',txt:'no homework 📚❌',c:'#7dff9e'}];
const CHAT=(msgs,o={})=>{ phone=Object.assign({title:'THE SQUAD 💬',msgs,input:'type anything...'},o); };

// 1 HOOK: phone, typed text, magic
sh(0,t=>{ yard(8); put(me,SX,-5,'grin'); holdPhone(me,phMe,t); on(me,7-t*1.5,0.3-t*0.2); tint='rgba(0,0,0,0.35)'; CHAT([{f:'me',txt:'whatever I type...',at:0.05,me:1},{f:'Maya',txt:'...comes TRUE ✨',at:0.55,c:'#ff9ad0'}],{pop:1}); pop('TYPE IT = IT HAPPENS',Y,120,0,0.77); });
sh(at(0,'type'),t=>{ yard(8); put(me,SX,-5,'grin'); holdPhone(me,phMe,t); orb(SX,3.9,-5,7.8-t*0.8,0.35-t*0.3,0.04,32); glow={x:0.5,y:0.55,r:500,a:0.25,c:'120,200,255'}; stickers=[{e:'⌨️',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(0,'group'),t=>{ yard(6); [[me,-3,-5],[bestie,-1,-6.5],[kids[1],1.2,-6.5],[kids[3],3.2,-5]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,i%2?'smile':'grin',-x*0.1); holdPhone(k,[phMe,phB,phK1,phK3][i],t+i); }); orb(SX,4.8,-5.5,13-t*2,-0.3+t*0.4,0.15,42); stickers=[{e:'📱',x:0.82,y:0.13,s:150,t0:0.05},{e:'💬',x:0.18,y:0.18,s:130,t0:0.2}]; });
sh(at(0,'comes'),t=>{ yard(8); put(me,SX,-5,'laugh'); cheer(me,t,0.5); poof(SX,6,-5,t*1.4,5,5); on(me,8.5-t*2,-0.2+t*0.3); flash=t<0.06?0.4:0; pop('COMES TRUE ✨',GR,150,0.03,0.77); });
// 5 snow day message
sh(PH[1],t=>{ yard(8); put(kids[1],SX,-5,'grin'); holdPhone(kids[1],phK1,t); on(kids[1],6-t,0.3); tint='rgba(0,0,0,0.35)'; CHAT([{...SQ[0],at:0.15}],{input:'snow day'}); });
sh(at(1,'boom'),t=>{ dayMode(SX,-5); keyI=7; snowGround.position.set(SX,0.06,-5); snowAt(SX,-5,NOW); [[bestie,-3,-6],[kids[1],0,-5],[kids[3],3,-6]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,'laugh',-x*0.1); cheer(k,t+i*0.3,0.8); }); orb(SX,4.6,-5.5,13-t*3,0.3-t*0.3,0.1,42); flash=t<0.08?0.8:0; pop('SNOW DAY! ❄️',B_,170,0.02,0.77); });
sh(at(1,'snow',1),t=>{ dayMode(SX,-5); keyI=8; snowGround.position.set(SX,0.06,-5); snowAt(SX,-5,NOW); put(me,SX,-5,'laugh'); me.headG.rotation.x=-0.4; me.armL.rotation.set(0,0,-2.4); me.armR.rotation.set(0,0,2.4); orb(SX,5.3,-5,6-t*1.2,-0.35+t*0.4,-0.05,36); stickers=[{e:'⛄',x:0.2,y:0.15,s:160,t0:0.05}]; });
// 8 no homework
sh(PH[2],t=>{ cls(9); put(bestie,CRX+3,11,'determined',0); holdPhone(bestie,phB,t); bestie.headG.rotation.x=0.35; on(bestie,6-t,-0.35+t*0.3,0.12,34); stickers=[{e:'😏',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(2,'no'),t=>{ cls(8); put(bestie,CRX,7,'grin',Math.PI); sit(bestie); on(bestie,7,0.2,0.1); tint='rgba(0,0,0,0.4)'; CHAT([{...SQ[0],at:-1},{...SQ[1],at:0.05}],{input:''}); });
sh(at(2,'gone'),t=>{ cls(9); hw.position.set(CRX,2.56,1); hw.rotation.x=-Math.PI/2; hw.visible=t<0.15; poof(CRX,3.2,1,Math.max(0,(t-0.1)*1.6),3,2); orb(CRX,2.6,1,5.6-t*1.5,0.2,0.75,40); flash=Math.abs(t-0.14)<0.05?0.6:0; pop('GONE! 💨',GR,190,0.12,0.77); });
// 11 new message popped up
sh(PH[3],t=>{ yard(5); put(me,SX,-5,'smile'); holdPhone(me,phMe,t); on(me,6,-0.3,0.06); tint='rgba(10,0,20,0.55)'; CHAT([{...SQ[0],at:-1},{...SQ[1],at:-1},{f:'??? unknown',txt:'...',at:0.4,c:'#ff4060'}],{input:''}); stickers=[{e:'🔔',x:0.84,y:0.06,s:120,t0:0.35,shake:1}]; });
sh(at(3,'everyone'),t=>{ yard(4); put(me,SX,-5,'smile'); on(me,6,-0.3,0.06); tint='rgba(40,0,10,0.6)'; CHAT([{...SQ[1],at:-1},{f:'??? unknown',txt:'everyone forgets Jake',at:0,c:'#ff4060',creepy:1}],{input:'',shake:1,zoom:0.08}); });
sh(at(3,'jake'),t=>{ yard(8); put(me,SX,-5,'default'); me.headG.rotation.z=0.25; on(me,5.4-t,0.25,0.03,32); stickers=[{e:'🤔',x:0.8,y:0.16,s:150,t0:0.05}]; pop('JAKE?',Y,190,0.05,0.77); });
// 14 we all laughed
sh(PH[4],t=>{ yard(7); [[me,-2.5,-5,0.4],[bestie,0,-6.5,0],[kids[3],2.5,-5,-0.4]].forEach(([k,x,z,ry],i)=>{ put(k,SX+x,z,'laugh',ry); k.root.position.y=Math.abs(Math.sin((t+i)*12))*0.3; k.armL.rotation.set(-0.4,0,0.6); }); orb(SX,4.6,-5.5,11.5-t*2,0.2-t*0.4,0.08,40); stickers=[{e:'🤣',x:0.82,y:0.14,s:150,t0:0.05}]; });
sh(at(4,"who's"),t=>{ yard(8); put(me,SX,-5,'laugh'); me.armL.rotation.set(0,0,-1.1); me.armR.rotation.set(0,0,1.1); me.headG.rotation.z=Math.sin(t*6)*0.12; on(me,5.6-t,-0.2+t*0.3); stickers=[{e:'🤷',x:0.8,y:0.16,s:160,t0:0.05}]; });
// 16 next morning
sh(PH[5],t=>{ dayMode(SX,-5,true); keyI=6; put(me,SX-2,-6,'smile',0.3); me.armR.rotation.set(0,0,2.6+Math.sin(t*12)*0.3); orb(SX-1,7,-7,17-t*3,0.25,0.15,44); stickers=[{e:'☀️',x:0.82,y:0.1,s:150,t0:0.05}]; pop('NEXT MORNING',W_,120,0.03,0.1,0); });
sh(at(5,'best'),t=>{ dayMode(SX,-5,true); keyI=8; put(bestie,SX,-8+t*3,'smile'); walk(bestie,t); orb(SX,5.0,-8+t*3,8.5-t,0.15,0.05,36); stickers=[{e:'👋',x:0.2,y:0.16,s:150,t0:0.05}]; });
sh(at(5,'walked'),t=>{ dayMode(SX,-5,true); keyI=7; put(me,SX+1.6,-2,t<0.4?'grin':'sad',Math.PI+0.2); me.armR.rotation.set(0,0,2.6+Math.sin(t*12)*0.3*(t<0.6)); put(bestie,SX-1.6,-9+t*5.5,'default',0); walk(bestie,t); cam(46,SX+7.5,10,9.5,SX-1,4,-5+t*3); stickers=t>0.5?[{e:'💔',x:0.8,y:0.16,s:150,t0:0.5}]:[]; });
// 19 sorry, do I know you
sh(PH[6],t=>{ dayMode(SX,-5,true); keyI=9; put(bestie,SX,-5,'default'); bestie.headG.rotation.z=0.2; bestie.armL.rotation.set(-0.3,0,-0.6); on(bestie,5.4-t*0.8,0.25-t*0.2,0.03,32); stickers=[{e:'❓',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(6,'know'),t=>{ dayMode(SX,-5,true); keyI=9; put(me,SX,-5,'scared'); me.root.position.x+=nshake(t,0.05,50); on(me,5-t*0.8,-0.2,0.02,32); flash=t<0.05?0.4:0; stickers=[{e:'😳',x:0.8,y:0.16,s:170,t0:0.03}]; });
// 21 kitchen: table for three
sh(PH[7],t=>{ kit(9); put(mom,KX,-3.6,'smile'); sit(mom); put(dad,KX-5.4,0,'smile',Math.PI/2); sit(dad); put(sis,KX+5.4,0,'grin',-Math.PI/2); sit(sis); orb(KX,3.4,0,15-t*2.5,0.35-t*0.3,0.3,44); stickers=[{e:'🍽️',x:0.82,y:0.13,s:150,t0:0.05}]; });
sh(at(7,'three'),t=>{ kit(9); put(mom,KX,-3.6,'smile'); sit(mom); put(dad,KX-5.4,0,'smile',Math.PI/2); sit(dad); put(sis,KX+5.4,0,'grin',-Math.PI/2); sit(sis); cam(46,KX+0.01,15-t*1.5,0.3,KX,2.6,0); pop('3 PLATES 🍽️',Y,150,0.05,0.77); });
sh(at(7,'my',1),t=>{ kit(9); put(me,KX+1.5,5.6,'sad',Math.PI); put(mom,KX,-3.6,'smile'); sit(mom); orb(KX+0.6,3.2,3,11-t*2,0.6-t*0.3,0.18,42); pop('MY CHAIR?!',R,170,0.08,0.77); stickers=[{e:'🪑',x:0.18,y:0.16,s:150,t0:0.1},{e:'❌',x:0.18,y:0.16,s:170,t0:0.3}]; });
// 24 name on my phone
sh(PH[8],t=>{ yard(5); put(me,SX,-5,'scared'); holdPhone(me,phMe,t); orb(SX,3.9,-5,7.6-t*0.6,-0.3+t*0.2,0.03,32); glow={x:0.5,y:0.5,r:520,a:0.35,c:'120,200,255'}; tint='rgba(0,0,30,0.3)'; });
sh(at(8,'name'),t=>{ yard(4); put(me,SX,-5,'scared'); on(me,6,0,0.06); tint='rgba(0,0,20,0.6)'; phone={profile:1,name:'????',t0:0}; });
// 26 JAKE
sh(PH[9],t=>{ yard(4); put(me,SX,-5,'scared'); on(me,6,0,0.06); tint='rgba(160,0,30,0.45)'; phone={profile:1,name:'JAKE',reveal:1,shake:1,zoom:0.12}; flash=t<0.08?0.9:0; });
// 27 nobody remembers me: flicker alone
sh(PH[10],t=>{ yard(4); put(me,SX,-5,'sad'); me.root.visible=Math.floor(t*14)%4!==0; [[bestie,-6,-9],[kids[1],5,-10],[kids[3],8,-6]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,'laugh',-x*0.06); walk(k,t+i,6); }); orb(SX,4.5,-6,17-t*2,0.1,0.18,44); tint='rgba(20,0,40,0.4)'; stickers=[{e:'👻',x:0.82,y:0.13,s:150,t0:0.1}]; });
sh(at(10,'except'),t=>{ yard(9); put(me,SX,-5,'sad'); point(me,t); me.armR.rotation.set(-1.45,0,0.15); on(me,5.6-t*1.2,0,0.02,32); stickers=[{e:'👉',x:0.5,y:0.78,s:170,t0:0.1}]; pop('YOU 🫵',Y,150,0.1,0.1,0); });
// 29 question + loop back to the chat
sh(PH[11],t=>{ yard(8); put(me,SX,-5,'smile'); holdPhone(me,phMe,t); on(me,7,0.3,0.05); tint='rgba(0,0,0,0.35)'; CHAT([{f:'??? unknown',txt:"what's my name?",at:0.05,c:'#ff4060'}],{input:'type it 👇'}); pop("WHAT'S MY NAME? 👇",Y,120,0.1,0.77,0); });

// phone overlay
function drawPhone(P,t){
  const pw=720, ph=960, cx=W/2, cy=150+ph/2;
  const s0 = P.pop ? (t<0.12 ? 0.6+t/0.12*0.5 : t<0.22 ? 1.1-(t-0.12) : 1) : 1;
  const s = s0*(1+(P.zoom||0)*Math.min(1,t*3));
  ctx.save(); ctx.translate(cx+(P.shake?nshake(t,7,45):0), cy); ctx.scale(s,s); ctx.translate(-pw/2,-ph/2);
  ctx.shadowColor='rgba(0,0,0,0.6)'; ctx.shadowBlur=50; rrect(0,0,pw,ph,80); ctx.fillStyle='#111216'; ctx.fill(); ctx.shadowBlur=0;
  rrect(22,22,pw-44,ph-44,62); ctx.fillStyle= P.profile ? '#0b0f1a' : '#101a26'; ctx.fill();
  rrect(pw/2-80,40,160,34,17); ctx.fillStyle='#000'; ctx.fill();
  const F=(sz,w=800)=>`${w} ${sz}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`;
  ctx.textBaseline='middle';
  if(P.profile){
    ctx.textAlign='center'; ctx.fillStyle='#9aa6b8'; ctx.font=F(46,700); ctx.fillText('My Profile',pw/2,150);
    ctx.beginPath(); ctx.arc(pw/2,360,140,0,7); ctx.fillStyle='#2a3448'; ctx.fill(); ctx.font='170px "Noto Color Emoji"'; ctx.fillText('👤',pw/2,370);
    ctx.fillStyle='#9aa6b8'; ctx.font=F(44,700); ctx.fillText('Name',pw/2,580);
    let nm=P.name; if(!P.reveal){ ctx.fillStyle='#4a5468'; ctx.font=F(130,900); ctx.fillText(nm,pw/2,700); }
    else { const a=Math.min(1,t*6); ctx.save(); ctx.translate(pw/2,700); ctx.scale(0.6+a*0.4,0.6+a*0.4); ctx.shadowColor='#ff2040'; ctx.shadowBlur=40; ctx.fillStyle='#ff3050'; ctx.font=F(190,900); ctx.fillText(nm,0,0); ctx.restore(); }
    ctx.fillStyle='#ff4060'; ctx.font=F(40,700); ctx.fillText(P.reveal?'removed from group 🚫':'loading...',pw/2,840);
    ctx.restore(); return;
  }
  // header
  ctx.fillStyle='#1d2b3c'; ctx.fillRect(22,90,pw-44,110); ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.font=F(52,900); ctx.fillText(P.title,60,132); ctx.fillStyle='#8fb0d0'; ctx.font=F(32,600); ctx.fillText('5 members',62,178);
  let y=250;
  for(const m of P.msgs){
    if(t<m.at) continue; const age=t-m.at, sc = age<0.1? age/0.1*1.1 : age<0.18 ? 1.1-(age-0.1)*1.2 : 1;
    let fs = m.creepy?62:56; ctx.font=F(fs,800); while(ctx.measureText(m.txt).width>pw-180&&fs>36){ fs-=2; ctx.font=F(fs,800); } const tw=ctx.measureText(m.txt).width; const bw=Math.min(pw-100,tw+70), bh=fs+60;
    const bx = m.me ? pw-50-bw : 50;
    ctx.save(); ctx.translate(bx+(m.me?bw:0), y); ctx.scale(sc,sc); ctx.translate(-(m.me?bw:0),0);
    if(!m.me){ ctx.fillStyle=m.c||'#9fe8ff'; ctx.font=F(32,800); ctx.textAlign='left'; ctx.fillText(m.f,10,0); }
    rrect(0,26,bw,bh,36); ctx.fillStyle= m.me ? '#2b7cff' : m.creepy ? '#c81e3a' : '#2a3a4e'; if(m.creepy){ ctx.shadowColor='#ff2040'; ctx.shadowBlur=30; } ctx.fill(); ctx.shadowBlur=0;
    ctx.fillStyle='#fff'; ctx.font=F(fs,800); ctx.textAlign='left'; ctx.fillText(m.txt,35,26+bh/2+2); ctx.restore();
    y += bh+80;
  }
  // input bar
  rrect(46,ph-150,pw-92,90,45); ctx.fillStyle='#1d2b3c'; ctx.fill(); ctx.fillStyle='#8fa2b8'; ctx.font=F(40,600); ctx.textAlign='left'; ctx.fillText((P.input||'')+(Math.floor(t*4)%2?'|':''),86,ph-104);
  ctx.restore();
}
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
  if(phone) drawPhone(phone,t);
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
