# The Backcountry map, copied from the owner's S-6 and S-7 sim (Rans-Sim) into the built Taildragger page. The taildragger/ sources are not touched.
# backcountry.patch is pairs of whole lines, old then new. If a source line changes, the count below says which pair to redo.
import os,re
def add(t):
    p=open(os.path.join(os.path.dirname(__file__),'backcountry.patch')).read()
    for o,n in re.findall(r'@@@ old\n(.*?)\n@@@ new\n(.*?)\n(?=@@@ )',p,re.S):
        assert t.count('\n'+o+'\n')==1,(t.count('\n'+o+'\n'),o[:90]);t=t.replace('\n'+o+'\n','\n'+n+'\n')
    o='let bMap=null;\n';assert t.count(o)==1
    return t.replace(o,o+KNEE)
# the headset's kneeboard: the map with you on it, and which way to the next place
KNEE=r"""let kMap=null;
function bushKnee(){if(CFG.field!=='bush'||!bMap||S.onGround)return null;const c=(kMap=kMap||Object.assign(document.createElement('canvas'),{width:464,height:464})).getContext('2d'),F=sim.fld(),HG=sim.GRID,q=464/(MZ[1]-MZ[0]),s=bMap.width/(HG.GX*2),o=232,X=x=>o+x*q,Z=z=>(z-MZ[0])*q;c.clearRect(0,0,464,464);c.drawImage(bMap,0,(MZ[0]-HG.GZ0)*s,bMap.width,(MZ[1]-MZ[0])*s,X(-HG.GX),0,HG.GX*2*q,464);
 c.textAlign='center';c.textBaseline='middle';c.lineCap='round';F.sites.forEach((p,i)=>{const a=F.at(p,0,0),b=F.at(p,0,p.L),m=F.at(p,0,p.L/2),k=p.id==='beach'||p.id==='ridge'?1:-1,on=i===navI;for(const [w,t] of[[7,'#0b1a2b'],[4,on?'#ffd24a':'#fff']]){c.lineWidth=w;c.strokeStyle=t;c.beginPath();c.moveTo(X(a[0]),Z(a[1]));c.lineTo(X(b[0]),Z(b[1]));c.stroke();}
  const x=X(m[0])+k*26*p.c,y=Z(m[1])+k*26*p.s;c.beginPath();c.arc(x,y,15,0,7);c.fillStyle=on?'#ffd24a':W.bush[p.id]?'#7be08a':'#fff';c.fill();c.fillStyle='#0b1a2b';c.font='900 21px Nunito,sans-serif';c.fillText(i+1,x,y+1);});
 c.save();c.translate(clamp(X(S.pos.x),12,452),clamp(Z(S.pos.z),12,452));c.rotate((S.tel.hdg||0)*D);c.beginPath();c.moveTo(0,-17);c.lineTo(11,13);c.lineTo(0,6);c.lineTo(-11,13);c.closePath();c.fillStyle='#ff3d4f';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.restore();return kMap;}
function bushLines(){const F=sim.fld();if(!F.sites)return[];if(navI<0||navI>=F.sites.length)navNext();const p=F.sites[navI],m=F.at(p,0,p.L/2),dx=m[0]-S.pos.x,dz=m[1]-S.pos.z,b=ang180(Math.atan2(dx,-dz)/D-(S.tel.hdg||0)),ck=(Math.round(((b+360)%360)/30)+11)%12+1;return[['Next, '+(navI+1),ck+" o'clock"],['Away',(Math.hypot(dx,dz)/1000).toFixed(1)+' km']];}
"""
