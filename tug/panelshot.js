// Pictures of the Pawnee panel: node panelshot.js . Writes pp_*.png. Look at them next to the photo.
const pp=require('./pp.js'),J={desk:[{width:1400,height:800,deviceScaleFactor:1},0],near:[{width:1400,height:700,deviceScaleFactor:2},1],phone:[{width:390,height:780,isMobile:true,hasTouch:true,deviceScaleFactor:2},0]};
Promise.all(Object.entries(J).map(async([n,[vp,near]])=>{const[b,p]=await pp('dev.html',{vp}),w=ms=>new Promise(r=>setTimeout(r,ms));p.on('pageerror',e=>{process.exitCode=1;});await w(800);
 await p.evaluate(near=>{T.start('tow');const S=T.S;S.onGround=false;S.pos.y+=250;S.vel.set(0,1,-31);S.rpm=2450;S.cht=190;T.setThr(.9);T.setCam(1);if(near){const r=T.R.render.bind(T.R);T.R.render=(s,c)=>{if(c===T.cam){c.fov=38;c.rotateX(-.50);c.updateProjectionMatrix();}r(s,c);};}},near);
 await w(1500);await p.evaluate(()=>T.pause(true));await w(700);await p.screenshot({path:`pp_${n}.png`});await b.close();}));
