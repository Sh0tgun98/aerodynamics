//PHYS-START
function createSim(T){
const V3=T.Vector3,Q=T.Quaternion,D=Math.PI/180,rho=1.225,RHO0=rho,g=9.81;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Engine and wing options. Weights/gross from RANS S-6 published specs; prop/engine curves estimated.
const ENG={
 '503':{name:'Rotax 503',hp:50,rpm:6500,ratio:2.58,D:1.68,mass:38,idle:2000,curve:1.8,J0:1.08,stat:0.93,lag:0.12,gross:454},
 '582':{name:'Rotax 582',hp:64,rpm:6500,ratio:2.58,D:1.73,mass:52,idle:2000,curve:1.8,J0:1.0,stat:0.93,lag:0.12,gross:467},
 '912':{name:'Rotax 912 UL',hp:80,rpm:5800,ratio:2.27,D:1.75,mass:84,idle:1700,curve:1.5,J0:1.02,stat:0.92,lag:0.2,gross:499},
 '912S':{name:'Rotax 912 ULS',hp:100,rpm:5800,ratio:2.43,D:1.75,mass:87,idle:1700,curve:1.5,J0:1.08,stat:0.92,lag:0.2,gross:499}};
const WING={std:{name:'Standard wing, 34.5 ft',span:10.52,S:14.42,cr:1.37,ct:1.37},
            sport:{name:'Sport Wing, 30.4 ft',span:9.27,S:12.78,cr:1.44,ct:1.317,gross:{'912':599,'912S':599},test:{'912':544,'912S':544}},
            w116:{name:'116 wing, 29.5 ft tapered',span:8.99,S:10.78,cr:1.40,ct:1.0}};
const CFG={plane:'s6',field:'home',rwy:'02',temp:15,engine:'582',wing:'std',ctyre:'std',cgear:'std',ceng:'std',styre:'std',btyre:'std',vg:0,tws:'std',pilot:85,pax:0,fuel:40,bag:0,strip:'sealed',psi:100,atrim:1,bumps:1,fail:0,wet:0,slope:0,local:1,brk:1};
const TUNE={twBreak:0.55,grip:1,steer:25,prop:1,rot:1,rudder:1,cgOff:0,rudRet:1.2,shake:1,elev:1};
const LIM={fwd:62.5,aft:73},FLANGE=-1.516,FLAPS=[];
const ZS=i=>FLANGE+i*0.0254,ZC=i=>i*0.0254; // station in inches -> z. S-6 measures from the prop flange, the Cub from the wing leading edge
// One entry per aircraft. BushCat: SkyReach maintenance manual BCPH-NT-008 (drawing, CG limits, flap and elevator angles, operating-limits placard). S-6: RANS manual and three-view. Cub: PA-18-150 owner's manual, its three-view, and FAA type specification 1A2.
const PLANES={
 s6:{name:'RANS S-6',LE:-0.30,flaps:[0,11,30,43],wy:0.60,cy:0,fi:0.55,dih:2.5,hw:0,inc:[5.95,5.65],as:[15.8,0],asR:0.3,rig:0.15,wwash:0.3,wcd:0.024,ail:[11,21,0.56],CdA:0.27,prop:[0.15,-1.54],k:2.6,Ie:0.03,
  datum:FLANGE,I0:[420,60,360,400,120,400],spinV:30,vg:55,vref:27,
  H:{y:0.44,z:3.52,S:2.12,AR:3.1,c:0.85,inc:4.2,as:18,wash:0.3,dw:0.25,dn:20,up:30,tau:0.6},V:{y:0.80,z:3.85,S:1.05,AR:1.6,c:0.7,as:22,wash:0.55,swirl:0.12,d:25,tau:0.6},
  leg:{type:'sprung leg',k:44000,F0:0,h:0.03,c:90,rat:1.1,arm:0.43,max:0.20,bend:0.150,fail:0.215},tyre:{p:20,pr:30,w:0.13,d:0.41,sec:0.095,m:5},
  gear:[0.865,-0.97,ZS(55.5),30000,1500],tw:[-0.338,ZS(226),12000,900],
  fus:[[-1.1,0.1,0.42,0.6],[-0.3,0.1,0.75,0.9],[0.5,0.15,0.75,0.9],[1.5,0.2,0.75,0.75],[2.4,0.25,0.5,0.45],[3.2,0.28,0.28,0.2]],
  nose:[-0.16,-1.30],belly:[-0.317,0.3],fin:[1.27,4.40],
  body:[[0,0.15,-1.62],[0,-0.03,3.70],[-0.5,0.76,-0.1],[0.5,0.76,-0.1],[-0.3,-0.30,-0.9],[0.3,-0.30,-0.9],[-1.2,0.44,3.6],[1.2,0.44,3.6]],
  lim:{vne:130,vfe:80,g:4,gn:-2,gb:4.8,gbn:-2.4,gu:6,gun:-3,fl:140},max:{pilot:130,pax:130,fuel:68,bag:36},eye:[-0.25,0.57,0.16],look:-0.07,v0:22.5,trim:0.6},
 cub:{gt:1.0,name:'Super Cub',reg:'ZK-BKA',LE:0,flaps:[0,25,50],wy:0.86,cy:0.15,fi:0.382,dih:1,hw:0,inc:[6.4,5.7],as:[16.9,-3.5],fk:0.45,fa:0.8,fd:0.16,fr:45,asR:0.3,rig:0.15,wwash:0.45,wcd:0.0205,ail:[18,18,0.5],CdA:0.25,prop:[0.24,-1.40],k:2.2,Ie:0.05,
  datum:0,I0:[750,0,1500,0,950,0],spinV:33,vg:70,vref:27,stab:[2.5,4],
  H:{y:0.57,z:4.78,S:2.45,AR:4.0,c:0.78,inc:2.6,as:17,wash:0.3,dw:0.25,dn:15,up:25,tau:0.55,te:0.65},V:{y:0.95,z:5.0,S:1.15,AR:1.6,c:0.75,as:22,wash:0.55,swirl:0.12,d:25,tau:0.62},
  leg:{type:'bungee',k:40000,F0:2700,h:0.16,c:220,rat:1.0,arm:0.57,max:0.17,bend:0.155,fail:0.195},tyre:{p:18,pr:30,w:0.21,d:0.55,sec:0.15,m:8},
  gear:[0.921,-1.12,ZC(2.5),48000,2400],tw:[-0.139,ZC(202),18000,1300],
  fus:[[-1.0,0.12,0.5,0.6],[-0.2,0.2,0.85,0.7],[0.6,0.3,1.05,0.75],[1.4,0.32,0.95,0.65],[2.3,0.34,0.85,0.5],[3.2,0.38,0.7,0.35],[4.2,0.42,0.45,0.2]],
  nose:[-0.15,-1.28],belly:[-0.38,0.5],fin:[1.61,4.9],
  body:[[0,0.24,-1.48],[0,0.17,4.94],[-0.36,0.97,0.4],[0.36,0.97,0.4],[-0.34,-0.24,-0.6],[0.34,-0.24,-0.6],[-1.6,0.57,4.7],[1.6,0.57,4.7]],
  lim:{vne:153,vfe:85,g:3.8,gn:-1.5,gb:4.6,gbn:-1.9,gu:5.7,gun:-2.3,fl:165},max:{pilot:130,pax:130,fuel:136,bag:22},eye:[0,0.70,0.24],look:-0.21,v0:27,trim:1,
  eng:{name:'Lycoming O-320',hp:150,rpm:2700,ratio:1,D:1.88,mass:150,idle:700,curve:1.25,J0:1.04,stat:0.89,lag:0.15,gross:794,Ip:1.6,blades:2},
  wing:{name:'35.2 ft wing',span:10.73,S:16.58,cr:1.60,ct:1.49},empty:453,
  items:(E,C)=>[{m:303,p:new V3(0,0.18,(453*ZC(12)+150*0.95)/303),base:1},{m:E.mass,p:new V3(0,0.20,-0.95)},{m:C.pilot,p:new V3(0,0.10,ZC(11))},{m:C.pax,p:new V3(0,0.12,ZC(37))},{m:C.fuel*0.72,p:new V3(0,0.86,ZC(24))},{m:C.bag,p:new V3(0,0.05,ZC(57))}]},
 cat:{name:'BushCat',reg:'ZK-PAW',LE:0,flaps:[0,17,26],wy:0.62,cy:0,fi:0.5,dih:2,hw:0,inc:[6.0,5.2],as:[14.5,-4.3],fk:0.95,fa:0.8,fd:0.16,fr:40,asR:0.3,rig:0.15,wwash:0.35,wcd:0.027,ail:[13,22,0.55],CdA:0.37,prop:[-0.07,-1.12],k:2.4,Ie:0.03,
  datum:0,I0:[330,0,700,0,480,0],spinV:31,vg:60,vref:27,cg:()=>[11.28,23.15],
  H:{y:0.24,z:3.72,S:2.05,AR:3.0,c:0.85,inc:3.4,as:17,wash:0.3,dw:0.25,dn:20,up:30,tau:0.58,te:0.55},V:{y:0.42,z:3.85,S:0.92,AR:1.5,c:0.72,as:22,wash:0.55,swirl:0.12,d:25,tau:0.62},
  leg:{type:'sprung leg',k:50000,F0:0,h:0.03,c:90,rat:1.0,arm:0.52,max:0.21,bend:0.170,fail:0.235},tyre:{p:10,pr:30,w:0.20,d:0.54,sec:0.145,m:7},
  gear:[0.8475,-1.27,0.117,36000,1150],tw:[-0.61,4.27,14000,800],
  fus:[[-0.8,-0.05,0.35,0.5],[-0.1,0.05,0.85,0.95],[0.6,0.1,0.95,1.0],[1.4,0.12,0.8,0.8],[2.3,0.13,0.55,0.5],[3.2,0.14,0.35,0.25]],
  nose:[-0.36,-0.99],belly:[-0.47,-0.2],fin:[1.02,4.0],
  body:[[0,-0.07,-1.39],[0,-0.03,3.85],[-0.5,0.70,0.4],[0.5,0.70,0.4],[-0.45,-0.45,-0.4],[0.45,-0.45,-0.4],[-1.23,0.24,3.85],[1.23,0.24,3.85]],
  lim:{vne:125,vfe:80,g:4,gn:-2,gb:4.8,gbn:-2.6,gu:6,gun:-4,fl:137},max:{pilot:130,pax:130,fuel:94,bag:30},eye:[-0.28,0.435,0.64],look:-0.13,v0:23.5,trim:0.6,
  eng:{name:'Rotax 912 ULS',hp:99,rpm:5800,ratio:2.43,D:1.8,mass:87,idle:1600,curve:1.12,J0:0.98,stat:0.90,lag:0.2,gross:560,Ip:0.42,blades:3},
  wing:{name:'31.6 ft wing',span:9.645,S:13.58,cr:1.56,ct:1.256},
  items:(E,C)=>[{m:233,p:new V3(0,0.06,(320*0.34+87*0.72)/233),base:1},{m:E.mass,p:new V3(0,-0.05,-0.72)},{m:C.pilot,p:new V3(-0.28,-0.02,0.64)},{m:C.pax,p:new V3(0.28,-0.02,0.64)},{m:C.fuel*0.734,p:new V3(0,-0.15,1.02)},{m:C.bag,p:new V3(0,0.05,1.30)}]},
 // Pawnee D: owner's handbook 761 586 (three-view, performance, travels, airspeed markings) and type certificate 2A10 (CG range, seat, fuel and hopper arms)
 paw:{name:'Pawnee D',reg:'ZK-TPO',LE:0,flaps:[0,28,57],wy:-0.35,cy:0.05,fi:0.39,dih:7,hw:-5,inc:[6.9,5.2],as:[17.0,-3.6],fk:0.10,fa:0.75,fd:0.10,fr:45,asR:0.1,rig:0.05,wwash:0.45,wcd:0.024,ail:[23,23,0.42],CdA:0.60,prop:[0.03,-1.90],k:2.35,Ie:0.05,
  datum:0,I0:[1500,0,2700,0,1450,0],spinV:28,vg:75,vref:22.5,hopper:1,tkt:0.25,cg:m=>[m<=813?7.6:7.6+2.8*Math.min(1,(m-813)/502),14.5],
  H:{y:0.576,z:4.62,S:2.85,AR:2.95,c:1.0,inc:2.2,as:17,wash:0.3,dw:0.22,dn:15,up:28,tau:0.55,te:0.55},V:{y:0.85,z:5.0,S:1.40,AR:1.6,c:0.8,as:22,wash:0.5,swirl:0.12,d:25,tau:0.62},
  leg:{type:'shock strut',k:60000,F0:3900,h:0.10,c:2600,rat:0.75,arm:0.70,max:0.17,bend:0.165,fail:0.215},tyre:{p:25,pr:30,w:0.21,d:0.50,sec:0.13,m:10},
  gear:[1.067,-1.20,-0.07,60000,2600],tw:[-0.295,5.22,26000,1900],
  fus:[[-1.4,0.0,0.45,0.55],[-0.5,0.05,0.75,0.8],[0.5,0.15,1.0,0.9],[1.5,0.3,1.25,0.85],[2.6,0.28,0.95,0.65],[3.6,0.3,0.65,0.4],[4.5,0.32,0.4,0.2]],
  nose:[-0.30,-1.74],belly:[-0.44,1.2],fin:[1.65,4.93],
  body:[[0,0.03,-2.02],[0,0.0,4.82],[-0.22,1.24,1.5],[0.22,1.24,1.5],[-0.36,-0.37,-1.2],[0.36,-0.37,-1.2],[-1.44,0.576,4.75],[1.44,0.576,4.75]],
  lim:{vne:156,vfe:109,g:3.8,gn:-1.5,gb:4.6,gbn:-1.9,gu:5.7,gun:-2.3,fl:168},max:{pilot:130,pax:0,fuel:136,bag:544},eye:[0,1.02,1.50],look:-0.14,v0:32,trim:0.7,
  eng:{name:'Lycoming O-540',hp:235,rpm:2575,ratio:1,D:2.13,mass:205,idle:600,curve:1.2,J0:0.99,stat:0.893,lag:0.18,gross:1315,Ip:2.4,blades:2,cyl:6},
  wing:{name:'36.2 ft wing',span:11.03,S:17.0,cr:1.60,ct:1.482},
  items:(E,C)=>[{m:482,p:new V3(0,0.06,(687*ZC(5.5)+205*1.2)/482),base:1},{m:E.mass,p:new V3(0,0.0,-1.20)},{m:C.pilot,p:new V3(0,0.45,ZC(57))},{m:0,p:new V3(0,0,0)},{m:C.fuel*0.72,p:new V3(0,0.10,ZC(24))},{m:C.bag,p:new V3(0,0.12,ZC(15))}]},
 // Air Tractor AT-802F on wheels. Three-view drawing for the shape and positions; AT-802A owner's and flight manual for weights, stations, limits, control travels, stall speeds, take-off and landing; AT-802F brochure and EASA type certificate IM.A.274 for empty weight, area and hopper
 // Body axis is the cockpit sill, which sits 9 degrees nose-up on the ground. Wing incidence read off the drawing, NACA 4415 (zero lift at -4) with 2.5 degrees of washout
 at8:{name:'AT-802F',reg:'ZK-FBT',LE:0,flaps:[0,10,20,30],wy:-0.475,cy:0,fi:0.557,dih:3.3,hw:-3,inc:[5.3,4.0],as:[14.3,-4.2],e:0.88,fk:0.80,fa:0.78,fd:0.20,fr:5,asR:0.15,rig:0.05,wwash:0.30,wcd:0.0115,ail:[13,17,0.42],CdA:1.15,prop:[0.15,-2.87],tilt:-4.5,k:2,Ie:1,
  datum:0,I0:[14500,0,22500,0,10500,0],spinV:28,vg:110,vref:21,hopper:3104,tkt:0,cg:m=>{const k=cl((m-4672)/(7257-4672),0,1);return[23,35-8*k];},
  H:{y:0.66,z:6.19,S:6.5,AR:5.4,c:1.12,inc:3,as:17,wash:0.25,dw:0.30,dn:15,up:29,tau:0.55,te:0.55},V:{y:1.45,z:6.65,S:2.9,AR:1.6,c:1.35,as:22,wash:0.5,swirl:0.12,d:24,tau:0.62},
  leg:{type:'sprung leg',k:195000,F0:0,h:0.04,c:9000,rat:0.55,arm:1.0,max:0.38,bend:0.34,fail:0.43,st:0.10},tyre:{p:60,pr:60,w:0.28,d:0.82,sec:0.24,m:46},
  gear:[1.524,-2.05,-0.23,200000,9000],tw:[-0.90,6.98,95000,6500],
  fus:[[-2.3,0.05,0.8,0.7],[-1.2,0.05,1.5,1.3],[0,0.05,2.0,1.6],[1.2,0.1,2.2,1.6],[2.4,0.35,2.5,1.5],[3.6,0.35,1.8,1.0],[4.8,0.35,1.0,0.7],[5.9,0.4,0.7,0.4]],
  nose:[-0.10,-3.15],belly:[-1.02,1.2],fin:[2.5,6.6],
  body:[[0,0.05,-3.26],[0,0.1,7.45],[-0.35,1.75,2.4],[0.35,1.75,2.4],[-0.65,-0.62,-0.4],[0.65,-0.62,-0.4],[-3,0.66,6.4],[3,0.66,6.4]],
  lim:{vne:227,vfe:142,g:3.25,gn:-1.3,gb:3.1,gbn:-1.5,gu:3.81,gun:-1.8,fl:250,hv:[5670,167,227,5670,3.25,.71,-1.3,.1]},max:{pilot:130,pax:0,fuel:1166,bag:3104},eye:[0,1.42,2.40],look:-0.14,v0:44,trim:0.5,
  eng:{name:'PT6A-67AG',turb:1,hp:1350,cont:1220,rpm:1700,ratio:1,D:2.997,mass:520,idle:1040,curve:1.2,J0:0.99,stat:1,lag:1.0,gross:7257,Ip:26,blades:5},
  wing:{name:'59.25 ft wing',span:18.06,S:37.29,cr:2.068,ct:2.068},
  fb:{hop:3104,peak:3300,lane:14,wid:1.35,fill:40,wire:1.7,view:1.5,vto:93,r:{grass:36,house:28,shift:38}},
  items:(E,C)=>[{m:2677,p:new V3(0,-0.05,(3197*ZC(29.1)+520*2.0)/2677),base:1},{m:E.mass,p:new V3(0,0.12,-2.0)},{m:C.pilot,p:new V3(0,1.0,ZC(84))},{m:0,p:new V3(0,0,0)},{m:C.fuel*0.80,p:new V3(0,-0.40,ZC(33))},{m:C.bag,p:new V3(0,0.10,ZC(20.5))}]},
 // Air Tractor AT-502B. Maker's dimensioned drawing for shape and positions; Air Tractor's 402/502/504/602 pilot course for limits, weights, stall speeds and engine; its web page for empty weight, area, climb and take-off.
 // The balance range and the arms of the load, fuel and pilot are not in those, so they are the AT-802's scaled by wing chord. Body axis is the cockpit sill, 10 degrees nose-up on the ground
 at5:{name:'AT-502B',reg:'ZK-FBL',LE:0,flaps:[0,10,20,30],wy:-0.42,cy:0,fi:0.57,dih:3.5,hw:-3,inc:[5.8,4.5],as:[15.0,-4.2],e:0.88,fk:0.80,fa:0.86,fd:0.20,fr:5,asR:0.15,rig:0.05,wwash:0.30,wcd:0.0115,ail:[13,17,0.42],CdA:0.98,prop:[0.29,-3.05],tilt:-4,k:2,Ie:1,
  datum:0,I0:[6200,0,10200,0,5200,0],spinV:28,vg:100,vref:21,hopper:1860,tkt:0,cg:m=>{const k=cl((m-2400)/(4264-2400),0,1);return[20.4,31-6*k];},
  H:{y:0.75,z:5.75,S:5.0,AR:5.3,c:0.99,inc:3,as:17,wash:0.25,dw:0.30,dn:15,up:29,tau:0.55,te:0.55},V:{y:1.40,z:6.0,S:2.2,AR:1.6,c:1.2,as:22,wash:0.5,swirl:0.12,d:24,tau:0.62},
  leg:{type:'sprung leg',k:118000,F0:0,h:0.04,c:5600,rat:0.55,arm:0.9,max:0.36,bend:0.32,fail:0.41,st:0.10},tyre:{p:51,pr:50,w:0.28,d:0.737,sec:0.20,m:36},
  gear:[1.562,-1.71,-0.17,120000,5400],tw:[-0.47,6.20,60000,4000],
  fus:[[-2.3,0.15,0.75,0.65],[-1.2,0.2,1.2,1.1],[0,0.3,1.5,1.4],[1.2,0.45,1.7,1.4],[2.4,0.5,2.0,1.3],[3.6,0.45,1.3,0.9],[4.8,0.45,0.75,0.6],[5.7,0.45,0.45,0.35]],
  nose:[0.10,-3.35],belly:[-0.42,1.2],fin:[2.29,5.8],
  body:[[0,0.27,-3.46],[0,0.2,6.6],[-0.33,1.72,1.8],[0.33,1.72,1.8],[-0.62,-0.38,-0.3],[0.62,-0.38,-0.3],[-2.6,0.75,5.8],[2.6,0.75,5.8]],
  lim:{vne:153,vfe:118,g:3.8,gn:-1.9,gb:3.95,gbn:-1.97,gu:4.85,gun:-2.42,fl:185,hv:[4173,138,153,3629,3.8,.57,-1.9,.28]},max:{pilot:130,pax:0,fuel:644,bag:1860},eye:[0,1.38,1.92],look:-0.14,v0:41,trim:0.5,
  eng:{name:'PT6A-34AG',turb:1,hp:750,cont:750,rpm:2200,ratio:1,D:2.692,mass:300,idle:1050,curve:1.2,J0:0.99,stat:1,lag:1.0,gross:4264,Ip:11,blades:3,cpf:.024,rv:[750,2100,7400,74]},
  wing:{name:'52 ft wing',span:15.85,S:28.99,cr:1.829,ct:1.829},
  fb:{hop:1860,peak:2400,lane:12,wid:1.2,fill:30,wire:1.5,view:1.3,vto:73,r:{grass:26,house:20,shift:26}},
  items:(E,C)=>[{m:1762,p:new V3(0,0.10,(2062*ZC(27.4)+300*2.3)/1762),base:1},{m:E.mass,p:new V3(0,0.27,-2.3)},{m:C.pilot,p:new V3(0,0.95,ZC(76.5))},{m:0,p:new V3(0,0,0)},{m:C.fuel*0.80,p:new V3(0,-0.32,ZC(29))},{m:C.bag,p:new V3(0,0.25,ZC(17))}]},
 // Thrush 510P2+. Shape from the user's photograph and three-view, scaled to the published length and span. EASA certificate IM.A.040 for control travels, balance range, station of the hopper, pilot and fuel, and (from the S2R-H80, same gross weight) speeds;
 // S2R-T660 training manual for the lift the wing section makes and the glide; dealer's figures for empty weight, area, climb, take-off and landing. The propeller diameter is the H80's four-blader
 s2r:{name:'Thrush 510P2+',reg:'ZK-FBR',LE:0,flaps:[0,15],wy:-0.58,cy:0,fi:0.52,dih:3.5,hw:-3,inc:[5.0,4.0],as:[15.6,-4.2],e:0.86,fk:0.62,fa:0.80,fd:0.30,fr:5,asR:0.15,rig:0.05,wwash:0.30,wcd:0.0120,ail:[17,21,0.40],CdA:1.02,prop:[-0.05,-2.80],tilt:-2,k:2,Ie:1,
  datum:0,I0:[6600,0,10600,0,5200,0],spinV:27,vg:100,vref:20.5,hopper:1815,tkt:0,cg:m=>{const a=cl((m-2722)/(4763-2722),0,1),b=cl((m-3447)/(4763-3447),0,1);return[25+3*a,31-.5*b];},
  H:{y:0.55,z:5.60,S:6.2,AR:4.9,c:1.15,inc:2.5,as:17,wash:0.25,dw:0.30,dn:17,up:27,tau:0.55,te:0.55},V:{y:1.10,z:6.05,S:2.2,AR:1.5,c:1.35,as:22,wash:0.5,swirl:0.12,d:24,tau:0.62},
  leg:{type:'sprung leg',k:135000,F0:0,h:0.06,c:7200,rat:0.40,arm:0.8,max:0.34,bend:0.30,fail:0.39,st:0.10},tyre:{p:50,pr:50,w:0.28,d:0.737,sec:0.20,m:36},
  gear:[1.30,-1.83,0.10,130000,6000],tw:[-0.76,5.95,70000,4600],
  fus:[[-2.2,0.1,0.75,0.65],[-1.1,0.05,1.3,1.1],[0,0.05,1.9,1.5],[1.2,0.1,2.0,1.6],[2.4,0.4,2.4,1.4],[3.6,0.35,1.6,1.0],[4.7,0.15,0.75,0.6],[5.6,0.1,0.45,0.4]],
  nose:[-0.25,-3.0],belly:[-0.78,1.0],fin:[1.82,6.0],
  body:[[0,-0.07,-3.14],[0,0.25,6.85],[-0.36,1.45,2.4],[0.36,1.45,2.4],[-0.62,-0.75,0],[0.62,-0.75,0],[-2.8,0.55,5.7],[2.8,0.55,5.7]],
  lim:{vne:187,vfe:157,g:3.8,gn:-1.5,gb:3.2,gbn:-1.6,gu:3.95,gun:-2.0,fl:206,hv:[1e9,187,187,2722,3.8,1.17,-1.5,.4]},max:{pilot:130,pax:0,fuel:863,bag:1815},eye:[0,1.16,2.36],look:-0.14,v0:40,trim:0.5,
  eng:{name:'PT6A-140AG',turb:1,hp:867,cont:867,rpm:1900,ratio:1,D:2.616,mass:360,idle:1000,curve:1.2,J0:0.99,stat:1,lag:1.0,gross:4763,Ip:13,blades:4,cpf:.033,rv:[800,1800,7600,76]},
  wing:{name:'47.5 ft wing',span:14.48,S:33.9,cr:2.341,ct:2.341},
  fb:{hop:1815,peak:2400,lane:12,wid:1.2,fill:30,wire:1.4,view:1.25,vto:77,r:{grass:26,house:20,shift:26}},
  items:(E,C)=>[{m:1885,p:new V3(0,0.0,(2245*ZC(25)+360*2.0)/1885),base:1},{m:E.mass,p:new V3(0,-0.02,-2.0)},{m:C.pilot,p:new V3(0,0.75,ZC(89))},{m:0,p:new V3(0,0,0)},{m:C.fuel*0.80,p:new V3(0,-0.45,ZC(38.5))},{m:C.bag,p:new V3(0,0.08,ZC(29.9))}]},
 // PAC Cresco 08-600 with the PT6. Three-view for shape and positions, scaled to the published length, span and area. The PAC 750XL shares its wing, engine and propeller, so that manual gives stall speeds, climb, take-off, limits,
 // balance range, incidence and gear details. Published figures for empty weight, 3,742 kg agricultural gross and hopper load. Origin: wing leading edge, propeller axis. nw: nosewheel, with [y,z] of a rubbing point under the tail
 cre:{name:'Cresco 08-600',reg:'ZK-FBC',nw:[-0.22,6.9],LE:0,flaps:[0,20,40],wy:-0.42,cy:0,fi:0.63,dih:4.8,hw:-3,inc:[6.0,6.0],as:[15.9,-6.0],e:0.90,fk:0.80,fa:0.84,fd:0.30,fr:5,asR:0.15,rig:0.05,wwash:0.30,wcd:0.0120,ail:[13,20,0.42],CdA:0.66,prop:[0,-2.95],tilt:0,k:2,Ie:1,
  datum:0,I0:[4700,0,7600,0,3300,0],spinV:28,vg:105,vref:21,hopper:1860,tkt:0,cg:m=>[m<1909?.25:m<2558?.25+2.72*(m-1909)/649:Math.min(14.7,2.97+8.37*(m-2558)/844),25.4],
  H:{y:0.36,z:6.92,S:5.2,AR:4.06,c:1.14,inc:0.5,as:17,wash:0.25,dw:0.30,dn:8,up:16,tau:1,te:1},V:{y:1.25,z:6.45,S:2.3,AR:1.5,c:1.35,as:22,wash:0.5,swirl:0.12,d:24,tau:0.55},
  leg:{type:'oil and air strut',slide:1,k:90000,F0:3000,h:0.10,c:9000,rat:0,arm:1000,max:0.26,bend:0.27,fail:0.36,st:0.11},tyre:{p:40,pr:40,w:0.22,d:0.65,sec:0.17,m:24},
  gear:[1.87,-1.62,1.06,90000,9000],tw:[-1.68,-1.69,90000,6500],
  fus:[[-2.3,-0.1,0.8,0.75],[-1.2,-0.1,1.05,1.1],[0,0,1.45,1.26],[1.2,0,1.45,1.26],[2.4,0,1.3,1.1],[3.6,0.05,1.1,0.9],[4.8,0.1,0.85,0.6],[6.0,0.15,0.65,0.4]],
  nose:[-0.30,-3.2],belly:[-0.80,0.7],fin:[2.15,6.4],
  body:[[0,-0.02,-3.46],[0,0.1,7.6],[-0.4,0.7,-0.3],[0.4,0.7,-0.3],[-0.6,-0.65,0.2],[0.6,-0.65,0.2],[-2.3,0.36,7.0],[2.3,0.36,7.0]],
  lim:{vne:197,vfe:135,g:3.47,gn:-1.39,gb:3.6,gbn:-1.45,gu:4.6,gun:-1.9,fl:218,hv:[1e9,197,197,3402,3.47,.32,-1.39,.13]},max:{pilot:130,pax:0,fuel:560,bag:1860},eye:[-0.24,0.50,-0.28],look:-0.08,v0:38,trim:0.5,
  eng:{name:'PT6A-34AG',turb:1,hp:750,cont:633,rpm:2200,ratio:1,D:2.692,mass:290,idle:1050,curve:1.2,J0:0.99,stat:1,lag:1.0,gross:3742,Ip:11,blades:3,cpf:.024,e0:.58,rv:[750,2100,7400,74]},
  wing:{name:'42 ft wing',span:12.81,S:27.31,cr:2.132,ct:2.132},
  fb:{hop:1860,peak:900,lane:12,wid:1.2,fill:30,wire:1.2,view:1.2,vto:66,r:{grass:26,house:20,shift:26}},
  items:(E,C)=>[{m:1048,p:new V3(0,0.05,(1338*ZC(11)+290*2.2)/1048),base:1},{m:E.mass,p:new V3(0,0.0,-2.2)},{m:C.pilot,p:new V3(-0.24,0.20,-0.28)},{m:0,p:new V3(0,0,0)},{m:C.fuel*0.80,p:new V3(0,-0.35,0.55)},{m:C.bag,p:new V3(0,0.05,0.62)}]}};
let P=PLANES.s6,LE=P.LE;
const PS={gt:1.7,tb:0.15,dec:0.079,cn:0.85,cp:0.25,fus:1.242,ao:24,te:0.5,sl:0.634,sc:5,hw:2.57,bl:0.7,bd:1.0};
// Options. Tyre and tailwheel weights are the makers' or owners'; pressures, drag and rolling behaviour are estimates. The long-travel gear is a generic oil and nitrogen shock set-up, not one maker's
const CUBT={std:{},b26:{t:{p:8,pr:8,w:0.305,d:0.66,sec:0.25,m:12},kg:8,cd:0.075},b31:{t:{p:6,pr:8,w:0.33,d:0.787,sec:0.315,m:17},kg:20,cd:0.135}};
const S6T={std:{},b21:{t:{p:9,pr:15,w:0.20,d:0.52,sec:0.14,m:8},kg:6,cd:0.045},b26:{t:{p:5,pr:8,w:0.305,d:0.66,sec:0.25,m:11},kg:13,cd:0.13}};
const CATT={std:{},b26:{t:{p:5,pr:8,w:0.305,d:0.66,sec:0.25,m:11},kg:7,cd:0.08}};
const CUBG={std:{y:0,x:0,kg:0,cd:0},ext:{y:0.076,x:0.05,kg:4,cd:0.008,leg:{arm:0.64}},lt:{y:0.17,x:0.09,kg:9,cd:0.02,leg:{type:'long shock',k:15000,F0:1500,h:0.04,c:2600,rat:0.8,arm:0.70,max:0.29,bend:0.30,fail:0.36,st:0.12}}};
const O360={name:'Lycoming O-360',hp:180,rpm:2700,ratio:1,D:1.93,mass:163,idle:700,curve:1.25,J0:1.04,stat:0.89,lag:0.15,gross:794,Ip:1.85,blades:2};
const TWR={s6:0.073,cub:0.10,cat:0.12,paw:0.115,at8:0.222,at5:0.18,s2r:0.21,cre:0.29},TWB=0.14,VG={a:3.3,dec:0.062,cd:0.0008,h:3,te:1.06};
function fit(P){const id=CFG.plane,o=P.o||(P.o={tyre:P.tyre,leg:P.leg,gear:P.gear,CdA:P.CdA,tw:P.tw,as:P.as,wcd:P.wcd,H:P.H,eng:P.eng}),cub=id==='cub';
 const t=(cub?CUBT[CFG.ctyre]:id==='s6'?S6T[CFG.styre]:id==='cat'?CATT[CFG.btyre]:0)||CUBT.std,g=cub&&CUBG[CFG.cgear]||CUBG.std,big=CFG.tws==='big',dr=big?(TWB-TWR[id])*1.6:0;
 P.tyre=t.t||o.tyre;P.leg=g.leg?{...o.leg,...g.leg}:o.leg;P.tf=o.tyre.d/P.tyre.d;const wide=t.t&&!cub?Math.max(0,(P.tyre.w-o.tyre.w)/2):0;
 P.ax=[o.gear[0]+g.x+wide,o.gear[1]+o.tyre.d/2-g.y];P.gear=t.t||g.y?[P.ax[0],P.ax[1]-P.tyre.d/2,...o.gear.slice(2)]:o.gear;
 P.CdA=o.CdA+(t.cd||0)+g.cd+(big?0.004:0);P.xkg=(t.kg||0)+g.kg;
 P.tw=big?[o.tw[0]-dr,o.tw[1],o.tw[2]*0.6,o.tw[3]]:o.tw;P.twf=big?TWR[id]/TWB:1;P.tkg=big?(id==='s6'?3:1.3):0;
 if(cub)P.eng=CFG.ceng==='180'?O360:o.eng;
 const v=CFG.vg;P.as=v?[o.as[0]+VG.a,o.as[1]+VG.a]:o.as;P.wcd=o.wcd+(v?VG.cd:0);P.dec=v?VG.dec:0;P.H=v?{...o.H,as:o.H.as+VG.h,te:(o.H.te||PS.te)*VG.te}:o.H;}
const AC={};let SURF=[],GEAR=[],HARD=[],BODY=[];
const sf=o=>Object.assign({wash:0,swirl:0,inc:0,cd0:0.012,e:0.8,dw:0,ctrl:null,sign:1,max:0,tau:0,wing:0,flap:0,c:1},o);
function build(){S.hop=null;
 P=PLANES[CFG.plane]||PLANES.s6;LE=P.LE;FLAPS.splice(0,9,...P.flaps);if(S.flap>=FLAPS.length)S.flap=FLAPS.length-1;
 fit(P);
 const E=P.eng||ENG[CFG.engine],W=P.wing||WING[CFG.wing];
 const Z=i=>FLANGE+i*0.0254,ze=E.hp>=80?-0.96:-1.1,b1=Math.min(CFG.bag,22.7),b2g=Math.max(0,CFG.bag-22.7);
 const items=P.items?P.items(E,CFG):[{m:193,p:new V3(0,0.05,(245*Z(66.4)-52*-1.1)/193),base:1},{m:E.mass,p:new V3(0,0.10,ze)},
  {m:CFG.pilot,p:new V3(-0.26,0.05,Z(72))},{m:CFG.pax,p:new V3(0.26,0.05,Z(72))},
  {m:CFG.fuel*0.72,p:new V3(0,0.6,Z(72))},{m:b1,p:new V3(0,-0.05,Z(90))},{m:b2g,p:new V3(0,0.0,Z(105))}];
 if(P.xkg)items.push({m:P.xkg,p:new V3(0,P.ax[1],P.gear[2]),eq:1});if(P.tkg)items.push({m:P.tkg,p:new V3(0,P.tw[0]+TWB,P.tw[1]),eq:1});
 let m=0;const c=new V3();for(const it of items){m+=it.m;c.addScaledVector(it.p,it.m);}c.divideScalar(m);
 c.z+=TUNE.cgOff;c.y=P.cy;
 const lam=W.ct/W.cr,mac=2/3*W.cr*(1+lam+lam*lam)/(1+lam);
 const wf=(W.span/10.52)**2*(W.S/14.42);
 const i0=P.I0,I=new V3(i0[0]+i0[1]*wf,i0[2]+i0[3]*wf,i0[4]+i0[5]*wf);
 for(const it of items){const d=it.p.clone().sub(c);I.x+=it.m*(d.y*d.y+d.z*d.z);I.y+=it.m*(d.x*d.x+d.z*d.z);I.z+=it.m*(d.x*d.x+d.y*d.y);}
 // engine + fixed-pitch prop calibration
 const Pmax=E.hp*745.7,wmax=E.rpm*2*Math.PI/60;
 const Qpk=Pmax/wmax*1.08,Pav=w=>Math.max(Pmax*Math.pow(cl(w/wmax,0,1.08),E.curve),0.55*Qpk*w),fric=w=>3+0.004*w;
 const ws=wmax*E.stat,ns=ws/E.ratio/(2*Math.PI);
 const CP0=(Pav(ws)-fric(ws)*ws)/(rho*ns**3*E.D**5),CT0=P.k*CP0;
 const wi=E.idle*2*Math.PI/60,ni=wi/E.ratio/(2*Math.PI);
 const thrIdle=cl((CP0*rho*ni**3*E.D**5/wi+fric(wi))/Qpk,0.02,0.4);
 const Ip=E.Ip||0.32*(E.D/1.73)**2;
 Object.assign(AC,{Qpk,E,W,mass:m,I,cg:c,mac,cgPct:(c.z-LE)/mac,cgIn:(c.z-P.datum)/0.0254,id:CFG.plane,plane:P,lim:P.lim,gross:(W.gross&&W.gross[CFG.engine])||E.gross,test:(W.test&&W.test[CFG.engine])||E.gross,Pav,fric,wmax,CP0,CT0,thrIdle,Ip,Ie:P.Ie+Ip/E.ratio**2,
  span:W.span,CdA:P.CdA,sideA:P.fus.reduce((a,f)=>a+f[2],0),sideY:P.fus.reduce((a,f)=>a+f[2]*f[1],0)/P.fus.reduce((a,f)=>a+f[2],0)-c.y,propPos:new V3(0,...P.prop).sub(c),propR:E.D/2,items});
 if(P.lim.hv){const [m1,a,b,mg,g0,dg,n0,dn]=P.lim.hv,k=cl((m-mg)/(E.gross-mg),0,1);P.lim.vne=m>m1?a:b;P.lim.g=g0-dg*k;P.lim.gn=n0+dn*k;} // limits come down as they get heavier: over this mass, never-exceed speeds heavy and light, then the same for g
 if(P.cg){[LIM.fwd,LIM.aft]=P.cg(m);}else if(CFG.plane==='cub'){LIM.aft=20;LIM.fwd=m<=590?10.5:10.5+3.5*Math.min(1,(m-590)/204);}else{LIM.aft=73;LIM.fwd=62.5;}
 // aero surfaces
 const b2=W.span/2,fi=P.fi,ch=y=>W.cr+(W.ct-W.cr)*y/b2,AR=W.span**2/W.S,dih=P.dih*D,wy=P.wy;
 const panel=(y0,y1)=>{let A=0,My=0,Mc=0;const n=24,dy=(y1-y0)/n;for(let i=0;i<n;i++){const y=y0+(i+0.5)*dy,cc=ch(y);A+=cc*dy;My+=y*cc*dy;Mc+=cc*cc*dy;}return{A,yc:My/A,c:Mc/A};};
 SURF=[];
 for(const s of[-1,1])for(const inner of[1,0]){
  const p=inner?panel(0,fi*b2):panel(fi*b2,b2);
  SURF.push(sf({id:(s<0?'L':'R')+(inner?'i':'o'),r:new V3(s*p.yc,wy+p.yc*Math.tan(dih),LE+0.25*p.c).sub(c),S:p.A,AR,c:p.c,
   side:s,n:new V3(-s*Math.sin(dih+(PS.hw+P.hw)*D),Math.cos(dih+(PS.hw+P.hw)*D),0),inc:(inner?P.inc[0]:P.inc[1]-s*P.rig)*D,as:(inner?P.as[0]:PS.ao+P.as[1]-(s>0?P.asR:0)-s*P.rig)*D,wash:inner?P.wwash:0,wing:1,flap:inner,cd0:P.wcd,...(P.e?{e:P.e}:{}),
   ctrl:inner?null:'r',sign:-s,max:P.ail[0]*D,maxN:P.ail[1]*D,tau:P.ail[2]}));
 }
 const h=P.H,vt=P.V;
 SURF.push(sf({id:'H',r:new V3(0,h.y,h.z).sub(c),S:h.S,AR:h.AR,c:h.c,n:new V3(0,1,0),inc:h.inc*D,as:h.as*D,wash:h.wash,dw:h.dw,ctrl:'p',sign:-1,max:h.dn*D,maxN:h.up*D,tau:h.tau,tauN:h.te||PS.te,cd0:0.015}));
 SURF.push(sf({id:'V',r:new V3(0,vt.y,vt.z).sub(c),S:vt.S,AR:vt.AR,c:vt.c,n:new V3(1,0,0),inc:-1*D,as:vt.as*D,wash:vt.wash,swirl:vt.swirl,ctrl:'y',sign:-1,max:vt.d*D,tau:vt.tau,cd0:0.015}));
 const gg=P.gear,tt=P.tw;
 GEAR=[{id:'L',r:new V3(-gg[0],gg[1],gg[2]).sub(c),k:gg[3],c:gg[4],mu:0.8,br:'brL'},
       {id:'R',r:new V3(gg[0],gg[1],gg[2]).sub(c),k:gg[3],c:gg[4],mu:0.8,br:'brR'},
       {id:'T',r:new V3(0,tt[0],tt[1]).sub(c),k:tt[2],c:tt[3],mu:0.7,tail:1}];
 if(P.nw)GEAR.push({id:'S',r:new V3(0,...P.nw).sub(c),k:60000,c:6000,mu:0.4,tail:1,skid:1}); // over-rotate and the tail rubs
 const tipY=wy+b2*Math.tan(dih)+0.05;
 HARD=[[new V3(-b2,tipY,LE+0.6),'Left wingtip strike'],[new V3(b2,tipY,LE+0.6),'Right wingtip strike'],[new V3(0,P.prop[0]-E.D/2+0.03,P.prop[1]),'Prop strike'],
  [new V3(0,...P.nose),'Nose-over'],[new V3(0,...P.belly),'Belly landing'],[new V3(0,...P.fin),'Flipped over']].map(([v,w])=>[v.sub(c),w]);
 // extra points the wreck can slide and tumble on: spinner, tailpost, cabin roof, mid wing, tailplane tips
 BODY=HARD.filter(h=>h[1]!=='Prop strike').map(h=>h[0].clone());
 for(const a of [...P.body,[-b2*0.55,wy+0.02+b2*0.55*Math.tan(dih)-0.06,LE+0.6],[b2*0.55,wy+0.02+b2*0.55*Math.tan(dih)-0.06,LE+0.6]])BODY.push(new V3(...a).sub(c));
 S.surf=SURF;S.gear=GEAR;
 {const dy=GEAR[2].r.y-GEAR[0].r.y-(P.leg.st?P.leg.st-0.03:0),dz=GEAR[2].r.z-GEAR[0].r.z;AC.pitch3=P.nw?Math.atan(dy/dz):Math.atan2(dy,dz);}
 AC.h0=-(GEAR[0].r.y*Math.cos(AC.pitch3)-GEAR[0].r.z*Math.sin(AC.pitch3))-(P.leg.st||0.03);
}
const S={pos:new V3(),vel:new V3(),q:new Q(),w:new V3(),thr:0,thrEff:0,rpm:2000,flap:0,flapPos:0,
 ctl:{p:0,r:0,y:0,trim:0,brL:0,brR:0},tw:{psi:0,locked:true},t:0,
 wind:{spd:0,dir:0,gust:0},crashed:null,onGround:false,ground:{L:0,R:0,T:0},engineOut:false,failAt:1e9,failed:false,rolled:false,
 dmg:null,touchV:0,tel:{stall:[]},AC,CFG,TUNE,ENG,WING,LIM,FLAPS,PLANES};
// terrain: valley floor, runway threshold z=0 running north to z=-700, 18 m wide, with an optional slope along it
const RW=700,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
// Airfields. Every strip starts at z=0 and runs north (-z). The hill strips are landed uphill and left downhill.
const GX=900,GZ0=-1650,GZ1=1000,GS=10,NX=2*GX/GS+1,NZ=(GZ1-GZ0)/GS+1;
const roll=(x,z)=>22*Math.sin(x*0.0071+0.6)*Math.sin(z*0.0063+1.2)+14*Math.sin(x*0.0137-z*0.0071+2.1)+7*Math.sin(x*0.023+z*0.027);
const FIELDS={
 home:{name:'Home strip',L:1400,W:19},
 // a grass strip on the floor of a valley that closes in and climbs: past the threshold there is nowhere to go around
 oneway:{name:'One-way valley',L:420,W:14,hill:1,thr:24,tower:[40,-235,7],sock:[-17,-60],
  belts:[[-30,-478,30,-478,13]],sheds:[[36,-28,7,10,6]],soft:[[-2,-60,5,18],[3,-210,4,16]],
  prof:d=>24+(d<0?-24*sm(-d/900):d<420?0.04*d+0.0000476*d*d:25.2+0.08*(d-420)+0.30*Math.max(0,d-450)*sm((d-450)/60)),
  h(x,z){const d=-z,f=this.prof(d),a=Math.abs(x-(z>250?-40*sm((z-250)/500):0)),half=d<0?60+(-d)*0.22:60-32*sm(d/420),up=Math.max(0,a-half),wall=(105+25*Math.sin(z*0.011+(x>0?2:0)))*(1-Math.exp(-up/115))*(1-0.75*sm((-d-250)/600));
   return Math.min(f+wall+roll(x,z)*sm((up-20)/120)*0.6,190+roll(x,z));}},
 // a topdressing strip up the crest of a spur: drops away off the bottom, steepens to the loading pad at the top
 topdress:{name:'Topdressing strip',L:300,W:12,hill:1,thr:72,tower:[-26,-262,6],sock:[-15,-232],pad:[0,-277,12,24],
  belts:[],sheds:[[21,-284,5,6,7]],soft:[[1,-40,4,14],[-2,-130,3,14]],
  prof:d=>{const D1=245,r=q=>0.09*q+0.000184*q*q;if(d<0)return 72*(1-sm(-d/230));if(d<D1)return 72+r(d);const e=d-D1,sl=0.18;return 72+r(D1)+(e<20?sl*(e-e*e/40):sl*10)+(e>62?0.32*(e-62)*sm((e-62)/40)*(1-0.55*sm((e-130)/260)):0);},
  h(x,z){const d=-z,a=Math.abs(x),w=1-sm((a-15-(d>230?16:0))/(150+(d>300?120:0))),q=(1-sm((Math.abs(x+460)-120)/160))*(1-sm((Math.abs(z-330)-240)/200)),low=26+roll(x,z)*(1.1-.7*q)+0.05*Math.max(0,d);return low+(Math.min(this.prof(d),215+roll(x,z)*0.5)-low)*w*(d<0?1-sm((-d-120)/200):1);}},
 // Turangi (NZTN). Aerial photo, ground, trees and roofs from LINZ data flown in 2021, checked against photos taken on the field; z=0 is the 02 threshold, grid axis 38.3 degrees.
 // Estimated: threshold positions, fences and the soft patches.
 turangi:{name:'Turangi',L:768,z0:92,W:30,mow:28,far:1,mag:16,el:372,t20:-518,s20:-753,s02:77,tower:[97,18,4.5],sock:[-34,-41],sock2:[40,-742],
belts:[[-104,-157,-38,-157,33],[118,-476,206,-160,28],[190,-322,372,-366,26],[-150,-800,150,-800,7],[115,70,131,70,22]],
  sheds:[[118.5,48.5,8.6,6.6,5.3],[135.5,57,4.5,4.5,3.7],[-83.5,-166.5,7.3,7.3,4.4],[-54,-84,3,6.5,3]],
  fences:[[29,-768,29,28,1.15,3],[29,28,104,28,1.15,3],[-32,-768,-32,-70,1.15,3],[-49,-60,-49,86,1.15,4],[-49,86,98,96,1.15,4],[100,78,124,88,1.25,4,'rail']], // x0,z0,x1,z1,height,post spacing
  soft:[[-4,-665,9,34],[8,-728,8,24]]},
};
const GRIDS=createSim.grids||(createSim.grids={});
function gridOf(id){if(GRIDS[id])return GRIDS[id];const F=FIELDS[id],g=new Float32Array(NX*NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=-GX+i*GS,z=GZ0+j*GS,e=sm((GX-Math.abs(x))/260)*sm((z-GZ0)/260)*sm((GZ1-z)/160);g[j*NX+i]=Math.max(0,F.h(x,z))*e;}
 return GRIDS[id]=g;}
let FLD=FIELDS.home,GRID=null,FAR=null,fldId='home';
// measured terrain (LINZ LiDAR) on nested grids, 2.5 m along the strip out to 600 m at the volcanoes, plus every tree the laser picked up
function farOf(){const F=createSim.nztn;if(!F)return null;if(F.T)return F;const by=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
 for(const L of F.lv){L.H=Float32Array.from(new Int16Array(by(L.h)),v=>v*L.s);L.h=null;}
 const d=new DataView(by(F.trees));F.T=[];for(let o=0;o<d.byteLength;o+=6){const t=d.getUint8(o+5);F.T.push([d.getInt16(o,true)/8,d.getInt16(o+2,true)/8,d.getUint8(o+4)/5,t&1,(t>>1)*.08]);}F.trees=null;return F;}
// Solid things low enough to trip on: [x, z, half width, half length, height, heading, what it is]. Sheep on the hill strips, marker boards at Turangi
function blocksOf(id){const F=FIELDS[id];if(F.blk)return F.blk;const o=F.blk=[];
 if(F.t20)for(const z of[0,F.t20])for(const k of[-1,1])for(const q of[0,2.6])o.push([k*(F.W/2+1+q),z,0.95,0.45,0.45,0,'marker board']);
 if(F.hill){let sd=id==='oneway'?51:77;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<20;i++)rn();
  while(o.length<46){const x=(rn()<.5?-1:1)*(19+rn()*(id==='oneway'?22:55)),z=60-rn()*(F.L+40);if(F.sheds.some(b=>Math.abs(x-b[0])<b[2]+3&&Math.abs(z-b[1])<b[3]+3))continue;o.push([x,z,0.28,0.6,0.95,rn()*6.3,'sheep']);}}
 return o;}
