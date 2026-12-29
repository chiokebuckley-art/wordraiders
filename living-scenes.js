export const extras={
 expand:'Grow larger.',contract:'Become smaller.',erode:'Wear away little by little.',levitate:'Rise and float in the air.',resilient:'Able to recover after a setback.',
 build:'Put parts together.',destroy:'Break something apart.',ignite:'Start a fire.',freeze:'Turn to ice.',deflect:'Change the direction of something moving.'
};
export const custom='rebuild unlock preview light boat sheep knight write their fragile ancient predict sails quickly because shelter thaw summit transport telescope aqueduct illuminate evaporate synthesize'.split(' ').concat(Object.keys(extras));
export function scene(canvas,w,pic,mode,action,stage,sentence){
 const c=canvas.getContext('2d'),im=new Image();
 if(pic)im.src=new URL('./word-pics/'+pic,import.meta.url);
 c.scale(1.5,1.5);
 function box(x,y,a,b,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}
 function dot(x,y,r,color,h=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()}
 function text(s,x,y,n,color='#fff'){c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+n+'px system-ui, "Apple Color Emoji","Noto Color Emoji"';c.fillText(s,x,y,560)}
 const icon=(s,x,y,n=88)=>text(s,x,y,n);
 const clamp=x=>Math.min(1,Math.max(0,x));
 function poly(color,...p){c.beginPath();c.fillStyle=color;for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
 function bridge(p){
  for(let x of [0,462]){
   box(x,180,138,130,'#564568');box(x,168,138,20,'#56cb89',8);
   for(let j=0;j<3;j++)box(x+16+j*39,195+j*16,19,110,'#413959',8)
  }
  for(let i=0;i<10;i++){
   const x=133+i*33,y=172-210*(1-clamp(p*2-i*.11));
   box(x,y,31,22,'#874a34',4);box(x,y,31,8,'#ffce79',3);
   if(i%3===0)box(x+10,y-36,10,42,'#ac683b',3)
  }
  icon('🧙',72+460*clamp((p-.98)*50),137,65)
 }
 function guardian(x,y,frozen){
  c.save();c.translate(x,y);
  const rock=frozen?'#85edff':'#8588a5';
  for(const s of [-1,1]){
   box(31*s-23,52,46,47,'#464666',9);box(69*s-20,-10,43,70,rock,12);box(69*s-25,27,50,43,'#545875',9)
  }
  box(-54,-24,108,95,rock,17);box(-47,-78,94,71,'#545875',15);box(-40,-75,80,54,rock,10);
  box(-31,-54,62,17,'#222844',6);for(let i of [-1,1])dot(i*16,-46,6,'#ffe667');
  poly('#293658',0,-8,29,19,0,54,-29,19);poly('#60f9ec',0,3,17,20,0,40,-17,20);c.restore()
 }
 return {draw(t){
  const p=clamp(t/2.1),a=clamp(t/1.18),s=Math.sin(t*3),u=t%4/4;
  c.clearRect(0,0,600,300);
  dot(487,56,32,'#ffebae');
  for(let i=0;i<6;i++){let x=i*130-70;poly('#6577af',x,226,x+86,67+i%3*28,x+185,226);poly('#a8c9df',x+61,114+i%3*28,x+86,67+i%3*28,x+112,110+i%3*28,x+82,97+i%3*28)}
  dot(80,230,260,'#297779',80);dot(505,238,240,'#1d606c',74);
  box(0,211,600,90,'#198ab5');
  for(let j=0;j<27;j++)box((j*131+t*18)%650-40,216+j*23%80,35,3,'#65cce4',2);
  if(mode===2){
   box(0,225,600,75,'#354166');guardian(454,125+s*3,action==='freeze'&&a>.6);
   icon('🧙',104,184,90);
   if(action==='deflect'){icon('🛡️',169,166,78);icon('☄️',400-225*(1-Math.abs(2*a-1)),146-125*Math.max(0,2*a-1),61)}
   else if(action)icon(action==='ignite'?'🔥':'❄️',137+320*a,150,52+50*a);
   else icon('☄️',375-220*u,148,58);
   return
  }
  if(mode>=3){
   const [size,color,subject,verb,speed,path,place]=sentence;
   const obj=()=>icon(place==='castle'?'🏰':place==='forest'?'🌲🌲':'🗼',300,171,143);
   if(path!=='behind')obj();
   icon(mode===3?['🥚','🐣','🐲','🐉','🐉🛡️','🐉👑'][stage]:subject==='bird'?'🐦':'🐉',mode===3?300:300+210*Math.sin(t*(speed==='quickly'?2:.74)),(path==='over'?61:165)+s*10,size==='tiny'?45:100);
   if(path==='behind')obj();return
  }
  switch(w){
   case 'build':case 'destroy':case 'rebuild':bridge(w==='destroy'?1-p:p);break;
   case 'unlock':icon(a<.8?'🔒':'🔓',325,157,150);icon('🔑',80+201*a,180,80);break;
   case 'preview':for(let j=0;j<10*p;j++)dot(100+j*42,230-j*14+16*Math.sin(j),8,'#ffe878');icon('🔭',115,166);break;
   case 'light':case 'illuminate':box(0,0,600,300,'rgba(4,9,28,'+(.98-.8*p)+')');dot(300,150,172*p,'#fff39a55');icon('💎',407,155,90*p+1);icon('🏮',235,135);break;
   case 'boat':case 'sails':case 'quickly':icon(w==='quickly'?'🚣':'⛵',70+455*(w==='quickly'?t%1.4/1.4:p),191+6*s);break;
   case 'sheep':for(let i=0;i<3;i++)icon('🐑',58+99*i+168*p,168+9*Math.sin(i+t*5),76);break;
   case 'knight':icon('🏰',436,133,169);icon('🛡️',70+283*p,181);break;
   case 'write':box(120,50,360,197,'#fff3d4',13);text('Dear Queen,'.slice(0,Math.ceil(p*11)),300,142,40,'#614022');icon('✍️',176+258*p,173,69);break;
   case 'their':for(let x of [213,387]){icon('🧒',x,174,114);icon('👑',x,32+88*p,79)}break;
   case 'fragile':if(p<.65)icon('🏺',300,50+220*p,95);else for(let j=0;j<12;j++){let x=300+(j-6)*(p-.65)*91;poly(j%2?'#c05434':'#ffa657',x,231,x+14,209-26*Math.sin(j)**2,x+27,233)}break;
   case 'ancient':icon('📜',300,150,210);text('2,000 years ago',300,155,22,'#5a3623');break;
   case 'predict':case 'shelter':case 'because':
    for(let i=0;i<5;i++)icon('☁️',70+i*113,36,89);
    if(p>.45)for(let j=0;j<55;j++)box(j*83%600,60+(j*47+t*193)%203,3,13,'#bcfaff');
    if(w==='because'){icon('⚓',262,159);icon('⛵',368,191)}
    else{icon('🧒',120+225*a,197);icon('☂️',345,129,143)}break;
   case 'freeze':case 'thaw':icon('🧊',300,185,1+155*(w==='thaw'?1-p:p));break;
   case 'summit':poly('#464261',60,300,301,58,541,300);icon('🚩',167+151*p,187-150*p,70);break;
   case 'transport':icon('🛒',100+365*p,188);icon('🪨',108+365*p,157,50);break;
   case 'telescope':box(0,0,600,300,'#191844bb');icon('🔭',203,179,137);icon('🪐',410,86,24+96*p);break;
   case 'aqueduct':for(let j=0;j<7;j++)box(60+j*67,146,24,99,'#ffca8d');box(43,117,455,39,'#ffdfa6');box(43,116,455*p,19,'#0ea9f5');icon('🌱',522,168,14+70*p);break;
   case 'evaporate':dot(300,254,148*(1-p),'#a0f8ff',19*(1-p));for(let j=0;j<18;j++)dot(173+j*15,249-p*(87+114*Math.sin(j)**2),4,'#c2f6ff');break;
   case 'synthesize':if(p<1){icon('📕',92+208*p,150);icon('📘',508-208*p,150)}else icon('📖',300,150,151);break;
   case 'expand':case 'contract':icon('🎈',300,148,45+180*(w==='expand'?p:1-p));break;
   case 'erode':box(0,106+103*p,260-92*p,195,'#975331',13);for(let j=0;j<14;j++)dot(260+185*p*Math.sin(j)**2,229+j*4,7,'#ba7545');break;
   case 'levitate':dot(300,240,52,'#11324966',11);icon('🧙',300,197-124*a+s*6);break;
   case 'resilient':c.save();c.translate(300,232);c.rotate(Math.sin(p*Math.PI)*.92);icon('🌳',0,-85,180);c.restore();break;
   case 'ignite':icon('🪵',300,201);icon('🔥',300,146,1+125*p);break;
   case 'deflect':icon('🛡️',320,164);icon('☄️',83+190*(1-Math.abs(2*p-1)),144-100*Math.max(0,2*p-1),60);break;
   default:
    if(im.naturalWidth){let h=245,wid=h*im.naturalWidth/im.naturalHeight;if(wid>510){h*=510/wid;wid=510}
     c.save();c.translate(300,150);c.scale(.78+.22*a,.78+.22*a);box(-wid/2-6,-h/2-6,wid+12,h+12,'#fff4cd',10);c.drawImage(im,-wid/2,-h/2,wid,h);c.restore()
    }else{
     box(25,80,550,140,'#102348df',22);
     const letters=Array.from(w),n=Math.min(58,484/letters.length);
     letters.forEach((l,j)=>text(l,300+(j-(letters.length-1)/2)*n,150-70*(1-clamp(2*a-j/letters.length)),n,'#ffe69b'))
    }
  }
 },ready(fn){im.onload=fn}}
}
