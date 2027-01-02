// ---------- the tow, on the page: glider and rope drawing, mirror, signals, radio calls and scoring ----------
const TW=createTow(THREE,sim),TO=TW.O,GLD=TW.g,TST=TW.st;
Object.assign(TO,{link:W.link,hook:W.hook,pilot:W.gp,target:W.tgt*.3048});
const towOn=()=>TST.on&&(scn==='tow'||scn==='final');
let TSC=null,towN=0,relHold=0;
const newTS=()=>({t0:null,rel:null,sp:0,spN:0,bank:0,bk:0,side:0,snatch:0,early:0,dir:0,dirT:0,stop:null,seen:0,fence:0,link:0,shed:0,upT:0,resp:null,sig:{},hmax:0,trailMin:99});
// ---- drawing the glider: an ASK 21 sized T-tail two-seater
const glO=new THREE.Group();scene.add(glO);glO.visible=false;const GP={};
{const W_=M(0xf7f7f4),R_=M(0xd6402f),lo=(R,m,p=glO)=>{ // rings of [x half, y centre, y half, z] joined into a skin
  const P=[],n=10,pt=(r,k)=>{const a=k/n*Math.PI*2;return[r[0]*Math.sin(a),r[1]+r[2]*Math.cos(a),r[3]];};for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=pt(R[i],k),b=pt(R[i],k+1),c=pt(R[i+1],k+1),d=pt(R[i+1],k);P.push(...a,...c,...b,...a,...d,...c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();const o=new THREE.Mesh(g,m);m.side=THREE.DoubleSide;p.add(o);return o;};
 lo([[.02,-.25,.02,-2.62],[.18,-.22,.2,-2.4],[.32,-.12,.38,-1.8],[.36,-.05,.46,-.9],[.36,-.03,.46,0],[.26,.05,.33,.9],[.15,.15,.19,2.2],[.1,.2,.13,3.8],[.07,.24,.12,4.9]],W_);
 lo([[.02,.12,.02,-2.0],[.2,.18,.22,-1.6],[.28,.26,.3,-.9],[.26,.3,.28,-.1],[.1,.34,.1,.55]],new THREE.MeshLambertMaterial({color:0x33566e,flatShading:true}));
 const slab=(p,m,t,par=glO)=>{ // flat plate from a plan outline, thickness t
  const s=new THREE.Shape(p.map(([a,b])=>new THREE.Vector2(a,b))),o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}),m);par.add(o);return o;};
 GP.wing=[];GP.br=[];for(const s of[-1,1]){const w=new THREE.Group();w.position.set(0,.36,0);w.rotation.z=s*4*D;glO.add(w);const a=slab([[0,.75],[s*5.2,.62],[s*8.5,.35],[s*8.5,-.15],[s*5.2,-.42],[0,-.45]],W_,.1,w);a.rotation.x=-Math.PI/2;
  const t=slab([[s*7.9,.4],[s*8.52,.36],[s*8.52,-.16],[s*7.9,-.2]],R_,.115,w);t.rotation.x=-Math.PI/2;GP.wing.push(w);const b=box(1.3,.3,.03,R_,s*3,.1,.05,w);b.visible=false;GP.br.push(b);}
 const f=slab([[4.2,.25],[5.0,1.5],[5.45,1.5],[5.4,.2]],W_,.07);f.rotation.y=-Math.PI/2;f.position.x=.035;GP.rud=new THREE.Group();GP.rud.position.set(0,0,5.42);glO.add(GP.rud);const r=slab([[0,.18],[0,1.48],[.32,1.42],[.38,.3]],R_,.05,GP.rud);r.rotation.y=-Math.PI/2;r.position.x=.025;
 const h=slab([[-1.55,-4.95],[-.4,-4.8],[.4,-4.8],[1.55,-4.95],[1.55,-5.35],[0,-5.45],[-1.55,-5.35]],W_,.05);h.rotation.x=-Math.PI/2;h.position.y=1.5;
 for(const [z,q] of[[.18,.2],[-1.85,.14]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(q,q,.1,12),mat.tyre);c.rotation.z=Math.PI/2;c.position.set(0,z>0?-.6:-.6,z);glO.add(c);}
 glO.traverse(o=>{if(o.isMesh)o.castShadow=true;});}
