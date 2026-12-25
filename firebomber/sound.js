// ---------- sound: everything is synthesised from the physics, nothing is downloaded ----------
function makeAudio(X,out){
 const G=(v=0,to=out)=>{const g=X.createGain();g.gain.value=v;g.connect(to);return g;},F=(type,f,q,to)=>{const b=X.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
 const nb=X.createBuffer(1,X.sampleRate*3,X.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const noise=(to,rate=1)=>{const s=X.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,Math.random()*2);return s;};
 const wave=a=>{const im=new Float32Array(a.length+1),re=new Float32Array(a.length+1);a.forEach((v,i)=>{const p=i*i*0.7;im[i+1]=v*Math.cos(p);re[i+1]=v*Math.sin(p);});return X.createPeriodicWave(re,im);};
 const osc=(w,to)=>{const o=X.createOscillator();if(typeof w==='string')o.type=w;else o.setPeriodicWave(w);o.connect(to);o.start();return o;};
 // two-stroke twin: fires twice a rev, raspy top end. four-stroke four: fires twice a rev with half-order lumpiness, softer
 const W2=wave([.05,.22,.08,1,.06,.2,.05,.8,.05,.16,.05,.62,.04,.1,.04,.5,0,.08,0,.4,0,.06,0,.32,0,0,0,.26,0,0,0,.2]),W4=wave([.14,.34,.12,1,.1,.26,.08,.5,.06,.14,.04,.26,.03,.06,.02,.13,0,.04,0,.07]),WP=wave([1,.55,.3,.16,.09,.05]);
 const eng=G(0),lp=F('lowpass',1200,.8,eng),ws=X.createWaveShaper(),cv=new Float32Array(513);for(let i=0;i<513;i++)cv[i]=Math.tanh((i/256-1)*2.2);ws.curve=cv;ws.connect(lp);
 const drive=G(.4,ws),o1=osc(W2,drive),lump=G(0,drive.gain),lo=osc('sine',lump);
 const ind=G(0,eng),ibp=F('bandpass',900,1.1,ind);noise(ibp);
 const prop=G(0),plp=F('lowpass',700,.5,prop),o2=osc(WP,plp);
 const wind=G(0),wbp=F('bandpass',400,.55,wind);noise(wbp,.9);const hiss=G(0),hhp=F('highpass',2200,.4,hiss);noise(hhp,1.1);
 const buf=G(0),blp=F('lowpass',110,1.2,buf),bam=G(.5,blp),bl=osc('sine',G(.5,bam.gain));bl.frequency.value=11;noise(bam,.7);
 const tyre=G(0),tlp=F('lowpass',200,.9,tyre);noise(tlp,.8);const sw=G(0),swb=F('bandpass',1700,.6,sw);noise(swb,1.05);
 const sq=G(0),sqb=F('bandpass',950,3,sq),so=osc('sawtooth',sqb);
 // turbine: compressor whine, two close tones, and a steady rush of air. No firing beat
 const tb=G(0),t1=osc('sine',G(.6,tb)),t2=osc('sine',G(.35,tb)),jet=G(0),jbp=F('bandpass',1500,.5,jet);noise(jbp,1.05);
 const to=(p,v,k=.04)=>p.setTargetAtTime(v,X.currentTime,k);
 let four=null;
 const burst=(type,f,q,gain,dur,f2)=>{const t=X.currentTime,g=X.createGain(),b=X.createBiquadFilter(),s=X.createBufferSource();s.buffer=nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);b.Q.value=q;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+dur+.05);};
 const thud=(f,gain,dur)=>{const t=X.currentTime,o=X.createOscillator(),g=X.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+dur);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);};
 return{burst,thud,set(p){ // p: rpm, load, four, ratio, blades, D, ias, beta, buffet, flutter, gv, gN(0..1), sealed, long, slip, cam(0 chase 1 cockpit 2 tower), att, dop
  if(four!==p.four){four=p.four;o1.setPeriodicWave(four?W4:W2);}
  const run=p.rpm>250?1:0,ck=p.cam===1,x=p.rpm/(four?5800:6500),e=p.att;
  to(o1.frequency,Math.max(4,p.rpm/120*p.dop*((p.cyl||4)/4))); // base is half a rev for both waves
  to(drive.gain,(.32+.38*p.load)*(.8+.2*x));to(lump.gain,(.13*(1-p.load)+.02)*(x<.6?1:.3));to(lo.frequency,Math.max(2,p.rpm/240));
  to(lp.frequency,(ck?.55:1)*((four?450:700)+(four?1300:2600)*p.load+(four?900:1500)*x));
  {const T=p.turb?run:0,ng=.55+.45*p.load;to(tb.gain,T*e*(ck?.022:.045)*(.6+.4*p.load),.1);to(t1.frequency,(2300+2600*ng)*p.dop,.15);to(t2.frequency,(3450+3900*ng)*p.dop,.15);to(jet.gain,T*e*(ck?.10:.16)*(.35+.65*p.load+.6*p.rev),.1);to(jbp.frequency,700+1500*ng);}
  to(eng.gain,(p.turb?0:run)*e*(ck?.4:.34)*(.65+.35*x)*(.7+.3*p.load));to(ind.gain,(p.turb?0:run)*(.05+.35*p.load*x));to(ibp.frequency,500+900*x);
  const pr=p.rpm/p.ratio/60,tip=Math.PI*pr*p.D;to(o2.frequency,Math.max(4,pr*p.blades*p.dop));to(prop.gain,e*Math.min(.5,(tip/215)**3*.3)*(.45+.55*p.load));to(plp.frequency,250+tip*3.2);
  const q=(p.ias/45)**2,sl=1+3.2*Math.min(.5,Math.abs(p.beta));to(wind.gain,(ck?.62:.3)*Math.min(1.3,q)*sl*(p.cam===2?.2:1),.08);to(wbp.frequency,220+p.ias*13);to(hiss.gain,(ck?.05:.03)*Math.min(1.6,q*q)*sl*(p.cam===2?0:1),.08);
  to(buf.gain,(1.5*p.buffet+1.8*p.flutter)*(ck?1:.6)*(p.cam===2?.2:1));to(bl.frequency,p.flutter>.05?15:10);
  const r=Math.min(1,p.gv/22)*p.gN;to(tyre.gain,(p.sealed?.5:1)*r*(ck?1:.6)*e);to(tlp.frequency,(p.sealed?140:90)+p.gv*(p.sealed?14:7));to(sw.gain,(p.sealed?0:p.long?.24:.1)*r*e);
  to(sq.gain,p.sealed?Math.min(.12,Math.max(0,p.slip-1.6)*.04)*p.gN*e:0,.03);to(so.frequency,620+p.slip*45);}};
}
const snd={x:null,a:null,m:null,on:[0,0,0],
 wake(){try{if(!this.x){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.x=new A();const c=this.x.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.connect(this.x.destination);this.m=this.x.createGain();this.m.gain.value=0;this.m.connect(c);this.a=makeAudio(this.x,this.m);}if(this.x.state!=='running')this.x.resume();}catch(e){this.x=null;}},
 mute(){W.mute=W.mute?0:1;save();this.lab();if(!W.mute)this.wake();},lab(){$('b-snd').textContent=W.mute?'Muted':'Sound';},
 hit(k,v=1){const a=this.a;if(!a||W.mute)return;if(k==='bump'){a.thud(60+30*Math.random(),.9*v,.3);a.burst('bandpass',900+1400*Math.random(),1.5,.6*v,.22,300);return;}if(k==='leaf'){a.burst('bandpass',2600,.7,.5*v,.35,900);a.burst('highpass',3500,.7,.2*v,.2,2500);return;}if(k==='crash'){a.thud(70,1,.5);a.burst('lowpass',1800,.5,1,.9,120);a.burst('bandpass',3000,2,.4,.5,900);}else if(k==='gear'){a.thud(55,.9,.3);a.burst('bandpass',1400,4,.5,.25,500);}else{a.burst('bandpass',2200,1.5,.9,.18,700);a.thud(90,.8,.35);setTimeout(()=>a.burst('bandpass',900,5,.5,.4,300),90);}},
 update(){if(!this.a)return;const quiet=paused||W.mute||document.hidden;this.m.gain.setTargetAtTime(quiet?0:(W.vol/100)**1.5*.9,this.x.currentTime,.05);if(quiet)return;
  const t=S.tel,E=sim.AC.E,g=S.gear,dead=S.crashed&&(!S.wk||S.wk.done);let N=0,sl=0,gv=0,gr=null;
  g.forEach((q,i)=>{const n=q.N||0;if(n>0){N+=n;gr=gr||q.gr;gv=Math.max(gv,Math.abs(q.vL||0));if(!q.tail)sl=Math.max(sl,Math.abs(q.slip||0));}
   if(n>0&&!this.on[i]&&!S.crashed){const v=Math.min(1,(q.tv||0)/3);if(v>.05){this.a.thud(q.tail?95:62,(q.tail?.35:.8)*(.25+v),.22);if(!q.tail&&t.gs>9){if(q.gr&&q.gr.sealed&&!CFG.wet)this.a.burst('bandpass',1900,5,.28+.3*v,.16,1100);else this.a.burst('bandpass',700,.8,.25+.3*v,.25,300);}}}this.on[i]=n>0;});
  let att=1,dop=1;if(camMode===2){tmpv.copy(S.pos).sub(cam.position);const d=tmpv.length();att=1/(1+d/70);dop=343/(343+tmpv.dot(S.vel)/Math.max(d,1));}
  this.a.set({turb:!!E.turb,rev:S.revEff||0,rpm:dead||S.crashed&&S.rpm<250?0:S.rpm,load:S.engineOut?0:S.thrEff,four:E.hp>=80,cyl:E.cyl,ratio:E.ratio,blades:E.blades||(E.hp>=80?3:2),D:E.D,ias:dead?0:t.ias||0,beta:t.beta||0,buffet:S.crashed?0:t.buffet||0,flutter:S.crashed?0:clamp(((t.ias||0)*2.237-sim.AC.lim.vne-2)/18,0,1),gv:dead?0:S.crashed?Math.max(gv,S.wk.scr):gv,gN:S.crashed&&!dead&&S.wk.scr>.5?1:Math.min(1,N/(sim.AC.mass*9.81)),sealed:!!(gr&&gr.sealed),long:!!(gr&&gr.long),slip:sl,cam:camMode,att,dop});}};
$('c-vol').value=W.vol;$('o-vol').textContent=W.vol+'%';$('c-vol').addEventListener('input',e=>{W.vol=+e.target.value;$('o-vol').textContent=W.vol+'%';save();});snd.lab();
