// Sérverkefni 5 (des. 2026, að ósk Júlíu): myndlist, stjórnmál, vísindi, Girls just wanna have fun og Súrt & sykurlaust - sjá scripts/serverkefni5.js.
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
  }
];
module.exports = { VERKEFNI };
