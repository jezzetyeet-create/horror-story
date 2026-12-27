// ================= WORD LIMIT =================
const LJ = await (await fetch('./timing.json')).json();
const CAPS = LJ.caps, PH = LJ.phrases.map(p=>p.t0), END = LJ.end + 1.3;
const clean = s=>s.toLowerCase().replace(/[^a-z']/g,'');
const at = (p, w, n=0)=>{ const P=LJ.phrases[p]; let k=0; for(const c of CAPS) if(c.t0>=P.t0-0.002 && c.t0<P.t1 && clean(c.w)===w){ if(k===n) return c.t0; k++; } throw new Error('no word '+p+' '+w); };
const nshake = (t,a,f=60)=> Math.sin(t*f)*a + Math.sin(t*f*1.7+1)*a*0.6;
let keyI = 0, NOW = 0, frame = null, phoneUI = null, msg = null;
const M=(c)=>new THREE.MeshBasicMaterial({color:c});
const LEO = CAPS.filter(c=>c.leo).map(c=>c.t0);
const myLeft = T => 12 - LEO.filter(x=>x<=T).length;
// words spoken by narrator in a window -> fake countdown
const wordsBetween=(T,a)=>CAPS.filter(c=>c.t0>=a && c.t0<=T).length;

// ---- kitchen + living room at KX=700 ----
const KX=700; let bowl, tvScreen;
{ const wall=new THREE.MeshStandardMaterial({map:noiseTex('#f3d9a8',0.04,128,4), roughness:0.95}); const wood=new THREE.MeshStandardMaterial({map:plankTex(), roughness:0.9}); wood.map.repeat.set(8,5);
  box(50,0.2,34,wood,KX,0,4); box(50,18,0.4,wall,KX,9,-9.2); box(0.4,18,34,wall,KX-24,9,4); box(0.4,18,34,wall,KX+24,9,4);
  // window
  box(7,5,0.3,std(0xffffff,0.6),KX-2,10,-9); box(6.2,4.2,0.35,M(0x8fd0ff),KX-2,10,-8.95);
  // kitchen table left
  box(9,0.5,5,std(0xa86a3a,0.8),KX-11,3.2,-2); for(const [x,z] of [[-4,-4],[4,-4],[-4,0],[4,0]]) box(0.4,3,0.4,std(0x7a4a26,0.8),KX-11+x,1.5,-2+z);
  bowl=box(1.6,0.7,1.6,std(0xffffff,0.5),KX-11,3.8,-0.6); box(1.4,0.1,1.4,std(0xffc040,0.9),KX-11,4.15,-0.6);
  box(1,1.6,0.5,std(0xe63946,0.7),KX-13.5,4.3,-3); // cereal box
  // fridge + counters
  box(4,9,3.5,std(0xe8eef2,0.4),KX-20,4.5,-7); box(10,3.4,3,std(0x4a7ab0,0.8),KX-12,1.7,-7.5); box(10,0.3,3.2,std(0xeeeeee,0.5),KX-12,3.5,-7.5);
  // living room right: couch + TV
  box(10,1.6,3.5,std(0x2fbf71,0.9),KX+12,1.6,3); box(10,3.2,1,std(0x2fbf71,0.9),KX+12,2.4,4.6); box(1,2.4,3.5,std(0x2fbf71,0.9),KX+7,2.0,3); box(1,2.4,3.5,std(0x2fbf71,0.9),KX+17,2.0,3);
  box(8,1.6,2,std(0x5a3a22,0.8),KX+12,0.8,-7.5); box(9,5.4,0.5,std(0x111111,0.4),KX+12,5,-7.6);
  tvScreen=box(8.4,4.8,0.1,M(0x2a8a3a),KX+12,5,-7.3);
  box(3,0.1,6,std(0xffffff,0.95),KX+12,0.11,-2); // rug stripe
}
// ---- cast ----
const me=kid({shirt:0x19b5c9, pants:0x23304a, skin:'#e0a878', hair:0x2a1a10, scale:1.02});
const crush=kid({shirt:0xb06bff, pants:0x3a3a5a, skin:'#c98d62', hair:0x1a1a1a, hairStyle:'long', scale:1.0});
const dad=kid({shirt:0xd04a3a, pants:0x2d2d3a, skin:'#e0a878', hair:0x3a2414, scale:1.25});
box(0.8,0.18,0.06,std(0x3a2414,0.9),0,0.38,0.64,dad.headG);
const sweat=new THREE.Group(); me.headG.add(sweat); box(0.15,0.3,0.05,std(0x6ad0ff,0.2),0.5,1.0,0.66,sweat);
const phone=new THREE.Group(); crush.armR.add(phone); box(0.5,0.9,0.1,std(0x111111,0.3),0,-1.7,0.55,phone);
const ALL=[max,sis,bully,me,crush,dad,...kids];
const key=new THREE.PointLight(0xfff0dd,0,45,1.2); scene.add(key);
let stickers=[], popText=null, tint=null, glow=null, counter=null, rew=0, ecg=null;
function park(){ ALL.forEach(k=>{ k.root.position.set(900,0,0); k.root.visible=true; k.root.rotation.set(0,0,0); }); dogs.forEach(d=>{ d.root.position.set(900,0,0); }); ham.root.visible=false; burst(0,0,-1); flash=0; keyI=0; frame=null; phoneUI=null; msg=null; sweat.visible=false; phone.visible=false; tvScreen.material.color.set(0x2a8a3a);
  scene.fog.near=60; scene.fog.far=220; }
function put(k,x,z,mood,ry=0){ k.reset(); k.mood(mood); k.root.position.set(x,0,z); k.root.rotation.y=ry; return k; }
function cam(fov,x,y,z,lx,ly,lz){ camera.fov=fov; camera.position.set(x,y,z); camera.lookAt(lx,ly,lz); }
function orb(x,y,z,H,az=0,el=0.05,fov=34){ const d=H/2/Math.tan(fov*Math.PI/360); cam(fov,x+Math.sin(az)*Math.cos(el)*d,Math.max(0.4,y+Math.sin(el)*d),z+Math.cos(az)*Math.cos(el)*d,x,y,z); }
function on(k,H,az=0,el=0.04,fov=34,dy=0){ const s=k.root.scale.y,p=k.root.position; orb(p.x,p.y+(5.0+dy)*s,p.z,H*s,az,el,fov); }
function talk(k,t,m='grin'){ k.mood(Math.floor(t*9)%2?m:'shout'); k.armR.rotation.x=-0.6+Math.sin(t*9)*0.3; }
const S=[]; const sh=(t0,f)=>S.push([t0,f]);
const pop=(s,c,size=170,t0=0,y=0.2,shake=1)=>{ popText={s,c,t0,y,size,shake}; };
const R='#ff4060',Y='#ffd23b',GR='#3bff8a',B_='#40e0ff',W_='#ffffff',PK='#ff7ab8';
const school=(k=6)=>{ setSun(SX,-5,false); scene.fog.color.set(0xcfe6f5); keyI=k; };
const home=(k=8)=>{ setSun(KX,0,false); keyI=k; };
const fmt=n=>Math.max(0,Math.round(n)).toLocaleString('en-US');
const cnt=(n,c=B_,e='🗣️')=>{ counter={n:typeof n==='number'?fmt(n):n,c,e}; };
// background teens chatting in the courtyard
const crowd=(t)=>{ [[kids[0],-12,-8],[kids[1],-8,-10],[kids[2],10,-9],[kids[3],14,-7],[max,-4,-14],[bully,6,-15]].forEach(([k,x,z],i)=>{ put(k,SX+x,z,'grin',(i%2?-0.5:0.5)); idle(k,t,i); talk(k,t+i*0.3); }); };
const meCount=(T)=>{ const L=myLeft(T); cnt(L, L>4?Y:R, '🗣️'); };

// 0 HOOK: courtyard, everyone talking, my counter 1000
const hook=(t,q)=>{ school(7); crowd(t); put(me,SX,0,'grin',0); talk(me,t); orb(SX,4,-4,24-ease(t/1.2)*6,0.2-t*0.1,0.1,40); flash=t<0.06&&!q?0.5:0;
  cnt(q?1000:1000-Math.floor(t*4),Y,'🗣️'); pop(q?'HOW MANY LEFT? 👇':'1,000 WORDS A DAY 🔊',q?Y:W_,130,0,0.2,!q); stickers=[{e:'🔊',x:0.85,y:0.2,s:120,t0:0.1},{e:'💬',x:0.15,y:0.2,s:110,t0:0.2}]; };
sh(0,t=>hook(t));
sh(at(0,'thousand'),t=>{ school(8); put(me,SX,0,'grin',0); talk(me,t); on(me,5.2-t*0.8,0.35-t*0.3,0.04,32,-0.3); cnt(995-Math.floor(t*4),Y); stickers=[{e:'😮',x:0.82,y:0.32,s:110,t0:0.05}]; });
// 1 every word, counter down
sh(PH[1],t=>{ school(8); crowd(t); put(me,SX+1,2,'grin',-0.3); talk(me,t); put(kids[1],SX-2,0,'laugh',0.6); orb(SX,4.5,1,12-t*1.5,-0.5+t*0.2,0.08,38); cnt(990-wordsBetween(NOW,PH[1])*3,Y); pop('EVERY WORD COUNTS',W_,110,0.05,0.2,0); stickers=[{e:'📉',x:0.82,y:0.32,s:130,t0:0.05}]; });
sh(at(1,'counter'),t=>{ school(8); put(me,SX,0,'shout',0.2); on(me,3.8,-0.2+t*0.3,0.02,30,-0.3); cnt(960-Math.floor(t*30),R); flash=t<0.05?0.3:0; stickers=[{e:'⬇️',x:0.8,y:0.3,s:130,t0:0.02,shake:1}]; });
// 2 little sister uses all hers before breakfast
sh(PH[2],t=>{ home(8); put(sis,KX-11,2.2,'laugh',0); talk(sis,t,'laugh'); orb(KX-11,3.2,1,10-t*1.2,0.35-t*0.2,0.12,40); cnt(1000-Math.floor(t*260),PK,'👧'); stickers=[{e:'🥣',x:0.2,y:0.3,s:120,t0:0.05}]; pop('LITTLE SISTER',PK,120,0.05,0.2,0); });
sh(at(2,'all'),t=>{ home(9); put(sis,KX-11,2.2,'shout',0); talk(sis,t*1.6,'laugh'); sis.headG.rotation.z=Math.sin(t*14)*0.1; orb(KX-11,3.0,2.2,3.6-t*0.4,0.3-t*0.3,0.05,32); cnt(400-Math.floor(t*500),R,'👧'); stickers=[{e:'💬',x:0.2,y:0.3,s:110,t0:0.02},{e:'💬',x:0.8,y:0.25,s:130,t0:0.12},{e:'💬',x:0.5,y:0.42,s:100,t0:0.25}]; });
sh(at(2,'breakfast'),t=>{ home(9); put(sis,KX-11,2.2,'sad',0); sis.headG.rotation.x=0.3; orb(KX-11,3,0.5,8-t*1,0.25,0.3,38); cnt(0,R,'👧'); flash=t<0.05?0.3:0; pop('OUT BY 7 AM 🥣',W_,120,0.05,0.2,1); stickers=[{e:'🤐',x:0.8,y:0.3,s:120,t0:0.08}]; });
// 3 dad saves his for yelling at the TV
sh(PH[3],t=>{ home(8); put(dad,KX+12,3.2,'determined',Math.PI); dad.legL.rotation.x=-Math.PI/2; dad.legR.rotation.x=-Math.PI/2; dad.root.position.y=-0.5; orb(KX+12,4.8,3.2,9-t*0.8,Math.PI+0.6-t*0.15,0.1,40); cnt(1000,GR,'👨'); tvScreen.material.color.set(0x2a8a3a); pop('DAD',W_,120,0.05,0.2,0); stickers=[{e:'📺',x:0.82,y:0.3,s:120,t0:0.05}]; });
sh(at(3,'yelling'),t=>{ home(10); put(dad,KX+5,0,'shout',Math.PI); dad.armL.rotation.x=-2.8; dad.armR.rotation.x=-2.8+Math.sin(t*16)*0.2; dad.root.position.y=Math.abs(Math.sin(t*10))*0.4; orb(KX+5,6.6,0,6.5,Math.PI+0.5-t*0.15,0.05,36); camera.position.x+=nshake(t,0.12);
  cnt(1000-Math.floor(t*400),R,'👨'); flash=t<0.05?0.35:0; pop('NOOOO! 📺',R,140,0.03,0.2,1); stickers=[{e:'😤',x:0.82,y:0.3,s:130,t0:0.05}]; });
// 4 me: talked all day, twelve left
sh(PH[4],t=>{ school(7); crowd(t); put(me,SX+2,1,'laugh',-0.4); talk(me,t,'laugh'); put(kids[2],SX-1,-1,'laugh',0.6); orb(SX+1,4.4,0,11-t*1.5,0.5-t*0.3,0.08,38); cnt(150-Math.floor(t*90),Y); stickers=[{e:'😂',x:0.2,y:0.3,s:120,t0:0.05},{e:'🗣️',x:0.82,y:0.3,s:120,t0:0.15}]; pop('ALL DAY',W_,110,0.05,0.2,0); });
sh(at(4,'twelve'),t=>{ school(8); put(me,SX,0,'scared',0); on(me,4-t*0.5,0,0.02,30,-0.3); sweat.visible=true; cnt(12,R); flash=t<0.05?0.4:0; pop('12 LEFT 😬',R,140,0.03,0.2,1); });
// 5 after school, asking out my crush
sh(PH[5],t=>{ setSun(SX,-5,true); keyI=6; crowd(t); put(crush,SX+18,-17,'smile',0.2); put(me,SX-10+t*2,4,'determined',0.7); walk(me,t,10,0.5); orb(SX+4,4,-5,26-t*2,-0.4+t*0.15,0.12,42); cnt(12,Y); stickers=[{e:'🔔',x:0.18,y:0.3,s:110,t0:0.05}]; pop('AFTER SCHOOL',W_,110,0.05,0.2,0); });
sh(at(5,'crush'),t=>{ setSun(SX,-5,true); keyI=8; put(crush,SX+18,-17,'smile',0.2); crush.headG.rotation.z=Math.sin(t*3)*0.06; on(crush,4.6-t*0.5,0.2-t*0.2,0.03,30,-0.3); glow={x:0.5,y:0.35,r:560,a:0.3,c:'255,120,190'}; pop('MY CRUSH 💘',PK,130,0.05,0.2,0); stickers=[{e:'💘',x:0.82,y:0.3,s:120,t0:0.1}]; });
// 6 okay, twelve words, keep it short
sh(PH[6],t=>{ setSun(SX,-5,true); keyI=8; put(me,SX+12.5,-10+t*1.5,'determined',Math.PI+0.6); walk(me,t,8,0.4); on(me,5-t*0.6,Math.PI+0.3,0.05,34,-0.6); cnt(12,Y); stickers=[{e:'😤',x:0.2,y:0.3,s:110,t0:0.05}]; });
sh(at(6,'keep'),t=>{ setSun(SX,-5,true); keyI=8; put(me,SX+14.4,-13.4,'determined',Math.PI+0.5); sweat.visible=true; on(me,3.8-t*0.3,Math.PI+0.5-t*0.2,0.02,30,-0.3); cnt(12,Y); pop('KEEP IT SHORT ✂️',Y,120,0.05,0.2,1); });
// 7 "Hi! So, um, I was, um, wondering, um..."
const two=(t,mm,cm='smile')=>{ setSun(SX,-5,true); keyI=8; put(crush,SX+18,-17,cm,Math.PI*1.75); put(me,SX+14.4,-13.4,mm,Math.PI*0.75); talk(me,t,mm); };
sh(PH[7],t=>{ two(t,'grin'); orb(SX+16.2,4.4,-15.2,17-t*1,0.9-t*0.15,0.06,38); meCount(NOW); stickers=[{e:'👋',x:0.2,y:0.3,s:110,t0:0.03}]; });
sh(at(7,'um',0),t=>{ two(t,'scared'); sweat.visible=true; me.headG.rotation.y=-0.15; orb(SX+14.4,4.3,-13.4,4,Math.PI*0.75-0.8,0.02,30); meCount(NOW); stickers=[{e:'😰',x:0.8,y:0.3,s:120,t0:0.03}]; });
sh(at(7,'i'),t=>{ two(t,'grin'); orb(SX+18,4.3,-17,3.8,Math.PI*1.75+0.45-t*0.1,0.03,30); crush.mood('smile'); meCount(NOW); });
sh(at(7,'um',1),t=>{ two(t,'scared'); sweat.visible=true; orb(SX+16.2,4,-15.2,15,0.6+t*0.2,0.2,38); meCount(NOW); flash=t<0.04?0.2:0; stickers=[{e:'🫠',x:0.8,y:0.3,s:120,t0:0.03}]; });
sh(at(7,'wondering'),t=>{ two(t,'grin','grin'); crush.headG.rotation.z=0.2; orb(SX+18,4.3,-17,4-t*0.3,Math.PI*1.75+0.55,0.03,30); meCount(NOW); stickers=[{e:'🤔',x:0.8,y:0.3,s:110,t0:0.05}]; });
sh(at(7,'um',2),t=>{ two(t,'scared'); sweat.visible=true; orb(SX+14.4,4.3,-13.4,3.6-t*0.3,Math.PI*0.75+0.85,0.02,30); meCount(NOW); flash=t<0.04?0.3:0; });
// 8 four left, do not say um
sh(PH[8],t=>{ two(t,'scared'); me.mood('scared'); me.armR.rotation.x=0; sweat.visible=true; orb(SX+14.4,4.3,-13.4,5.2-t*0.8,Math.PI*0.75-0.8,0.08,32); cnt(4,R); flash=t<0.05?0.35:0; pop("DON'T SAY UM 🚫",R,120,0.05,0.2,1); });
// 9 Um. Um. Um. Um. — jump cuts
for(let n=0;n<4;n++) sh(at(9,'um',n),t=>{ two(t,'scared'); sweat.visible=true; const A=[[4.2,0.8],[3.6,-0.8],[5,-1.2],[3.2,0.9]][n]; orb(SX+14.4,4.3-(n==2?0.6:0),-13.4,A[0]-t*0.4,Math.PI*0.75+A[1],0.03+(n==2?0.15:0),30); camera.position.x+=nshake(t,0.05*(n+1));
  meCount(NOW); flash=t<0.04?0.25:0; stickers=[{e:['😬','😵','🫣','💀'][n],x:n%2?0.2:0.8,y:0.3,s:120+n*15,t0:0.02,shake:1}]; });
// 10 zero. she grins and types: same.
sh(PH[10],t=>{ two(t,'sad'); me.mood('sad'); me.armR.rotation.x=0; orb(SX+14.4,4.3,-13.4,4-t*0.3,Math.PI*0.75-0.8,0.02,30); cnt(0,R); tint='rgba(0,0,30,0.25)'; pop('0 😶',R,170,0.03,0.2,0); });
sh(at(10,'grins'),t=>{ two(t,'sad','grin'); me.mood('sad'); me.armR.rotation.x=0; on(crush,4.6-t*0.4,Math.PI*1.75+0.5,0.03,30,-0.3); glow={x:0.5,y:0.35,r:560,a:0.25,c:'255,120,190'}; stickers=[{e:'😏',x:0.8,y:0.3,s:120,t0:0.08}]; });
sh(at(10,'types'),t=>{ two(t,'sad','smile'); me.mood('scared'); me.armR.rotation.x=0; phone.visible=true; crush.armR.rotation.x=-1.4; orb(SX+17,5,-16,6,Math.PI*1.75-0.9,0.15,36); msg={lines:['Same.','I used all mine','talking about you 💜'],t0:at(10,'same')}; });
sh(at(10,'talking'),t=>{ two(t,'laugh','grin'); me.mood('laugh'); me.armR.rotation.x=-2.6; me.root.position.y=Math.abs(Math.sin(t*8))*0.5; orb(SX+16.2,4.4,-15.2,16-t*1,0.75+t*0.1,0.08,38); cnt(0,GR,'💜'); glow={x:0.5,y:0.35,r:600,a:0.3,c:'255,120,190'}; flash=t<0.05?0.3:0; stickers=[{e:'💜',x:0.2,y:0.3,s:130,t0:0.03},{e:'😍',x:0.8,y:0.28,s:130,t0:0.12}]; });
// 11 question + loop
sh(PH[11],t=>{ two(t,'grin','grin'); me.armR.rotation.x=0; orb(SX+16.2,4.4,-15.2,16-t*1,0.8,0.1,36); cnt('?',Y,'🗣️'); pop('HOW MANY WOULD YOU HAVE LEFT? 👇',Y,100,0.05,0.2,0); });
sh(at(11,'because'),t=>{ school(7); crowd(t); put(me,SX,0,'grin',0); talk(me,t); orb(SX,6,-6,30-t*3,-0.3+t*0.2,0.25,44); cnt(1000,Y); });
sh(at(11,'one'),t=>hook(t,1));
function drawMsg(){ if(!msg) return; const age=NOW-msg.t0; if(age<0) return; const FN='"Noto Sans","DejaVu Sans","Noto Color Emoji",sans-serif'; const s=Math.min(1,age/0.12);
  ctx.save(); ctx.translate(W/2,H*0.3); ctx.scale(s,s); const pw=780, ph=150+msg.lines.length*92; rrect(-pw/2,-ph/2,pw,ph,50); ctx.fillStyle='rgba(255,255,255,0.96)'; ctx.fill(); ctx.lineWidth=8; ctx.strokeStyle='#b06bff'; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#778'; ctx.font=`800 42px ${FN}`; ctx.fillText('💬 her text', 0, -ph/2+55);
  const shown=Math.floor(age*6)+1; ctx.fillStyle='#223'; ctx.font=`900 76px ${FN}`; msg.lines.slice(0,shown).forEach((l,i)=>ctx.fillText(l,0,-ph/2+140+i*92)); ctx.restore(); }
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
