// ================= STREAKS =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null, msg = null, mapUI = null;
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const nightSky = gradTex([[0,'#070b22'],[0.6,'#16204a'],[1,'#2a3566']]);
function night(cx,cz,k=9){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0c1230); scene.fog.near=40; scene.fog.far=160;
  sun.color.set(0x9fb8ff); sun.intensity=0.9; sun.position.set(cx+20,40,cz+40); hemi.color.set(0x8aa0ff); hemi.groundColor.set(0x2a2240); hemi.intensity=0.75; keyI=k; }

// ---- my bedroom at BX=700 (bed + desk + chair) ----
const BX=700;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#4fa88a',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(8,5);
  box(34,0.2,30,wood,BX+2,0,4); box(34,18,0.4,wall,BX+2,9,-9.2); box(0.4,18,30,wall,BX-15,9,4); box(0.4,18,30,wall,BX+19,9,4);
  box(10,0.1,7,std(0xffb02a,0.95),BX,0.12,3);
  box(6,5,0.3,std(0xf2f2ee,0.6),BX-7,11,-9); box(5.2,4.2,0.35,M(0x1a2a5a),BX-7,11,-8.95);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.9,24),M(0xfff6cc)); moon.position.set(BX-5.8,11.8,-8.7); scene.add(moon);
  const w=5; for(const lx of [-w/2+0.3,w/2-0.3]) for(const lz of [-8.6,-0.6]) box(0.4,1.6,0.4,std(0x6a4426,0.8),BX+lx,0.8,lz);
  box(w,0.5,8.4,std(0x7a5030,0.8),BX,1.6,-4.6); box(w,2.6,0.4,std(0x7a5030,0.8),BX,2.6,-8.9); box(w-0.2,0.6,8,std(0xf4f4f8,0.9),BX,2.1,-4.6); box(w-0.6,0.5,1.6,std(0xffffff,0.9),BX,2.6,-7.7);
  box(3.4,4.4,0.1,M(0x40e0ff),BX+5,9,-8.95); box(2.6,1.2,0.12,M(0xffffff),BX+5,9.6,-8.9);
  // desk in front of chair (kid faces +z toward desk)
  box(5,0.3,2.4,std(0xf0f0f0,0.6),BX+11,3.5,-1.6); for(const dx of [-2.3,2.3]) box(0.3,3.4,0.3,std(0x888888,0.6),BX+11+dx,1.7,-1.6);
  box(2.2,0.12,1.4,std(0x333344,0.4),BX+11,3.72,-1.9); box(2.2,1.5,0.1,std(0x333344,0.4),BX+11,4.45,-1.2); box(2.0,1.3,0.06,M(0x9fd8ff),BX+11,4.45,-1.26);
}
const blanket=box(4.8,0.5,4.4,std(0x2a9aff,0.9),BX,3.6,-4.0);
const chair=new THREE.Group(); scene.add(chair); box(2.2,0.3,2.2,std(0xff4060,0.6),0,2.2,0,chair); box(2.2,2.6,0.3,std(0xff4060,0.6),0,3.5,-1.1,chair); box(0.3,2.1,0.3,std(0x444444,0.5),0,1.05,0,chair);
const CHX=BX+11, CHZ=-4.6;
const glowL=new THREE.PointLight(0x9fd8ff,0,12,1.3); scene.add(glowL);