// ---- gliders you have already launched
const TR=createTraffic(THREE,sim,TW),trO=[];trafClear=()=>{TR.clear();S.tb=0;};for(const b of GP.br)b.name='brk';
const trCopy=()=>{const g=glO.clone();g.visible=false;g.br=[];g.traverse(o=>{if(o.name==='brk')g.br.push(o);});scene.add(g);trO.push(g);return g;};
// a new start: whatever was flying stays up, and thermal time runs on so their lift does not jump
function trafKeep(les){const g=GLD;if(les||LES||W.trf==='0'){TR.clear();S.tb=0;TR.O.on=0;return;}TR.O.on=1;
 if(TST.on&&TST.rel&&!TST.gl&&!TST.ent&&!TST.noHand&&!g.crashed&&!g.onG&&g.agl>15)TR.adopt(g);TST.ent=null;S.tb=TR.L.length?(S.tb||0)+S.t:0;TR.tidy();}
const trafRec=()=>{const a=new Float32Array(TR.L.length*8);TR.L.forEach((e,i)=>a.set([e.pos.x,e.pos.y,e.pos.z,e.q.x,e.q.y,e.q.z,e.q.w,TST.ent===e&&towOn()?0:e.br>.15?2:1],i*8));return a;};
function trafDraw(){const a=DB?DB.tr||[]:null,n=DB?a.length/8:TR.L.length;for(let i=0;i<Math.max(n,trO.length);i++){const g=trO[i]||trCopy();let on=i<n,b=0;if(on&&DB){const k=i*8;on=a[k+7]>0;b=a[k+7]>1;g.position.set(a[k],a[k+1],a[k+2]);g.quaternion.set(a[k+3],a[k+4],a[k+5],a[k+6]);}else if(on){const e=TR.L[i];on=!(TST.ent===e&&towOn());b=e.br>.15;g.position.copy(e.pos);g.quaternion.copy(e.q);}g.visible=on;for(const q of g.br)q.visible=b;}}
const trWhere=e=>{const d=Math.round((e.pos.y-S.pos.y)*3.281/100)*100;return[`${TR.clock(e)} o'clock`,Math.abs(d)<100?'same height':`${Math.abs(d)} ft ${d>0?'above':'below'}`];};let trPend=null;
function trafWatch(){for(const [k,e] of TR.ev.splice(0)){if(S.crashed)continue;const w=trWhere(e);if(k==='near'){trPend=null;say(`<em>Traffic, ${w[0]}!</em><small>${w[1]}. Gliders have right of way.</small>`,4);buzz([40,40,40]);}else if(k==='down'&&e.d<6000)trPend=[S.t,`<em>"${e.id}, downwind, landing beside the strip."</em><small>${w[0]}, ${w[1]}</small>`];}
 if(trPend&&capT<=0){if(S.t-trPend[0]<15)say(trPend[1],5);trPend=null;}
 if(TSC&&TST.on&&TST.phase==='slack'&&TST.hold&&!TSC.hold){TSC.hold=1;say('<em>Wait. Glider landing.</em><small>All out comes when it has stopped.</small>',5);}}
