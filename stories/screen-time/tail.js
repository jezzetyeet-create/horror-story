// ================= SCREEN TIME =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null;
function dayMode(cx,cz,ss=false){ setSun(cx,cz,ss); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=2.6,h=3){ cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }

// ---- classroom (x=300) ----
const CRX=300;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#dfe9f3',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,CRX,0,2); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,30,wall,CRX-13,8,2); box(0.4,16,30,wall,CRX+13,8,2);
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 78px "DejaVu Sans",sans-serif'; g.fillText('9TH GRADE',60,110); g.font='60px "DejaVu Sans",sans-serif'; g.fillText('Biology: cells',80,220); g.fillText('quiz friday!',80,320);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const [x,z] of [[-6,1],[0,1],[6,1],[-6,7],[0,7],[6,7]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); }
}
// ---- kitchen (x=500) ----
const KX=500;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f6dcc0',0.05,128,4), roughness:0.95}); const tile=new THREE.MeshStandardMaterial({map:noiseTex('#c9b8a6',0.08,128,8), roughness:0.9});
  box(34,0.2,30,tile,KX,0,2); box(34,16,0.4,wall,KX,8,-9); box(0.4,16,30,wall,KX-13,8,2); box(0.4,16,30,wall,KX+13,8,2);
  box(10,4,2.4,std(0xffffff,0.6),KX-6,2,-7.6); box(10,0.3,2.6,std(0x6a6a72,0.4),KX-6,4.1,-7.6); box(4,6,0.3,std(0xffffff,0.6),KX+6,8,-8.7); box(3.4,5.4,0.35,M(0xffd9a0),KX+6,8,-8.65);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.8,1,16),std(0x444450,0.4)); pot.position.set(KX-4,4.8,-7.4); scene.add(pot);
  box(8,0.35,4.4,std(0x9a6a3a,0.7),KX,2.6,0); for(const [x,z] of [[-3.6,-1.9],[3.6,-1.9],[-3.6,1.9],[3.6,1.9]]) box(0.3,2.5,0.3,std(0x6a4a2a,0.7),KX+x,1.25,z);
  for(const [x,z] of [[0,-1.4],[-2.8,0],[2.8,0],[0,1.4]]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,0.08,20),std(0xffffff,0.4)); p.position.set(KX+x,2.82,z); scene.add(p); box(0.6,0.25,0.6,std(0xe0a040,0.6),KX+x,2.95,z); }
}
// ---- living room (x=600) ----
const LX=600;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#cfe0d4',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,LX,0,2); box(34,16,0.4,wall,LX,8,-9); box(0.4,16,30,wall,LX-13,8,2); box(0.4,16,30,wall,LX+13,8,2);
  box(14,0.1,8,std(0xc0504a,0.95),LX,0.12,1); // rug
  const sf=std(0x3a5aa8,0.9); box(10,1.7,3,sf,LX,0.85,-6); box(10,3,0.9,sf,LX,2.7,-7.4); box(0.9,2.6,3,sf,LX-5,1.3,-6); box(0.9,2.6,3,sf,LX+5,1.3,-6);
  box(4.4,0.3,2.4,std(0x7a4a2a,0.7),LX,1.6,-1.6); for(const [x,z] of [[-1.9,-0.8],[1.9,-0.8],[-1.9,0.8],[1.9,0.8]]) box(0.25,1.5,0.25,std(0x5a3a22,0.7),LX+x,0.75,-1.6+z);
  // window + frame pictures on back wall
  box(6,4.4,0.3,std(0xffffff,0.6),LX+8.5,9,-8.7); box(5.4,3.8,0.35,M(0xffc88a),LX+8.5,9,-8.65);
  for(const [x,c] of [[-3,0xffd23b],[1,0x8ad0ff]]){ box(2.6,2,0.25,std(0x5a3a22,0.7),LX+x,9.5,-8.7); box(2.2,1.6,0.3,M(c),LX+x,9.5,-8.65); }
  const lamp=new THREE.Mesh(new THREE.ConeGeometry(1,1.4,16,1,true),new THREE.MeshBasicMaterial({color:0xffe6a8,side:THREE.DoubleSide})); lamp.position.set(LX-8,6.4,-7); scene.add(lamp); box(0.2,5.6,0.2,std(0x333333,0.5),LX-8,2.8,-7);
  const lp=new THREE.PointLight(0xffd8a0,2.5,30,1.5); lp.position.set(LX-8,6,-6); scene.add(lp);
}
const tablePhone=new THREE.Group(); scene.add(tablePhone); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,tablePhone); const tps=box(0.66,0.04,1.2,M(0x2a3550),0,0.07,0,tablePhone); tps.castShadow=false;