// ---- kitchen with printer + fridge at KX=820 ----
const KX=820;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#e8d4a8',0.05,128,4), roughness:0.95}); const tile=new THREE.MeshStandardMaterial({map:noiseTex('#c8c8d0',0.08,128,6), roughness:0.8});
  box(36,0.2,30,tile,KX,0,4); box(36,18,0.4,wall,KX,9,-9.2); box(0.4,18,30,wall,KX-18,9,4); box(0.4,18,30,wall,KX+18,9,4);
  box(7,0.4,3.4,std(0x8a5a34,0.8),KX-3,3.4,-3); for(const dx of [-3.2,3.2]) for(const dz of [-4.4,-1.6]) box(0.35,3.2,0.35,std(0x6a4426,0.8),KX-3+dx,1.6,-3+dz-0);
  box(4.6,8.6,3.4,std(0xf4f4f8,0.4),KX+8,4.3,-7.2); box(0.25,2.6,0.3,std(0x999999,0.3),KX+6,6.2,-5.4); box(4.6,0.08,0.05,std(0xbbbbbb,0.5),KX+8,5.6,-5.48);
  box(7,0.3,3,std(0x666677,0.5),KX-10,4.6,-7.6); box(1.6,1.2,1.2,std(0xff6a3a,0.6),KX-12,5.4,-7.6);
}
const printer=new THREE.Group(); printer.position.set(KX-3,3.6,-3.6); scene.add(printer);
box(3,1.4,2.2,std(0xd8d8e0,0.5),0,0.7,0,printer); box(2.6,0.12,1.2,std(0x333340,0.5),0,1.42,-0.2,printer); const pLed=box(0.25,0.12,0.12,M(0x3bff8a),1.1,1.0,1.12,printer);
const sheet=box(2.2,0.04,1.6,std(0xffffff,0.8),0,0.5,1.6,printer);
const pile=[]; for(let i=0;i<14;i++){ const p=box(2.2,0.06,1.6,std(0xffffff,0.8),0.6*Math.sin(i*1.7)*0.2,0.03+i*0.07,0,scene); p.position.set(KX+0.8+Math.sin(i*2.1)*0.15,3.65+i*0.07,-2.4); p.rotation.y=Math.sin(i*3.3)*0.25; pile.push(p); }
const fridgeP=[]; const bub=[0x3bff8a,0x40e0ff,0xff7ab8,0xffd23b];
for(let r=0;r<5;r++) for(let c=0;c<3;c++){ const g=new THREE.Group(); g.position.set(KX+6.6+c*1.4,1.6+r*1.5,-5.45); g.rotation.z=Math.sin(r*3+c*5)*0.12; scene.add(g); box(1.2,1.4,0.05,std(0xffffff,0.8),0,0,0,g); box(0.8,0.3,0.06,M(bub[(r+c)%4]),(c%2?0.12:-0.12),0.3,0.01,g); box(0.6,0.22,0.06,M(bub[(r+c+1)%4]),(c%2?-0.15:0.15),-0.2,0.01,g); const hrt=box(0.18,0.18,0.07,M(0xff2050),0.4,-0.45,0.02,g); fridgeP.push(g); }
const balloons=[]; const bcol=[0xff4060,0x40e0ff,0xffd23b,0x3bff8a,0xff7ab8,0xb06bff];
for(let i=0;i<10;i++){ const g=new THREE.Group(); const bl=new THREE.Mesh(new THREE.SphereGeometry(0.9,16,12),std(bcol[i%6],0.35)); bl.scale.y=1.2; g.add(bl); box(0.04,3,0.04,std(0xffffff,0.5),0,-2.4,0,g); g.position.set(KX-14+i*3.1,9+Math.sin(i*2.3)*1.2,-7.5+Math.cos(i*1.7)*1.2); scene.add(g); balloons.push(g); }
const banner=new THREE.Group(); scene.add(banner); banner.position.set(KX-2,13,-8.9); for(let i=0;i<9;i++){ box(1.6,1.8,0.08,std(bcol[i%6],0.6),-7.2+i*1.8,-Math.abs(i-4)*0.18,0,banner); }
const cake=new THREE.Group(); scene.add(cake); box(2.4,1.2,2.4,std(0xfff0f4,0.6),0,0.6,0,cake); box(2.5,0.25,2.5,std(0xff7ab8,0.6),0,1.2,0,cake); for(const dx of [-0.6,0,0.6]){ box(0.15,0.7,0.15,std(0x40e0ff,0.5),dx,1.6,0,cake); box(0.14,0.2,0.14,M(0xffd23b),dx,2.05,0,cake); }
const kLight=new THREE.PointLight(0xffe0a0,0,30,1.2); kLight.position.set(KX-3,10,0); scene.add(kLight);

