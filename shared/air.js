// Moving air for the sims that share it: gusts with the spectrum engineers design aircraft to, and thermals that
// come off warm ground, lean with the wind, grow from the bottom up and die from the bottom up. No page code.
function mkAir(C){ // C: {S,CFG,relief,far}
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=u=>{u=cl(u,0,1);return u*u*(3-2*u);},D=Math.PI/180;
 const hash=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s);};
 // ---- gusts. Von Karman spectra, with the low-level lengths and strengths of MIL-F-8785C, as a sum of 28 waves from
 // 2 km down to 1.5 m that the wind carries past. Frozen in the air, so each wing and the tail meet their own part of it.
 const N=28,K0=2*Math.PI/2000,dl=Math.log(2000/1.5)/(N-1),W=[];
 for(let i=0;i<N;i++){const k=K0*Math.exp(dl*i),th=Math.PI*((i*.618)%1)+Math.PI*(hash(i,3,1)>.5?1:0),f=.45*(hash(i,3,2)-.5);W.push([k*Math.cos(th)*Math.cos(f),k*Math.sin(th)*Math.cos(f),k*Math.sin(f),6.283*hash(i,3,3),6.283*hash(i,3,4),6.283*hash(i,3,5),k*.4]);}
 const amp=(k,L,long)=>{const q=(1.339*L*k)**2;return Math.sqrt(2*k*dl*(long?2*L/Math.PI/(1+q)**(5/6):L/Math.PI*(1+8/3*q)/(1+q)**(11/6)));};
 const len=y=>{const h=cl(y*3.281,10,1000);return[h/(.177+.000823*h)**1.2/3.281,h/3.281];},rat=y=>(.177+.000823*cl(y*3.281,10,1000))**.4; // rat: vertical over horizontal strength
 const NL=24,Y0=1,LS=Math.log(320)/(NL-1),TU=[],TW=[],CH=W.map((w,i)=>amp(K0*Math.exp(dl*i),25,0));
 for(let l=0;l<NL;l++){const [Lu,Lw]=len(Y0*Math.exp(LS*l));TU.push(W.map((w,i)=>amp(K0*Math.exp(dl*i),Lu,1)));TW.push(W.map((w,i)=>amp(K0*Math.exp(dl*i),Lw,0)));}
 const g={a:0,b:0,c:0};
 // x,z: place in the drifting air. sw: vertical strength (m/s rms), ch: tight chop from wakes and edges. Returns along, across, up
 function gust(x,y,z,t,sw,ch){
  const u=cl(Math.log(Math.max(y,Y0)/Y0)/LS,0,NL-1.001),l=u|0,f=u-l,A=TU[l],A1=TU[l+1],B=TW[l],B1=TW[l+1];let a=0,b=0,c=0,a2=0,b2=0,c2=0;
  for(let i=0;i<N;i++){const w=W[i],q=w[0]*x+w[1]*z+w[2]*y+w[6]*t,s1=Math.sin(q+w[3]),s2=Math.sin(q+w[4]),s3=Math.sin(q+w[5]),h=A[i]+f*(A1[i]-A[i]);a+=h*s1;b+=h*s2;c+=(B[i]+f*(B1[i]-B[i]))*s3;if(ch){const e=CH[i];a2+=e*s1;b2+=e*s2;c2+=e*s3;}}
  // rough air comes in patches: quiet stretches, then a few hard knocks together
  const p=Math.sin(x*.0113+z*.0047+t*.031)+Math.sin(z*.0171-x*.0059+1.3-t*.023)+Math.sin(x*.0287+z*.0231+4.1),m=Math.exp(.42*p-.265),su=sw/rat(y);
  g.a=m*(su*a+.67*ch*a2);g.b=m*(su*b+.67*ch*b2);g.c=m*(sw*c+.46*ch*c2);return g;}
 const sigW=(y,U,gs)=>.29*gs*U*Math.exp(-Math.max(0,y-300)/400); // gust slider at 35%: a tenth of the wind, the standard's figure
 // ---- thermals. One possible source in each 650 m square, at its warmest likely spot
 const CELL=650,ZI=1300,src=new Map();let fld=null;
 function warm(x,z){const F=C.far(),r=C.relief,h=r(x,z);if(F&&(F.wet?F.wet(x,z,.3):h<F.lk+.3))return 0;const e=120,b=260,nx=F&&F.nx||0,nz=F&&F.nx!==undefined?F.nz:-1;
  return cl(1+cl(1.6*(r(x-nx*e,z-nz*e)-r(x+nx*e,z+nz*e))/(2*e),-.35,.4)+cl((h-(r(x+b,z)+r(x-b,z)+r(x,z+b)+r(x,z-b))/4)/60,-.15,.4),.3,1.7);} // slopes facing the northern sun, and tops and spurs where warm air lets go
 function site(i,j){const f=C.CFG.field;if(f!==fld||src.size>6000){fld=f;src.clear();}const k=i+','+j;let s=src.get(k);if(!s){for(let n=0;n<4;n++){const x=(i+.1+.8*hash(i,j,1+n*2.3))*CELL,z=(j+.1+.8*hash(i,j,2+n*2.3))*CELL,w=warm(x,z);if(!s||w>s.w*1.04)s={x,z,w};}src.set(k,s);}return s;}
 const rise=()=>1+.6*(C.S.wind.therm||0),lean=()=>Math.min(1,C.S.wind.spd*1.2/(rise()*1.3));
 function cell(i,j,t,y){const o=site(i,j),th=C.S.wind,v=rise(),top=ZI/v,P=1100+top,q=t/P+hash(i,j,11),n=Math.floor(q),a=(q-n)*P,L=600+300*hash(i+n*17,j,12),d=(th.dir-10)*D,so=C.CFG.soar;
  const R=(55+55*hash(i+n*3,j,3))*(so?1.55:1),s=Math.min(1.7,o.w*(so?hash(i+n*7,j+n*3,7)<.45?.12:1.75:1.15)*(.45+.75*hash(i+n*5,j,4))); // some never amount to much
  const up=sm((a*v+70-y)/170)*sm((y-(a-L)*v+130)/170),cu=sm((a*v-.72*ZI)/260)*(1-sm((a-L-top)/260)),far=lean()*y+(y>=ZI?th.spd*1.2*Math.max(0,a-L-.8*top):0),b=6.28*hash(i,j,8);
  return{id:i+','+j+','+n,x:o.x-Math.sin(d)*far+R*.3*Math.sin(y/190+b),z:o.z+Math.cos(d)*far+R*.3*Math.cos(y/230+b),R,s:s*up,cu:s*cu};}
 // cells whose lift is near x,z at height y above the ground
 function near(x,z,t,n,y=0){t+=C.S.tb||0;const d=(C.S.wind.dir-10)*D,o=lean()*y,ci=Math.floor((x+Math.sin(d)*o)/CELL),cj=Math.floor((z-Math.cos(d)*o)/CELL),L=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)L.push(cell(ci+i,cj+j,t,y));return L;}
 return{gust,sigW,rat,len,near,warm,ZI,CELL};
}
//AIR-END
module.exports=mkAir;
