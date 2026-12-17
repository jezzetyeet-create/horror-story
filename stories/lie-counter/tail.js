// ================= LIE COUNTER =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
const nightSky = gradTex([[0,'#03050f'],[0.6,'#0b1640'],[1,'#1c2a5a']]);
let keyI = 0, NOW = 0;
function dayMode(cx,cz){ setSun(cx,cz,false); scene.fog.near=45; scene.fog.far=170; }
function nightMode(cx,cz,amb=1){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0b1430); sun.color.set(0xa8bcff); sun.intensity=1.3*amb; hemi.color.set(0x8a9ae0); hemi.groundColor.set(0x3a3050); hemi.intensity=0.95*amb; sun.position.set(cx+10,40,cz+34); }
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const fl=new THREE.PointLight(0xffa040,0,22,1.2); scene.add(fl);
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
// ---- numbers over heads ----
const tagTex={}; function tagT(n){ if(tagTex[n]) return tagTex[n]; const v=+n, col=v===0?'#3bff8a':v<50?'#ffd23b':v<90?'#ff9a3b':'#ff3050'; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); g.font='900 138px "Noto Sans","DejaVu Sans",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,102); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return tagTex[n]=t; }
const tags=[]; for(let i=0;i<12;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); tags.push(m); } let tagN=0;
function tagAt(x,y,z,n,w=2.3){ const m=tags[tagN++]; m.visible=true; m.material.map=tagT(n); m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,w/2,1); }
function tag(k,n,b=0){ const s=k.root.scale.y, p=k.root.position; tagAt(p.x,p.y+s*6.25+Math.sin(NOW*5)*0.06,p.z,n,(1.3+s)*(1+b)); }

// ---- cast ----
const SK='#b87a50', HR=0x1a100c;
const me=kid({shirt:0xffc21a, pants:0x2b4fa0, skin:SK, hair:HR, scale:0.8}); for(const [x,y,z] of [[-0.4,1.6,0.3],[0.05,1.68,0.2],[0.42,1.58,0.3],[-0.2,1.62,-0.3],[0.3,1.6,-0.35]]) box(0.42,0.34,0.42,std(HR,0.95),x,y,z,me.headG); box(0.7,0.7,0.05,std(0xff4a3b,0.7),0,3.1,0.52,me.root);
const mom=kid({shirt:0x1fa890, pants:0x33405a, skin:'#c98d62', hair:0x2a1510, hairStyle:'long', scale:1.12}); box(0.22,0.22,0.1,std(0xffd23b,0.3),0.72,0.2,0.5,mom.headG);
function dadX(k,hc){ box(1.32,0.34,0.2,std(hc,0.95),0,0.06,0.6,k.headG); for(const x of [-0.6,0.6]) box(0.16,0.6,0.3,std(hc,0.95),x,0.36,0.5,k.headG); for(const x of [-0.4,0,0.4]) box(0.44,0.3,0.5,std(hc,0.95),x,1.58,0.3,k.headG); }
const dad=kid({shirt:0xc8362e, pants:0x2d3550, skin:SK, hair:HR, scale:1.25}); dadX(dad,HR); box(0.12,2.0,0.05,std(0xffffff,0.7),0,3,0.51,dad.root);
const GS='#a9adb3', G1=0x8d9198, G2=0x7b7f87, G3=0x6b6f77;
const sDad=kid({shirt:G1,pants:G2,skin:GS,hair:G3,scale:1.25}); dadX(sDad,G3); box(0.12,2.0,0.05,std(0xb6bac0,0.9),0,3,0.51,sDad.root);
let moss; const vine=new THREE.Group(); sDad.root.add(vine); { const v=std(0x3f8a35,0.95); for(let i=0;i<34;i++){ const u=i/34,a=u*15; const b=box(0.34,0.26,0.16,v,Math.cos(a)*1.02,0.2+u*3.2,Math.sin(a)*0.58,vine); b.rotation.set(a,a,0.5); } moss=box(1.0,0.14,0.7,v,0.3,1.8,-0.1,sDad.headG); }
const sBul=kid({shirt:G1,pants:G2,skin:GS,hair:G3,mood:'shout',scale:1.35}), sKid=kid({shirt:G1,pants:G2,skin:GS,hair:G3,mood:'scared'});
const crackM=new THREE.MeshBasicMaterial({color:0xffe27a,toneMapped:false}), cracks=[]; { const add=(p,z,L)=>L.forEach(([x1,y1,x2,y2],i)=>{ const l=Math.hypot(x2-x1,y2-y1), b=new THREE.Mesh(new THREE.BoxGeometry(l,0.07,0.04),crackM); b.position.set((x1+x2)/2,(y1+y2)/2,z); b.rotation.z=Math.atan2(y2-y1,x2-x1); p.add(b); cracks.push(b); });
  add(sDad.headG,0.64,[[0.5,1.2,0.2,0.95],[0.2,0.95,0.35,0.65],[0.2,0.95,-0.1,0.8],[-0.1,0.8,-0.05,0.5],[-0.1,0.8,-0.5,0.95],[-0.05,0.5,-0.4,0.3],[0.35,0.65,0.6,0.5]]);
  add(sDad.root,0.56,[[0.9,3.9,0.5,3.4],[0.5,3.4,0.6,2.9],[0.5,3.4,0,3.2],[0,3.2,-0.3,2.7],[0,3.2,-0.5,3.6],[-0.3,2.7,-0.9,2.5],[-0.3,2.7,0,2.2],[-0.5,3.6,-0.9,3.9]]); }
