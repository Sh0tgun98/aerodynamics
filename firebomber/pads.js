// ---------- joysticks, pedals, throttles and gamepads ----------
// Every control can be learnt: W.ctl[f] = {d:device, a:axis or b:button, c:value at rest, f:value at full}. Hats that report as an axis are {d,a,h:value}.
const AXF=[['p','Elevator','Pull the stick <b>all the way back</b> and hold it.','Now let the stick go.',1],['r','Ailerons','Push the stick <b>all the way right</b> and hold it.','Now let the stick go.',1],['y','Rudder','Push the <b>right pedal</b> all the way (or twist right) and hold it.','Now centre the pedals.',1],
 ['t','Throttle','Move the throttle to <b>full power</b>.','Now pull it back to <b>idle</b>.',0],['bl','Left brake','Press the <b>left toe brake</b> hard and hold it.','Now take your foot off.',0],['br','Right brake','Press the <b>right toe brake</b> hard and hold it.','Now take your foot off.',0]];
const BTF=[['bb','Both brakes'],['fd','Flaps down'],['fu','Flaps up'],['tu','Trim nose up'],['td','Trim nose down'],['cam','Camera'],['pau','Pause'],['re','Restart'],['spr','Drop the lot'],['dmp','Drop a half or a share'],['cov','Coverage level'],['rv','Reverse thrust, hold']];
const PADB={spr:0,dmp:1,bb:2,cam:3,re:8,pau:9,tu:13,td:12,fu:14,fd:15,cov:11}; // the usual gamepad layout, for anything not assigned
const CTLK=[...AXF,...BTF].map(f=>f[0]);
const padSt={},padWas={};let padL=[],LRN=null,thrAt=null,padCtl={};
const pads=()=>{let L=[];try{L=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false):[];}catch(e){}const n={};
 return L.map(g=>{const k=g.id+'#'+(n[g.id]=(n[g.id]||0)+1),s=padSt[k]||(padSt[k]={live:[],pre:[]});const a=g.axes.map((v,i)=>{ // browsers report 0 until an axis first moves, so ignore it until then
   if(s.pre[i]===undefined)s.pre[i]=v;if(!s.live[i]&&(v!==0&&s.pre[i]!==0||Math.abs(v-s.pre[i])>.02)){s.live[i]=1;if(s.pre[i]===0&&Math.abs(v)>.3)s.jump=s.jump||{},s.jump[i]=1;}s.pre[i]=v;return v;});
  return{k,id:g.id.replace(/\s*\((STANDARD|Vendor).*$/i,'').trim()||'Controller',std:g.mapping==='standard',a,b:g.buttons.map(b=>b.value||(b.pressed?1:0)),live:s.live,s};});};
const ctlOf=f=>W.ctl&&W.ctl[f],has=f=>{const m=ctlOf(f);return!!m&&padL.some(g=>g.k===m.d);}; // settings for something unplugged are kept, but don't get in the way
function raw(m){const g=padL.find(g=>g.k===m.d);if(!g)return null;if(m.b!==undefined)return g.b[m.b]||0;return g.live[m.a]?g.a[m.a]:null;}
function axv(f){const m=ctlOf(f);if(!m)return null;const v=raw(m);if(v===null)return null;let x=(v-m.c)/((m.f-m.c)||1)*1.03;const two=f==='p'||f==='r'||f==='y';const q=two?.02:.04;x=Math.abs(x)<q?0:(x-Math.sign(x)*q)/(1-q);return clamp(x,two?-1:0,1);}
function btn(f){const m=ctlOf(f);if(has(f)){const v=raw(m);if(v===null)return false;return m.h!==undefined?Math.abs(v-m.h)<.12:v>.5;}
 const i=PADB[f];return padL.some(g=>g.std&&g.b[i]>.5&&!Object.values(W.ctl||{}).some(q=>q.d===g.k&&q.b===i));}
