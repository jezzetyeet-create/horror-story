// ================= WISH CAKE =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.5;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
const nightSky = gradTex([[0,'#03050f'],[0.6,'#0b1640'],[1,'#1c2a5a']]);
let keyI = 0, NOW = 0;
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }
function nightMode(cx,cz,amb=1){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0b1430); sun.color.set(0xa8bcff); sun.intensity=1.3*amb; hemi.color.set(0x8a9ae0); hemi.groundColor.set(0x3a3050); hemi.intensity=0.95*amb; sun.position.set(cx+10,40,cz+34); }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});

// ---- movable birthday cake on a small table ----
const cakeG=new THREE.Group(); scene.add(cakeG); const candles=[];
{ box(5.4,0.25,3.4,std(0xffffff,0.8),0,1.5,0,cakeG); box(5.5,0.7,3.5,std(0x58b7ff,0.9),0,1.2,0,cakeG); for(const a of [-2.3,2.3]) for(const b of [-1.3,1.3]) box(0.25,1.4,0.25,std(0xdddddd,0.7),a,0.7,b,cakeG);
  box(3.2,0.85,2.3,std(0xff8fbd,0.7),0,2.05,0,cakeG); box(3.3,0.2,2.4,std(0xffffff,0.6),0,2.5,0,cakeG); box(2.3,0.65,1.6,std(0xfff1c9,0.7),0,2.85,0,cakeG); box(2.4,0.18,1.7,std(0xff5fa2,0.6),0,3.22,0,cakeG);
  for(let i=0;i<9;i++){ box(0.2,0.35+0.2*(i%3),0.12,std(0xffffff,0.6),-1.5+i*0.375,2.3,1.17,cakeG); box(0.14,0.14,0.1,std([0xff3b5c,0xffd23b,0x3ba7ff,0x2fd18a][i%4],0.5),-1.4+i*0.35,1.85,1.2,cakeG); }
  const cc=[0x3ba7ff,0xffd23b,0xff3b5c,0x2fd18a,0x9b5bff];
  for(let i=0;i<5;i++){ const g=new THREE.Group(); g.position.set(-0.9+i*0.45,3.3,0.35-(i%2)*0.5); cakeG.add(g); box(0.15,0.7,0.15,std(cc[i],0.5),0,0.35,0,g); box(0.16,0.1,0.16,std(0xffffff,0.5),0,0.25,0,g);
    const f=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.42,8),M(0xffb020)), f2=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.24,8),M(0xfff6c0)); f.position.y=0.95; f2.position.set(0,0.88,0.08); g.add(f); g.add(f2); candles.push({g,f,f2}); } }
const fl=new THREE.PointLight(0xffa040,0,22,1.2); scene.add(fl);
function cake(x,z,t,lit=5,n=5,blow=0){ cakeG.position.set(x,0,z); cakeG.visible=true;
  candles.forEach((c,i)=>{ c.g.visible=i<n; const on=i<lit; c.f.visible=c.f2.visible=on; const s=1+0.2*Math.sin(t*25+i*2); c.f.scale.set(1,s*(1-blow*0.4),1); c.f.rotation.x=c.f2.rotation.x=blow*1.0+Math.sin(t*18+i)*0.08; }); if(lit>0){ fl.intensity=14+3*Math.sin(t*23); fl.position.set(x,4.8,z+0.6); } }

// ---- bike ----
const bike=new THREE.Group(); scene.add(bike); const wheels=[];
{ const r=std(0xff2a4a,0.35), k=std(0x15171b,0.8), s=std(0xd8dde2,0.3); for(const z of [-1.45,1.45]){ const w=new THREE.Group(); w.position.set(0,1,z); bike.add(w); const q=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.15,8,24),k); q.rotation.y=Math.PI/2; q.castShadow=true; w.add(q); for(let i=0;i<4;i++){ const b=box(0.06,1.7,0.06,s,0,0,0,w); b.rotation.x=i*Math.PI/4; } wheels.push(w); }
  let b=box(0.22,0.22,2.2,r,0,2.1,0,bike); b=box(0.22,1.7,0.22,r,0,1.6,-0.7,bike); b.rotation.x=-0.5; b=box(0.22,1.9,0.22,r,0,1.9,1.2,bike); b.rotation.x=-0.3; b=box(0.22,0.22,2.1,r,0,1.4,0.2,bike); b.rotation.x=-0.7; box(0.5,0.2,0.9,k,0,2.5,-0.75,bike); box(1.7,0.16,0.16,k,0,2.9,0.95,bike); for(const x of [-0.95,0.95]) box(0.3,0.25,0.25,std(0xffd23b,0.5),x,2.9,0.95,bike); box(0.5,0.4,0.4,std(0xffd23b,0.5),0,2.5,1.5,bike); }