function farTrees(){if(FAR.map)return FAR.map;const M=FAR.map=new Map();for(const [x,z,h,ty,r] of FAR.T){const y=relief(x,z),e=[x,z,h,r,y];for(let a=Math.floor((x-r)/20);a<=Math.floor((x+r)/20);a++)for(let b=Math.floor((z-r)/20);b<=Math.floor((z+r)/20);b++){const k=a+','+b;let l=M.get(k);if(!l)M.set(k,l=[]);l.push(e);}}return M;}
const ENV={ // shared with the scenery so what you see is what the air and the wheels feel
 belts:[[-54,-70,-54,-330,14],[-60,-430,-190,-430,13],[60,-440,60,-640,11]], // shelterbelts x0,z0,x1,z1,height
 sheds:[[102,-285,9,12,8.5],[102,-318,8,10,7.5],[98,-252,6,7,5.5]],           // x,z,half x,half z,height
 soft:[[-3,-150,5,20],[4,-275,5,16],[-1,-420,7,22],[4,-560,5,18]],            // soft patches x,z,rx,rz
 mtns:[],trees:new Map(),blocks:[]};
const MT0=ENV.mtns,TR0=ENV.trees;Object.assign(FIELDS.home,{belts:ENV.belts,sheds:ENV.sheds,soft:ENV.soft,tower:[78,-265,9],sock:[-22,-90]});
function setField(){const id=FIELDS[CFG.field]?CFG.field:'home';if(id===fldId)return FLD;fldId=id;FLD=FIELDS[id];GRID=FLD.hill?gridOf(id):null;ENV.belts=FLD.belts;ENV.sheds=FLD.far&&createSim.nztn?FLD.sheds.concat(createSim.nztn.sheds):FLD.sheds;ENV.soft=FLD.soft;ENV.blocks=blocksOf(id);FAR=FLD.far?farOf():null;ENV.mtns=FAR?FAR.mtns:MT0;if(FAR)ENV.trees=farTrees();else{ENV.trees=TR0;TR0.clear();}return FLD;}
function relief(x,z){
 if(FAR){const Q=FAR.lv;for(let q=0;q<Q.length;q++){const L=Q[q],N=L.nx,H=L.H;let u=(x-L.x0)/L.gs,v=(z-L.z0)/L.gs;if(!(u>=0&&v>=0&&u<N-1&&v<L.nz-1)){if(q<Q.length-1)continue;u=cl(u,0,N-1.001);v=cl(v,0,L.nz-1.001);}
   const i=u|0,j=v|0,k=j*N+i;u-=i;v-=j;return u+v<=1?H[k]+u*(H[k+1]-H[k])+v*(H[k+N]-H[k]):H[k+N+1]+(1-u)*(H[k+N]-H[k+N+1])+(1-v)*(H[k+1]-H[k+N+1]);}}
 if(GRID){let u=(x+GX)/GS,v=(z-GZ0)/GS;if(!(u>=0&&v>=0&&u<NX-1&&v<NZ-1))return 0;const i=u|0,j=v|0,k=j*NX+i;u-=i;v-=j; // the same triangles the scenery draws
  return u+v<=1?GRID[k]+u*(GRID[k+1]-GRID[k])+v*(GRID[k+NX]-GRID[k]):GRID[k+NX+1]+(1-u)*(GRID[k+NX]-GRID[k+NX+1])+(1-v)*(GRID[k+1]-GRID[k+NX+1]);}
 const s=CFG.slope/100;if(!s||z>0||z<-1650)return 0;const a=Math.abs(x);if(a>430)return 0;
 return s*(z>-RW?-z:RW*(1-sm((-z-RW)/950)))*(a<125?1:1-sm((a-125)/305));}
