# Teikningin í opnuninni (vefur/ikon/opnun.svg). Keyrt: npm pack @fontsource/lilita-one, afþjappað hér í package/, svo python3 art.py.
# opnun.svg hreyfist, kyrr.svg er fyrir upphafsmyndirnar á iPhone (vefur/ikon/upphaf). Þarf fonttools og brotli.
import math,random,sys
from logo import bogi
random.seed(4)
K='#1a120b'
def P(d,f,s=None,w=0,x=''): return f'<path d="{d}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if s else '')+f' {x}/>'
def L(d,s,w,x=''): return f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def E(x,y,a,b,f,s=None,w=0,e=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}"'+(f' stroke="{s}" stroke-width="{w}"' if s else '')+f' {e}/>'
def g(inn,t='',c=''): return f'<g'+(f' transform="{t}"' if t else '')+(f' class="{c}"' if c else '')+f'>{inn}</g>'
def lg(i,stops,x2=0,y2=1): return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)+'</linearGradient>'
defs=(lg('him',[(0,'#04160f'),(.3,'#07492c'),(.58,'#17994a'),(.78,'#e8c23a')])
 +'<radialGradient id="glo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b8"/><stop offset=".35" stop-color="#ffd43a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb800" stop-opacity="0"/></radialGradient>'
 +lg('gull',[(0,'#fff08a'),(.45,'#ffcb1f'),(1,'#e07c00')])+lg('gulld',[(0,'#ffc21a'),(1,'#b85a00')])+lg('gulls',[(0,'#8a3c00'),(1,'#5a2400')])
 +lg('stal',[(0,'#eef6ff'),(1,'#7f9cc0')])+lg('raud',[(0,'#ff6a4d'),(1,'#a81522')])+lg('bla',[(0,'#6fc6ff'),(1,'#1650b8')])+lg('gra',[(0,'#7ddc5a'),(1,'#1f8a3c')])
 +lg('stein',[(0,'#8d98a5'),(1,'#39414d')])+lg('steinl',[(0,'#d3dce6'),(1,'#8a97a6')])+lg('nedst',[(0,'#04160f',),(1,'#04160f')])
 +'<linearGradient id="skuggi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04130d" stop-opacity="0"/><stop offset=".55" stop-color="#04130d" stop-opacity=".88"/><stop offset="1" stop-color="#04130d"/></linearGradient>'
 +lg('logo',[(0,'#fffbd1'),(.42,'#ffe04a'),(.5,'#ffb400'),(1,'#ff8a00')])+lg('kottur',[(0,'#4a3a78'),(1,'#1c1338')])+lg('blad',[(0,'#fffdf0'),(1,'#e2d3a4')]))
# himinn, geislar, leikvangur
rays=''.join('M250 520L%.0f %.0fL%.0f %.0fZ'%(250+2200*math.cos(math.radians(a)),520+2200*math.sin(math.radians(a)),250+2200*math.cos(math.radians(a+7)),520+2200*math.sin(math.radians(a+7))) for a in range(0,360,15))
bg='<rect x="-1500" y="-320" width="3500" height="330" fill="#04160f"/><rect x="-1500" y="0" width="3500" height="1000" fill="url(#him)"/>'+f'<g class="geisl"><path d="{rays}" fill="#fff" opacity=".1"/></g>'
sk=''
for r,(y,lit,ey) in enumerate([(560,'#0a3a25','#ffd84a'),(596,'#08301f','#9fe88a'),(634,'#062618','#ffd84a')]):
    sk+=P(f'M-100 {y-40}Q250 {y+70} 600 {y-40}V1000H-100Z',lit)
    for i in range(30):
        x=-90+i*23+(r%2)*11; yy=y-40+110*(1-((x-250)/350)**2)*.5
        h=random.choice([0,0,1]); sk+=E(x,yy-6,9,10,lit)+(L(f'M{x-8} {yy}l-5-20M{x+8} {yy}l5-20',lit,5) if h else '')
        if random.random()<.12: sk+=P(f'M{x+12} {yy-22}l16 4-16 6z',ey)
