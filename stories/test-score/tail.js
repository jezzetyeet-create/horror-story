// ================= TEST SCORE =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null;
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=2.6,h=3){ cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }

// ---- classroom (x=300) ----
const CRX=300;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f3e2b8',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,CRX,0,2); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,30,wall,CRX-13,8,2); box(0.4,16,30,wall,CRX+13,8,2); box(34,16,0.4,wall,CRX,8,16.5).castShadow=false;
  // chalkboard
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 78px "DejaVu Sans",sans-serif'; g.fillText('MATH TEST',60,100); g.font='60px "DejaVu Sans",sans-serif'; g.fillText('x² + 7 = 23',80,210); g.fillText('2x - 4 = ?',80,310); g.fillText('π ≈ 3.14',600,250);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const x of [-10,10]){ box(4,5,0.2,std(0xffffff,0.6),CRX+x,8,-8.75); box(3.4,4.4,0.25,M(0xa8dcff),CRX+x,8,-8.72); }
  box(7,2.6,3,std(0x7a4a2a,0.8),CRX+5,1.3,-5.5); // teacher desk
  for(const [x,z] of [[-6,1],[0,1],[6,1],[-6,7],[0,7],[6,7]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); box(2,0.2,2,std(0x3a6fd0,0.7),CRX+x,1.6,z+1.9); }
}
// ---- lunch table in courtyard, yearbook backdrop (x=420) ----
box(7,0.3,3.2,std(0xff8c3a,0.7),SX+8,2.4,2); for(const x of [-3,3]) box(0.3,2.3,0.3,std(0x555555,0.5),SX+8+x,1.2,2);
const YX=420; { const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'); const gr=g.createRadialGradient(128,110,10,128,128,180); gr.addColorStop(0,'#7fb6ff'); gr.addColorStop(1,'#20366e'); g.fillStyle=gr; g.fillRect(0,0,256,256); for(let i=0;i<3000;i++){ g.fillStyle=`rgba(255,255,255,${rnd()*0.06})`; g.fillRect(rnd()*256,rnd()*256,3,3); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const p=new THREE.Mesh(new THREE.PlaneGeometry(40,30),new THREE.MeshBasicMaterial({map:t})); p.position.set(YX,12,-6); scene.add(p); box(40,0.3,20,std(0x2a3f7a,0.9),YX,0,2); }
// ---- test paper ----
function paperTex(n){ const c=document.createElement('canvas'); c.width=512; c.height=660; const g=c.getContext('2d'); g.fillStyle='#fbfbf4'; g.fillRect(0,0,512,660); g.strokeStyle='#9cc4e8'; g.lineWidth=3; for(let y=120;y<660;y+=44){ g.beginPath(); g.moveTo(0,y); g.lineTo(512,y); g.stroke(); } g.strokeStyle='#ff8a8a'; g.beginPath(); g.moveTo(70,0); g.lineTo(70,660); g.stroke(); g.fillStyle='#223'; g.font='bold 44px "DejaVu Sans",sans-serif'; g.fillText('MATH TEST',100,80); g.font='34px "DejaVu Sans",sans-serif'; for(let i=0;i<6;i++) g.fillText((i+1)+'.  ___________',100,180+i*70); g.strokeStyle='#e02030'; g.lineWidth=12; g.beginPath(); g.arc(380,190,105,0,7); g.stroke(); g.fillStyle='#e02030'; g.font='900 130px "DejaVu Sans",sans-serif'; g.textAlign='center'; g.fillText(n,380,236); g.font='900 110px "DejaVu Sans",sans-serif'; g.fillText('F',400,560); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const paper=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.1),new THREE.MeshStandardMaterial({map:paperTex('12'),roughness:0.9,side:THREE.DoubleSide})); scene.add(paper); const pT={'12':paper.material.map,'3':paperTex('3')};
// ---- numbers over heads (high = green) ----
const tagTex={}; function tagT(n){ if(tagTex[n]) return tagTex[n]; const v=+n, col=isNaN(v)?'#ffffff':v>=90?'#3bff8a':v>=60?'#ffd23b':'#ff3050'; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); g.font='900 138px "Noto Sans","DejaVu Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,102); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return tagTex[n]=t; }
const tags=[]; for(let i=0;i<12;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); tags.push(m); } let tagN=0;
function tagAt(x,y,z,n,w=2.3){ const m=tags[tagN++]; m.visible=true; m.material.map=tagT(n); m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,w/2,1); }
function tag(k,n,b=0,dy=0){ const s=k.root.scale.y, p=k.root.position; tagAt(p.x,p.y+s*6.25+dy+Math.sin(NOW*5)*0.06,p.z,n,(1.3+s)*(1+b)); }