function hill(x,z){let h=0;if(FAR||x*x+z*z<1.5e6)return 0;for(const [mx,mz,r,H] of ENV.mtns){const d=Math.hypot(x-mx,z-mz)/(r*0.9);if(d<1)h=Math.max(h,H*(1-d));}return h;}
const onRW=(x,z)=>Math.abs(x)<FLD.W/2&&z<(FLD.z0||0)+1&&z>-FLD.L-1;
const surf=()=>(FLD.hill||FLD.far)&&CFG.strip==='sealed'?'grass':CFG.strip,tilted=()=>GRID||FAR||CFG.slope;
// air density against the sea-level standard day: field height, height above it, and how hot it is on the ground
const airSig=y=>{if(createSim.std||CFG.std)return 1;const h=Math.max(0,(FLD.el||0)+y),t=273.15+(CFG.temp??15)-0.0065*y;return Math.pow(1-2.25577e-5*h,5.2559)*288.15/t;};
function ground(x,z,bf=1){
 const rw=onRW(x,z),P=FLD.pad,pad=P&&Math.abs(x-P[0])<P[2]&&Math.abs(z-P[1])<P[3],sealed=pad||rw&&surf()==='sealed',long=!pad&&(surf()==='long'||!rw&&!(FLD.mow&&Math.abs(x)<FLD.mow&&z<FLD.z0&&z>-FLD.L)),lake=FAR&&relief(x,z)<FAR.lk,wet=CFG.wet;
 let h=relief(x,z)+hill(x,z),soft=lake?1:0;
 if(!sealed&&!lake){
  if(CFG.bumps){const a=(!rw?0.035:long?0.026:0.014)*bf;h+=a*(Math.sin(x*0.83+1.1)*Math.sin(z*0.61)+0.6*Math.sin(z*1.9+x*0.37)+0.4*Math.sin(x*2.7-z*1.3));}
  if(wet)for(const [sx,sz,rx,rz] of ENV.soft){const d=((x-sx)/rx)**2+((z-sz)/rz)**2;if(d<1)soft=Math.max(soft,Math.min(1,(1-d)*3));}
 }
 return{h,sealed,rw,soft,long,mu:(sealed?(wet?0.6:0.8):wet?0.36:0.62)*TUNE.grip,
  rr:(sealed?0.02:long?0.14:0.095)+(sealed||!wet?0:long?0.045:0.012)+soft*0.14,brk:sealed?(wet?0.19:0.36):wet?0.035:long?0.12:0.14};
}
const TW=[[0.021,0.3,1.3,1],[0.045,1.9,0.2,0.75],[0.09,2.6,4.1,0.5],[0.17,0.9,2.2,0.32],[0.33,4.0,5.1,0.18]];
// --- wakes: a belt or shed slows the wind behind it out to ~25 heights, with sink close in, a rough shear layer at its top and lift in front
function wake(p,U,ux,uz,out){
 out.k=1;out.w=0;out.tu=0;if(!CFG.local||U<1||p.y>60)return out;
 const one=(X,H,lat,D0)=>{ // X downwind distance in heights, lat 0..1 inside the shadow
  const yh=(p.y-relief(p.x,p.z))/H;if(X<-4||X>30||yh>4||lat<=0)return;
  const top=1+0.03*Math.max(0,X),g=1/(1+(Math.max(0,yh)/top)**5);
  if(X>0){const f=X<4?0.75+0.25*X/4:Math.exp(-(X-4)/9);out.k=Math.min(out.k,1-D0*f*g*lat);
   out.w-=U*0.17*lat*Math.exp(-(((X-4)/3.2)**2))*Math.exp(-(((yh-1)/0.8)**2));
   out.tu=Math.max(out.tu,U*0.30*lat*Math.min(1,X/2)*Math.exp(-Math.max(0,X-6)/8)*Math.exp(-(((yh-0.85)/0.8)**2)));}
  else out.w+=U*0.16*lat*Math.exp(-(((X+0.7)/1.3)**2))*Math.exp(-(((yh-1.1)/0.8)**2));};
 for(const [x0,z0,x1,z1,H] of ENV.belts){const ex=x1-x0,ez=z1-z0,Ln=Math.hypot(ex,ez),det=ux*ez-uz*ex; // ray upwind from p meets the belt line
  if(Math.abs(det)<0.15*Ln)continue;const dx=p.x-x0,dz=p.z-z0,d=(dx*ez-dz*ex)/det,al=((dx-ux*d)*ex+(dz-uz*d)*ez)/(Ln*Ln);
  const edge=H*0.8/Ln;one(d/H,H,sm((al+edge)/(2*edge))*sm((1+edge-al)/(2*edge)),0.6);}
 for(const [x,z,hx,hz,H] of ENV.sheds){const dx=p.x-x,dz=p.z-z,d=dx*ux+dz*uz,c=Math.abs(-dx*uz+dz*ux),half=Math.abs(uz)*hx+Math.abs(ux)*hz;one((d-Math.abs(ux)*hx-Math.abs(uz)*hz)/H,H,sm((half+H*0.6-c)/(H*1.2)),0.8);}
 return out;
}
// --- thermals: one per 650 m cell, drifting with the wind, pulsing, capped at 1300 m, with weak sink between them
const hash=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s);};
const CELL=650,ZI=1300;
function cellAt(i,j,t){const w=S.wind,d=w.dir*D,off=(w.spd||0)*0.9*t;return{x:(i+0.2+0.6*hash(i,j,1))*CELL-Math.sin(d)*off,z:(j+0.2+0.6*hash(i,j,2))*CELL+Math.cos(d)*off,
 R:55+55*hash(i,j,3),s:(0.45+0.75*hash(i,j,4))*(0.72+0.28*Math.sin(t*0.013*(1+hash(i,j,5))+6.28*hash(i,j,6)))};}
