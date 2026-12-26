// ================= BEDTIME =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null;
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const nightSky = gradTex([[0,'#070b22'],[0.6,'#16204a'],[1,'#2a3566']]);
function night(cx,cz,k=9){ setSun(cx,cz,false); scene.background=nightSky; scene.fog.color.set(0x0c1230); scene.fog.near=40; scene.fog.far=160;
  sun.color.set(0x9fb8ff); sun.intensity=0.9; sun.position.set(cx+20,40,cz+40); hemi.color.set(0x8aa0ff); hemi.groundColor.set(0x2a2240); hemi.intensity=0.75; keyI=k; }

// ---- big bedroom at BX=700 (beds along the back wall) ----
const BX=700, BEDS={dad:-14, sis:-4.5, me:4.5, bro:13.5};
const lamps=[];
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#5a6aa8',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(8,5);
  box(44,0.2,30,wood,BX,0,4); box(44,18,0.4,wall,BX,9,-9.2); box(0.4,18,30,wall,BX-21,9,4); box(0.4,18,30,wall,BX+21,9,4);
  box(16,0.1,9,std(0x6a4ab0,0.95),BX,0.12,3); // rug
  // window with moon
  box(6,5,0.3,std(0xf2f2ee,0.6),BX,12,-9); box(5.2,4.2,0.35,M(0x1a2a5a),BX,12,-8.95);
  const moon=new THREE.Mesh(new THREE.CircleGeometry(0.9,24),M(0xfff6cc)); moon.position.set(BX+1.2,12.8,-8.7); scene.add(moon);
  for(const [x,y] of [[-1.5,13.2],[-0.6,11],[1.8,11.2],[-1.9,11.6]]){ const s=new THREE.Mesh(new THREE.CircleGeometry(0.08,6),M(0xffffff)); s.position.set(BX+x,y,-8.7); scene.add(s); }
  // star stickers on wall
  for(let i=0;i<14;i++){ const s=new THREE.Mesh(new THREE.CircleGeometry(0.18,5),M(0xfff07a)); s.position.set(BX-19+i*2.8,15+Math.sin(i*2.3)*1.2,-8.95); scene.add(s); }
  for(const [name,x] of Object.entries(BEDS)){ const w = name==='dad'?7:4.6, c = {dad:0x3a6ad0,sis:0xff7ab8,me:0xff8a2a,bro:0x2fbf71}[name];
    for(const lx of [-w/2+0.3,w/2-0.3]) for(const lz of [-8.6,-0.6]) box(0.4,1.6,0.4,std(0x6a4426,0.8),BX+x+lx,0.8,lz);
    box(w,0.5,8.4,std(0x7a5030,0.8),BX+x,1.6,-4.6); box(w,2.6,0.4,std(0x7a5030,0.8),BX+x,2.6,-8.9);
    box(w-0.2,0.6,8,std(0xf4f4f8,0.9),BX+x,2.1,-4.6);
    box(w-0.6,0.5,1.6,std(0xffffff,0.9),BX+x,2.6,-7.7); box(w+0.1,0.25,0.1,std(c,0.9),BX+x,1.55,-0.38); }
  // nightstand lamps (warm)
  for(const x of [-9.2,0,9]){ box(1.8,2.4,1.8,std(0x8a5a34,0.8),BX+x,1.2,-7.8); const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.8,1,12),M(0xffe0a0)); sh.position.set(BX+x,3.4,-7.8); scene.add(sh);
    const l=new THREE.PointLight(0xffc880,0,14,1.4); l.position.set(BX+x,3.6,-6.5); scene.add(l); lamps.push(l); }
  for(const x of [-10,10]) box(5.2,4.4,0.2,M(0xffd27a),x,8,-25.05);
}
// blankets (so they can be shown over sleepers)
const blanket={}; for(const [name,x] of Object.entries(BEDS)){ const w = name==='dad'?6.8:4.4, c = {dad:0x3a6ad0,sis:0xff7ab8,me:0xff8a2a,bro:0x2fbf71}[name];
  blanket[name]=box(w,0.5,4.4,std(c,0.9),BX+x,3.6,-4.0); }