// ---- cast ----
const me=kid({shirt:0x17b3a3, pants:0x2b3550, skin:'#e0a878', hair:0x4a2a14, scale:1.05});
for(const [x,y,z] of [[-0.35,1.62,0.35],[0.15,1.7,0.25],[0.45,1.6,0.1]]) box(0.42,0.34,0.42,std(0x4a2a14,0.95),x,y,z,me.headG);
const cap=new THREE.Group(); me.headG.add(cap); box(1.42,0.5,1.42,std(0xff4a3b,0.7),0,1.45,0,cap); box(1.3,0.12,0.9,std(0xff4a3b,0.7),0,1.25,0.95,cap);
const hood=new THREE.Group(); me.headG.add(hood); { const hm=std(0x6a6f80,0.95); box(1.6,0.35,1.6,hm,0,1.5,-0.05,hood); box(0.25,1.5,1.5,hm,-0.78,0.75,-0.05,hood); box(0.25,1.5,1.5,hm,0.78,0.75,-0.05,hood); box(1.6,1.6,0.3,hm,0,0.7,-0.75,hood); }
const somb=new THREE.Group(); me.headG.add(somb); { const brim=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,0.18,28),std(0xf2c14e,0.8)); brim.position.y=1.45; brim.castShadow=true; somb.add(brim); const cr=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.2,20),std(0xf2c14e,0.8)); cr.position.y=2.5; cr.castShadow=true; somb.add(cr); const band=new THREE.Mesh(new THREE.CylinderGeometry(3.62,3.62,0.12,28),std(0xe63946,0.6)); band.position.y=1.56; somb.add(band); const b2=new THREE.Mesh(new THREE.CylinderGeometry(0.92,1.0,0.3,20),std(0x2fd18a,0.6)); b2.position.y=1.85; somb.add(b2); }
const bestie=kid({shirt:0xff6fa8, pants:0x3a2f5a, skin:'#8a5a3c', hair:0x111111, hairStyle:'long', scale:1.0});
const crush=kid({shirt:0x8a6bff, pants:0x2d2d3a, skin:'#f2c9a0', hair:0xe8c070, hairStyle:'long', scale:1.0});
max.root.scale.setScalar(1.05);
const gramps=kid({shirt:0x8a5a3a, pants:0x4a4a52, skin:'#e8b890', hair:0xdedede, scale:1.15});
const teach=kid({shirt:0xf2f2f2, pants:0x3a3a44, skin:'#c98d62', hair:0x222222, scale:1.25});
box(0.4,1.6,0.06,std(0xc8362e,0.6),0,3.1,0.52,teach.root); for(const x of [-0.3,0.3]){ box(0.42,0.32,0.05,std(0x111111,0.4),x,0.72,0.64,teach.headG); } box(0.2,0.06,0.05,std(0x111111,0.4),0,0.76,0.64,teach.headG); box(0.7,0.14,0.06,std(0x222222,0.9),0,0.36,0.64,teach.headG);
const hat=new THREE.Group(); teach.headG.add(hat); { const hm=std(0x5a3a22,0.8); box(1.9,0.12,1.9,hm,0,1.42,0,hat); box(1.4,0.9,1.4,hm,0,1.9,0,hat); box(1.42,0.2,1.42,std(0x222222,0.6),0,1.55,0,hat); }
const ALL=[max,sis,bully,me,bestie,crush,gramps,teach,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>k.root.position.set(900,0,0)); dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; tags.forEach(m=>m.visible=false); tagN=0; cubes.forEach(c=>c.m.visible=false); cap.visible=hood.visible=somb.visible=false; hat.visible=true; hat.position.set(0,0,0); hat.rotation.set(0,0,0); hat.scale.setScalar(1); paper.position.set(900,0,0); paper.rotation.set(0,0,0); paper.material.map=pT['12']; }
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
const roll=(t,from,to,d=0.5)=>Math.round(lerp(from,to,ease(t/d)));