function cellsNear(x,z,t,n){const w=S.wind,d=w.dir*D,off=(w.spd||0)*0.9*t,ci=Math.floor((x+Math.sin(d)*off)/CELL),cj=Math.floor((z-Math.cos(d)*off)/CELL),o=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)o.push(cellAt(ci+i,cj+j,t));return o;}
let near=[],mt={w:0,tu:0},nearT=-1;
// slope lift, lee sink with rotor, and standing wave downwind of the big hills when it blows hard enough
function mountainAir(p){
 mt.w=0;mt.tu=0;const w=S.wind,U=w.spd*1.35;if(!CFG.local||U<3)return;const d=w.dir*D,ux=-Math.sin(d),uz=Math.cos(d);
 for(const [mx,mz,r,H] of ENV.mtns){const dx=p.x-mx,dz=p.z-mz,q=Math.hypot(dx,dz),al=dx*ux+dz*uz,cr=Math.abs(-dx*uz+dz*ux);if(cr>r*1.1||al>r+16000||al<-r*2)continue;
  if(!FAR&&q<r*1.25){const up=-(dx*ux+dz*uz)/Math.max(q,1),agl=Math.max(0,p.y-Math.max(0,H*(1-q/r))),e=Math.exp(-agl/260)*sm((1.25-q/r)*4);
   mt.w+=U*(H/r)*0.75*up*e*(up>0?1:0.8);if(up<0)mt.tu=Math.max(mt.tu,U*0.32*-up*e);}
  if(H>900&&U>7&&al>0){const X=al-r*0.6,A=U*0.22*Math.min(1,H/1800)*sm((U-7)/5)*sm((r*1.1-cr)/(r*0.5))*Math.exp(-Math.max(0,X)/14000);if(X>0){const ph=2*Math.PI*X/5200;
   mt.w+=-A*Math.sin(ph)*sm(p.y/900);mt.tu=Math.max(mt.tu,A*1.1*Math.max(0,-Math.cos(ph))*Math.exp(-(((p.y-350)/380)**2)));}}}
}
const wk={k:1,w:0,tu:0};
function windAt(p,t){
 const w=S.wind,v=new V3();if(S.heat)S.heat(p,v,t);if(!w.spd&&!w.therm)return v;
 if(t!==nearT){nearT=t;near=[];if(w.therm)near=cellsNear(p.x,p.z,t,1).filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<c.R*2.6);mountainAir(p);}
 const y=Math.max(p.y-relief(p.x,p.z),0.3),up=Math.min(1,y/25);
 const f=cl(Math.log(y/0.03)/Math.log(10/0.03),0.25,1.5),d=(w.dir-12*Math.min(1,y/300))*D,ux=-Math.sin(d),uz=Math.cos(d),s=w.spd*f; // wind strengthens and backs with height
 let tu=mt.tu;
 if((GRID||FAR)&&CFG.local&&w.spd&&y<400){const e=35,sl=(ux*(relief(p.x+e,p.z)-relief(p.x-e,p.z))+uz*(relief(p.x,p.z+e)-relief(p.x,p.z-e)))/(2*e),k=s*sl*Math.exp(-y/75)*Math.min(1,y/4);v.y+=cl(k,-5,5)*(k>0?0.85:0.7);if(sl<0)tu=Math.max(tu,-0.5*s*sl*Math.exp(-y/90));} // lift on slopes facing the wind, sink and burble behind them
 if(w.spd){wake(p,s,ux,uz,wk);v.x=ux*s*wk.k;v.y+=wk.w;v.z=uz*s*wk.k;tu=Math.max(tu,wk.tu);}
 if(w.therm){const z=cl(y/ZI,0,1.2),prof=z<1?1.55*Math.cbrt(z)*(1-0.85*z):Math.max(0,0.23-(z-1)*1.2);let q=0;
  for(const c of near){const dx=p.x-c.x,dz=p.z-c.z,R=c.R*(0.7+0.6*Math.min(z,1)),r2=(dx*dx+dz*dz)/(R*R),e=Math.exp(-r2);v.y+=w.therm*c.s*prof*e*(1.15-0.45*r2);q=Math.max(q,Math.exp(-(((Math.sqrt(r2)-0.9)/0.5)**2))*c.s);
   const inn=w.therm*c.s*0.22*Math.exp(-r2)*Math.max(0,1-2.2*z)*up;v.x-=dx/R*inn;v.z-=dz/R*inn;}
  v.y-=w.therm*0.07*prof;tu+=w.therm*0.28*q*up;}
 // turbulence: broad gusts from the slider, plus tighter chop from wakes, rotor and thermal edges
 const amp=(w.gust||0)*w.spd;
 if(amp||tu>0.02){
  const xi=p.x-ux*w.spd*t,ze=p.z-uz*w.spd*t;let a=0,b=0,c=0,a2=0,b2=0,c2=0,i=0;
  for(const [k,th,ph,A] of TW){const arg=k*(xi*Math.cos(th)+ze*Math.sin(th))+0.9*k*y,s1=Math.sin(arg+ph),s2=Math.sin(arg*1.13+ph*2.1+1),s3=Math.sin(arg*0.91+ph*1.7+2);a+=A*s1;b+=A*s2;c+=A*s3;
   if(i++>1){a2+=s1;b2+=s2;c2+=s3;}}
  const slow=0.5*Math.sin(0.23*t)+0.3*Math.sin(0.61*t+1);
  v.x+=amp*(0.55*a+0.35*slow)*ux-0.4*amp*b*uz;v.z+=amp*(0.55*a+0.35*slow)*uz+0.4*amp*b*ux;v.y+=amp*0.35*c*up;
  if(tu>0.02){v.x+=tu*0.55*a2;v.z+=tu*0.55*b2;v.y+=tu*0.38*c2*Math.min(1,y/6);}
 }
 return v;
}
const slack=y=>Math.sign(y)*Math.max(0,Math.abs(y)-0.2)/0.8;
function coef(a,as,AR,cd0,e,ge,dec=PS.dec){
 a=wrap(a);let sl=2*Math.PI*AR/(AR+2);if(ge<1){const g=2*Math.PI*AR/(AR+2*ge);as*=0.5+0.5*sl/g;sl=g;}const aa=Math.abs(a); // near the ground: more lift for the same angle, much the same maximum, so it stalls at a slightly lower nose
 if(aa<as){const c=sl*a;return[c,cd0+c*c/(Math.PI*e*AR)*ge,false,0];}
 // stalled: attached lift fades out, leaving a normal force on the wing (lift = N cos, drag = N sin)
 const k=Math.exp(-(aa-as)/dec),cn=PS.cn+0.2*Math.abs(Math.sin(a)),ca=sl*as*Math.sign(a);
 return[k*ca+(1-k)*cn*Math.cos(a)*Math.sign(a),cd0+k*ca*ca/(Math.PI*e*AR)*ge+(1-k)*cn*Math.abs(Math.sin(a)),k<0.9,1-k];
}
const newDmg=()=>({wing:0,bent:0,flap:0,gL:0,gR:0,vne:0,fl:0,nf:1,peak:1,min:1,ev:[]});S.dmg=newDmg();
const EN=()=>CFG.brk;
 // ---------- after the crash: the same forces and controls, plus the airframe hitting things ----------