const dz=v=>Math.abs(v)<0.08?0:(v-Math.sign(v)*0.08)/0.92;
function readPad(dt){
 padL=pads();const o={p:0,r:0,y:0,bl:0,br:0,tr:0,rev:false,rv:false,on:padL.length>0,id:padL.map(g=>g.id).join(' + ')};
 if(LRN){learn(dt);return o;}
 const used=(g,i)=>Object.values(W.ctl||{}).some(q=>q.d===g.k&&q.a===i);
 for(const g of padL){const ax=i=>used(g,i)?0:dz(g.a[i]||0); // defaults. An unknown stick only gets its first two axes: anything else would be a guess
  if(!has('r'))o.r+=ax(0);if(!has('p'))o.p+=ax(1);if(!g.std)continue;if(!has('y'))o.y+=ax(2);
  if(!has('t')){const v=(g.b[7]||0)-(g.b[6]||0);if(Math.abs(v)>.05)thr=clamp(thr+v*dt*.8,0,1);if(v<-.5)o.rev=true;}if(!has('bl')&&g.b[4]>.5)o.bl=1;if(!has('br')&&g.b[5]>.5)o.br=1;}
 for(const k of['p','r','y','bl','br']){const v=axv(k);if(v!==null)o[k]+=v;}
 {const v=axv('t');if(v!==null){if(thrAt===null)thrAt=v;if(Math.abs(v-thrAt)>.008){thr=v;thrAt=v;}}} // the lever takes over as soon as you move it
 if(btn('bb'))o.bl=o.br=1;if(btn('rv'))o.rv=true;
 const free=$('menu').hidden&&!DB;for(const [f] of BTF){const d=btn(f),e=d&&!padWas[f];padWas[f]=d;if(!free)continue;
  if(f==='tu'&&d)o.tr+=1;if(f==='td'&&d)o.tr-=1;if(!e)continue;
  if(f==='fd')setFlap(S.flap+1);if(f==='fu')setFlap(S.flap-1);if(f==='cam')cycleCam();if(f==='pau')togglePause();if(f==='re')again();if(f==='spr')spreadBtn();if(f==='dmp')dumpBtn();if(f==='cov')covStep();}
 padCtl=o;return o;}
// ---------- learning ----------
const LSAY=(t,s='')=>{$('l-t').innerHTML=t;$('l-s').textContent=s;};
function learnGo(q){LRN={q,step:0};$('ctl-l').hidden=false;$('ctl-l').scrollIntoView({block:'nearest'});learnStep();}
function learnStep(){if(!LRN)return;if(!LRN.q.length){learnEnd();return;}const f=LRN.f=LRN.q[0],A=AXF.find(a=>a[0]===f);Object.assign(LRN,{A,step:1,base:null,hit:null,st:0,wait:.25,cap:LRN.all?`Control ${LRN.n-LRN.q.length+1} of ${LRN.n}`:''});
 LSAY(A?A[2]:`Press the button for <b>${BTF.find(b=>b[0]===f)[1].toLowerCase()}</b>.`,padL.length?LRN.cap:'Nothing connected yet. Plug it in and press a button on it.');}
function learnEnd(msg){const all=LRN&&LRN.all&&!msg;LRN=null;$('ctl-l').hidden=true;thrAt=null;for(const k in padWas)padWas[k]=true;padUI();save();if(all)$('ctl-n').textContent='Done. Move everything and check that the bars follow.';}
function learnSet(m){W.ctl=W.ctl||{};for(const k in W.ctl){const q=W.ctl[k];if(q.d===m.d&&q.a===m.a&&q.b===m.b&&q.h===m.h)delete W.ctl[k];}W.ctl[LRN.f]=m;LRN.q.shift();padUI();learnStep();}
function learn(dt){const L=LRN;if(!padL.length)return;if((L.wait-=dt)>0)return;
 if(!L.base){L.base={};for(const g of padL)L.base[g.k]={a:g.a.slice(),b:g.b.slice()};$('l-s').textContent=L.cap;}
 const two=L.A&&L.A[4];
 if(L.step===1){let best=null;
  for(const g of padL){let B=L.base[g.k];if(!B){B=L.base[g.k]={a:g.a.slice(),b:g.b.slice()};}
   if(g.s.jump){for(const i in g.s.jump)B.a[i]=g.a[i];g.s.jump=null;} // first report of an axis, not a movement
   if(!L.A){for(let i=0;i<g.b.length;i++)if(g.b[i]>.5&&B.b[i]<.5){learnSet({d:g.k,b:i});return;}for(let i=0;i<g.a.length;i++)if(Math.abs(B.a[i])>1.05&&Math.abs(g.a[i])<=1.01){learnSet({d:g.k,a:i,h:g.a[i]});return;}continue;}
   g.a.forEach((v,i)=>{const t=Math.abs(v-B.a[i]);if(Math.abs(B.a[i])<=1.05&&t>.45&&(!best||t>best.t))best={d:g.k,a:i,t,v};});if(!two)g.b.forEach((v,i)=>{const t=v-B.b[i];if(t>.45&&(!best||t>best.t))best={d:g.k,b:i,t,v};});}
  if(!best){L.hit=null;return;}const s=L.hit&&L.hit.d===best.d&&L.hit.a===best.a&&L.hit.b===best.b&&Math.abs(L.hit.v-best.v)<.05;if(!s){L.hit=best;L.st=0;return;}
  if((L.st+=dt)>.45){L.full=best;L.step=2;L.st=0;L.v=best.v;LSAY(L.A[3],L.cap);}return;}
 const g=padL.find(g=>g.k===L.full.d);if(!g)return;const v=L.full.b!==undefined?g.b[L.full.b]:g.a[L.full.a];
 if(Math.abs(v-L.full.v)<.35){L.st=0;L.v=v;if(Math.abs(v)>Math.abs(L.full.v)&&v*L.full.v>0)L.full.v=v;return;}if(Math.abs(v-L.v)>.04){L.v=v;L.st=0;return;}
 if((L.st+=dt)>.45){const m={d:L.full.d,c:+v.toFixed(3),f:+L.full.v.toFixed(3)};if(L.full.b!==undefined)m.b=L.full.b;else m.a=L.full.a;learnSet(m);}}
