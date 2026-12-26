import json,re,sys
SKRAR=sys.argv[1:]
R='/home/claude/gettu-betur/';p=R+'data/skrun-handrit.json';d=json.load(open(p));gm={};M=json.load(open('/tmp/M.json'))
N4=json.load(open('/home/claude/verk/q4.json'));A=dict(g='grisk-romversk-godafraedi',p='stjornufraedi-1-stjornur-reikistjornur-og-fleira',r='stjornufraedi-2-konnun-geimsins',e='eldfjoll',s='fraeg-skip',f='furdufiskar',v='spendyr-v-ymis-spendyr',k='spendyr-ii-randyr',u='100-fraegar-uppfinningar',m='mannvirki-i',o='mannvirki-ii',n='mannvirki-iii-1500-1900',q='mannvirki-iv',b='borgir-evropa',l='erlendir-myndlistamenn');A.update(H='kongar-drottningar-keisarar-ynjur-ii',K='keisarar-romar',a1='merkileg-artol-i-mannkynssogunni-i',a2='merkileg-artol-i-mannkynssogunni-ii',st='strid-atok',ki='kongar-keisarar-faroar-til-1000-i',S='surt-sykurlaust',old='20-oldin-i-myndum',she='fraegir-hershofdingjar',lon='lundunir-i-vinnslu',ls='leidtogar-sovetrikjanna',fb='forsetar-bandarikjanna',fug='fuglar-i-heimsfuglar',e='eurovision',w='51-fraegustu-listaverk-sogunnar',t='tonskald-i-sigildri-tonlist',bi='bitlarnir',x='matarheimshornid',y='ostar',z='krydd',j='matur-vin',ti='tiska-og-fraegir-honnudir',ho='honnunarsagan',ar='erlendur-arkitektur',sh='william-shakespeare',gr='aevintyri-grimm-braedra',hc='h-c-andersen',fr='fraegir-rithofundar',kv='kvikmyndasagan-til-1940',vs='visindasaga-2-uppfinningamenn',hsp='heimspeki-heimspekingar',le='lond-eftir-staerd',ka='heimsatlasinn-5-evropa',k3='kongar-drottningar-keisarar-ynjur-iii',lk='landkonnudir',sg='stormot-i-knattspyrnu',sd='spendyr-iii-hofdyr',ai='fraeg-atvik-ur-ithrottasogunni',so='svipmyndir-af-sumar-olympium',bn='borgir-n-ameriku',ey='erlend-landafraedi-iii-eyjar',hl='hljodfaeri-heimsins',as1='heims-atlasinn-1-asia',hav='erlend-landafraedi-iv-heimshofin',ba='borgir-asiu',es='evropskar-borgir-iv-spann',nap='fraegir-hershofdingjar',fm='forn-menningarsamfelog')
A.update(he='fraegir-hestar',no='norraen-godafraedi',hg='fraegir-hershofdingjar',vl='visindasaga-3-liffraedi',sh2='seinni-heimsstyrjoldin',bs='bordspil-og-leikir',br='fraegar-bryr',ath='fraeg-atvik-ur-ithrottasogunni',sk='skak-skakmenn',v1='visindasaga-1-edlis-og-efnafraedi',ko='konur-i-visindum',tol='saga-tolvunnar',pr='spendyr-i-primatar',sj='sjukdomar',ju='jurtir-og-blom-ii-i-mannkynssogunni-og-listum')
X=dict(YORK=M['evropskar-borgir-v-bretland:14'][1][0][11:-5],KYRR='erlend-landafraedi-iv-heimshofin/13',BJOR='20-old-i-mali-og-myndum-9-aratugurinn/4',NY='borgir-n-ameriku/3',WAB='lundunir-i-vinnslu/10',TOWER='lundunir-i-vinnslu/6',ELIS='kongar-drottningar-keisarar-ynjur-ii/13',GATA='jardfraedi/40',NAPOLI='evropskar-borgir-ii-italia/5-2',IS='islensk-landafraedi-iii-austfirdingafjordungur/45')
A.update(rb='rom-borgin-a-haedunum-sjo',av='avextir',sd='spendyr-iii-hofdyr',lo='lotukerfid',ma='madurinn-thath',hu='hundategundir',ha='haskolar',lon='lundunir-i-vinnslu',bb='biblian-og-kristinfraedi',fa='fanar-vii-ymsir-fanar',ath='fraeg-atvik-ur-ithrottasogunni',f1='formula-1',te='fraegir-tennisleikarar',ok='fraegir-okuthorar-i-formulu-1',it='ithrottir-og-ithrottamot-pptm',vo='vetrarolympiuleikar',go='fraegir-golfarar',old='20-oldin-i-myndum',v2='visindasaga-2-uppfinningamenn',v4='visindasaga-4-stjornufraedi',v5='visindasaga-5-staerdfraedi',v6='visindasaga-6-natturufraedi',v3='visindasaga-3-liffraedi',va='valdaaettir',sm='stjornmalamenn-1500-1900',lv='fraegir-ithrottaleikvangar',hg='fraegir-hershofdingjar')
A['gi']='girls-just-wanna-have-fun'
W=lambda k,n=0:M[k][1][n][11:-5]
X.update(EDINBORG=W('evropskar-borgir-v-bretland:20'),EDINBORG2=W('evropskar-borgir-v-bretland:20',1),IRLAND=W('heimsatlasinn-5-evropa:14'),HOFDA=W('borgir-afriku:7'),SAFRIKA=W('lond-eftir-staerd:24'),OHIO=W('heimsatlasinn-3-n-amerika:56'),SVISS=W('heimsatlasinn-5-evropa:34'),SVISS2=W('heimsatlasinn-5-evropa:34',1),NZ=W('erlend-landafraedi-iii-eyjar:40'),ISL=W('erlend-landafraedi-iii-eyjar:15'),FRA=W('heimsatlasinn-5-evropa:20'),AUST=W('heimsatlasinn-5-evropa:36'),SVI=W('heimsatlasinn-5-evropa:7'),NOR=W('heimsatlasinn-5-evropa:3'),ARG=W('heimsatlasinn-4-s-amerika:13'),SRI=W('heims-atlasinn-1-asia:29'),SRI2=W('heims-atlasinn-1-asia:29',1),LIB=W('heims-atlasinn-2-afrika:34'),LIB2=W('heims-atlasinn-2-afrika:34',1),AFRIKA=W('leidtogar-afriku:0') if 'leidtogar-afriku:0' in M else W('heims-atlasinn-2-afrika:34',1),MARS=W('stjornufraedi-1-stjornur-reikistjornur-og-fleira:6'),LEIK=W('islenskir-svidslistamenn:0'),KVENNA=W('stjornmalasaga-island:26'),WASH=W('borgir-n-ameriku:15'),REAGAN=next(v[1][0] for k,v in M.items() if k.startswith('forsetar-bandarikjanna:') and 'Reagan' in v[0])[11:-5],APAR=W('spendyr-i-primatar:16'),RAUDA=W('evropskar-x') if 0 else N4[483][11:-5],BJALLA=N4[1279][11:-5],SNAKUR=W('ymis-dyr:3'),SNAKUR2=W('ymis-dyr:4'),IRAK=W('heims-atlasinn-1-asia:14') if 0 else next(v[1][0] for k,v in M.items() if k.startswith('heims-atlasinn-1') and v[0].startswith('Írak'))[11:-5],TEKK=next(v[1][0] for k,v in M.items() if k.startswith('heimsatlasinn-5') and v[0].startswith('Tékk'))[11:-5],NOBEL=W('visindasaga-2-uppfinningamenn:18'))
forseti=lambda x:next(v[1][0] for k,v in M.items() if k.startswith('forsetar-bandarikjanna:') and x in v[0])
import unicodedata
from auka import baeta
LEIT={};SLEPPA=re.compile('flugfelog|fanar|stormot|olymp|umhverfis|stiklur|kvikmynd|skaldsog|nobels|leidtog|surt|enska-knatt|minna-thekkt|romborgin|fornar')
def F(w):
    n=0
    if m:=re.match(r'(.+)\.(\d)$',w):w,n=m[1],int(m[2])
    w=w.replace('_',' ');c=[(0 if k.startswith('borgir') else 1 if k.startswith(('heimsatlas','heims-atlas','spendyr','lond','ymis')) else 2,len(t),k,t,m) for k,(t,m) in M.items() if t.startswith(w) and m and not SLEPPA.search(k)]
    if not c:LEIT[w]=None;return None
    c=min(c);LEIT[w]=(c[2],c[3][:30]);return c[4][min(n,len(c[4])-1)]
