// ---------- the topdressing job on the page: loader, paddock, map, hazards, calls and scoring ----------
const JB=createJob(THREE,sim),JO=JB.O,JS=JB.st,JP=JB.PD,jobOn=()=>scn==='job';
const JOBS={one:{tgt:0,laps:1,n:'One load'},tonne:{tgt:1000,laps:0,n:'One tonne'},clock:{tgt:0,laps:0,mins:20,n:'20 minutes'}};
let wreckKg=0;
function jobSet(){const j=LES&&LES.job||{...JOBS[W.job],load:CFG.bag,crew:W.crew,wires:W.wires,sheep:W.sheep,build:W.build,rate:W.rate,out:W.out};Object.assign(JO,{tgt:0,mins:0,laps:0,rate:125,out:'disc',crew:1,wires:1,sheep:0,build:0},j);}
// ---- paddock: fence, swath flags and the product on the ground
const pdG=new THREE.Group();scene.add(pdG);const covN=[JB.NX,JB.NZ],covP=new Float32Array(JB.NX*JB.NZ*3),covC=new Float32Array(JB.NX*JB.NZ*4),covG=new THREE.BufferGeometry();
covG.setAttribute('position',new THREE.BufferAttribute(covP,3));covG.setAttribute('color',new THREE.BufferAttribute(covC,4));{const I=[];for(let j=0;j<JB.NZ-1;j++)for(let i=0;i<JB.NX-1;i++){const k=j*JB.NX+i;I.push(k,k+JB.NX,k+1,k+1,k+JB.NX,k+JB.NX+1);}covG.setIndex(I);}
const covM=new THREE.Mesh(covG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));covM.frustumCulled=false;pdG.add(covM);
const flagL=[new THREE.MeshBasicMaterial({color:0xff7a1a,side:THREE.DoubleSide}),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide})];let flagsG=null,wireG=null;
const mobO=[0,1,2].map(()=>{const g=new THREE.Group();box(.55,.6,1.1,mat.wool,0,.65,0,g).castShadow=true;box(.28,.32,.36,mat.dark,0,.85,-.7,g);box(.34,.4,.8,mat.dark,0,.18,0,g);g.visible=false;scene.add(g);return g;});
function padScene(){ // needs the hill country loaded, so it is built the first time it is wanted
 if(!wireG){for(let j=0;j<JB.NZ;j++)for(let i=0;i<JB.NX;i++){const k=(j*JB.NX+i)*3,x=JP.x0-JB.M+(i+.5)*JB.CS,z=JP.z0-JB.M+(j+.5)*JB.CS;covP[k]=x;covP[k+1]=relief(x,z)+.35;covP[k+2]=z;}covG.attributes.position.needsUpdate=true;
  const fm=M(0x6b5a44),line=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/10),P=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,y=relief(x,z);if(i%2===0){const p=box(.18,1.3,.18,fm,x,y+.6,z,pdG);p.castShadow=false;}for(const h of [.5,1.05])P.push([x,y+h,z]);}
    const V=[];for(let i=0;i<n;i++)for(const k of [0,1])V.push(...P[i*2+k],...P[i*2+2+k]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));pdG.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x4a4a44})));};
  line(JP.x0,JP.z0,JP.x1,JP.z0);line(JP.x1,JP.z0,JP.x1,JP.z1);line(JP.x1,JP.z1,JP.x0,JP.z1);line(JP.x0,JP.z1,JP.x0,JP.z0);
  for(const [x,z] of [[JP.x0,JP.z0],[JP.x1,JP.z0],[JP.x0,JP.z1],[JP.x1,JP.z1]])box(1.6,5,1.6,new THREE.MeshBasicMaterial({color:0xff5a1a}),x,relief(x,z)+2.5,z,pdG);
  wireG=new THREE.Group();scene.add(wireG);const V=[],ws=JB.W;for(const p of ws){box(.3,12,.3,mat.trunk||fm,p.x,p.y-5.5,p.z,wireG).castShadow=true;box(.2,.2,3,mat.trunk||fm,p.x,p.y+.1,p.z,wireG);}
  for(let i=0;i<ws.length-1;i++)for(const o of [-1.2,0,1.2])for(let q=0;q<10;q++)for(const u of [q/10,(q+1)/10])V.push(ws[i].x+(ws[i+1].x-ws[i].x)*u,JB.wireY(ws[i],ws[i+1],u),ws[i].z+(ws[i+1].z-ws[i].z)*u+o);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));wireG.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x23282c})));}
 if(flagsG)pdG.remove(flagsG);flagsG=new THREE.Group();pdG.add(flagsG);const sw=JB.OUT[JO.out].sw,n=Math.round((JP.x1-JP.x0)/sw);for(let i=0;i<n;i++)for(const z of [JP.z0-6,JP.z1+6]){const x=JP.x0+(i+.5)*sw,y=relief(x,z);box(.1,3.2,.1,mat.white||mat.wool,x,y+1.6,z,flagsG);const f=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),flagL[i%2]);f.position.set(x+1.3,y+2.6,z);flagsG.add(f);}
 mapBase=null;}