const ALL=[max,sis,bully,me,mom,dad,sDad,sBul,sKid,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);

// pedestal + midnight clock (x=420)
box(5,0.8,4,std(0x777b80,0.95),HX,-0.3,WZ);
const CX=420; { box(60,0.3,40,std(0x4a3560,0.95),CX,-0.15,0); box(60,40,0.4,M(0x241a52),CX,18,-14); box(8,4.4,2.4,std(0xe63946,0.4),CX,2.4,0); box(7.2,3.5,0.1,M(0x080b16),CX,2.4,1.22); for(const x of [-2.4,2.4]) box(1.8,0.5,1.2,std(0xffd23b,0.4),CX+x,4.8,0); }
const clkT={}; function clk(s){ if(clkT[s]) return clkT[s]; const c=document.createElement('canvas'); c.width=720; c.height=350; const g=c.getContext('2d'); g.fillStyle='#080b16'; g.fillRect(0,0,720,350); g.font='900 230px "DejaVu Sans Mono",monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=s==='12:00'?'#3bff8a':'#ff4060'; g.shadowColor=g.fillStyle; g.shadowBlur=30; g.fillText(s,360,185); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return clkT[s]=t; }
const clkP=new THREE.Mesh(new THREE.PlaneGeometry(7.1,3.45),new THREE.MeshBasicMaterial({map:clk('11:59'),toneMapped:false})); clkP.position.set(CX,2.4,1.29); scene.add(clkP);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>k.root.position.set(900,0,0)); me.root.scale.setScalar(0.8); dogs.forEach(d=>d.root.position.set(900,0,0)); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; fl.intensity=0; fl.color.set(0xffa040); tags.forEach(m=>m.visible=false); tagN=0; cubes.forEach((c,i)=>{c.m.visible=false; c.m.material.color.set([0xffe08a,0xffffff,0xff9ad0,0x9fe8ff][i%4]);}); cracks.forEach(c=>c.visible=false); vine.visible=moss.visible=true; hblanket.material.color.set(0x7fc6ff); }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
// orbit: H = world height visible at the target, az around, el up (radians)
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+4.55*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function gray(x,y,z,u,w=3,h=5){ poof(x,y,z,u,w,h); cubes.forEach((c,i)=>{c.m.material.color.set(i%2?0xb9bdc3:0x84888f); c.m.scale.multiplyScalar(1.5);}); }
function stone(k,x,z,ry=0,y=0){ k.reset(); k.root.position.set(x,y,z); k.root.rotation.y=ry; return k; }
function statue(mood='smile',n=7){ stone(sDad,HX,WZ,0,0.1); sDad.mood(mood); sDad.armR.rotation.x=-1.1; sDad.headG.rotation.x=0.18; cracks.forEach((c,i)=>c.visible=i<(n===7?0:n)); }
function woods(a=1){ nightMode(HX,WZ,1.15*a); keyI=13; }
function hosp(){ nightMode(QX,0,1.05); keyI=11; }
function bedMe(mood){ me.root.scale.setScalar(0.62); me.reset(); me.mood(mood); me.root.rotation.x=-Math.PI/2; me.root.position.set(QX,3.0,-3.9); }
function bedside(mood,n){ bedMe('sleep'); put(dad,QX-3.4,-4.6,mood,1.1); dad.armL.rotation.set(-1.15,0,0); dad.headG.rotation.x=0.15; if(n!=null) tag(dad,n); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff';

// 1 HOOK: 97..100 -> stone in half a second
sh(0,t=>{ dayMode(SX,-5); keyI=8; const n=Math.min(100,97+Math.floor(t/0.13)), st=n>=100; const k=st?stone(sKid,SX,-5):put(kids[3],SX,-5,'shout'); k.armL.rotation.z=-0.8; k.armR.rotation.z=0.8; k.root.position.x+=nshake(t,0.05,50); tag(k,n,st?0.25*Math.max(0,1-(t-0.39)*5):0); if(st) gray(SX,3.5,-4,(t-0.39)*1.6); flash=st&&t<0.46?0.6:0; on(k,7.6-ease(t/0.8)*1.6,0.15); pop('100 LIES = STONE',R,150,0,0.1,t<0.5); });
// 2 crowd with numbers
sh(at(0,'if'),t=>{ dayMode(SX,-5); keyI=6; [[kids[0],-2.7,-7,12],[kids[1],0,-3.5,31],[kids[2],2.7,-7,7]].forEach(([k,x,z,n],i)=>{ put(k,SX+x,z,i%2?'grin':'smile'); idle(k,t*2,i); tag(k,n); }); orb(SX,4.7,-6,14.5-t*3,-0.35+t*0.6,0.12,42); stickers=[{e:'🤥',x:0.82,y:0.12,s:170,t0:0.05}]; });
// 3 lie whisper
sh(at(0,'one'),t=>{ dayMode(SX,-5); keyI=7; put(kids[1],SX,-5,'laugh',0.2); kids[1].armR.rotation.set(-2.5,0,-0.5); tag(kids[1],Math.min(100,Math.floor(t*190)+31)); on(kids[1],6.2-t*1.5,-0.2); pop('LIE! LIE! LIE!',Y,150,0,0.77); });
// 4 turning
sh(at(0,'you',1),t=>{ dayMode(SX,-5); keyI=8; const st=t>0.28; const k=st?stone(sKid,SX,-5):put(kids[1],SX,-5,'scared'); k.armL.rotation.set(-1.4,0,0.2); k.armR.rotation.set(-1.4,0,-0.2); tag(k,100); if(st) gray(SX,3.5,-4,(t-0.28)*1.8); flash=st&&t<0.35?0.5:0; on(k,6.4-t,0.35-t*0.5); });
sh(at(0,'stone'),t=>{ dayMode(SX,-5); stone(sKid,SX,-5); sKid.armL.rotation.set(-1.4,0,0.2); sKid.armR.rotation.set(-1.4,0,-0.2); orb(SX,4.5,-4.6,3.4-t,0.3-t*0.5,0.02,28); stickers=[{e:'🗿',x:0.8,y:0.16,s:180,t0:0.02}]; });
// 6 the number over your head
sh(PH[1],t=>{ dayMode(0,0); keyI=8; put(me,0,0,'scared'); me.headG.rotation.x=-0.35; tag(me,4,0.3); orb(0,lerp(3.6,4.7,ease(t/0.5)),0,4.4,0.25-t*0.3,-0.08,36); });
sh(at(1,'head'),t=>{ dayMode(0,0); keyI=7; put(me,0,0,'shout'); me.headG.rotation.x=-0.3; tagAt(0,5.6,0,t<0.35?4:5,4.6+(t>0.35?Math.max(0,1-(t-0.35)*5):0)); orb(0,4.5,0,8.6-t*1.5,0,0.02,36); stickers=[{e:'➕',x:0.22,y:0.24,s:150,t0:0.33}]; pop('+1',R,230,0.35,0.77); });
sh(at(1,'single'),t=>{ dayMode(0,0); keyI=8; put(me,-0.9,0,'laugh',0.4); put(sis,1.4,0.2,'angry',-0.6); sis.armR.rotation.x=-1.5; tag(me,5,t<0.2?0.3:0); tag(sis,2); orb(0.2,3.6,0,9.2-t,0.3-t*0.6,0.05); stickers=[{e:'🍪',x:0.8,y:0.14,s:150,t0:0.05}]; });
// 9 bully
sh(PH[2],t=>{ dayMode(SX,-5); keyI=7; put(bully,SX,-5,'angry'); bully.armL.rotation.z=-0.5; bully.armR.rotation.z=0.5; tag(bully,98); orb(SX,6.1,-5,9.2-t*1.8,0.3-t*0.3,-0.12,44); stickers=[{e:'😈',x:0.82,y:0.14,s:160,t0:0.1}]; });
sh(at(2,'ninety'),t=>{ dayMode(SX,-5); keyI=7; put(me,SX-0.8,-3.2,'scared',0.4); me.root.position.x+=nshake(t,0.04,40); put(bully,SX+0.8,-6,'laugh',-0.2); tag(bully,98,0.2); orb(SX+0.1,5.5,-5,10.5-t*2,-0.2+t*0.3,0.02); });
// 11 sorry / swear
sh(PH[3],t=>{ dayMode(SX,-5); keyI=8; put(bully,SX,-5,'sad'); bully.armL.rotation.set(-1.2,0,0.5); bully.armR.rotation.set(-1.2,0,-0.5); const n=t>0.5?99:98; tag(bully,n,n===99?0.35*Math.max(0,1-(t-0.5)*5):0); on(bully,6.4-t,0.2-t*0.2); pop('LIE!',R,220,0.5,0.77); });
sh(at(3,'i'),t=>{ dayMode(SX,-5); keyI=8; const n=t>0.55?100:99; put(bully,SX,-5,n===100?'scared':'sad'); bully.armR.rotation.set(-2.8,0,0.2); tag(bully,n,n===100?0.4*Math.max(0,1-(t-0.55)*5):0); on(bully,5.8-t,-0.25+t*0.3); if(n===100) pop('LIE!',R,220,0.55,0.77); });
// 13 too bad
sh(PH[4]-0.12,t=>{ dayMode(SX,-5); stone(sBul,SX,-5); sBul.armR.rotation.set(-2.8,0,0.2); tag(sBul,100); gray(SX,4.5,-4,t*1.7,4,6); flash=t<0.07?0.7:0; on(sBul,6.6-t*1.5,0.2+nshake(t,0.01,40)); stickers=[{e:'🗿',x:0.82,y:0.13,s:170,t0:0.08}]; });
sh(at(4,'bad'),t=>{ dayMode(SX,-5); stone(sBul,SX+0.8,-6); sBul.armR.rotation.set(-2.8,0,0.2); put(me,SX-1.2,-3.6,'grin',0.3); me.headG.rotation.y=-0.2; me.armR.rotation.z=0.4; orb(SX,4.6,-5,9.5-t*2,0.25,0.04); stickers=[{e:'👋',x:0.2,y:0.2,s:160,t0:0.03}]; });
// 15 mom
sh(PH[5],t=>{ dayMode(HX,0); keyI=7; put(mom,HX,-8,'smile'); idle(mom,t,0); tag(mom,1); on(mom,7.4-t*1.8,0.35-t*0.4); stickers=[{e:'💛',x:0.82,y:0.14,s:150,t0:0.15}]; });
sh(at(5,'had'),t=>{ dayMode(HX,0); put(mom,HX,-8,'smile'); const s=1.12; tag(mom,1,0.1); orb(HX,6.4,-8,4.6-t,-0.15+t*0.2,0.0,30); pop('ONLY 1',GR,210,0.05); });
sh(at(5,'one',1),t=>{ dayMode(HX,0); keyI=7; put(mom,HX+1.1,-8,'laugh',-0.4); put(me,HX-1.3,-7.6,'laugh',0.5); mom.armL.rotation.set(-1.1,0,0); cheer(me,t,0.5); tag(mom,1); tag(me,5); orb(HX,4.9,-8,10-t*2,0.3-t*0.4); stickers=[{e:'🥰',x:0.2,y:0.14,s:150,t0:0.1}]; });
sh(at(5,'whole'),t=>{ dayMode(HX,0); keyI=8; put(me,HX,-6,'default'); me.headG.rotation.z=0.12*Math.sin(t*6); me.armR.rotation.set(-2.4,0,-0.5); on(me,5.6-t,-0.2+t*0.3); stickers=[{e:'❓',x:0.8,y:0.18,s:190,t0:0.05}]; });
// 19 Dad's coming home soon
sh(PH[6],t=>{ setSun(HX,0,true); keyI=10; put(mom,HX,-6,'smile'); mom.headG.rotation.y=0.25; on(mom,5.2-t,0.2); });
sh(at(6,"dad's"),t=>{ setSun(HX,0,true); keyI=9; me.root.scale.setScalar(0.5); put(me,HX-1.1,-5.8,'grin',0.4); me.headG.rotation.x=-0.3; put(mom,HX+0.9,-6.2,'smile',-0.4); mom.headG.rotation.x=0.35; tag(mom,t>0.45?1:0,t>0.45?0.4*Math.max(0,1-(t-0.45)*4):0); orb(HX,4.4,-6,10-t*2.2,0.2-t*0.3); pop('DAD?',Y,200,0.05,0.1,0); });
// 21 waited for years
const wait=(sc,sky,rx,m)=>t=>{ if(sky===2) nightMode(HX,0,1.2); else setSun(HX,0,sky===1); keyI=10; me.root.scale.setScalar(sc); put(me,HX,-9.5,m); me.legL.rotation.x=me.legR.rotation.x=-1.5; me.root.position.y=-0.9*sc; me.armL.rotation.x=me.armR.rotation.x=-0.6; me.headG.rotation.y=rx; orb(HX,3.72*sc-0.35,-9.5,(7-t*2)*Math.max(sc,0.6),rx,0.08); };
sh(PH[7],t=>{ wait(0.48,0,0.3,'smile')(t); pop('AGE 3',GR,170,0,0.12); });
sh(at(7,'for'),t=>{ wait(0.64,1,-0.3,'default')(t); pop('AGE 5',Y,170,0,0.12); });
sh(at(7,'he')-0.1,t=>{ wait(0.8,2,0.2,'cry')(t); pop('AGE 7',R,170,0,0.12); stickers=[{e:'🌧️',x:0.82,y:0.2,s:150,t0:0.05}]; });
// 24 statue
sh(PH[8],t=>{ woods(); put(me,HX+0.5,WZ+10-t*5,'scared',Math.PI); walk(me,t,11,0.6); statue(); fl.position.set(HX+1,4,WZ+7); fl.intensity=14; cam(48,HX-1.4+t,4.6,WZ+17-t*4,HX,4.6,WZ); stickers=[{e:'🌙',x:0.82,y:0.13,s:150,t0:0.05}]; });
sh(at(8,'i'),t=>{ woods(); put(me,HX,WZ+5,'scared'); me.headG.rotation.x=-0.2; me.root.position.x+=nshake(t,0.03,40); on(me,5.8-t*1.5,0.15); stickers=[{e:'😨',x:0.82,y:0.15,s:150,t0:0.05}]; });
sh(at(8,'statue')-0.1,t=>{ woods(1.1); statue(); tag(sDad,100); sDad.root.position.y=0.1; orb(HX,4.6,WZ,12-t*4,-0.4+t*0.4,-0.04,42); flash=t<0.05?0.4:0; });
// 27 my dad's face
sh(PH[9],t=>{ woods(1.1); statue(); orb(HX+0.2,lerp(2.6,5.5,ease(t/0.5)),WZ+0.5,4.4-t,0.35-t*0.3,0,32); });
sh(at(9,"dad's"),t=>{ woods(1.2); statue(); const s=t<0.28; if(s){ sDad.root.position.x=900; dayMode(HX,WZ); keyI=10; put(dad,HX,WZ,'smile'); dad.headG.rotation.x=0.18; dad.root.position.y=0.1; } orb(HX,5.6,WZ+0.6,3.4-t*0.4,0,0.02,30); flash=Math.abs(t-0.28)<0.04?0.5:0; pop('DAD?!',R,230,0.28); });
// 29 scream at mom
sh(PH[10],t=>{ nightMode(HX,0,1.2); keyI=13; put(me,HX,-6,'shout'); me.armL.rotation.z=-0.8; me.armR.rotation.z=0.8; on(me,5.4-t*1.5,nshake(t,0.02,45)); tint='rgba(200,0,30,0.12)'; stickers=[{e:'😡',x:0.82,y:0.16,s:150,t0:0.03}]; });
sh(at(10,'what'),t=>{ nightMode(HX,0,1.2); keyI=13; put(mom,HX+1,-7.4,'cry',-0.3); mom.armL.rotation.set(-2.2,0,0.5); mom.armR.rotation.set(-2.2,0,-0.5); put(me,HX-1.4,-4.8,'shout',2.6); me.armR.rotation.x=-1.5; tag(mom,1); orb(HX,4.9,-6.6,8.6-t*1.6,-0.35+t*0.2); pop('WHAT LIE?!',R,170,0.05); });
// 31 she said: so sick
sh(PH[11],t=>{ nightMode(HX,0,1.2); keyI=13; put(mom,HX,-6,'cry'); mom.headG.rotation.x=0.12; on(mom,4.8-t,0.15); });
sh(at(11,'you'),t=>{ hosp(); bedMe('sleep'); orb(QX,3.4,-5.2,6.6-t*1.8,0.35-t*0.3,0.85,40); stickers=[{e:'🤒',x:0.8,y:0.15,s:170,t0:0.05}]; });
sh(at(11,'the')-0.04,t=>{ hosp(); bedMe('sleep'); put(kids[1],QX+3.0,-1.6,'sad',-0.8); kids[1].headG.rotation.y=Math.sin(t*12)*0.35; put(dad,QX-3.3,-3,'scared',0.7); put(mom,QX-5.6,-5,'cry',0.7); orb(QX-0.7,4.4,-3,15-t*1.5,0.1-t*0.15,0.12,46); stickers=[{e:'👩‍⚕️',x:0.8,y:0.14,s:160,t0:0.05}]; });
sh(at(11,'never'),t=>{ hosp(); put(dad,QX-3.4,-3,'cry',0.2); on(dad,5-t*1.2,0.2); tint='rgba(20,40,140,0.15)'; pop('NEVER 8?',R,190,0.1); });
// 35 every night he lied
sh(PH[12],t=>{ hosp(); bedside('sad',0); orb(QX-2.4,5,-4.6,13-t*2,0.15,0.2,40); stickers=[{e:'🌙',x:0.82,y:0.13,s:150,t0:0.05}]; });
sh(at(12,'dad'),t=>{ hosp(); bedside('smile',0); orb(QX-2.3,4.5,-4.2,9-t*1.5,0.35-t*0.2,0.25,36); stickers=[{e:'🤝',x:0.8,y:0.15,s:160,t0:0.05}]; });
sh(at(12,'and')-0.06,t=>{ hosp(); bedside('cry',t>0.25?1:0); orb(QX-3.4,6.5,-4.6,6.2-t,0.75,0.02,34); if(t>0.25) pop('+1',R,230,0.25,0.77); });
// 38 You'll turn eight
sh(PH[13],t=>{ hosp(); bedside('smile'); dad.root.rotation.y=0.5; tag(dad,12); on(dad,5.8-t*0.6,0.4);  });
sh(at(13,'turn'),t=>{ dayMode(QX,0); keyI=8; bedside('laugh'); dad.root.rotation.y=0.5; tag(dad,47); on(dad,5.4-t*0.6,0.1);  });
sh(at(13,'eight'),t=>{ hosp(); bedside('cry'); dad.root.rotation.y=0.5; tag(dad,80); on(dad,5-t*0.6,0.65);  });
// 41 98 99 100
sh(PH[14],t=>{ hosp(); bedside('cry'); dad.root.rotation.y=0.5; tag(dad,98,0.1); orb(QX-3.4,6.5,-4.6,6-t,0.4,0,34); tint='rgba(200,0,30,0.08)'; });
sh(at(14,'ninety',1),t=>{ hosp(); bedside('smile'); dad.root.rotation.y=0.5; tag(dad,99,0.2); orb(QX-3.4+nshake(t,0.03,40),6.4,-4.6,5.6-t,0.55,0,34); tint='rgba(200,0,30,0.14)'; });
sh(at(14,'one'),t=>{ hosp(); bedMe('sleep'); const st=t>0.2; const k=st?stone(sDad,QX-3.4,-4.6,0.5):put(dad,QX-3.4,-4.6,'smile',0.5); if(st) sDad.mood('smile'); vine.visible=moss.visible=false; k.armL.rotation.set(-1.15,0,0); k.headG.rotation.x=0.15; tag(k,100,0.3); if(st) gray(QX-3.2,4.6,-3.8,(t-0.2)*1.8); flash=st&&t<0.27?0.8:0; orb(QX-3+nshake(t,0.06,45),5.8,-4.6,7.4-t*1.5,0.4,0.03,38); });
// 44 knew the price
sh(PH[15],t=>{ hosp(); bedMe('sleep'); stone(sDad,QX-3.4,-4.6,1.1); sDad.mood('smile'); vine.visible=moss.visible=false; sDad.armL.rotation.set(-1.15,0,0); orb(QX-2.2,4.6,-4.4,10.5-t*2.5,0.3-t*0.3,0.22,38); stickers=[{e:'💔',x:0.8,y:0.14,s:160,t0:0.1}]; });
sh(at(15,'and'),t=>{ woods(); put(me,HX+1.5,WZ+3.5,'cry',Math.PI+0.4); me.root.rotation.y=-0.2; me.armL.rotation.set(-2.1,0,0.5); me.armR.rotation.set(-2.1,0,-0.5); on(me,5.2-t*1.2,-0.3+t*0.25); stickers=[{e:'😭',x:0.82,y:0.15,s:160,t0:0.05}]; });
// 46 stone hand
function holding(m='cry',ms='smile',n=7){ woods(); statue(ms,n); put(me,HX+0.75,WZ+2.95,m,Math.PI); me.armL.rotation.x=-2.1; me.headG.rotation.x=-0.25; }
sh(PH[16],t=>{ holding(); me.root.position.z+=Math.max(0,0.3-t)*5; orb(HX+0.6,4.7,WZ+1.3,10.5-t*2,0.95-t*0.2,0.05,40); tag(sDad,100); });
sh(at(16,'cold'),t=>{ holding(); orb(HX+1.8,3.9,WZ+1.8,4.6-t*0.8,1.05-t*0.3,0.12,34); stickers=[{e:'🥶',x:0.8,y:0.16,s:150,t0:0.05}]; });
function clock(s){ nightMode(CX,0,1.2); keyI=10; clkP.material.map=clk(s); }
sh(at(16,'it')-0.04,t=>{ clock('11:59'); orb(CX+nshake(t,0.04,30),2.0,0,17-t*2,0.2-t*0.25,0.08,36); stickers=[{e:'⏰',x:0.5,y:0.17,s:190,t0:0.05}]; });
// 49 midnight
sh(PH[17],t=>{ clock(t<0.2?'11:59':'12:00'); flash=Math.abs(t-0.22)<0.04?0.6:0; orb(CX+(t>0.2?nshake(t,0.1,40):0),2.0,0,15.5-t*1.5,-0.05,0.04,36); pop('MIDNIGHT!',GR,170,0.22,0.15); });
sh(at(17,'i'),t=>{ holding('cry'); me.root.position.x=HX+2.2; me.root.rotation.y=0; me.armL.rotation.x=0; me.headG.rotation.x=0; me.mood('scared'); on(me,5-t,0.1); if(t<1.2) cubes.forEach((c,i)=>{ c.m.visible=true; c.m.material.opacity=1; c.m.material.color.set([0xff3b5c,0xffd23b,0x3ba7ff,0x2fd18a][i%4]); c.m.position.set(HX+2.2+c.x*6,((c.y+0.5)*9-t*5+18)%9,WZ+3+c.z*4); c.m.rotation.set(t*7+i,t*5,0); c.m.scale.setScalar(0.8); }); pop('8!',GR,300,0.05,0.12); });
// 51 falling number
const fall=u=>Math.round(100*(1-ease(u)));
sh(PH[18],t=>{ holding(); tag(sDad,100-Math.floor(t*22),0.3); orb(HX,6.2,WZ,7.4-t*0.8,0.15,0,36); glow={x:0.5,y:0.3,r:500,a:0.15,c:'90,255,150'}; });
sh(at(18,'started')+0.1,t=>{ holding('scared'); me.root.rotation.y=-0.3; me.armL.rotation.x=0; me.headG.rotation.x=-0.3; on(me,5.2-t,-0.1); glow={x:0.5,y:0.1,r:700,a:0.2,c:'90,255,150'}; });
sh(at(18,'it'),t=>{ statue(); woods(); tag(sDad,Math.max(0,Math.round(86-t*95)),0.55); cracks.forEach((c,i)=>c.visible=i<(t-0.3)*16); orb(HX+nshake(t,0.03,40),6.0,WZ,8-t*1.2,-0.2+t*0.2,0,36); glow={x:0.5,y:0.35,r:600,a:0.15+t*0.15,c:'90,255,150'}; if(t>0.75) pop('TRUE!',GR,230,0.75,0.77); });
// 54 cracking
sh(PH[19],t=>{ woods(1.1); statue(); cracks.forEach((c,i)=>c.visible=i<8+t*20); sDad.root.position.x+=nshake(t,0.05,50); tag(sDad,0); orb(HX,5.7,WZ,7.6-t*2,0.2,0.02,34); glow={x:0.5,y:0.45,r:700,a:0.25+t*0.3,c:'255,215,110'}; pop('CRACK!',Y,220,0.05,0.77); });
function alive(m){ woods(1.2); put(dad,HX,WZ,m); dad.root.position.y=0.1; dad.armR.rotation.x=-1.1; dad.headG.rotation.x=0.18; }
sh(at(19,'cracked')+0.12,t=>{ alive('scared'); gray(HX,4.5,WZ+1,t*1.5+0.05,4,7); flash=t<0.1?1-t*6:0; tag(dad,0); orb(HX+nshake(t,0.08,40),5,WZ,8.4-t*1.5,0.1,0.03,38); glow={x:0.5,y:0.45,r:800,a:Math.max(0,0.5-t),c:'255,225,140'}; });
sh(at(19,'looked'),t=>{ alive('cry'); dad.headG.rotation.y=lerp(-0.6,0.35,ease(t/0.35)); orb(HX+0.1,5.6,WZ+0.5,4.6-t,0.3,0.02,30); });
sh(at(19,'and'),t=>{ alive('cry'); dad.root.rotation.y=0.4; dad.root.rotation.y=0; put(me,HX+0.75,WZ+2.95,'cry',Math.PI); me.armL.rotation.x=-2.1; me.headG.rotation.x=-0.3; orb(HX+0.6,4.8,WZ+1.3,9-t,0.8-t*0.3,0.05,38); stickers=[{e:'🥺',x:0.8,y:0.14,s:150,t0:0.05}]; });
// 58 are you eight
sh(PH[20],t=>{ alive('sad'); orb(HX,5.5,WZ+0.5,4.2-t*0.6,0.1,0.02,30); pop('ARE','#7dff9e',220); });
sh(at(20,'you'),t=>{ woods(1.2); put(me,HX+1,WZ+3,'cry'); me.headG.rotation.x=-0.1; on(me,4.4-t*0.8,-0.1); pop('YOU','#7dff9e',220); });
sh(at(20,'eight'),t=>{ alive('laugh'); dad.headG.rotation.x=0.1; dad.armL.rotation.set(-1.3,0,-0.4); dad.armR.rotation.set(-1.3,0,0.4); orb(HX,5.1,WZ+0.5,5.6-t*0.8,0,0.02,34); pop('EIGHT?','#7dff9e',230); });
// 61 hug, mom behind
function hug(){ woods(1.25); put(dad,HX-1.1,WZ+1.6,'cry',0.95); dad.headG.rotation.x=0.3; dad.armL.rotation.set(-1.4,0,0); dad.armR.rotation.set(-1.4,0,0); put(me,HX+1.0,WZ+2.4,'laugh',-0.95); me.headG.rotation.x=-0.3; me.armL.rotation.x=me.armR.rotation.x=-1.8; }
sh(PH[21],t=>{ hug(); orb(HX-0.1,4.7,WZ+2,9.6-t*1.8,0.25-t*0.2,0.05,38); stickers=[{e:'🫂',x:0.82,y:0.14,s:160,t0:0.05}]; });
sh(at(21,"mom's")-0.03,t=>{ woods(1.25); put(mom,HX-1,WZ+8,'cry'); mom.armL.rotation.set(-2.0,0,0.5); mom.armR.rotation.set(-2.0,0,-0.5); tag(mom,1); on(mom,6.2-t*1.2,0.15-t*0.1); });
sh(at(21,'turned')-0.05,t=>{ woods(1.25); put(mom,HX-1,WZ+8,t>0.45?'laugh':'cry'); const z=t>0.45; tag(mom,z?0:1,0.5+(z?0.5*Math.max(0,1-(t-0.45)*4):0)); orb(HX-1,6.3,WZ+8,5.2-ease(t)*0.7,0,0,34); flash=Math.abs(t-0.47)<0.03?0.4:0; if(z) glow={x:0.5,y:0.3,r:600,a:0.3,c:'90,255,150'}; });
sh(at(21,'zero')+0.35,t=>{ setSun(HX,WZ,true); keyI=12; put(mom,HX-2.3,WZ+1,'laugh',0.25); put(dad,HX+1.5,WZ+0.6,'laugh',-0.2); put(me,HX-0.35,WZ+3,'laugh'); cheer(me,t,0.6); mom.armL.rotation.x=-1; dad.armR.rotation.set(0,0,2.5+Math.sin(t*12)*0.2); tag(mom,0); tag(dad,0); orb(HX-0.4,4.9,WZ+1.6,15-t*2,0.05,0.04,38); pop('DAD IS HOME',Y,160,0.1,0.11,0); });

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
