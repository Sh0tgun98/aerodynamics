# The RANS S-7S and early S-7, copied from the owner's S-6 and S-7 sim (Rans-Sim) into the built Taildragger page beside the other four. Runs after backcountry.add; the taildragger/ sources are not touched.
# s7_data.js is the aircraft figures, s7_model.js the drawing and panel. Each swap below must match once: if a source line changes, the message says which.
import os,re
def add(t):
    here=os.path.dirname(__file__);f=lambda n:open(os.path.join(here,n)).read()
    def sub(a,b,n=1):
        nonlocal t
        assert t.count(a)==n,(t.count(a),a[:90]);t=t.replace(a,b)
    # physics
    sub("vg:0,tws:'std',pilot:85,pax:0,fuel:40","s7v:'s',ctyre7:'std',vg:0,tws:'std',pilot:85,pax:0,fuel:40")
    sub("{m:C.bag,p:new V3(0,0.12,ZC(15))}]}};","{m:C.bag,p:new V3(0,0.12,ZC(15))}]},\n"+f('s7_data.js')+"};")
    sub("const CATT={","const S7T={std:{},b22:{t:{p:9,pr:15,w:0.21,d:0.55,sec:0.15,m:8},kg:3,cd:0.03},b26:{t:{p:6,pr:8,w:0.305,d:0.66,sec:0.25,m:11},kg:8,cd:0.10}};\nconst CATT={")
    sub("paw:0.115},TWB","paw:0.115,s7:0.118},TWB")
    sub("id==='cat'?CATT[CFG.btyre]:0)","id==='cat'?CATT[CFG.btyre]:id==='s7'?S7T[CFG.ctyre7]:0)")
    sub("P=PLANES[CFG.plane]||PLANES.s6","P=PLANES[CFG.plane==='s7'&&CFG.s7v==='early'?'s7e':CFG.plane]||PLANES.s6")
    # drawing
    sub("function cubModel(",f('s7_model.js')+"\nfunction cubModel(")
    sub("gauges=[];if(A.id==='cub')","gauges=[];if(A.id==='s7')return s7Model({add,part,piv,tube,blade,A,E});if(A.id==='cub')")
    # menu
    sub('  <div class="seg" id="g-ceng"','  <div class="seg" id="g-s7v" role="radiogroup" aria-label="S-7 version"></div>\n  <div class="seg" id="g-ceng"')
    sub('  <div class="seg" id="g-btyre"','  <div class="seg" id="g-ctyre7" role="radiogroup" aria-label="S-7 tyres"></div>\n  <div class="seg" id="g-btyre"')
    t=re.sub(r"S\.PLANES\[CFG\.plane\](?=\.)","PLN()",t)
    sub("const PN={s6:",PLN+"\nconst PN={s6:")
    sub("The quickest of the four to swing, and it bounces","Quick to swing, and it bounces")
    sub("const LOADS={s6:{pilot:85,pax:0,fuel:40,bag:0},","const LOADS={s6:{pilot:85,pax:0,fuel:40,bag:0},s7:{pilot:85,pax:0,fuel:60,bag:5},")
    sub("k==='cat'?CFG.btyre:'std'","k==='cat'?CFG.btyre:k==='s7'?CFG.ctyre7:'std'")
    sub("$('g-btyre').hidden=CFG.plane!=='cat';","$('g-btyre').hidden=CFG.plane!=='cat';$('g-s7v').hidden=$('g-ctyre7').hidden=CFG.plane!=='s7';")
    sub("$('planenote').textContent=PN[CFG.plane]","$('planenote').textContent=CFG.plane==='s7'?S7N[CFG.s7v]:PN[CFG.plane]")
    sub("['s6','RANS S-6','light microlight'],","['s6','RANS S-6','light microlight'],['s7','RANS S-7','tandem, bush'],")
    sub("pick('g-ceng',",PICK+"\npick('g-ceng',")
    sub("#g-btyre,#g-vg","#g-btyre,#g-s7v,#g-ctyre7,#g-vg")
    sub("const cb=A.id!=='s6',pw=A.id==='paw',lo=pw?5:cb?7:60,hi=pw?17:","const cb=A.id!=='s6',pw=A.id==='paw',s7=A.id==='s7',s7e=s7&&CFG.s7v==='early',lo=s7?(s7e?70:43):pw?5:cb?7:60,hi=s7?(s7e?85:54):pw?17:")
    sub("in aft of the ${cb?'wing leading edge'","in aft of the ${s7?s7e?'back of the prop':'firewall':cb?'wing leading edge'")
    sub("setWr=setW;applyField();oTmp();buildModel();wb();","setWr=setW;sim.build();applyField();sim.place('takeoff');oTmp();buildModel();wb();oPsi();")
    sub("paw:[8,5.1]}[CFG.plane]","paw:[8,5.1],s7:[9.4,5.4]}[CFG.plane]")
    # the check flights against the book
    sub("paw=CFG.plane==='paw',fF=cub||cat||paw?2:3;Object.assign(t.CFG,{plane:CFG.plane,","paw=CFG.plane==='paw',s7=CFG.plane==='s7',fF=cub||cat||paw||s7&&CFG.s7v==='s'?2:3;Object.assign(t.CFG,{plane:CFG.plane,s7v:CFG.s7v,ctyre7:'std',")
    sub("pilot:85,fuel:cub?98:","pilot:85,fuel:s7?(CFG.s7v==='early'?45:90):cub?98:")
    sub("const vg=(paw?83:","const vg=(s7?(CFG.s7v==='early'?50:64):paw?83:")
    sub("level(cub?0.75:","level(cub||s7?0.75:")
    sub("paw=CFG.plane==='paw',b=paw?","paw=CFG.plane==='paw',s7=CFG.plane==='s7',b=s7?(CFG.s7v==='early'?{to:175,roc:750,cr:80,sc:35,sf:30}:{to:325,roc:850,cr:110,sc:39,sf:33}):paw?")
    sub("out.innerHTML=(paw?","out.innerHTML=(s7?`<p class=\"note\">${PLN().name}, ${Math.round(A.mass)} kg, CG ${A.cgIn.toFixed(1)} in. RANS's own published figures.${CFG.s7v==='early'?'':' The stall speeds it quotes for the S-7S look like light-weight ones: this test is flown at gross.'}</p>`:paw?")
    sub("${cub||cat||paw?' hidden':''}","${cub||cat||paw||s7?' hidden':''}")
    sub(":cub?'Stall, 50° flap':",":cub?'Stall, 50° flap':s7?`Stall, ${PLN().flaps[PLN().flaps.length-1]}° flap`:")
    sub("row(cub?'Level speed, 75% throttle'","row(cub||s7?'Level speed, 75% throttle'")
    sub(":cub?'Takeoff roll, flap pulled':",":cub?'Takeoff roll, flap pulled':s7?`Takeoff roll, ${PLN().flaps[1]}° flap`:")
    sub("cub||paw?null:cat?10:9","cub||paw?null:s7?8:cat?10:9")
    # words
    sub("four tailwheel aircraft, a RANS S-6, a Piper","five tailwheel aircraft, a RANS S-6, a RANS S-7, a Piper")
    sub("applied to all four aircraft by side area","applied to all five aircraft by side area")
    sub("The S-6 and BushCat have sprung legs that give most of it back.","The S-6, S-7S and BushCat have sprung legs that give most of it back. The early S-7 has bungees like the Cub's.")
    sub("S-6 and BushCat bush tyres:","S-6, S-7 and BushCat bush tyres:")
    sub("never exceed 130 mph; Super Cub","never exceed 130 mph; S-7S flaps 80, never exceed 130; early S-7 flaps 70, never exceed 120; Super Cub")
    a="    <li>Super Cub: dimensions, weights,";sub(a,HELP+"\n"+a)
    return t