// ---- photos = memories ----
function photoTex(list,bg,label){ const c=document.createElement('canvas'); c.width=400; c.height=460; const g=c.getContext('2d'); g.fillStyle='#fffdf6'; g.fillRect(0,0,400,460); const gr=g.createLinearGradient(0,25,0,370); gr.addColorStop(0,bg[0]); gr.addColorStop(1,bg[1]); g.fillStyle=gr; g.fillRect(25,25,350,345);
  const n=list.length; list.forEach((p,i)=>{ const s=p.s||130, x=200+(i-(n-1)/2)*150-s/2, y=340-s*1.45; g.fillStyle=p.shirt; g.fillRect(x-s*0.15,y+s,s*1.3,370-y-s); g.drawImage(faceTex(p.skin,p.mood).image,x,y,s,s); g.fillStyle=p.hair; g.fillRect(x-4,y-s*0.14,s+8,s*0.26); if(p.long){ g.fillRect(x-14,y-s*0.1,18,s*1.1); g.fillRect(x+s-4,y-s*0.1,18,s*1.1); }
    if(p.gl){ g.strokeStyle='#333'; g.lineWidth=5; for(const u of [44,84]){ g.beginPath(); g.arc(x+u/128*s,y+56/128*s,s*0.13,0,7); g.stroke(); } } });
  g.fillStyle='#333'; g.font='900 52px "Noto Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(label,200,415); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const pS={skin:'#f2c9a0',shirt:'#12b8a6',hair:'#8a3a12',mood:'laugh'}, pG={skin:'#eec39c',shirt:'#b5652d',hair:'#eeeeee',mood:'smile',gl:1,s:150}, pM={skin:'#f2c9a0',shirt:'#8a5bd0',hair:'#e6e6ee',mood:'smile',long:1}, pF={skin:'#8a5a3c',shirt:'#22b07a',hair:'#111111',mood:'grin'};
const PT={ friend:photoTex([pS,pF],['#7cc7ff','#bff0c0'],'BEST FRIENDS'), grandma:photoTex([pG,pM],['#ffb0c8','#ffe7b0'],'US, 1974'), gs:photoTex([{...pS,s:100},pG],['#ffd27a','#ff9a6a'],'ME + GRANDPA'), fish:photoTex([pG,{...pS,s:100,mood:'grin'}],['#6fd0ff','#2c7fd0'],'FISHING'), bday:photoTex([{...pS,s:110,mood:'smile'},{...pG,mood:'laugh'}],['#c6a0ff','#ff9ad0'],'BIRTHDAY 6'), baby:photoTex([{...pG,mood:'grin'},{...pS,s:75,mood:'sleep'}],['#a8f0d0','#ffe9a0'],'DAY ONE') };
const photos=[]; for(let i=0;i<6;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,3), new THREE.MeshBasicMaterial({transparent:true, side:THREE.DoubleSide, toneMapped:false})); m.visible=false; scene.add(m); photos.push(m); }
function photo(i,tex,x,y,z,ry=0,rz=0,s=1,a=1){ const m=photos[i]; m.visible=a>0.01; m.material.map=PT[tex]; m.material.opacity=a; m.material.needsUpdate=true; m.position.set(x,y,z); m.rotation.set(0,ry,rz); m.scale.setScalar(s); }
const cubes=[]; for(let i=0;i<70;i++){ const m=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,0.2), new THREE.MeshBasicMaterial({color:[0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4], transparent:true})); m.visible=false; scene.add(m); cubes.push({m,x:rnd()-0.5,y:rnd()-0.5,z:rnd()-0.5,s:0.5+rnd()}); }
function poof(x,y,z,u,w=2.6,h=3){ const sz=h<=1?0.5:1; cubes.forEach((c,i)=>{ c.m.visible=u>0&&u<1.5; c.m.position.set(x+c.x*w*(1+u*1.2),y+c.y*h+u*2.4*c.s,z+0.1+c.z*(0.4+u*2)); c.m.rotation.set(u*4+i,u*3,0); c.m.scale.setScalar(sz*c.s*Math.max(0.05,1-u*0.6)); c.m.material.opacity=Math.max(0,1-u*0.65); }); }
function rain(x,z,t){ cubes.forEach((c,i)=>{ c.m.visible=true; c.m.material.opacity=1; c.m.position.set(x+c.x*9,((c.y+0.5)*11-t*9+22)%11,z+c.z*6); c.m.rotation.set(t*7+i,t*5,0); c.m.scale.setScalar(1.5); }); }

// ---- house + woods (x=-150) ----
const HX=-150, HZ=-20, WZ=90; grass(HX,5,70,60,4000,(x,z)=>z<HZ+8); grass(HX,WZ,50,50,3000);
{ const wm=new THREE.MeshStandardMaterial({map:noiseTex('#cfe3ea',0.06,128,4), roughness:0.95}); box(30,12,12,wm,HX,6,HZ); const r=box(32,0.8,9,std(0x3f5f8a,0.8),HX,14,HZ+2.4); r.rotation.x=0.6;
  for(const x of [-8,8]){ box(5,4.4,0.2,std(0xffffff,0.6),HX+x,6,HZ+6.05); box(4.4,3.8,0.25,M(0x9fd4f2),HX+x,6,HZ+6.1); } box(4,7.4,0.3,std(0xd0553a,0.6),HX,3.7,HZ+6.1); box(0.35,0.35,0.35,std(0xffd23b,0.3),HX+1.3,3.5,HZ+6.4); box(5,0.1,20,std(0xc9c2b4,0.95),HX,0.05,HZ+16);
  tree(HX-21,HZ+4,1.4); tree(HX+21,HZ+3,1.5);
  for(const [x,z,s] of [[-9,-6,1.3],[8,-9,1.5],[-3,-16,1.6],[14,2,1.4],[-15,3,1.5],[4,-22,1.7],[-13,-18,1.5],[17,-14,1.6]]) tree(HX+x,WZ+z,s); }

// ---- night bedroom / attic (x=-300) and hospital (x=-420) ----
const RX=-300, QX=-420;
function roomSet(X,wc,floorM,rug){ const wall=new THREE.MeshStandardMaterial({map:noiseTex(wc,0.05,128,4), roughness:0.95}); const ns=m=>{m.castShadow=false;return m;}; ns(box(30,0.2,26,floorM,X,0,0)); ns(box(30,14,0.4,wall,X,7,-9)); ns(box(0.4,14,26,wall,X-11,7,0)); ns(box(0.4,14,26,wall,X+11,7,0)); ns(box(30,14,0.4,wall,X,7,15)); box(9,0.12,7,std(rug,1),X,0.16,1); }
{ const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5); roomSet(RX,'#6f7fd0',wood,0xff8c5a);
  box(4.6,4.2,0.2,std(0xffffff,0.6),RX-5,8,-8.75); box(4,3.6,0.25,M(0x1b2f78),RX-5,8,-8.72); const mn=new THREE.Mesh(new THREE.CircleGeometry(0.7,24),M(0xfff3c0)); mn.position.set(RX-4.4,8.6,-8.55); scene.add(mn);
  box(5,5,1.6,std(0xb98b5e,0.8),RX+6,2.6,-8); for(let i=0;i<6;i++) box(0.9,1.1,1,std([0xff3b5c,0xffd23b,0x3ba7ff,0x2fd18a,0x9b5bff,0xff8c1a][i],0.6),RX+4.6+(i%3)*1.4,i>2?3.2:5.7,i>2?-7:-8);
  // grandpa's bed
  box(5,1.2,8,std(0x8a5a3a,0.8),RX-6.5,0.8,-4); box(4.8,0.7,7.8,std(0xffffff,0.9),RX-6.5,1.7,-4); box(3.2,0.5,1.5,std(0xffffff,0.9),RX-6.5,2.3,-7); 
  roomSet(QX,'#d6f0ee',std(0xe6eef0,0.5),0xbfe3e0); box(5,1.6,8,std(0xb9c4cc,0.5),QX,1,-3.5); box(4.7,0.6,7.8,std(0xffffff,0.8),QX,2.1,-3.5); box(3.2,0.5,1.5,std(0xffffff,0.8),QX,2.6,-6.6); box(0.25,7,0.25,std(0xc0c8cc,0.3),QX+3.4,3.5,-6); box(2.6,2,0.6,std(0x2a3036,0.4),QX+3.6,6.6,-6); box(2.2,1.6,0.1,M(0x0b2a18),QX+3.6,6.6,-5.66); for(let i=0;i<7;i++) box(0.3,[.1,.1,.7,1.1,.5,.1,.1][i],0.06,M(0x3bff8a),QX+2.75+i*0.28,6.6,-5.58);
  box(3,2.6,0.2,M(0x8fd0ff),QX-5,8,-8.72); }
