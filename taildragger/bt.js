const mk=require('./phys2.js'),T=require('three'),Y=new T.Vector3(0,1,0);
function go(p,f,v,mode,o={}){const s=mk(T),S=s.S;Object.assign(s.CFG,{plane:p,field:f,bumps:0,local:0});s.S.wind={spd:0,dir:0,gust:0};s.place('takeoff');
 const B=s.ENV.blocks.find(b=>f==='turangi'?b[0]>17&&b[1]===0:Math.abs(s.relief(b[0],b[1]+8)-s.relief(b[0],b[1]-4))<1.5&&Math.abs(s.relief(b[0]+2,b[1])-s.relief(b[0]-2,b[1]))<.5)||s.ENV.blocks[5];
 const g=s.AC.plane.gear[0],ox=mode==='L'?g:mode==='R'?-g:0,z=B[1]+5;const x=B[0]+ox;S.q.identity();const sl=Math.atan((s.relief(x,z-2)-s.relief(x,z+2))/4);S.q.setFromAxisAngle(new T.Vector3(1,0,0),s.AC.pitch3+sl);
 S.pos.set(x,0,z);let y=-1e9;for(const G of S.gear){const r=G.r.clone().applyQuaternion(S.q);y=Math.max(y,s.relief(x+r.x,z+r.z)-r.y);}S.pos.y=y;S.vel.set(0,Math.tan(sl)*v,-v);S.thr=S.thrEff=o.thr||0;if(o.off){S.engineOut=true;S.rpm=0;}S.ctl.p=1;
 let why=null,mu=1,t=0;for(let i=0;i<240*12;i++){if(S.crashed){why=why||S.crashed;s.wreck(1/240);}else s.step(1/240);const up=Y.clone().applyQuaternion(S.q).y;if(up<mu)mu=up;if(S.wk&&S.wk.done)break;}
 const up=Y.clone().applyQuaternion(S.q).y;return `${p.padEnd(3)} ${f.slice(0,4)} ${mode} ${String(v).padStart(4)} m/s: ${(why||'no crash').padEnd(24)} lowest up ${mu.toFixed(2)} end up ${up.toFixed(2)} moved ${(B[1]+5-S.pos.z).toFixed(1)}${mu<-.3?'  FLIPPED':''}`;}
module.exports=go;
if(require.main===module)for(const p of['s6','cub','cat','paw']){for(const v of[1.2,5,8,12,17,24])for(const m of['L','C'])console.log(go(p,'turangi',v,m));console.log(go(p,'topdress',12,'L'));console.log(go(p,'oneway',12,'L'));}