function hits(dt,k){
 const inv=v=>{const b=v.clone().applyQuaternion(qi);b.x/=AC.I.x;b.y/=AC.I.y;b.z/=AC.I.z;return b.applyQuaternion(S.q);};
 const qi=S.q.clone().invert(),W=S.w.clone().applyQuaternion(S.q),im=1/AC.mass,dm=S.dmg;
 const at=r=>new V3().crossVectors(W,r).add(S.vel),mEff=(r,n)=>1/(im+n.dot(new V3().crossVectors(inv(new V3().crossVectors(r,n)),r)));
 const push=(r,J)=>{S.vel.addScaledVector(J,im);W.add(inv(new V3().crossVectors(r,J)));};
 const bump=(r,n,pen,mu,e)=>{const v=at(r),vn=v.dot(n),tgt=vn<-1.5?-e*vn:Math.min(pen*5,0.8);if(vn>=tgt)return;
  const j=(tgt-vn)*mEff(r,n);push(r,n.clone().multiplyScalar(j));k.imp=Math.max(k.imp,-vn);
  const t=at(r);t.addScaledVector(n,-t.dot(n));const vt=t.length();if(vt>1e-3){t.multiplyScalar(-1/vt);push(r,t.multiplyScalar(Math.min(vt*mEff(r,t),mu*j)));k.scr=Math.max(k.scr,vt);}};
 k.scr=0;
 const P=[];for(const b of BODY){const s=Math.sign(b.x);if(dm.wing&&s===dm.wing&&Math.abs(b.x)>1.3)continue;const r=b.clone().applyQuaternion(S.q);P.push([b,r,r.clone().add(S.pos)]);}
 for(let it=0;it<3;it++)for(const [b,r,p] of P){
  const h=relief(p.x,p.z)+hill(p.x,p.z),pen=h-p.y;if(pen<=0)continue;
  const hh=(x,z)=>relief(x,z)+hill(x,z),n=new V3(hh(p.x-1,p.z)-hh(p.x+1,p.z),2,hh(p.x,p.z-1)-hh(p.x,p.z+1)).normalize(),G=ground(p.x,p.z);
  if(!it&&!dm.wing&&Math.abs(b.x)>1.3&&at(r).dot(n)<-7){dm.wing=Math.sign(b.x);dm.ev.push(['torn',0]);}
  if(b.z<-1)k.prop=1;
  bump(r,n,Math.min(pen,0.3),G.sealed?0.45:G.soft?0.95:0.65,0.12);
 }
 for(const [b,r,p] of P){
  if(p.y<(FAR?60:22)){const T0=ENV.trees.get(Math.floor(p.x/20)+','+Math.floor(p.z/20));if(T0)for(const [tx,tz,th,tr,tb] of T0){
   const y=p.y-tb,dx=p.x-tx,dz=p.z-tz,d=Math.hypot(dx,dz);if(y>th||y<0||d>tr*Math.max(0.12,1-Math.max(0,y-th*0.2)/(th*0.8)))continue;
   const v=at(r),sp=v.length();if(!dm.wing&&Math.abs(b.x)>1.3&&sp>15){dm.wing=Math.sign(b.x);dm.ev.push(['torn',0]);}
   k.prop=k.prop||b.z<-1?1:0;if(sp>4)k.leaf=Math.max(k.leaf,sp);
   const J=new V3(-v.x,-v.y*0.08,-v.z);const L=J.length();if(L>0.05){J.multiplyScalar(1/L);push(r,J.multiplyScalar(L*mEff(r,J)*Math.min(1,9*dt)));} // branches
   if(d<0.7&&y<th*0.8)bump(r,new V3(dx/(d||1),0,dz/(d||1)),0.05,0.4,0.1);}} // trunk
  for(const [hx,hz,ax,az,H] of ENV.sheds){const top=relief(hx,hz)+H*0.85,ex=ax-Math.abs(p.x-hx),ez=az-Math.abs(p.z-hz),ey=top-p.y;if(ex<0||ez<0||ey<0)continue;
   if(b.z<-1)k.prop=1;const n=ey<Math.min(ex,ez)?new V3(0,1,0):ex<ez?new V3(Math.sign(p.x-hx),0,0):new V3(0,0,Math.sign(p.z-hz));bump(r,n,0.1,0.4,0.1);}
 }
 const wl=W.length();if(wl>9)W.multiplyScalar(9/wl);
 S.w.copy(W.applyQuaternion(qi));
}
// Stick feel. A real stick gets heavier with the square of speed, so the same pull moves the elevator less as you go faster.
// x is how hard the pilot pulls (-1..1); returns elevator position. Soft around the middle, full travel only at low speed.
let hand=0;
function feel(x,dt){const v=Math.max(S.tel.ias||0,P.v0),lim=Math.min(1,Math.pow(P.v0/v,1.5)*TUNE.elev),sh=x*(0.45+0.55*x*x);hand+=(cl(sh*lim*Math.min(1,0.4+0.6*TUNE.elev),-1,1)-hand)*Math.min(1,dt*12);return hand;}
// Auto trim: a training aid, not something these aircraft have. When the flaps move it winds in the trim that balances the new setting
// at the present speed, then quietly damps the porpoise for a few seconds if the stick is left alone.
let tun=null,at=null;
function trimFor(fp,V,thr,rpm){ // wind tunnel on a copy: trim that gives no pitching moment while the wing carries the weight
 if(!tun){tun=createSim(T);tun.S.wind={spd:0,dir:0,gust:0};}
 const t=tun,s=t.S;Object.assign(t.CFG,CFG,{field:'home',std:1,local:0,fail:0,brk:0,bag:S.hop??CFG.bag});Object.assign(t.TUNE,TUNE);t.place('spin',{trim:0});
 const h=1/2400,run=(al,tr)=>{s.pos.set(0,900,0);s.vel.set(0,0,-V);s.q.setFromAxisAngle(new V3(1,0,0),al);s.w.set(0,0,0);s.flapPos=fp;s.flap=FLAPS.reduce((b,f,i)=>Math.abs(f*D-fp)<Math.abs(FLAPS[b]*D-fp)?i:b,0);s.ctl.p=s.ctl.r=s.ctl.y=0;s.ctl.trim=tr;s.thr=s.thrEff=thr;s.rpm=rpm;t.step(h);return[s.vel.y/h/g,s.w.x];};
 let al=0,tr=0;for(let k=0;k<4;k++){let a=-0.25,b=0.30;for(let i=0;i<12;i++){al=(a+b)/2;if(run(al,tr)[0]<0)a=al;else b=al;}let c=-1,d=1;for(let i=0;i<12;i++){tr=(c+d)/2;if(run(al,tr)[1]<0)c=tr;else d=tr;}}
 return tr;}
