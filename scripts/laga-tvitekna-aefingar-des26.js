// Einskiptis lagfæring (9. des. 2026): æfingin 30. nóv var vistuð þrisvar (gömul drög úr öðru tæki), æfingin 2. des
// var með dagsetninguna 30. nóv. Afrit í meta/afrit_aefingar_20261209. Merkir líka "Fyrsta hraða" með aefingForgangur
// og endurraðar drögum dagsins (náðust ekki frá 6. spurningu, Fyrsti hraði í fyrstu 50). EKKI keyra aftur.
const admin=require("firebase-admin");admin.initializeApp({credential:admin.credential.cert(require("./serviceAccountKey.json"))});const db=admin.firestore();
const stokka=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
(async()=>{const C=db.collection("graenadeildinAefingar");
const g=async id=>(await C.doc(id).get()).data();
const [oJ,pF,Np,e2,drog]=await Promise.all(["oJjvwxGHVonYGrTk54ny","pFIjp6MAikfsNCvpT0p6","NpOcds7i0UCCOIyHyj3C","2eqIXoN9I8Nv4qGivQ0i","_drog"].map(g));
await db.doc("meta/afrit_aefingar_20261209").set({pFIjp6MAikfsNCvpT0p6:pF,NpOcds7i0UCCOIyHyj3C:Np,"2eqIXoN9I8Nv4qGivQ0i":e2,_drog:drog});
const b=db.batch();
b.update(C.doc("oJjvwxGHVonYGrTk54ny"),{maettir:pF.maettir});
b.delete(C.doc("pFIjp6MAikfsNCvpT0p6"));b.delete(C.doc("NpOcds7i0UCCOIyHyj3C"));
b.update(C.doc("2eqIXoN9I8Nv4qGivQ0i"),{dagsetning:"2026-12-02"});
// forgangur á Fyrsta hraða
const fh=require("./baeta-vid-fyrsti-hradi-gogn.json");
const q=await db.collection("questions").where("verkefniId","==","nNY4cv1gLiIDGcm9vieu").get();
const forg=q.docs.filter(d=>fh.includes(d.data().text));forg.forEach(d=>b.update(d.ref,{aefingForgangur:true}));
console.log("forgangur á",forg.length,"spurningum");
// reglur: síðustu tvær = 30. nóv (oJ) og 2. des (e2)
const A=new Map(oJ.spurningar.map(s=>[s.questionId,s])),B=new Map(e2.spurningar.map(s=>[s.questionId,s]));
const pasa=new Set(),missir=[];
new Set([...A.keys(),...B.keys()]).forEach(id=>{const a=A.get(id),bb=B.get(id);if(a?.rett===false&&bb?.rett===false)pasa.add(id);else if(bb?bb.rett===false:a?.rett===false)missir.push({questionId:id,texti:(bb||a).texti,grNr:(bb||a).grNr||null,rett:null});});
const forgangs=forg.map(d=>({questionId:d.id,texti:d.data().text,grNr:null,rett:null}));
const ut=new Set([...pasa,...missir.map(s=>s.questionId),...forgangs.map(s=>s.questionId)]);
const adrar=drog.spurningar.filter(s=>s.rett===null&&!ut.has(s.questionId));
const fyrstu=adrar.slice(0,5),restin=adrar.slice(5);
const blanda=stokka([...missir,...restin.slice(0,missir.length)]);
let listi=[...fyrstu,...blanda,...restin.slice(missir.length)];
const mIds=new Set(missir.map(s=>s.questionId));
const pottur=stokka([...forgangs,...listi.slice(0,50-forgangs.length)]);
const upphaf=pottur.filter(s=>!mIds.has(s.questionId)).slice(0,5);
listi=[...upphaf,...pottur.filter(s=>!upphaf.includes(s)),...listi.slice(50-forgangs.length)].slice(0,250);
b.set(C.doc("_drog"),{t:Date.now(),dagsetning:"",maettir:[],spurningar:listi});
await b.commit();
const st=k=>listi.map((s,i)=>k.has(s.questionId)?i+1:0).filter(Boolean);
console.log("listi:",listi.length,"| í pásu:",pasa.size,"| náðust ekki:",missir.length,"sæti",Math.min(...st(mIds)),"-",Math.max(...st(mIds)),"| fyrsti hraði sæti:",Math.min(...st(new Set(forgangs.map(s=>s.questionId)))),"-",Math.max(...st(new Set(forgangs.map(s=>s.questionId)))));
const a=(await C.get()).docs.filter(z=>!z.id.startsWith("_")).map(z=>z.data().dagsetning).sort();console.log("vistaðar æfingar:",a.join(", "));
process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