PLN=r"""const PLN=()=>S.PLANES[CFG.plane==='s7'&&CFG.s7v==='early'?'s7e':CFG.plane];
const S7N={s:'The S-7S: 100 hp Rotax 912 ULS, tandem seats, sprung rod gear, 599 kg gross. Longer than the first ones behind the wing, so it is steadier, and it will three-point with stick to spare. Solo is from the front seat, close to the forward balance limit.',early:'The first S-7, about 1990: 582, bungee gear, 204 kg empty and 21 in shorter behind the wing. Off the ground in 100 ft solo, slow everywhere else, and wind pushes it about. Solo it sits near the forward balance limit, so carry a bag, as the manual says.'},S7L={s:{fuel:60,bag:5},early:{fuel:24,bag:9}};"""
PICK=r"""seg('g-s7v',[['s','S-7S','912 ULS, sprung rods'],['early','Early S-7','582, bungee gear']],()=>CFG.s7v,v=>{if(v===CFG.s7v)return;CFG.s7v=v;Object.assign(CFG,S7L[v]);refit();planeUI();wb();save();});
pick('g-ctyre7','ctyre7',[['std','Standard','18 to 20 in'],['b22','22 in','8.50-6'],['b26','26 in','bush tyres']]);"""
HELP=r"""    <li>S-7S: control throws, balance arms and limits come from the 2012 manual, and sizes and performance from the 2020 spec sheet and its drawing. The published stall speeds (39 and 33 mph) don't give a weight. The sim gets within 3 mph of them solo, and stalls at about 46 and 39 at gross. The early S-7 uses the maker's own page and manual from about 1990. The spring and bungee rates are my estimates.</li>
    <li>The sim is home-made, not made or endorsed by RANS.</li>"""
