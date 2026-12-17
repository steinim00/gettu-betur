// Sérverkefni 5 (des. 2026, að ósk Júlíu): myndlist, stjórnmál og vísindi - sjá scripts/serverkefni5.js.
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
  }
];
module.exports = { VERKEFNI };
