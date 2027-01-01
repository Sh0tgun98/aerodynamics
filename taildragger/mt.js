const pp=require('./pp.js');(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const S=[];for(const [n,W,H,m] of[['p',390,780,1],['s',360,640,1],['l',780,360,1],['d',1200,800,0]]){const[b,p]=await pp('dev.html',{vp:{width:W,height:H,deviceScaleFactor:1,isMobile:!!m,hasTouch:!!m}});p.on('pageerror',e=>console.log('ERR',e.message));await w(600);
 for(const t of['fly','les','wx','set','help']){await p.evaluate(t=>document.getElementById('t-'+t).click(),t);await w(80);const o=await p.evaluate(()=>{const e=document.getElementById('panes'),c=document.getElementById('card').getBoundingClientRect();let wide=0;document.querySelectorAll('#card *').forEach(x=>{const r=x.getBoundingClientRect();if(r.width&&r.right>c.right+1)wide++;});return[e.clientHeight,e.scrollHeight,wide];});console.log(n,t,'visible',o[0],'content',o[1],'screens',(o[1]/o[0]).toFixed(1),o[2]?'OVERFLOW '+o[2]:'');if(n==='p'||(t==='fly'&&n!=='p')||(n==='d'&&t==='wx')){const f=`mt_${n}_${t}.png`;await p.screenshot({path:f});S.push(f);}}await b.close();}
require('child_process').execFileSync('python3',['-c',`import cv2,numpy as np
S='''${S.join(' ')}'''.split()
im={s:cv2.imread(s) for s in S};P=[im[s] for s in S if s.startswith('mt_p')]
top=cv2.hconcat(P);r=[im['mt_s_fly.png'],im['mt_l_fly.png'],cv2.resize(im['mt_d_fly.png'],(900,600)),]
h=640;r=[cv2.copyMakeBorder(x,0,h-x.shape[0],0,10,0) for x in r];bot=cv2.hconcat(r);W=max(top.shape[1],bot.shape[1])
q=lambda x:cv2.copyMakeBorder(x,0,0,0,W-x.shape[1],0)
cv2.imwrite('mt.png',cv2.vconcat([q(top),q(bot)]))`]);})();