const crib=new THREE.Group(); scene.add(crib); { const wm=std(0xf6f0e0,0.7); box(4,0.4,6,wm,0,1.6,0,crib); for(let i=0;i<9;i++){ box(0.15,2,0.15,wm,-2+i*0.5,2.8,3,crib); box(0.15,2,0.15,wm,-2+i*0.5,2.8,-3,crib);} for(const z of [-3,3]) box(4.2,0.2,0.25,wm,0,3.8,z,crib); for(const [x,z] of [[-2,-3],[2,-3],[-2,3],[2,3]]) box(0.3,3.8,0.3,wm,x,1.9,z,crib);
  box(1.4,1.4,2.2,std(0xbfe6ff,0.9),0,2.5,0,crib); box(1,1,1,std(0xf2c9a0,0.8),0,2.9,1.4,crib); }
crib.position.set(900,0,0);

// ---- monsters: blocky shadow blobs with glowing eyes ----
function monster(s=1){ const g=new THREE.Group(); scene.add(g); g.scale.setScalar(s);
  const body=std(0x1a1030,0.6); box(3,2.2,2.4,body,0,1.1,0,g); box(2.2,0.7,2,body,0,2.5,0,g);
  for(const x of [-0.9,0.9]){ box(0.3,0.8,0.3,std(0x2a1a48,0.6),x,3.1,0,g); }
  const eyes=[]; for(const x of [-0.65,0.65]){ const e=box(0.55,0.4,0.1,M(0xffe63b),x,1.7,1.21,g); eyes.push(e); box(0.18,0.2,0.05,M(0x111111),x,1.65,1.27,g); }
  const mouth=box(1.4,0.18,0.08,M(0xffffff),0,0.9,1.22,g); for(const x of [-0.5,0,0.5]) box(0.2,0.25,0.05,M(0xffffff),x,0.75,1.26,g);
  const armL=new THREE.Group(); armL.position.set(-1.6,1.6,0); g.add(armL); box(0.6,1.8,0.6,body,0,-0.6,0,armL);
  const armR=new THREE.Group(); armR.position.set(1.6,1.6,0); g.add(armR); box(0.6,1.8,0.6,body,0,-0.6,0,armR);
  g.position.set(900,0,0); return {root:g,eyes,armL,armR}; }
const mons=[monster(0.8),monster(0.8),monster(0.8),monster(0.8),monster(1.6)];
// glow eyes only (peeking from under beds)
function peek(i,bed,t,dz=0){ const m=mons[i]; m.root.position.set(BX+BEDS[bed]+Math.sin(t*2+i)*0.3,-0.25,-3.2+dz+Math.sin(t*3+i)*0.15); m.root.rotation.set(0,0,0); m.eyes.forEach(e=>e.scale.y=(Math.sin(t*5+i*2)>0.93)?0.15:1); }

