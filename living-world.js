// Reuse the game's pinned Three.js build. One renderer per visit.
import {C as Group,_t as Scene,at as Camera,t as Renderer,q as Mesh,X as Material,
 a as Box,Ct as Sphere,m as Cone,h as Cylinder,g as Sun,w as Sky} from './assets/three.module-B1V2uh7T.js';
export function world(canvas,words,count,stage,pet){
 const renderer=new Renderer({canvas,alpha:true,antialias:true});
 renderer.setSize(900,450,false);
 const scene=new Scene(),camera=new Camera(34,2,.1,100),sun=new Sun(0xffe6b4,2.1);
 sun.position.set(-4,8,6);scene.add(sun,new Sky(0xfffaff,0x9d86b5,2));
 const [size,color,subject,verb,speed,path,place]=words;
 const paint={red:0xfb494c,blue:0x3894ff,gold:0xffba22,green:0x15b991}[pet?"green":color];
 const group=(p,x=0,y=0,z=0)=>{const g=new Group();p.add(g);g.position.set(x,y,z);return g};
 const block=new Box(),ball=new Sphere(1,16,12),point=new Cone(1,1,8),tube=new Cylinder(1,1,1,12);
 const mats=new Map();
 function put(p,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new Material({color:c,flatShading:true}));
  const obj=new Mesh(geo,mats.get(c));obj.scale.set(w,h,d);obj.position.set(x,y,z);p.add(obj);return obj
 }
 const land=group(scene,0,-1.6);
 put(land,tube,0x385571,0,-.54,0,6,.86,3.1);
 put(land,tube,0x4cb893,0,-.1,0,6,.24,3.1);
 function pine(x,z,h){
  put(land,block,0x754235,x,.3,z,.17,.6,.17);
  for(let j=0;j<3;j++)put(land,point,[0x086b67,0x108474,0x36aa83][j],x,.55+j*h*.28,z,h*(.38-j*.06),h*.8,h*(.38-j*.06))
 }
 for(let i=0;i<8;i++)pine((i%2?1:-1)*(2.75+Math.floor(i/2)*.62),-1+Math.sin(i),1+i%3*.32);
 function tower(p,x,z,h){
  put(p,tube,0xffe0a1,x,h/2,z,.51,h,.51);put(p,tube,0xc68453,x,h-.1,z,.58,.18,.58);
  put(p,point,0x5954bc,x,h+.48,z,.72,1.2,.72);
  put(p,ball,0xffbd35,x,h+1.12,z,.1);
  put(p,block,0x20325a,x,h-.53,z+.51,.17,.38,.04)
 }
 const keep=group(land);
 if(place==='forest'){for(let j=-2;j<=2;j++)pine(j,0,2.8-Math.abs(j)*.5)}
 else {
  tower(keep,0,-.25,place==='tower'?2.7:2.25);
  if(place==='castle'){
   put(keep,block,0xffdfa8,0,.72,.12,2.7,1.44,1);
   for(let i=-3;i<=3;i++)put(keep,block,0xffdfa8,i*.4,1.56,.12,.22,.32,1);
   for(let j of [-1,1])tower(keep,1.3*j,.5,1.7);
   put(keep,block,0x613537,0,.44,.65,.62,.89,.12);put(keep,ball,0x613537,0,.87,.65,.31,.31,.07);
  }
 }
 for(let i=0;i<Math.min(12,Math.ceil(count/5));i++){
  const x=(i%2?1:-1)*(2.15+i%6*.46),z=1+Math.floor(i/6)*.66;
  put(land,block,0xffda91,x,.28,z,.54,.54,.48);put(land,point,0xe65949,x,.74,z,.51,.54,.51);
  put(land,block,0x34517a,x,.21,z+.25,.13,.34,.02)
 }
 const actor=group(scene),wings=[];
 const egg=pet&&!stage,bird=!pet&&subject==='bird';
 if(egg){
  put(actor,ball,0xfff0ba,0,0,0,.68,.9,.68);
  for(let i=0;i<9;i++)put(actor,ball,0x14bda5,.6*Math.cos(i*2),Math.sin(i)*.52,.6*Math.sin(i*2),.13)
 }else{
  put(actor,ball,paint,0,0,0,.74,.48,.42);
  put(actor,ball,0xffdf91,.17,-.14,.04,.58,.38,.4);
  put(actor,ball,paint,.63,.44,0,.49,.46,.47);
  if(bird)put(actor,point,0xff9f15,1.18,.41,0,.2,.43,.2).rotation.z=-1.57;
  else{
   put(actor,ball,paint,1,.29,0,.36,.23,.36);
   for(let i=0;i<6;i++)put(actor,ball,paint,-.57-i*.16,.024*i*i,0,.31-i*.033,.27-i*.035,.25-i*.032)
  }
  for(let s of [-1,1]){
   put(actor,ball,0xffffff,.81,.55,s*.37,.16,.2,.12);put(actor,ball,0x101635,.86,.55,s*.46,.093,.14,.052);
   put(actor,ball,0xffffff,.89,.61,s*.5,.03);
   if(!bird)put(actor,point,0xffc145,.41,.91,s*.24,.12,.43,.12).rotation.z=.42;
   const wing=group(actor,-.2,.23,.33*s);if(pet&&stage<3)wing.scale.setScalar(stage*.32);wings.push(wing);
   for(let i=0;i<3;i++)put(wing,ball,i===0?paint:0xffbf48,-.19*i,0,s*(.54-.08*i),.23,.08,.69-.08*i);
   put(actor,ball,0xffb324,.28,-.42,s*.24,.17,.14,.12)
  }
  if(pet&&stage>=4)put(actor,tube,0x8897cc,0,.06,0,.54,.44,.54).rotation.z=Math.PI/2;
  if(pet&&stage===5)for(let i=-1;i<=1;i++)put(actor,point,0xffcd28,.68+i*.16,1,0,.14,.4,.14)
 }
 let angle=.24;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))angle=Math.max(-.85,Math.min(.85,angle+e.movementX*.007))};
 return {draw(t){
  const u=t*(speed==='quickly'?1.9:.74),x=pet?0:4.55*Math.sin(u),over=path==='over';
  actor.scale.setScalar(pet?.85+stage*.1:size==='tiny'?.38:size==='enormous'?1:.68);
  actor.position.set(x,(pet?(stage<3?-.35:.36):over?2.82:path==="behind"?-.45:.4)+(verb==='bounces'?Math.abs(Math.sin(u*4))*.64:verb==='glides'?0:Math.sin(u*3)*.18),pet?2.5:over?0:path==='behind'?-1.7:2);
  actor.rotation.y=pet?-.55+Math.sin(t)*.3:Math.cos(u)>0?-.22:Math.PI+.22;
  wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(verb==='glides'?.18:Math.sin(u*7)*.74));
  camera.position.set(13*Math.sin(angle),3.85,13*Math.cos(angle));camera.lookAt(0,.65,0);renderer.render(scene,camera)
 },dispose(){for(const g of [ball,tube,point,block])g.dispose();mats.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()}}
}
