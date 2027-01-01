// ---------- control profiles shared by every sim on this site ----------
// Kept in this browser under one key: {v,cur:'name',list:{name:{function:{d,a|b,c,f}}},from:{sim:1},td:'...'}.
// Each sim reads and writes only the functions it knows, so a button set up in one never upsets another.
const Ctl=(()=>{const KEY='aero-controls-1',FIRST='My controls';let prof=FIRST,was='{}';
 const okM=m=>m&&typeof m==='object'&&typeof m.d==='string'&&m.d.length<300&&!/[<>]/.test(m.d)&&(Number.isInteger(m.a)||Number.isInteger(m.b)),
  clean=o=>{const r={};for(const k in o||{})if(/^[a-z]{1,4}$/.test(k)&&okM(o[k])){const q={d:o[k].d};for(const n of['a','b','c','f','h'])if(typeof o[k][n]==='number')q[n]=o[k][n];r[k]=q;}return r;},
  nameOf=s=>String(s||'').replace(/[<>]/g,'').trim().slice(0,40);
 const read=()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}const list={};for(const n in d.list||{})if(nameOf(n)===n&&n!=='__proto__')list[n]=clean(d.list[n]);if(!Object.keys(list).length)list[FIRST]={};return{v:1,cur:Object.hasOwn(list,d.cur)?d.cur:Object.keys(list)[0],list,from:d.from||{},td:d.td||''};};
 const write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});return true;}catch(e){return false;}};
 const same=(p,q)=>p.d===q.d&&p.a===q.a&&p.b===q.b&&p.h===q.h,pick=(m,keys)=>{const r={};for(const k of keys)if(m[k])r[k]=m[k];return r;};
 // the current mapping for this sim. The first time, anything already set up in it is added to the shared one
 const load=(sim,keys,old)=>{const d=read(),m=d.list[d.cur];if(!d.from[sim]){old=clean(old);for(const k of keys)if(old[k]&&!m[k]&&!keys.some(j=>m[j]&&same(m[j],old[k])))m[k]=old[k];d.from[sim]=1;write(d);}prof=d.cur;const r=pick(m,keys);was=JSON.stringify(r);return r;};
 const save=(keys,ctl)=>{const c=pick(clean(ctl),keys),s=JSON.stringify(c);if(s===was)return;const d=read(),m=d.list[prof];if(!m)return;for(const k of keys)delete m[k];Object.assign(m,c);was=s;write(d);};
 // the original Taildragger keeps its own copy and its code is left alone, so the front page carries changes both ways
 const TD='td-cfg2',TDK=['p','r','y','t','bl','br','bb','fd','fu','tu','td','cam','pau','re','hop'];
 const original=()=>{let o={};try{o=JSON.parse(localStorage.getItem(TD))||{};}catch(e){}const d=read(),m=d.list[d.cur],theirs=JSON.stringify(pick(clean(o.w&&o.w.ctl),TDK));
  if(theirs!==d.td&&theirs!=='{}'){const t=JSON.parse(theirs);if(d.td)for(const k of TDK)delete m[k];for(const k of TDK)if(t[k]&&!m[k])m[k]=t[k];}
  const ours=pick(m,TDK);d.td=JSON.stringify(ours);if(d.td!==theirs){o.w=o.w||{};o.w.ctl=ours;try{localStorage.setItem(TD,JSON.stringify(o));}catch(e){}}write(d);};
 // the panel: choose, add, rename, delete, back up, restore. changed() runs after the current profile is different
 const mount=(el,changed)=>{if(!document.getElementById('cp-css')){const s=document.createElement('style');s.id='cp-css';s.textContent='.cp{margin:8px 0 12px}.cp label{display:block;font-weight:800;margin-bottom:4px}.cp select{width:100%;min-height:44px;font:inherit;font-size:16px;padding:0 10px;border-radius:10px;border:1px solid rgba(128,150,170,.5);background:#16293a;color:#f6f8fb}.cp div{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.cp div button{flex:1 1 84px;min-height:44px;padding:0 8px}.cp p{margin:6px 0 0;min-height:1.4em;font-size:14px}';document.head.append(s);}
  el.classList.add('cp');el.innerHTML='<label for="cp-s">Control profile</label><select id="cp-s"></select><div><button type="button" data-cp="new">New</button><button type="button" data-cp="ren">Rename</button><button type="button" data-cp="del">Delete</button><button type="button" data-cp="out">Back up</button><button type="button" data-cp="in">Restore</button></div><input id="cp-f" type="file" accept=".json,application/json" aria-label="Backup file" hidden><p role="status"></p>';
  const sel=el.querySelector('select'),msg=el.querySelector('p'),file=el.querySelector('input'),say=t=>msg.textContent=t;
  const draw=()=>{const d=read();sel.replaceChildren(...Object.keys(d.list).map(n=>{const o=document.createElement('option');o.value=o.textContent=n;o.selected=n===d.cur;return o;}));el.querySelector('[data-cp=del]').disabled=Object.keys(d.list).length<2;};
  const go=(d,t)=>{if(!write(d)){say('This browser will not let the page save anything.');return;}prof=d.cur;draw();changed();say(t);};
  const ask=(t,v)=>{const d=read(),n=nameOf(prompt(t,v));if(!n||n===v)return null;if(Object.hasOwn(d.list,n)||n==='__proto__'){say('There is already a profile called '+n+'.');return null;}return[d,n];};
  sel.onchange=()=>{const d=read();d.cur=sel.value;go(d,'Using '+d.cur+' in every sim.');};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const k=b.dataset.cp;
   if(k==='new'){const q=ask('Name the new profile, such as the stick you use with it','');if(q){q[0].list[q[1]]={};q[0].cur=q[1];go(q[0],q[1]+' is empty. Set up the stick and pedals for it.');}}
   else if(k==='ren'){const o=read().cur,q=ask('New name',o);if(q){const l={};for(const n in q[0].list)l[n===o?q[1]:n]=q[0].list[n];q[0].list=l;q[0].cur=q[1];go(q[0],'Renamed.');}}
   else if(k==='del'){const d=read();if(Object.keys(d.list).length>1&&confirm('Delete the profile '+d.cur+'?')){const o=d.cur;delete d.list[o];d.cur=Object.keys(d.list)[0];go(d,'Deleted '+o+'.');}}
   else if(k==='out'){const d=read(),u=URL.createObjectURL(new Blob([JSON.stringify({aeroControls:1,cur:d.cur,list:d.list},null,1)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='flight-controls.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);say('Saved as flight-controls.json in your downloads.');}
   else if(k==='in')file.click();});
  file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;let j;try{j=JSON.parse(await f.text());}catch(e){}if(!j||j.aeroControls!==1||!j.list){say('That is not a controls backup.');return;}
   const d=read(),N=Object.keys(j.list).filter(n=>nameOf(n)===n&&n!=='__proto__').slice(0,50),hit=N.filter(n=>Object.hasOwn(d.list,n)&&Object.keys(d.list[n]).length);if(!N.length){say('There are no profiles in that file.');return;}
   if(hit.length&&!confirm('Replace '+hit.join(', ')+' with the copy in the file?'))return;for(const n of N)d.list[n]=clean(j.list[n]);if(N.includes(j.cur))d.cur=j.cur;go(d,'Restored '+N.join(', ')+'.');};
  draw();return draw;};
 return{KEY,read,load,save,original,mount};})();
