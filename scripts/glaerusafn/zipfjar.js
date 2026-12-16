// Sækir valdar skrár úr zip (pptx) á Drive með Range-beiðnum: node zipfjar.js <fileId> <útmappa> <regex>
const fs=require("fs"),path=require("path"),zlib=require("zlib");
const [,,ID,UT,MYNSTUR]=process.argv;const re=new RegExp(MYNSTUR||".");
const URL_=`https://drive.usercontent.google.com/download?id=${ID}&export=download&confirm=t`;
async function svid(a,b){for(let t=0;t<5;t++){try{const r=await fetch(URL_,{headers:{Range:`bytes=${a}-${b}`}});if(r.status!==206&&r.status!==200)throw new Error("staða "+r.status);
  const buf=Buffer.from(await r.arrayBuffer());return{buf,cr:r.headers.get("content-range"),status:r.status};}catch(e){if(t===4)throw e;await new Promise(r=>setTimeout(r,1500*(t+1)));}}}
(async()=>{
 const f=await svid(0,0);if(f.status!==206)throw new Error("Range ekki stutt (staða "+f.status+")");
 const alls=+f.cr.split("/")[1];
 const halaS=Math.min(alls,256*1024);const hali=(await svid(alls-halaS,alls-1)).buf;
 let e=-1;for(let i=hali.length-22;i>=0;i--)if(hali.readUInt32LE(i)===0x06054b50){e=i;break}
 if(e<0)throw new Error("EOCD fannst ekki");
 let cdS=hali.readUInt32LE(e+12),cdO=hali.readUInt32LE(e+16),n=hali.readUInt16LE(e+10);
 if(cdO===0xffffffff){// zip64
   const l=hali.readUInt32LE(e-20)===0x07064b50?e-20:-1;const z64=Number(hali.readBigUInt64LE(l+8));const z=(await svid(z64,z64+55)).buf;n=Number(z.readBigUInt64LE(32));cdS=Number(z.readBigUInt64LE(40));cdO=Number(z.readBigUInt64LE(48));}
 const cd=(await svid(cdO,cdO+cdS-1)).buf;const fl=[];let p=0;
 for(let k=0;k<n&&p<cd.length;k++){const m=cd.readUInt16LE(p+10),cs=cd.readUInt32LE(p+20),nl=cd.readUInt16LE(p+28),xl=cd.readUInt16LE(p+30),cl=cd.readUInt16LE(p+32),lo=cd.readUInt32LE(p+42);
  const nafn=cd.slice(p+46,p+46+nl).toString("utf8");fl.push({nafn,m,cs,lo});p+=46+nl+xl+cl;}
 const valdar=fl.filter(x=>re.test(x.nafn)&&!x.nafn.endsWith("/"));let i=0;
 async function vinna(){while(i<valdar.length){const x=valdar[i++];const h=(await svid(x.lo,x.lo+29)).buf;const st=x.lo+30+h.readUInt16LE(26)+h.readUInt16LE(28);
   const d=x.cs?(await svid(st,st+x.cs-1)).buf:Buffer.alloc(0);const ut=path.join(UT,x.nafn);fs.mkdirSync(path.dirname(ut),{recursive:true});
   fs.writeFileSync(ut,x.m===8?zlib.inflateRawSync(d):d);}}
 await Promise.all(Array.from({length:8},vinna));
 console.log(`${fl.length} skrár í zip, ${valdar.length} sóttar (${(alls/1e6).toFixed(1)} MB skjal)`);
})().catch(e=>{console.error("VILLA",e.message);process.exit(1)});