const blanket=box(4.9,0.5,5,std(0x2f6fd0,0.9),RX-6.5,2.3,-2.6), hblanket=box(4.8,0.6,4.6,std(0x7fc6ff,0.9),QX,2.75,-2);

// ---- candle box + written candles (x=420) ----
const BX=420; { box(60,0.3,40,std(0x4a3560,0.95),BX,-0.15,0); box(60,40,0.4,M(0x2a1c48),BX,18,-14); }
function waxTex(words,col){ const c=document.createElement('canvas'); c.width=256; c.height=640; const g=c.getContext('2d'); g.fillStyle=col; g.fillRect(0,0,256,640); g.fillStyle='rgba(255,255,255,0.25)'; g.fillRect(18,0,26,640); g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; words.forEach((w,i)=>{ let s=110; g.font=`900 ${s}px "Noto Sans",sans-serif`; while(g.measureText(w).width>226){ s-=4; g.font=`900 ${s}px "Noto Sans",sans-serif`; } const y=320+(i-(words.length-1)/2)*150; g.lineWidth=14; g.strokeStyle='rgba(0,0,0,0.65)'; g.strokeText(w,128,y); g.fillStyle=w==='SAM'?'#ffe14a':'#ffffff'; g.fillText(w,128,y); }); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const WISH=[['HELP','SAM','SMILE'],['WAKE','SAM','UP'],['HELP','SAM','WALK'],['BRING','SAM','HOME'],['KEEP','SAM','SAFE']], WC=['#7a4fd0','#d0324a','#1f78d0','#1c9a5c','#d07a18'];
const wax=WISH.map((w,i)=>{ const g=new THREE.Group(); scene.add(g); const side=std(WC[i],0.5); const m=new THREE.Mesh(new THREE.BoxGeometry(2,5,0.8),[side,side,side,side,new THREE.MeshStandardMaterial({map:waxTex(w,WC[i]),roughness:0.5}),side]); m.position.y=2.5; m.castShadow=true; g.add(m); box(0.12,0.5,0.12,std(0x111111,0.9),0,5.2,0,g); return g; });
const boxG=new THREE.Group(); scene.add(boxG); const lid=new THREE.Group(), inC=new THREE.Group();
{ const w=std(0x9a6238,0.8), d=std(0x6b3f20,0.8); box(5,0.2,3.4,d,0,0.1,0,boxG); box(5,1.5,0.2,w,0,0.75,1.7,boxG); box(5,1.5,0.2,w,0,0.75,-1.7,boxG); box(0.2,1.5,3.4,w,-2.5,0.75,0,boxG); box(0.2,1.5,3.4,w,2.5,0.75,0,boxG); box(0.7,0.6,0.15,std(0xffd23b,0.3),0,1.1,1.85,boxG); lid.position.set(0,1.5,-1.7); boxG.add(lid); box(5.2,0.3,3.6,w,0,0.15,1.75,lid);
  boxG.add(inC); const cc=[0xff3b5c,0xffd23b,0x3ba7ff,0x2fd18a,0x9b5bff]; for(let i=0;i<11;i++){ const c=box(0.28,1.9,0.28,std(cc[i%5],0.5),-2.1+i*0.42,1.0,-0.5+(i%3)*0.5,inC); c.rotation.z=(rnd()-0.5)*0.25; } }
const hold=(arm,col=0xff3b5c)=>{ const g=new THREE.Group(); g.position.set(0,-1.7,0.55); arm.add(g); g.rotation.x=1.57; box(0.3,1.5,0.3,std(col,0.5),0,0.4,0,g); box(0.06,0.2,0.06,std(0x111111,1),0,1.2,0,g); const f=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.6,8),M(0xffb020)); f.position.y=1.55; g.add(f); g.visible=false; return {g,f}; };

