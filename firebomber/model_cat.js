// ---------- ZK-PAW: SkyReach BushCat taildragger, shape from the maintenance manual drawing, paint and panel from photos (z=0 is the wing leading edge) ----------
const KTT=[[0,0],[40,42],[50,64],[60,90],[70,116],[80,152],[90,196],[100,240],[110,276],[120,318],[130,345]];
const CPN={w:1.08,x0:-0.54,top:0.335,h:0.42,z:-0.10,X:x=>(x+0.54)/1.08*1200,Y:y=>(0.335-y)/0.42*467};
let catTex=null;
function catTextures(){if(catTex)return catTex;
 const side=dir=>canvasTex(2048,410,(g,W,H)=>{const z0=0.8,z1=3.9,sx=W/(z1-z0),y1=0.36,sy=H/0.8,X=z=>dir>0?(z1-z)*sx:(z-z0)*sx,Y=y=>(y1-y)*sy;
  g.fillStyle='#2d86c6';g.beginPath();g.moveTo(X(0.8),Y(-0.5));g.lineTo(X(0.8),Y(-0.42));g.bezierCurveTo(X(1.1),Y(-0.16),X(1.5),Y(0.0),X(2.0),Y(0.02));g.lineTo(X(2.0),Y(0.085));g.lineTo(X(3.9),Y(0.225));g.lineTo(X(3.9),Y(-0.5));g.fill();
  g.fillStyle='#14171c';g.save();g.translate(X(2.62),Y(-0.02));g.rotate((dir>0?1:-1)*0.075);g.scale(sx/sy*0.98,1);g.font='900 '+0.36*sy+'px Arial, Helvetica, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('PAW',0,0);g.restore();
  // paw print
  const px=X(2.60),py=Y(0.225),u=sy*0.040,el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(px+x*u*sx/sy,py+y*u,a*u*sx/sy,b*u,r,0,7);g.fill();};el(0,0.55,0.85,0.68);el(-1.05,-0.25,0.33,0.48,-0.4);el(-0.38,-0.95,0.33,0.5,-0.1);el(0.38,-0.95,0.33,0.5,0.1);el(1.05,-0.25,0.33,0.48,0.4);});
 const panel=canvasTex(1200,467,(g,W,H)=>{const X=CPN.X,Y=CPN.Y,k=1200/1.08;g.fillStyle='#17191c';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';const T=(s,x,y,px,c='#e9e6da',w=800)=>{g.fillStyle=c;g.font=`${w} ${px}px Arial, sans-serif`;g.fillText(s,x,y);},circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r*k,0,7);g.fill();};
  // EFIS surround, soft keys, knobs
  g.fillStyle='#24272b';g.fillRect(X(-0.365),Y(0.262),0.335*k,0.272*k);g.fillStyle='#d9d6c8';for(let i=0;i<11;i++)g.fillRect(X(-0.345)+i*27,Y(0.022),22,20);for(let i=0;i<5;i++)circ(-0.046,0.225-i*0.043,0.0115,'#0a0b0c');
  // standby airspeed, knots
  {const cx=X(0.095),cy=Y(0.115),R=0.047*k,at=(a,q)=>[cx+Math.sin(a*D)*R*q,cy-Math.cos(a*D)*R*q],arc=(a,b,c,q)=>{g.strokeStyle=c;g.lineWidth=R*0.07;g.beginPath();g.arc(cx,cy,R*q,(lerpTab(KTT,a)-90)*D,(lerpTab(KTT,b)-90)*D);g.stroke();};
   g.fillStyle='#08090a';g.fillRect(cx-R*1.12,cy-R*1.12,R*2.24,R*2.24);g.fillStyle='#8d9398';g.beginPath();g.arc(cx,cy,R*1.05,0,7);g.fill();g.fillStyle='#0d0f10';g.beginPath();g.arc(cx,cy,R,0,7);g.fill();arc(35,70,'#efefe8',0.86);arc(42,91,'#39a559',0.95);arc(91,109,'#dcb93a',0.95);
   for(let v=30;v<=130;v+=5){g.strokeStyle='#e9e6da';g.lineWidth=v%10?1.5:3;g.beginPath();g.moveTo(...at(lerpTab(KTT,v),v%10?0.86:0.78));g.lineTo(...at(lerpTab(KTT,v),0.93));g.stroke();}g.strokeStyle='#e0392b';g.lineWidth=4;g.beginPath();g.moveTo(...at(lerpTab(KTT,109),0.72));g.lineTo(...at(lerpTab(KTT,109),1));g.stroke();for(let v=40;v<=120;v+=10)T(v,...at(lerpTab(KTT,v),0.6),13);T('KNOTS',cx,cy-R*0.28,9);}
  // slip ball, radio, transponder, vent, lamp, switches, placards
  circ(0.085,0.245,0.034,'#8d9398');circ(0.085,0.245,0.031,'#0b0c0d');g.fillStyle='#cfc9b2';g.fillRect(X(0.085)-26,Y(0.238)-8,52,17);T('SLIP',X(0.085),Y(0.262),9);
  circ(-0.445,0.175,0.043,'#0c0d0e');g.fillStyle='#7d8a6c';g.fillRect(X(-0.445)-30,Y(0.19)-14,60,30);T('124.7',X(-0.445),Y(0.189),17,'#1b2414');circ(-0.462,0.148,0.0095,'#30343a');circ(-0.428,0.148,0.0095,'#30343a');
  g.fillStyle='#0a0b0c';g.fillRect(X(0.215)-38,Y(0.10)-24,76,48);g.fillStyle='#7d8a6c';g.fillRect(X(0.215)-26,Y(0.107)-11,52,22);T('1200',X(0.215),Y(0.107),14,'#1b2414');
  circ(0.42,0.17,0.043,'#0a0b0c');circ(0.42,0.17,0.034,'#1e2226');circ(-0.46,0.062,0.0125,'#3a0f0c');T('NO CHARGE',X(-0.46),Y(0.040),11);
  for(const [x,s] of[[0.055,'PUMP'],[0.09,'LIGHTS'],[0.125,'RADIO'],[0.16,'AVIONICS'],[-0.40,'LEFT'],[-0.355,'RIGHT']]){const y=x<0?0.0:0.027;circ(x,y,0.0075,'#aeb4b8');g.fillStyle='#d8dcde';g.fillRect(X(x)-2,Y(y)-14,5,15);T(s,X(x),Y(y)+15,8);}circ(-0.46,0.0,0.015,'#aeb4b8');T('MASTER',X(-0.46),Y(0)+24,9);
  const card=(x,y,w,h,L,c='#ecebe4')=>{g.fillStyle=c;g.fillRect(X(x),Y(y),w*k,h*k);L.forEach((s,i)=>T(s,X(x)+w*k/2,Y(y)+9+i*11,8,'#23262a',700));};card(0.02,0.285,0.03,0.12,['T','M','P','F','I','M','C','R','L']);card(0.165,0.26,0.085,0.105,['GROSS 560 kg','','VNE 109 kt','VNO 91 kt','VA 91 kt','VFE 70 kt','','STALL','42 / 37 / 35 kt']);card(0.262,0.25,0.085,0.055,['PASSENGER','WARNING']);card(0.40,0.055,0.035,0.045,['CO']);
  T('REGISTRATION - Papa Alpha Whisky',X(-0.24),Y(0.278),12);});
 return catTex={R:side(1),L:side(-1),panel};}
