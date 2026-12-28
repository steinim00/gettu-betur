from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import glob,math
F=TTFont([f for f in glob.glob('package/files/*latin-400-normal.woff2') if 'ext' not in f][0]);G=F.getGlyphSet();C=F.getBestCmap();U=F['head'].unitsPerEm
def bogi(t,cx,cy,st,sveigja,bil=2):
    "Orð á boga: hver stafur snúinn. cy er grunnlína í miðju."
    s=st/U;W=[G[C[ord(c)]].width*s+bil for c in t];tot=sum(W);x=-tot/2;ut=''
    for c,w in zip(t,W):
        m=x+w/2;a=m/sveigja if sveigja else 0;px=cx+(sveigja*math.sin(a) if sveigja else m);py=cy+(sveigja*(1-math.cos(a)) if sveigja else 0)
        p=SVGPathPen(G,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'));ca,sa=math.cos(a)*s,math.sin(a)*s;h=G[C[ord(c)]].width/2
        G[C[ord(c)]].draw(TransformPen(p,(ca,sa,sa,-ca,px-h*ca,py-h*sa)));ut+=p.getCommands();x+=w
    return ut
