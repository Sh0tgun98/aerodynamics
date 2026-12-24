// ---------- ZK-BKA: PA-18A-150, shape from the owner's manual three-view, paint and panel from the owner's photos (z=0 is the wing leading edge) ----------
let gauges=[];
const lerpTab=(t,v)=>{if(v<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(v<=t[i][0]){const [a,b]=t[i-1],[c,d]=t[i];return b+(d-b)*(v-a)/(c-a);}return t[t.length-1][1];};
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
const ASIT=[[0,0],[40,35],[60,62],[80,90],[100,127],[120,180],[140,235],[160,282],[180,330]],TACHT=[[0,205],[5,250],[10,298],[15,340],[20,380],[25,420],[30,455],[35,510]],VSIT=[[-4,132],[-2,180],[-0.5,232],[0,270],[0.5,308],[2,360],[4,408]];
const PNL={w:0.74,top:0.482,h:0.265,z:-0.36,X:x=>(x+0.37)/0.74*1200,Y:y=>(0.482-y)/0.265*430};
let cubTex=null;
function cubTextures(){if(cubTex)return cubTex;const red='#c8262c',blue='#2f7fc4';
 // side decal, drawn in airframe metres; dir=1 is the right side (nose to the right)
 const side=dir=>canvasTex(2048,320,(g,W,H)=>{const z0=-1.32,z1=4.95,sx=W/(z1-z0),y1=0.55,sy=H/1.0,X=z=>dir>0?(z1-z)*sx:(z-z0)*sx,Y=y=>(y1-y)*sy,poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([z,y],i)=>i?g.lineTo(X(z),Y(y)):g.moveTo(X(z),Y(y)));g.fill();};
  poly([[-1.22,0.17],[-1.08,0.225],[-0.55,0.262],[-0.55,0.125],[-1.0,0.115]],red);
  poly([[-0.55,0.262],[2.5,0.235],[2.5,0.215],[-0.55,0.208]],red);poly([[-0.55,0.178],[2.0,0.195],[2.0,0.185],[-0.55,0.128]],red);
  poly([[3.5,0.235],[4.55,0.265],[4.55,0.255],[3.5,0.215]],red);
  g.font='900 '+0.40*sy+'px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='#3a1216';g.fillStyle=red;g.save();g.translate(X(3.0),Y(0.215));g.scale(sx/sy*0.86,1);g.strokeText('BKA',0,0);g.fillText('BKA',0,0);g.restore();});
 const panel=canvasTex(1200,430,(g,W,H)=>{g.fillStyle='#15181b';g.fillRect(0,0,W,H);const X=PNL.X,Y=PNL.Y,k=1200/0.74;
  g.strokeStyle='#2c3136';g.lineWidth=3;for(const x of[-0.168,-0.063,0.064]){g.beginPath();g.moveTo(X(x),40);g.lineTo(X(x),H);g.stroke();}
  g.textAlign='center';g.textBaseline='middle';const T=(s,x,y,px,c='#e9e6da',w=800)=>{g.fillStyle=c;g.font=`${w} ${px}px Arial, sans-serif`;g.fillText(s,x,y);};
  const dial=(x,y,r)=>{const cx=X(x),cy=Y(y),R=r*k;g.fillStyle='#8d9398';g.beginPath();g.arc(cx,cy,R*1.08,0,7);g.fill();g.fillStyle='#0b0d0f';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
   return{cx,cy,R,at:(a,q)=>[cx+Math.sin(a*D)*R*q,cy-Math.cos(a*D)*R*q],tick(a,q0,q1,w,c='#e9e6da'){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...this.at(a,q0));g.lineTo(...this.at(a,q1));g.stroke();},arc(a0,a1,c){g.strokeStyle=c;g.lineWidth=R*0.07;g.beginPath();g.arc(cx,cy,R*0.95,(a0-90)*D,(a1-90)*D);g.stroke();}};};
  let d=dial(-0.2225,0.2975,0.041);d.arc(lerpTab(ASIT,47),lerpTab(ASIT,121),'#3aa35a');d.arc(lerpTab(ASIT,121),lerpTab(ASIT,153),'#d8b53a');for(let v=40;v<=180;v+=10)d.tick(lerpTab(ASIT,v),0.78,0.9,v%20?2:4);d.tick(lerpTab(ASIT,153),0.7,1,5,'#e0392b');for(let v=40;v<=180;v+=20)T(v,...d.at(lerpTab(ASIT,v),0.6),17);T('MPH',d.cx,d.cy-d.R*0.3,11);
  d=dial(-0.1175,0.3735,0.041);d.arc(lerpTab(TACHT,20),lerpTab(TACHT,27),'#3aa35a');for(let v=0;v<=35;v++)d.tick(lerpTab(TACHT,v),v%5?0.84:0.76,0.92,v%5?1.5:4);for(let v=0;v<=35;v+=5)T(v,...d.at(lerpTab(TACHT,v),0.6),18);d.tick(lerpTab(TACHT,27),0.7,1,5,'#e0392b');T('RPM ×100',d.cx,d.cy+d.R*0.3,10);
  d=dial(-0.111,0.2735,0.043);for(let v=0;v<50;v++)d.tick(v*7.2,v%5?0.85:0.76,0.93,v%5?1.5:4);for(let v=0;v<10;v++)T(v,...d.at(v*36,0.62),20);T('ALT',d.cx,d.cy-d.R*0.3,11);
  d=dial(0.109,0.2975,0.043);for(const v of[-4,-3,-2,-1,-0.5,0,0.5,1,2,3,4])d.tick(lerpTab(VSIT,v),0.78,0.93,3);for(const [v,s] of[[0,'0'],[0.5,'5'],[2,'2'],[4,'4'],[-0.5,'5'],[-2,'2'],[-4,'4']])T(s,...d.at(lerpTab(VSIT,v),0.6),18);T('CLIMB',d.cx+d.R*0.1,d.cy-d.R*0.25,11);
  d=dial(0,0.375,0.043);for(let v=0;v<=12;v++)d.tick(-60+v*10,0.74,0.86,v%4?2:4);for(let v=0;v<=3;v++)T(v,...d.at(-60+v*40,0.56),16);T('CYL TEMP',d.cx,d.cy+d.R*0.35,11);
  d=dial(0,0.28,0.043);T('L',...d.at(-48,0.62),16);T('R',...d.at(48,0.62),16);g.fillStyle='#d9d5c5';g.fillRect(d.cx-32,d.cy-d.R*0.62-11,64,22);T('INOP',d.cx,d.cy-d.R*0.62,18,'#14171a',900);g.fillStyle='#c9c4ae';g.fillRect(d.cx-46,d.cy+4,92,22);T('2 MIN TURN',d.cx,d.cy+d.R*0.66,11);
  d=dial(0.23,0.2975,0.043);for(let v=0;v<=5;v++){d.tick(-75+v*30,0.76,0.9,3);d.tick(105+v*30,0.76,0.9,3);}T('OIL PRESS',d.cx,d.cy-d.R*0.3,10);T('OIL TEMP',d.cx,d.cy+d.R*0.36,10);d.tick(45,0,0.68,4,'#e9d98a');d.tick(165,0,0.68,4,'#e9d98a');
  // CO spot card, ELT switch, hour meter, placards
  g.fillStyle='#f1f0ea';g.fillRect(X(0.0965)-48,Y(0.375)-52,96,100);g.fillStyle='#d98a2b';g.beginPath();g.arc(X(0.0965),Y(0.375)+18,17,0,7);g.fill();T('CO DETECTOR',X(0.0965),Y(0.375)-26,11,'#2a4f80');
  g.fillStyle='#050607';g.beginPath();g.arc(X(0.1685),Y(0.3785),50,0,7);g.fill();g.fillStyle='#e8742a';g.fillRect(X(0.1685)-13,Y(0.3785)-16,30,36);T('ELT',X(0.1685),Y(0.3785)-32,13);
  g.fillStyle='#05080a';g.fillRect(X(-0.2325)-36,Y(0.36)-22,72,44);T('0 1 5 3 0',X(-0.2325),Y(0.36)+5,11);T('HOURS',X(-0.2325),Y(0.36)-11,9);
  const tag=(s,x,y,w,c='#ddd9cb',f='#14171a')=>{g.fillStyle=c;g.fillRect(X(x)-w/2,Y(y)-11,w,22);T(s,X(x),Y(y),13,f,800);};tag('STARTER',-0.294,0.298,78,'#efe9dd','#b3262c');tag('MIXTURE',-0.298,0.281,78,'#55604e','#e6e2d2');tag('TOW RELEASE',-0.2225,0.2315,104,'#0c0e10','#e9e6da');tag('NO SMOKING',0.107,0.2335,100,'#0c0e10','#e9e6da');tag('ZK-BKA',0.243,0.2315,82,'#55604e','#e6e2d2');tag('CABIN VENT',0.168,0.279,84,'#55604e','#e6e2d2');});
 return cubTex={R:side(1),L:side(-1),panel};}
