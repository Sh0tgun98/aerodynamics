// ---------- Measured airfields: Turangi (NZTN), and any other with its data in maps/. An aerial photo laid over a coarse terrain, with the field built on top ----------
// Elevation: Waikato LiDAR 1m DEM and DSM (2021) and the NZ 8m contour DEM, LINZ and Waikato Regional Council, CC BY 4.0
// Aerial imagery sourced from the LINZ Data Service and licensed by Waikato Regional Aerial Photography Service (WRAPS) 2021 for reuse under CC BY 4.0
// The other fields' credits are in the page, under Map data and credits
function farScene(id){const own=id==='turangi',IMG=own?NZTN_IMG:sim.far().img;
 const A=sim.far(),F=sim.fld(),g=new THREE.Group(),lv=A.lv;scene.add(g);seed=1931;
 // close up, a photo at a metre per pixel is a smear, so grass texture fades in under the wheels
 const dc=document.createElement('canvas');dc.width=dc.height=256;{const c=dc.getContext('2d'),im=c.createImageData(256,256);const N=new Float32Array(65536);
  for(const [st,am] of[[32,.35],[8,.4],[2,.5],[1,.45]]){const q=256/st,v=Array.from({length:q*q},()=>rnd()-.5);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x/st,w=y/st,i=u|0,j=w|0,fx=u-i,fy=w-j,a=(p,r)=>v[(r%q)*q+p%q];N[y*256+x]+=am*((a(i,j)*(1-fx)+a(i+1,j)*fx)*(1-fy)+(a(i,j+1)*(1-fx)+a(i+1,j+1)*fx)*fy);}}
  for(let i=0;i<65536;i++){const v=clamp(128+N[i]*140,0,255);im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255;}c.putImageData(im,0,0);}
 const det=new THREE.CanvasTexture(dc);det.wrapS=det.wrapT=THREE.RepeatWrapping;det.anisotropy=4;
 const rough=(m,s)=>{m.onBeforeCompile=q=>{q.uniforms.det={value:det};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGp;varying float vGd;').replace('#include <project_vertex>','#include <project_vertex>\nvGp=(modelMatrix*vec4(transformed,1.)).xyz;vGd=length(mvPosition.xyz);');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D det;varying vec3 vGp;varying float vGd;').replace('#include <map_fragment>',`#include <map_fragment>
  {float a=texture2D(det,vGp.xz*vec2(.31,.17)).r+texture2D(det,vGp.zx*vec2(.021,.037)).r-1.;float n=1.-smoothstep(25.,320.,vGd);diffuseColor.rgb*=1.+a*${s}*n-.13*n;diffuseColor.rgb+=vec3(.10,.05,-.03)*max(0.,a)*${s}*n;}`);};return m;};
 const TL=new THREE.TextureLoader(),tex=k=>{const t=TL.load(IMG[k],()=>{t.needsUpdate=true;g.loaded=(g.loaded||0)+1;});t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t;};
 // nested grids, each with its own photo; the triangles are the ones the wheels feel. Cut into blocks so whatever is behind you is skipped
 const q0=q=>[lv[q].x0,lv[q].z0,(lv[q].nx-1)*lv[q].gs],TB={near:q0(1),mid:q0(2),far:q0(3),out:q0(4)};
 const level=(q,tb,m,col)=>{const L=lv[q],C=lv[q-1],w=L.nx,P=[],N=[],U=[],K=[];
  for(let j=0;j<L.nz;j++)for(let i=0;i<w;i++){const x=L.x0+i*L.gs,z=L.z0+j*L.gs,e=L.gs*.9;P.push(x,L.H[j*w+i],z);const nx=relief(x-e,z)-relief(x+e,z),nz=relief(x,z-e)-relief(x,z+e),l=Math.hypot(nx,2*e,nz);N.push(nx/l,2*e/l,nz/l);if(tb)U.push((x-tb[0])/tb[2],1-(z-tb[1])/tb[2]);if(col)K.push(...col(L.H[j*w+i],2*e/l));}
  const at={position:new THREE.Float32BufferAttribute(P,3),normal:new THREE.Float32BufferAttribute(N,3)};if(tb)at.uv=new THREE.Float32BufferAttribute(U,2);if(col)at.color=new THREE.Float32BufferAttribute(K,3);
  const hole=C?[(C.x0-L.x0)/L.gs,(C.z0-L.z0)/L.gs,(C.x0+(C.nx-1)*C.gs-L.x0)/L.gs,(C.z0+(C.nz-1)*C.gs-L.z0)/L.gs]:null,bs=Math.ceil(Math.max(w,L.nz)/(q?5:8));
  for(let J=0;J<L.nz-1;J+=bs)for(let I=0;I<w-1;I+=bs){const X=[];const i1=Math.min(I+bs,w-1),j1=Math.min(J+bs,L.nz-1);for(let j=J;j<j1;j++)for(let i=I;i<i1;i++){if(hole&&i>=hole[0]&&i<hole[2]&&j>=hole[1]&&j<hole[3])continue;const k=j*w+i;X.push(k,k+w,k+1,k+w,k+w+1,k+1);}
   if(!X.length)continue;const b=new THREE.BufferGeometry();for(const k in at)b.setAttribute(k,at[k]);b.setIndex(X);const cx=L.x0+(I+i1)/2*L.gs,cz=L.z0+(J+j1)/2*L.gs;b.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,q>2?400:0,cz),Math.hypot(i1-I,j1-J)/2*L.gs+(q>3?2400:q>1?1000:60));const o=new THREE.Mesh(b,m);o.receiveShadow=q<2;g.add(o);}};
 const lm=k=>new THREE.MeshLambertMaterial({map:tex(k)}),nm=rough(lm('near'),'.9');
 level(0,TB.near,nm);level(1,TB.near,nm);level(2,TB.mid,lm('mid'));level(3,TB.far,lm('far'));
 // out past the photo: colour by height. Lake, bush and farms, tussock, bare rock, then the snow on Ruapehu
 if(IMG.out)level(4,TB.out,lm('out'));else{const c=[[.24,.36,.48],[.33,.46,.33],[.47,.50,.34],[.42,.37,.34],[.95,.97,1]].map(a=>new THREE.Color(...a)),k=new THREE.Color();
  level(4,null,new THREE.MeshLambertMaterial({vertexColors:true}),(h,up)=>{if(h<A.lk)k.copy(c[0]);else{k.copy(c[1]).lerp(c[2],clamp((h-560)/350,0,1)).lerp(c[3],clamp((h-1050)/320,0,1)).lerp(c[4],clamp((h-1880)/160,0,1));if(h<300)k.lerp(c[2],rnd()*.35);}return[k.r,k.g,k.b];});}
 // the mown runway, with straw-coloured tyre and mower streaks along it
 const c2=document.createElement('canvas');c2.width=256;c2.height=1024;{const c=c2.getContext('2d'),u=x=>(x+27.5)/55*256,b=(x0,x1,a)=>{c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(u(x0),0,u(x1)-u(x0),1024);};b(-27.5,-15,.45);b(-15,15,.64);b(15,27.5,.45);c.globalCompositeOperation='source-atop';for(let i=0;i<620;i++){const x=rnd()*256,y=rnd()*1024,l=60+rnd()*420;c.fillStyle=rnd()<.6?`rgba(255,226,150,${.06+rnd()*.14})`:`rgba(120,150,90,${.05+rnd()*.12})`;c.fillRect(x,y,1+rnd()*2.5,l);}}
 const st=new THREE.CanvasTexture(c2);st.wrapT=THREE.RepeatWrapping;st.repeat.set(1,4);st.anisotropy=8;
 g.rwm=rough(new THREE.MeshLambertMaterial({color:F.col||0x86a656,map:st,transparent:true}),'.75');
 {const L=lv[0],P=[],U=[],X=[],i0=Math.round((-27.5-L.x0)/L.gs),i1=i0+22,j0=Math.round((.5-F.L-L.z0)/L.gs),j1=Math.round((F.z0+.5-L.z0)/L.gs),w=i1-i0+1;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){P.push(L.x0+i*L.gs,L.H[j*L.nx+i]+.04,L.z0+j*L.gs);U.push((i-i0)/(w-1),(j-j0)/(j1-j0));}for(let j=0;j<j1-j0;j++)for(let i=0;i<w-1;i++){const k=j*w+i;X.push(k,k+w,k+1,k+w,k+w+1,k+1);}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));b.setIndex(X);b.computeVertexNormals();g.rw=new THREE.Mesh(b,g.rwm);g.rw.receiveShadow=true;g.rw.renderOrder=1;g.add(g.rw);}
 g.mud=new THREE.Group();g.add(g.mud);for(const [x,z,rx,rz] of F.soft)g.mud.add(new THREE.Mesh(drape(new THREE.RingGeometry(.02,1,20,10).rotateX(-Math.PI/2).scale(rx,1,rz).translate(x,0,z),.07),new THREE.MeshLambertMaterial({color:0x5a5636,transparent:true,opacity:.7})));
 const Y=(x,z)=>relief(x,z),B=(w,hh,d,m,x,y,z,p=g)=>{const o=box(w,hh,d,m,x,y+(p===g?Y(x,z):0),z,p);o.castShadow=o.receiveShadow=true;return o;};
 for(const [x,z,ax,az,hh] of ENV.blocks)B(ax*2,hh,az*2,mat.mark,x,hh/2-.01,z); // white threshold boxes
 // fences: posts, battens and wires
 const post=[],line=(x0,z0,x1,z1,st=3)=>{const L=Math.hypot(x1-x0,z1-z0),k=Math.round(L/st);for(let i=0;i<=k;i++){const x=x0+(x1-x0)*i/k,z=z0+(z1-z0)*i/k;post.push([x,z,i%3?.05:.13,i%3?1.0:1.25]);}
  for(let i=0;i<k;i++)for(const y of[.45,.75,1.02])for(const e of[i,i+1]){const x=x0+(x1-x0)*e/k,z=z0+(z1-z0)*e/k;wire.push(x,Y(x,z)+y,z);}},wire=[];
 for(const f of F.fences)if(!f[6])line(f[0],f[1],f[2],f[3],f[5]);
 const pw=mat.post=M(0x5b5148),PI=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),pw,post.length);PI.frustumCulled=false;{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));g.wire=b;g.add(new THREE.LineSegments(b,new THREE.LineBasicMaterial({color:0x7d8488})));}PI.castShadow=true;g.add(PI);
 const rails=[];for(const [x0,z0,x1,z1,,,k] of F.fences)if(k)for(let i=0;i<6;i++){const p=new THREE.Group(),x=x0+(x1-x0)*(i+.5)/6,z=z0+(z1-z0)*(i+.5)/6;p.position.set(x,Y(x,z),z);p.rotation.y=Math.atan2(x1-x0,z1-z0);for(const y of[.45,.8,1.15])box(.05,.16,Math.hypot(x1-x0,z1-z0)/6,mat.white,0,y,0,p).castShadow=true;box(.13,1.3,.13,pw,0,.6,0,p);g.add(p);rails.push(p);}
 // broken spans: posts flat, wires on the ground. Takes the time, so the replay shows it standing until it is hit
 const W0=wire.slice(),lie=new THREE.Quaternion();let shown=-1;
 g.fenceAt=t=>{const B=(S.fb||[]).filter(f=>f[2]<=t+.001);if(B.length===shown)return;shown=B.length;const near=(x,z,d)=>B.some(f=>Math.hypot(f[0]-x,f[1]-z)<d);
  post.forEach(([x,z,w,hh],i)=>{const d=near(x,z,3.4);if(d){lie.setFromEuler(new THREE.Euler(1.45,i*1.7,0));mx.compose(pv.set(x,Y(x,z)+.09,z),lie,sc.set(w,hh,w));}else{qq.identity();mx.compose(pv.set(x,Y(x,z)+hh/2-.05,z),qq,sc.set(w,hh,w));}PI.setMatrixAt(i,mx);});PI.instanceMatrix.needsUpdate=true;
  const p=g.wire.attributes.position;for(let i=0;i<p.count;i++){const x=W0[i*3],z=W0[i*3+2];p.setY(i,near(x,z,3.4)?Y(x,z)+.05:W0[i*3+1]);}p.needsUpdate=true;
  for(const o of rails){const d=near(o.position.x,o.position.z,3);o.rotation.x=d?1.4:0;o.rotation.order='YXZ';}};
 g.fenceAt(-1);
 // the hangar: white doors on the gable end facing the strip, dark green iron, red roof
 if(own){const green=M(0x24463a),door=M(0xe9ebe8),rib=M(0xc9cfcc),tin=M(0xc2553f),gable=(x,z,hx,hz,ev,rg,wall,roof,doors)=>{const b=new THREE.Group();b.position.set(x,Y(x,z),z);g.add(b);
  const s=new THREE.Shape([[-hz,-.3],[hz,-.3],[hz,ev],[0,rg],[-hz,ev]].map(([a,c])=>new THREE.Vector2(a,c))),w=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:hx*2,bevelEnabled:false}).rotateY(-Math.PI/2).translate(hx,0,0),wall);w.castShadow=w.receiveShadow=true;b.add(w);
  const sl=Math.hypot(hz,rg-ev)+.4,an=Math.atan2(rg-ev,hz);for(const q of[-1,1]){const r=B(hx*2+.7,.1,sl,roof,0,(ev+rg)/2+.06-.08,q*(hz/2+.12),b);r.rotation.x=q*an;}
  if(doors){B(.12,ev-.15,hz*2-.5,door,-hx-.07,ev/2,0,b);for(let q=-hz+.6;q<hz-.3;q+=.55)B(.05,ev-.2,.09,rib,-hx-.15,ev/2,q,b);B(.1,.55,1.5,door,-hx-.06,ev+.75,0,b);}return b;};
 gable(118.5,48.5,8.6,6.6,3.6,5.2,green,tin,1);
 {const o=new THREE.Mesh(strip(11,42,55,.09,103.5),mat.tar);o.receiveShadow=true;g.add(o);}
 const club=gable(135.5,57,4.5,4.5,2.6,3.5,green,tin);for(const z of[-3,0,3])B(.08,1.1,1.6,mat.glass,-4.55,1.5,z,club);
 gable(-83.5,-166.5,7.3,7.3,3.4,4.3,mat.steel,mat.steel);for(const [z,m] of[[-87.6,mat.roof2],[-80.8,mat.white]])B(2.5,2.6,6.1,m,-54,1.3,z);
 {const car=new THREE.Group();car.position.set(143,Y(143,64),64);g.add(car);B(1.8,.8,4.4,mat.white,0,.75,0,car);B(1.6,.65,2.5,mat.glass,0,1.4,.2,car);car.rotation.y=.5;}
 // power line along the road
 for(let i=0;i<7;i++){const x=144+(i-1)*62,z=80-(i-1)*9;if(i<1)continue;const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,9.5,6),pw);p.position.set(x,Y(x,z)+4.6,z);p.castShadow=true;g.add(p);B(1.9,.12,.12,pw,x,8.9,z).rotation.y=1.4;}
 // hay: round bales in the east paddock, wrapped ones along the west fence
 const bale=(x,z,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,1.2,12).rotateZ(Math.PI/2),m);o.position.set(x,Y(x,z)+.72,z);o.rotation.y=rnd()*3;o.castShadow=true;g.add(o);};
 for(let i=0;i<14;i++)bale(48+rnd()*62,-420+rnd()*400,mat.field);for(let i=0;i<9;i++)bale(-38-rnd()*3,-190-i*1.6-rnd(),mat.white);}
 for(const [x,z,a] of F.trailers||[]){const o=new THREE.Group();o.position.set(x,Y(x,z),z);o.rotation.y=a;g.add(o);B(1.5,1.25,7.6,mat.white,0,1.05,0,o);B(.9,.5,1.4,mat.white,0,1.8,2.6,o);B(.07,.07,1.5,mat.dark,0,.6,-4.4,o);B(1.75,.5,.6,mat.dark,0,.32,.3,o);} // glider trailers
 // every other roof the laser found, at its measured size and height, in one mesh
 {const P=[],C=[],w=new THREE.Color(),rf=new THREE.Color(),tri=(c,...v)=>{for(const p of v){P.push(...p);C.push(c.r,c.g,c.b);}},quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e);};
  for(const [x,z,hx,hz,an,ev,rg,col,arch] of A.bld){const a=-an*D,cs=Math.cos(a),sn=Math.sin(a),y=Y(x,z),p=(u,v,h)=>[x+u*cs+v*sn,y+h,z-u*sn+v*cs];rf.setHex(col);w.setRGB(.72+rnd()*.2,.70+rnd()*.18,.64+rnd()*.18);
   if(arch){const n=9,pt=i=>{const q=Math.PI*i/n;return[-hz*Math.cos(q),-.5+(rg+.5)*Math.sin(q)**.8];}; // round-roofed sheds
    for(let i=0;i<n;i++){const [v0,h0]=pt(i),[v1,h1]=pt(i+1);quad(rf,p(-hx,v0,h0),p(hx,v0,h0),p(hx,v1,h1),p(-hx,v1,h1));for(const s of[-1,1])tri(w,p(s*hx,v0,h0),p(s*hx,v1,h1),p(s*hx,0,-.5));}continue;}
   for(const s of[-1,1]){const q=[p(-hx,s*hz,-.6),p(hx,s*hz,-.6),p(hx,s*hz,ev),p(-hx,s*hz,ev)];s>0?quad(w,...q):quad(w,...q.reverse());const e=[p(s*hx,hz,-.6),p(s*hx,-hz,-.6),p(s*hx,-hz,ev),p(s*hx,hz,ev)],t=p(s*hx,0,rg);if(s>0){quad(w,...e);tri(w,e[3],e[2],t);}else{tri(w,e[2],e[3],t);quad(w,...e.reverse());}
    const o=.35,f=[p(-hx-o,s*(hz+o),ev-.05),p(hx+o,s*(hz+o),ev-.05),p(hx+o,0,rg+.08),p(-hx-o,0,rg+.08)];s>0?quad(rf,...f):quad(rf,...f.reverse());}}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('color',new THREE.Float32BufferAttribute(C,3));b.computeVertexNormals();const o=new THREE.Mesh(b,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));o.receiveShadow=true;g.add(o);}
 // trees and scrub, in 400 m blocks so the ones behind you are not drawn
 const jig=G=>{const p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+.16*Math.sin(x*9+y*13)+.12*Math.sin(z*11-y*7);p.setXYZ(i,x*q,y,z*q);}G.computeVertexNormals();return G;};const cell={};for(const t of A.T){const k=Math.floor(t[0]/400)+','+Math.floor(t[1]/400)+','+t[3];(cell[k]=cell[k]||[]).push(t);}
 const cg=new THREE.LatheGeometry([[.3,0],[.95,.1],[1,.3],[.72,.62],[.4,.86],[0,1]].map(([a,b])=>new THREE.Vector2(a,b)),7).toNonIndexed(),bg=jig(new THREE.IcosahedronGeometry(1,0));jig(cg);const tint=new THREE.Color(),cm=M(0xffffff);g.tr=[];
 for(const k in cell){const L=cell[k],ty=L[0][3],ax=(Math.floor(L[0][0]/400)+.5)*400,az=(Math.floor(L[0][1]/400)+.5)*400,G=(ty?bg:cg).clone();G.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),310);const m=new THREE.InstancedMesh(G,cm,L.length);m.position.set(ax,0,az);
  L.forEach(([x,z,hh,t,r],i)=>{const y=Y(x,z);qq.setFromAxisAngle(UP,rnd()*6);if(t)mx.compose(pv.set(x-ax,y+hh*.43,z-az),qq,sc.set(r*1.12,hh*.57,r*1.12));else{const q=1.05+rnd()*.2;mx.compose(pv.set(x-ax,y-.3,z-az),qq,sc.set(r*q,hh,r*q));};m.setMatrixAt(i,mx);
   const v=rnd();t?(hh<6?tint.setRGB(.24+v*.08,.33+v*.09,.21+v*.05):tint.setRGB(.24+v*.12,.38+v*.12,.2+v*.06)):tint.setRGB(.13+v*.05,.25+v*.07,.18+v*.04);m.setColorAt(i,tint);});g.add(m);g.tr.push(m);}
 // the second windsock, by the far fence
 g.sock2=sockP.clone();g.sock2.position.set(F.sock2[0],Y(...F.sock2),F.sock2[1]);g.add(g.sock2);
 return g;}