const covCol=v=>{const k=v/(JO.rate*JB.CS*JB.CS/1e4);return k<.08?[0,0,0,0]:k<.4?[.95,.85,.3,.35]:k<.7?[.75,.9,.35,.5]:k<1.35?[.2,.85,.45,.55]:k<1.7?[.2,.6,.95,.6]:[.55,.3,.95,.65];};
let covT=0,mapBase=null;
function covDraw(){for(let i=0;i<JB.C.length;i++)covC.set(covCol(JB.C[i]),i*4);covG.attributes.color.needsUpdate=true;}
// ---- the map: north up, paddock in the middle, coloured by how much has landed
const mapC=$('map'),mx2=mapC.getContext('2d'),mapI=document.createElement('canvas');mapI.width=JB.NX;mapI.height=JB.NZ;
function mapDraw(){const w=mapC.width,h=mapC.height,sx=w/(JB.NX*JB.CS),sz=h/(JB.NZ*JB.CS),X=x=>(x-JP.x0+JB.M)*sx,Z=z=>(z-JP.z0+JB.M)*sz,g=mapI.getContext('2d'),im=g.createImageData(JB.NX,JB.NZ);
 for(let i=0;i<JB.C.length;i++){const c=covCol(JB.C[i]);im.data.set([c[0]*255,c[1]*255,c[2]*255,c[3]?230:0],i*4);}g.putImageData(im,0,0);
 mx2.fillStyle='#22402c';mx2.fillRect(0,0,w,h);mx2.imageSmoothingEnabled=false;mx2.drawImage(mapI,0,0,w,h);mx2.strokeStyle='#ff7a1a';mx2.lineWidth=3;mx2.strokeRect(X(JP.x0),Z(JP.z0),(JP.x1-JP.x0)*sx,(JP.z1-JP.z0)*sz);
 if(JO.wires){mx2.strokeStyle='#fff';mx2.lineWidth=2;mx2.setLineDash([5,5]);mx2.beginPath();JB.W.forEach((p,i)=>i?mx2.lineTo(X(p.x),Z(p.z)):mx2.moveTo(X(p.x),Z(p.z)));mx2.stroke();mx2.setLineDash([]);}
 const G=JB.guide();mx2.strokeStyle='#fff';mx2.lineWidth=2;mx2.beginPath();mx2.moveTo(X(G.x),0);mx2.lineTo(X(G.x),h);mx2.stroke();
 const px=clamp(X(S.pos.x),9,w-9),pz=clamp(Z(S.pos.z),9,h-9);mx2.save();mx2.translate(px,pz);mx2.rotate((S.tel.hdg||0)*D);mx2.fillStyle='#ffd24a';mx2.strokeStyle='#000';mx2.lineWidth=2;mx2.beginPath();mx2.moveTo(0,-14);mx2.lineTo(9,10);mx2.lineTo(0,5);mx2.lineTo(-9,10);mx2.closePath();mx2.stroke();mx2.fill();mx2.restore();
 const o=Math.round(G.off),nr=S.pos.z>JP.z0-450&&S.pos.z<JP.z1+450&&Math.abs(S.pos.x-(JP.x0+JP.x1)/2)<400&&Math.abs(Math.cos((S.tel.hdg||0)*D))>.7;$('mapt').innerHTML=nr?`Line ${G.i+1} <b>${Math.abs(o)<2?'on it':(o<0?'◀ ':'')+Math.abs(o)+' m'+(o>0?' ▶':'')}</b>`:`${Math.round(JB.figures().done)}% covered`;}
// ---- low sun, high sun or cloud
const hemi=scene.children.find(o=>o.isHemisphereLight),SKYS={high:[0xa9d3ee,.62,.68,[60,140,50]],low:[0xf3d9ae,.78,.5,[-55,52,-135]],cloud:[0xaeb8bf,.12,.86,[40,150,20]]},glare=$('glare'),sunV=new THREE.Vector3();let skyNow='';
function sky(){const k=CFG.field==='topdress'?W.sky:'high';if(k!==skyNow){skyNow=k;const q=SKYS[k];scene.background.set(q[0]);scene.fog.color.set(q[0]);sun.intensity=q[1];hemi.intensity=q[2];}const q=SKYS[k][3];sun.position.set(S.pos.x+q[0],S.pos.y+q[1],S.pos.z+q[2]);sun.target.position.copy(S.pos);
 let o=0;if(k==='low'&&!DB&&$('menu').hidden){sunV.set(...q).normalize().multiplyScalar(4000).add(cam.position).project(cam);if(sunV.z<1){const e=Math.max(Math.abs(sunV.x),Math.abs(sunV.y));o=clamp(1.7-e*.9,0,.95);if(o>0){glare.style.background=`radial-gradient(circle at ${(sunV.x*.5+.5)*100}% ${(.5-sunV.y*.5)*100}%,rgba(255,250,225,.98) 0,rgba(255,240,190,.62) 9%,rgba(255,230,170,.28) 28%,rgba(255,225,160,0) 62%)`;}}}glare.style.opacity=o;}