def fani(x,y,l,m): return L(f'M{x} {y}v150',K,9)+L(f'M{x} {y}v150','#c98a2a',4)+P(f'M{x} {y+6}h{46*m}l{-10*m} 26 {10*m} 26h{-46*m}z',l,K,4)+E(x,y-2,7,7,'url(#gull)',K,3)
fa=g(fani(44,392,'url(#raud)',1),'','fani')+g(fani(456,392,'url(#bla)',-1),'','fani')
sk='<g id="mu">'+sk+'</g><use href="#mu" x="-700"/><use href="#mu" x="700"/><rect x="-1500" y="690" width="3500" height="400" fill="#062618"/>'
glow='<circle class="glo" cx="250" cy="500" r="330" fill="url(#glo)"/>'
# bikarinn
def hetja():
    s=''
    # sverð-blýantur í hægri (vinstra megin á mynd)
    bly=g(P('M-15-190h30v170h-30z','url(#gull)',K,6)+P('M-15-190h10v170h-10z','#fff3a0')+P('M-15-190L0-240 15-190Z','#ffe3b8',K,6)+P('M-5-223L0-240 5-223Z',K)+P('M-15-24h30v16h-30z','url(#stal)',K,5)+P('M-30-8h60v16q-30 12-60 0z','url(#gulld)',K,6)+P('M-10 8h20v34h-20z','#7a3b12',K,5)+E(0,46,13,12,'url(#raud)',K,5),'translate(92 390) rotate(-14) scale(.68)')
    # armar
    s+=bly
    s+=L('M150 470Q98 480 96 414',K,40)+L('M150 470Q98 480 96 414','url(#gulld)',27)+L('M146 462Q104 470 102 416','#ffe36a',7)
    s+=E(94,402,27,25,'#fff',K,6)+L('M80 394q12-10 28 0M78 406q14-8 32 0',K,4)
    s+=L('M352 470Q400 490 398 540',K,40)+L('M352 470Q400 490 398 540','url(#gulld)',27)
    # fótur
    s+=P('M216 640h68l10 62h-88z','url(#gulld)',K,8)+P('M168 700h164q14 0 14 14v30H154v-30q0-14 14-14z','url(#gull)',K,8)+P('M168 722h164v14H168z','url(#gulls)')+P('M172 706h150v7H172z','#fff6b0')
    # skál
    s+=P('M136 366H364Q372 520 336 588 304 646 250 648 196 646 164 588 128 520 136 366Z','url(#gull)',K,10)
    s+=P('M330 384h22q4 128-28 190-24 48-62 58 58-60 68-248z','#c96a00','none',0,'opacity=".55"')+P('M152 392h20q2 116 26 172-46-50-46-172z','#fff7b8','none',0,'opacity=".9"')
    s+=E(250,366,120,26,'url(#gull)',K,9)+E(250,366,98,16,'url(#gulls)')+P('M154 372Q250 402 346 372 330 386 250 390 170 386 154 372Z','#fff3a0')
    # andlit
    s+=P('M166 440L238 470 236 492 164 466Z',K)+P('M334 440L262 470 264 492 336 466Z',K)
    s+=P('M176 470Q206 466 234 488 232 520 206 520 178 518 176 470Z','#fff',K,6)+P('M324 470Q294 466 266 488 268 520 294 520 322 518 324 470Z','#fff',K,6)
    s+=E(214,496,11,13,K)+E(286,496,11,13,K)+E(218,491,4,4,'#fff')+E(290,491,4,4,'#fff')
    s+=P('M180 540Q250 556 322 534 318 604 254 608 190 606 180 540Z','#5b0d14',K,8)+P('M188 546Q250 560 314 541L311 560Q250 574 192 563Z','#fff')+P('M206 594Q250 566 296 592 278 606 252 606 224 606 206 594Z','#ff6b5e')
    s+=E(170,530,14,8,'#ff8a3a','none',0,'opacity=".7"')+E(332,528,14,8,'#ff8a3a','none',0,'opacity=".7"')
    # skjöldur með spurningarmerki
    q=g(P('M-52-60Q0-76 52-60 58 26 0 72-58 26-52-60Z','url(#stal)',K,8)+P('M-38-47Q0-58 38-47 42 16 0 52-42 16-38-47Z','url(#raud)',K,4)+L('M-15-22Q-13-38 2-38 18-37 18-23 18-11 2-4V6','#fff',11)+E(2,24,7,7,'#fff'),'translate(404 566) rotate(8) scale(1.06)')
    return s+q+E(362,548,20,20,'#fff',K,6)
