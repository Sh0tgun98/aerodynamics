// Real buttons and keys, plus each hazard, in the page. node pageui.js
const pp=require('./pp.js');let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad=1;};
(async()=>{const[b,p]=await pp('dev.html',{vp:{width:1000,height:640,hasTouch:true,deviceScaleFactor:1}});p.on('pageerror',()=>bad=1);const w=ms=>new Promise(r=>setTimeout(r,ms)),ev=f=>p.evaluate(f);await w(1000);
 await ev(()=>{T.W.sky='low';T.W.sheep=1;document.getElementById('s-job').click();});await w(800);
 const z0=await ev(()=>T.S.pos.z);await w(1500);ok(Math.abs(await ev(()=>T.S.pos.z)-z0)<.3,'brakes hold on the pad');
 await p.keyboard.down('KeyR');await w(6000);await p.keyboard.up('KeyR');const g=await ev(()=>[T.S.pos.z,T.S.tel.gs,T.JS.park]);ok(g[1]>1&&!g[2],'R opens the throttle and it rolls: '+g[1].toFixed(1)+' m/s');
 // put it over the paddock and use the real spread and dump controls
 await ev(()=>{const S=T.S;S.pos.set(-460,T.sim.relief(-460,200)+30,200);S.q.set(0,1,0,0);S.vel.set(0,0,42);S.w.set(0,0,0);S.onGround=false;});await w(300);
 await p.keyboard.press('Space');await w(500);ok(await ev(()=>T.JS.on),'space starts spreading');await w(900);await p.screenshot({path:'pt_ui_dust.png'});const h1=await ev(()=>T.S.hop);await p.touchscreen.tap(...await ev(()=>{const r=document.getElementById('spr').getBoundingClientRect();return[r.x+20,r.y+20];}));await w(300);ok(!(await ev(()=>T.JS.on))&&h1<300,'button stops it, hopper '+h1.toFixed(0)+' kg');
 await p.keyboard.press('KeyX');await w(1200);const h2=await ev(()=>[T.JS.dump,T.S.hop,T.sim.AC.mass]);ok(h2[0]||h2[1]<h1-20,'X dumps: '+h2[1].toFixed(0)+' kg left, '+h2[2].toFixed(0)+' kg all up');
 // low sun ahead on final
 await ev(()=>{const S=T.S;S.pos.set(0,T.sim.relief(0,0)+30,300);S.q.set(0,0,0,1);S.vel.set(0,-1,-28);S.w.set(0,0,0);T.JS.sheepAt=S.t;});await w(300);await ev(()=>T.pause(true));await w(500);await p.screenshot({path:'pt_ui_sun.png'});ok(await ev(()=>+document.getElementById('glare').style.opacity)>.3,'low sun glares on final');
 // sheep walk on, and leave for a low pass; hitting one is a crash
 const sh=await ev(()=>{const S=T.S,o=[];T.JS.sheepAt=S.t;T.JS.mobTo=null;for(let i=0;i<240*60;i++){S.pos.set(300,300,900);S.tel.agl=200;S.t+=1/240;T.JB.step(1/240);}const m=T.JB.mob();o.push(m.map(q=>q[0]));for(let i=0;i<240*12;i++){S.pos.set(0,m[0][1],m[0][1]);S.tel.agl=15;S.tel.gs=30;S.t+=1/240;T.JB.step(1/240);}o.push(m.map(q=>q[0]));return o;});ok(sh[0].every(x=>Math.abs(x)<6)&&sh[1].every(x=>Math.abs(x)>9),'sheep on: '+sh[0].map(x=>x.toFixed(0))+'  after a low pass: '+sh[1].map(x=>x.toFixed(0)));
 const hit=await ev(()=>{const S=T.S,m=T.JB.mob()[1];m[0]=0;m[1]=-120;T.JS.mobTo=null;T.sim.stand(0,-90,0);S.vel.set(0,2.4,-20);S.crashed=null;for(let i=0;i<240*4&&!S.crashed;i++)T.sim.step(1/240);return S.crashed;});ok(/sheep/i.test(hit||''),'running into one: '+hit);
 await b.close();process.exitCode=bad;})();
