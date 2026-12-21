// ================= THOUGHTS =================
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
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#e8e0f3',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,CRX,0,2); box(34,16,0.4,wall,CRX,8,-9); box(0.4,16,30,wall,CRX-13,8,2); box(0.4,16,30,wall,CRX+13,8,2);
  const c=document.createElement('canvas'); c.width=1024; c.height=400; const g=c.getContext('2d'); g.fillStyle='#1f4a34'; g.fillRect(0,0,1024,400);
  g.fillStyle='rgba(255,255,255,0.9)'; g.font='bold 78px "DejaVu Sans",sans-serif'; g.fillText('ENGLISH',60,110); g.font='60px "DejaVu Sans",sans-serif'; g.fillText('Romeo + Juliet',80,220); g.fillText('act 2 test monday',80,320);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; box(16.4,6.8,0.3,std(0x8a5a3a,0.8),CRX,7.5,-8.7); const bd=new THREE.Mesh(new THREE.PlaneGeometry(15.6,6.1),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); bd.position.set(CRX,7.5,-8.5); scene.add(bd);
  for(const [x,z] of [[-6,1],[0,1],[6,1],[-6,7],[0,7],[6,7]]){ box(3.4,0.25,2.4,std(0xd9b27a,0.7),CRX+x,2.4,z); box(0.25,2.3,0.25,std(0x555555,0.5),CRX+x,1.2,z); }
}
// ---- living room (x=600) ----
const LX=600;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#cfe0d4',0.05,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(7,5);
  box(34,0.2,30,wood,LX,0,2); box(34,16,0.4,wall,LX,8,-9); box(0.4,16,30,wall,LX-13,8,2); box(0.4,16,30,wall,LX+13,8,2);
  box(14,0.1,8,std(0xc0504a,0.95),LX,0.12,1);
  const sf=std(0x3a5aa8,0.9); box(10,1.7,3,sf,LX,0.85,-6); box(10,3,0.9,sf,LX,2.7,-7.4); box(0.9,2.6,3,sf,LX-5,1.3,-6); box(0.9,2.6,3,sf,LX+5,1.3,-6);
  box(6,4.4,0.3,std(0xffffff,0.6),LX+8.5,9,-8.7); box(5.4,3.8,0.35,M(0xffc88a),LX+8.5,9,-8.65);
  for(const [x,c] of [[-3,0xffd23b],[1,0x8ad0ff]]){ box(2.6,2,0.25,std(0x5a3a22,0.7),LX+x,9.5,-8.7); box(2.2,1.6,0.3,M(c),LX+x,9.5,-8.65); }
  const lp=new THREE.PointLight(0xffd8a0,2.5,30,1.5); lp.position.set(LX-8,6,-6); scene.add(lp);
}

// ---- sprites: thought bubbles + head tags ----
const texC={};
function bubT(txt,col){ const key='b'+txt+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=640; c.height=420; const g=c.getContext('2d');
  const blobs=[[320,170,150,110],[190,180,100,85],[450,180,100,85],[250,110,90,70],[400,105,95,70],[320,235,140,60]];
  g.lineWidth=16; g.strokeStyle='#1a1a2a'; for(const [x,y,a,b] of blobs){ g.beginPath(); g.ellipse(x,y,a,b,0,0,7); g.stroke(); }
  for(const [x,y,r] of [[170,330,30],[120,380,18]]){ g.beginPath(); g.arc(x,y,r,0,7); g.stroke(); }
  g.fillStyle='#ffffff'; for(const [x,y,a,b] of blobs){ g.beginPath(); g.ellipse(x,y,a,b,0,0,7); g.fill(); }
  for(const [x,y,r] of [[170,330,30],[120,380,18]]){ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  let fs=96; const F=()=>`900 ${fs}px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.font=F(); while(g.measureText(txt).width>470&&fs>40){ fs-=4; g.font=F(); }
  g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(txt,320,180);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
function tagT(n,col){ const key='t'+n+col; if(texC[key]) return texC[key]; const c=document.createElement('canvas'); c.width=384; c.height=192; const g=c.getContext('2d'); g.beginPath(); g.roundRect(14,14,356,164,50); g.fillStyle='rgba(8,10,24,0.88)'; g.fill(); g.lineWidth=14; g.strokeStyle=col; g.stroke(); g.font=`900 120px "Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(String(n),192,104); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return texC[key]=t; }
const spr=[]; for(let i=0;i<16;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,toneMapped:false,fog:false})); m.visible=false; scene.add(m); spr.push(m); } let sprN=0;
function sprAt(tex,x,y,z,w,h){ const m=spr[sprN++]; if(!m) return; m.visible=true; m.material.map=tex; m.material.needsUpdate=true; m.position.set(x,y,z); m.scale.set(w,h,1); }
// bubble over a kid; u = pop-in age (seconds since appear)
function bubble(k,txt,u=1,col='#e8336a',sz=1,dx=1.2){ if(u<0) return; const s=k.root.scale.y,p=k.root.position; const b=u<0.12?u/0.12*1.15:u<0.22?1.15-(u-0.12)*1.5:1; const w=4.4*s*sz*b; sprAt(bubT(txt,col),p.x+dx*s,p.y+s*7.6+Math.sin(NOW*4)*0.08,p.z,w,w*420/640); }
function tag(k,n,col='#3bff8a',dy=0){ const s=k.root.scale.y,p=k.root.position; sprAt(tagT(n,col),p.x,p.y+s*6.25+dy+Math.sin(NOW*5)*0.06,p.z,2.4*s,1.2*s); }

