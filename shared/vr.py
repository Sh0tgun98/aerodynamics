# Puts the headset view (vr.js) into a built page. Used for Tug, Topdresser and the built copy of the original Taildragger; Firebomber has its own hooks in its shell.
import os
HERE=os.path.dirname(os.path.abspath(__file__))
TIP="w?w.tip:(goals.find(g=>!g.ok&&g.tip)||{}).tip||(A.landed?A.kind+'. ':'')+'Take the headset off for the full debrief.'"
WX="{t:'Wind',id:'w-spd',out:'o-spd'},{t:'Wind from',id:'w-dir',out:'o-dir',by:10},{t:'Gusts',id:'w-gst',out:'o-gst',by:.05}"
LAND="['Throttle',Math.round(thr*100)+'%'],['Flaps',S.FLAPS[S.flap]+'\\u00b0']"
SIMS={
'tug':dict(card='towCard(A)',best='',right='Trigger lets go of the rope. ',extra='the mirror hangs at the top right, so you can watch the glider, and ',setup="""{sun,again:()=>scn==='tow'&&!LES&&!S.crashed?nextTow():again(),menu:[{t:'Tow',go:()=>$('s-tow').click()},{t:'Final, rope on',go:()=>$('s-fin').click()},{t:'Solo',go:()=>$('s-to').click()},{t:'Airfield',id:'g-field'},{t:'Runway',id:'g-rwy'},{t:'Release at',id:'g-tgt'},{t:'Glider pilot',id:'g-gp'},"""+WX+""",{t:'Thermals',id:'w-therm',out:'o-therm',by:.5}],
 map:()=>null,lines:()=>[['Height',Math.round(Math.max(0,S.tel.agl||0)*3.281/10)*10+' ft'],['Engine',Math.round(S.cht||0)+'\\u00b0C, '+Math.round(S.rpm/10)*10],['Rope',!TST.on?'none':TST.tug?TST.gl&&!TST.rel?Math.round((TST.ten||0)/10)+' daN':'trailing':'dropped'],"""+LAND+"""],
 help:[['Right trigger','let go of the rope']],act:{trigger:dropRope,stick:()=>{},x:()=>{}}}"""),
'topdresser':dict(card='jobCard(A.crash)',best="if(j&&!L&&JS.done&&!A.crash){const b=(W.best=W.best||{})[W.job]||{s:0,t:0};W.best[W.job]={s:Math.max(b.s,j.tot),t:Math.max(b.t,j.f.tph)};save();}",right='Trigger starts and stops spreading, pressing the thumbstick dumps the lot. ',extra='the paddock map, and ',setup="""{sun,menu:[{t:'Start the job',go:()=>$('s-job').click()},{t:'Uphill landing',go:()=>$('s-fin').click()},{t:'Job',id:'g-job'},{t:'Load',id:'g-load'},{t:'Rate',id:'g-rate'},{t:'Outlet',id:'g-out'},"""+WX+""",{t:'Sky',id:'g-sky'}],
 map:()=>$('mapw').hidden?null:$('map'),lines:()=>[['Hopper',Math.round(S.hop||0)+' kg'],"""+LAND+""",...($('mapw').hidden?[]:[['Line',$('mapt').textContent.replace(/^Line \\d+ /,'')]])],
 help:[['Right trigger','spread, and stop'],['Right click','thumbstick: dump the lot']],act:{trigger:spreadBtn,stick:dumpBtn,x:()=>{}}}"""),
'taildragger':dict(card='null',best='',right='In the Pawnee the trigger opens the hopper. ',extra='',setup="""{sun,menu:[{t:'Takeoff',go:()=>$('s-to').click()},{t:'Short final',go:()=>$('s-fin').click()},{t:'Spins',go:()=>$('s-spin').click()},{t:'Aircraft',id:'g-plane'},{t:'Airfield',id:'g-field'},{t:'Runway',id:'g-rwy'},{t:'Surface',id:'g-strip'},"""+WX+"""],
 map:()=>null,lines:()=>[['Height',Math.round(Math.max(0,S.tel.agl||0)*3.281/10)*10+' ft'],"""+LAND+""",['Trim',Math.round(S.ctl.trim*100)]],
 help:[['Right trigger','hopper, Pawnee only']],act:{trigger:()=>{},stick:()=>{},hold:gp=>{gp.hop=true;},x:()=>{}}}"""),
}
def inject(s,name):
    c=SIMS[name]
    def sub(a,b):
        nonlocal s
        assert s.count(a)==1,(name,a[:70],s.count(a));s=s.replace(a,b)
    i=s.index('<div class="go">');j=s.index('</div>',i);s=s[:j]+'<button id="b-vr" hidden>Fly in VR</button>'+s[j:]
    sub('<details id="hp-k"',f'''<details id="h-vr" hidden><summary>Headset</summary>
   <p id="vr-st" role="status" style="font-weight:800;color:#ffd24a" hidden></p>
   <ul>
    <li>Press Fly in VR below. You sit in the cockpit: {c['extra']}the kneeboard by your left knee shows the controls.</li>
    <li>On a Quest, open this page in its own browser. From a PC with Virtual Desktop, choose VirtualDesktopXR as the OpenXR runtime in the Streamer, connect the headset, then open this page in Edge or Chrome.</li>
    <li>On a PC, keep the browser window in front or your stick stops working. The hand controllers add to a stick and pedals, they don't replace them.</li>
    <li>Right hand: hold the grip and tilt it like a stick, or use the thumbstick. {c['right']}A and B work the flaps.</li>
    <li>Left hand: hold the grip and push forward for throttle. Thumbstick sideways is rudder, trigger is brakes.</li>
    <li>Press the left thumbstick to recentre your seat. Y pauses and opens the menu: point at a line and pull the trigger, or use the thumbstick and A. After a flight, A flies again.</li>
    <li>For a lesson, start it on this page, press Menu, then Fly in VR.</li>
    <li>New to it? Keep the first go short, in calm wind. Stop if you feel off.</li>
   </ul>
  </details>
  <details id="hp-k"''')
    sub('scene.add(sun,sun.target);\n','scene.add(sun,sun.target);\n'+open(HERE+'/vr.js').read()+'\n')
    sub('const gp=readPad(dt);','const gp=readPad(dt);VR.pad(gp,dt);')
    sub('function resize(){const w=','function resize(){if(VR.on)return;const w=')
    sub('function buzz(p,lock=0){','function buzz(p,lock=0){if(VR.on&&W.vib!==0)VR.buzz(p);')
    sub('\nfunction frame(now){','\nlet raf=0;\nfunction frame(now){')
    sub('const dtf=Math.min(0.05,(now-last)/1000)','const dtf=clamp((now-last)/1000,0,0.05)')
    for m in('mirrorBlit();',''):
        a=f'R.render(scene,cam);{m}requestAnimationFrame(frame);'
        if a in s:sub(a,f'if(VR.on)VR.draw(dtf);else{{R.render(scene,cam);{m}raf=requestAnimationFrame(frame);}}');break
    else:raise AssertionError('frame')
    sub("sim.place('takeoff');\nrequestAnimationFrame(frame);","sim.place('takeoff');\nraf=requestAnimationFrame(frame);\nVR.setup("+c['setup']+");")
    sub('if(document.hidden&&!paused','if(document.hidden&&!VR.on&&!paused')
    i=s.index('function openDeb(){');a='[L.id]=1;save();}\n';i=s.index(a,i)+len(a)
    s=s[:i]+f" if(VR.on){{const j={c['card']},w=j&&j.o.filter(q=>!q.ok).sort((a,b)=>b.w*(1-b.k)-a.w*(1-a.k))[0];{c['best']}VR.finish(j&&!L?`Score ${{j.tot}}`:L?pass?'Lesson passed':'Not yet':A.landed?`Landing ${{A.score}}`:'No landing',{TIP});return;}}\n"+s[i:]
    return s