// ---- cast ----
const sam=kid({shirt:0x12b8a6, pants:0x2f3b66, hair:0x8a3a12}); box(0.5,0.35,0.4,std(0x8a3a12,0.9),0.3,1.55,0.35,sam.headG); box(0.4,0.3,0.4,std(0x8a3a12,0.9),-0.3,1.52,0.2,sam.headG);
const gpa=kid({shirt:0xb5652d, pants:0x5a5148, skin:'#eec39c', hair:0xeeeeee, scale:1.2});
{ const k=std(0x333333,0.4); for(const x of [-0.2,0.2]){ const r=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.025,6,20),k); r.position.set(x,0.7,0.66); gpa.headG.add(r); } box(0.1,0.04,0.04,k,0,0.72,0.66,gpa.headG); box(0.62,0.13,0.14,std(0xf4f4f4,0.9),0,0.54,0.66,gpa.headG); box(0.1,2.0,1.04,std(0xfff3d8,0.8),0,3,0.01,gpa.root); box(0.5,0.22,0.1,std(0xc0283a,0.6),0,3.8,0.55,gpa.root); }
const gma=kid({shirt:0x8a5bd0, pants:0x5a3a8a, hair:0xdedee8, hairStyle:'long', scale:1.12});
const pal=kids[2]; const hS=hold(sam.armR), hG=hold(gpa.armR,0xffd23b);
const pup=dogs[0]; pup.root.scale.setScalar(0.42);
const ALL=[max,sam,sis,bully,gpa,gma,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){
  ALL.forEach(k=>{ k.root.position.set(900,0,0); }); sam.root.scale.setScalar(1); gpa.root.scale.setScalar(1.2); kids.forEach(k=>k.root.scale.setScalar(1));
  dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; fl.intensity=0; fl.color.set(0xffa040); cakeG.visible=false; bike.position.set(900,0,0); bike.rotation.set(0,0,0); photos.forEach(p=>p.visible=false); cubes.forEach(c=>c.m.visible=false);
  candles[0].g.position.x=-0.9; cubes.forEach((c,i)=>c.m.material.color.set([0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4])); wax.forEach(w=>{w.scale.setScalar(1);w.position.set(900,0,0);w.rotation.set(0,0,0);}); boxG.position.set(900,0,0); boxG.rotation.set(0,0,0); boxG.scale.setScalar(1); lid.rotation.x=-1.9; hS.g.visible=hG.g.visible=false; blanket.visible=true;
}
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function wave(k,t){ k.armR.rotation.set(0,0,2.6+Math.sin(t*13)*0.35); }
function blow(k,u){ k.headG.rotation.x=lerp(-0.15,0.22,ease(u)); }
function inBed(k,X,z0,y,t,mood){ k.reset(); k.mood(mood); k.root.rotation.x=-Math.PI/2; k.root.position.set(X,y,z0); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const mem=(n,c)=>({n:n+'%',c});

// 1 HOOK: face over the cake, blowing
sh(0,t=>{ dayMode(0,0); keyI=8; put(sam,0,-2.3,t<0.35?'grin':'shout'); blow(sam,t/0.5); cake(0,0,t,5,5,ease((t-0.3)/0.2)); cam(lerp(52,36,ease(t/0.7)),0.5-t*0.6,5.2,6.4,0,4.0,-1); popText={s:'WISHES ARE REAL',c:'#ffd23b',t0:0,y:0.17,size:170,shake:t<0.4}; stickers=[{e:'🎂',x:0.18,y:0.28,s:150,t0:0.08},{e:'✨',x:0.82,y:0.28,s:140,t0:0.2}]; });
// 2 candles out
sh(at(0,'every'),t=>{ dayMode(0,0); cake(0,0,t,t<0.2?5:0,5,t<0.2?1:0); put(sis,0,-2.2,'laugh'); sis.root.position.y=0.9; flash=t>0.18&&t<0.26?0.6:0; if(t>0.2) poof(0,4.2,0.2,(t-0.2)*1.6,2.4,1); cam(40-t*8,1.8-t,5.0,5.2,0,3.8,-0.6); popText={s:'POOF!',c:'#ff6fd0',t0:0.2,y:0.2,size:210,shake:1}; });
// 3 flying kid
sh(at(0,'birthday'),t=>{ dayMode(0,0); const k=put(kids[1],0,-4+t*6,'laugh'); k.root.rotation.x=1.15; k.root.position.y=10+Math.sin(t*6)*0.4; k.armL.rotation.set(-3.0,0,0); k.armR.rotation.set(-3.0,0,0); k.headG.rotation.x=-0.9; cam(50,2.5,8.5-t*1.5,12.5,0.2,11.2,0); stickers=[{e:'🦸',x:0.2,y:0.28,s:140,t0:0.02},{e:'☁️',x:0.82,y:0.35,s:150,t0:0.1}]; });
// 4 gold rain
sh(at(0,'comes'),t=>{ dayMode(0,0); put(kids[3],0,0,'laugh'); cheer(kids[3],t); rain(0,0.5,t); cubes.forEach(c=>c.m.material.color.set(0xffc928)); cam(46,-1.5+t,3,9-t,0,4.4,0); stickers=[{e:'💰',x:0.2,y:0.28,s:150,t0:0.03},{e:'🤑',x:0.8,y:0.31,s:150,t0:0.12}]; });
// 5 but every wish
sh(PH[1],t=>{ nightMode(0,0); keyI=12; photo(0,'friend',0,5,0,Math.sin(t*4)*0.15,-0.06,1.3); cam(46-t*6,0.5-t,4.8,9.6,0,4.9,0); counter=mem(100,'#3bff8a'); popText={s:'BUT...',c:'#ff4060',t0:0,y:0.2,size:190}; });
// 6 eats
sh(at(1,'eats'),t=>{ nightMode(0,0); keyI=12; const u=ease(t/0.5); photo(0,'friend',nshake(t,0.05),5,0,0,-0.06,1.3,1-u); poof(0,5,0,t*1.6,3.2,3.8); cam(42,-0.4,4.9,9.6-t,0,4.9,0); counter=mem(99,'#ff4060'); popText={s:'CHOMP!',c:'#ff4060',t0:0,y:0.2,size:200,shake:1}; stickers=[{e:'👄',x:0.22,y:0.33,s:160,t0:0.05}]; });
// 7 blank
sh(at(1,'your'),t=>{ dayMode(0,0); keyI=6; put(sam,0,0,'scared'); sam.headG.rotation.z=Math.sin(t*8)*0.15; sam.armR.rotation.set(-2.6,0,-0.5); cam(27,0.6-t*0.5,4.8,6-t,0,4.6,0); counter=mem(99,'#ff4060'); stickers=[{e:'🧠',x:0.22,y:0.28,s:150,t0:0.02},{e:'💨',x:0.8,y:0.27,s:140,t0:0.12}]; });
// 8 puppy
sh(PH[2],t=>{ dayMode(0,0); put(sam,-1.3,0,'laugh',0.4); cheer(sam,t); pup.root.position.set(1.2,Math.abs(Math.sin(t*9))*0.6,0.6); pup.root.rotation.y=-0.3; dogAnim(pup,t*1.5,0); if(t<0.6) poof(1.2,2,0.8,t*1.8,3,2.5); cam(44-t*5,0.8-t,4.2,9.5-t,0,3.2,0); popText={s:'PUPPY!',c:'#ffd23b',t0:0.1,y:0.2,size:190}; stickers=[{e:'🐶',x:0.82,y:0.31,s:140,t0:0.2}]; });
sh(at(2,'puppy'),t=>{ dayMode(0,0); pup.root.position.set(0,0,0); dogAnim(pup,t*2,1); pup.root.rotation.y=0.25; cam(40,0.9,3.8,7.6-t*2,0,2.7,1); stickers=[{e:'💖',x:0.78,y:0.28,s:140,t0:0.03}]; });
// 10 friend waves
sh(at(2,'and'),t=>{ dayMode(SX,-5); put(pal,SX,-6+t*5,'grin'); walk(pal,t,12,0.7); wave(pal,t); cam(42,SX+0.8,4.6,5.5,SX,4,-4); stickers=[{e:'👋',x:0.8,y:0.3,s:140,t0:0.05}]; });
// 11 who?
sh(at(2,'my'),t=>{ dayMode(SX,-5); put(pal,SX+1.5,-5,t>0.25?'cry':'sad',-0.9); put(sam,SX-1.4,-4.2,'default',0.5); sam.headG.rotation.y=0.4; sam.armR.rotation.set(0,0,0.8); sam.armL.rotation.set(0,0,-0.8); cam(42-t*8,SX+0.2,4.9,5-t,SX,4.1,-5); popText={s:'WHO?',c:'#ff4060',t0:0.12,y:0.2,size:220,shake:1}; stickers=[{e:'💔',x:0.8,y:0.32,s:140,t0:0.25}]; });
// 12 sister + bike
sh(PH[3],t=>{ dayMode(0,0); put(sis,-1.6,0.3,'laugh',0.4); cheer(sis,t); bike.position.set(1,0,0); bike.rotation.y=-0.9; if(t<0.6) poof(1,2,0.6,t*1.8,3,2.5); cam(44,1-t*1.2,3.8,8.8-t,0,2.8,0); stickers=[{e:'🚲',x:0.8,y:0.28,s:150,t0:0.1}]; });
sh(at(3,'for'),t=>{ dayMode(0,0); bike.position.set(0,0,0); bike.rotation.y=-0.7+t*0.8; cam(46-t*8,1.2,3.6,8.8,0,2.0,0); wheels.forEach(w=>w.rotation.x=t*9); popText={s:'NEW BIKE!',c:'#40e0ff',t0:0,y:0.22,size:160}; });
function ride(t,z,wob,mood){ bike.position.set(0,0,z); bike.rotation.set(0,0,wob); wheels.forEach(w=>w.rotation.x=t*14); sis.reset(); sis.mood(mood); sis.root.position.set(-Math.sin(wob)*1.6,1.3,z-0.6); sis.root.rotation.z=wob; sis.legL.rotation.x=-1.1+Math.sin(t*15)*0.4; sis.legR.rotation.x=-1.1-Math.sin(t*15)*0.4; sis.armL.rotation.x=sis.armR.rotation.x=-1.2; }
sh(at(3,'and'),t=>{ dayMode(0,0); ride(t,-5+t*7,Math.sin(t*16)*0.3,'scared'); cam(44,1.4,3.6,8,0,3,-2+t*3); stickers=[{e:'😰',x:0.8,y:0.28,s:140,t0:0.05}]; });
sh(at(3,'how'),t=>{ dayMode(0,0); const u=ease(t/0.22); ride(t,0,lerp(0.2,1.45,u),'shout'); sis.root.position.y=lerp(1.3,0.6,u); sis.root.position.x=-1.6*u; poof(-0.8,1.2,1,(t-0.15)*1.8,4,1.5); cubes.forEach(c=>c.m.material.color.set(0xd8cdb8)); cam(50,0+nshake(t,0.12,40),4.2,10-t,-1.9,2.2,0); popText={s:'CRASH!',c:'#ff4060',t0:0.15,y:0.21,size:210,shake:1}; stickers=[{e:'💥',x:0.25,y:0.34,s:160,t0:0.15}]; });
// 16 stop wishing
sh(PH[4],t=>{ dayMode(0,0); cake(0,0,t,5); put(kids[3],-1.2,-2.4,'scared'); put(kids[1],1.2,-2.4,'scared'); for(const k of [kids[3],kids[1]]){ k.armL.rotation.set(-1.9,0,0.4); k.armR.rotation.set(-1.9,0,-0.4); k.root.position.z-=t*1.5; } cam(46,0.6-t,5.2,8,0,3.8,-1); popText={s:'NO WISHES',c:'#ff4060',t0:0.1,y:0.19,size:160,shake:1}; });
sh(at(4,'stop'),t=>{ dayMode(0,0); cake(0,0,t,5); cam(34-t*6,0.8,4.4+t*0.4,5.2,0,3.2,0); stickers=[{e:'🚫',x:0.5,y:0.36,s:420,t0:0.02}]; });
// 18 grandpa
sh(PH[5],t=>{ dayMode(0,0); keyI=7; cake(0,0,t,5); put(gpa,0,-2.6,'grin'); cheer(gpa,t*0.7,0.5); cam(46-t*9,0.9-t*0.8,3.6,8.4-t,0,4.8,-2); popText={s:'GRANDPA',c:'#ffd23b',t0:0.15,y:0.16,size:180}; stickers=[{e:'👴',x:0.82,y:0.27,s:150,t0:0.25}]; });
const yr=(a,sx,n,c,sky)=>t=>{ dayMode(0,0); if(sky) setSun(0,0,true); keyI=8; put(gpa,0,-2.5,'shout'); blow(gpa,1); cake(0,0,t,t<0.14?5:0,5,1); if(t>0.14) poof(0,4.2,0.2,(t-0.14)*1.8,2.4,1); cam(36-t*8,sx,5.6,6.2,0,4.6,-1.5); counter=mem(n,c); popText={s:a,c:'#ffd23b',t0:0,y:0.19,size:170}; };
sh(at(5,'he'),yr('AGE 61',1.2,80,'#3bff8a')); sh(at(5,'every'),yr('AGE 62',-1.2,60,'#ffd23b',1)); sh(at(5,'single'),yr('AGE 63',1.6,40,'#ff9a3b')); sh(at(5,'year'),yr('AGE 64',-0.4,20,'#ff4060',1));
// 22 keys
sh(PH[6],t=>{ dayMode(HX,0); keyI=8; put(gpa,HX,-8,'scared',0.2); gpa.armL.rotation.set(-0.5+Math.sin(t*22)*0.4,0,0.3); gpa.armR.rotation.set(-0.5-Math.sin(t*22)*0.4,0,-0.3); gpa.headG.rotation.x=0.25; cam(36-t*4,HX+0.8-t*0.8,5.8,1.5,HX,5.0,-8); counter=mem(15,'#ff4060'); stickers=[{e:'🔑',x:0.8,y:0.27,s:150,t0:0.1},{e:'❌',x:0.8,y:0.27,s:150,t0:at(6,'keys')-PH[6]}]; });
// 23 house
sh(at(6,'then'),t=>{ dayMode(HX,0); put(gpa,HX,-4,'scared'); gpa.root.rotation.y=Math.PI+lerp(0,2.4,ease(t/0.5)); cam(58-t*6,HX+1,7,12,HX,6.5,-10); counter=mem(10,'#ff4060'); popText={s:'MY HOUSE?',c:'#40e0ff',t0:0.1,y:0.19,size:160}; stickers=[{e:'❓',x:0.22,y:0.3,s:150,t0:0.15}]; });
// 24 grandma
sh(at(6,'then',1),t=>{ dayMode(HX,0); keyI=7; put(gma,HX+1.4,-8,'cry',-0.7); gma.armL.rotation.set(-1.2,0,0.3); put(gpa,HX-1.5,-8,'default',0.15); cam(50-t*6,HX+0.3,6,3.2-t,HX,5.6,-8); counter=mem(5,'#ff4060'); photo(0,'grandma',HX,8.3+t,-9,0,0.1,0.8,1-t*1.4); poof(HX,8.6,-8.8,t*1.3,2,2.4); stickers=[{e:'💔',x:0.82,y:0.34,s:140,t0:0.15}]; });
// 25 my tenth birthday
sh(PH[7],t=>{ dayMode(0,0); cake(0,0,t,5); put(sam,0,-2.4,'laugh'); cheer(sam,t,0.6); put(kids[1],-2.6,-3.4,'grin',0.2); put(kids[2],2.6,-3.4,'laugh',-0.2); cheer(kids[2],t+0.2); cam(50-t*8,1-t,5.4,8.6,0,4.3,-2); popText={s:'10!',c:'#ffd23b',t0:0.1,y:0.17,size:260}; stickers=[{e:'🎈',x:0.2,y:0.28,s:150,t0:0.05},{e:'🎉',x:0.82,y:0.28,s:150,t0:0.2}]; });
sh(at(7,'he'),t=>{ dayMode(0,0); put(gpa,0,-6,'default'); gpa.headG.rotation.y=lerp(-1,0,ease(t/0.3)); gpa.root.rotation.y=lerp(-0.8,0,ease(t/0.35)); keyI=6; cam(36-t*8,0.8,5.6,2.4,0,5.3,-6); });
sh(at(7,'right'),t=>{ dayMode(0,0); keyI=8; put(gpa,0,-6,'default'); cam(22-7*ease(t/0.4),0,5.6,-0.8,0,5.6,-6); tint='rgba(20,40,120,0.15)'; stickers=[{e:'👀',x:0.5,y:0.22,s:170,t0:0.08}]; });
// 28-30 who are you
sh(PH[8],t=>{ dayMode(0,0); keyI=9; put(gpa,0,-6,'scared'); gpa.headG.rotation.z=0.1; cam(24,0.8+nshake(t,0.03,40),5.5,-0.5,0,5.5,-6); flash=t<0.06?0.5:0; tint='rgba(20,40,140,0.2)'; popText={s:'WHO',c:'#ff4060',t0:0,y:0.19,size:260,shake:1}; });
sh(at(8,'are'),t=>{ dayMode(0,0); keyI=9; put(sam,0,-2,'scared'); cam(28-t*12,-0.5,4.8,3.6,0,4.6,-2); tint='rgba(20,40,140,0.2)'; popText={s:'ARE',c:'#ff4060',t0:0,y:0.19,size:260,shake:1}; });
sh(at(8,'you'),t=>{ dayMode(0,0); keyI=9; put(gpa,1.2,-5,'default',-0.3); put(sam,-1.3,-2.5,'cry',Math.PI-0.4); cam(38-t*6,-2.2,5.3,3,0.3,4.8,-4.5); tint='rgba(20,40,140,0.2)'; popText={s:'YOU?',c:'#ff4060',t0:0,y:0.19,size:260,shake:1}; stickers=[{e:'💔',x:0.8,y:0.32,s:150,t0:0.2}]; });
// 31 scream
sh(PH[9],t=>{ dayMode(0,0); keyI=9; put(sam,0,-2,'shout'); sam.armL.rotation.z=-0.7; sam.armR.rotation.z=0.7; sam.headG.rotation.x=-0.1; cam(27,0.4+nshake(t,0.08,45),4.5,3.5-t,0,4.5,-2); tint='rgba(200,0,30,0.14)'; stickers=[{e:'😡',x:0.8,y:0.28,s:150,t0:0.05}]; });
sh(at(9,'wished'),t=>{ dayMode(0,0); keyI=8; put(gpa,0,-5,'sad'); gpa.headG.rotation.x=0.25; cam(32-t*6,-0.8,5.2,2,0,5.1,-5); tint='rgba(20,40,140,0.15)'; stickers=[{e:'🥺',x:0.8,y:0.28,s:150,t0:0.05}]; });
sh(at(9,'all'),t=>{ dayMode(0,0); put(sam,0.4,-3+t*7,'cry'); walk(sam,t,14,0.9); put(gpa,-0.9,-8,'sad'); cam(46,0.8,4.4,7,0.2,4,-3); popText={s:'ALL AWAY!',c:'#ff4060',t0:0.05,y:0.19,size:170,shake:1}; });
// 34 night
sh(PH[10],t=>{ nightMode(RX,0); keyI=12; put(sam,RX+0.5,-2+t*2.2,'sad'); walk(sam,t,9,0.4); sam.armR.rotation.x=-1.3; hS.g.visible=true; fl.position.set(RX+1.8,4.5,1+t*2); fl.intensity=22; cam(44,RX-1.2+t,5,8.5,RX+0.2,4.3,-1); stickers=[{e:'🌙',x:0.2,y:0.25,s:140,t0:0.05}]; });
function chest(t,open){ nightMode(BX,0); boxG.position.set(BX,0,0); lid.rotation.x=-open; inC.visible=open>0.5; fl.color.set(0xffc860); fl.position.set(BX,3.2,1); fl.intensity=30*Math.min(1,open); glow={x:0.5,y:0.45,r:520,a:0.28*Math.min(1,open),c:'255,200,90'}; keyI=8; }
sh(at(10,'found'),t=>{ chest(t,0); boxG.position.x+=nshake(t,0.03,40); keyI=30; hemi.intensity=2.2; sun.intensity=2.4; cam(44-t*12,BX+2.4-t,5.6,10,BX,1.3,0); stickers=[{e:'❓',x:0.5,y:0.27,s:170,t0:0.05}]; });
sh(at(10,'box'),t=>{ chest(t,2*ease(t/0.35)); cam(42-t*6,BX-1+t*0.8,5.2,6,BX,1,0); stickers=[{e:'🕯️',x:0.22,y:0.27,s:150,t0:0.3},{e:'🕯️',x:0.8,y:0.29,s:150,t0:0.42}]; });
// 37 written candles
function waxRow(t){ nightMode(BX,0); keyI=16; wax.forEach((w,i)=>{ w.position.set(BX+(i-2)*2.6,0,0); w.rotation.y=Math.sin(t*3+i)*0.06; }); }
sh(PH[11],t=>{ waxRow(t); cam(44,BX-5.2+t*3.6,3.4,8.6,BX-5.2+t*3.6,2.7,0); });
sh(at(11,'on'),t=>{ waxRow(t); const u=ease(t/0.75); cam(lerp(44,64,u),BX-0.5,4,lerp(9,11.5,u),BX,2.9,0); popText={s:'ALL THE SAME NAME',c:'#ffe14a',t0:0.25,y:0.18,size:130,shake:1}; });
// 39 wake sam up
sh(PH[12],t=>{ dayMode(QX,0); sun.intensity=1.6; keyI=7; sam.root.scale.setScalar(0.72); inBed(sam,QX,-3.6,3.0,t,t>0.32?'smile':'sleep'); if(t>0.32){ sam.armR.rotation.z=2.4+Math.sin(t*14)*0.3; } put(gpa,QX-3.5,-4.6,t>0.32?'laugh':'cry',0.9); cam(46,QX+1.2,10.5-t,1.5,QX-0.8,3.6,-5.2); counter=mem(80,'#3bff8a'); popText={s:'WAKE SAM UP',c:'#ffe14a',t0:0,y:0.2,size:150}; });
sh(at(12,'help'),t=>{ dayMode(0,0); keyI=7; sam.root.scale.setScalar(0.62); put(sam,0.2,-3+t*4,'laugh'); walk(sam,t,12,0.6); sam.armL.rotation.set(0,0,-1.5); sam.armR.rotation.set(0,0,1.5); put(gpa,-0.4,-6+t*3.2,'laugh'); gpa.armL.rotation.x=gpa.armR.rotation.x=-1.1; cam(44,1.4,3.6,6,0,3.8,-3); counter=mem(50,'#ffd23b'); popText={s:'HELP SAM WALK',c:'#ffe14a',t0:0,y:0.2,size:150}; stickers=[{e:'👣',x:0.8,y:0.31,s:130,t0:0.1}]; });
sh(at(12,'bring'),t=>{ nightMode(HX,WZ); keyI=13; sam.root.scale.setScalar(0.68); put(sam,HX+1,WZ,'cry',-0.7); put(gpa,HX-2.6+Math.min(1,t/0.4)*1.2,WZ,'laugh',0.9); gpa.armL.rotation.x=gpa.armR.rotation.x=-1.5; sam.armL.rotation.x=sam.armR.rotation.x=-1.7; fl.position.set(HX-1,6,WZ+3); fl.intensity=25; cam(46-t*8,HX+0.6,5,WZ+9.5,HX-0.1,4,WZ); counter=mem(20,'#ff4060'); popText={s:'BRING SAM HOME',c:'#ffe14a',t0:0,y:0.2,size:150}; stickers=[{e:'🌲',x:0.85,y:0.31,s:140,t0:0.08}]; });
// 42 I'm Sam
sh(PH[13],t=>{ nightMode(RX,0); keyI=14; put(sam,RX,1,'scared'); fl.position.set(RX,3,4); fl.intensity=18; cam(30-8*ease(t/0.35),RX+0.3,4.4,6.5,RX,4.55,1); popText={s:"I'M SAM",c:'#ffe14a',t0:0.02,y:0.19,size:210,shake:1}; });
sh(at(13,'every'),t=>{ waxRow(t); cam(42,BX-2.6+t*7,3.0,8,BX-2.6+t*7,2.7,0); });
sh(at(13,'for'),t=>{ nightMode(RX,0); keyI=14; put(sam,RX,1,'cry'); sam.armL.rotation.set(-2.1,0,0.5); sam.armR.rotation.set(-2.1,0,-0.5); fl.position.set(RX,3,4); fl.intensity=18; cam(26,RX-0.5+t*0.6,4.7,6.4-t,RX,4.5,1); stickers=[{e:'😭',x:0.8,y:0.28,s:150,t0:0.05}]; });
// 45 lit one last candle
function nightCake(t,lit,mood,b=0){ nightMode(RX,0,0.75); keyI=9; cake(RX,1.6,t,lit,1,b); candles[0].g.position.x=0; put(sam,RX,-0.8,mood); }
sh(PH[14],t=>{ nightCake(t,t>0.3?1:0,'determined'); flash=t>0.3&&t<0.36?0.35:0; cam(30-t*5,RX+1-t*0.6,4.3,8,RX,3.9,0.8); if(t>0.3) glow={x:0.5,y:0.45,r:460,a:0.3,c:'255,180,80'}; stickers=[{e:'🔥',x:0.8,y:0.3,s:140,t0:0.3}]; });
sh(at(14,'candle'),t=>{ nightCake(t,1,'sad'); cam(22,RX-0.3,4.9,7.6-t,RX,4.4,0); glow={x:0.5,y:0.55,r:420,a:0.22,c:'255,180,80'}; });
sh(at(14,'knew'),t=>{ nightMode(RX,0,0.9); keyI=12; photo(0,'gs',RX,5,1,Math.sin(t*4)*0.12,0.05,1.25); photo(1,'fish',RX-2.4,7.6,-1,0.3,0.12,0.9); photo(2,'bday',RX+2.4,7.5,-1,-0.3,-0.12,0.9); cam(52-t*8,RX+0.5-t,5.4,10.4,RX,5.6,0); counter={n:'COST: ❤️',c:'#ff4060',e:'🧠'}; });
// 48 remember / me / grandpa
sh(PH[15],t=>{ nightCake(t,1,'shout'); cam(25,RX+0.5+nshake(t,0.05,40),4.8,7.4-t*0.8,RX,4.45,-0.5); popText={s:'REMEMBER',c:'#7dff9e',t0:0,y:0.19,size:200,shake:1}; });
sh(at(15,'me'),t=>{ nightCake(t,1,'cry'); cam(17,RX-0.4,4.7,6.6,RX,4.55,-0.5); popText={s:'ME!',c:'#7dff9e',t0:0,y:0.19,size:260,shake:1}; });
sh(at(15,'grandpa'),t=>{ nightMode(RX,0); keyI=12; inBed(gpa,RX-6.5,-2.0,2.9,t,'sleep'); cam(44-t*8,RX-4.6,11,-1.5,RX-6.5,3.2,-5.9); popText={s:'GRANDPA!',c:'#7dff9e',t0:0,y:0.19,size:200,shake:1}; stickers=[{e:'💤',x:0.8,y:0.3,s:140,t0:0.05}]; });
// 51 blow
sh(PH[16],t=>{ nightCake(t,1,'shout',ease((t-0.2)/0.25)); blow(sam,t/0.4); cam(27-t*8,RX+1,4.9,7.4,RX,4.2,0); glow={x:0.5,y:0.55,r:420,a:0.25,c:'255,180,80'}; stickers=[{e:'🌬️',x:0.2,y:0.3,s:150,t0:0.1}]; });
sh(at(16,'it'),t=>{ nightMode(RX,0,0.9); keyI=12; photo(0,'gs',RX,5,1,0,0.05,1.3,1-ease(t/0.38)); poof(RX,5,1.1,t*1.9,3.4,3.8); cam(46,RX,5,10-t*2,RX,5,0); flash=t<0.06?0.5:0; popText={s:'POOF',c:'#ff4060',t0:0.05,y:0.19,size:230,shake:1}; });
// 53 next morning
sh(PH[17],t=>{ dayMode(0,0); put(sam,0.6,0,'smile',-0.2); pup.root.position.set(-1.6,0,0.6); pup.root.rotation.y=0.5; dogAnim(pup,t*1.5,0); wave(sam,t*0.6); cam(46-t*6,-0.6+t,4.2,9,0,3.4,0); stickers=[{e:'☀️',x:0.8,y:0.24,s:150,t0:0.05}]; });
sh(at(17,'an'),t=>{ dayMode(0,0); put(gpa,0,-12+t*11,'laugh'); walk(gpa,t,15,0.9); gpa.armL.rotation.set(-1.5,0,-0.5); gpa.armR.rotation.set(-1.5,0,0.5); cam(42,0.8+nshake(t,0.05,30),4.6,4.5,0,4.8,-5); popText={s:'RUN!',c:'#ffd23b',t0:0.1,y:0.18,size:200,shake:1}; stickers=[{e:'🏃',x:0.82,y:0.3,s:140,t0:0.1}]; });
function hug(t,mS,mG){ put(sam,0.75,0,mS,-Math.PI/2); put(gpa,-1.0,0,mG,Math.PI/2); gpa.armL.rotation.set(-1.45,0,0.25); gpa.armR.rotation.set(-1.45,0,-0.25); gpa.headG.rotation.x=0.25; }
sh(at(17,'up'),t=>{ dayMode(0,0); keyI=7; hug(t,'scared','cry'); gpa.root.position.x-=Math.max(0,0.25-t)*6; sam.root.position.y=0; cam(46-t*8,0.8,5.2,11.5,0,4.9,0); popText={s:'HUG!',c:'#ff6fd0',t0:0.2,y:0.19,size:220}; stickers=[{e:'🫂',x:0.2,y:0.31,s:140,t0:0.25}]; });
// 56 crying
sh(PH[18],t=>{ dayMode(0,0); keyI=9; put(gpa,0,0,'cry'); gpa.headG.rotation.z=Math.sin(t*9)*0.06; cam(24-t*4,0.6-t,5.4,6,0,5.45,0); stickers=[{e:'😭',x:0.82,y:0.28,s:150,t0:0.03}]; });
sh(at(18,'he',1),t=>{ dayMode(0,0); keyI=8; put(gpa,-1,-1,'laugh',0.5); gpa.armR.rotation.set(-1.4,0,0); gpa.armL.rotation.set(-1.4,0,0); put(sam,1.5,0.4,'default',-0.8); cam(44-t*6,1.4-t,5.2,8.8,0.1,5,0); popText={s:'"SAM!"',c:'#7dff9e',t0:0.15,y:0.18,size:230,shake:1}; });
sh(at(18,'he',2),t=>{ dayMode(0,0); keyI=8; put(gpa,0,-1,'laugh'); cheer(gpa,t*0.6,0.4); const P=['gs','fish','bday','baby','grandma']; P.forEach((p,i)=>{ const u=ease((t-i*0.06)/0.2), a=-0.2+i*0.89; photo(i,p,[-1.95,1.95,-2.1,2.1,0][i]*u,[8.4,8.2,3.4,3.2,10.3][i],0.4+i*0.02,0,[0.15,-0.12,-0.1,0.14,0.03][i],0.75*Math.max(0.01,u)); }); cam(54-t*5,0,5.8,12.4,0,6.2,0); counter=mem(100,'#3bff8a'); });
// 59 so I smiled
sh(PH[19],t=>{ dayMode(0,0); keyI=8; put(sam,0,0,'smile'); sam.headG.rotation.z=0.08*Math.sin(t*5); cam(34-t*6,0.8-t*0.5,4.6,6.6,0,4.5,0); stickers=[{e:'🙂',x:0.8,y:0.28,s:150,t0:0.25}]; });
sh(at(19,'and'),t=>{ dayMode(0,0); keyI=7; put(gpa,1.1,-1,'grin',-0.2); put(sam,-1.4,1.6,'smile',Math.PI-0.5); cam(34-t*6,-2,5.2,7.2,0.4,5,-0.5); });
// 61 who are you
sh(PH[20],t=>{ dayMode(0,0); keyI=9; put(sam,0,0,'smile'); cam(22-t*4,0.3,4.7,5.6,0,4.6,0); tint='rgba(20,40,140,0.1)'; popText={s:'WHO',c:'#ff4060',t0:0,y:0.19,size:260}; });
sh(at(20,'are'),t=>{ dayMode(0,0); keyI=9; put(gpa,0,0,t<0.15?'grin':'sad'); cam(24-t*4,-0.3,5.5,6,0,5.45,0); tint='rgba(20,40,140,0.15)'; popText={s:'ARE',c:'#ff4060',t0:0,y:0.19,size:260}; });
sh(at(20,'you'),t=>{ dayMode(0,0); keyI=8; put(gpa,-1.5,0,'cry',1.0); put(sam,1.5,0.3,'smile',-1.0); sam.headG.rotation.z=0.12; cam(48-t*5,0.4,5.1,10.5,0.2,4.9,0); tint='rgba(20,40,140,0.15)'; popText={s:'YOU?',c:'#ff4060',t0:0,y:0.19,size:260}; stickers=[{e:'💔',x:0.5,y:0.31,s:150,t0:0.2}]; });
// last image: grandpa slowly lifts a new candle
sh(at(20,'you')+0.7,t=>{ setSun(0,0,true); keyI=11; put(gpa,0,0,'cry'); gpa.root.rotation.y=-0.45; gpa.headG.rotation.x=0.12; gpa.headG.rotation.y=0.2; gpa.armR.rotation.set(lerp(-0.4,-1.25,ease(t/0.45)),0,-0.1); hG.g.visible=true; hG.g.rotation.x=-gpa.armR.rotation.x; hG.f.visible=true; cam(44-t*5,-0.3,5.6,11,0.55,5.0,0.5); glow={x:0.6,y:0.42,r:420,a:0.25,c:'255,190,90'}; });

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
  const fw = Math.max(0, (T - (END-0.5))/0.5);
  if(fw>0){ ctx.fillStyle=`rgba(255,255,255,${Math.min(1,fw)})`; ctx.fillRect(0,0,W,H); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.ready = true;
</script>
</body></html>