// ---- phones in hands ----
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }

// ---- numbers over heads ----
const tagTex={}; function tagT(n,col){ const key=n+col; if(tagTex[key]) return tagTex[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=138; g.font=`900 ${fs}px "Noto Sans","DejaVu Sans",sans-serif`; while(g.measureText(String(n)).width>320){ fs-=8; g.font=`900 ${fs}px "Noto Sans","DejaVu Sans",sans-serif`; } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,102); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return tagTex[key]=t; }
const tags=[]; for(let i=0;i<12;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); tags.push(m); } let tagN=0;
function tagAt(x,y,z,n,w,col){ const m=tags[tagN++]; m.visible=true; m.material.map=tagT(n,col); m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,w/2,1); }
function tag(k,n,b=0,dy=0,col){ if(!col) col = n==='?'?'#ffffff':'#ff3050'; const s=k.root.scale.y, p=k.root.position; tagAt(p.x,p.y+s*6.25+dy+Math.sin(NOW*5)*0.06,p.z,n,(1.3+s)*(1+b),col); }

// ---- cast ----
const me=kid({shirt:0xff8a2a, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const bestie=kid({shirt:0x9a5aff, pants:0x2d2d3a, skin:'#8a5a3c', hair:0x111111, hairStyle:'long', scale:1.0});
const specs=new THREE.Group(); bestie.headG.add(specs); for(const x of [-0.3,0.3]) box(0.42,0.32,0.05,std(0x111111,0.4),x,0.72,0.64,specs); box(0.2,0.06,0.05,std(0x111111,0.4),0,0.76,0.64,specs);
const mom=kid({shirt:0xe85a7a, pants:0x3a3a44, skin:'#e0a878', hair:0x3a2414, hairStyle:'long', scale:1.2});
const dad=kid({shirt:0x5a8a4a, pants:0x2a2a30, skin:'#e0a878', hair:0x2a1a10, scale:1.25});
max.root.scale.setScalar(0.78); // little brother
const phMe=mkPhone(me), phB=mkPhone(bestie), phBro=mkPhone(max), phDad=mkPhone(dad), phK0=mkPhone(kids[0]), phK1=mkPhone(kids[1]), phK2=mkPhone(kids[2]);
const PHONES=[phMe,phB,phBro,phDad,phK0,phK1,phK2];
const ALL=[max,sis,bully,me,bestie,mom,dad,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; tags.forEach(m=>m.visible=false); tagN=0; cubes.forEach(c=>c.m.visible=false); PHONES.forEach(p=>p.visible=false); specs.visible=false; tablePhone.position.set(900,0,0); me.root.scale.setScalar(1.05); }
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
const kit=(k=9,ss=false)=>{ dayMode(KX,0,ss); keyI=k; };
const liv=(k=9,ss=false)=>{ dayMode(LX,-2,ss); keyI=k; };
const roll=(t,from,to,d=0.5)=>Math.round(lerp(from,to,ease(t/d)));
const SEPIA='rgba(255,170,70,0.22)';
const sofa=(k,x,mood='smile',ry=0)=>{ put(k,LX+x,-5.6,mood,ry); sit(k); k.root.position.y-=0.13; return k; };
// 1 HOOK: phone in hand, number rolls 15 -> 42
sh(0,t=>{ yard(8); put(me,SX,-5,t<0.5?'smile':'scared'); holdPhone(me,phMe,t); const n=roll(t,15,42,0.5); tag(me,n,t>0.5?0.35*Math.max(0,1-(t-0.5)*4):0.1,0,n>30?'#ff3050':'#ffd23b'); me.root.position.x+=t>0.5?nshake(t,0.05,50):0; flash=Math.abs(t-0.51)<0.05?0.5:0; orb(SX,6.0,-5,7.6-ease(t/0.8)*2,0.25-t*0.2,0.05,36); glow={x:0.5,y:0.5,r:420,a:0.2,c:'120,200,255'}; pop('📱 SCREEN TIME = AGE',Y,120,0,0.1,t>0.5); });
sh(at(0,'screen'),t=>{ yard(8); put(me,SX,-5,'grin'); holdPhone(me,phMe,t); orb(SX,4.6,-4.6,6-t*0.9,0.45-t*0.3,0.3,34); glow={x:0.5,y:0.5,r:500,a:0.3,c:'120,200,255'}; const m=Math.floor(lerp(20,59,Math.min(1,t*1.2))); counter={n:'9h '+m+'m',c:'#40e0ff',e:'⏱️'}; });
sh(at(0,'added'),t=>{ yard(6); [[kids[0],-3,-6.5,34,phK0],[kids[1],0,-4.6,51,phK1],[kids[2],3,-6.5,27,phK2]].forEach(([k,x,z,n,ph],i)=>{ put(k,SX+x,z,i%2?'grin':'smile',-x*0.08); holdPhone(k,ph,t+i); tag(k,n); }); orb(SX,5.2,-5.8,15-t*3,-0.35+t*0.45,0.12,42); stickers=[{e:'📲',x:0.82,y:0.12,s:150,t0:0.05}]; pop('+ YOUR AGE',W_,120,0.1,0.77,0); });
// 4 I'm fifteen, number 42
sh(PH[1],t=>{ yard(8); put(me,SX,-5,'smile'); me.armL.rotation.set(0,0,-0.4); on(me,6.4-t*1.5,-0.3+t*0.3); stickers=[{e:'🎂',x:0.8,y:0.18,s:150,t0:0.05}]; pop('AGE 15',W_,170,0.05,0.77,0); });
sh(at(1,'number'),t=>{ yard(8); put(me,SX,-5,'scared'); tag(me,42,0.3+0.3*Math.max(0,1-t*4)); me.root.position.x+=nshake(t,0.06,50); orb(SX,5.8,-5,7.6-t*1.4,0.15,0.02,36); flash=t<0.06?0.5:0; tint='rgba(220,0,40,0.12)'; pop('42?!',R,260,0.02,0.77); stickers=[{e:'😱',x:0.2,y:0.16,s:150,t0:0.1}]; });
// 6 little brother 12 -> 31
sh(PH[2],t=>{ liv(9); sofa(max,0,'grin'); holdPhone(max,phBro,t); tag(max,31,0.15,0.2); on(max,8.5-t*2,0.3-t*0.3,0.05); glow={x:0.5,y:0.45,r:420,a:0.22,c:'120,200,255'}; pop('AGE 12',W_,160,0.05,0.77,0); stickers=[{e:'🎮',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(2,'his'),t=>{ liv(9); sofa(max,0,'laugh'); holdPhone(max,phBro,t); max.headG.rotation.x=-0.1; tag(max,31,0.3+0.3*Math.max(0,1-t*4),0.2); orb(LX,4.8,-5.6,7.4-t,-0.25+t*0.4,0.02,34); flash=t<0.05?0.35:0; pop('31 👴',R,200,0.03,0.86); });
// 8 best friend 60, ninth grade
sh(PH[3],t=>{ yard(7); put(bestie,SX,-8+t*2.5,'smile'); walk(bestie,t,5,0.3); holdPhone(bestie,phB,t); tag(bestie,60); orb(SX,5,-8+t*2.5,9-t*1.5,0.3-t*0.3,0.08,38); stickers=[{e:'👵',x:0.8,y:0.16,s:160,t0:0.05}]; pop('60!',R,200,0.15,0.77); });
sh(at(3,"she's"),t=>{ cls(9); put(bestie,CRX,1.6,'grin',Math.PI); sit(bestie); specs.visible=true; bestie.root.rotation.y=0; bestie.root.position.z=-1.2; tag(bestie,60,0.1); bestie.armR.rotation.set(-0.3,0,0.4+Math.sin(t*10)*0.1); on(bestie,6.6-t*1.2,-0.3+t*0.3,0.08); pop('9TH GRADE 🤓',Y,140,0.05,0.77,0); stickers=[{e:'🦯',x:0.18,y:0.18,s:140,t0:0.2}]; });
// 10 dad's number? don't ask
sh(PH[4],t=>{ liv(9); sofa(dad,1,'grin',-0.2); holdPhone(dad,phDad,t); tag(dad,'999+',0.3,0.2); orb(LX+1,7,-5.6,9-t*3,0.3-t*0.3,0.08,38); glow={x:0.5,y:0.45,r:450,a:0.25,c:'120,200,255'}; flash=t<0.05?0.3:0; });
sh(at(4,"don't"),t=>{ yard(8); put(me,SX,-5,'shout'); me.headG.rotation.y=Math.sin(t*16)*0.35; me.armL.rotation.set(-1.4,0,-0.6); me.armR.rotation.set(-1.4,0,0.6); on(me,5.6-t,0.2,0.03,32); stickers=[{e:'🙈',x:0.8,y:0.16,s:170,t0:0.03}]; });
// 12 then I looked at mom (OTS)
sh(PH[5],t=>{ kit(9); put(mom,KX-5,-5.4,'smile',0.2); put(me,KX+1.5,3,'default',Math.PI+0.5); me.headG.rotation.y=Math.min(0.5,t*1.2); cam(40,KX+4.2-t*0.8,7.6,7.6,KX-4.5,5.2,-5); stickers=[{e:'👀',x:0.2,y:0.16,s:140,t0:0.1}]; });
// 13 she's forty, number says forty
sh(PH[6],t=>{ kit(10); put(mom,KX-5,-5.4,'smile',0.2); mom.armL.rotation.set(-0.8,0,0); on(mom,6.6-t*0.8,0.2-t*0.2,0.04); pop('AGE 40',W_,160,0.05,0.77,0); stickers=[{e:'🍳',x:0.8,y:0.18,s:140,t0:0.1}]; });
sh(at(6,'number'),t=>{ kit(10); put(mom,KX-5,-5.4,'smile',0.2); tag(mom,40,0.25+0.25*Math.max(0,1-t*4),0,'#3bff8a'); orb(KX-5,6.4,-5.4,8.6-t*1.4,-0.15+t*0.2,0.03,36); glow={x:0.5,y:0.22,r:520,a:0.28,c:'90,255,150'}; flash=t<0.06?0.4:0; pop('+0 ✨',GR,200,0.08,0.77,0); });
// 15 how is that possible? (me speaking)
sh(PH[7],t=>{ kit(9); put(me,KX+1.5,2,'scared',-0.4); tag(me,42); me.armL.rotation.set(0,0,-1.1); me.armR.rotation.set(0,0,1.1); on(me,5.6-t*1.2,-0.3,0.03,32); stickers=[{e:'🤯',x:0.8,y:0.16,s:170,t0:0.04}]; });
sh(at(7,'that'),t=>{ liv(9); sofa(dad,-2,'scared',0.4); sofa(max,2.2,'scared',-0.4); holdPhone(dad,phDad,0); holdPhone(max,phBro,0); dad.headG.rotation.x=-0.15; max.headG.rotation.x=-0.15; tag(dad,'999+',0,0.2); tag(max,31,0,0.2); orb(LX,4.8,-5.6,12-t*2,0.15-t*0.3,0.1,40); stickers=[{e:'❓',x:0.5,y:0.2,s:150,t0:0.1}]; });
// 17 mom never had time for a phone
sh(PH[8],t=>{ kit(9); put(mom,KX-4,-5.6,'smile',0.3); mom.armL.rotation.set(-1.3,0,0.2); mom.armR.rotation.set(-1.3,0,-0.2); orb(KX-4,5.4,-5.6,7.6-t*1.4,0.3-t*0.3,0.08,38); stickers=[{e:'📵',x:0.82,y:0.15,s:160,t0:0.05}]; });
sh(at(8,'time'),t=>{ yard(8); put(mom,SX-2,-6,'laugh',0.3); cheer(mom,t,0.6); put(sis,SX+2.4,-3,'laugh',-0.6); cheer(sis,t+0.4,0.4); put(max,SX+4.2,-4.5,'grin',-0.7); orb(SX,4.4,-5,13-t*2.4,-0.3+t*0.3,0.08,42); tint=SEPIA; pop('0 HOURS 📵',GR,150,0.05,0.1,0); });
// 19 too busy watching us grow up (flashbacks)
sh(PH[9],t=>{ yard(9); put(mom,SX,-5,'smile'); mom.headG.rotation.x=0.25; mom.armL.rotation.set(-0.6,0,0.3); mom.armR.rotation.set(-0.6,0,-0.3); put(sis,SX-1.4,-1.5,'laugh',Math.PI+0.3); sis.root.position.y=Math.abs(Math.sin(t*10))*0.4; on(mom,9.5-t*1.5,0.3-t*0.2,0.06); tint=SEPIA; stickers=[{e:'🥰',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(9,'watching'),t=>{ liv(8,true); sofa(mom,-1.5,'smile',0.2); sofa(max,0.6,'sleep',-0.1); max.headG.rotation.z=0.45; sofa(sis,2.4,'sleep',-0.2); sis.headG.rotation.z=0.4; mom.armL.rotation.set(-0.4,0,-1.2); orb(LX+0.3,4.2,-5.6,10.5-t*1.6,-0.2+t*0.3,0.08,40); tint=SEPIA; stickers=[{e:'🌙',x:0.82,y:0.12,s:140,t0:0.05}]; });
sh(at(9,'grow'),t=>{ yard(10); put(mom,SX,-5,'laugh'); put(me,SX+1.9,-4.2,'grin',-0.4); me.root.scale.setScalar(0.7+Math.min(1,t*1.2)*0.35); me.armL.rotation.set(0,0,-2.4); orb(SX+0.9,4.6,-4.6,9.6-t*1.2,0.05,0.03,38); frame={txt:'EVERY DAY ❤️'}; tint=SEPIA; flash=t<0.08?0.6:0; });
// 22 tonight, I put my phone down
sh(PH[10],t=>{ liv(9,true); sofa(me,1.6,'sad',-0.3); holdPhone(me,phMe,t); me.armR.rotation.set(-1.15+Math.min(1,t*1.1)*0.9,0,0.35); tag(me,42); orb(LX+1.6,5.4,-5.6,7.4-t*1.4,-0.3+t*0.2,0.06,36); glow={x:0.5,y:0.5,r:380,a:0.18*(1-t),c:'120,200,255'}; stickers=[{e:'🌆',x:0.82,y:0.12,s:140,t0:0.05}]; });
sh(at(10,'phone'),t=>{ liv(9,true); tablePhone.position.set(LX+0.6,1.82,-1.4); tablePhone.rotation.y=0.3; orb(LX+0.6,1.85,-1.4,4.4-t*0.8,0.4-t*0.3,0.55,36); stickers=[{e:'📵',x:0.78,y:0.2,s:150,t0:0.15}]; pop('PHONE DOWN',W_,140,0.08,0.77,0); });
sh(at(10,'watched'),t=>{ liv(10,true); sofa(mom,-1.2,'smile',0.35); sofa(me,1.0,'smile',-0.45); tag(me,42,0,0); tag(mom,40,0,0,'#3bff8a'); me.armL.rotation.set(-0.5,0,-1.3); mom.headG.rotation.y=-0.2; me.headG.rotation.y=0.25; orb(LX,4.6,-5.6,9.6-t*1.6,0.12-t*0.2,0.07,40); stickers=[{e:'❤️',x:0.5,y:0.2,s:150,t0:0.25}]; });
// 25 question, loops to hook (phone in hand)
sh(PH[11],t=>{ yard(8); put(me,SX,-5,'smile'); holdPhone(me,phMe,t); me.headG.rotation.x=-0.2; tag(me,'?',0.2+0.1*Math.sin(t*8)); orb(SX,6.0,-5,6.8-t*0.8,0.25,0.05,36); glow={x:0.5,y:0.5,r:420,a:0.2,c:'120,200,255'}; pop('YOUR NUMBER? 👇',Y,140,0.05,0.77,0); });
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