// ---- cast ----
const me=kid({shirt:0xff8a2a, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:0.98});
const bro=kid({shirt:0x2fbf71, pants:0x2a2a3a, skin:'#e0a878', hair:0x2a1a10, scale:1.12});
const dad=kid({shirt:0x3a6ad0, pants:0x2d2d3a, skin:'#e0a878', hair:0x3a2414, scale:1.25});
box(0.8,0.18,0.06,std(0x3a2414,0.9),0,0.38,0.64,dad.headG); // mustache
const mom=kid({shirt:0xe94b8a, pants:0x4a3a6a, skin:'#e0a878', hair:0x5a3418, hairStyle:'long', scale:1.2});
// band-aids + pillow shield for bro
const aids=new THREE.Group(); bro.root.add(aids); for(const [x,y,z,r] of [[-0.3,4.95,0.64,0.5],[0.35,4.35,0.64,-0.4],[1.5,2.6,0.52,0.3],[-1.5,2.4,0.52,-0.3],[0.4,2.9,0.52,0.6]]){ const b=box(0.55,0.2,0.03,std(0xe8b888,0.8),x,y,z,aids); b.rotation.z=r; }
const pillow=new THREE.Group(); bro.armL.add(pillow); box(1.9,0.5,2.6,std(0xffffff,0.9),0,-1.4,0.6,pillow); pillow.rotation.set(0,0,0); pillow.visible=false;
const pillowMe=new THREE.Group(); me.armL.add(pillowMe); box(1.9,0.5,2.6,std(0xfff6dd,0.9),0,-1.4,0.6,pillowMe); pillowMe.visible=false;
const ALL=[max,sis,bully,me,bro,dad,mom,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null;
  mons.forEach(m=>{ m.root.position.set(900,0,0); m.armL.rotation.set(0,0,0); m.armR.rotation.set(0,0,0); m.eyes.forEach(e=>e.scale.y=1); }); crib.position.set(900,0,0); aids.visible=false; pillow.visible=false; pillowMe.visible=false;
  lamps.forEach(l=>l.intensity=0); bro.root.scale.setScalar(1.12); for(const b of Object.values(blanket)) b.visible=true; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
// lying in bed: head toward the wall, face up
function lie(k,bed,mood='sleep',dx=0){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.rotation.set(-Math.PI/2,0,0); k.root.position.set(BX+BEDS[bed]+dx,2.4+0.5*s,-7.4+4.9*s); k.armL.rotation.z=-0.1; k.armR.rotation.z=0.1; return k; }
function sitUp(k,bed,mood){ k.reset(); k.mood(mood); const s=k.root.scale.y; k.root.position.set(BX+BEDS[bed],2.4-2*s,-5.6); k.legL.rotation.x=-Math.PI/2; k.legR.rotation.x=-Math.PI/2; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
// look down at a sleeper's face from above-front
function face(k,H,az=0,t=0){ const s=k.root.scale.y,p=k.root.position; const hz=p.z-4.62*s; orb(p.x,p.y+0.6,hz,H,az,1.05,34); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.2,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const room=(k=9,lampsOn=0)=>{ night(BX,-3,k); lamps.forEach(l=>l.intensity=lampsOn); };
const clock=(n,c=B_,e='🕘')=>{ counter={n,c,e}; };
const family=(t,eyesOpen=false)=>{ lie(dad,'dad','sleep',-1.8); lie(mom,'dad','sleep',1.8); lie(sis,'sis',eyesOpen?'determined':'sleep'); lie(me,'me','sleep'); };

// 0 HOOK: dark bedroom, eyes glowing under every bed, brother last one awake
const hook=(t,q)=>{ room(8,2); lie(me,'me','sleep'); put(bro,BX+BEDS.bro-3,1,'determined',0.5); bro.armL.rotation.set(-1.3,0,-0.3); pillow.visible=true; peek(0,'me',t,1);
  const m=mons[4]; m.root.position.set(BX+BEDS.bro+2,0,-0.5); m.root.rotation.y=-0.6; m.armL.rotation.x=-2+Math.sin(t*8)*0.3; m.armR.rotation.x=-2-Math.sin(t*8)*0.3;
  orb(BX+BEDS.bro-0.5,4.2,0,21-ease(t/1.3)*3,0.15-t*0.1,0.12,40); flash=t<0.06&&!q?0.5:0; tint='rgba(10,0,40,0.15)';
  pop(q?"WHO'S LAST? 👇":'LAST AWAKE = FIGHT 👹',q?Y:W_,130,0,0.2,!q); stickers=[{e:'🌙',x:0.85,y:0.08,s:120,t0:0.1},{e:'👀',x:0.15,y:0.08,s:110,t0:0.2}]; };
sh(0,t=>hook(t));
sh(at(0,'falls'),t=>{ room(9,3); lie(me,'me','scared'); face(me,5-t*1,0.3-t*0.3); clock('11:59',B_,'🕛'); stickers=[{e:'😳',x:0.82,y:0.3,s:120,t0:0.05}]; });
sh(at(0,'monsters'),t=>{ room(6,1.5); peek(0,'me',t,1.2); orb(BX+BEDS.me,1.3,0.5,4.5-t*0.8,0.2-t*0.2,0.02,40); flash=t<0.05?0.35:0; tint='rgba(10,0,40,0.2)'; pop('UNDER THE BED 👹',R,120,0.05,0.2,1); });
// 1 every night a race
sh(PH[1],t=>{ room(9,3); [[dad,-5],[mom,-1.6],[sis,1.2],[me,4]].forEach(([k,x],i)=>{ put(k,BX+x,1+(i%2)*1.5,'determined',-x*0.03); idle(k,t,i); k.root.position.y=Math.abs(Math.sin(t*9+i))*0.3; }); orb(BX-0.5,4,1.5,22-t*2,0.1-t*0.15,0.08,44); clock('8:59 PM',B_,'🕘'); stickers=[{e:'🏠',x:0.18,y:0.16,s:130,t0:0.05},{e:'🌙',x:0.82,y:0.14,s:120,t0:0.1}]; pop('EVERY NIGHT',W_,120,0.05,0.2,0); });
sh(at(1,'house'),t=>{ room(9,3); [[dad,-5],[mom,-1.6],[sis,1.2],[me,4]].forEach(([k,x],i)=>{ put(k,BX+x,-5+t*6,'determined',0); walk(k,t+i*0.3,14,0.8); }); orb(BX-0.5,4,-5+t*6,22,0.2,0.1,44); stickers=[{e:'🏁',x:0.82,y:0.14,s:150,t0:0.02},{e:'💨',x:0.18,y:0.4,s:130,t0:0.1}]; pop('RACE TO SLEEP 🏁',Y,120,0.05,0.2,1); });
// 2 dad snoring by nine, mom out by ten
sh(PH[2],t=>{ room(9,3); lie(dad,'dad','sleep',-1.8); dad.headG.rotation.y=Math.sin(t*4)*0.1; face(dad,6-t*1.2,-0.3+t*0.3); clock('9:00',B_,'🕘'); stickers=[{e:'💤',x:0.75,y:0.3,s:150+Math.sin(t*8)*20,t0:0.05},{e:'😴',x:0.2,y:0.32,s:120,t0:0.15}]; });
sh(at(2,'nine'),t=>{ room(9,3); family(t); orb(BX+BEDS.dad,3.4,-6.8,8.5-t*1.2,0.3-t*0.3,1.0,36); clock('9:00',B_,'🕘'); pop('SNORE 💤',W_,130,0.03,0.2,1); });
sh(at(2,"mom's"),t=>{ room(9,3); lie(mom,'dad','sleep',1.8); lie(dad,'dad','sleep',-1.8); face(mom,5.5-t*1,0.3-t*0.3); clock('10:00',B_,'🕙'); stickers=[{e:'💤',x:0.8,y:0.3,s:140,t0:0.05}]; flash=t<0.05?0.25:0; });
// 3 sister fakes it with eyes open
sh(PH[3],t=>{ room(9,3); lie(sis,'sis','sleep'); face(sis,4.2-t*0.8,-0.2+t*0.2); stickers=[{e:'😇',x:0.8,y:0.3,s:130,t0:0.05}]; pop('LITTLE SISTER',PK,120,0.05,0.2,0); });
sh(at(3,'fakes'),t=>{ room(9,3); lie(sis,'sis','determined'); face(sis,3.6-t*0.8,0.25); stickers=[{e:'👀',x:0.8,y:0.3,s:150,t0:0.02}]; pop('FAKING IT 🤥',Y,120,0.05,0.2,1); });
sh(at(3,'eyes'),t=>{ room(9,3); lie(sis,'sis','determined'); sis.headG.rotation.y=Math.sin(t*10)*0.25; face(sis,2.4-t*0.4,0); flash=t<0.05?0.3:0; stickers=[{e:'👁️',x:0.2,y:0.3,s:120,t0:0.02},{e:'👁️',x:0.8,y:0.3,s:120,t0:0.08}]; });
// 4 me out by eight
sh(PH[4],t=>{ room(9,3); put(me,BX+BEDS.me+3-t*3,-1,'grin',-0.3); walk(me,t,10,0.6); on(me,8,0.4-t*0.3,0.06,36,-0.5); stickers=[{e:'🙋',x:0.82,y:0.16,s:130,t0:0.05}]; });
sh(at(4,'out'),t=>{ room(9,3); lie(me,'me','sleep'); face(me,5-t*1.2,-0.3+t*0.4); clock('8:00',B_,'🕗'); flash=t<0.05?0.3:0; stickers=[{e:'💤',x:0.78,y:0.3,s:150,t0:0.05}]; pop('OUT COLD 😴',W_,120,0.05,0.2,0); });
// 5 three in the morning, big brother
sh(PH[5],t=>{ room(5,0); lie(me,'me','sleep'); face(me,4.5-t*0.6,0.1); clock('3:00 AM',R,'🕒'); tint='rgba(10,0,40,0.25)'; });
sh(at(5,'morning'),t=>{ room(7,0.8); sitUp(me,'me','scared'); on(me,6-t*1,-0.4+t*0.2,0.06,34,-1.2); clock('3:00 AM',R,'🕒'); stickers=[{e:'😳',x:0.8,y:0.3,s:130,t0:0.05}]; tint='rgba(10,0,40,0.2)'; });
sh(at(5,'big'),t=>{ room(10,3); put(bro,BX+BEDS.bro-5,2,'determined',Math.PI/2); pillow.visible=true; bro.armL.rotation.set(-1.3,0,-0.3); const m=mons[4]; m.root.position.set(BX+BEDS.bro+1,0,2); m.root.rotation.y=-Math.PI/2; m.armL.rotation.x=-2+Math.sin(t*8)*0.3; m.armR.rotation.x=-2-Math.sin(t*8)*0.3;
  orb(BX+BEDS.bro-2,4,2,15-t*2,-0.75+t*0.15,0.1,40); keyI=11; flash=t<0.05?0.4:0; tint='rgba(10,0,40,0.18)'; pop('MY BIG BROTHER',GR,120,0.05,0.2,0); });
// 6 pillow shield, band-aids
sh(PH[6],t=>{ room(8,2); put(bro,BX+BEDS.bro-1,-1,'determined',-0.4); pillow.visible=true; aids.visible=true; bro.armL.rotation.set(-1.4,0,-0.2+Math.sin(t*14)*0.05); on(bro,5.5-t*1,-0.6+t*0.3,0.05,34,-1.3); stickers=[{e:'🛡️',x:0.8,y:0.16,s:140,t0:0.02}]; pop('PILLOW SHIELD',W_,120,0.05,0.2,0); });
sh(at(6,'bandaids'),t=>{ room(8,2); put(bro,BX+BEDS.bro-1,-1,'sad',-0.15); aids.visible=true; on(bro,3.2-t*0.5,0.25-t*0.25,0.04,32,0.6); stickers=[{e:'🩹',x:0.2,y:0.18,s:140,t0:0.02},{e:'🩹',x:0.82,y:0.3,s:110,t0:0.15}]; });
// 7 "Go back to sleep, buddy."
sh(PH[7],t=>{ room(8,2.5); put(bro,BX+BEDS.me+1,-0.5,'smile',-0.6); aids.visible=true; pillow.visible=true; bro.armL.rotation.set(-0.6,0,-0.2); sitUp(me,'me','sad'); orb(BX+BEDS.me+0.5,4.8,-2.5,9-t*0.6,0.7-t*0.15,0.08,38); glow={x:0.5,y:0.35,r:520,a:0.22,c:'255,200,120'}; });
sh(at(7,'sleep'),t=>{ room(8,2.5); put(bro,BX+BEDS.me+1,-0.5,'smile',-0.6); aids.visible=true; bro.headG.rotation.z=0.12; on(bro,4-t*0.5,-0.7,0.02,32,0.6); glow={x:0.5,y:0.3,r:520,a:0.25,c:'255,200,120'}; stickers=[{e:'💚',x:0.8,y:0.2,s:120,t0:0.1}]; });
// 8 every single night since I was born
sh(PH[8],t=>{ room(7,1.5); put(bro,BX+BEDS.bro,-1,'determined',0); aids.visible=true; pillow.visible=true; bro.armL.rotation.set(-1.3,0,-0.3); mons[4].root.position.set(BX+BEDS.bro+0.5,0,-8); on(bro,9-t*1.2,0.4,0.15,38,-0.5); tint='rgba(10,0,40,0.2)'; });
sh(at(8,'every'),t=>{ room(7,1.5); put(bro,BX+BEDS.bro,-1,'determined',0.2); aids.visible=true; pillow.visible=true; bro.armL.rotation.set(-1.3+Math.sin(t*12)*0.2,0,-0.3); on(bro,7,-0.5+t*0.5,0.1,36,-0.5); clock((Math.round(lerp(1,5475,ease(t/0.8)))).toLocaleString('en-US')+' NIGHTS',GR,'🌙'); });
sh(at(8,'since'),t=>{ room(6,2); crib.position.set(BX+BEDS.me,0,-4); for(const b of Object.values(blanket)) b.visible=false; put(bro,BX+BEDS.me+3.2,-1,'determined',-0.5); bro.root.scale.setScalar(0.62); pillow.visible=true; bro.armL.rotation.set(-1.3,0,-0.3);
  orb(BX+BEDS.me+1.5,2.6,-3,9-t*1.5,0.3-t*0.2,0.1,38); tint='rgba(120,80,20,0.28)'; stickers=[{e:'👶',x:0.8,y:0.16,s:130,t0:0.05}]; pop('SINCE DAY ONE',Y,120,0.05,0.2,0); });
// 9 tonight I stay awake for him
sh(PH[9],t=>{ room(8,2.5); lie(bro,'bro','sleep'); face(bro,5-t*0.8,-0.2+t*0.2); stickers=[{e:'💤',x:0.78,y:0.3,s:140,t0:0.05}]; pop('TONIGHT',W_,130,0.05,0.2,0); });
sh(at(9,'awake'),t=>{ room(8,2); lie(bro,'bro','sleep'); put(me,BX+BEDS.bro-3.5,1,'determined',Math.PI*0.85); pillowMe.visible=true; me.armL.rotation.set(-1.3,0,-0.3); peek(3,'bro',t,0.8);
  orb(BX+BEDS.bro-2.5,3.6,-1,11-t*1.2,-0.6+t*0.2,0.12,40); flash=t<0.05?0.35:0; stickers=[{e:'🛡️',x:0.2,y:0.16,s:130,t0:0.02},{e:'💪',x:0.82,y:0.16,s:130,t0:0.12}]; pop('MY TURN 💪',GR,130,0.05,0.2,1); });
// 10 question + loop
sh(PH[10],t=>{ room(8,2.5); put(me,BX+BEDS.me,1,'determined',0); pillowMe.visible=true; me.armL.rotation.set(-1.3,0,-0.3); on(me,7-t*1.2,0.1,0.06,34,-0.3); pop("WHO'S LAST IN YOUR HOUSE? 👇",Y,110,0.05,0.2,0); });
sh(at(10,'because'),t=>{ room(7,2); family(t); lie(bro,'bro','sleep'); put(me,BX+BEDS.bro-3.5,1,'determined',Math.PI*0.85); pillowMe.visible=true; me.armL.rotation.set(-1.3,0,-0.3); ['dad','sis','me','bro'].forEach((b,i)=>peek(i,b,t+i)); orb(BX,6,-4,22-t*2.5,-0.3+t*0.2,0.25,44); });
sh(at(10,'whoever'),t=>hook(t,1));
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
