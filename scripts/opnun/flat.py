# Teikningin í opnuninni (vefur/ikon/opnun.svg), flöt og í litum síðunnar. Keyrt: npm pack @fontsource/lilita-one, afþjappað hér í package/, svo python3 flat.py. Þarf fonttools og brotli.
from logo import bogi
G,GD,GB='#ffcb1f','#eda900','#a86a00';K,V,R,B,L='#1d1a16','#fff','#c62b24','#2350d8','#19a052'
P=lambda d,f,x='':f'<path d="{d}" fill="{f}" {x}/>'
S=lambda d,s,w,x='':f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
E=lambda x,y,a,b,f:f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}"/>'
g=lambda i,t='',c='':f'<g'+(f' transform="{t}"' if t else '')+(f' class="{c}"' if c else '')+f'>{i}</g>'
def auga(x,y,r,dx=0,dy=0): return E(x,y,r,r*1.12,V)+E(x+dx,y+dy,r*.52,r*.58,K)
def bikar():
    s=S('M150 420H112q-14 0-14 14 0 74 76 88M350 420h38q14 0 14 14 0 74-76 88',G,26)
    s+=P('M224 600h52v62h-52z',GD)+P('M172 650h156q12 0 12 12v28H160v-28q0-12 12-12z',G)+P('M160 676h180v14H160z',GD)
    s+=P('M136 380H364V470Q364 606 250 606 136 606 136 470Z',G)+P('M322 380h42v90q0 128-100 136 58-26 58-136z',GD)+P('M156 398h16v72q0 40 10 66-26-30-26-66z','#ffe88f')
    s+=auga(212,462,24,5,3)+auga(288,462,24,-3,3)+S('M184 424q24-16 48-4',K,11)+S('M268 430q24-6 46 4',K,11)
    s+=P('M200 514Q252 526 306 506 304 562 252 562 208 562 200 514Z',K)+P('M207 517Q252 526 299 511L297 525Q252 538 210 529Z',V)+P('M222 552Q254 530 284 548 272 562 252 562 234 562 222 552Z',R)
    return s
def bjalla():
    return E(0,48,15,14,V)+P('M0-92a9 9 0 0 1 9 9C42-76 52-48 52-14v28L70 40H-70L-52 14v-28C-52-48-42-76-9-83a9 9 0 0 1 9-9z',R)+P('M20-79C46-68 52-44 52-14v28L70 40H38L30 14v-28C30-48 30-66 20-79z','#a01f19')+auga(-19,-24,12,3,1)+auga(17,-24,12,1,1)+S('M-15 4q14 10 30-2',K,7)
def hnottur():
    return E(0,0,58,58,B)+P('M-40-30Q-18-56 6-44 14-28-6-22-14-4-34-8-50-14-40-30ZM22-22Q46-28 53-6 54 16 36 22 22 18 26 4 14-6 22-22ZM-32 24Q-12 14-4 30-8 48-20 48-34 40-32 24Z',L)+auga(-17,2,12,3,1)+auga(19,2,12,1,1)+S('M-10 28q12 8 24-2',K,7)
d1,d2=bogi('GETTU',250,130,112,1100,3),bogi('BETUR',250,240,134,1100,3)
lo=S(d1+d2,K,30,'transform="translate(0 7)"')+S(d1+d2,K,28)+P(d1,V)+P(d2,G)
css='''.he{transform-origin:250px 690px;animation:h 1.3s ease-in-out infinite alternate}.bj{transform-origin:92px 690px;animation:b 1.1s ease-in-out infinite alternate}.hn{transform-origin:410px 690px;animation:b 1.3s ease-in-out -.5s infinite alternate-reverse}@keyframes h{to{transform:scale(1.015,.982)}}@keyframes b{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}'''
inn=g(g(bjalla(),'translate(92 639) rotate(-6) scale(.98)'),'','bj')+g(g(hnottur(),'translate(410 632) rotate(5)'),'','hn')+g(bikar(),'','he')+lo
svg=lambda c:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 60 500 630" preserveAspectRatio="xMidYMax meet">{c}{inn}</svg>'
if __name__=='__main__': open('flat.svg','w').write(svg(f'<style>{css}</style>')); open('kyrr2.svg','w').write(svg('')); print(len(svg(css)))