// ---- cast ----
const me=kid({shirt:0x2f7bff, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.05});
for(const [x,y,z] of [[-0.4,1.6,0.3],[0.1,1.68,0.35],[0.45,1.6,0.05],[-0.1,1.62,-0.3]]) box(0.42,0.36,0.42,std(0x2a1a10,0.95),x,y,z,me.headG);
const mia=kid({shirt:0xff6fae, pants:0x3a3a5a, skin:'#c98d62', hair:0x1a1010, hairStyle:'long', scale:1.0});
const pack=new THREE.Group(); mia.root.add(pack); box(1.1,1.1,0.55,std(0xffd23b,0.6),0,3.2,-0.8,pack); box(0.7,0.4,0.1,std(0xff9a3b,0.6),0,2.9,-1.1,pack);
const bud=kid({shirt:0x2fbf71, pants:0x2d2d3a, skin:'#8a5a3c', hair:0x111111, hairStyle:'cap', scale:1.05});
const teach=kid({shirt:0x7a5aa8, pants:0x2a2a30, skin:'#f2c9a0', hair:0x8a8a8a, scale:1.25});
const specs=new THREE.Group(); teach.headG.add(specs); for(const x of [-0.3,0.3]) box(0.42,0.32,0.05,std(0x111111,0.4),x,0.72,0.64,specs); box(0.2,0.06,0.05,std(0x111111,0.4),0,0.76,0.64,specs);
const ALL=[max,sis,bully,me,mia,bud,teach,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; }); dogs.forEach(d=>{ d.root.position.set(900,0,0); d.root.rotation.set(0,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; spr.forEach(m=>m.visible=false); sprN=0; cubes.forEach(c=>c.m.visible=false); }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function cheer(k,t,a=1){ k.armL.rotation.set(0,0,-2.6-Math.sin(t*14)*0.3*a); k.armR.rotation.set(0,0,2.6+Math.sin(t*14)*0.3*a); k.root.position.y=Math.abs(Math.sin(t*10))*0.5; }
function sit(k){ k.legL.rotation.x=k.legR.rotation.x=-1.5; k.root.position.y=2.3-2*k.root.scale.y; }
function dreamy(k,t){ k.headG.rotation.z=0.18+Math.sin(t*3)*0.05; k.armR.rotation.set(-2.2,0,0.5); }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.1,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const yard=(k=7)=>{ dayMode(SX,-5); keyI=k; };
const cls=(k=8)=>{ dayMode(CRX,0); keyI=k; };
const liv=(k=9)=>{ dayMode(LX,-2); keyI=k; };
// class seats (sit facing +z, behind desks)
const seat=(k,x,row,mood,ry=0)=>{ put(k,CRX+x,row?4.8:-1.2,mood,ry); sit(k); return k; };
const classFill=(mood='grin',look=0.5)=>{ seat(kids[0],-6,0,mood); seat(kids[1],0,0,mood); seat(kids[2],-6,1,mood); seat(bud,6,1,mood); seat(mia,6,0,'smile'); [kids[0],kids[1],kids[2],bud].forEach(k=>{ const dx=(me.root.position.x-k.root.position.x); k.headG.rotation.y=Math.max(-1,Math.min(1,dx*0.25))*look; }); };
const crowd=(t,mood='laugh',ch=0)=>{ [[kids[0],-6,-8],[kids[1],-2.4,-10],[kids[2],2.4,-10],[kids[3],6,-8],[max,-9,-4],[bud,9,-4]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,mood,-x*0.06); if(ch) cheer(k,t+i*0.3,0.6); }); };

