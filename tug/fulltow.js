// One whole job by the scripted pilot: tow, release, descend at 2300 rpm or so, land with the rope on. node fulltow.js [turangi|nzcg|lakestn]
const {make,pilot,cl,ang,D}=require('./towbot.js');const dt=1/240;
// returns after each step; state in c. Used in the page test as well
function job(S,t,c,relief){const st=t.st,P=S.pos,T=S.tel,V=(T.ias||0)*1.944;S.ctl.brL=S.ctl.brR=0;
 if(!st.rel){if(st.phase==='slack'){S.thr=st.hold&&st.took?0:.21;if(S.vel.length()>1.3||st.hold&&st.took)S.ctl.brL=S.ctl.brR=.5;}else S.thr=1;c.kt=67;c.hdg=0;c.bank=undefined;if(T.agl>120){c.leg=c.leg||1;const r=Math.hypot(P.x,P.z+700);c.bank=r>1100?-17:-14;}pilot(S,c,{});return'tow';}
 c.rt=c.rt??S.t;const el=S.t-c.rt;
 // where to go: a point 2 km out on final, then down the slope to the aim point
 const aim=c.aim??-210,h=P.y-relief(0,aim),go=(x,z)=>ang(Math.atan2(x-P.x,-(z-P.z))*D);
 if(!c.fin){const ez=2300,d=Math.hypot(P.x,P.z-ez);const lead=Math.abs(P.x)>500?P.x*.0:0;c.hdg=go(lead,ez);const e=ang(c.hdg-(T.hdg||0));
  const lowTg=230,need=h>lowTg+40;c.bank=el<4?-25:cl(e*1.1,-25,25);c.kt=need?98:72;S.thr=Math.max(need?.42:.55,1-el/15*(need?.58:.45));if(h<lowTg-15)S.thr=.85;
  if(d<450){if(h>lowTg+70){c.bank=-25;}else c.fin=1;}}
 if(c.fin){const dz=P.z-aim;S.flap=h<200?2:1;if(Math.abs(P.x)<60&&!c.fl)c.xi=cl((c.xi||0)+P.x*dt*.06,-9,9);c.hdg=cl(-P.x*.3-S.vel.x*1.2-(c.xi||0),-50,50);const e=ang(c.hdg-(T.hdg||0));const bl=h>90?25:h>40?12:6;c.bank=cl(e*1.2,-bl,bl);if(dz>1500&&Math.abs(P.x)>150)c.bank=cl(ang(go(0,P.z-600)-(T.hdg||0))*1.2,-25,25);
  const tg=Math.max(0,dz)*.105+3,er=tg-h;c.kt=h<60?56:62;c.thI=cl((c.thI||0)+er*dt*.004,-.2,.3);S.thr=cl(.3+c.thI+er*.03-S.vel.y*.0-(S.vel.y+3.2)*.06,.04,1);
  if(T.agl<5.5||c.fl){c.fl=1;S.thr=0;const wl=T.agl-.4,vt=-cl(wl*.55,.35,2.4);c.pit=cl((c.pit??T.pitch)+dt*cl((vt-S.vel.y)*3.2-T.pitch*0,0,5),-1,11.5);c.pitch=c.pit;c.bank=cl(-S.vel.x*3-P.x*.2,-3,3);}}
 if(S.onGround&&c.fl)c.dn=1;if(c.dn){S.thr=0;S.ctl.p=V<36?1:cl(c.pi+(9-T.pitch)*.08-S.w.x*1.0,-.3,.9);{const rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D;S.ctl.r=cl(rl*.08+S.w.z*.9,-1,1);}const hd=ang(T.hdg||0);S.ctl.y=cl(-(hd*.08+P.x*.05+S.vel.x*.1)+S.w.y*1.4,-1,1);if(S.vel.length()<9)S.ctl.brL=S.ctl.brR=.2;return S.vel.length()<.6?'done':'roll';}
 pilot(S,c,{});return c.fin?'final':'down';}
module.exports=job;
if(require.main===module){const W=[{spd:0},{spd:3,dir:10,gust:.1,therm:3},{spd:3.1,dir:10,gust:.15,therm:3},{spd:4,dir:330,gust:.15,therm:2},{spd:3.1,dir:30,gust:.15,therm:3}];const one=process.argv[2],field=process.argv[3]||'turangi';
 if(one===undefined||isNaN(one)){const fd=one||'turangi';const {spawn}=require('child_process');let bad=0;Promise.all(W.map((w,i)=>new Promise(r=>{let o='';const c=spawn(process.execPath,[__filename,i,fd]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{if(k)bad=1;console.log(o.trim());r();});}))).then(()=>process.exitCode=bad);}
 else{const {S,t,s}=make({cfg:{field},wind:W[one],tow:{pilot:'club'}});const c={},ev=[];let p='',q='',mc=0,L='';for(let i=0;i<240*900;i++){q=job(S,t,c,s.relief);if(q!==p){L+=` ${q}@${S.t.toFixed(0)}(${S.pos.x|0},${S.pos.z|0},${S.tel.agl|0} m,${S.cht|0}C)`;p=q;}t.step(dt);s.step(dt);mc=Math.min(mc,t.st.rel?t.st.dT:0);ev.push(...t.st.ev.splice(0));if(S.crashed||q==='done')break;}
  const R=t.st.rel||{},off=R.aal-t.O.target;console.log('  released',Math.round(R.aal*3.281),'ft above the field,',Math.round(R.agl*3.281),'ft above the ground below; asked',Math.round(t.O.target*3.281));const bad=!(off>-62&&off<25)||S.crashed||q!=='done'||t.st.wear>.6||ev.some(e=>/fence|link|crash/.test(e[0]));console.log(bad?'FAIL':'ok','full tow,',field,'wind',JSON.stringify(W[one]),L,'| cooling',mc.toFixed(0),'| rope on',t.st.tug,'|',ev.map(e=>e[0]).join(' '),S.crashed||'');process.exitCode=bad?1:0;}}
