// Les glærur í réttri röð: node texti.js <mappa> <út.json> -> [{nr, texti:[málsgreinar], midlar:[skrár í röð]}]
const fs=require("fs"),path=require("path");const [,,M,UT]=process.argv;
const les=f=>fs.existsSync(f)?fs.readFileSync(f,"utf8"):"";
const dec=s=>s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&amp;/g,"&");
const pres=les(path.join(M,"ppt/presentation.xml")),prels=les(path.join(M,"ppt/_rels/presentation.xml.rels"));
const rel=new Map([...prels.matchAll(/<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"/g)].map(m=>[m[1],m[2]]));
const rel2=new Map([...prels.matchAll(/<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"/g)].map(m=>[m[2],m[1]]));
let rod=[...pres.matchAll(/<p:sldId [^>]*?r:id="([^"]+)"/g)].map(m=>rel.get(m[1])||rel2.get(m[1])).filter(Boolean).map(t=>path.basename(t));
if(!rod.length)rod=fs.readdirSync(path.join(M,"ppt/slides")).filter(f=>/^slide\d+\.xml$/.test(f)).sort((a,b)=>parseInt(a.slice(5))-parseInt(b.slice(5)));
const ut=rod.map((f,i)=>{const x=les(path.join(M,"ppt/slides",f));const r=les(path.join(M,"ppt/slides/_rels",f+".rels"));
 const rm=new Map([...r.matchAll(/<Relationship [^>]*?(?:Id="([^"]+)"[^>]*?Target="([^"]+)"|Target="([^"]+)"[^>]*?Id="([^"]+)")/g)].map(m=>[m[1]||m[4],path.basename(m[2]||m[3])]));
 const texti=[...x.matchAll(/<a:p>([\s\S]*?)<\/a:p>|<a:p [^>]*>([\s\S]*?)<\/a:p>/g)].map(m=>{const inn=m[1]??m[2];return dec([...inn.matchAll(/<a:t>([\s\S]*?)<\/a:t>|<a:br\/>/g)].map(t=>t[0]==="<a:br/>"?"\n":t[1]).join(""))}).map(s=>s.replace(/[ \t\u00a0]+/g," ").trim()).filter(Boolean);
 const midlar=[...x.matchAll(/r:(?:embed|link)="([^"]+)"/g)].map(m=>rm.get(m[1])).filter(Boolean);
 return{nr:i+1,skra:f,texti,midlar:[...new Set(midlar)]}});
fs.writeFileSync(UT,JSON.stringify(ut));console.log(ut.length,"glærur");