// ---- pin tags over heads ----
const texC={};
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); let fs=100; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(String(n)).width>320&&fs>40){ fs-=6; g.font=F(); } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
function tag(k,txt,col='#ff4060',dy=0,b=1){ const s=k.root.scale.y,p=k.root.position; sprAt(tagT(txt,col),p.x,p.y+s*6.25+dy+Math.sin(NOW*5+p.x)*0.06,p.z,2.6*s*b,1.3*s*b); }

// ---- cast ----
const LOOK={shirt:0x2a9aff, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.02};
const me=kid(LOOK);
const bff=kids[3]; const mom=kid({shirt:0xe94b8a, pants:0x4a3a6a, skin:'#e0a878', hair:0x5a3418, hairStyle:'long', scale:1.2});
const crush=kids[1];
function mkPhone(k){ const g=new THREE.Group(); k.armR.add(g); g.position.set(0,-1.75,0.15); box(0.8,0.12,1.4,std(0x1a1a22,0.3),0,0,0,g); const s=box(0.66,0.04,1.2,M(0x9fd8ff),0,0.07,0,g); s.castShadow=false; g.visible=false; return g; }
function holdPhone(k,ph,t=0){ ph.visible=true; k.armR.rotation.set(-1.15+Math.sin(t*20)*0.04,0,0.35); k.headG.rotation.x=0.3; }
const phMe=mkPhone(me), phK=[0,1,2,3].map(i=>mkPhone(kids[i])), phMax=mkPhone(max);
const gpa=kid({shirt:0x8a6a3a, pants:0x3a3a4a, skin:'#e0a878', hair:0xe4e4e4, scale:1.15});
box(0.5,0.9,1.0,std(0xe4e4e4,0.9),-0.7,0.6,0,gpa.headG); box(0.5,0.9,1.0,std(0xe4e4e4,0.9),0.7,0.6,0,gpa.headG);
const phG=mkPhone(gpa);
const paperM=new THREE.Group(); mom.armR.add(paperM); paperM.position.set(0,-1.9,0.4); box(1.4,1.8,0.05,std(0xffffff,0.8),0,0,0,paperM); box(0.9,0.35,0.06,M(0x3bff8a),0,0.4,0.01,paperM); box(0.3,0.3,0.07,M(0xff2050),0.3,-0.3,0.02,paperM);
const ALL=[max,sis,bully,me,mom,gpa,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; k.root.rotation.set(0,0,0); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; msg=null; mapUI=null;
  [phMe,phMax,phG,...phK].forEach(p=>p.visible=false); paperM.visible=false; spr.forEach(s=>s.visible=false); sprN=0; glowL.intensity=0; kLight.intensity=0; blanket.visible=true;
  chair.position.set(CHX,0,CHZ); chair.rotation.set(0,0,0); sheet.position.z=1.6; pLed.visible=true; pile.forEach(p=>p.visible=false); fridgeP.forEach(p=>p.visible=false); printer.visible=false; balloons.forEach(g=>g.visible=false); banner.visible=false; cake.position.set(KX-3,3.6,-3);
  scene.fog.near=60; scene.fog.far=220; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function lie(k,mood='scared'){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.rotation.set(-Math.PI/2,0,0); k.root.position.set(BX,2.4+0.5*s,-7.4+4.9*s); k.armL.rotation.z=-0.1; k.armR.rotation.z=0.1; return k; }
function sitUp(k,mood){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.position.set(BX,2.4-2*s,-5.6); k.legL.rotation.x=-Math.PI/2; k.legR.rotation.x=-Math.PI/2; return k; }
function sitChair(k,mood){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.position.set(CHX,2.35-2*s,CHZ); k.legL.rotation.x=-Math.PI/2; k.legR.rotation.x=-Math.PI/2; k.armL.rotation.x=-1.2; k.armR.rotation.x=-1.2; k.headG.rotation.x=0.15; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function face(k,H,az=0){ const s=k.root.scale.y,p=k.root.position; const hz=p.z-4.62*s; orb(p.x,p.y+0.6,hz,H,az,1.05,34); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.2,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const school=(k=6)=>{ setSun(SX,-5,false); scene.fog.color.set(0xcfe6f5); keyI=k; };
const room=(k=7)=>{ setSun(BX,-2,false); keyI=k; };
const kitchen=(k=6)=>{ night(KX,-2,k); hemi.intensity=1.0; kLight.intensity=2.2; };
const bedNight=(k=4)=>{ night(BX,-2,k); };
const cnt=(n,c=B_,e='📸')=>{ counter={n:String(n),c,e}; };
// poke: a giant finger jabs in from one side, camera jolts
const poke=(t,side=0,t0=0)=>{ const a=t-t0; if(a<0) return; const u=Math.min(1,a/0.09), back=a>0.18?Math.min(1,(a-0.18)/0.25):0; const x=side? 0.98-0.3*u+0.25*back : 0.02+0.3*u-0.25*back;
  stickers.push({e:side?'👈':'👉',x,y:0.42,s:230,t0:t0-0.3}); if(a<0.2){ camera.position.x+=nshake(a,0.12); camera.position.y+=nshake(a+1,0.08); } if(a<0.05) flash=Math.max(flash,0.25); };
const snap=(t0)=>{ glow={x:0.5,y:0.3,r:900,a:Math.max(0,0.5-(NOW-t0)*1.5),c:'255,255,255'}; };
const crowdPos=[[kids[0],-12,-8],[kids[1],-8,-10],[kids[2],10,-9],[kids[3],14,-7],[max,-4,-14],[bully,6,-15]];
const crowd=(t,phones=true)=>{ crowdPos.forEach(([k,x,z],i)=>{ put(k,SX+x,z,'grin',(i%2?-0.5:0.5)); idle(k,t,i); if(phones&&i<5){ holdPhone(k,[...phK,phMax][i],t); tag(k,'📸',[R,B_,GR,Y,PK][i],0,0.8); } }); };
const card=(hdr,lines,o={})=>{ msg={t0:o.t0??NOW-0.5,hdr,lines,col:o.col||'#b06bff',del:o.del,sent:o.sent,stack:o.stack||0,y:o.y||0.3,green:o.green,shot:o.shot}; };
const huddle=(t)=>{ put(crush,SX,-2,'laugh',0); holdPhone(crush,phK[1],t); crush.headG.rotation.x=0.4; put(kids[0],SX-2.3,-1.2,'grin',0.6); put(kids[2],SX+2.3,-1.2,'shout',-0.6); put(kids[3],SX,-4.3,'grin',0); [kids[0],kids[2],kids[3]].forEach(k=>k.headG.rotation.x=0.35); };


// ================= STREAK SHOTS =================
const gkit=(k=7)=>{ setSun(KX,-2,false); keyI=k; kLight.intensity=1.6; cake.position.set(KX+900,0,0); };
const ear=(k,ph,t=0)=>{ holdPhone(k,ph,t); k.headG.rotation.x=0.15; };
const flame=(n)=>'🔥 '+n;
const streakCrowd=(t)=>{ crowdPos.forEach(([k,x,z],i)=>{ put(k,SX+x,z,'smile',(i%2?-0.5:0.5)); idle(k,t,i); tag(k,flame([12,0,87,400,3,55][i]),[Y,B_,Y,Y,Y,Y][i],0,0.85); }); };
const gStand=(t,mood='smile')=>{ gkit(7); put(gpa,KX-3,1.6,mood,0); idle(gpa,t,2); };
const dayRoom=()=>{ room(8); };

// 0 HOOK: numbers over every head
const hook=(t,q)=>{ school(7); streakCrowd(t); put(me,SX,0,'grin',0); idle(me,t,9); orb(SX,4.5,-4,26-ease(t/1.2)*6,0.2-t*0.1,0.12,42); if(!q) flash=Math.max(flash,t<0.06?0.5:0);
  pop(q?'WHO\'S YOUR LONGEST STREAK? 👇':'STREAKS OVER HEADS 🔥',q?Y:W_,q?96:110,0,0.2,!q); };
sh(0,t=>hook(t));
sh(at(0,'streak'),t=>{ school(7); put(bff,SX+2,-2,'grin',-0.3); idle(bff,t,3); tag(bff,flame(400),Y,0,1); on(bff,9-t*1.2,0.35-t*0.2,0.12,36,0.9); stickers.push({e:'🔥',x:0.82,y:0.36,s:120,t0:0.05}); });
sh(at(0,'floats'),t=>{ school(7); streakCrowd(t); orb(SX-2,6,-9,14-t*1.5,-0.6+t*0.25,0.15,40); pop('OVER THEIR HEADS 👆',Y,110,0.03,0.82,0); });
// 1 best friend 400
sh(PH[1],t=>{ school(7); put(bff,SX+2,-2,'laugh',-0.3); put(me,SX-1.5,-1.6,'laugh',0.3); idle(me,t,1); bff.root.position.y=Math.abs(Math.sin(t*8))*0.3; tag(bff,flame(400),Y,0,1); orb(SX+0.3,4.6,-1.8,11-t,0.15,0.1,38); });
sh(at(1,'four'),t=>{ school(7); put(bff,SX+2,-2,'grin',-0.3); tag(bff,flame(Math.min(400,Math.floor(ease(Math.min(1,t/0.6))*400))),Y,0,1); on(bff,6.5-t*0.6,-0.35,0.05,32,0.6); cnt(Math.min(400,Math.floor(ease(Math.min(1,t/0.6))*400)),Y,'🔥'); });
sh(at(1,'days'),t=>{ school(7); put(bff,SX+1.1,-2,'laugh',-0.6); put(me,SX-1.1,-1.6,'laugh',0.6); bff.armL.rotation.z=-1.2; me.armR.rotation.z=1.2; tag(bff,flame(400),Y,0,1); orb(SX,4.4,-1.8,12-t,-0.4+t*0.2,0.15,38); stickers.push({e:'🤝',x:0.18,y:0.36,s:120,t0:0.05}); });
// 2 crush: zero
sh(PH[2],t=>{ school(7); put(crush,SX-3,-4,'smile',0.3); idle(crush,t,1); tag(crush,'❄️ 0',B_,0,1); on(crush,8-t,0.4-t*0.2,0.1,36,0.7); stickers.push({e:'😍',x:0.18,y:0.34,s:110,t0:0.1}); });
sh(at(2,'zero'),t=>{ school(7); put(crush,SX-3,-4,'smile',0.3); tag(crush,'❄️ 0',B_,0,1.2); on(crush,5-t*0.4,0.1,0.05,30,0.9); cnt('0',B_,'❄️'); });
sh(at(2,'looks'),t=>{ school(6); put(crush,SX-3+t*2.4,-4,'smile',Math.PI/2); walk(crush,t,8,0.5); tag(crush,'❄️ 0',B_,0,0.9); put(me,SX+1.5,-3.2,'sad',-1.2); me.armR.rotation.z=1.5+Math.sin(t*12)*0.3; orb(SX,4.5,-3.6,13-t,0.2,0.1,38); pop('OUCH 💔',R,130,0.15,0.82,1); });
sh(at(2,'me'),t=>{ school(6); put(me,SX+1.5,-3.2,'sad',-0.3); on(me,4.6-t*0.4,-0.3,0.03,30,-0.1); tint='rgba(0,20,60,0.18)'; stickers.push({e:'💔',x:0.82,y:0.32,s:120,t0:0.02}); });
// 3 one number never breaks: grandpa 2000
sh(PH[3],t=>{ dayRoom(); sitUp(me,'smile'); holdPhone(me,phMe,t); on(me,8-t,0.5-t*0.2,0.15,36,0.3); pop('ONE NEVER BREAKS 🔥',Y,110,0.05,0.82,0); });
sh(at(3,'grandpa'),t=>{ gStand(t,'grin'); tag(gpa,flame(2000),Y,0,1.05); on(gpa,8.5-t*1.2,0.3-t*0.2,0.1,36,0.8); stickers.push({e:'👴',x:0.18,y:0.36,s:120,t0:0.05}); });
sh(at(3,'two'),t=>{ gStand(t,'grin'); const n=Math.min(2000,Math.floor(ease(Math.min(1,t/0.7))*2000)); tag(gpa,flame(n),Y,0,1.25); on(gpa,6-t*0.5,-0.3,0.08,32,1.0); cnt(n.toLocaleString('en-US'),Y,'🔥'); if(n===2000) glow={x:0.5,y:0.2,r:600,a:0.3,c:'255,200,60'}; });
// 4 calls every morning, I never pick up
sh(PH[4],t=>{ gStand(t,'smile'); ear(gpa,phG,t); on(gpa,6-t*0.5,0.45,0.05,32,-0.7); cnt('7:00',W_,'⏰'); stickers.push({e:'☎️',x:0.82,y:0.34,s:120,t0:0.05}); });
sh(at(4,'single'),t=>{ bedNight(5); hemi.intensity=1.0; lie(me,'sleep'); face(me,7-t*0.6,-0.3); card('📞 GRANDPA',['Incoming call...'],{t0:at(4,'single')-0.9-0.05,col:GR,y:0.24}); stickers.push({e:'📳',x:0.2,y:0.5,s:120,t0:0.02,shake:1}); });
sh(at(4,'never'),t=>{ dayRoom(); lie(me,'angry'); orb(BX,3.2,-4.5,8.5-t,0.9-t*0.2,0.4,38); card('📞 GRANDPA',['DECLINED ✖'],{t0:at(4,'never')-0.9,col:R,y:0.24}); });
sh(at(4,'up'),t=>{ gStand(t,'sad'); ear(gpa,phG,t); on(gpa,4.6-t*0.3,0.2,0.03,30,-0.8); tint='rgba(0,10,40,0.15)'; });
// 5 voicemail instead, every day
sh(PH[5],t=>{ gStand(t,'grin'); ear(gpa,phG,t); on(gpa,7-t*0.6,-0.5+t*0.2,0.06,34,0.3); stickers.push({e:'🗣️',x:0.82,y:0.34,s:120,t0:0.05}); });
sh(at(5,'voicemail'),t=>{ dayRoom(); sitUp(me,'sad'); holdPhone(me,phMe,t); orb(BX,4.6,-5.6,10,0.3,0.25,38); card('📼 VOICEMAIL',['1,999 unplayed'],{t0:at(5,'voicemail')-0.9-0.05,col:B_,y:0.22}); });
sh(at(5,'every'),t=>{ gStand(t,'smile'); ear(gpa,phG,t); orb(KX-3,5,1.6,16-t*1.5,0.7-t*0.3,0.2,40); cnt(['MON','TUE','WED','THU','FRI','SAT','SUN'][Math.min(6,Math.floor(t*8))],Y,'📅'); pop('EVERY DAY 📅',B_,120,0.05,0.82,0); });
// 6 finally played one
sh(PH[6],t=>{ dayRoom(); sitUp(me,'smile'); holdPhone(me,phMe,t); on(me,5.2-t*0.5,0.35-t*0.2,0.05,32,0.2); stickers.push({e:'🌅',x:0.18,y:0.34,s:120,t0:0.05}); });
sh(at(6,'played'),t=>{ dayRoom(); sitUp(me,'smile'); holdPhone(me,phMe,t); on(me,9,-0.3,0.15,36,0.6); card('▶ VOICEMAIL #2,000',['Grandpa · 7:00 AM'],{t0:at(6,'played')-0.9-0.1,col:GR,y:0.22}); });
// 7 C: grandpa's voicemail
sh(PH[7],t=>{ gStand(t,'smile'); ear(gpa,phG,t); on(gpa,5-t*0.4,0.25,0.04,30,-0.8); glow={x:0.5,y:0.35,r:700,a:0.18,c:'255,180,90'}; stickers.push({e:'📼',x:0.18,y:0.34,s:110,t0:0.05}); });
sh(at(7,'hear'),t=>{ dayRoom(); sitUp(me,'sad'); holdPhone(me,phMe,t); orb(BX,4.6,-5.6,9-t*0.8,0.6-t*0.2,0.2,38); stickers.push({e:'🎧',x:0.18,y:0.34,s:110,t0:0.05}); });
sh(at(7,'phone'),t=>{ gStand(t,'smile'); ear(gpa,phG,t); orb(KX-3,5,1.6,20-t*1.2,-0.7+t*0.2,0.18,42); glow={x:0.5,y:0.35,r:800,a:0.18,c:'255,180,90'}; });
sh(at(7,'love'),t=>{ dayRoom(); sitUp(me,'cry'); holdPhone(me,phMe,t); me.headG.rotation.x=0.1; on(me,4.4-t*0.3,0.2,0.03,30,-0.1); stickers.push({e:'🥺',x:0.82,y:0.32,s:120,t0:0.05}); });
sh(at(7,'buddy'),t=>{ gStand(t,'grin'); ear(gpa,phG,t); on(gpa,4.4-t*0.3,-0.3,0.03,30,-0.8); glow={x:0.5,y:0.35,r:700,a:0.25,c:'255,140,120'}; stickers.push({e:'❤️',x:0.8,y:0.3,s:120,t0:0.05}); });
// 8 today I called him first
sh(PH[8],t=>{ dayRoom(); sitUp(me,'determined'); holdPhone(me,phMe,t); orb(BX,4.6,-5.6,9-t,-0.5,0.2,38); card('📞 CALLING GRANDPA...',['🔥 DAY 2,001'],{t0:PH[8]-0.9,col:GR,y:0.22}); });
sh(at(8,'called'),t=>{ gStand(t,'laugh'); ear(gpa,phG,t); gpa.armL.rotation.z=-2.4; gpa.root.position.y=Math.abs(Math.sin(t*9))*0.3; tag(gpa,flame(2001),Y,0,1.05); on(gpa,8-t*0.8,0.2,0.1,36,0.8); stickers.push({e:'🥹',x:0.82,y:0.34,s:120,t0:0.03},{e:'❤️',x:0.18,y:0.4,s:110,t0:0.1}); });
sh(at(8,'first'),t=>{ dayRoom(); sitUp(me,'laugh'); ear(me,phMe,t); on(me,6-t*0.5,0.3,0.08,34,0.3); pop('I CALLED FIRST ❤️',PK,110,0.03,0.82,0); });
// 9 question + loop back to hook
sh(PH[9],t=>{ school(7); put(me,SX,0,'grin',0); idle(me,t,9); tag(me,flame(2001),Y,0,1.1); on(me,7-t*0.6,-0.2+t*0.2,0.1,36,0.8); pop('WHO\'S YOUR LONGEST STREAK? 👇',Y,96,0.05,0.82,0); });
sh(at(9,'because'),t=>{ school(7); streakCrowd(t); put(me,SX,0,'grin',0); orb(SX,6,-6,30-t*3,-0.3+t*0.2,0.25,44); });
sh(at(9,'streak',1),t=>hook(t,1));
sh(at(9,'floats'),t=>{ school(7); put(bff,SX+2,-2,'grin',-0.3); tag(bff,flame(400),Y,0,1); on(bff,8-t*0.8,0.3-t*0.2,0.1,36,0.8); pop('WHO\'S YOUR LONGEST STREAK? 👇',Y,96,0,0.82,0); });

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