function cubModel({add,part,piv,tube,blade,A,E}){
 const W=A.W,b2=W.span/2,ch=y=>W.cr+(W.ct-W.cr)*y/b2,wy=0.86,dih=1*D,RED=0xc8262c,WH=0xf4f3ef,BL=0x24408e,GY=0xc9ccce,tx=cubTextures();gauges=[];
 // stations: z, half width, top, shoulder drops, bottom of glazing, bottom
 const F=[[-1.32,0.21,0.36,0.02,0.08,0.22,0.02],[-1.26,0.35,0.40,0.03,0.11,0.22,-0.12],[-1.08,0.40,0.43,0.035,0.13,0.23,-0.18],[-0.56,0.41,0.49,0.04,0.16,0.27,-0.27],[-0.42,0.40,0.505,0.035,0.13,0.30,-0.30],
  [0.02,0.375,0.90,0.012,0.04,0.31,-0.355],[0.15,0.37,0.965,0.01,0.05,0.31,-0.37],[0.60,0.365,0.98,0.01,0.05,0.31,-0.375],[1.15,0.35,0.925,0.01,0.05,0.33,-0.305],[1.50,0.335,0.835,0.015,0.06,0.38,-0.26],[2.60,0.26,0.735,0.02,0.07,0.42,-0.115],[4.06,0.115,0.665,0.02,0.06,0.45,0.075],[4.90,0.03,0.60,0.01,0.03,0.48,0.185]];
 const ring=([z,w,t,a,b,be,bo])=>{const h=[[0,t],[w*0.55,t-a],[w*0.93,t-b],[w,be],[w,(be+bo)/2],[w,bo+0.08],[w*0.85,bo]],f=([x,y])=>[x,y,z];return[...h.map(f),f([0,bo]),...h.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map(ring),band=j=>j<7?j:13-j,glass=(i,b)=>i===4?b<=2:i>=5&&i<=8&&b===2&&i<=8;
 const paint=(i,b)=>i<=3&&b<=1?(i===0?WH:RED):i===3&&b<=1?0x2b3550:i>=6&&i<=8&&b<=1?BL:WH;
 const sk=add(loftTris(rings,(i,j)=>glass(i,band(j))?null:paint(i,band(j))));acInAdd(new THREE.Mesh(sk.geometry,innerM));
 acInAdd(soup(loftTris(rings,(i,j)=>glass(i,band(j))?0xffffff:null,false),glassM));
 // side decals follow the skin
 for(const s of[1,-1]){const P=[],U=[],z0=-1.32,z1=4.95,v=y=>1-(0.55-y)/1.0,u=z=>s>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0);for(let i=0;i<F.length-1;i++){const a=F[i],b=F[i+1],q=[[a,a[5]],[a,a[6]+0.08],[b,b[6]+0.08],[b,b[5]]].map(([f,y])=>[s*(f[1]+0.005),y,f[0]]);for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){P.push(...q[k]);U.push(u(q[k][2]),v(q[k][1]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();acInAdd(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:s>0?tx.R:tx.L,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}
 // cabin tubes, windscreen brace
 const R=(i,j)=>rings[i][j];for(const [a,b] of[[2,3],[12,11]]){for(const i of[4,5,6,7,8]){tube(R(i,b),R(i+1,b),0.011,mat.dark);if(i>4)tube(R(i,a),R(i+1,a),0.011,mat.dark);}tube(R(4,b),R(5,a),0.012,mat.dark);tube(R(8,a),R(8,b),0.011,mat.dark);tube(R(6,a),R(6,b),0.011,mat.dark);const s=a===2?1:-1;
  tube([0,0.478,-0.375],[s*0.335,0.90,0.0],0.0125,mat.dark);tube([s*0.37,0.31,-0.02],[s*0.345,0.90,0.02],0.012,mat.metal);}
 tube(R(5,2),R(5,12),0.011,mat.dark);tube(R(9,2),R(9,12),0.011,mat.dark);
 // nose bowl, intake, exhaust, prop
 for(const s of[-1,1])part(0.13,0.10,0.02,mat.dark,s*0.19,0.21,-1.315);part(0.20,0.10,0.24,mat.white,0,-0.20,-1.02);part(0.13,0.055,0.02,mat.dark,0,-0.20,-1.145);tube([0.16,-0.22,-0.75],[0.17,-0.38,-0.62],0.028,mat.metal);
 // wings: USA 35B-ish section to the hinge line, rounded tips
 const cc=0.80,inc=1.2*D,sec=(x,c,le,k,aft=cc*c)=>[...AF,...AFb].map(([u,v])=>[x,v*1.62*(c/1.6)*k,le+u/0.78*(aft-le)]),te=k=>ch(b2-0.86)*(0.42+0.58*eT(k)),tip=b2-0.86,eT=q=>Math.sqrt(Math.max(0,1-q*q));
 for(const s of[-1,1]){const pd=piv(0,wy,0),pin=new THREE.Group();pd.rotation.z=s*dih;pd.add(pin);pin.rotation.x=inc;if(s<0)wingL=pd;else wingR=pd;const x0=0.36,q=[[x0,0,1]];for(const k of[0,0.35,0.6,0.8,0.92,0.985])q.push([tip+0.86*k,ch(tip)*0.42*(1-eT(k)),0.35+0.65*eT(k),Math.min(cc*ch(tip),te(k))]);
  add(loftTris(q.map(([x,l,k,a])=>sec(s*x,ch(x),l,k,a)),()=>WH),pin);
  for(let x=x0+0.32;x<tip;x+=0.32)add(loftTris([sec(s*(x-0.012),ch(x),0,1.03),sec(s*(x+0.012),ch(x),0,1.03)],()=>GY),pin);
  // the fixed trailing edge outside the aileron
  {const o=[];for(const k of[0,0.25,0.45,0.6,0.72,0.8,0.92,0.985])o.push([tip+0.86*k,te(k)]);add(plate([[tip,te(0.985)],...o],0.03,(x,z,t)=>[s*x,0.012+t,z],WH),pin);}
  const surf=(ya,yb)=>{const za=cc*ch(ya),zb=cc*ch(yb),o=piv(s*ya,0.012,za,pin);o.rotation.y=-s*Math.atan((zb-za)/(yb-ya));const L=Math.hypot(yb-ya,zb-za),h=new THREE.Group();o.add(h);const r=(x,c)=>[[x,0.036,0.01],[x,-0.028,0.01],[x,-0.012,c*(1-cc)*0.98],[x,-0.002,c*(1-cc)*0.98]];add(loftTris([r(0,ch(ya)),r(s*L,ch(yb))],()=>WH),h);return h;};
  const fl=surf(0.45,2.04),ai=surf(2.06,tip-0.01);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  // V struts to the bottom longeron, jury struts
  const Wy=x=>wy-0.055+x*Math.tan(dih),lo=[s*0.375,-0.35,0.60],f=[s*3.25,Wy(3.25),0.27],r=[s*3.25,Wy(3.25)-0.01,1.06];blade(lo,f,0.075,0.03,WH);blade([lo[0],lo[1],lo[2]+0.04],r,0.065,0.028,WH);
  const t=0.49,m=p=>p.map((v,i)=>lo[i]+(v-lo[i])*t),jf=m(f),jr=m(r),jx=Math.abs(jf[0]);tube(jf,[jf[0],Wy(jx),jf[2]],0.011,mat.metal);tube(jr,[jr[0],Wy(jx),jr[2]],0.011,mat.metal);tube(jf,jr,0.011,mat.metal);
  // main gear: hinged vee, bungee strut to the centre cabane, big tyres
  const gp=piv(s*0.35,-0.36,0.06),gi=new THREE.Group();gi.position.set(-s*0.35,0.36,-0.06);gp.add(gi);if(s<0)legL=gp;else legR=gp;const AX=A.plane.ax,TY=A.plane.tyre,ay=AX[1],wx=AX[0],ax=[s*(wx-0.121),ay,0.063],lt=CFG.cgear==='lt',dy=-0.845-ay;
  tube([s*0.36,-0.345,0.02],ax,0.021,mat.white,gi);tube([s*0.36,-0.37,0.60],ax,0.019,mat.white,gi);tube([s*0.02,-0.585-dy*0.5,0.06],ax,0.014,mat.metal,gi);
  if(lt){const a=[s*0.06,-0.60-dy*0.5,0.06],b=[s*(wx-0.24),ay+0.055,0.062],q=k=>a.map((v,i)=>v+(b[i]-v)*k);tube(q(0.02),q(0.98),0.015,mat.metal,gi);tube(q(0.08),q(0.60),0.031,mat.dark,gi);tube(q(0.14),q(0.17),0.036,mat.red,gi);tube(q(0.56),q(0.59),0.036,mat.red,gi);const o=q(0.18),e=q(0.48);tube([o[0],o[1]+0.055,o[2]+0.02],[e[0],e[1]+0.055,e[2]+0.02],0.020,mat.metal,gi);tube([s*0.33,-0.37,0.05],[0,-0.62-dy*0.5,0.06],0.014,mat.white);tube([s*0.33,-0.37,0.58],[0,-0.62-dy*0.5,0.06],0.010,mat.white);}
  else{tube([s*0.20,-0.645-dy*0.7,0.06],[s*0.46,-0.735-dy*0.85,0.061],0.034,mat.white,gi);tube([s*0.33,-0.37,0.05],[0,-0.59-dy*0.5,0.06],0.012,mat.white);}
  const cyl=(rr,w,mm,x)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,18),mm);o.rotation.z=Math.PI/2;o.position.set(s*x,ay,0.063);o.castShadow=true;gi.add(o);};
  if(TY.d<0.6){cyl(0.275,0.15,mat.tyre,wx);cyl(0.24,0.21,mat.tyre,wx);cyl(0.10,0.215,mat.metal,wx);}
  else balloon(gi,s*wx,ay,0.063,TY.d/2,TY.w);
  // tailplane and brace wires
  add(plate([[0.03,4.06],[0.45,4.10],[0.9,4.22],[1.33,4.44],[1.33,4.755],[0.03,4.755]],0.04,(x,z,t)=>[s*x,0.57+t,z],WH));tube([s*0.95,0.59,4.70],[0.0,1.12,4.86],0.005,mat.metal);tube([s*0.95,0.55,4.70],[s*0.03,0.21,4.80],0.005,mat.metal);tube([s*0.8,0.59,4.28],[0,0.95,4.45],0.005,mat.metal);}
 elev=piv(0,0.57,4.76);for(const s of[-1,1]){const m=(x,z,t)=>[s*x,t,z];add(plate([[0.05,0.005],[1.335,0.005],[1.335,0.36],[1.0,0.47],[0.6,0.50],[0.28,0.42],[0.08,0.12]],0.034,m,WH),elev);add(plate([[1.337,-0.30],[1.5,-0.17],[1.6,0.02],[1.58,0.16],[1.337,0.36]],0.034,m,WH),elev);}
 const zy=(z,y,t)=>[t,y,z];add(plate([[4.08,0.66],[4.59,1.315],[4.905,1.315],[4.905,0.55],[4.3,0.6]],0.045,zy,WH));
 add(plate([[4.53,0.80],[4.80,1.24],[4.87,1.24],[4.62,0.80]],0.050,zy,RED));add(plate([[4.66,0.80],[4.87,1.14],[4.87,0.98],[4.76,0.80]],0.050,zy,0x2f7fc4)); // tail stripes, simplified
 rud=piv(0,0,4.912);add(plate([[0,0.18],[0,1.325],[0.22,1.46],[0.37,1.2],[0.50,0.75],[0.50,0.5],[0.35,0.27],[0.1,0.17]],0.038,zy,WH),rud);add(plate([[-0.30,1.327],[-0.16,1.52],[-0.02,1.61],[0.1,1.58],[0.22,1.46],[0.22,1.327]],0.038,zy,WH),rud);
 for(const o of[-0.012,0.012])tube([o*2,0.18,4.70],[0,0.03,5.06],0.012,mat.dark);tw=piv(0,0.02,5.08);if(CFG.tws==='big')bigTail(tube,tw,-0.06,0.10,0.06);else{const o=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.10,0.065,14),mat.tyre);o.rotation.z=Math.PI/2;o.position.set(0,-0.06,0.06);o.castShadow=true;tw.add(o);for(const s of[-1,1])tube([s*0.042,0.01,-0.01],[s*0.042,-0.06,0.06],0.009,mat.metal,tw);}
 prop=piv(0,0.24,-1.40);{const sp=new THREE.Mesh(new THREE.ConeGeometry(0.155,0.33,16),mat.white);sp.rotation.x=-Math.PI/2;sp.position.z=-0.10;prop.add(sp);}
 blades=new THREE.Group();prop.add(blades);const Rp=E.D/2;for(let i=0;i<2;i++){const b=new THREE.Group();b.rotation.z=i*Math.PI;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);add(loftTris([q(0.10,0.05,0.022,0.9),q(Rp*0.45,0.075,0.013,0.5),q(Rp*0.88,0.062,0.008,0.28),q(Rp*0.9,0.061,0.008,0.28),q(Rp,0.04,0.005,0.24)],k=>k<2?0x33383e:0xe3c23c),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,28),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 // ---- cockpit: arched panel, live gauges
 {const sh=new THREE.Shape(),n=20;sh.moveTo(-0.365,0.217);for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);sh.lineTo(0.365*Math.cos(a),0.265+0.213*Math.pow(Math.sin(a),0.75));}sh.lineTo(0.365,0.217);const g=new THREE.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,PNL.X(p.getX(i))/1200,1-PNL.Y(p.getY(i))/430);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx.panel,emissive:0x0c0d0f,side:THREE.DoubleSide}));m.position.z=PNL.z;acInAdd(m);}
 const need=(x,y,L,w,f,c=mat.dial)=>{const n=new THREE.Group();n.position.set(x,y,PNL.z+0.004+w*0.2);acInAdd(n);box(w,L*1.2,0.0008,c,0,L*0.4,0,n);gauges.push(()=>{n.rotation.z=-f()*D;});return n;};
 need(-0.2225,0.2975,0.030,0.0022,()=>lerpTab(ASIT,(S.tel.ias||0)*2.237));need(-0.1175,0.3735,0.030,0.0022,()=>lerpTab(TACHT,S.rpm/100));
 const altf=()=>Math.max(0,S.pos.y-A.h0)*3.281;need(-0.111,0.2735,0.018,0.0042,()=>altf()/10000*360);need(-0.111,0.2735,0.033,0.002,()=>altf()/1000*360);
 need(0.109,0.2975,0.030,0.0022,()=>lerpTab(VSIT,clamp(S.vel.y*0.19685,-4,4)));need(0,0.375,0.030,0.002,()=>S.rpm>300?8+S.thrEff*22:-60);
 {const b=new THREE.Mesh(new THREE.CircleGeometry(0.0052,12),mat.dark);b.position.set(0,0.2715,PNL.z+0.003);acInAdd(b);gauges.push(()=>{b.position.x=clamp(S.tel.ball||0,-1,1)*0.022;});}
 for(const [x,y,c,r] of[[-0.3175,0.247,mat.red,0.013],[0.182,0.2165,mat.dark,0.013],[-0.297,0.318,mat.metal,0.011]]){const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),c);o.position.set(x,y,PNL.z+0.035);acInAdd(o);tube([x,y,PNL.z],[x,y,PNL.z+0.03],0.004,mat.metal);}
 part(0.19,0.05,0.12,mat.dark,0,0.19,PNL.z-0.02);part(0.20,0.045,0.12,mat.dark,0.24,0.185,PNL.z-0.02);
 part(0.76,0.50,0.02,mat.dark,0,-0.03,-0.55);part(0.70,0.02,1.9,mat.dark,0,-0.30,0.40);
 // seats, sticks, people
 for(const z of[0.28,0.94]){part(0.44,0.07,0.42,mat.dark,0,-0.05,z);const b=part(0.42,0.52,0.06,mat.dark,0,0.20,z+0.24);b.rotation.x=0.16;const k=piv(0,-0.34,z-0.30);tube([0,0,0],[0,0.40,0.03],0.011,mat.dark,k);part(0.035,0.11,0.035,mat.tyre,0,0.44,0.033,k);sticks.push(k);}
 tube([-0.33,0.18,-0.10],[-0.33,0.18,0.55],0.007,mat.metal);{const o=new THREE.Mesh(new THREE.SphereGeometry(0.018,10,8),mat.dark);o.position.set(-0.32,0.20,0.0);acInAdd(o);gauges.push(()=>{o.position.z=0.06-S.thrEff*0.14;});}
 if(CFG.bag>0)part(0.45,0.10+CFG.bag*0.006,0.28,mat.sock,0,-0.08,1.42);
 head=new THREE.Group();acInAdd(head);
 for(const [z,m,sh] of[[0.28,CFG.pilot,mat.shirt],[0.94,CFG.pax,mat.shirt2]])if(m>0){const g=piv(0,0.02,z+0.10,head),k=0.85+m/85*0.15;part(0.36*k,0.44,0.20*k,sh,0,0.24,0,g);part(0.30*k,0.13,0.42,mat.cabin,0,0.03,-0.25,g);for(const s of[-1,1])tube([s*0.18*k,0.40,0],[s*0.06,0.12,-0.34],0.04,sh,g);
  const h=new THREE.Mesh(new THREE.IcosahedronGeometry(0.11,1),mat.skin);h.position.set(0,0.62,-0.02);g.add(h);const c=new THREE.Mesh(new THREE.TorusGeometry(0.115,0.018,5,12,Math.PI),mat.dark);c.position.set(0,0.62,-0.02);g.add(c);for(const s of[-1,1])part(0.04,0.09,0.07,mat.dark,s*0.115,0.61,-0.02,g);}
}
const acInAdd=o=>{acIn.add(o);return o;};