// live screen on the big display: tapes for speed and height, attitude, heading, engine
const efis={t:0,g:null,tex:null};
function efisTex(){if(!efis.tex){efis.tex=canvasTex(512,384,g=>{efis.g=g;});}return efis.tex;}
function drawEfis(){const now=performance.now();if(now-efis.t<90||!efis.g)return;efis.t=now;const g=efis.g,W=512,H=384,t=S.tel,kt=(t.ias||0)*1.944,ft=Math.max(0,S.pos.y-sim.AC.h0)*3.281,hd=Math.round(t.hdg||0)||360,roll=Math.asin(clamp(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1)),pit=t.pitch||0;
 g.save();g.beginPath();g.rect(0,0,W,300);g.clip();g.translate(W/2,150);g.rotate(roll);g.translate(0,pit*7);g.fillStyle='#2f7fd0';g.fillRect(-500,-900,1000,900);g.fillStyle='#8a5a2c';g.fillRect(-500,0,1000,900);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=2;g.fillRect(-500,-1,1000,2);g.font='700 13px Arial';g.textAlign='center';g.textBaseline='middle';for(let p=-30;p<=30;p+=5)if(p){const w=p%10?22:46;g.fillRect(-w,-p*7-1,2*w,2);if(p%10===0)g.fillText(Math.abs(p),w+14,-p*7);}g.restore();
 g.strokeStyle='#ffd83a';g.lineWidth=5;g.beginPath();g.moveTo(176,150);g.lineTo(226,150);g.lineTo(240,164);g.moveTo(336,150);g.lineTo(286,150);g.lineTo(272,164);g.stroke();
 const tape=(x,w,v,st,big,dir)=>{g.fillStyle='rgba(12,16,20,.62)';g.fillRect(x,0,w,300);g.save();g.beginPath();g.rect(x,0,w,300);g.clip();g.fillStyle='#fff';g.font='700 17px Arial';g.textAlign='center';for(let k=Math.floor(v/st)-5;k<Math.floor(v/st)+7;k++)if(k>=0){const y=150-(k*st-v)/st*32;g.fillRect(dir>0?x+w-10:x,y-1,10,2);if(k%2===0)g.fillText(k*st,x+w/2,y);}g.restore();g.fillStyle='#000';g.fillRect(x-2,132,w+4,36);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x-2,132,w+4,36);g.fillStyle='#4dff7a';g.font='800 24px Arial';g.textAlign='center';g.fillText(big,x+w/2,151);};
 tape(14,72,kt,5,Math.round(kt),1);tape(W-96,82,ft,50,Math.round(ft/10)*10,-1);
 g.fillStyle='#000';g.fillRect(W/2-38,2,76,30);g.strokeStyle='#fff';g.strokeRect(W/2-38,2,76,30);g.fillStyle='#fff';g.font='800 21px Arial';g.fillText(String(hd).padStart(3,'0')+'°',W/2,18);
 g.fillStyle='#e9e6da';g.fillRect(W/2-50,276,100,18);g.fillStyle='#111';g.beginPath();g.arc(W/2+clamp(t.ball||0,-1,1)*40,285,8,0,7);g.fill();
 g.fillStyle='#0c1014';g.fillRect(0,300,W,84);const cell=(x,l,v,c='#4dff7a')=>{g.fillStyle='#9fb0bd';g.font='700 13px Arial';g.fillText(l,x,318);g.fillStyle=c;g.font='800 22px Arial';g.fillText(v,x,344);};const r=S.rpm;cell(52,'RPM',Math.round(r/10)*10,r>5800?'#ff5a4a':r>5500?'#ffd83a':'#4dff7a');cell(150,'GS',Math.round((t.gs||0)*1.944)+' kt');cell(250,'VS',Math.round(S.vel.y*196.85/10)*10);cell(350,'FUEL',CFG.fuel+' L');cell(450,'G',(t.n||1).toFixed(1));
 g.fillStyle='#23303a';g.fillRect(12,362,W-24,12);g.fillStyle=r>5800?'#ff5a4a':'#3fbf63';g.fillRect(12,362,(W-24)*clamp(r/6200,0,1),12);efis.tex.needsUpdate=true;}