function autoTrim(dt,stick,mine){
 if(!CFG.atrim||S.crashed)return;
 const goal=FLAPS[S.flap]*D;
 if(!at||at.id!==CFG.plane)at={id:CFG.plane,goal:S.flapPos,f0:S.flapPos,df:0,done:0,t:99,nudge:0,V:0,th:0};
 if(Math.abs(goal-at.goal)>1e-4){at.goal=goal;at.f0=S.flapPos;at.done=0;at.df=0;
  if(!S.onGround&&S.tel.ias>10){const V=cl(S.tel.ias,P.vref*0.75*Math.sqrt(AC.mass/430*14.42/AC.W.S),45);at.df=cl(trimFor(goal,V,S.thrEff,S.rpm)-trimFor(S.flapPos,V,S.thrEff,S.rpm),-0.8,0.8);at.V=V;at.t=0;at.th=S.tel.pitch*D;}}
 const sp=at.goal-at.f0,fr=Math.abs(sp)<1e-4?1:cl((S.flapPos-at.f0)/sp,0,1),w=at.df*fr;S.ctl.trim+=w-at.done;at.done=w;
 // damping: hold the speed the flaps went down at, by pitch attitude
 at.t+=dt;let n=0;if(at.t<14&&!S.onGround&&Math.abs(stick)<0.04){const e=S.tel.ias-at.V,th=cl(at.th+cl(e*0.035,-0.25,0.2),-0.35,0.25);at.th+=cl(e*0.0025,-0.03,0.03)*dt*4;n=cl(((th-S.tel.pitch*D)*1.6-S.w.x*1.1),-0.45,0.45)*cl((14-at.t)/4,0,1);}
 if(mine)at.t=99; // the pilot is trimming: leave it to them
 at.nudge+=(n-at.nudge)*Math.min(1,dt*8);const hand=at.nudge*(at.t<14?0.3:0)*dt;S.ctl.trim=cl(S.ctl.trim+hand,-1,1);
}
// Hopper: the gate empties a full load in about five seconds. The load sits close to the CG, so only the weight change is modelled.
function hopper(dt,open){if(!P.hopper)return 0;if(S.hop===undefined||S.hop===null)S.hop=CFG.bag;if(!open||S.hop<=0)return 0;const d=Math.min(S.hop,Math.max(20,(P.hopper>1?1400:544*0.32)*Math.pow(S.hop/(P.hopper>1?P.hopper:544),0.35))*dt);S.hop-=d;AC.mass-=d;if(Math.abs(loadAt-S.hop)>4||S.hop<=0)setLoad(S.hop);return d;}
// Put kg in the hopper. Mass, balance, inertia and the CG limits are worked out again, and because everything is measured from the CG the wheels, tail and wings are shifted to suit
let loadAt=-1;
function setLoad(kg){const b=CFG.bag,c0=AC.cg.clone(),g0=GEAR,s0=SURF;CFG.bag=Math.max(0,kg);build();CFG.bag=b;S.hop=loadAt=Math.max(0,kg);
 GEAR=GEAR.map((g,i)=>Object.assign({},g0[i],g));SURF=SURF.map((g,i)=>Object.assign({},s0[i],g));S.gear=GEAR;S.surf=SURF;
 const d=AC.cg.clone().sub(c0);S.vel.add(new V3().crossVectors(S.w,d).applyQuaternion(S.q));S.pos.add(d.applyQuaternion(S.q));}
// stand the aircraft on its wheels at x,z, nose at yaw (0 = up the strip)
function stand(x,z,yaw){const u=new V3(-Math.sin(yaw),0,-Math.cos(yaw)),gr=(relief(x+u.x*2.5,z+u.z*2.5)-relief(x-u.x*2.5,z-u.z*2.5))/5;S.q.setFromAxisAngle(new V3(1,0,0),AC.pitch3+Math.atan(gr)).premultiply(new Q().setFromAxisAngle(new V3(0,1,0),yaw));
 S.vel.set(0,0,0);S.w.set(0,0,0);S.pos.set(x,-1e9,z);for(const G of GEAR){const r=G.r.clone().applyQuaternion(S.q);S.pos.y=Math.max(S.pos.y,relief(r.x+x,r.z+z)-r.y-0.04);}}
function step(dt){if(!S.crashed)core(dt);}
// runs on from the moment of the crash until the wreck has come to rest
function wreck(dt){
 if(!S.crashed)return;
 const k=S.wk||(S.wk={t:0,rest:0,imp:0,scr:0,leaf:0,prop:/^Prop/.test(S.crashed)?1:0,L:0,R:0,T:0,done:false,out:0,inv:0,left:12,hdg:S.tel.hdg});if(k.done)return;
 if(S.crashed==='Gear collapsed'&&!k.t)for(const G of GEAR)if(G.N>9000&&!G.tail)k[G.id]=1;
 // the pilot still has the controls: whatever is still attached still works, and the engine runs until the prop hits something or it has been upside down a while
 k.t+=dt;at=null;const up=new V3(0,1,0).applyQuaternion(S.q).y,hub=AC.propPos.clone().applyQuaternion(S.q).add(S.pos),ax=new V3(0,0,1).applyQuaternion(S.q),dn=new V3(0,-1,0).addScaledVector(ax,ax.y);
 if(dn.lengthSq()>1e-4){hub.addScaledVector(dn.normalize(),AC.E.D/2-0.03);if(hub.y<relief(hub.x,hub.z)+hill(hub.x,hub.z))k.prop=1;}
 k.inv=up<0?k.inv+dt:0;if(k.inv>1.5)S.engineOut=true;if(k.prop){S.engineOut=true;S.rpm*=Math.max(0,1-dt*30);}
 if(k.prop||S.dmg.wing||up<0.6)k.out=1; // past driving it: watch from outside
 if(S.flip){if(up<-0.8||k.t>2.5)S.flip=0;else{S.w.x=Math.min(S.w.x,-2.7);S.w.y*=1-dt*5;S.w.z*=1-dt*5;k.left=Math.max(k.left,3);}}
 core(dt,k);
 const pow=!S.engineOut&&S.thrEff>0.25;k.left=k.t<110&&(pow||!S.onGround&&S.tel.agl>1.5)?12:k.left-dt;
 if(k.t<30&&S.vel.length()>1.5)k.left=Math.max(k.left,3);
 k.up=!k.out&&!k.L&&!k.R&&!k.T&&!S.onGround&&S.tel.agl>3?(k.up||0)+dt:0;if(k.up>1.5){S.dmg.ev.push(['saved',0]);S.saved=1;S.crashed=null;S.wk=null;return;} // flew away from it in one piece
 k.rest=!pow&&S.vel.length()<0.35&&S.w.length()<0.25?k.rest+dt:0;if(k.t>1&&k.rest>0.6||k.left<=0)k.done=true;
}
// Marker boards and sheep behave like a chock bolted to the ground. A wheel that meets one stops dead while the rest of the aircraft keeps going,
// so at speed it goes over on its nose. At a walk it just stops you.
function block(dt,wk){
  const fwd=new V3(0,0,-1).applyQuaternion(S.q).dot(S.vel);let trip=0; // speed over the nose before the hit
 if(S.pos.y-relief(S.pos.x,S.pos.z)>7)return;let P=null,W,qi;
 for(const [bx,bz,ax,az,H,a,what] of ENV.blocks){
  if(Math.hypot(S.pos.x-bx,S.pos.z-bz)>8)continue;
  if(!P){W=S.w.clone().applyQuaternion(S.q);qi=S.q.clone().invert();P=[];for(const G of GEAR)if(!(wk&&wk[G.id]))P.push([G.r,G.tail?0.1:AC.plane.tyre.d*0.5,0]);HARD.forEach(([b,w])=>{const p=w==='Prop strike';if(!(p&&wk&&wk.prop))P.push([b,0,p]);});if(wk)for(const b of BODY)if(!(S.dmg.wing&&Math.sign(b.x)===S.dmg.wing&&Math.abs(b.x)>1.3))P.push([b,0,0]);}
  const inv=v=>{const b=v.clone().applyQuaternion(qi);b.x/=AC.I.x;b.y/=AC.I.y;b.z/=AC.I.z;return b.applyQuaternion(S.q);},im=1/AC.mass,c=Math.cos(a),sn=Math.sin(a),base=relief(bx,bz);
  for(const [b,rad,prop] of P){
   const r=b.clone().applyQuaternion(S.q),px=S.pos.x+r.x-bx,pz=S.pos.z+r.z-bz,y=S.pos.y+r.y-base,A=ax+rad*0.85,Z=az+rad*0.85,u=px*c-pz*sn,w=px*sn+pz*c;
   if(Math.abs(u)>=A||Math.abs(w)>=Z||y>=H||y<-0.8)continue;
   if(rad)r.y+=Math.min(rad,H*0.9); // a tyre meets it at hub height or the top edge, whichever is lower
   const v=new V3().crossVectors(W,r).add(S.vel),vu=v.x*c-v.z*sn,vw=v.x*sn+v.z*c,hu=Math.abs(u-vu*dt*1.5)>=A,hw=Math.abs(w-vw*dt*1.5)>=Z;
   let n,pen;const eu=A-Math.abs(u),ew=Z-Math.abs(w),up=H-y;
   if(!hu&&!hw&&up<Math.min(eu,ew)){n=new V3(0,1,0);pen=up;}else{const U=hu===hw?eu<ew:hu,k=Math.sign(U?u:w);n=U?new V3(k*c,0,-k*sn):new V3(k*sn,0,k*c);pen=U?eu:ew;}
   const vn=v.dot(n);
   if(prop){if(S.rpm>150){if(!wk)S.crashed=S.crashed||'Prop hit a '+what;else wk.prop=1;}continue;} // blades break, they don't stop the aircraft
   if(vn<0){if(rad>.15&&vn<-2.5)trip=1;const push=(d,J)=>{S.vel.addScaledVector(d,J*im);W.add(inv(new V3().crossVectors(r,d.clone().multiplyScalar(J))));},mEff=d=>1/(im+d.dot(new V3().crossVectors(inv(new V3().crossVectors(r,d)),r)));
    const J=-vn*mEff(n);push(n,J);const t=new V3().crossVectors(W,r).add(S.vel);t.addScaledVector(n,-t.dot(n));if(n.y)t.y=0;const vt=t.length();if(vt>.01){t.multiplyScalar(-1/vt);push(t,Math.min(mEff(t)*vt,0.5*J));}
    if(vn<-2.5&&!wk&&!S.crashed&&!n.y)S.crashed='Hit a '+what;}
   const k=Math.min(pen,0.06);S.pos.addScaledVector(n,n.y?Math.min(k,.02):k);
  }
 }
 if(W)S.w.copy(W.applyQuaternion(qi));
 if(trip&&fwd>7&&S.vel.y<4)S.flip=1; // fast enough, and it goes right over rather than slewing round the caught wheel
}
// Wire fences. Any part of the aircraft crossing the line below the top wire hits it: at a walk it stops you, any faster and the span
// comes down, but not before it has pulled hard on whatever caught it. S.fb lists the broken spans.
function fence(dt,wk){
 if(S.pos.y-relief(S.pos.x,S.pos.z)>8)return;let P=null,W,qi;
 for(const [x0,z0,x1,z1,H] of FLD.fences){
  const L=Math.hypot(x1-x0,z1-z0),ex=(x1-x0)/L,ez=(z1-z0)/L,nx=-ez,nz=ex,X=S.pos.x-x0,Z=S.pos.z-z0,al0=X*ex+Z*ez;
  if(Math.abs(X*nx+Z*nz)>9||al0<-9||al0>L+9)continue;
  if(!P){W=S.w.clone().applyQuaternion(S.q);qi=S.q.clone().invert();P=[];for(const G of GEAR)if(!(wk&&wk[G.id]))P.push([G.r,0]);HARD.forEach(([b,w])=>{const p=w==='Prop strike';if(!(p&&wk&&wk.prop))P.push([b,p]);});for(const b of BODY)if(!(S.dmg.wing&&Math.sign(b.x)===S.dmg.wing&&Math.abs(b.x)>1.3))P.push([b,0]);}
  const inv=v=>{const b=v.clone().applyQuaternion(qi);b.x/=AC.I.x;b.y/=AC.I.y;b.z/=AC.I.z;return b.applyQuaternion(S.q);},im=1/AC.mass;
  for(const [b,prop] of P){
   const r=b.clone().applyQuaternion(S.q),x=S.pos.x+r.x,z=S.pos.z+r.z,v=new V3().crossVectors(W,r).add(S.vel),vn=v.x*nx+v.z*nz,s=(x-x0)*nx+(z-z0)*nz,s0=s-vn*dt;
   if(s0*s>0||!vn)continue;const al=(x-x0)*ex+(z-z0)*ez,y=S.pos.y+r.y-relief(x,z);if(al<0||al>L||y>H||y<-0.5)continue;
   if(S.fb.some(f=>Math.hypot(f[0]-x,f[1]-z)<2.3))continue;
   const hit=(n,J)=>{S.vel.addScaledVector(n,J*im);W.add(inv(new V3().crossVectors(r,n.clone().multiplyScalar(J))));},mEff=n=>1/(im+n.dot(new V3().crossVectors(inv(new V3().crossVectors(r,n)),r)));
   if(prop&&S.rpm>150){if(!wk)S.crashed='Prop hit the fence';else wk.prop=1;}
   if(Math.abs(vn)<3.5){const n=new V3(nx,0,nz).multiplyScalar(-Math.sign(vn));hit(n,mEff(n)*Math.abs(vn)*1.05);S.pos.x-=nx*(s+Math.sign(vn)*0.01);S.pos.z-=nz*(s+Math.sign(vn)*0.01);break;}
   const n=new V3(-v.x,0,-v.z),vh=n.length();n.multiplyScalar(1/vh);hit(n,Math.min(mEff(n)*vh*0.7,1900));S.fb.push([x,z,S.t]);if(!wk&&!S.crashed)S.crashed='Hit the fence';
  }
 }
 if(W)S.w.copy(W.applyQuaternion(qi));
}
// Turboprop with a constant-speed propeller. The power lever sets shaft power, the governor holds the top rpm by changing blade angle, and thrust comes from
// momentum theory with an allowance for blade losses. With too little power to hold the rpm the blades sit on their fine stop, and if the
// aircraft is going fast enough the air drives the prop and it becomes a brake. Reverse only works on the ground. Idle power, blade losses, the fine-pitch curve and reverse thrust are estimates.
function momT(P0,V){if(P0<=0)return 0;const A=Math.PI*AC.propR**2,k=2*rho*A;let T=Math.cbrt(k)*Math.pow(P0,2/3)*.7;for(let i=0;i<14;i++){const vi=V/2+Math.sqrt(V*V/4+T/k),f=T*vi-P0,d=vi+T/(2*k*Math.sqrt(V*V/4+T/k));T=Math.max(1,T-f/d);}return T;}
function turbine(dt,E,V,sig,c){
 const pmax=E.hp*745.7,top=E.rpm,A=Math.PI*AC.propR**2;S.revEff=(S.revEff||0)+((S.onGround&&S.thr<.02?cl(c.rev||0,0,1):0)-(S.revEff||0))*Math.min(1,dt/.7);
 const run=!S.engineOut,out=run?pmax*(.05+.95*S.thrEff)*Math.min(1,1.25*sig):0; // flat rated: full power until the air is about a fifth thinner
 S.fth=run?0:Math.min(1,(S.fth||0)+dt/4); // engine out: the prop is feathered over four seconds
 const w=Math.max(20,S.rpm*2*Math.PI/60),n=w/(2*Math.PI),Jf=V/(n*E.D),q3=rho*n**3*E.D**5;
 const RV=E.rv||[900,1650,9000,90],fine=q3*(E.cpf||.052)*(1-(Jf/.72)**2)*(1-S.fth),big=E.rpm*2*Math.PI/60;
 let used=out;if(out>fine&&w>=big*.999){S.rpm=top;}else{used=S.revEff>.05&&S.onGround?out:fine;const tgt=out-fine;S.rpm=cl(S.rpm+tgt/w/AC.Ie*dt*60/(2*Math.PI),run?300:0,top);if(S.fth>0)S.rpm=Math.max(0,S.rpm-S.rpm*S.fth*dt*.9);if(S.revEff>.05)S.rpm+=(RV[1]*S.revEff-S.rpm)*(S.revEff>.4?dt*1.2:0);}
 const eff=E.e0?E.e0+(.845-E.e0)*cl(V/42,0,1):.80+.07*cl(V/75,0,1);let T=used>0?momT(eff*used,V):used/Math.max(25,V)*1.1;T-=.5*rho*V*V*A*(.035*(1-S.thrEff)*(1-S.fth)+.006);
 if(S.revEff>.01)T=T*(1-S.revEff)-S.revEff*(RV[2]+RV[3]*V);
 S.tq=S.revEff>.3?RV[0]*745.7*S.revEff/w/1.3558:Math.max(0,out)/w/1.3558;return[T,Math.max(0,S.revEff>.3?out:used)];}