function trafHud(){const e=TR.near.e;if(!e||TR.near.d>3000||S.onGround||DB)return;const d=Math.round((e.pos.y-S.pos.y)*3.281/100)*100;$('tw').textContent=`${TR.clock(e)} o'clock ${d?(d>0?'▲':'▼')+Math.abs(d)+(cam.aspect<.8?'':' ft'):'level'}`;$('tw').className=TR.near.d<500&&Math.abs(d)<400?'c':'';}
// ---- the rope, and its two rings
const ropeG=new THREE.BufferGeometry(),RN=TW.N+1,ropeP=new Float32Array(RN*6),ropeM=new THREE.MeshBasicMaterial({color:0xf2d37a,side:THREE.DoubleSide});ropeG.setAttribute('position',new THREE.BufferAttribute(ropeP,3));{const I=[];for(let i=0;i<RN-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);ropeG.setIndex(I);}
const ropeO=new THREE.Mesh(ropeG,ropeM);ropeO.frustumCulled=false;ropeO.visible=false;scene.add(ropeO);
function drawRope(P,c){const a=new THREE.Vector3(),b=new THREE.Vector3(),v=new THREE.Vector3();for(let i=0;i<RN;i++){const j=Math.min(i,RN-2)*3;a.set(P[j+3]-P[j],P[j+4]-P[j+1],P[j+5]-P[j+2]);b.set(P[i*3],P[i*3+1],P[i*3+2]);v.copy(c.position).sub(b);const w=.012+v.length()*.0009;a.cross(v).normalize().multiplyScalar(w);ropeP.set([b.x-a.x,b.y-a.y,b.z-a.z,b.x+a.x,b.y+a.y,b.z+a.z],i*6);}ropeG.attributes.position.needsUpdate=true;}
// ---- the person giving the signals, ahead and to the left where the tug pilot can see them
const sig=new THREE.Group();scene.add(sig);sig.visible=false;{const V=M(0xff8a1f),J=M(0x2b4b6b);box(.42,.62,.26,V,0,1.15,0,sig);box(.16,.85,.18,J,-.12,.42,0,sig);box(.16,.85,.18,J,.12,.42,0,sig);const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,1),mat.skin||M(0xd9a27c));h.position.y=1.62;sig.add(h);sig.arm=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.27,1.42,0);box(.11,.66,.11,V,0,-.32,0,a);box(.2,.2,.03,mat.mark,0,-.72,0,a);sig.add(a);return a;});sig.traverse(o=>{if(o.isMesh)o.castShadow=true;});}
function sigPose(){if(!sig.visible)return;const p=TST.phase,t=S.t;const [a,b]=sig.arm;a.rotation.set(0,0,0);b.rotation.set(0,0,0);if(p==='slack'&&TST.hold)b.rotation.z=Math.PI;else if(p==='slack')b.rotation.z=.35+.45*Math.sin(t*3.4);else if(p==='roll'&&S.t<TST.t0+7)b.rotation.z=Math.PI+.5*Math.sin(t*4.4);} // low swing: take up slack. High swing: all out
const AAL=()=>S.pos.y-sim.AC.h0-sim.relief(0,-20); // height above the airfield
// ---- mirror
const mirRT=new THREE.WebGLRenderTarget(isTouch?288:420,isTouch?112:160),mirC=new THREE.PerspectiveCamera(17,2.6,.5,9000),mirS=new THREE.Scene(),mirO=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const mirQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:mirRT.texture,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));mirS.add(mirQ);mirQ.scale.x=-1;let mirK=0,mirOn=false;
// in a headset the mirror is a real one, out past the top right of the windscreen
const mirV=new THREE.Mesh(new THREE.PlaneGeometry(.34,.13),new THREE.MeshBasicMaterial({map:mirRT.texture,depthTest:false,depthWrite:false,fog:false,side:THREE.BackSide}));mirV.visible=false;mirV.renderOrder=996;{const b=new THREE.Mesh(new THREE.PlaneGeometry(.36,.15),new THREE.MeshBasicMaterial({color:0x10202c,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));b.renderOrder=995;mirV.add(b);mirV.position.set(.55,.3,-.93);mirV.lookAt(1.1,.6,-1.86);VR.rig.add(mirV);}
const mirWant=()=>scn==='tow'&&TST.on&&!DB&&!S.crashed&&$('menu').hidden&&W.mir!==0&&camMode<2&&(!TST.rel||S.t<TST.rel.t+30);
function mirror(){const on=mirWant();mirV.visible=on&&VR.on;if(on!==mirOn){mirOn=on;$('mir').hidden=!on;document.body.classList.toggle('mir',on);}if(!on)return;if(VR.on&&mirRT.width<700)mirRT.setSize(720,276);
 if(mirK++%(isTouch?3:2)===0){mirC.position.set(-1.9,1.55,.6).sub(sim.AC.cg).applyQuaternion(S.q).add(S.pos);mirC.quaternion.copy(S.q);mirC.rotateY(Math.PI);mirC.rotateY(-.035);mirC.rotateX(clamp(Math.asin(clamp(2*(S.q.w*S.q.x-S.q.y*S.q.z),-1,1))-.03,-.3,.25));mirC.updateMatrixWorld();const a=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;drawRope(TW.P,mirC);const x=R.xr.enabled;R.xr.enabled=false;R.setRenderTarget(mirRT);R.render(scene,mirC);R.setRenderTarget(null);R.xr.enabled=x;R.shadowMap.autoUpdate=a;drawRope(TW.P,cam);}
 }
function mirrorBlit(){if(!mirOn)return;const r=$('mir').getBoundingClientRect(),h=innerHeight;R.autoClear=false;R.setScissorTest(true);R.setScissor(r.left,h-r.bottom,r.width,r.height);R.setViewport(r.left,h-r.bottom,r.width,r.height);R.render(mirS,mirO);R.setScissorTest(false);R.setViewport(0,0,innerWidth,h);R.autoClear=true;}
// ---- starting a tow. again=true keeps the engine as hot, and as worn, as you left it
function towPlace(keep){if(!keep){S.cht=0;S.shock=S.cook=0;S.cracked=0;S.pk=1;}else S.shock=S.cook=0;TST.dT=0;TST.chtMax=0;TST.wear=0;TSC=newTS();
 const sg=sim.rev()?1:-1,z0=S.pos.z,z1=z0+sg*(sim.fld().far?55:50);S.pos.y+=relief(0,z1)-relief(0,z0);S.pos.z=z1;TW.place(.84);S.ctl.brL=S.ctl.brR=0;
 sig.visible=true;const x=-13*(sg<0?1:-1),z=z1+sg*24;sig.position.set(x,relief(x,z),z);sig.rotation.y=sg<0?0:Math.PI;}
// short final after a tow: the glider has gone and the rope is trailing
function trailPlace(){TSC=newTS();TW.place(.9);TW.release('gl','done');TST.rel.t=-99;TST.noHand=1;TST.phase='tow';TST.ev.length=0;GLD.pos.set(S.pos.x+900,S.pos.y+500,S.pos.z-900);GLD.vel.set(20,0,-10);GLD.onG=false;const v=S.vel.clone().normalize(),h=new THREE.Vector3(0,-.02,5.05).sub(sim.AC.cg).applyQuaternion(S.q).add(S.pos);
 for(let i=0;i<RN;i++){const s=i*TO.len/TW.N;TW.P[i*3]=h.x-v.x*s*.95;TW.P[i*3+1]=h.y-v.y*s*.95-s*.29;TW.P[i*3+2]=h.z-v.z*s*.95;TW.U[i*3]=S.vel.x;TW.U[i*3+1]=S.vel.y;TW.U[i*3+2]=S.vel.z;}
 sig.visible=false;if(!S.cht)S.cht=150;}
function dropRope(){if(!towOn()||S.crashed||DB)return;if(!TST.tug){say('Rope already gone.',1.5);return;}const live=TST.gl&&!TST.rel;if(TW.release('tug','you let go')){buzz([30]);if(TSC){TSC.shed=live&&TST.up>12?2:1;if(live&&TST.up>12)TSC.resp=S.t-TSC.upT;}}}
// ---- what the ground crew and the glider pilot say
const FT=v=>Math.round(v*3.281/10)*10;
const CALL={taut:v=>v>1.9?['That was a snatch.','Creep forward until the rope lifts, then wait.']:0,allout:()=>TSC.early?['All out.','You opened up before the signal. Wait for it.']:['All out, all out.','Full power, feet busy.'],gup:()=>['Glider is flying.','Hold yours down until it is ready. The glider holds low too.'],
 climb:()=>[`Climb at 65 to 70 kt.`,`"${(Math.round(TO.target*3.281/100)*100).toLocaleString()} feet above the field please, somewhere under a good cloud." That is ${(Math.round((TO.target+(sim.fld().el||0)+sim.relief(0,-20))*3.281/10)*10).toLocaleString()} ft on the altimeter.`],
 glrel:v=>v==='wing rock'?['Glider away.','It saw the wing rock.']:v==='found lift'?['"In lift, releasing. Thanks for the tow."','Look for it in the mirror, then turn left and down.']:v==='height'?['"That will do. Releasing."','Look for it in the mirror, then turn left and down.']:v==='lost it'?['The glider let go.','It was too far out of place to get back.']:0,
 tugrel:v=>v?['Rope gone.','You let go. The glider has the rope and is on its own.']:['Rope dropped.',''],link:()=>['Weak link broke.',''],rock:()=>TST.phase==='stuck'?0:['Wings rocked: release now.',''],wag:()=>['Rudder waggled: check your airbrakes.',''],brkfix:()=>['"Sorry, brakes were out. Closed now."',''],brkok:()=>['"Brakes are in, all good."',''],
 brk:()=>0,stuck:()=>['Glider out to your left, rocking its wings.','It cannot release. Take it back over the field, then drop the rope from your end.'],fence:()=>['The rope caught the fence!','Come in higher while it is trailing. It hangs well below you.'],gcrash:()=>['The glider has hit the ground.',''],crack:()=>['Rough running: a cracked cylinder.','Cooled too fast or run too hot. You have lost power.']};
function towWatch(dt){if(!TSC||S.crashed)return;const air=S.tel.agl>30;
 for(const [k,v] of TST.ev.splice(0)){if(k==='taut')TSC.snatch=v;if(k==='allout'){TSC.t0=S.t;TSC.early=TST.early||0;TSC.x0=S.pos.x;}if(k==='fence')TSC.fence=1;if(k==='link')TSC.link=1;TSC.sig[k]=S.t;const c=CALL[k]&&CALL[k](v);if(c)say(`<em>${c[0]}</em>${c[1]?`<small>${c[1]}</small>`:''}`,k==='climb'||k==='stuck'?7:4.5);if(k==='glrel'||k==='link')buzz([25,40,25]);}
 if(!TSC.t0)return;const on=TST.gl&&TST.tug&&!TST.rel,b=Math.abs(Math.asin(clamp(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1)))/D;
 if(on){if(S.onGround)TSC.side=Math.max(TSC.side,Math.abs(S.pos.x));if(S.tel.agl>45){const k=S.tel.ias*1.944;TSC.spN+=dt;if(k>=63&&k<=73)TSC.sp+=dt;if(!(TSC.sig.rock>S.t-6)){TSC.bk+=(b-TSC.bk)*Math.min(1,dt/1.2);TSC.bank=Math.max(TSC.bank,TSC.bk);}}
  if(TST.up>14&&TST.ten>900&&S.tel.agl>8){if(!TSC.upT){TSC.upT=S.t;}}else if(TST.up<5&&!TST.lapse)TSC.upT=0;}
 if(TST.rel&&!TSC.rel){TSC.rel=TST.rel;TSC.relH=S.pos.y;}
 if(TSC.rel&&!TSC.dir&&S.t>TSC.rel.t+.4){const w=-S.w.y;TSC.dirT+=w*dt;if(Math.abs(TSC.dirT)>.35)TSC.dir=Math.sign(TSC.dirT);}
 if(TSC.rel&&S.onGround&&S.tel.gs<1.5&&!TSC.stop)TSC.stop=S.t;
 if(TSC.t0&&S.t>TSC.t0+6)sig.visible=S.t<TSC.t0+25;}
// ---- the score card
function towCard(A){if(!TSC||!TSC.t0||scn!=='tow')return null;const r=TSC.rel,o=[],add=(label,val,k,w,tip)=>o.push({label,val,k:clamp(k,0,1),w,tip,ok:k>=.7}),dr=!!(LES&&LES.tow&&LES.tow!=='full'&&LES.tow!=='x'),mm=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
 add('Slack taken up gently',TSC.early?'before the signal':`${(TSC.snatch*1.944).toFixed(1)} kt`,TSC.early?.2:1-(TSC.snatch-1.6)/2,8,'Creep forward until the rope lifts off the grass, then wait for all out.');
 add('Straight on the ground run',`${TSC.side.toFixed(1)} m off`,1-(TSC.side-3)/6,8,'The rope pulls your tail about. Small, early rudder.');
 if(TSC.spN>5)add('Held 63 to 73 kt',`${Math.round(TSC.sp/TSC.spN*100)}%`,(TSC.sp/TSC.spN-.3)/.6,18,'Set the climb attitude, trim, and leave it. Chasing the needle makes the glider surge.');
 if(TSC.spN>5)add('Bank 25° or less',`${Math.round(TSC.bank)}°`,1-(TSC.bank-25)/12,10,'Turn more gently. The glider has to fly round the outside of you.');
 if(r&&!dr){const dh=(r.aal-TO.target)*3.281;add('Release height',`${FT(r.aal).toLocaleString()} ft`,1-(Math.abs(dh)-200)/900,12,dh<0?'It came off low. Climb to the height asked for.':'Higher than the pilot asked for. Look for lift nearer the field.');
  add('Dropped in lift',`${r.liftAv>0?'up':'down'} ${Math.round(Math.abs(r.liftAv)*196.85/10)*10} fpm`,S.wind.therm||S.wind.spd>5?(r.liftAv+.1)/1.1:.8,14,'Steer for the dark base of a growing cumulus, or the windward side of a hill.');
  const d=Math.hypot(r.x,r.z+350),lim=r.aal*18;add('Within gliding range of home',`${(d/1000).toFixed(1)} km`,1-(d-lim*.6)/(lim*.4),6,'Too far out. If the lift dies, the glider cannot get back.');add('Turned left, away from the glider',TSC.dir<0?'yes':TSC.dir>0?'turned right':'no turn',TSC.dir<0?1:TSC.dir>0?0:.6,4,'The glider clears to the right, so you go left.');}
 const w=TST.wear||0;add('Engine looked after',S.cracked?'cracked a cylinder':w>.6?'cooled too fast':`peak ${Math.round(TST.chtMax)}°`,1-w*.9,14,`Ease the power back over 15 s, then hold about 2,300 rpm down. Keep the cooling under ${TW.CHT.cool}° a minute.`);
 if(TSC.stop&&!dr){const t=TSC.stop-TSC.t0,par=(TO.target*3.281/700+4.2)*60;add('Turnaround',mm(t),1-(t-par)/(par*.7),8,`About ${mm(par)} is good for this height.`);}
 if(TR.st.min<1e8&&!dr)add('Clear of other gliders',`${Math.round(TR.st.min)} m`,1-(200-TR.st.min)/180,8,'Gliders have right of way. Look out on the climb and the way down, and pass well behind them.');
 add('Rope clear of the fence',TSC.fence?'caught it':'yes',TSC.fence?0:1,6,'The rope end hangs 40 to 60 ft below you. Cross the fence high.');
 if(A)add('Landing',A.landed&&!A.crash?`${A.score}`:'no',A.landed&&!A.crash?A.score/100:0,20);
 let s=0,n=0;for(const q of o){s+=q.k*q.w;n+=q.w;}let tot=Math.round(s/n*100);if(GLD.crashed||A&&A.crash)tot=Math.min(tot,20);return{o,tot,rel:r,gain:r?FT(r.gmax-r.h):0};}
// ---- per frame
function towDraw(dt){const on=towOn();glO.visible=on&&(scn==='tow'||GLD.pos.distanceTo(S.pos)<4000);if(on){if(!DB){glO.position.copy(GLD.pos);glO.quaternion.copy(GLD.q);}GP.rud.rotation.y=-GLD.ctl.y*.45;const g=clamp(GLD.vel.length()/30,0,1)*.02;GP.wing[0].rotation.z=-(3+g*60)*D;GP.wing[1].rotation.z=(3+g*60)*D;for(const b of GP.br)b.visible=GLD.ctl.br>.15;if(camMode===4&&!DB)glO.visible=false;}
 ropeO.visible=on&&!TST.ropeGone;if(ropeO.visible)drawRope(DB&&DB.rope||TW.P,cam);if(!on)sig.visible=false;sigPose();trafDraw();}
function towHud(){const c=S.cht||0,r=TST.dT||0,e=$('h-cht');if(!TST.on){$('h-tow').textContent='';}else if(TST.tug&&TST.gl&&!TST.rel)$('h-tow').textContent=`rope ${Math.round(TST.ten/10)} daN`;
 else if(TST.tug){let lo=1e9;for(let i=0;i<RN;i++)lo=Math.min(lo,TW.P[i*3+1]-relief(TW.P[i*3],TW.P[i*3+2]));$('h-tow').textContent=S.onGround?'rope on':`rope end ${Math.max(0,Math.round(lo*3.281/5)*5)} ft`;}else $('h-tow').textContent='rope gone';
 e.textContent=`CHT ${Math.round(c)}° ${r<-1?'▼':r>1?'▲':''}${Math.abs(Math.round(r))}/min`;e.className=-r>TW.CHT.cool||c>TW.CHT.max?'bad':-r>TW.CHT.cool*.75||c>TW.CHT.warn?'warn':'';
 $('rel').hidden=!(TST.on&&TST.tug);const d=TST.on&&TST.up>12&&TST.ten>900&&S.tel.agl>8;$('rel').classList.toggle('hot',!!d);$('tailw').className=d?'on':'';trafHud();}
const nextTow=()=>{closeDeb();towN++;start('tow',LES?1:0,1);};