function catModel({add,part,piv,tube,blade,A,E}){
 const W=A.W,b2=W.span/2,wy=0.62,dih=2*D,BL=0x1c57b0,LB=0x2d86c6,WH=0xf2f3f1,SV=0xc4ccd4,tx=catTextures();gauges=[];mat.blue=mat.blue||M(BL);mat.lblue=mat.lblue||M(LB);mat.seat=mat.seat||M(0x383c42);
 const F=[[-1.10,0.17,0.085,0.015,0.07,0.0,-0.22],[-0.99,0.29,0.15,0.03,0.11,0.0,-0.36],[-0.78,0.43,0.225,0.04,0.15,0.02,-0.43],[-0.42,0.56,0.33,0.05,0.18,0.06,-0.46],[-0.30,0.58,0.355,0.045,0.16,0.10,-0.47],
  [0.02,0.60,0.62,0.012,0.045,0.11,-0.465],[0.31,0.605,0.745,0.02,0.09,0.11,-0.455],[0.97,0.60,0.71,0.02,0.09,0.13,-0.41],[1.30,0.575,0.655,0.02,0.09,0.20,-0.365],[1.82,0.49,0.565,0.02,0.08,0.30,-0.295],[2.60,0.335,0.455,0.02,0.06,0.36,-0.19],[3.20,0.205,0.365,0.015,0.05,0.28,-0.11],[3.86,0.045,0.255,0.01,0.03,0.20,-0.02]];
 const ring=([z,w,t,a,b,be,bo])=>{const h=[[0,t],[w*0.55,t-a],[w*0.93,t-b],[w,be],[w,(be+bo)/2],[w*(z<-0.6?0.9:1),bo+0.08],[w*0.82,bo]],f=([x,y])=>[x,y,z];return[...h.map(f),f([0,bo]),...h.slice(1).reverse().map(([x,y])=>f([-x,y]))];};
 const rings=F.map(ring),band=j=>j<7?j:13-j,glass=(i,b)=>i>=4&&i<=6?b<=3:i>=7&&i<=8?b===2:false;
 const paint=(i,b)=>i<=3?(b===3?SV:b===2&&i>=2?SV:BL):i===4?BL:i===5?(b<=1?BL:BL):i===6?BL:WH;
 const sk=add(loftTris(rings,(i,j)=>glass(i,band(j))?null:paint(i,band(j))));acInAdd(new THREE.Mesh(sk.geometry,innerM));
 acInAdd(soup(loftTris(rings,(i,j)=>glass(i,band(j))?0xffffff:null,false),glassM));
 for(const s of[1,-1]){const P=[],U=[],z0=0.8,z1=3.9,v=y=>1-(0.36-y)/0.8,u=z=>s>0?(z1-z)/(z1-z0):(z-z0)/(z1-z0);for(let i=7;i<F.length-1;i++){const a=F[i],b=F[i+1],L=[f=>[f[1]*0.965+f[1]*0.035,f[5]],f=>[f[1],f[6]+0.08],f=>[f[1]*0.82,f[6]]];for(let q=0;q<2;q++){const p=[[a,q],[a,q+1],[b,q+1],[b,q]].map(([f,n])=>{const [x,y]=L[n](f);return[s*(x+0.005),y-(n===2?0.004:0),f[0]];});for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){P.push(...p[k]);U.push(u(p[k][2]),v(p[k][1]));}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();acInAdd(new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:s>0?tx.R:tx.L,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}
 // blue door and windscreen frames, silver structure
 const R=(i,j)=>rings[i][j];for(const [a,b,c,d] of[[2,3,4,5],[12,11,10,9]]){tube(R(4,b),R(5,a),0.022,mat.blue);tube(R(5,a),R(6,a),0.02,mat.blue);tube(R(6,a),R(7,a),0.02,mat.blue);tube(R(7,a),R(7,d),0.024,mat.blue);tube(R(4,b),R(5,b),0.014,mat.blue);tube(R(5,b),R(6,b),0.014,mat.blue);tube(R(6,b),R(7,b),0.014,mat.blue);tube(R(4,d),R(7,d),0.02,mat.blue);tube(R(4,b),R(4,d),0.02,mat.blue);tube(R(8,a),R(9,a),0.012,mat.dark);tube(R(7,b),R(9,b),0.012,mat.dark);
  const s=a===2?1:-1;tube([s*0.02,0.30,-0.20],[s*0.30,0.60,0.03],0.011,mat.metal);tube([s*0.57,-0.40,0.84],[s*0.52,0.62,0.02],0.013,mat.metal);}
 tube([0,0.30,-0.22],[0,0.63,0.03],0.026,mat.metal);tube(R(5,2),R(5,12),0.02,mat.metal);tube(R(7,2),R(7,12),0.016,mat.metal);tube([0,0.60,0.04],[0,0.69,0.95],0.016,mat.metal);
 // cowl bulges, intakes
 for(const s of[-1,1]){add(loftTris([[-0.92,0.05],[-0.75,0.11],[-0.50,0.10],[-0.36,0.03]].map(([z,r],i)=>[0,1,2,3,4,5].map(k=>{const a=k/6*6.283;return[s*(0.30+0.19*Math.min(1,(z+1.1)/0.5))+Math.cos(a)*r*0.7,0.10+0.02*i+Math.sin(a)*r,z];})),()=>BL));part(0.07,0.05,0.02,mat.dark,s*0.17,-0.02,-1.105);}
 part(0.26,0.085,0.02,mat.dark,0,-0.24,-1.045);part(0.30,0.11,0.02,mat.dark,0,-0.335,-1.0);tube([0.14,-0.44,-0.66],[0.16,-0.58,-0.55],0.024,mat.metal);
 // wings: blue leading edge, white sail with battens, rounded raked tips
 const cc=0.72,inc=2.0*D,ch=y=>1.58-(y-0.6)*0.045,sec=(x,c,le,k,aft=cc*c)=>[...AF,...AFb].map(([u,v])=>[x,v*1.55*(c/1.5)*k,le+u/0.78*(aft-le)]),tip=4.12,TL=b2-tip,eT=q=>Math.sqrt(Math.max(0,1-q*q)),LEt=k=>ch(tip)*0.60*(1-Math.pow(1-k**1.7,0.62)),TEt=k=>ch(tip)*(0.70+0.30*eT(k));
 for(const s of[-1,1]){const pd=piv(0,wy-0.035,0),pin=new THREE.Group();pd.rotation.z=s*dih;pd.add(pin);pin.rotation.x=inc;if(s<0)wingL=pd;else wingR=pd;
  const q=[[0.60,0,1]];for(const k of[0,0.3,0.55,0.75,0.9,0.985])q.push([tip+TL*k,LEt(k),0.30+0.70*eT(k),Math.min(cc*ch(tip),TEt(k))]);
  add(loftTris(q.map(([x,l,k,a])=>sec(s*x,ch(Math.min(x,tip)),l,k,a)),(i,j)=>j<=1||j>=8?BL:WH),pin);
  for(let x=0.93;x<tip;x+=0.33)add(loftTris([sec(s*(x-0.010),ch(x),0,1.02),sec(s*(x+0.010),ch(x),0,1.02)],(i,j)=>j<=1||j>=8?BL:0xd5d9dc),pin);
  {const o=[];for(const k of[0,0.25,0.45,0.6,0.75,0.88,0.985])o.push([tip+TL*k,TEt(k)]);add(plate([[tip,TEt(0.985)],...o],0.028,(x,z,t)=>[s*x,0.012+t,z],WH),pin);}
  const surf=(ya,yb,tab)=>{const za=cc*ch(ya),zb=cc*ch(yb),o=piv(s*ya,0.010,za,pin);o.rotation.y=-s*Math.atan((zb-za)/(yb-ya));const L=Math.hypot(yb-ya,zb-za),h=new THREE.Group();o.add(h);const r=(x,c)=>[[x,0.032,0.015],[x,-0.028,0.015],[x,-0.010,c*(1-cc)*0.98],[x,0.0,c*(1-cc)*0.98]];add(loftTris([r(0,ch(ya)),r(s*L,ch(yb))],()=>WH),h);if(tab)part(0.75,0.012,0.09,mat.white,s*L*0.5,-0.004,ch(yb)*(1-cc)+0.045,h);return h;};
  const fl=surf(0.63,2.38),ai=surf(2.42,tip-0.01,1);if(s<0){flL=fl;ailL=ai;}else{flR=fl;ailR=ai;}
  const Wy=x=>wy-0.075+x*Math.tan(dih),lo=[s*0.605,-0.405,0.84],f=[s*3.17,Wy(3.17),0.10],r=[s*3.17,Wy(3.17)-0.035,1.08];blade(lo,f,0.07,0.032,SV);blade([lo[0],lo[1],lo[2]+0.04],r,0.065,0.03,SV);
  const m=p=>p.map((v,i)=>lo[i]+(v-lo[i])*0.53),jf=m(f),jr=m(r),jx=Math.abs(jf[0]);tube(jf,[jf[0],Wy(jx),jf[2]],0.010,mat.metal);tube(jr,[jr[0],Wy(jx)-0.02,jr[2]],0.010,mat.metal);
  // sprung aluminium gear leg, big ribbed tyre
  const gp=piv(s*0.33,-0.44,0.10),gi=new THREE.Group();gi.position.set(-s*0.33,0.44,-0.10);gp.add(gi);if(s<0)legL=gp;else legR=gp;
  const pt=[[0.28,-0.445],[0.44,-0.475],[0.55,-0.575],[0.66,-0.78],[0.735,-0.985]];for(let i=0;i<4;i++){const a=pt[i],b=pt[i+1],w=0.05-i*0.006;add(loftTris([a,b].map(([x,y])=>[[s*x,y-0.016,0.10-w],[s*x,y+0.016,0.10-w],[s*x,y+0.016,0.10+w],[s*x,y-0.016,0.10+w]]),()=>SV),gi);}
  const cyl=(rr,w,mm)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,w,18),mm);o.rotation.z=Math.PI/2;o.position.set(s*0.8475,-1.00,0.117);o.castShadow=true;gi.add(o);};if(CFG.btyre!=='std'){const X=A.plane.ax[0];balloon(gi,s*X,-1.00,0.117,A.plane.tyre.d/2,A.plane.tyre.w);tube([s*0.73,-1.0,0.117],[s*X,-1.0,0.117],0.022,mat.metal,gi);}else{cyl(0.27,0.14,mat.tyre);cyl(0.235,0.20,mat.tyre);cyl(0.10,0.205,mat.metal);}
  // tailplane
  add(plate([[0.05,3.19],[0.40,3.19],[1.16,3.68],[1.235,3.78],[1.235,3.825],[0.03,3.825]],0.035,(x,z,t)=>[s*x,0.24+(3.825-z)*0.06+t,z],WH));tube([s*0.95,0.25,3.80],[0,0.80,3.90],0.005,mat.metal);tube([s*0.95,0.23,3.80],[s*0.03,-0.01,3.80],0.005,mat.metal);}
 elev=piv(0,0.24,3.835);for(const s of[-1,1]){const m=(x,z,t)=>[s*x,t,z];add(plate([[0.05,0.005],[1.235,0.005],[1.235,0.20],[0.92,0.53],[0.50,0.56],[0.36,0.50]],0.030,m,LB),elev);part(0.42,0.012,0.075,mat.white,s*0.70,0,0.585,elev);}
 const zy=(z,y,t)=>[t,y,z],hz=y=>3.87+(y+0.03)*0.076;add(plate([[3.18,0.36],[3.72,0.98],[3.78,1.02],[hz(1.02)-0.01,1.02],[hz(0.24)-0.01,0.24],[3.4,0.30]],0.040,zy,WH));
 {const hp=piv(0,-0.03,3.87);hp.rotation.x=Math.atan(0.076);rud=new THREE.Group();hp.add(rud);add(plate([[0.005,0.0],[0.005,1.04],[0.12,1.02],[0.17,0.96],[0.44,0.08],[0.42,0.0]],0.034,(z,y,t)=>[t,y,z],LB),rud);part(0.012,0.34,0.06,mat.white,0,0.42,0.365,rud);}
 for(const o of[-0.02,0.02])tube([o,-0.01,3.74],[0,-0.22,4.10],0.013,mat.dark);tw=piv(0,-0.23,4.13);if(CFG.tws==='big')bigTail(tube,tw,-0.26,0.12,0.10);else{const o=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,0.07,14),mat.tyre);o.rotation.z=Math.PI/2;o.position.set(0,-0.26,0.10);o.castShadow=true;tw.add(o);const c=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.075,10),mat.metal);c.rotation.z=Math.PI/2;c.position.copy(o.position);tw.add(c);for(const s of[-1,1])tube([s*0.046,0.02,-0.01],[s*0.046,-0.26,0.10],0.010,mat.dark,tw);}
 prop=piv(0,-0.07,-1.13);{const sp=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.30,16),mat.blue);sp.rotation.x=-Math.PI/2;sp.position.z=-0.12;prop.add(sp);}
 blades=new THREE.Group();prop.add(blades);const Rp=E.D/2;for(let i=0;i<3;i++){const b=new THREE.Group();b.rotation.z=i*2.0944;blades.add(b);const q=(y,w,t,a)=>[[-w,-t],[w,-t],[w,t],[-w,t]].map(([x,z])=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)]);add(loftTris([q(0.10,0.04,0.022,0.8),q(Rp*0.40,0.075,0.013,0.5),q(Rp*0.60,0.075,0.010,0.38),q(Rp*0.66,0.072,0.009,0.36),q(Rp*0.90,0.05,0.006,0.25),q(Rp,0.022,0.004,0.2)],k=>k===2?0xd9b13a:0x18305c),b);}
 disc=new THREE.Mesh(new THREE.CircleGeometry(Rp,28),new THREE.MeshBasicMaterial({color:0x223,transparent:true,opacity:0.13,depthWrite:false,side:THREE.DoubleSide}));prop.add(disc);
 // ---- cockpit
 part(0.96,0.52,0.02,mat.dark,0,-0.16,-0.48);part(1.10,0.02,1.6,mat.dark,0,-0.40,0.45);
 {const sh=new THREE.Shape(),n=24;sh.moveTo(-0.53,-0.03);for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);sh.lineTo(0.53*Math.cos(a),0.055+0.265*Math.pow(Math.sin(a),0.6));}sh.lineTo(0.53,0.02);sh.lineTo(0.30,0.0);sh.lineTo(0.20,-0.03);const g=new THREE.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,CPN.X(p.getX(i))/1200,1-CPN.Y(p.getY(i))/467);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx.panel,emissive:0x0c0d0f,side:THREE.DoubleSide}));m.position.z=CPN.z;acInAdd(m);}
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(0.268,0.201),new THREE.MeshBasicMaterial({map:efisTex()}));m.position.set(-0.206,0.148,CPN.z+0.003);acInAdd(m);gauges.push(drawEfis);}
 {const n=new THREE.Group();n.position.set(0.095,0.115,CPN.z+0.004);acInAdd(n);box(0.0024,0.042,0.0008,mat.dial,0,0.014,0,n);gauges.push(()=>{n.rotation.z=-lerpTab(KTT,(S.tel.ias||0)*1.944)*D;});}
 {const b=new THREE.Mesh(new THREE.CircleGeometry(0.006,12),mat.dark);b.position.set(0.085,0.238,CPN.z+0.003);acInAdd(b);gauges.push(()=>{b.position.x=0.085+clamp(S.tel.ball||0,-1,1)*0.018;});}
 {const l=new THREE.Mesh(new THREE.SphereGeometry(0.010,10,8),new THREE.MeshBasicMaterial({color:0x5a1510}));l.position.set(-0.46,0.062,CPN.z+0.004);acInAdd(l);gauges.push(()=>l.material.color.set(S.rpm<1500?0xff3a20:0x5a1510));}
 // blue centre console, stick with foam grip, throttle, overhead flap handle, seats, people
 add(loftTris([[-0.12,0.13,-0.02],[0.10,0.12,-0.16],[0.45,0.10,-0.24],[0.95,0.09,-0.24]].map(([z,w,y])=>[[-w,-0.39,z],[-w*0.75,y,z],[w*0.75,y,z],[w,-0.39,z]]),()=>BL));
 {const k=piv(0,-0.22,0.30);tube([0,0,0],[0,0.15,-0.02],0.016,mat.metal,k);tube([0,0.14,-0.02],[0,0.29,-0.045],0.024,mat.tyre,k);sticks.push(k);const o=part(0.10,0.045,0.045,mat.tyre,-0.02,-0.055,0.06);gauges.push(()=>{o.position.z=0.12-S.thrEff*0.12;});tube([-0.05,0.60,0.20],[-0.05,0.55,0.42],0.016,mat.tyre);}
 for(const s of[-1,1]){part(0.42,0.10,0.46,mat.seat,s*0.29,-0.27,0.62);const b=part(0.42,0.62,0.09,mat.seat,s*0.29,0.05,0.93);b.rotation.x=0.30;}
 part(1.0,0.38,0.24,mat.white,0,-0.18,1.13);if(CFG.bag>0)part(0.8,0.08+CFG.bag*0.006,0.30,mat.sock,0,0.08,1.30);
 head=new THREE.Group();acInAdd(head);for(const [x,m,sh] of[[-0.29,CFG.pilot,mat.shirt],[0.29,CFG.pax,mat.shirt2]])if(m>0){const g=piv(x,-0.20,0.74,head),k=0.85+m/85*0.15;part(0.36*k,0.44,0.20*k,sh,0,0.24,0,g);part(0.30*k,0.13,0.42,mat.cabin,0,0.03,-0.25,g);for(const s of[-1,1])tube([s*0.18*k,0.40,0],[s*0.08,0.14,-0.34],0.04,sh,g);
  const h=new THREE.Mesh(new THREE.IcosahedronGeometry(0.11,1),mat.skin);h.position.set(0,0.62,-0.02);g.add(h);const c=new THREE.Mesh(new THREE.TorusGeometry(0.115,0.018,5,12,Math.PI),mat.dark);c.position.set(0,0.62,-0.02);g.add(c);for(const s of[-1,1])part(0.04,0.09,0.07,mat.dark,s*0.115,0.61,-0.02,g);}
}
