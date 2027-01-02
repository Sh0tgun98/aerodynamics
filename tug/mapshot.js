// Pictures of a map, and the way the page loads it. node mapshot.js <nzcg|lakestn|turangi> [phone]
const pp=require('./pp.js');(async()=>{const id=process.argv[2],ph=process.argv[3]==='phone';const[b,p]=await pp('dev.html',{vp:ph?{width:390,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:1}:{width:1200,height:760,deviceScaleFactor:1}});
const w=ms=>new Promise(r=>setTimeout(r,ms));await p.waitForFunction('window.T');await p.evaluate(()=>document.getElementById('t-set')&&0);const t0=Date.now();
await p.evaluate(id=>document.querySelector(`#g-field [data-v=${id}]`).click(),id);await p.waitForFunction(id=>T.CFG.field===id&&T.sim.fld().name,{timeout:20000},id);console.log(id,'loaded in',Date.now()-t0,'ms');await w(2500);
console.log(await p.evaluate(()=>JSON.stringify({field:T.CFG.field,rwy:[...document.querySelectorAll('#g-rwy button')].map(b=>b.textContent),note:document.getElementById('fieldnote').textContent,wind:document.getElementById('h-wind').textContent,y:T.S.pos.y,tris:0,crashed:T.S.crashed})));
await p.evaluate(()=>{T.start('tow');T.pause(true);});await w(1500);await p.screenshot({path:`ms_${id}_start.png`});
// look from set places by moving the camera after the frame has placed it
const V={club:[40,14,120,40,0,-400],high:[300,420,900,0,0,-700],side:[-500,160,-300,60,0,-200],lake:[0,900,-2500,0,-100,6000]};
for(const k in V){await p.evaluate(v=>{const o=T.R.__r||(T.R.__r=T.R.render.bind(T.R));const r=T.sim.relief;T.R.render=(s,c)=>{if(c===T.cam){c.position.set(v[0],r(v[0],v[2])+v[1],v[2]);c.lookAt(v[3],r(v[3],v[5])+v[4],v[5]);c.updateMatrixWorld();}o(s,c);};},V[k]);await w(900);await p.screenshot({path:`ms_${id}_${k}.png`});}
console.log('draw calls',await p.evaluate(()=>T.R.info.render.calls+', triangles '+T.R.info.render.triangles));
await p.evaluate(()=>{T.R.render=T.R.__r;});await p.reload();await p.waitForFunction('window.T');await w(500);console.log('after a reload:',await p.evaluate(()=>T.CFG.field));await b.close();})().catch(e=>{console.log('FAIL',e.message);process.exit(1);});
