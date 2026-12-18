// Sérverkefni 5 (des. 2026, að ósk Júlíu): myndlist, stjórnmál, vísindi, Girls just wanna have fun og Súrt & sykurlaust;
// des. 2026 bættust við 9 glærusöfn sem Júlía óskaði eftir á síðunni (Óska eftir spurningum) - sjá scripts/serverkefni5.js.
// Glærurnar eru teknar beint úr glærusafninu (data/glaerusafn/<slug>.json) og spurningarnar byggja á þeim.
// Röðin ræður spurninga-ID (serverkefni5-julia-<efni>-01 ...): nýjum spurningum er bætt AFTAST.
const VERKEFNI = [
  {
    efni: "myndlist",
    title: "Íslensk myndlistarsaga",
    glaerusofn: ["islensk-myndlistarsaga"],
    spurningar: [
      ["Hvaða myndhöggvari, hálfíslenskur, gerði styttuna sem Kaupmannahafnarbúar gáfu Íslendingum á 1000 ára afmælinu 1874?", ["bertel thorvaldsen", "thorvaldsen", "albert thorvaldsen"]],
      ["Hvaða kona, oft kölluð „biskupsdóttir“, varð fyrst kvenna til að nema myndlist og kenndi síðar Þórarni B. Þorlákssyni teikningu?", ["þóra pétursdóttir", "þóra thoroddsen", "þóra pétursdóttir thoroddsen", "þóra biskupsdóttir"]],
      ["Hver hélt fyrstur Íslendinga opinbera málverkasýningu á Íslandi, árið 1900?", ["þórarinn b. þorláksson", "þórarinn b þorláksson", "þórarinn þorláksson", "þórarinn"]],
      ["Hvaða myndhöggvari gerði styttuna af Ingólfi Arnarsyni á Arnarhóli og Útlagann við Suðurgötu?", ["einar jónsson", "einar jónsson frá galtafelli"]],
      ["Hjá hvaða fræga franska málara lærði Jón Stefánsson í París?", ["matisse", "henri matisse"]],
      ["Hvaða fjall er í bakgrunni frægasta verks Jóns Stefánssonar, Sumarnótt (Tveir lómar við Þjórsá)?", ["búrfell"]],
      ["Hvaða verk Kjarvals prýðir 2000 króna seðilinn?", ["flugþrá"]],
      ["Hvaða verk Finns Jónssonar frá 1925 er almennt talið fyrsta abstraktverk eftir íslenskan málara?", ["örlagateningurinn"]],
      ["Hvaða verk Nínu Sæmundsson var sprengt í loft upp á Tjörninni árið 1961?", ["hafmeyjan"]],
      ["Hvaða myndhöggvari reisti sér kúluhús í Laugardal og gerði m.a. Vatnsberann og Sonatorrek?", ["ásmundur sveinsson", "ásmundur"]],
      ["Hvaða Íslendingur gerði skjaldarmerki Íslands sem var í notkun 1918–1944?", ["ríkarður jónsson", "ríkarður"]],
      ["Hvað kallaði naívistinn Stefán V. Jónsson frá Möðrudal sig, til vísunar í Kjarval?", ["stórval"]],
      ["Hvaða myndlistarmaður gerði Sólfarið við Sæbraut?", ["jón gunnar árnason", "jón gunnar"]],
      ["Hvert er listamannsnafn Guðmundar Guðmundssonar frá Ólafsvík, þekkts popplistamanns?", ["erró", "ferró"]],
      ["Hvaða listamaður hannaði glerhjúpinn á Hörpu og sýndi The Weather Project í Tate Modern 2003?", ["ólafur elíasson", "olafur eliasson"]]
    ]
  },
  {
    efni: "stjornmal",
    title: "Stjórnmálasaga Íslands á 20. og 21. öld",
    glaerusofn: ["stjornmalasaga-island"],
    spurningar: [
      ["Hvaða tveir flokkar sem enn eru til (annar þó aðeins að nafninu til) voru stofnaðir árið 1916?", ["framsóknarflokkurinn og alþýðuflokkurinn", "alþýðuflokkurinn og framsóknarflokkurinn", "framsókn og alþýðuflokkurinn"]],
      ["Hvaða óeirðir í Reykjavík árið 1921 eru líka kallaðar Drengsmálið?", ["hvíta stríðið"]],
      ["Hvaða ár var Sjálfstæðisflokkurinn stofnaður?", ["1929"]],
      ["Hver varð fyrst kvenna til að ná kjöri til Alþingis, árið 1922?", ["ingibjörg h. bjarnason", "ingibjörg h bjarnason", "ingibjörg bjarnason"]],
      ["Hvað hét grein Jónasar frá Hriflu í Tímanum þar sem hann svaraði ásökunum yfirlæknisins á Kleppi um að hann væri geðveikur?", ["stóra bomba", "stóra bomban"]],
      ["Hver var forsætisráðherra eina utanþingsstjórnar í sögu Íslands, sem var uppnefnd Coca-Cola stjórnin?", ["björn þórðarson"]],
      ["Hvaða viðurnefni fékk ríkisstjórn Ólafs Thors með Alþýðuflokki og Sósíalistum, 1944–1946?", ["nýsköpunarstjórnin"]],
      ["Hvaða kvenmannsnafn fékk ríkisstjórn Stefáns Jóhanns Stefánssonar 1947–1949?", ["stefanía"]],
      ["Um inngöngu í hvaða bandalag var kosið á Alþingi 30. mars 1949, þegar óeirðir urðu á Austurvelli?", ["nato", "atlantshafsbandalagið"]],
      ["Hvaða ríkisstjórn Sjálfstæðisflokks og Alþýðuflokks sat 1959–1971 og var kennd við bækling sem hún gaf út?", ["viðreisnarstjórnin", "viðreisn"]],
      ["Hver varð fyrst kvenna ráðherra á Íslandi, árið 1970?", ["auður auðuns"]],
      ["Hvaða listabókstaf hafði grínframboðið Framboðsflokkurinn árið 1971?", ["o"]],
      ["Hvaða forsætisráðherra sagði á Alþingi: „Mafía er hún, og mafía skal hún heita“?", ["ólafur jóhannesson", "óli jó"]],
      ["Hvaða flokk stofnaði Albert Guðmundsson árið 1987, með stuðningi svokallaðs Hulduhers?", ["borgaraflokkurinn", "borgaraflokkinn"]],
      ["Hver var forsætisráðherra lengst allra, frá 1991 til 2004?", ["davíð oddsson", "davíð"]]
    ]
  },
  {
    efni: "visindi",
    title: "Vísindi: konur í vísindum og saga líffræðinnar",
    glaerusofn: ["konur-i-visindum", "visindasaga-3-liffraedi"],
    spurningar: [
      ["Hver er oft kölluð fyrsti forritari sögunnar, dóttir Byrons lávarðar?", ["ada lovelace", "lovelace"]],
      ["Hver var fyrst kvenna til að hljóta nóbelsverðlaun og sú fyrsta til að hljóta tvenn?", ["marie curie", "curie", "marie skłodowska-curie"]],
      ["Hvaða austurríski eðlisfræðingur útskýrði kjarnaklofnunina sem Otto Hahn olli í úraníum árið 1938?", ["lise meitner", "lisa meitner", "meitner"]],
      ["Hvaða konu er eignað hugtakið „debugging“, eftir að mölfluga fannst föst í tölvu?", ["grace hopper", "hopper"]],
      ["Rannsóknir hvaða ensku konu á DNA nýttu Watson og Crick, þó hún fengi ekki nóbelsverðlaunin?", ["rosalind franklin", "franklin"]],
      ["Rannsóknum á hvaða dýrum er Jane Goodall þekktust fyrir?", ["simpönsum", "simpansar", "simpansa", "simpansi"]],
      ["Hvaða íslenski goðorðsmaður og læknir bjó á Eyri við Arnarfjörð, sem síðar var kennd við hann?", ["hrafn sveinbjarnarson", "hrafn"]],
      ["Hver útskýrði fyrstur hringrás blóðsins, í riti árið 1628?", ["william harvey", "harvey"]],
      ["Gegn hvaða sjúkdómi þróaði Edward Jenner bólusetningu?", ["bólusótt", "bólusóttar"]],
      ["Hvaða enski læknir sýndi fram á að kólera smitaðist með drykkjarvatni, með því að taka handfangið af vatnspumpu í Lundúnum?", ["john snow", "snow"]],
      ["Hver er kallaður faðir erfðafræðinnar, munkurinn sem gerði tilraunir með baunir?", ["gregor mendel", "mendel"]],
      ["Hvaða ungverski læknir uppgötvaði að handþvottur lækna minnkaði dánartíðni kvenna við fæðingar?", ["ignaz semmelweis", "semmelweis"]],
      ["Hvaða myglusveppur leiddi Alexander Fleming að pensilíninu árið 1928?", ["penicillium", "penicillium notatum"]],
      ["Hver útskýrði tilvist blóðflokkanna árið 1900?", ["karl landsteiner", "landsteiner"]],
      ["Hvað hét fyrsta klónaða spendýrið, kind sem fæddist í Skotlandi 1996?", ["dolly", "kindin dolly"]]
    ]
  },
  {
    efni: "konur",
    title: "Girls just wanna have fun",
    glaerusofn: ["girls-just-wanna-have-fun"],
    spurningar: [
      ["Hvaða enska kona lifði sem karlmaður undir nafninu James Barry og varð fyrst kvenna til að ljúka læknisprófi frá Edinborgarháskóla?", ["margaret ann bulkley", "margaret bulkley", "bulkley"]],
      ["Hver bauð sig fyrst kvenna fram til forseta Bandaríkjanna, árið 1872?", ["victoria woodhull", "woodhull"]],
      ["Hvaða land varð fyrst til að veita konum almennan kosningarétt til löggjafarþings, árið 1893?", ["nýja-sjáland", "nýja sjáland", "new zealand"]],
      ["Hvaða Evrópuland reið fyrst á vaðið með kosningarétt kvenna, með kosningum árið 1907?", ["finnland"]],
      ["Hver hlaut fyrst kvenna friðarverðlaun Nóbels, árið 1905?", ["bertha von suttner", "von suttner", "suttner"]],
      ["Hvaða sænski rithöfundur, höfundur Nilla Hólmgeirssonar, hlaut fyrst kvenna bókmenntaverðlaun Nóbels?", ["selma lagerlöf", "lagerlöf", "selma lagerlof"]],
      ["Hver varð fyrst kvenna til að synda yfir Ermarsund, árið 1926?", ["gertrude ederle", "ederle"]],
      ["Hver varð fyrst kvenna í heiminum forsætisráðherra, á Ceylon (nú Srí Lanka) árið 1960?", ["sirimavo bandaranaike", "bandaranaike", "sirimavo"]],
      ["Hvaða leikkona, eiginkona Pauls Newman, var meðal þeirra fyrstu til að fá stjörnu á Hollywood Walk of Fame?", ["joanne woodward", "woodward"]],
      ["Hver fór fyrst kvenna út í geim, árið 1963 um borð í Vostok 6?", ["valentína tereshkova", "valentina tereshkova", "tereshkova", "tereskova", "valentína tereskova"]],
      ["Hver varð fyrst kvenna í heiminum forseti, í Argentínu árið 1974, eftir að eiginmaður hennar lést?", ["isabel perón", "isabel peron", "isabel martínez de perón"]],
      ["Hvaða Bandaríkjaforseti skipaði Söndru Day O'Connor fyrst kvenna í hæstarétt Bandaríkjanna árið 1981?", ["ronald reagan", "reagan"]],
      ["Hver varð fyrst kvenna forsætisráðherra á Norðurlöndunum, í Noregi árið 1981?", ["gro harlem brundtland", "gro brundtland", "brundtland"]],
      ["Hver varð fyrst kvenna utanríkisráðherra Bandaríkjanna, árið 1997, og var fædd í Tékkóslóvakíu?", ["madeleine albright", "albright"]],
      ["Hver varð fyrst kvenna þjóðarleiðtogi í Afríkuríki, sem forseti Líberíu?", ["ellen johnson sirleaf", "ellen johnson-sirleaf", "sirleaf"]]
    ]
  },
  {
    efni: "surt",
    title: "Súrt & sykurlaust",
    glaerusofn: ["surt-sykurlaust"],
    spurningar: [
      ["Hvaða rómverska sagnapersóna, strokuþræll, dró þyrni úr fæti ljóns sem hlífði honum síðar í hringleikahúsinu?", ["andrókles", "androkles", "androcles", "andróklesar"]],
      ["Hvaða kennari var ákærður í „Aparéttarhöldunum“ í Tennessee árið 1925 fyrir að kenna þróunarkenningu Darwins?", ["john t. scopes", "john t scopes", "john scopes", "scopes"]],
      ["Hvaða dóttir Byrons lávarðar aðstoðaði Charles Babbage og hefur verið kölluð fyrsti forritarinn?", ["ada lovelace", "lovelace", "ada"]],
      ["Hvaða þrír bræður í íslenskum þjóðsögum, Gísli, Eiríkur og Helgi, eru orðlagðir fyrir heimsku?", ["bakkabræður", "bakkabræðurnir"]],
      ["Hvaða fjöldamorð á húgenottum í París árið 1572 er einnig kallað Blóðbrúðkaupið í París?", ["bartólómeusarvígin", "bartólómeusarnóttin", "bartólómeusarmessuvígin", "bartólómeusarvíg"]],
      ["Big Ben er í raun bjallan en ekki turninn. Við hvern er bjallan talin kennd?", ["benjamin hall", "sir benjamin hall", "hall"]],
      ["Hver var skipstjóri á Bounty þegar uppreisnin var gerð um borð árið 1789?", ["william bligh", "bligh"]],
      ["Hvaða þýska tónskáld samdi samnefnda kantötu við miðaldakvæðin Carmina Burana?", ["carl orff", "orff"]],
      ["Hvaða bandaríska tónskáld samdi 4'33'', verk þar sem ríkir þögn í fjórar mínútur og 33 sekúndur?", ["john cage", "cage"]],
      ["Á hverju hékk sverðið sem hékk yfir Damóklesi í veislu Díónýsíosar?", ["hrosshári", "einu hrosshári", "hrosshár", "hári"]],
      ["Á hvaða eyju var Alfred Dreyfus í fangelsi eftir að hann var ranglega dæmdur fyrir njósnir?", ["djöflaey", "djöflaeyju", "djöflaeyja", "devil's island", "île du diable"]],
      ["Hver bjó til tilbúna tungumálið esperanto árið 1887?", ["zamenhof", "l. l. zamenhof", "ludwik zamenhof", "ludwik lejzer zamenhof"]],
      ["Hvaða konungur stofnaði hina íslensku fálkaorðu árið 1921?", ["kristján x", "kristján 10", "kristján tíundi", "kristján 10."]],
      ["Hvaða ljóð orti Einar Benediktsson í tilefni Fánatökunnar í Reykjavíkurhöfn árið 1913?", ["rís þú unga íslands merki", "rís þú, unga íslands merki"]],
      ["Hver hjó á Gordíonshnútinn?", ["alexander mikli", "alexander", "alexander the great"]]
    ]
  },
  {
    efni: "forsetar",
    title: "Forsetar lýðveldisins Íslands",
    glaerusofn: ["forsetar-lydveldisins-islands"],
    spurningar: [
      ["Hver var fyrsti og eini ríkisstjóri Íslands og síðan fyrsti forseti lýðveldisins?", ["sveinn björnsson"]],
      ["Í hvaða borg fæddist Sveinn Björnsson, fyrsti forseti Íslands?", ["kaupmannahöfn", "kaupmannahöfn í danmörku"]],
      ["Hver var annar forseti lýðveldisins, 1952–1968?", ["ásgeir ásgeirsson", "ásgeir"]],
      ["Hvaða tengdasonur Ásgeirs Ásgeirssonar tapaði naumlega fyrir Kristjáni Eldjárn í forsetakjörinu 1968?", ["gunnar thoroddsen", "gunnar"]],
      ["Hvaða embætti gegndi Kristján Eldjárn frá 1947 þar til hann varð forseti?", ["þjóðminjavörður", "þjóðminjavarðar", "þjóðminjavörður íslands"]],
      ["Hvað hét doktorsritgerð Kristjáns Eldjárns sem kom út sem vinsæl bók?", ["kuml og haugfé", "kuml og haugfé í heiðnum sið"]],
      ["Hvaða rithöfundur er elsti sonur Kristjáns Eldjárns?", ["þórarinn eldjárn", "þórarinn"]],
      ["Hvaða leikfélagi stýrði Vigdís Finnbogadóttir áður en hún varð forseti?", ["leikfélagi reykjavíkur", "leikfélag reykjavíkur", "lr", "borgarleikhúsinu", "borgarleikhúsið"]],
      ["Hver bauð sig óvænt fram gegn Vigdísi Finnbogadóttur árið 1988?", ["sigrún þorsteinsdóttir", "sigrún"]],
      ["Í hvaða bæ fæddist Ólafur Ragnar Grímsson, þar sem faðir hans var rakari?", ["ísafirði", "ísafjörður", "ísafjörð"]],
      ["Hvaða lög synjaði Ólafur Ragnar Grímsson staðfestingar árið 2004, fyrstur forseta til að beita málskotsréttinum?", ["fjölmiðlalögin", "fjölmiðlalögunum", "fjölmiðlalög"]],
      ["Hvað heitir seinni eiginkona Ólafs Ragnars Grímssonar?", ["dorrit moussaieff", "dorrit"]],
      ["Hvað heitir eiginkona Guðna Th. Jóhannessonar, sem er fædd í Kanada?", ["eliza reid", "eliza"]],
      ["Ævisögu hvaða forstjóra Íslenskrar erfðagreiningar skrifaði Guðni Th. Jóhannesson (Kári í jötunmóð)?", ["kári stefánsson", "kára stefánsson", "kári"]],
      ["Hver tók við af Guðna Th. Jóhannessyni sem forseti Íslands árið 2024?", ["halla tómasdóttir", "halla"]]
    ]
  },
  {
    efni: "forsaetisradherrar",
    title: "Forsætisráðherrar Íslands",
    glaerusofn: ["forsaetisradherrar-islands"],
    spurningar: [
      ["Hver var fyrsti forsætisráðherra Íslands, skipaður 1917?", ["jón magnússon"]],
      ["Í hvaða bæ lést Jón Magnússon forsætisráðherra óvænt árið 1926?", ["neskaupstað", "neskaupstaður", "norðfirði", "norðfjörður"]],
      ["Hvaða forsætisráðherra var glímukóngur Íslands árið 1921?", ["hermann jónasson", "hermann"]],
      ["Hvaða deilumál milli Hermanns Jónassonar og Ólafs Thors sprengdi Þjóðstjórnina árið 1942?", ["eiðrofsmálið", "eiðrofsmál", "eiðrofið"]],
      ["Hvað var utanþingsstjórn Björns Þórðarsonar uppnefnd?", ["coca-cola stjórnin", "coca cola stjórnin", "kókakóla stjórnin", "coca-cola ríkisstjórnin", "coca cola ríkisstjórnin"]],
      ["Hvað var ríkisstjórn Ólafs Thors 1953–1956 oft uppnefnd, vegna þess hvernig flokkarnir skiptu með sér embættum?", ["helmingaskiptastjórnin", "helmingaskiptastjórn"]],
      ["Hvað var minnihlutastjórn Emils Jónssonar 1958–1959 stundum kölluð?", ["emilía"]],
      ["Hver tók við sem forsætisráðherra þegar Bjarni Benediktsson fórst í eldsvoðanum á Þingvöllum 1970?", ["jóhann hafstein"]],
      ["Við hvaða forsætisráðherra eru Ólafslög um verðtryggingu frá 1978 kennd?", ["ólafur jóhannesson", "óli jó"]],
      ["Hvaða varaformaður Sjálfstæðisflokksins myndaði óvænt ríkisstjórn með Framsókn og Alþýðubandalagi árið 1980?", ["gunnar thoroddsen", "gunnar"]],
      ["Hvaða forsætisráðherra 1987–1988 tapaði formannskjöri í Sjálfstæðisflokknum fyrir æskuvini sínum Davíð Oddssyni 1991?", ["þorsteinn pálsson", "þorsteinn"]],
      ["Við hvaða starf vann Jóhanna Sigurðardóttir áður en hún settist á þing?", ["flugfreyja", "flugfreyju", "flugfreyjustarf"]],
      ["Vegna hvaða skjala sagði Sigmundur Davíð Gunnlaugsson af sér sem forsætisráðherra 2016?", ["panama-skjalanna", "panamaskjalanna", "panama-skjölin", "panamaskjölin", "panama skjölin", "panama skjalanna"]],
      ["Hvaða flokk stofnaði Sigmundur Davíð eftir að hann yfirgaf Framsóknarflokkinn?", ["miðflokkinn", "miðflokkurinn", "miðflokkur"]],
      ["Hver varð forsætisráðherra í desember 2024?", ["kristrún frostadóttir", "kristrún"]]
    ]
  },
  {
    efni: "belle-epoque",
    title: "Belle époque – Ísland 1990–2010",
    glaerusofn: ["belle-epoque-island"],
    spurningar: [
      ["Hvað nefndust tímamótakjarasamningarnir sem undirritaðir voru í febrúar 1990?", ["þjóðarsáttin", "þjóðarsátt", "þjóðarsáttarsamningarnir"]],
      ["Hver hlaut fyrstu Íslensku bókmenntaverðlaunin, árið 1990, fyrir ljóðabókina Yfir heiðan morgun?", ["stefán hörður grímsson", "stefán hörður"]],
      ["Hvaða viðurnefni fékk ríkisstjórn Davíðs Oddssonar og Jóns Baldvins Hannibalssonar árið 1991?", ["viðeyjarstjórnin", "viðeyjarstjórn"]],
      ["Hvaða kvikmynd Friðriks Þórs Friðrikssonar varð fyrst íslenskra mynda tilnefnd til Óskarsverðlauna?", ["börn náttúrunnar"]],
      ["Hvaða verðlaunagrip unnu Íslendingar á heimsmeistaramótinu í bridds árið 1991?", ["bermúdaskálina", "bermúdaskálin", "bermúdaskál"]],
      ["Í hvaða hverfi í Reykjavík opnaði fyrsti McDonald's-staðurinn á Íslandi árið 1993?", ["skeifunni", "skeifan", "í skeifunni"]],
      ["Hver varð borgarstjóri eftir sigur Reykjavíkurlistans árið 1994?", ["ingibjörg sólrún gísladóttir", "ingibjörg sólrún"]],
      ["Hvað nefndist hafsvæðið í Barentshafi sem Íslendingar og Norðmenn deildu um?", ["smugan", "smuguna"]],
      ["Hvað hét lukkudýr heimsmeistaramótsins í handbolta sem haldið var á Íslandi 1995?", ["mókollur"]],
      ["Fyrir hvaða bók hlaut Einar Már Guðmundsson Bókmenntaverðlaun Norðurlandaráðs árið 1995?", ["englar alheimsins"]],
      ["Hvaða háhyrningur, frægur úr kvikmyndinni Free Willy, var fluttur til Vestmannaeyja árið 1998?", ["keikó", "keiko"]],
      ["Hvaða fjall var valið þjóðarfjall Íslendinga árið 2002?", ["herðubreið"]],
      ["Hvaða blóm var valið þjóðarblóm Íslendinga árið 2004?", ["holtasóley"]],
      ["Hver var kjörin Ungfrú heimur árið 2005?", ["unnur birna vilhjálmsdóttir", "unnur birna"]],
      ["Hvaða orð var valið fegursta orð íslenskrar tungu árið 2007?", ["ljósmóðir"]]
    ]
  },
  {
    efni: "forsetar-usa",
    title: "Forsetar Bandaríkjanna",
    glaerusofn: ["forsetar-bandarikjanna"],
    spurningar: [
      ["Yfir hvaða fljót sigldi George Washington í desember 1776 til að koma Bretum í opna skjöldu?", ["delaware", "delaware-fljót", "delawarefljót", "delaware fljót"]],
      ["Hver var aðalhöfundur Sjálfstæðisyfirlýsingar Bandaríkjanna 1776?", ["thomas jefferson", "jefferson"]],
      ["Hvaða forseti er stundum kallaður faðir stjórnarskrárinnar?", ["james madison", "madison"]],
      ["Hvaða höfuðborg Afríkuríkis er nefnd eftir James Monroe?", ["monrovia", "monróvía"]],
      ["Hvaða forseti sat styst allra, aðeins 31 dag?", ["william harrison", "william henry harrison", "harrison"]],
      ["Hver myrti Abraham Lincoln?", ["john wilkes booth", "booth"]],
      ["Hvaða forseti var fyrstur kærður til embættismissis en slapp með einu atkvæði?", ["andrew johnson"]],
      ["Hvaða forseti á 19. öld sat tvö kjörtímabil sem ekki voru samfelld?", ["grover cleveland", "cleveland"]],
      ["Hvaða forseti varð síðar forseti Hæstaréttar Bandaríkjanna, sá eini sem hefur gegnt báðum embættum?", ["william howard taft", "william taft", "taft"]],
      ["Eftir hvaða forseta eru bangsar kallaðir Teddy Bear á ensku?", ["theodore roosevelt", "teddy roosevelt", "roosevelt"]],
      ["Fyrir hvað stendur S-ið í nafni Harrys S Truman?", ["ekkert", "ekki neitt", "ekki fyrir neitt", "engu", "neitt"]],
      ["Hvaða forseti stofnaði NASA, bandarísku geimferðastofnunina?", ["dwight d. eisenhower", "dwight eisenhower", "eisenhower", "ike"]],
      ["Hver er eini forseti Bandaríkjanna sem hefur sagt af sér embætti?", ["richard nixon", "nixon"]],
      ["Hver er eini forseti Bandaríkjanna sem hvorki var kjörinn forseti né varaforseti?", ["gerald ford", "ford"]],
      ["Í hvaða borg hittust Reagan og Gorbatsjov á leiðtogafundi árið 1986?", ["reykjavík", "reykjavíkur", "í reykjavík"]]
    ]
  },
  {
    efni: "sjukdomar",
    title: "Sjúkdómar",
    glaerusofn: ["sjukdomar"],
    spurningar: [
      ["Hvaða þýski læknir er kallaður faðir bakteríufræðanna og uppgötvaði berklagerilinn árið 1882?", ["robert koch", "koch"]],
      ["Með hvaða farmanni er talið að svarti dauði hafi borist til Íslands árið 1402?", ["einari herjólfssyni", "einar herjólfsson"]],
      ["Hvaða verk Boccaccios fjallar um fólk sem flýr svarta dauða í Flórens?", ["tídægra", "decameron", "dekameron"]],
      ["Hvaða leiðtogi í sjálfstæðisbaráttu Íslendinga er talinn hafa verið með sárasótt?", ["jón sigurðsson", "jón sigurðsson forseti"]],
      ["Hvaða skáldsaga Thomasar Mann gerist á berklahæli?", ["töfrafjallið", "der zauberberg", "the magic mountain"]],
      ["Hvar var fyrsta berklahælið á Íslandi reist árið 1910?", ["vífilsstöðum", "vífilsstaðir", "á vífilsstöðum"]],
      ["Hvaða sálmaskáld lést úr holdsveiki árið 1674?", ["hallgrímur pétursson", "hallgrímur"]],
      ["Við hvaða norska lækni er holdsveiki kennd (Hansen-veikin)?", ["gerhard hansen", "gerhard armauer hansen", "armauer hansen", "hansen"]],
      ["Hvaða skáldsaga eftir Gabriel García Márquez kom út árið 1985?", ["ástir á tímum kólerunnar", "ást á tímum kólerunnar"]],
      ["Hvaða rithöfundur, höfundur Höllu og heiðarbýlisins, lést úr spænsku veikinni árið 1918?", ["jón trausti", "guðmundur magnússon"]],
      ["Hvað nefndist skæðasti bólusóttarfaraldur á Íslandi, 1707–1709?", ["stórabóla", "stóra bóla"]],
      ["Hvaða bandaríski veirufræðingur þróaði bóluefni gegn lömunarveiki árið 1952?", ["jonas salk", "salk"]],
      ["Hver þróaði bóluefni gegn hundaæði árið 1885?", ["louis pasteur", "pasteur"]],
      ["Hvaða íslenski faraldur frá 1948 er þekktur erlendis sem morbus Akureyriensis?", ["akureyrarveikin", "akureyrarveiki"]],
      ["Við hvaða hafnaboltamann er ALS-sjúkdómurinn kenndur í Bandaríkjunum?", ["lou gehrig", "gehrig"]]
    ]
  },
  {
    efni: "stjornufraedi",
    title: "Stjörnufræði 1: Stjörnur, reikistjörnur og fleira",
    glaerusofn: ["stjornufraedi-1-stjornur-reikistjornur-og-fleira"],
    spurningar: [
      ["Hvaða reikistjarna er heitust í sólkerfinu vegna lofthjúps úr koldíoxíði?", ["venus"]],
      ["Nefndu annað tveggja tungla Mars.", ["fóbos", "fóbós", "phobos", "deimos"]],
      ["Hvað heitir hæsta fjall sólkerfisins, sem er á Mars?", ["ólympusfjall", "olympus mons", "ólympus mons", "olympusfjall"]],
      ["Hvað heitir stærsta tungl sólkerfisins?", ["ganymedes", "ganýmedes"]],
      ["Hver uppgötvaði Úranus árið 1781?", ["william herschel", "herschel"]],
      ["Úr verkum hvaða leikskálds eru flest tungl Úranusar nefnd?", ["william shakespeare", "shakespeare"]],
      ["Hver fann Plútó árið 1930?", ["clyde tombaugh", "tombaugh"]],
      ["Hvaða ár var Plútó færður í flokk dvergreikistjarna?", ["2006"]],
      ["Í hvaða stjörnumerki er miðja Vetrarbrautarinnar?", ["bogamanninum", "bogamaðurinn", "bogmanninum", "bogmaðurinn", "sagittarius"]],
      ["Hvaða stjarna er bjartasta stjarna næturhiminsins?", ["síríus", "sirius", "hundastjarnan"]],
      ["Hvaða stjarna er næst sólinni?", ["proxima centauri", "proxima kentári", "proxima"]],
      ["Hvaða nemi við Cambridge uppgötvaði tifstjörnur (pulsara) árið 1967?", ["jocelyn bell", "jocelyn bell burnell", "bell"]],
      ["Hvaða ár er næst von á Halley-halastjörnunni?", ["2061", "2062"]],
      ["Hvað nefnist 13. merki dýrahringsins, sem sleppt er í stjörnuspám?", ["naðurvaldi", "naðurvalda", "ophiuchus"]],
      ["Í hvaða stjörnumerki er Pólstjarnan?", ["litla birni", "litli björn", "ursa minor"]]
    ]
  },
  {
    efni: "dyr",
    title: "Ýmis dýr",
    glaerusofn: ["ymis-dyr"],
    spurningar: [
      ["Á hvaða eyjum lifa risaskjaldbökur, eyjar sem kenndar eru við þær á spænsku?", ["galapagoseyjum", "galapagos", "galápagos", "galapagoseyjar", "galápagoseyjum"]],
      ["Hver er stærsta sæskjaldbakan?", ["leðurskjaldbaka", "leðurskjaldbakan"]],
      ["Hvaða frumstæðu skriðdýr lifa aðeins á smáeyjum við Nýja-Sjáland?", ["ranakollar", "ranakollur", "tuatara"]],
      ["Hver er stærsta slanga heims, sem lifir í norðanverðri Suður-Ameríku?", ["anakonda", "anakondan", "vatnabóa", "vatnabóan"]],
      ["Við hvaða guð lækningalistarinnar er snákurinn á staf læknastéttarinnar kenndur?", ["asklepios", "asklepíos", "æskulápur", "asclepius"]],
      ["Hvaða eiturslanga er þrátt fyrir nafnið grá eða brún og ein sú eitraðasta í heimi?", ["svarta mamba", "svört mamba", "svarta mamban"]],
      ["Hvaða litla rándýr er gleraugnaslöngunni hættulegt?", ["mangi", "manginn", "mangani", "mongús", "mongúsinn", "mungó"]],
      ["Hver er eina eiturslangan í norðvestur Evrópu?", ["höggormur", "höggormurinn", "vipera berus"]],
      ["Hver er stærsta núlifandi eðlan?", ["kómódódreki", "kómódó dreki", "komodo-dreki", "komododreki", "eyjafrýna", "kómódódrekinn"]],
      ["Á hvaða eyju lifa flest kameljón heims?", ["madagaskar"]],
      ["Hver er stærsti froskur í heimi?", ["jötunfroskur", "golíatfroskur", "golíat froskur", "golíat-froskur", "jötunfroskurinn"]],
      ["Hve mörg hjörtu hafa kolkrabbar?", ["3", "þrjú", "þrjú hjörtu"]],
      ["Hvaða bjalla, sem gerir kúlur úr taði, var heilög meðal Forn-Egypta?", ["goðýfill", "goðýfillinn", "skarabi", "skarabei", "tordýfill"]],
      ["Hvaða fiðrildi ferðast lengst fiðrilda, milli Mexíkó og Kanada?", ["kóngafiðrildi", "kóngafiðrildið", "monarch"]],
      ["Hvað nefnist munnbúnaður ígulkera, kenndur við grískan heimspeking?", ["aristótelsarkyndill", "aristótelesarkyndill", "aristótelesarlukt", "aristótelesar lukt", "aristótelesar kyndill"]]
    ]
  },
  {
    efni: "jardfraedi",
    title: "Jarðfræði",
    glaerusofn: ["jardfraedi"],
    spurningar: [
      ["Hver setti fram landrekskenninguna árið 1912?", ["alfred wegener", "wegener"]],
      ["Hvað nefndi Wegener risaheimsálfuna sem allar heimsálfur voru eitt sinn hluti af?", ["pangea", "pangaea", "allland"]],
      ["Hvað nefnist örflekinn á Íslandi sem liggur milli Norður-Ameríkuflekans og Evrasíuflekans?", ["hreppaflekinn", "hreppafleki"]],
      ["Hvaða íslenski jarðfræðingur þróaði gjóskulagafræðina?", ["sigurður þórarinsson"]],
      ["Hver varð fyrstur Íslendinga til að ljúka doktorsprófi í jarðfræði, árið 1905, og skrifaði Nýal?", ["helgi pjeturss", "helgi pjetursson", "helgi pétursson", "helgi pjeturs"]],
      ["Hver er stærsti jökull Evrópu?", ["vatnajökull"]],
      ["Hver er nyrsti jökull Íslands?", ["drangajökull"]],
      ["Hvaða íslenski stapi er sagður stærsti stapi í heimi?", ["eiríksjökull"]],
      ["Hvaða dyngja skammt frá Þingvöllum er dæmi um hraunskjöld?", ["skjaldbreiður", "skjaldbreið"]],
      ["Hvað nefnist tæra kalkafbrigðið sem kallast Iceland spar á ensku?", ["silfurberg"]],
      ["Við hvaða bæ í Reyðarfirði eru frægustu silfurbergsnámur landsins?", ["helgustaði", "helgustaðir", "helgustöðum", "helgustaðanáma"]],
      ["Hvað heita gervigígarnir í Heiðmörk sem Bretar námu gjall úr á stríðsárunum?", ["rauðhólar", "rauðhóla"]],
      ["Hvaða holufyllingar, öðru nafni zeólítar, finnast einkum við Teigahorn í Berufirði?", ["geislasteinar", "geislasteinn"]],
      ["Hvað nefnast kolaðar plöntuleifar sem finnast undir hraunlögum, einkum á Vestfjörðum?", ["surtarbrandur"]],
      ["Hvaða kvarði metur eyðileggingu jarðskjálfta og nær upp í 12?", ["mercalli", "mercalli-kvarðinn", "mercallikvarðinn", "mercalli kvarðinn"]]
    ]
  },
  {
    efni: "ordbragd",
    title: "Orðbragð: málshættir og orðatiltæki",
    glaerusofn: ["ordbragd"],
    spurningar: [
      ["Hvað merkir orðatiltækið „að fá sér kríu“?", ["að fá sér blund", "fá sér blund", "blunda", "að blunda", "sofa", "að sofa", "leggja sig", "að leggja sig"]],
      ["Hvað merkir orðatiltækið „að brynna músum“?", ["að gráta", "gráta"]],
      ["Hvað merkir orðið „bessi“ í orðinu bessaleyfi?", ["björn", "bjarndýr", "bangsi"]],
      ["Hvað merkir orðatiltækið „að drepa tittlinga“?", ["að blikka augunum", "blikka augunum", "blikka", "depla augunum", "að depla augunum", "blikka augnlokunum"]],
      ["Hvað merkir orðatiltækið „að leggja árar í bát“?", ["að gefast upp", "gefast upp", "hætta", "að hætta"]],
      ["Hvað merkir orðatiltækið „að skera hrúta“?", ["að hrjóta", "hrjóta"]],
      ["Hvað merkir orðatiltækið „að tefla við páfann“?", ["að kúka", "kúka", "skíta", "að skíta", "ganga örna sinna", "hafa hægðir"]],
      ["Úr hvaða Íslendingasögu er orðatiltækið „Þau tíðkast nú hin breiðu spjótin“?", ["grettis saga", "grettis sögu", "grettissaga", "grettla"]],
      ["Hver segir „Köld eru kvenna ráð“ í Njálu, eftir að Hildigunnur eggjar hann?", ["flosi", "flosi þórðarson"]],
      ["Úr hvaða fornkvæði kemur „Margur verður af aurum api“?", ["hávamálum", "hávamál"]],
      ["Af persónu úr hvaða fornsögu er orðatiltækið „að vera einhverjum þrándur í götu“ dregið?", ["færeyinga sögu", "færeyinga saga", "færeyingasögu", "færeyingasaga"]],
      ["Hvað merkir orðið „æs“ í orðatiltækinu að rekja eitthvað út í ystu æsar?", ["gat á flík", "göt á flíkum", "göt", "gat"]],
      ["Hvað merkir „holt“ í málshættinum „Oft er í holti heyrandi nær“?", ["skógur", "skóg"]],
      ["Hvaða orð, sem merkir hjákona, vantar: „Betra er að vera góðs manns ___ en gefin illa“?", ["frilla"]],
      ["Hvaða trúarkvæði frá 14. öld vildu öll skáld kveðið hafa, samkvæmt málshættinum?", ["lilja", "lilju"]]
    ]
  }

];
module.exports = { VERKEFNI };
