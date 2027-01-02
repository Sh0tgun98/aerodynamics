// A scripted tug pilot. fly(opts) runs a launch in Node and returns a log. Used by towval.js
const T=require('three'),mk=require('./phys2.js'),mkT=require('./tow.js');const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=57.2958,ang=h=>((h+180)%360+360)%360-180;
function make(o={}){const s=mk(T);Object.assign(s.CFG,{plane:'paw',field:'turangi',rwy:'02',strip:'grass',fuel:70,bag:0,pilot:85,pax:0,atrim:0,bumps:1,ridge:1,soar:1},o.cfg||{});s.S.wind={spd:0,dir:0,gust:0,therm:0,...(o.wind||{})};s.place('takeoff',{trim:.25});const S=s.S,t=mkT(T,s);
 const z0=S.pos.z;S.pos.z=(o.z??18);S.pos.y+=s.relief(0,S.pos.z)-s.relief(0,z0);Object.assign(t.O,{seed:.42,...(o.tow||{})});S.cht=0;t.place(o.gap);return{s,S,t};}
// hold heading and speed with a gentle turn; kt is the tow speed
function pilot(S,c,o){const dt=1/240,t=S.tel,V=(t.ias||0)*1.944,rl=Math.asin(cl(2*(S.q.x*S.q.y+S.q.w*S.q.z),-1,1))*D,pit=t.pitch||0,gnd=S.onGround||(t.agl<.7&&V<(o.vr||56)&&!c.fl);
 const hd=ang((t.hdg||0)-(c.hdg||0));
 if(gnd){S.ctl.y=cl(-(hd*.10+S.pos.x*.10*(o.dir||1)+S.vel.x*.12)+S.w.y*1.3,-1,1);S.ctl.r=cl(rl*.05,-1,1);const tg=V<30?null:V<(o.vr||56)?2.5:7;S.ctl.p=tg===null?.5:cl((tg-pit)*.10-S.w.x*1.2,-1,1);c.th=pit;return;}
 const bk=c.bank??cl(-hd*1.2-(t.agl<25?S.pos.x*.5:0),-15,15);S.ctl.r=cl((bk+rl)*.05+S.w.z*.9,-1,1);S.ctl.y=cl((t.beta||0)*3.5+S.w.y*.6+S.ctl.r*.1,-1,1);
 const e=(t.ias||0)-(c.kt||67)/1.944;c.I=cl((c.I||0)+e*dt*.35,-6,10);let th=t.agl<8?cl(5+e*.8,t.agl<3?4:2,9):cl(c.I+4+e*1.5,-22,14);if(c.pitch!==undefined)th=c.pitch;c.pi=cl((c.pi||0)+(th-pit)*dt*.10,-.8,.8);S.ctl.p=cl(c.pi+(th-pit)*.07-S.w.x*1.0,-1,1);}
module.exports={make,pilot,cl,ang,D};
