AUKA={'Lotukerfið':'lo/5 lo/8 lo/27 lo/42 lo/13','Gull úr hlandi':'lo/13 lo/5 #1282 lo/44 ?Hamborg','Viktoría drottning':'#1132 o/7 #1139 lon/8 lon/0','Gregor Mendel':'?Baunir ?Tékkland bb/53','Fyrsta hjartaígræðslan':'ma/14 ?Höfðaborg ma/13 #367','Louis Pasteur og hundabitið':'hu/35 u/14 ?París hu/23.1 #501','Pendúll Foucaults':'?París p/5 %jordin ha/3','Insúlínið':'hu/35 ?Toronto ma/7 hu/7','Tiger Woods':'go/0 it/37 ?Georgía','Pýþagóras var skrítinn':'?Grikkland ?Harpa ?Baunir','Hundar Pavlovs':'hu/7 ma/6 hu/53 ?Pétursborg hu/13','Grace Hopper':'tol/5 tol/2 tol/10 tol/11','Stephen Hawking':'p/18 p/20 r/3 ?Cambridge r/0','Úr hverju er sólin?':'p/19 ha/8 p/18 p/20 r/0','Wegener og landrekið':'p/5 ?Grænland %jordin','Hubble-sjónaukinn':'r/18 p/18 %jordin-2 r/0','Herschel-systkinin':'r/2 u/16 ?Úranus r/0','Betlehemsstjarnan':'r/0 p/10 p/8','Blóðflokkarnir':'ma/14 #169 u/14 ?Vín','Ljósmynd 51':'?London u/14 ha/2 #169','Franklin og flugdrekinn':'u/24 ?Philadelphia #339','Voltaire og lottóið':'?París #365 #343','Arkímedes í baði':'#1203 #493 #703','Magdeborgarkúlurnar':'#250 #988 #985','Edward Jenner og kúabólan':'?Nautgripir #1139 ma/1','Grigori Perelman':'?Pétursborg #337 p/5','Risinn á Ródos':'S/64 ?Grikkland #510','Sjónvarpið':'#238 u/77 ?London','John Harrison og klukkan':'u/11 #1030 #1032','Dewey sigrar Truman':'?Chicago #367 n/12','Hermannaveikin':'?Philadelphia ma/13 #1337 u/14','Úlfynjan í Róm':'?Róm ?Tíber #221','Kathrine Switzer':'?Boston #1096','Jackie Stewart':'ath/27 #248 ?Belgía','Scott á suðurpólnum':'fug/3 ?Noreg #1139','100 stiga maðurinn':'it/30 ?Philadelphia ?New_York','Tenochtitlan':'?Mexíkóborg ju/13 z/13','Bitið í eyrað':'#1554 ?Las_Vegas','Venus frá Míló':'?Grikkland ?París #17x','Michael Jordan':'?Chicago it/30 #1139x'}
AUKA={k:[x for x in v.split() if not x.endswith('x')] for k,v in AUKA.items()}
def baeta(v,I):
    L=AUKA.get(v['titill']);
    if not L or v['format'] in('spjall','gettu'):return
    X=[I(z) for z in L];X=[x for x in X if x];j=0;S=v['senur']
    for i,q in enumerate(S):
        m=q.get('myndir')
        if m is None or not m:continue
        n=len(q['texti'].split());vil=1 if n<9 else 2 if n<24 else 3
        fyrir=S[i-1].get('myndir') or [None] if i else [None];eftir=S[i+1].get('myndir') or [None] if i+1<len(S) else [None]
        if len(m)==1 and fyrir[-1]==m[0] and vil==1 and i:vil=2
        g=0
        while len(m)<vil and g<len(X)*2:
            x=X[j%len(X)];j+=1;g+=1
            if x not in m and x!=eftir[0] and x!=fyrir[-1]:m=m+[x]
        q['myndir']=m
