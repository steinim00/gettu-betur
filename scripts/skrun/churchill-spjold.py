import base64,sys
from playwright.sync_api import sync_playwright
B=lambda f,t='image/jpeg':f'data:{t};base64,'+base64.b64encode(open(f,'rb').read()).decode()
CSS='''*{box-sizing:border-box;margin:0}body{width:780px;height:1560px;overflow:hidden;font-family:Georgia,"DejaVu Serif",serif;position:relative}
.vegg{position:absolute;inset:0;background:radial-gradient(900px 700px at 50% 32%,#a8443a,#6d1f22 60%,#3c0f14)}.golf{position:absolute;left:0;right:0;bottom:0;height:250px;background:linear-gradient(#5b3a22,#2c1a0e)}.listi{position:absolute;left:0;right:0;bottom:250px;height:34px;background:#efe3c8}
.rammi{position:absolute;background:linear-gradient(135deg,#f3d27a,#a87423 35%,#ffe9a8 55%,#8d5c18);padding:30px;box-shadow:0 26px 50px #0008,inset 0 0 0 5px #7b4d12}.rammi>div{height:100%;background:#f6eedc;box-shadow:inset 0 0 40px #b79a6655,inset 0 8px 14px #0005;display:grid;place-content:center;text-align:center;color:#2b2119;padding:22px}
.t{font-weight:700;font-size:50px;line-height:1.12}.a{font-size:32px;margin-top:14px;color:#8a3b2c}
.midi{position:absolute;background:#fffdf6;color:#1d1a16;box-shadow:0 8px 18px #0006;padding:26px 34px;text-align:center}
.bord{position:absolute;inset:0;background:radial-gradient(800px 800px at 50% 40%,var(--b1),var(--b2))}.bok{position:absolute;box-shadow:0 34px 60px #000a,-10px 0 0 #0003;border-radius:4px 8px 8px 4px;overflow:hidden}.bok img{display:block;width:100%}.ar{position:absolute;left:0;right:0;text-align:center;color:#ffe9b0;font-weight:700;font-size:56px;text-shadow:0 4px 12px #000a}'''
ram=lambda x,y,w,h,t,a,s=50:f'<div class="rammi" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><div><p class="t" style="font-size:{s}px">{t}</p>'+(f'<p class="a">{a}</p>' if a else '')+'</div></div>'
vegg=lambda inn:'<div class="vegg"></div><div class="golf"></div><div class="listi"></div>'+inn
bok=lambda n,w,y,ar,b=('#2f5d50','#0f231d'):f'<div class="bord" style="--b1:{b[0]};--b2:{b[1]}"></div><div class="bok" style="width:{w}px;left:{(780-w)//2}px;top:{y}px"><img src="{B(f"/tmp/ck/{n}.jpg")}"></div>'+(f'<p class="ar" style="top:235px">{ar}</p>' if ar else '')
undir=lambda n,f:f'<span style="font-family:Caveat,Dancing Script,Pacifico,Kalam,cursive;font-size:{f}px;color:#31405e;transform:rotate(-6deg);display:block;line-height:1.05">{n}</span>'
S={}
S['veggur']=vegg(ram(70,300,310,250,'Winter Sunshine','c. 1924',34)+ram(420,270,290,330,'The Goldfish Pool','at Chartwell',34)+ram(70,610,290,360,'Bottle&shy;scape','',36)+ram(400,660,310,250,'Koutoubia Mosque','1943',34))
S['morin']=vegg(ram(110,330,560,560,undir('Charles<br>Morin',130),'')+'<div class="midi" style="left:215px;top:950px;width:350px"><p style="font-size:44px;font-weight:700">Charles Morin</p><p style="font-size:30px;margin-top:8px;color:#6b5a48">Paris, 1921</p></div>')
S['winter']=vegg(ram(110,330,560,560,undir('David<br>Winter',140),'')+'<div class="midi" style="left:170px;top:950px;width:440px"><p style="font-size:44px;font-weight:700">Mr. David Winter</p><p style="font-size:30px;margin-top:8px;color:#6b5a48">Royal Academy, London, 1947</p></div>')
S['solskin']=vegg(ram(80,400,620,480,'Winter Sunshine, Chartwell','Winston Churchill, c. 1924',56))
S['gullfiskar']=vegg(ram(80,400,620,480,'The Goldfish Pool at Chartwell','Winston Churchill',56))
S['floskur']=vegg(ram(80,400,620,480,'Bottlescape','Winston Churchill',72))
S['savrola']=bok('savrola',600,330,'1900',('#a07a3a','#38260c'));S['river']=bok('river',600,330,'1899',('#a07a3a','#38260c'));S['africa']=bok('africa',600,330,'1908',('#4f6d8a','#14202c'))
S['randolph']=bok('randolph',600,330,'1906',('#8b8371','#2a261d'));S['crisis']=bok('crisis',600,330,'1923',('#7a2f2f','#250b0b'));S['malakand']=bok('malakand',590,330,'1898',('#6b7b3f','#20260f'));S['ladysmith']=bok('ladysmith',600,330,'1900',('#6b7b3f','#20260f'));S['carvel']=bok('carvel',600,330,'1899',('#c9a24a','#4a3310'))
S['nafn']=f'<div class="bord" style="--b1:#a07a3a;--b2:#38260c"></div><div style="position:absolute;left:-10px;width:800px;top:-160px;box-shadow:0 34px 60px #000a"><img style="display:block;width:100%" src="{B("/tmp/ck/savrola.jpg")}"></div>'
kilir=''.join(f'<div style="position:absolute;left:{72+i*108}px;top:{420+(i%3)*10}px;width:100px;height:{640-(i%3)*10}px;background:linear-gradient(90deg,#0002,#fff3 30%,#0003),{c};border-radius:8px 8px 3px 3px;box-shadow:0 20px 30px #0008;color:#f7e6b2;text-align:center"><div style="border-top:5px double #e6c66b;margin-top:34px"></div><p style="writing-mode:vertical-rl;position:absolute;inset:60px 0 130px;display:grid;place-content:center;font-weight:700;font-size:27px;white-space:nowrap">THE SECOND WORLD WAR</p><p style="position:absolute;bottom:52px;left:0;right:0;font-size:46px;font-weight:700">{i+1}</p><div style="position:absolute;bottom:30px;left:0;right:0;border-top:5px double #e6c66b"></div></div>' for i,c in enumerate(['#7a1f24','#1f3f66','#2e5a3a','#6b4a1d','#4b2a62','#23464c']))
S['strid']='<div class="bord" style="--b1:#8a7a62;--b2:#2a2118"></div>'+kilir+'<div style="position:absolute;left:0;right:0;top:1060px;height:46px;background:linear-gradient(#a26b3a,#5e3a1b);box-shadow:0 20px 30px #0009"></div><p class="ar" style="top:270px">1948 to 1953</p>'
import glob
F=[f for f in glob.glob('/home/claude/verk/*.ttf')+glob.glob('/home/claude/gettu-betur/vefur/letur/*.woff2') if any(k in f.lower() for k in ('caveat','pacifico','lobster','marker','hand','script'))];print(F)
ff='@font-face{font-family:Caveat,Dancing Script,Pacifico,Kalam,cursive;src:local("Dancing Script"),local("Caveat"),local("Satisfy")}'
import os;os.makedirs('/tmp/ck/ut',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':780,'height':1560})
    for n,x in S.items():g.set_content(f'<style>{ff}{CSS}</style>{x}');g.wait_for_timeout(150);g.screenshot(path=f'/tmp/ck/ut/{n}.png')
from PIL import Image
L=list(S);W=Image.new('RGB',(8*190,((len(L)-1)//8+1)*380))
for i,n in enumerate(L):im=Image.open(f'/tmp/ck/ut/{n}.png').convert('RGB');im.thumbnail((186,376));W.paste(im,(i%8*190,i//8*380))
W.save('/tmp/leit.png')