// 1 HOOK: number rolls 100 -> 12 over my head
sh(0,t=>{ yard(8); put(me,SX,-5,t<0.55?'smile':'scared'); const n=roll(t,100,12,0.55); tag(me,n,t>0.55?0.35*Math.max(0,1-(t-0.55)*4):0.1); me.root.position.x+=t>0.55?nshake(t,0.05,50):0; flash=Math.abs(t-0.56)<0.05?0.5:0; orb(SX,6.2,-5,7.4-ease(t/1.1)*2.2,0.2-t*0.15,0.05,36); pop('📝 SCORE = FOREVER',Y,130,0,0.1,t>0.55); });
// 2 crowd with numbers
sh(at(0,'test'),t=>{ yard(6); [[kids[0],-2.8,-7,77],[kids[1],0,-3.8,64],[kids[2],2.8,-7,88]].forEach(([k,x,z,n],i)=>{ put(k,SX+x,z,i%2?'grin':'smile'); idle(k,t*2,i); tag(k,n); }); orb(SX,5.2,-6,15-t*3,-0.35+t*0.5,0.12,42); stickers=[{e:'🏫',x:0.82,y:0.12,s:160,t0:0.05}]; });
// 3 floats: low angle on a tag
sh(at(0,'floats'),t=>{ yard(7); put(kids[3],SX,-5,'grin'); kids[3].headG.rotation.x=-0.3; tag(kids[3],71,0.2,Math.sin(t*6)*0.15); cam(40,SX+1.5-t*1.5,2.4,-0.6,SX,6.6,-5); stickers=[{e:'☁️',x:0.2,y:0.15,s:150,t0:0.05}]; });
// 4 forever: grandpa still has his
sh(at(0,'forever'),t=>{ dayMode(0,0); keyI=7; put(gramps,0,-6,'grin'); gramps.headG.rotation.z=Math.sin(t*5)*0.1; tag(gramps,41); on(gramps,7.4-t*2,0.3-t*0.3); pop('AGE 80: STILL 41',R,120,0.05,0.1,0); stickers=[{e:'👴',x:0.82,y:0.2,s:150,t0:0.1}]; });
// 5 best friend 98
sh(PH[1],t=>{ yard(7); put(bestie,SX,-5,'laugh'); cheer(bestie,t,0.6); tag(bestie,98); on(bestie,8-t*2,-0.3+t*0.4); stickers=[{e:'✨',x:0.8,y:0.14,s:150,t0:0.05},{e:'👑',x:0.2,y:0.2,s:130,t0:0.2}]; });
sh(at(1,'ninety'),t=>{ yard(7); put(bestie,SX,-5,'grin'); tag(bestie,98,0.15); orb(SX,6.55,-5,3.6-t,0.15-t*0.3,0.0,30); glow={x:0.5,y:0.3,r:600,a:0.2,c:'90,255,150'}; pop('98',GR,220,0.15,0.77,0); });
// 7 crush 95 (over my shoulder)
sh(PH[2],t=>{ yard(7); put(crush,SX,-8,'smile'); idle(crush,t,1); crush.headG.rotation.y=0.2; tag(crush,95); put(me,SX+3.4,-2.2,'smile',Math.PI+0.5); cam(38,SX+4.6-t*0.6,6.4,2.2,SX,6.0,-8); stickers=[{e:'💘',x:0.78,y:0.16,s:170,t0:0.05}]; });
sh(at(2,'ninety'),t=>{ yard(8); put(crush,SX,-5,'laugh'); crush.headG.rotation.z=0.15; tag(crush,95); on(crush,8.2-t*1.5,0.25-t*0.4); stickers=[{e:'😍',x:0.2,y:0.16,s:150,t0:0.05}]; });
// 9 and me?
sh(PH[3],t=>{ yard(8); put(me,SX,-5,'scared'); me.headG.rotation.x=-0.3; tag(me,12); orb(SX,5.6,-5,5.6+t*1.5,0.2,0.9,40); stickers=[{e:'😬',x:0.82,y:0.15,s:150,t0:0.05}]; });
sh(at(3,'twelve'),t=>{ yard(8); put(me,SX,-5,'scared'); tag(me,12,0.3+0.3*Math.max(0,1-t*4)); me.root.position.x+=nshake(t,0.06,50); orb(SX,5.8,-5,7.4-t*1.4,-0.15,0.02,36); flash=t<0.06?0.5:0; tint='rgba(220,0,40,0.12)'; pop('12',R,280,0.02,0.77); });
// 11 nice twelve bro
sh(PH[4],t=>{ yard(7); put(max,SX+1.2,-6,'laugh',-0.5); point(max,t); max.armR.rotation.set(-1.5,0,0.4); put(kids[0],SX+4,-8,'laugh',-0.4); put(kids[2],SX-3,-8.5,'grin',0.3); tag(max,81); tag(kids[0],77); tag(kids[2],88); put(me,SX-1.8,-2.5,'sad',2.4); orb(SX+1,5.4,-6,10.5-t*2,-0.25+t*0.2,0.06,40); stickers=[{e:'🤣',x:0.82,y:0.14,s:150,t0:0.05}]; });
sh(at(4,'bro'),t=>{ yard(8); put(me,SX,-5,'sad'); me.headG.rotation.x=0.15; tag(me,12); on(me,5.4-t,-0.25+t*0.3); stickers=[{e:'😐',x:0.8,y:0.16,s:150,t0:0.05}]; });
// 13 everyone could see it
sh(PH[5],t=>{ yard(6); put(me,SX,-4,'scared'); tag(me,12,0.2); [[kids[0],-5,-9,0.5],[kids[1],-1.5,-10,0.1],[kids[2],2,-10,-0.15],[kids[3],5,-9,-0.5],[max,-7,-6,0.9],[bestie,7,-6,-0.9]].forEach(([k,x,z,ry],i)=>{ put(k,SX+x,z,i%2?'scared':'laugh',ry); point(k,t+i); }); orb(SX,5,-6,16-t*3,0.6-t*0.4,0.18,44); stickers=[{e:'👀',x:0.82,y:0.12,s:160,t0:0.05}]; });
// 14 in class
sh(at(5,'in'),t=>{ cls(8); put(me,CRX,8.2,'sad',Math.PI); sit(me); tag(me,12); [[kids[0],-6,2.2],[kids[3],6,2.2]].forEach(([k,x,z],i)=>{ put(k,CRX+x,z,'laugh',-x/10); sit(k); k.headG.rotation.y=-x/12; }); cam(46,CRX+2-t*2,7.5,-5,CRX,4.5,8); pop('CLASS 🏫',W_,130,0.03,0.1,0); });
// 15 at lunch
sh(at(5,'at'),t=>{ yard(8); put(me,SX+8,4.6,'sad',Math.PI); me.armL.rotation.x=me.armR.rotation.x=-1.2; tag(me,12); put(kids[1],SX+10,-0.5,'laugh',0.2); put(kids[0],SX+6,-0.5,'grin',-0.2); orb(SX+8,4.8,2,12-t*2,0.3-t*0.4,0.2,40); stickers=[{e:'🍕',x:0.8,y:0.15,s:150,t0:0.03}]; pop('LUNCH 🥪',W_,130,0.03,0.1,0); });
// 16 yearbook photo
sh(at(5,'in',1),t=>{ dayMode(YX,0); keyI=10; put(me,YX,0,'grin'); me.headG.rotation.z=0.08; tag(me,12); on(me,6.8,0,0.02,34); frame={txt:'YEARBOOK 2027'}; flash=t<0.12?0.9-t*7:0; stickers=[{e:'📸',x:0.82,y:0.2,s:130,t0:0.15}]; });
// 18 hats
sh(PH[6],t=>{ yard(8); put(me,SX,-5,'determined'); cap.visible=true; tag(me,12,0,0.6); on(me,6.4-t,0.3-t*0.3); stickers=[{e:'🧢',x:0.8,y:0.16,s:150,t0:0.05}]; });
sh(at(6,'hoodies'),t=>{ yard(8); put(me,SX,-5,'determined'); hood.visible=true; me.headG.rotation.y=Math.sin(t*9)*0.2; tag(me,12,0,0.6); on(me,6.2-t,-0.3+t*0.3); stickers=[{e:'🥷',x:0.2,y:0.16,s:150,t0:0.05}]; });
sh(at(6,'giant'),t=>{ yard(7); put(me,SX,-5,'grin'); somb.visible=true; tag(me,12,0.1,1.9); orb(SX,6.4,-5,11-t*2.2,0.15,0.12,40); flash=t<0.05?0.3:0; pop('SOMBRERO?!',Y,180,0.05,0.77); });
sh(at(6,'everyone'),t=>{ yard(6); put(me,SX,-4,'sad'); somb.visible=true; tag(me,12,0.1,1.9); [[kids[0],-4,-8],[kids[2],0,-9.5],[max,4,-8],[crush,6.5,-5]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,'laugh',-x*0.08); point(k,t+i); }); orb(SX,5.2,-6,15-t*2.5,-0.45+t*0.3,0.14,44); stickers=[{e:'😂',x:0.82,y:0.13,s:150,t0:0.05}]; });
// 22 begged my math teacher
sh(PH[7],t=>{ cls(8); put(teach,CRX+1.5,-5,'default',-0.3); put(me,CRX-2.4,-1.8,'cry',0.6); me.legL.rotation.x=me.legR.rotation.x=1.4; me.root.position.y=-1.0; me.armL.rotation.set(-2.2,0,0.4); me.armR.rotation.set(-2.2,0,-0.4); tag(me,12); orb(CRX-0.4,5,-3.4,12.5-t*2,0.45-t*0.3,0.08,40); stickers=[{e:'🙏',x:0.2,y:0.16,s:150,t0:0.05}]; });
sh(at(7,'retake'),t=>{ cls(9); put(teach,CRX+1.5,-5,'angry'); teach.armL.rotation.set(-0.5,0,-0.9); teach.armR.rotation.set(-0.5,0,0.9); on(teach,5.2-t,-0.2+t*0.3); pop('RETAKE?',Y,190,0.05,0.77); });
// 24 sighed, took off hat
sh(PH[8],t=>{ cls(9); put(teach,CRX+1.5,-5,'sad'); teach.headG.rotation.x=0.15; teach.armR.rotation.set(-2.6,0,-0.3); orb(CRX+1.5,6.6,-5,6.4-t*0.6,0.35-t*0.3,0.05,34); stickers=[{e:'😮‍💨',x:0.8,y:0.18,s:150,t0:0.05}]; });
sh(at(8,'took'),t=>{ cls(9); put(teach,CRX+1.5,-5,'sad'); const u=ease(t/0.55); teach.armR.rotation.set(-2.9,0,-0.2-u*0.4); hat.position.set(u*0.5,u*1.2,0); hat.rotation.z=-u*0.5; orb(CRX+1.5,7.2,-5,9-t,-0.15,0.02,36); glow={x:0.5,y:0.3,r:450,a:0.15+u*0.25,c:'255,60,80'}; });
// 26 three
sh(PH[9],t=>{ cls(9); put(teach,CRX+1.5,-5,'scared'); hat.visible=false; teach.armR.rotation.set(-1.2,0,0.5); tag(teach,3,0.35+0.35*Math.max(0,1-t*4)); flash=t<0.08?0.7:0; orb(CRX+1.5+nshake(t,0.06,45),6.4,-5,9.6-t*1.5,0,0.03,36); tint='rgba(220,0,40,0.12)'; pop('3?!',R,240,0.05,0.86); });
sh(at(9,'three'),t=>{ cls(9); put(me,CRX-1,-1,'scared',0.4); me.headG.rotation.x=-0.1; me.root.position.y=Math.max(0,0.6-t*2); tag(me,12); on(me,4.8-t,-0.3,0.02,32); stickers=[{e:'😱',x:0.8,y:0.16,s:170,t0:0.03}]; });
// 28 hid it for twenty years: hat montage
sh(PH[10],t=>{ cls(9); put(teach,CRX+1.5,-5,'determined'); const k=Math.floor(t*5)%3; hat.position.set(0,0,0); if(k===2){ hat.visible=false; } hat.scale.setScalar(1+k*0.15); on(teach,5.6-t*0.8,0.3*Math.sin(t*5)); stickers=[{e:['🎩','🧢','🤠'][k],x:0.8,y:0.16,s:170,t0:0}]; pop('20 YEARS 🤫',Y,150,0.05,0.1,0); if(k===2){ hat.visible=true; hat.scale.setScalar(1.5);} });
// 29 I failed my own test (C)
sh(PH[11],t=>{ cls(9); hat.scale.setScalar(1); put(teach,CRX+1.5,-5,'cry'); hat.visible=false; tag(teach,3); teach.armL.rotation.set(-1.5,0,0.2); paper.material.map=pT['3']; paper.position.set(CRX+1.5-1.3*1.25,3.4*1.25,-5+1.6); on(teach,7.6-t*1.2,0.45-t*0.2,0.04,36); stickers=[{e:'🤡',x:0.2,y:0.16,s:150,t0:0.1}]; });
sh(at(11,'my'),t=>{ cls(9); paper.material.map=pT['3']; paper.position.set(CRX,3.5,0); paper.rotation.z=Math.sin(t*8)*0.04; orb(CRX,3.5,0,3.6-t*0.6,0.05,0.02,30); pop('HIS OWN TEST 😂',Y,130,0.1,0.15,0); });
// 31 question + loop
sh(PH[12],t=>{ cls(10); hat.scale.setScalar(1); hat.visible=false; put(teach,CRX+2,-4,'laugh',-0.4); put(me,CRX-2,-3,'laugh',0.4); teach.armL.rotation.set(0,0,-2.6); me.armR.rotation.set(0,0,2.6); tag(teach,3); tag(me,12); orb(CRX,5.6,-3.5,11-t*2,0.05,0.06,40); stickers=[{e:'🙌',x:0.5,y:0.22,s:150,t0:0.15}]; });
sh(at(12,'float'),t=>{ yard(8); put(me,SX,-5,'smile'); me.headG.rotation.x=-0.25; tag(me,'?',0.2+0.1*Math.sin(t*8)); orb(SX,6.4,-5,6.6-t*1.2,0.2,0.05,36); pop('YOUR NUMBER? 👇',Y,140,0.05,0.12,0); });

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