function core(dt,wk){
 const dm=S.dmg;
 S.t+=dt;
 for(const k in S.ctl)if(!Number.isFinite(S.ctl[k]))S.ctl[k]=0;
 const q=S.q,qi=q.clone().invert(),m=AC.mass,E=AC.E,tu=TUNE,c=S.ctl;
 const sig=airSig(S.pos.y),rho=RHO0*sig,rs=Math.sqrt(sig),pwr=1.132*sig-0.132; // thin air: less lift, less thrust, less power
 const Fw=new V3(0,-m*g,0),Fb=new V3(),Mb=new V3(),Fsp=new V3();
 const vbi=S.vel.clone().applyQuaternion(qi);
 const vb=S.vel.clone().sub(windAt(S.pos,S.t)).applyQuaternion(qi);
 // engine + fixed-pitch prop
 S.thrEff+=(cl(S.thr,0,1)-S.thrEff)*Math.min(1,dt/E.lag);
 const we=Math.max(1,S.rpm*2*Math.PI/60),wp=we/E.ratio,n=wp/(2*Math.PI),Vax=Math.max(0,-vb.z);
 const J=Vax/Math.max(n*E.D,1),Dn=E.D;let T,Pp;const Ft=new V3();
 if(E.turb){[T,Pp]=turbine(dt,E,Vax,sig,c);const a=(P.tilt||0)*D;Ft.set(0,T*Math.sin(a),-T*Math.cos(a));}else{
 const x=J/E.J0,CT=AC.CT0*(x<1?1-x**1.5:1-x),CP=AC.CP0*(1+0.3*x-1.1*x*x*x);
 T=CT*rho*n*n*Dn**4;Pp=CP*rho*n**3*Dn**5;
 let Qe=0;
 if(!S.engineOut&&S.rpm>300){const th=AC.thrIdle+(1-AC.thrIdle)*S.thrEff;Qe=Math.min(AC.Pav(we)/we,th*AC.Qpk)*pwr;if(S.rpm>E.rpm*1.07)Qe*=0.2;}
 Qe-=AC.fric(we)*(S.rpm>30?1:0);
 S.rpm=Math.max(0,S.rpm+(Qe-Pp/we)/AC.Ie*dt*60/(2*Math.PI));Ft.set(0,0,-T);}
 const Tp=Math.max(T,0),Vs=Math.sqrt(Vax*Vax+2*Tp/(rho*Math.PI*AC.propR**2)),dv=(Vs-Vax);
 Fb.add(Ft);Mb.add(new V3().crossVectors(AC.propPos,Ft));
 const pf=tu.prop*tu.rot;
 Mb.z+=pf*Math.max(0,Pp)/Math.max(wp,40); // torque reaction
 const ab=Math.atan2(-vb.y,Math.max(1,-vb.z));
 Mb.y+=pf*Tp*0.5*cl(ab,-0.5,0.5); // P-factor
 // aero
 {const fr=(P.fr||10)*D*dt;S.flapPos+=cl(FLAPS[S.flap]*D-S.flapPos,-fr,fr);}
 const gh=relief(S.pos.x,S.pos.z)+hill(S.pos.x,S.pos.z);
 // Ground effect. gef: how much of the induced angle and drag is left, from wing height in spans (Prandtl/Wieselsberger, 48% off at a tenth of a span, 23% at a quarter, 1% at one span)
 const gef=h=>{h=Math.max(.033,h/AC.span);return 1-(h<.25?(1-1.32*h)/(1.05+7.4*h):.231*Math.exp(-(h-.25)*3.75));};let sepW=0,nW=0,wY=0,wZ=0,tbl=0;
 let aw=0,nw=0;const stall=[];
 const ctlv={p:cl((P.stab?c.p:c.p+c.trim)+(at&&CFG.atrim?at.nudge:0),-1,1),r:c.r,y:c.y};
 const df=(P.fk||1)*(0.5*Math.min(S.flapPos,30*D)+0.25*Math.max(0,S.flapPos-30*D)),fdrag=(P.fd||0.13)*Math.sin(S.flapPos)**2;let buf=0;
 for(const s of SURF){
  const pw=s.r.clone().applyQuaternion(q).add(S.pos);
  const vp=new V3().crossVectors(S.w,s.r).add(vbi).sub(windAt(pw,S.t).applyQuaternion(qi));
  if(s.wash){vp.z-=dv*s.wash;vp.x-=s.swirl*pf*dv;}
  const u=-vp.z,wn=vp.dot(s.n),V2=u*u+wn*wn;
  if(V2<0.04){s.a=0;s.d=0;continue;}
  let a=Math.atan2(-wn,u)+s.inc,as=s.as,cd0=s.cd0;
  if(s.wing){const sb=-s.side*Math.atan2(vp.x,Math.max(u,4));as-=cl(sb*PS.sl,0,PS.sc*D);} // downwind wing stalls earlier in a sideslip
  if(s.wing&&dm.wing===s.side){s.a=0;s.d=0;s.stall=false;continue;} // folded wing carries nothing
  const dfs=dm.flap===s.side?0:df;
  if(s.wing&&dm.bent){a+=s.side*dm.bent*0.022;cd0+=Math.abs(dm.bent)*0.012;}
  if(s.flap){a+=dfs;as+=(P.fa||0.64)*dfs;cd0+=dfs?fdrag:0;}
  if(s.wing&&s.flap){aw+=a;nw++;}
  let tq=1;
  if(s.dw&&nw){const eps=s.dw*(aw/nw),al=Math.atan2(-vb.y,Math.max(1,-vb.z)),hW=S.pos.y+wY/nW-gh,hT=Math.max(0,pw.y-gh),b2=(0.78*AC.span)**2,dz=s.r.z-(wZ/nW+0.7*s.c*1.6);
   const gtr=(P.gt||PS.gt)*D,cut=0.75*eps*(b2+4*(hT-hW)**2)/(b2+4*(hT+hW)**2);
   a-=eps-gtr*Math.tanh(cut/(gtr)); // the ground holds the downwash up, so the tail lifts more and the nose wants to drop. Levels off at gt degrees, which leaves enough elevator for a three-pointer
   // a stalled wing's wake: how close the tail is to the middle of it depends on wing and tail height and on how nose-high it is
   const dd=(s.r.y-wY/nW)*Math.cos(al)-dz*Math.sin(al)+eps*dz;tbl=Math.exp(-((dd/0.9)**2))*Math.min(1,1.4*sepW/nW+0.25*buf);
   tq=1-PS.tb*tbl/(1+2*dv*s.wash/Math.max(5,Vax));a+=tbl*2.2*D*0.5*(Math.sin(S.t*67)+Math.sin(S.t*97+1.3));}
  if(P.stab&&s.ctrl==='p')a-=c.trim*(c.trim>0?P.stab[1]:P.stab[0])*D; // the Cub trims by winding the whole tailplane
  s.d=s.ctrl?ctlv[s.ctrl]*s.sign:0;s.d*=s.d<0&&s.maxN?s.maxN:s.max;
  const dl=(s.d<0&&s.tauN?s.tauN:s.tau)*s.d*(s.ctrl==='y'?tu.rudder:1);a+=dl;s.a=a;if(!s.wing&&a*dl>0)as+=0.7*Math.abs(dl); // a deflected tail surface stalls later
  if(s.wing&&a<0)as=Math.min(as,10*D); // a cambered wing gives up early when pushed to negative lift
  const [C,Cd,st,sep]=coef(a,as,s.AR,cd0,s.e,s.wing?gef(pw.y-gh):s.ctrl==='p'?gef(Math.max(.2,pw.y-gh)*AC.span/Math.sqrt(s.S*s.AR)):1,s.wing&&P.dec||undefined);if(s.wing){wY+=s.r.y;wZ+=s.r.z;nW++;sepW+=s.flap?sep*2:0;}s.stall=st;if(s.flap&&a>as-2.5*D)buf=Math.max(buf,Math.min(1,(a-as+2.5*D)/(4*D)));if(st&&s.wing)stall.push(s.id);
  const Vm=Math.sqrt(V2),qS=0.5*rho*V2*s.S*tq;
  const F=new V3(0,0,u).addScaledVector(s.n,-wn).multiplyScalar(Cd/Vm);
  F.add(new V3(0,0,wn).addScaledVector(s.n,u).multiplyScalar(C/Vm)).multiplyScalar(qS);
  Fb.add(F);Mb.add(new V3().crossVectors(s.r,F));
  if(s.wing&&sep)Mb.x-=F.y*s.c*PS.cp*sep; // centre of pressure moves aft once stalled
  if(s.flap)Mb.x+=qS*s.c*(-1.3*dfs);
 }
 const Vb=vb.length();Fb.addScaledVector(vb,-0.5*rho*Vb*AC.CdA);
 // flat-sided fuselage in strips: [z, y, side area, plan area]. Resists sideslip, and damps yaw and pitch rotation in a spin
 for(const [z,y,As,Ap] of P.fus){const r=new V3(0,y,z).sub(AC.cg),vl=new V3().crossVectors(S.w,r).add(vb),q=-0.5*rho*1.15*PS.fus*Math.hypot(vl.x,vl.y);
  const F=new V3(q*vl.x*As,q*vl.y*Ap*0.6,0);Fb.add(F);Mb.add(new V3().crossVectors(r,F));}
 // the fuselage as a slab at an angle to the flow: side force in proportion to slip, and separated flow down the lee side. Fades out as the flow goes broadside
 {const u=Math.max(0,-vb.z),A=AC.sideA*0.5*rho;Fb.x-=PS.bl*A*u*vb.x;if(u>1)Fb.z+=PS.bd*A*vb.x*vb.x*Math.min(1,u/Math.max(1,Math.abs(vb.x))/1.7);Mb.z+=PS.bl*A*u*vb.x*AC.sideY;}
 Fsp.copy(Fb);
 // structure: +4/-2 g limit, 1.5 times that is the breaking point. The wing cares about total lift, so it is scaled by weight.
 {const na=Fb.y/(m*g),nw=na*m/AC.gross;dm.nf+=(na-dm.nf)*Math.min(1,dt/0.06);const nW=dm.nf*m/AC.gross;dm.peak=Math.max(dm.peak,dm.nf);dm.min=Math.min(dm.min,dm.nf);
  if(EN()&&!wk){
   if(!dm.wing){
    if(nW>P.lim.gu||nW<P.lim.gun){dm.wing=S.w.z>0?-1:1;dm.ev.push(['wing',dm.nf]);}
    else if(nW>P.lim.gb||nW<P.lim.gbn){const b=nW>0?(nW-P.lim.gb)/(P.lim.gu-P.lim.gb):(nW-P.lim.gbn)/(P.lim.gun-P.lim.gbn);if(b>Math.abs(dm.bent)+0.02){if(!dm.bent)dm.ev.push(['bent',dm.nf]);dm.bent=(dm.bent<0||(!dm.bent&&S.w.z>0)?-1:1)*b;}}
    const mph=vb.length()*rs*2.237;if(mph>P.lim.fl)dm.vne+=dt*0.5*((mph-P.lim.fl)/10)**2;if(dm.vne>1){dm.wing=S.w.z>0?-1:1;dm.ev.push(['flutter',mph]);dm.vne=0;}
    if(S.flapPos>0.05&&!dm.flap&&mph>P.lim.vfe+8){dm.fl+=dt*0.5*((mph-P.lim.vfe-8)/10)**2*(0.4+S.flapPos/(43*D));if(dm.fl>1){dm.flap=S.w.z>0?-1:1;dm.ev.push(['flap',mph]);}}
   }}}
 // gear. Mains: tyre and leg are two springs in series; the leg spreads outwards as it takes load, so the tyre scrubs sideways.
 const wW=S.w.clone().applyQuaternion(q),Y=new V3(0,1,0);
 let anyC=false;
 for(const G of GEAR){
  const rW=G.r.clone().applyQuaternion(q),p=S.pos.clone().add(rW),tf=G.tail?P.twf||1:P.tf||1,gr=ground(p.x,p.z,tf*Math.sqrt(tf)),pen=gr.h-p.y;
  G.N=0;G.slip=0;const lg=G.tail?null:P.leg;
  if(G.d===undefined){G.d=0;G.vw=0;}
  if(lg&&!wk){const free=Math.max(0,G.d-3.5*dt);if(pen<=free){G.d=free;G.tv=-1;G.vw*=1-0.3*dt;continue;}} // airborne: the leg springs back down
  if(pen<=0){G.tv=-1;continue;}anyC=true;
  const vP=S.vel.clone().add(new V3().crossVectors(wW,rW));
  const bentG=G.id==='L'?dm.gL:G.id==='R'?dm.gR:0,gx=tilted()?relief(p.x+1,p.z)-relief(p.x-1,p.z):0,gz=tilted()?relief(p.x,p.z+1)-relief(p.x,p.z-1):0,vn=vP.y-0.5*(gx*vP.x+gz*vP.z);
  if(wk&&(wk[G.id]||pen>(lg?Math.max(0.3,lg.max+0.13):0.3))){wk[G.id]=1;continue;}
  let N=lg?0:Math.max(0,G.k*pen-G.c*vn);G.N=N;G.gr=gr;G.vL=0;
  if(G.tv<0)G.tv=Math.max(0,-vn);
  const psi=G.tail&&!G.skid?S.tw.psi:0;
  const hd=new V3(0,0,-1).applyAxisAngle(Y,psi).applyQuaternion(q);hd.y=0;
  if(hd.lengthSq()<1e-6)continue;hd.normalize();
  const lat=new V3(-hd.z,0,hd.x),vL=vP.dot(hd),mu=G.mu*gr.mu/0.8,out=G.id==='L'?-1:1;let vS=vP.dot(lat);
  if(lg){const ty=P.tyre,ps=(ty.p*CFG.psi/100+0.08*ty.pr)*6895,kt=2.4*ps*Math.sqrt(ty.w*ty.d),kl=lg.k*(1-0.55*bentG),old=G.d,pd=-vn;
   const tyre=(x,xd)=>{const t=pen-x;return t<=0?0:Math.max(0,kt*t*(1+0.6*(t/ty.sec)**2)+5e5*Math.max(0,t-ty.sec*0.85)+0.05*Math.sqrt(kt*m)*(pd-xd));};
   const scrub=xd=>mu*Math.tanh(6*(out*vS+lg.rat*xd)/(Math.abs(vL)+1.5));
   const leg=(x,xd)=>(lg.F0+kl*x+4e5*Math.max(0,x-lg.max))*(1+lg.h*Math.tanh(xd/0.04))+lg.c*xd;
   let lo=0,hi=pen;const f=x=>{const xd=(x-old)/dt;return tyre(x,xd)*(1-lg.rat*scrub(xd))-leg(x,xd);};
   if(f(0)<=0)hi=0;else for(let i=0;i<16;i++){const md=(lo+hi)/2;if(f(md)>0)lo=md;else hi=md;}
   const x=(lo+hi)/2,xd=(x-old)/dt;N=tyre(x,xd);G.N=N;G.d=x;G.sq=pen-x;vS+=out*lg.rat*xd;}
  let Fs=-N*mu*Math.tanh(6*vS/(Math.abs(vL)+1.5));
  if(P.nw&&G.tail){if(!G.skid){S.tw.locked=true;S.tw.psi+=cl(-slack(c.y)*20*D-S.tw.psi,-2*dt,2*dt);}} // nosewheel: linked to the pedals while it carries weight, 20 degrees each way
  else if(G.tail){
   const tw=S.tw,tgt=slack(c.y)*tu.steer*D,vPb=vP.clone().applyQuaternion(qi),sp=Math.hypot(vPb.x,vPb.z),pv=Math.atan2(-vPb.x,-vPb.z);
   const md=CFG.tws;
   if(md==='free')tw.locked=false; // full swivel: no springs, it just trails
   else if(md==='lock'){if(tw.pin){if(c.p<-0.4&&sp<6)tw.pin=false;}else if(c.p>0.45&&Math.abs(wrap(tw.psi))<4*D)tw.pin=true;tw.locked=tw.pin;} // pin drops in when it is straight and the stick is back
   if(tw.pin&&md==='lock')tw.psi+=cl(-tw.psi,-4*dt,4*dt);
   else if(tw.locked){
    if(Math.abs(Fs)>tu.twBreak*N&&N>150)tw.locked=false;
    else{const cmd=tgt+(sp>1?0.12*cl(wrap(pv-tgt),-0.4,0.4):0);tw.psi+=cl(cmd-tw.psi,-4*dt,4*dt);}
   }
   if(!tw.locked){
    if(sp>0.3)tw.psi+=wrap(pv-tw.psi)*Math.min(1,dt*12);
    Fs=-N*0.05*Math.tanh(vS/0.5);
    if(md!=='free'&&md!=='lock'&&Math.abs(wrap(tgt-tw.psi))<3*D)tw.locked=true;
   }
  }
  const br=G.br?(wk?Math.max(0.08,c[G.br]):c[G.br]):0;
  const Fl=-N*(gr.rr*(lg?Math.pow(100/CFG.psi,gr.sealed?0.35:gr.soft?-0.5:-0.2):1)*(gr.long&&!gr.sealed?1+0.018*Math.abs(vL):1)*(tf===1?1:gr.sealed?1+1.2*(1-tf):Math.pow(tf,gr.soft?1.8:1.3))+0.05*bentG+br*gr.brk*Math.sqrt(tf))*Math.tanh(vL/0.25);G.vL=vL;
  G.slip=vS;let Fu=0;
  if(lg&&!wk){const sl=vL-G.vw,me=P.tyre.m*0.75,fm=mu*N*Math.tanh(sl/(0.08*Math.abs(vL)+0.4));Fu=-Math.sign(sl)*Math.min(Math.abs(fm),Math.abs(sl)*me/dt);G.vw-=Fu/me*dt;} // the stationary wheel has to be dragged up to speed
  const F=hd.clone().multiplyScalar(Fl+Fu).addScaledVector(lat,Fs);F.y=N;F.x-=N*0.5*gx;F.z-=N*0.5*gz;
  Fw.add(F);Mb.add(new V3().crossVectors(rW,F).applyQuaternion(qi));
  Fsp.add(F.clone().applyQuaternion(qi));
  if(!wk&&!G.tail&&EN()&&G.d>lg.bend&&!(G.id==='L'?dm.gL:dm.gR)){dm[G.id==='L'?'gL':'gR']=1;dm.ev.push(['gear',G.tv*196.85]);}
  if(lg&&!wk?G.d>lg.fail:pen>0.33)S.crashed=G.skid?'Tail strike':P.nw&&G.tail?'Nosewheel collapsed':'Gear collapsed';
 }
 if(!anyC){const md=CFG.tws,tgt=P.nw||md==='lock'||md==='free'?0:slack(c.y)*tu.steer*D;S.tw.psi+=cl(tgt-S.tw.psi,-3*dt,3*dt);if(md==='lock')S.tw.locked=S.tw.pin=true;else S.tw.locked=!!P.nw||md!=='free';}
 S.sink=-S.vel.y+(tilted()?0.5*(S.vel.x*(relief(S.pos.x+1,S.pos.z)-relief(S.pos.x-1,S.pos.z))+S.vel.z*(relief(S.pos.x,S.pos.z+1)-relief(S.pos.x,S.pos.z-1))):0); // closing speed with the ground, which matters on a slope
 if(anyC&&!S.onGround)S.touchV=Math.max(0,S.sink);S.onGround=anyC;
 // rotational dynamics incl. prop gyroscopics
 const I=AC.I,Hp=new V3(0,0,-pf*AC.Ip*wp);
 const L=new V3(I.x*S.w.x,I.y*S.w.y,I.z*S.w.z).add(Hp);
 const wd=Mb.clone().sub(new V3().crossVectors(S.w,L));wd.x/=I.x;wd.y/=I.y;wd.z/=I.z;
 S.w.addScaledVector(wd,dt);
 Fw.add(Fb.applyQuaternion(q));
 S.vel.addScaledVector(Fw,dt/m);if(wk)hits(dt,wk);S.pos.addScaledVector(S.vel,dt);
 const dq=q.clone().multiply(new Q(S.w.x,S.w.y,S.w.z,0));
 q.x+=0.5*dt*dq.x;q.y+=0.5*dt*dq.y;q.z+=0.5*dt*dq.z;q.w+=0.5*dt*dq.w;q.normalize();
 if(!wk)for(const [r,why] of HARD){const p=r.clone().applyQuaternion(q).add(S.pos);const hl=hill(p.x,p.z);if(p.y<relief(p.x,p.z)+hl){S.crashed=dm.wing?'Wing failed in flight':FAR&&relief(p.x,p.z)<FAR.lk?'Ditched in the lake':hl>2||(GRID||FAR&&Math.hypot(relief(p.x+8,p.z)-relief(p.x-8,p.z),relief(p.x,p.z+8)-relief(p.x,p.z-8))>2.4)&&!anyC&&!onRW(p.x,p.z)&&S.vel.length()>16?'Flew into the hillside':why;break;}
  if(p.y<(FAR?60:22)){const T0=ENV.trees.get(Math.floor(p.x/20)+','+Math.floor(p.z/20));if(T0)for(const [tx,tz,th,tr,tb] of T0){const h=p.y-tb;if(h<th&&Math.hypot(p.x-tx,p.z-tz)<tr*Math.max(0.12,1-Math.max(0,h-th*0.2)/(th*0.8)))S.crashed='Hit the trees';}
   for(const [hx,hz,ax,az,H] of ENV.sheds)if(Math.abs(p.x-hx)<ax&&Math.abs(p.z-hz)<az&&p.y-relief(hx,hz)<H*0.85)S.crashed='Hit the hangar';if(S.crashed)break;}}
 if(FAR&&!wk&&relief(S.pos.x,S.pos.z)<FAR.lk&&S.pos.y<relief(S.pos.x,S.pos.z)+AC.h0+0.25)S.crashed='Ditched in the lake';
 if(FLD.fences)fence(dt,wk);if(ENV.blocks.length)block(dt,wk);
 // engine failure after takeoff
 const agl=S.pos.y-gh-AC.h0;
 if(anyC&&Math.hypot(S.vel.x,S.vel.z)>8)S.rolled=true;
 if(!wk&&CFG.fail&&S.rolled&&!S.failed&&!anyC&&agl>S.failAt){S.failed=true;S.engineOut=true;}
 const fw=new V3(0,0,-1).applyQuaternion(q);
 S.sig=sig;S.tel={ias:Math.max(0,-vb.z)*rs,aoa:Math.atan2(-vb.y,Math.max(0.5,-vb.z)),beta:Math.atan2(vb.x,Math.max(0.5,-vb.z)),
  ball:cl(-Fsp.x/(m*g)*4,-1,1),rpm:S.rpm,T,J,hdg:(Math.atan2(fw.x,-fw.z)/D+360)%360,
  n:Fsp.y/(m*g),na:dm.nf,nw:dm.nf*m/AC.gross,vs:S.vel.y,pitch:Math.asin(cl(fw.y,-1,1))/D,tb:anyC?0:tbl,stall,buffet:anyC?0:buf*Math.min(1,vb.length()/14),gs:Math.hypot(S.vel.x,S.vel.z),agl};
 S.ground={L:GEAR[0].N,R:GEAR[1].N,T:GEAR[2].N};
}
const rev=()=>!!(FLD.t20&&CFG.rwy==='20');
function place(scn,opt={}){
 setField();build();
 S.crashed=null;S.wk=null;S.saved=0;S.flip=0;S.fb=[];S.hop=null;hand=0;at=null;S.dmg=newDmg();nearT=-1;S.tel={stall:[]};S.w.set(0,0,0);S.tw={psi:0,locked:CFG.tws!=='free',pin:CFG.tws==='lock'};S.t=0;S.engineOut=false;S.failed=false;S.rolled=false;S.revEff=S.fth=0;S.ctl.rev=0;
 S.failAt=30+Math.random()*90;
 if(opt.trim!==undefined)S.ctl.trim=opt.trim;
 if(scn==='final'&&opt.auto){ // find the elevator trim that holds the approach speed hands-off
  let best=[1e9,0];
  for(let tr=-0.6;tr<=0.81;tr+=0.1){const t=createSim(T);Object.assign(t.CFG,CFG,{fail:0});Object.assign(t.TUNE,TUNE);t.place('final',{trim:tr});
   const v0=t.S.vel.length();for(let i=0;i<240*8;i++)t.step(1/240);const e=Math.abs(t.S.tel.ias-v0)+Math.abs(t.S.w.x)*20+(t.S.crashed?99:0);if(e<best[0])best=[e,tr];}
  S.ctl.trim=best[1];
 }
 if(scn==='final'){
  S.q.setFromAxisAngle(new V3(1,0,0),-3*D);S.flap=1;S.flapPos=FLAPS[1]*D;
  const b=rev()?-1:1,tz=b<0?FLD.t20:0,v=Math.sqrt(AC.mass/430*14.42/AC.W.S/airSig(46))*P.vref;
  S.pos.set(0,46+relief(0,tz-b),tz+820*b);
  {const w=windAt(S.pos,0),cr=Math.asin(cl(-w.x*b/v,-0.6,0.6));S.q.premultiply(new Q().setFromAxisAngle(new V3(0,1,0),(b<0?Math.PI:0)-cr));S.vel.set(0,-1.5,b*(-v*Math.cos(cr))+w.z);} // crabbed to track the centreline
S.thr=S.thrEff=cl(0.3*64/AC.E.hp*(P.eng?AC.mass/450:1),0.15,0.4);S.rpm=AC.E.rpm*0.62;
 }else if(scn==='spin'){
  S.q.setFromAxisAngle(new V3(1,0,0),-1*D);S.flap=0;S.flapPos=0;
  S.pos.set(0,1220,300);S.vel.set(0,0,-P.spinV*Math.sqrt(AC.mass/430*14.42/AC.W.S));S.thr=S.thrEff=cl(0.45*64/AC.E.hp,0.3,0.6);S.rpm=AC.E.rpm*0.75;
 }else{
  S.flap=opt.flap??0;S.flapPos=FLAPS[S.flap]*D;
  // hill strips: start at the top, pointing down
  const z0=FLD.hill?-FLD.L+14:rev()?FLD.s20:FLD.s02||-15,f=FLD.hill||rev()?1:-1,gr=(relief(0,z0+2.5*f)-relief(0,z0-2.5*f))/5;
  S.q.setFromAxisAngle(new V3(1,0,0),AC.pitch3+Math.atan(gr));if(f>0)S.q.premultiply(new Q().setFromAxisAngle(new V3(0,1,0),Math.PI));
  S.pos.set(0,0,z0);S.vel.set(0,0,0);S.thr=0;S.thrEff=0;S.rpm=AC.E.idle;
  let mn=1e9;for(const G of GEAR)mn=Math.min(mn,G.r.clone().applyQuaternion(S.q).y);
  S.pos.y=-1e9;for(const G of GEAR){const r=G.r.clone().applyQuaternion(S.q);S.pos.y=Math.max(S.pos.y,relief(r.x,r.z+z0)-r.y-0.04);}
 }
}
build();
return{setLoad,stand,far:()=>FAR,rev,airSig,setField,FIELDS,GRID:{GX,GZ0,GZ1,GS,NX,NZ},fld:()=>FLD,surf,PS,S,step,hopper,feel,autoTrim,trimFor,wreck,place,windAt,ground,relief,hill,ENV,cellsNear,ZI,build,AC,CFG,TUNE};
}
//PHYS-END
if(typeof module!=='undefined'){module.exports=createSim;createSim.std=!!process.env.STD;try{new Function('createSim',require('fs').readFileSync(__dirname+'/nztn_data.js','utf8'))(createSim);}catch(e){}}
