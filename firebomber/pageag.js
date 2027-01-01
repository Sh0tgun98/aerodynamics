// Each turbine aircraft in the page: pick it, start a job, drop a share, and the Cresco's own landing lessons. node pageag.js
const pp=require('./pp.js');let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad=1;};
(async()=>{const[b,p]=await pp('dev.html',{vp:{width:1000,height:640,hasTouch:true,deviceScaleFactor:1}});p.on('pageerror',e=>{bad=1;console.log('PAGEERR',e.message);});const w=ms=>new Promise(r=>setTimeout(r,ms)),ev=(f,a)=>p.evaluate(f,a);await w(900);
 for(const [id,fl,bag] of[['at5',10,1500],['s2r',15,1500],['cre',20,1200],['at8',10,2200]]){
  await ev(i=>{const m=document.getElementById('menu');if(m.hidden)document.getElementById('b-menu').click();document.getElementById('t-fly').click();document.querySelector(`#g-ac [data-v=${i}]`).click();},id);await w(300);
  ok(await ev(a=>T.CFG.plane===a[0]&&T.CFG.field==='home'&&T.CFG.bag===a[1]&&T.CFG.tws===(a[0]==='cre'?'std':'lock')&&document.getElementById('g-base').offsetParent===null,[id,bag]),id+': loads, long strip, wheel');
  await ev(()=>{T.W.job='grass';T.W.day='mild';document.getElementById('s-job').click();});await w(1000);
  const q=await ev(()=>[T.S.FLAPS[T.S.flap],Math.round(T.S.hop),T.S.tel.gs,T.S.crashed,document.getElementById('tw').textContent,document.getElementById('hop').textContent]);ok(q[0]===fl&&q[1]===bag&&q[2]<.4&&!q[3]&&q[5]==='Reverse',id+' ready: '+q.join(', '));
  await ev(()=>{const S=T.S;S.pos.set(300,T.sim.relief(300,-900)+27,-900);S.q.set(0,0,0,1);S.vel.set(0,0,-50);S.w.set(0,0,0);S.onGround=false;S.crashed=null;T.setThr(.6);T.JB.st.ph='fly';});await w(150);await p.keyboard.press('Space');{const t0=await ev(()=>T.S.t);await p.waitForFunction(t=>T.S.t>t+4,{timeout:20000},t0);}
  const d=await ev(()=>[T.S.hop,T.JS.drops.length]);ok(d[0]<5&&d[1]===1,id+' salvo: '+d[0].toFixed(0)+' L left');}
 await ev(()=>{document.getElementById('b-menu').hidden||document.getElementById('b-menu').click();document.getElementById('t-fly').click();document.querySelector('#g-ac [data-v=cre]').click();});await w(300);
 const n=await ev(async()=>{const o=[];for(let i=0;i<12;i++){T.lesson(i);await new Promise(r=>setTimeout(r,200));const e=document.getElementById('msg')||document.body;o.push(T.S.crashed||'');}return o;});ok(n.every(x=>!x),'Cresco: all 12 lessons start');
 await b.close();process.exitCode=bad;})();
