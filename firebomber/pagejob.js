// Fly a fire inside the real page, faster than real time. node pagejob.js <grass|house|shift|f1..f6> [phone|small|land] [hill|at5|s2r|cre|at8]
const pp=require('./pp.js');const which=process.argv[2]||'grass',ph=process.argv[3]||'desk',hill=process.argv[4]==='hill',at=['at5','s2r','cre','at8'].includes(process.argv[4])&&process.argv[4];
const M=(w,h)=>({width:w,height:h,isMobile:true,hasTouch:true,deviceScaleFactor:1}),V={phone:M(390,780),small:M(360,640),land:M(780,360)}[ph]||{width:1200,height:760,deviceScaleFactor:1};
const src=require('fs').readFileSync(__dirname+'/lapbot.js','utf8');const code=src.slice(0,src.indexOf('module.exports=lap;'));
(async()=>{let errs=0;const[b,p]=await pp('dev.html',{vp:V});p.on('pageerror',e=>{errs++;console.log('PAGEERR',e.message);});const w=ms=>new Promise(r=>setTimeout(r,ms)),shot=async n=>{await w(600);await p.screenshot({path:`pt_${which}_${ph}${hill?'_hill':at?'_'+at:''}_${n}.png`});};await w(1000);
 await p.evaluate(`(()=>{${code.replace("const cl=","var cl=")};window.c={};window.run=(secs,until)=>{const S=T.S;for(let i=0;i<secs*240;i++){const q=lap(S,T.JB,c,T.sim.relief);c.ph=q;if(S.crashed)return'crash '+S.crashed+' at '+S.pos.x.toFixed(0)+','+S.pos.z.toFixed(0);T.JB.step(1/240);T.sim.step(1/240);T.jobWatch(1/240);T.watch(1/240);if(T.deb())return'debrief';if(until&&until(S,q))return'ok '+q+' '+S.t.toFixed(0);}return'time '+c.ph;};})()`);
 const go=(s,u)=>p.evaluate(`run(${s},${u||'null'})`),out=[];
 if(at)await p.evaluate(a=>document.querySelector(`#g-ac [data-v=${a}]`).click(),at);
 if(/^f\d/.test(which))await p.evaluate(id=>T.lesson(T.LESSONS.findIndex(l=>l.id===id)),which);else await p.evaluate(([k,h])=>{if(h)document.querySelector('#g-base button:nth-child(2)').click();T.W.job=k;T.W.day=k==='grass'?'mild':'dry';document.getElementById('s-job').click();},[which,hill]);
 await w(300);await p.evaluate(()=>T.pause(true));await shot('0');out.push(await go(60,'(S,q)=>S.tel.agl>25'));await shot('1');
 out.push(await go(300,"(S,q)=>c.st==='line'&&c.al>-260&&Math.abs(S.tel.agl)<60"));await shot('2');
 out.push(await go(300,"(S,q)=>T.JS.dump"));await go(.9);await p.evaluate(()=>T.pause(false));await w(500);await p.evaluate(()=>T.pause(true));await shot('3');
 out.push(await go(600,"(S,q)=>T.JS.ph==='load'"));if(!/debrief/.test(out.at(-1)))await shot('4');
 for(let k=0;k<16&&/^ok|^time/.test(out.at(-1));k++)out.push(await go(100,'()=>false'));
 await p.evaluate(()=>{if(!T.deb())T.pause(false);});await w(2000);await shot('5');
 console.log(which,ph,hill?'hill':at||'flat',errs?'FAIL page errors':'',out.join(' | '));console.log(await p.evaluate(()=>JSON.stringify({title:document.getElementById('d-t').textContent,sub:document.getElementById('d-s').textContent,goals:[...document.querySelectorAll('#d-g li')].map(l=>l.className+' '+l.textContent),adv:document.getElementById('d-a').textContent,lap:T.JS.lap})));await b.close();})();
