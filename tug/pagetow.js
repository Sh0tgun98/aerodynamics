// Fly whole tows inside the page itself, faster than real time. node pagetow.js <case> [phone|desk] [field]
const pp=require('./pp.js'),fs=require('fs');const which=process.argv[2]||'free',ph=process.argv[3];
const V={phone:{width:390,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:1},small:{width:360,height:640,isMobile:true,hasTouch:true,deviceScaleFactor:1},land:{width:780,height:360,isMobile:true,hasTouch:true,deviceScaleFactor:1}}[ph]||{width:1200,height:760,deviceScaleFactor:1};
const {pilot}=require('./towbot.js'),job=require('./fulltow.js');
(async()=>{const[b,p]=await pp('dev.html',{vp:V});const w=ms=>new Promise(r=>setTimeout(r,ms)),shot=async n=>{await w(700);await p.screenshot({path:`pt_${which}_${ph||'d'}_${n}.png`});};await w(1200);
 await p.evaluate(`window.cl=(v,a,b)=>Math.max(a,Math.min(b,v));window.D=57.2958;window.dt=1/240;window.ang=h=>((h+180)%360+360)%360-180;window.pilot=${pilot};window.job=${job};window.jc={};window.evs=[];
 window.run=(secs,until,hook)=>{const S=T.S,n=secs*240;for(let i=0;i<n;i++){const q=job(S,T.TW,jc,T.sim.relief);jc.ph=q;if(hook)hook(S);if(S.crashed)return'crash '+S.crashed;T.TW.step(1/240);T.TR.step(1/240);T.sim.step(1/240);T.towWatch(1/240);T.trafWatch();T.watch(1/240);if(T.deb())return'debrief';if(until&&until(S,q))return'ok '+q;}return'time '+jc.ph;}`);
 const go=(s,u,h)=>p.evaluate(`run(${s},${u||'null'},${h||'null'})`);
 const les=which[0]==='t';if(les)await p.evaluate(id=>T.lesson(T.LESSONS.findIndex(l=>l.id===id)),which);else{const fd=process.argv[4];if(fd){await p.evaluate(f=>document.querySelector(`#g-field [data-v=${f}]`).click(),fd);await p.waitForFunction(f=>T.CFG.field===f,{},fd);await w(1500);}await p.evaluate(()=>{T.start('tow');});}
 await w(400);await p.evaluate(()=>T.pause(true));await shot('0');const out=[];
 const extra={t4:"S=>{if(T.TSC().sig.brk&&S.t>T.TSC().sig.brk+4&&S.t<T.TSC().sig.brk+8)S.ctl.y=.8*Math.sign(Math.sin((S.t-T.TSC().sig.brk)*5));}",t5:"S=>{const s=T.TSC().sig.stuck;if(s&&S.t>s+6&&Math.hypot(S.pos.x,S.pos.z+350)<1300)T.dropRope();}",t6:"S=>{const u=T.TSC().upT;if(u&&S.t>u+.5&&T.TW.st.tug)T.dropRope();}"}[which];
 out.push(await go(120,'(S,q)=>S.tel.agl>25',extra));await shot('1');out.push(await go(60,'(S,q)=>S.tel.agl>250',extra));await shot('2');if(which==='free'){await p.evaluate(()=>T.setCam(3));await shot('side');await p.evaluate(()=>T.setCam(4));await shot('glider');await p.evaluate(()=>T.setCam(1));await shot('cockpit');await p.evaluate(()=>T.setCam(0));}
 out.push(await go(420,"(S,q)=>T.TW.st.rel&&S.t>T.TW.st.rel.t+2",extra));await shot('3');
 for(let k=0;k<7;k++){const r=await go(120,"(S,q)=>q==='done'",extra);out.push(r);if(!/^time/.test(r))break;}
 await p.evaluate(()=>{T.S.ctl.brL=T.S.ctl.brR=1;for(let i=0;i<240*8&&!T.deb();i++){T.S.thr=0;T.S.ctl.brL=T.S.ctl.brR=.6;T.TW.step(1/240);T.TR.step(1/240);T.sim.step(1/240);T.towWatch(1/240);T.trafWatch();T.watch(1/240);}if(!T.deb())T.pause(false);});await w(2500);await shot('4');
 console.log(which,ph||'desktop',out.join(' | '));console.log(await p.evaluate(()=>JSON.stringify({sig:T.TSC().sig,ropeOn:T.TW.st.tug,card:T.towCard(T.deb()&&T.deb().A),title:document.getElementById('d-t').textContent,sub:document.getElementById('d-s').textContent,goals:[...document.querySelectorAll('#d-g li')].map(l=>l.className+' '+l.textContent),adv:document.getElementById('d-a').textContent})));
 if(which==='free'){await p.click('#d-again');await w(1500);console.log('next tow:',await p.evaluate(()=>[T.TW.st.phase,T.S.cht|0,T.deb()]));}
 await b.close();})();
