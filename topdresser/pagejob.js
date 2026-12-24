// Fly the job inside the real page, faster than real time. node pagejob.js <one|tonne|j1|j2|j3|j4|j5> [phone|small|land]
const pp=require('./pp.js');const which=process.argv[2]||'one',ph=process.argv[3];
const V={phone:{width:390,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:1},small:{width:360,height:640,isMobile:true,hasTouch:true,deviceScaleFactor:1},land:{width:780,height:360,isMobile:true,hasTouch:true,deviceScaleFactor:1}}[ph]||{width:1200,height:760,deviceScaleFactor:1};
const src=require('fs').readFileSync(__dirname+'/lapbot.js','utf8');const code=src.slice(0,src.indexOf('module.exports=lap;'));
(async()=>{const[b,p]=await pp('dev.html',{vp:V});const w=ms=>new Promise(r=>setTimeout(r,ms)),shot=async n=>{await w(700);await p.screenshot({path:`pt_${which}_${ph||'d'}_${n}.png`});};await w(1200);
 await p.evaluate(`(()=>{${code.replace("const cl=","var cl=")};window.c={};window.run=(secs,until)=>{const S=T.S;for(let i=0;i<secs*240;i++){const q=lap(S,T.JB,c,T.sim.relief);c.ph=q;if(S.crashed)return'crash '+S.crashed+' at '+S.pos.x.toFixed(0)+','+S.pos.z.toFixed(0);T.JB.step(1/240);T.sim.step(1/240);T.jobWatch(1/240);T.watch(1/240);if(T.deb())return'debrief';if(until&&until(S,q))return'ok '+q;}return'time '+c.ph;};})()`);
 const go=(s,u)=>p.evaluate(`run(${s},${u||'null'})`),out=[];
 if(which[0]==='j')await p.evaluate(id=>T.lesson(T.LESSONS.findIndex(l=>l.id===id)),which);else await p.evaluate(k=>{T.W.job=k;T.W.sheep=0;document.getElementById('s-job').click();},which);
 await w(300);await p.evaluate(()=>T.pause(true));await shot('0');out.push(await go(40,'(S,q)=>S.tel.agl>12&&S.pos.z>20'));await shot('1');
 out.push(await go(200,"(S,q)=>T.JS.on&&S.pos.z<360"));await shot('2');out.push(await go(400,"(S,q)=>q==='final'&&S.pos.z<230"));await shot('3');out.push(await go(60,"(S,q)=>q==='rollout'&&S.pos.z<-150"));await shot('4');
 out.push(await go(60,"(S,q)=>T.JS.ph==='load'"));if(!/debrief/.test(out.at(-1)))await shot('5');
 for(let k=0;k<14&&/^ok|^time/.test(out.at(-1));k++)out.push(await go(120,'()=>false'));
 await p.evaluate(()=>{if(!T.deb())T.pause(false);});await w(2500);await shot('6');
 console.log(which,ph||'desktop',out.join(' | '));console.log(await p.evaluate(()=>JSON.stringify({title:document.getElementById('d-t').textContent,sub:document.getElementById('d-s').textContent,goals:[...document.querySelectorAll('#d-g li')].map(l=>l.className+' '+l.textContent),adv:document.getElementById('d-a').textContent,lap:T.JS.lap,put:T.JS.put|0})));await b.close();})();
