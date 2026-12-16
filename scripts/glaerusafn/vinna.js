// Glærusafnið (Glærur-flipinn): sækir glærusöfn af Drive (mappan "Gettu Betur MS", sjá stokkar.json) og
// setur texta og myndir á vefinn. Notkun: node scripts/glaerusafn/vinna.js "<mappa-regex>" [hámark]; svo yfirlit.js.
// Vinnur glærusöfn af Drive inn á vefinn: node vinna.js <mappa-sía regex> [hámark]
// -> /home/user/gettu-betur/data/glaerusafn/<slug>.json + glaerusafn/<slug>/<nr>.webp
const fs=require("fs"),path=require("path"),{execFile}=require("child_process"),{promisify}=require("util");
const ex=promisify(execFile);const R=require("path").resolve(__dirname,"../.."),SP=process.env.GLAERU_VINNUMAPPA||require("os").tmpdir()+"/glaerusafn",T=__dirname;
const [,,SIA=".",HAM="999"]=process.argv;
const allt=JSON.parse(fs.readFileSync(__dirname+"/stokkar.json"));
// Hvert safn einu sinni: efnismappa gengur fyrir "Hver er"
const eftirTitli=new Map();allt.forEach(x=>{const a=eftirTitli.get(x.titill);if(!a||(a.mappa==="Hver er"&&x.mappa!=="Hver er"))eftirTitli.set(x.titill,x)});
const ASCII={á:"a",é:"e",í:"i",ó:"o",ú:"u",ý:"y",ð:"d",þ:"th",æ:"ae",ö:"o",ä:"a",ü:"u",ø:"o",å:"a",è:"e",ç:"c",ñ:"n"};
const slugur=t=>t.replace(/\.pptx$/i,"").toLowerCase().replace(/[^\x00-\x7f]/g,c=>ASCII[c]??"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const fallegt=t=>{t=t.replace(/\.pptx$/i,"").replace(/\s*_\s*/g," – ").replace(/\s+/g," ").trim();
 return t.split(" ").map(o=>o.length>1&&o===o.toUpperCase()&&/[A-ZÁÉÍÓÚÝÐÞÆÖ]/.test(o)&&!/^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|N|S|USA|NBA|NFL|UK|ESB|SÞ|HM|EM|ÓL|DNA|MS|KR|ÍR|FH)$/.test(o)?o.toLowerCase():o).join(" ").replace(/^./,c=>c.toUpperCase());};
const lag=s=>s.replace(/[ \t\u00a0]+/g," ").replace(/ ([,.;:!?])/g,"$1").trim();
async function samhlida(listi,n,f){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<listi.length){const k=i++;await f(listi[k],k)}}))}
(async()=>{
 let stokkar=[...eftirTitli.values()].filter(x=>new RegExp(SIA).test(x.mappa)).slice(0,+HAM);
 if(process.env.AFTURABAK)stokkar=stokkar.reverse(); // annar vinnsluhluti getur unnið sama lista aftan frá
 fs.mkdirSync(R+"/data/glaerusafn",{recursive:true});
 for(const s of stokkar){
  const slug=slugur(s.titill),utJson=`${R}/data/glaerusafn/${slug}.json`;
  if(fs.existsSync(utJson)){console.log("þegar til:",slug);continue}
  const dl=`${SP}/dl/${slug}`;fs.rmSync(dl,{recursive:true,force:true});
  try{await ex("node",[T+"/zipfjar.js",s.id,dl,'^ppt/(presentation\\.xml|_rels/presentation\\.xml\\.rels|slides/(_rels/)?slide\\d+\\.xml(\\.rels)?|media/[^/]+\\.(png|jpe?g|gif|bmp|tiff?|webp))$'],{maxBuffer:1e7,timeout:1800000});
   await ex("node",[T+"/texti.js",dl,dl+".json"]);}catch(e){console.log("VILLA við að sækja",s.titill,e.message.slice(0,200));continue}
  const G=JSON.parse(fs.readFileSync(dl+".json"));
  // Myndir sem koma fyrir á 3+ glærum eru skraut (bakgrunnur, merki, hátalari) - sleppt.
  const notkun={};G.forEach(g=>g.midlar.forEach(m=>notkun[m]=(notkun[m]||0)+1));
  const myndaVerk=[];const slides=[];
  G.forEach(g=>{
   const t=g.texti.map(lag).filter(Boolean);
   const midlar=g.midlar.filter(m=>notkun[m]<3&&/\.(png|jpe?g|gif|bmp|tiff?|webp)$/i.test(m)&&fs.existsSync(`${dl}/ppt/media/${m}`));
   if(!t.length&&!midlar.length)return;
   const nr=slides.length+1;const myndir=[];
   midlar.forEach((m,k)=>{const ut=`glaerusafn/${slug}/${nr}${k?"-"+(k+1):""}.webp`;myndir.push(ut);myndaVerk.push([`${dl}/ppt/media/${m}`,ut])});
   slides.push({title:t[0]||"",body:t.slice(1).join("\n\n"),image:myndir[0]||"",...(myndir.length>1?{images:myndir}:{})});
  });
  fs.mkdirSync(`${R}/glaerusafn/${slug}`,{recursive:true});
  const gilt=new Set();
  await samhlida(myndaVerk,6,async([inn,ut])=>{try{
    const {stdout}=await ex("identify",["-format","%w %h\\n",inn+"[0]"]);const [w,h]=stdout.trim().split(/\s+/).map(Number);
    if(w<90&&h<90)return; // smátákn
    await ex("convert",[inn+"[0]","-strip","-resize","640x560>","-background","white","-flatten","-quality","45",`webp:${R}/${ut}`],{timeout:120000});gilt.add(ut);
   }catch(e){}});
  slides.forEach(g=>{const m=(g.images||[g.image]).filter(x=>x&&gilt.has(x));g.image=m[0]||"";if(m.length>1)g.images=m;else delete g.images;});
  fs.writeFileSync(utJson,JSON.stringify({slug,titill:fallegt(s.titill),skra:s.titill,mappa:s.mappa,driveId:s.id,slides}));
  fs.rmSync(dl,{recursive:true,force:true});fs.rmSync(dl+".json",{force:true});
  console.log(`✓ ${fallegt(s.titill)} (${s.mappa}): ${slides.length} glærur, ${gilt.size} myndir`);
 }
})();
// Athugið: skopmynd Jyllands-Posten af Múhameð (glæra "Islam" í "Trúarbrögð Almennt yfirlit") er tekin út handvirkt
// eftir vinnslu - sjá scripts/glaerusafn/eftirvinnsla.js.