// ---- starting
function jobStart(){if(!LES)setW();jobSet();thr=S.thr=0;JB.begin(true);JS.key=(LES?'':W.job)+'';padScene();covDraw();wreckKg=0;setFlap(0);S.thr=0;if(JO.build&&W.spd===0)S.wind.dir=180;}
function spreadBtn(){if(!jobOn()||DB||S.crashed||JS.dump)return;if(S.onGround){say('Spread once you are over the paddock.',2);return;}JB.spread();buzz([15]);}
function dumpBtn(){if(!jobOn()||DB||S.crashed)return;JB.dump();buzz([40]);}
const loadStep=d=>{CFG.bag=clamp(Math.round((CFG.bag+d)/50)*50,0,540);JO.load=CFG.bag;JO.load=CFG.bag;loadUI();save();};
// ---- calls
const jobCall={up:v=>v===1&&!LES?['Right turn for the paddock.','Orange posts mark the corners. Fly along the white line on the map, about 80 to 100 ft up, and press Spread just before the fence.']:0,empty:()=>['Hopper empty.','Turn back for the strip.'],hopempty:()=>['Hopper empty.','Back to the strip. Land uphill.'],dump:v=>['Dumping '+Math.round(v)+' kg.','She will want to pitch and climb as it goes.'],
 nearwire:()=>['Close to the wires!','They cross just past the far fence. Pull up as you cross it.'],sheep:()=>['Sheep on the strip.','Fly low over them to move them, then come round again.'],sheepoff:()=>['Sheep are clear.',''],short:()=>['Short of the pad.','Power up and taxi on to the loader.'],
 loaded:v=>[Math.round(v)+' kg aboard.',''],turn:()=>['Crew is swinging the tail round.',''],ready:()=>['Ready.','Brakes hold until you open the throttle.'],pad:()=>0,done:()=>0};
function jobWatch(dt){if(!jobOn()||S.crashed)return;for(const [k,v] of JS.ev.splice(0)){const c=jobCall[k]&&jobCall[k](v);
  if(k==='pad'){let A=null;if(LD){A=analyse(REC,LD.t,LD.wx,null);JS.lands.push(A.score);}const dm=S.dmg;JS.dmg=(dm.gL?1:0)+(dm.gR?1:0)+(dm.bent?1:0)+(dm.flap?1:0);stopT=0;if(!(JO.laps&&JS.lap>=JO.laps)&&!JS.done){LD=null;REC=[];recN=0;}
   JS.A=A;say(`<em>${A?A.score>=90?'Lovely landing.':A.score>=75?'Good landing.':A.score>=55?'Down safely.':'Rough one.':'On the pad.'}</em><small>${JS.put?(JS.inP/1000).toFixed(2)+' t on the paddock so far':'Loader is on its way'}</small>`,3);
   if(JO.laps&&JS.lap>=JO.laps&&!JS.done){JS.done=true;JS.ph='end';JS.park=true;JS.endT=.6;}}
  else if(k==='done')JS.endT=.6;else if(c)say(`<em>${c[0]}</em>${c[1]?`<small>${c[1]}</small>`:''}`,k==='up'?7:3.2);if(/empty|dump|wire/.test(k))buzz([25,40,25]);}
 if(JS.endT>0&&(JS.endT-=dt)<=0)openDeb();}