def I(z):
    if z[0]=='?':return F(z[1:])
    if z[0]=='%':return f'myndbrot/{z[1:]}.mp4'
    if z[0]=='#':return N4[int(z[1:])]
    if z in X:return 'glaerusafn/'+X[z]+'.webp'
    if z=='KENNEDY':return forseti('Kennedy')
    if z=='REAGAN':return forseti('Reagan')
    a,i=z.split('/');i,_,n=i.partition('.');kk=f'{A.get(a)}:{i}'
    if kk not in M:print('VANTAR',z);return None
    return M[kk][1][int(n or 0)]
im=lambda k:[x for x in (I(y) for y in k.split('+') if y!='-') if x]
sy=lambda t:re.sub(r'\{([^|]*)\|[^}]*\}',r'\1',t);le=lambda t:re.sub(r'\{[^|]*\|([^}]*)\}',r'\1',t);ny=[]
for b in ''.join(open(f'/home/claude/verk/{n}.txt').read() for n in SKRAR).split('## ')[1:]:
    h,*l=b.strip().split('\n');f=[x.strip() for x in h.split('|')];a,i=f[0].split('/');fo=f[1];key=f'{A[a]}/{i}-en';s=[];nr=0;key=key if key not in d or d[key].get('titill')==f[2] else key.replace('-en','-b-en');assert key not in ny,key
    v={'krokur':f[3],'mal':'en','format':fo,'rodd':int(f[4]),'titill':f[2],'efni':f[5].split(','),'leit':f[6]}
    if fo=='spjall':v['hinn'],rG,rF=f[7],int(f[8]),int(f[9])
    
    if fo=='hlad':v['thattur'],v['folk'],hA,hB=f[7],f[8],int(f[9]),int(f[10])
    for x in l:
        x=re.sub(r'\?(São|New|Los|Las) (\w)',r'?\1_\2',x);k,t=x.split(': ',1);w=k.split();q={'texti':sy(t)}
        if le(t)!=sy(t):q['lesid']=le(t)
        if fo=='hlad':
            q.update(hver=w[0],rodd=hA if w[0]=='A' else hB);r=k[1:]
            if m:=re.search(r'<([^>]*)>',r):q['kort']=m[1].split('|');r=r.replace(m[0],'')
            for y in r.split():
                if y in('hissa','hlaer','leid'):q['svip']=y
                else:q['myndir']=im(y)
            q['lesid']=re.sub(r'\b([A-Z]{3,})\b',lambda z:z[1].lower(),q.get('lesid') or q['texti'])
        elif fo=='spjall' and w[0] in('F','G'):
            q.update(fra=w[0],rodd=rG if w[0]=='G' else rF);r=k[1:]
            if m:=re.search(r'\[([^\]]*)\]',r):q['timi']=m[1];r=r.replace(m[0],'')
            for y in r.split():
                if y[0]=='@':q['vidhengi']=I(y[1:])
                else:q['myndir']=im(y)
            if t=='...':q['bid']=1.2;q['punktar']=1
            if t.isupper() and len(t)>5:q['lesid']=t.capitalize()
        elif fo=='gettu' and w[0]=='c':nr+=1;q.update(nr=nr,myndir=im(w[1]))
        elif w[0]=='!':s.append({'texti':'','myndir':[],'bid':3});q.update(svar=sy(t).rstrip('.'),myndir=im(w[1]))
        elif fo=='tier' and w[0] in 'SABCF':
            t1,t2=t.split(' | ');q['texti']=sy(t1);q.pop('lesid',None);le(t1)!=sy(t1) and q.update(lesid=le(t1));q['myndir']=im(w[1]);s.append(q);q={'texti':t2,'tier':w[0],'tierMynd':im(w[1])[0]}
        elif fo=='listi' and w[0].isdigit():q.update(nr=int(w[0]),myndir=im(w[1]))
        elif fo=='aldur' and w[0].isdigit():
            q.update(aldur=w[0],myndir=im(w[1]))
            if w[0]!='0':q['texti']=f"Age {w[0]}. "+q['texti']; q.update({'lesid':f"Age {w[0]}. "+q['lesid']} if 'lesid' in q else {})
        else:q['myndir']=im(w[0])
        s.append(q)
    if m9:=re.search(r'keisari nr\. (\d)',v['titill']):v['rod']=10+int(m9[1])
    v['senur']=s;baeta(v,I);d[key]=v;ny.append(key)

import collections
print(len(ny),len(d))

print({k:v for k,v in LEIT.items()})
for k in ny:
    for q in d[k]['senur']:
        if 'myndir' in q and not q['myndir'] and not q.get('nr') and not q.get('bid'):print('MYNDLAUST',k,q['texti'][:40])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);json.dump(ny,open('/tmp/nyir.json','w'))