def bjalla():
    s=P('M0-104Q50-100 56-30 60 14 78 30H-78Q-60 14-56-30-50-100 0-104Z','url(#stal)',K,8)+P('M26-90Q48-60 48-20 52 14 62 24H34Q42-30 26-90Z','#5d7aa3','none',0,'opacity=".6"')+P('M-44-30Q-40-74-18-88-28-50-28-10Z','#fff')
    s+=P('M-84 26H84q8 0 8 9t-8 9H-84q-8 0-8-9t8-9z','url(#gull)',K,7)+E(0,56,17,14,'url(#gulld)',K,6)
    s+=P('M-54-84Q0-122 54-84L46-62Q0-88-46-62Z','url(#gulld)',K,7)+P('M-52-82Q-96-92-92-140-70-112-40-108Z','url(#blad)',K,6)+P('M52-82Q96-92 92-140 70-112 40-108Z','url(#blad)',K,6)
    s+=L('M-40-44l30 12M40-44l-30 12',K,9)+E(-22,-22,12,13,'#fff',K,5)+E(22,-22,12,13,'#fff',K,5)+E(-18,-20,5,6,K)+E(18,-20,5,6,K)+P('M-26 4Q0-8 26 4 22 20 0 20-22 20-26 4Z','#5b0d14',K,5)+P('M-18 3l6 8 6-10zM18 3l-6 8-6-10z','#fff')
    return s
def hnottur():
    s=E(0,0,72,72,'url(#bla)',K,8)+P('M-50-40Q-20-66 6-50 10-30-10-26-18-6-40-10-60-20-50-40ZM20-30Q50-40 62-18 66 10 44 24 26 20 30 4 12-8 20-30ZM-40 26Q-14 14-4 34-10 56-24 54-40 44-40 26Z','url(#gra)',K,4)
    s+='<path d="M44-52A68 68 0 0 1 20 64 84 84 0 0 0 44-52Z" fill="#0b2f7a" opacity=".5"/>'+L('M-48-34Q-38-50-22-56','#fff',7,'opacity=".8"')
    s+=P('M-46-62L-54-112-24-88 0-122 24-88 54-112 46-62Q0-80-46-62Z','url(#gull)',K,7)+E(0,-86,6,7,'url(#raud)',K,3)+E(-34,-80,5,5,'url(#gra)',K,3)+E(34,-80,5,5,'url(#gra)',K,3)
    s+=L('M-44-16L-12-4M44-16L12-4',K,9)+E(-24,8,13,14,'#fff',K,5)+E(24,8,13,14,'#fff',K,5)+E(-28,10,5,6,K)+E(20,10,5,6,K)+L('M-20 40Q4 30 26 36',K,7)+P('M-2 34l6 11 7-11z','#fff',K,3)
    return s
def kottur():
    s=P('M-60 60Q-78-20-44-40L-56-92-18-60Q0-66 18-60L56-92 44-40Q78-20 60 60Z','url(#kottur)',K,8)+P('M-44-74l-4 26 18-10zM44-74l4 26-18-10z','#ff7ab0')
    s+=P('M-42-18Q-22-30-8-6-26 6-42-18ZM42-18Q22-30 8-6 26 6 42-18Z','#e6ff4a',K,5)+P('M-24-18l4 17M24-18l-4 17','none',K,6)+P('M-7 8H7L0 16Z','#ff7ab0',K,3)+P('M-30 22Q0 34 30 22 22 46 0 46-22 46-30 22Z','#5b0d14',K,5)+P('M-20 25l6 11 7-9zM20 25l-6 11-7-9z','#fff')
    return s
def bok():
    v=lambda m: g(P('M0 0Q50-46 96-30 84-14 92 0 74 4 78 20 58 18 56 32 30 34 0 22Z','url(#blad)',K,6)+L('M20 6Q46-14 72-14M22 18Q40 6 58 8','#b59a5a',4),f'scale({m} 1)')
    return g(v(-1),'translate(-26 0)','vl')+g(v(1),'translate(26 0)','vr')+P('M-38-46h76q8 0 8 8v78q0 8-8 8h-76q-8 0-8-8v-78q0-8 8-8z','url(#raud)',K,7)+P('M-36 36h74v9h-74z','#fff3cf')+P('M-46-38h12v86h-12z','#7a0f1a')+L('M-20-12l16 8M30-12L14-4',K,7)+E(-8,8,8,9,'#fff',K,4)+E(18,8,8,9,'#fff',K,4)+E(-6,9,3,4,K)+E(16,9,3,4,K)+L('M-6 28q10-6 22 0',K,5)