// ---------- the panel ----------
function padUI(){const nm=m=>{if(!m)return'';const g=m.d.replace(/#\d+$/,'').replace(/\s*\((STANDARD|Vendor).*$/i,'');return(has(Object.keys(W.ctl).find(k=>W.ctl[k]===m))?'':'unplugged: ')+(m.b!==undefined?'button '+(m.b+1):m.h!==undefined?'hat':'axis '+(m.a+1))+' · '+g;};
 const std=padL.some(g=>g.std),row=(f,n,ax)=>{const m=ctlOf(f);return`<div class="cr"><span>${n}<small>${m?nm(m):std?'gamepad default':ax&&/^[pr]$/.test(f)&&padL.length?'best guess':'not set'}</small></span>${ax?`<i id="cm-${f}" class="${/^[pry]$/.test(f)?'c':''}"><b></b></i>`:`<i id="cm-${f}" class="d"></i>`}<button data-set="${f}" aria-label="Set ${n}">Set</button>${m?`<button data-clr="${f}" aria-label="Clear ${n}">×</button>`:'<em></em>'}</div>`;};
 $('ctl-ax').innerHTML=AXF.map(a=>row(a[0],a[1],1)).join('');$('ctl-bt').innerHTML=BTF.map(b=>row(b[0],b[1],0)).join('');$('ctl-x').hidden=!(W.ctl&&Object.keys(W.ctl).length);ctlSig=padL.map(g=>g.k).join();
 $('ctl-n').textContent=padL.length?'Connected: '+padL.map(g=>g.id).join(', ')+'.':'Plug in your stick and pedals, then press a button on each. Browsers hide them until you do.';}
let ctlSig=null;
function ctlTick(){if($('menu').hidden||!$('ctl').open)return;if(ctlSig!==padL.map(g=>g.k).join())padUI();
 for(const [f] of AXF){const e=document.getElementById('cm-'+f).firstChild,two=/^[pry]$/.test(f);let v=LRN?(axv(f)||0):f==='t'?(axv('t')??thr):padCtl[f]||0;v=clamp(v,-1,1);e.style.left=(two?50+Math.min(0,v)*50:0)+'%';e.style.width=Math.abs(v)*(two?50:100)+'%';}
 for(const [f] of BTF)document.getElementById('cm-'+f).classList.toggle('on',btn(f));}
$('ctl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.set){learnGo([b.dataset.set]);}else if(b.dataset.clr){delete W.ctl[b.dataset.clr];thrAt=null;padUI();save();}
 else if(b.id==='ctl-all'){learnGo(AXF.map(a=>a[0]));LRN.all=1;LRN.n=AXF.length;learnStep();}else if(b.id==='ctl-x'){W.ctl={};thrAt=null;padUI();save();}else if(b.id==='l-skip'){LRN.q.shift();learnStep();}else if(b.id==='l-can')learnEnd('x');});
Ctl.mount($('ctl-p'),()=>{if(LRN)learnEnd('x');W.ctl=Ctl.load(SIMK,CTLK);thrAt=null;padUI();save();});
$('ctl').addEventListener('toggle',()=>{if($('ctl').open)padUI();else if(LRN)learnEnd('x');});
