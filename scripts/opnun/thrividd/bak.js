import * as T from 'three';import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const N=1600,D=1800,hc=500,Zw=900,cy=374,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(N,N,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;document.body.append(r.domElement);
const s=new T.Scene();s.background=new T.Color('#0a4f26');s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.22;
const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.9,specularIntensity:.12,...o}),add=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;s.add(a);return a};
const n=36,A=M('#12823f'),B=M('#0c6230');add(new T.PlaneGeometry(6000,6000),B,0,cy,-Zw);
for(let i=0;i<n;i+=2){const w=Math.PI*2/n,a=(i-.5)*w+Math.PI/2,b=a+w,R=3200,q=130,sh=new T.Shape([[q,a],[R,a],[R,b],[q,b]].map(([l,t])=>new T.Vector2(l*Math.cos(t),l*Math.sin(t))));add(new T.ExtrudeGeometry(sh,{depth:34,bevelEnabled:true,bevelThickness:10,bevelSize:6,bevelOffset:-6,bevelSegments:5}),A,0,cy,-Zw)}
const f=add(new T.PlaneGeometry(8000,3000),M('#0d6a33',{roughness:.6}),0,0,-600);f.rotation.x=-Math.PI/2;
const G=M('#1fa557',{roughness:.4,specularIntensity:1});
for(const [R,h,y] of [[620,46,0],[440,46,46]]){add(new T.CylinderGeometry(R,R,h,200),M('#0f6f36'),0,y+h/2,-Zw);const t=add(new T.TorusGeometry(R,7,20,240),G,0,y+h-3,-Zw);t.rotation.x=Math.PI/2}
const k=new T.DirectionalLight('#fff4dc',2.3);k.position.set(-900,1900,900);k.target.position.set(0,500,-Zw);k.castShadow=true;k.shadow.mapSize.set(4096,4096);Object.assign(k.shadow.camera,{left:-2200,right:2200,top:2200,bottom:-2200,near:10,far:6000});k.shadow.bias=-.0005;k.shadow.normalBias=3;k.shadow.radius=8;s.add(k,k.target);
s.add(new T.HemisphereLight('#dfffe6','#0a3d1e',.7));const p=new T.PointLight('#fff0a8',2.6,1500,.6);p.position.set(0,cy+60,-Zw+330);s.add(p);
const c=new T.PerspectiveCamera();c.position.set(0,hc,D);c.updateMatrixWorld();const e=10;c.projectionMatrix.makePerspective(-800*e/D,800*e/D,(N-hc)*e/D,-hc*e/D,e,8000);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
window.rendra=async()=>{r.render(s,c);return r.domElement.toDataURL('image/png')};window.buid=1;