# pallur
pal=P('M-1500 790L-60 760Q250 700 560 760L2000 790V1400H-1500Z','url(#stein)',K,10)+P('M-1500 794L-60 764Q250 704 560 764L2000 794V818L560 788Q250 728-60 788L-1500 818Z','url(#steinl)')+L('M40 772l-22 90M170 748l-10 90M330 748l10 90M460 772l22 90M-1500 880L-60 862Q250 810 560 862L2000 880','#2a313b',7)
eld=''.join(f'<circle class="n{i%5}" cx="{random.randint(10,490)}" cy="{random.randint(380,900)}" r="{random.choice([3,4,5,6])}" fill="{random.choice(["#ffe36a","#ffb020","#fff6c0"])}"/>' for i in range(34))
logod=bogi('GETTU',250,142,104,900,3)+bogi('BETUR',250,240,122,900,3)
lo=g(L(logod,'#04130d',40)+L(logod,'#04130d',34,'transform="translate(0 10)"')+L(logod,'#8a3c00',22,'transform="translate(0 7)"')+L(logod,'#fff',20)+L(logod,'#0c6c33',14)+P(logod,'#b85a00',x='transform="translate(0 5)"')+P(logod,'url(#logo)'),'','lo')
css='''.geisl{transform-origin:250px 520px;animation:sn 60s linear infinite}.glo{transform-origin:250px 500px;animation:gl 1.8s ease-in-out infinite alternate}.he{transform-origin:250px 744px;animation:he 1.1s ease-in-out infinite alternate}.bj{transform-origin:86px 720px;animation:bj .8s ease-in-out infinite alternate}.hn{transform-origin:420px 740px;animation:bj 1s ease-in-out -.4s infinite alternate-reverse}.ko{animation:ko 1.4s ease-in-out infinite alternate}.bo{animation:bo 1.5s ease-in-out infinite alternate}.vl{animation:vl .35s ease-in-out infinite alternate}.vr{animation:vr .35s ease-in-out infinite alternate}.lo{transform-origin:250px 170px;animation:lo .6s cubic-bezier(.2,1.6,.4,1)}[class^=n]{animation:nei 3s linear infinite}.n1{animation-delay:-.6s!important}.n2{animation-delay:-1.3s!important}.n3{animation-delay:-1.9s!important}.n4{animation-delay:-2.5s!important}
@keyframes sn{to{transform:rotate(360deg)}}@keyframes gl{to{transform:scale(1.08);opacity:.8}}@keyframes he{to{transform:scale(1.025,.975)}}@keyframes bj{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}@keyframes ko{to{transform:translateY(-9px)}}@keyframes bo{to{transform:translateY(-16px)}}@keyframes vl{to{transform:translate(-26px,0) rotate(16deg)}}@keyframes vr{to{transform:translate(26px,0) rotate(-16deg)}}@keyframes lo{from{transform:scale(.6);opacity:0}}@keyframes nei{from{transform:translateY(60px);opacity:0}40%{opacity:1}to{transform:translateY(-140px);opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}'''
def saman(kyrr=False):
    c='' if kyrr else f'<style>{css}</style>'
    inn=(bg+glow+sk+fa+g(g(bok(),'translate(404 372) rotate(12) scale(.8)'),'','bo')+g(g(kottur(),'translate(92 566) rotate(-8) scale(.78)'),'','ko')+pal
     +g(hetja(),'','he')+g(g(bjalla(),'translate(98 718) rotate(-8) scale(.92)'),'','bj')+g(g(hnottur(),'translate(412 728) rotate(6) scale(.9)'),'','hn')+eld+'<rect x="-1500" y="760" width="3500" height="240" fill="url(#skuggi)"/><rect x="-1500" y="999" width="3500" height="400" fill="#04130d"/>'+lo)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 1000" preserveAspectRatio="xMidYMid meet">{c}<defs>{defs}</defs>{inn}</svg>'
if __name__=='__main__':
    open('opnun.svg','w').write(saman()); open('kyrr.svg','w').write(saman(True)); print(len(saman()))