// 0 HOOK: me + bubble, everyone turned to listen
const hook=(t,last)=>{ yard(8); put(me,SX,-5,'smile'); dreamy(me,t); bubble(me,'MIA 😍',t-0.05);
  [[kids[0],-4.5,-8,0.6],[kids[1],4.5,-8,-0.6],[kids[3],-3,-1.5,2.5],[bud,3.2,-1.5,-2.5]].forEach(([k,x,z,ry],i)=>{ put(k,SX+x,z,last?'laugh':'grin',ry); });
  orb(SX,5.8,-5,14-ease(t/1.2)*3,0.3-t*0.15,0.12,40); };
sh(0,t=>{ hook(t); flash=t<0.05?0.6:0; pop('EVERYONE HEARS 🧠',Y,130,0,0.1,1); stickers=[{e:'👂',x:0.15,y:0.3,s:140,t0:0.1},{e:'👂',x:0.85,y:0.3,s:140,t0:0.2}]; });
sh(at(0,'hear'),t=>{ yard(8); put(me,SX,-5,'grin'); dreamy(me,t); bubble(me,'💭 ...',t,'#333',0.9,0.3); on(me,8.5-t*1.2,-0.3+t*0.3,0.05,34,1.8); counter={n:Math.floor(lerp(120,412,Math.min(1,t*1.5)))+'',c:'#40e0ff',e:'👂'}; });
sh(at(0,'except'),t=>{ yard(8); put(mia,SX,-8+t*2.5,'smile'); walk(mia,t,5,0.3); tag(mia,'🔇','#3bff8a'); orb(SX,5.6,-8+t*2.5,8.5-t*1.2,-0.3+t*0.3,0.05,36); glow={x:0.5,y:0.35,r:500,a:0.25,c:'255,120,190'}; pop('EXCEPT YOUR CRUSH',PK,120,0.05,0.77,0); stickers=[{e:'💘',x:0.82,y:0.14,s:150,t0:0.1}]; });
// 3 class: I think about Mia
sh(PH[1],t=>{ cls(8); seat(me,0,1,'smile'); dreamy(me,t); bubble(me,'MIA ❤️',t-0.1); classFill('smile',0); orb(CRX,5,1.5,17-t*3,0.25-t*0.2,0.22,44); stickers=[{e:'📚',x:0.82,y:0.12,s:140,t0:0.05}]; });
sh(at(1,'mia'),t=>{ cls(9); seat(mia,6,0,'smile'); mia.headG.rotation.y=Math.sin(t*2)*0.1; on(mia,6.2-t,0.25-t*0.2,0.05); glow={x:0.5,y:0.35,r:520,a:0.3,c:'255,120,190'}; stickers=[{e:'✨',x:0.2,y:0.2,s:130,t0:0.05},{e:'😍',x:0.82,y:0.16,s:150,t0:0.15}]; });
// 5 her laugh / hair / backpack
sh(PH[2],t=>{ cls(9); seat(mia,6,0,'laugh'); mia.root.position.y+=Math.abs(Math.sin(t*14))*0.15; on(mia,6.6-t,-0.3+t*0.3,0.04); stickers=[{e:'🥰',x:0.82,y:0.16,s:150,t0:0.05}]; pop('HER LAUGH',PK,140,0.05,0.77,0); });
sh(at(2,'hair'),t=>{ cls(9); seat(mia,6,0,'smile',0.9); mia.headG.rotation.y=Math.sin(t*6)*0.25; on(mia,4.2-t*0.5,1.6-t*0.3,0.12,32,0.4); stickers=[{e:'💇‍♀️',x:0.18,y:0.16,s:140,t0:0.05}]; pop('HER HAIR ✨',PK,140,0.05,0.77,0); });
sh(at(2,'tiny'),t=>{ yard(9); put(mia,SX,-5,'smile',Math.PI); orb(SX,3.3,-5,5-t*0.8,0.35-t*0.2,0.1,34); stickers=[{e:'🎒',x:0.8,y:0.16,s:160,t0:0.05}]; pop('TINY BACKPACK',Y,140,0.05,0.77,0); });
// 8 the whole room hears it
sh(PH[3],t=>{ cls(8); seat(me,0,1,'smile'); dreamy(me,t); bubble(me,'TINY BACKPACK 🥺',0.5,'#e8336a',1.15); classFill('grin',1); seat(mia,6,0,'smile'); orb(CRX,5,1.8,18-t*2.5,-0.25+t*0.2,0.25,46); stickers=[{e:'👂',x:0.18,y:0.2,s:130,t0:0.05},{e:'👂',x:0.5,y:0.12,s:130,t0:0.15},{e:'👂',x:0.82,y:0.2,s:130,t0:0.25}]; });
sh(at(3,'hears'),t=>{ cls(9); seat(kids[0],-6,0,'laugh'); kids[0].headG.rotation.y=0.6; kids[0].root.position.y+=Math.abs(Math.sin(t*14))*0.12; seat(kids[1],0,0,'laugh'); kids[1].headG.rotation.y=-0.3; orb(CRX-3,5.0,-1.2,12-t*1.5,0.2-t*0.2,0.08,40); stickers=[{e:'🤭',x:0.82,y:0.16,s:150,t0:0.05}]; });
// 10 teacher: Focus, Leo
sh(PH[4],t=>{ cls(9); put(teach,CRX-2,11,'determined',Math.PI+0.2); teach.armL.rotation.set(-1.2,0,0.9); teach.armR.rotation.set(-1.2,0,-0.9); orb(CRX-2,6.6,11,9.5-t*1.4,Math.PI+0.3-t*0.2,0.03,34); teach.mood('angry'); stickers=[{e:'😑',x:0.82,y:0.16,s:150,t0:0.05}]; });
sh(at(4,'leo'),t=>{ cls(9); seat(me,0,1,'scared'); me.root.position.x+=nshake(t,0.05,50); on(me,5.4-t,0.2,0.05,32); flash=t<0.05?0.4:0; tint='rgba(255,60,90,0.12)'; stickers=[{e:'😳',x:0.82,y:0.16,s:160,t0:0.03}]; });
// 12 best friend begs
sh(PH[5],t=>{ yard(8); put(bud,SX,-5,'sad'); bud.armL.rotation.set(-1.6,0,0.5); bud.armR.rotation.set(-1.6,0,-0.5); bud.root.position.y=Math.abs(Math.sin(t*10))*0.1; put(me,SX+3.5,-3,'smile',-0.6); dreamy(me,t); bubble(me,'MIA MIA MIA',t,'#e8336a',0.9); orb(SX+2,7.2,-4,13-t*2,0.15-t*0.2,0.06,40); stickers=[{e:'🙏',x:0.18,y:0.16,s:150,t0:0.05}]; });
sh(at(5,'stop'),t=>{ yard(9); put(bud,SX,-5,'shout'); bud.armL.rotation.set(0,0,-2.9); bud.armR.rotation.set(0,0,2.9); bud.headG.rotation.y=Math.sin(t*14)*0.25; on(bud,5.4-t*0.8,-0.2,0.03,32); pop('PLEASE STOP',R,150,0.03,0.77); });
// 14 even my dog rolls his eyes
sh(at(5,'dog'),t=>{ liv(9); const d=dogs[0]; d.root.position.set(LX,0,-1); d.root.rotation.y=0.3; dogAnim(d,t,0); d.head.rotation.x=-Math.min(1,t*2)*0.2; d.head.rotation.z=Math.sin(t*5)*0.2; orb(LX+1,8.0,2.2,8-t*1.2,0.4-t*0.3,0.08,36); stickers=[{e:'🙄',x:0.78,y:0.16,s:170,t0:0.1}]; pop('🐶 EVEN HIM',W_,130,0.05,0.77,0); });
// 15 but Mia never hears a thing
sh(PH[6],t=>{ cls(9); seat(mia,6,0,'smile'); mia.headG.rotation.x=0.3; tag(mia,'🔇','#3bff8a'); seat(me,0,1,'smile'); bubble(me,'❤️❤️❤️',t,'#e8336a',0.8); orb(CRX+3,6,1.8,17-t*2,0.3-t*0.2,0.15,44); stickers=[{e:'📖',x:0.82,y:0.14,s:140,t0:0.1}]; });
sh(at(6,'secret'),t=>{ cls(9); seat(me,0,1,'grin'); me.armR.rotation.set(-1.9,0,-0.3); on(me,5.6-t,-0.3+t*0.3,0.04,32); pop('SECRET SAFE 🔒',GR,140,0.05,0.77,0); });
// 17 then one day: whole school thinks
sh(PH[7],t=>{ yard(7); crowd(t,'determined'); put(me,SX,-3,'smile'); orb(SX,5.5,-6,22-t*3,-0.25+t*0.25,0.18,46); stickers=[{e:'🏫',x:0.82,y:0.12,s:140,t0:0.05}]; pop('ONE DAY...',W_,120,0.05,0.1,0); });
sh(at(7,'school'),t=>{ yard(6); crowd(t,'determined'); crowd(t,'determined'); [kids[0],kids[1],kids[2],kids[3],max,bud].forEach((k,i)=>bubble(k,'💭',t-i*0.06,'#333',0.7,0)); orb(SX,8,-14,40-t*4,0.05,0.12,48); stickers=[]; });
sh(at(7,'same'),t=>{ yard(7); crowd(t,'determined'); [kids[0],kids[1],kids[2],kids[3],max,bud].forEach((k,i)=>bubble(k,'TELL HER',t-i*0.05,'#e8336a',1.1,0)); orb(SX,7.5,-8,17-t*3,-0.1+t*0.2,0.1,44); });
// 20 JUST TELL HER
sh(PH[8],t=>{ yard(9); crowd(t,'shout'); put(me,SX,-3,'scared'); me.root.position.x+=nshake(t,0.06,50); [kids[0],kids[1],kids[2],kids[3],max,bud].forEach((k,i)=>bubble(k,'TELL HER!',1,'#e8336a',0.75,0)); orb(SX,6,-5,14-t*3,0.2,0.08,42); flash=t<0.08?0.7:0; pop('JUST TELL HER!',R,160,0.02,0.1); });
// 21 I walk up, heart pounding
sh(PH[9],t=>{ yard(8); put(me,SX,-1+t*-3,'determined',Math.PI); walk(me,t,6,0.4); put(mia,SX+0.5,-9,'smile',0); cam(42,SX+3,7,6-t*2,SX,4,-6); ecg={alive:1}; });
sh(at(9,'pounding'),t=>{ yard(9); put(me,SX,-5,'scared'); me.root.position.x+=nshake(t,0.04,40); on(me,4.8-t*0.6,-0.2,0.03,30); ecg={alive:1}; stickers=[{e:'💓',x:0.82,y:0.22,s:160*(1+0.15*Math.abs(Math.sin(t*14))),t0:0.02,shake:1},{e:'💦',x:0.2,y:0.25,s:120,t0:0.1}]; });
sh(at(9,'smiles'),t=>{ yard(9); put(mia,SX,-5,'smile'); tag(mia,'🔇','#3bff8a',0.5); on(mia,6.8-t*0.6,0.2-t*0.2,0.04,32,0.6); glow={x:0.5,y:0.35,r:520,a:0.28,c:'255,120,190'}; stickers=[{e:'😊',x:0.82,y:0.18,s:140,t0:0.1}]; });
// 24 I can hear you. I always could.
sh(PH[10],t=>{ yard(9); put(mia,SX,-5,'grin'); tag(mia,t<0.5?'🔇':'👂',t<0.5?'#3bff8a':'#ffd23b',0.5); mia.armL.rotation.set(0,0,-0.5); mia.headG.rotation.z=0.15; on(mia,6.6-t*0.5,-0.15,0.04,32,0.5); flash=Math.abs(t-0.5)<0.05?0.5:0; stickers=t>0.5?[{e:'👂',x:0.82,y:0.18,s:150,t0:0.5}]:[]; });
sh(at(10,'always'),t=>{ yard(9); put(me,SX,-5,'scared'); me.armL.rotation.set(0,0,-1.1); me.armR.rotation.set(0,0,1.1); on(me,6-t*1.6,0.3-t*0.3,0.03,32); flash=t<0.06?0.6:0; tint='rgba(255,60,120,0.12)'; pop('SHE HEARD IT ALL 😳',R,120,0.03,0.77); });
// 26 the whole school was in on it
sh(PH[11],t=>{ yard(9); crowd(t,'laugh',1); put(me,SX,-3,'scared',Math.PI*0.1); put(mia,SX+2.4,-4,'laugh',-0.5); orb(SX,6,-6,20-t*3,0.25-t*0.3,0.12,44); poof(SX,8,-6,t*1.2,10,6); pop('IN ON IT 🤝',Y,140,0.05,0.1,0); });
sh(at(11,'dog'),t=>{ liv(9); const d=dogs[0]; d.root.position.set(LX,0,-1); d.root.rotation.y=-0.3; dogAnim(d,t*1.5,0); d.head.rotation.z=0.25; orb(LX-1,8.0,2.2,8-t,-0.3+t*0.2,0.06,34); stickers=[{e:'😏',x:0.78,y:0.16,s:170,t0:0.05},{e:'🤝',x:0.2,y:0.2,s:130,t0:0.2}]; });
// 28 because in this world... (loop to hook) + question
sh(PH[12],t=>{ hook(t+1,1); pop('WOULD YOU SURVIVE? 👇',Y,120,0.05,0.77,0); });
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