// ---- score card
function jobCard(crash){if(!jobOn()||!JS.run)return null;const f=JB.figures(),o=[],add=(label,val,k,w,tip)=>o.push({label,val,k:clamp(k,0,1),w,tip,ok:k>=.7}),land=JS.lands.length?JS.lands.reduce((a,b)=>a+b,0)/JS.lands.length:0,put=JS.put>5;
 if(put){add('Tonnes an hour',f.tph.toFixed(1),f.tph/4.2,24,'Shorter turns and heavier loads. Every lap costs the same time whether the hopper is full or not.');
  add('Evenness (CV)',Math.round(f.cv)+'%',1-(f.cv-22)/50,20,'Sit on the white line and hold your height. Gaps and overlaps between runs do most of the harm.');
  add('Landed outside',Math.round(f.out)+'%',1-(f.out-5)/20,14,'Start and stop about 25 m before each fence, because it carries forward. In wind, shift your line upwind.');
  if(JO.tgt)add('Paddock missed',Math.round(f.miss)+'%',1-(f.miss-18)/45,12,'Work across the lines in order and use the map to find what is left.');}
 add('Landings',JS.lands.length?`${Math.round(land)} average`:'none',land/100,20,'Match the slope with the nose as you arrive, then power up to the pad.');add('Aircraft',crash?'wrecked':JS.dmg?'damaged':'no damage',crash?0:JS.dmg?.4:1,10,'It has to fly again tomorrow.');if(JS.dumped>5)add('Dumped',Math.round(JS.dumped)+' kg',1-JS.dumped/200,6,'Dumping saves the aircraft. Carry a little less next time.');
 let s=0,n=0;for(const q of o){s+=q.k*q.w;n+=q.w;}return{o,f,land,tot:Math.min(Math.round(s/n*100),crash?20:100)};}
// ---- drawing, each frame
const tl=new THREE.Vector3();let boom=null;
function jobDraw(dt){const on=CFG.field==='topdress',jb=jobOn()&&on;pdG.visible=jb;if(wireG)wireG.visible=jb&&!!JO.wires;const m=JB.mob();mobO.forEach((g,i)=>{g.visible=jb&&!!m&&!!JO.sheep;if(g.visible){g.position.set(m[i][0],relief(m[i][0],m[i][1]),m[i][1]);g.rotation.y=m[i][5];}});
 if(on&&fieldG&&fieldG.truck){const t=fieldG.truck;if(!boom){boom=new THREE.Group();boom.position.set(0,2.3,-1.2);t.add(boom);box(.18,.18,4.2,mat.steel,.7,.5,-2.1,boom);box(.18,.18,4.2,mat.steel,-.7,.5,-2.1,boom);boom.tip=new THREE.Group();boom.tip.position.set(0,.45,-4.3);boom.add(boom.tip);box(1.8,.9,1.1,mat.truck,0,0,0,boom.tip);}
  const k=jb?JS.truck:0,e=k*k*(3-2*k);if(k>0){const y=JS.yaw,c=Math.cos(y),s=Math.sin(y),lx=2.95,lz=5.1;tl.set(JS.tx+lx*c+lz*s,0,JS.tz-lx*s+lz*c);const x=14.6+(tl.x-14.6)*e,z=-268+(tl.z+268)*e;t.position.set(x,relief(x,z),z);t.rotation.y=.5+(((y+.52-.5)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI)*e;}else{t.position.set(14.6,relief(14.6,-268),-268);t.rotation.y=.5;}
  boom.rotation.x=JS.ph==='load'&&jb?.12:0;boom.tip.rotation.x+=((JS.ph==='load'&&jb?-1.1:0)-boom.tip.rotation.x)*Math.min(1,dt*3);}
 $('padb').hidden=!(jb&&!DB&&$('menu').hidden&&/truck|load/.test(JS.ph));$('pb-v').textContent=Math.round(CFG.bag)+' kg';const fly=jb&&!S.crashed;$('spr').hidden=$('dmp').hidden=!fly;$('spr').classList.toggle('on',!!JS.on);$('dmp').classList.toggle('on',!!JS.dump);$('dmp').disabled=!(S.hop>0);
 const mp=fly&&JS.ph==='fly'&&!S.onGround&&(S.pos.z>JP.z0-450&&S.pos.x<-60||S.pos.z>40)&&!DB&&$('menu').hidden&&JO.load+JS.put>0;$('mapw').hidden=!mp;document.body.classList.toggle('mapon',mp);if((covT-=dt)<=0){covT=.25;if(jb&&!DB&&(mp||JS.put!==wreckKg)){covDraw();wreckKg=JS.put;}if(mp)mapDraw();}
 if(jb&&!DB){$('h-hop').textContent=`hopper ${Math.round(S.hop||0)} kg`;$('h-hop').className=JS.dump?'bad':'';$('h-eng').textContent='Lycoming O-540 · '+Math.round(sim.AC.mass)+' kg';const t=JO.mins?Math.max(0,JO.mins*60-JS.t):JS.t;$('h-job').textContent=JS.on?`${Math.round(JS.rateNow)} kg/ha${JS.rateNow<JO.rate*.93?' (gate full)':''}`:`lap ${Math.max(1,JS.lap)} · ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} · ${(JS.inP/1000).toFixed(2)} t`;
  const k=Math.round(S.wind.spd*1.944);$('h-wind').textContent=k?String(Math.round(S.wind.dir/10)*10||360).padStart(3,'0')+'/'+k:'calm';}else{$('h-hop').textContent='';$('h-job').textContent='';}}
