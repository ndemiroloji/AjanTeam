// 80'ler ve 90'lar Türkiye'si için sahne nesneleri. Her çizim 0,0 merkezli, yaklaşık 480×380 alana sığar.
function box(ctx,x,y,w,h,r,fill,stroke,width=3){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function disc(ctx,x,y,r,fill,stroke,width=3){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function shape(ctx,points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function label(ctx,text,x,y,size,fill){ctx.textAlign='center';ctx.font=`800 ${size}px Arial`;ctx.fillStyle=fill;ctx.fillText(text,x,y);ctx.textAlign='left'}

function rotaryPhone(ctx,time){
 const ring=Math.sin(time*26)*(Math.sin(time*2.2)>0?1:0);
 shape(ctx,[[-175,165],[-125,-35],[125,-35],[175,165]],'#a8323a');box(ctx,-190,150,380,34,14,'#82242c');
 box(ctx,-95,-72,34,48,8,'#82242c');box(ctx,61,-72,34,48,8,'#82242c');
 disc(ctx,0,62,82,'#efe3cf','#6d1d24',5);
 const turn=Math.max(0,Math.sin(time*1.3))*1.5;ctx.save();ctx.translate(0,62);ctx.rotate(turn);
 for(let i=0;i<10;i++){const a=-.9-i*.5;disc(ctx,Math.cos(a)*57,Math.sin(a)*57,11,'#4b3a35')}
 ctx.restore();disc(ctx,0,62,27,'#c9a566');
 ctx.save();ctx.translate(ring*4,-98-Math.abs(ring)*7);ctx.rotate(ring*.035);box(ctx,-165,-22,330,40,20,'#bd3b44');box(ctx,-185,-30,84,68,24,'#a8323a');box(ctx,101,-30,84,68,24,'#a8323a');ctx.restore();
 ctx.strokeStyle='#82242c';ctx.lineWidth=7;ctx.beginPath();for(let i=0;i<=24;i++){const x=-180-Math.sin(i*1.6)*13,y=-50+i*9;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
}
function door(ctx,time){
 const open=.5+Math.sin(time*.8)*.5,w=210-open*62;
 box(ctx,-135,-195,270,385,8,'#4a3326');box(ctx,-108,-170,216,360,3,'#f2c879');
 ctx.fillStyle='#fbe7b5';ctx.globalAlpha*=.55;shape(ctx,[[-108+w,-170],[108,-170],[108,190],[-108+w,190]],'#fff1c9');ctx.globalAlpha/=.55;
 shape(ctx,[[-108,-170],[-108+w,-170+open*20],[-108+w,190-open*6],[-108,190]],'#8b5a35');
 for(const y of [-140,-25])shape(ctx,[[-88,y],[-124+w,y+open*13],[-124+w,y+92+open*6],[-88,y+92]],'#6f4528');
 disc(ctx,-128+w,92,10,'#e0b75c');box(ctx,-62,-205,124,32,6,'#f0e6d2','#4a3326');label(ctx,'No: 19',0,-181,22,'#4a3326');
 box(ctx,-130,188,260,20,7,'#87504a');
}
function shopWindow(ctx,time){
 box(ctx,-235,-120,470,300,8,'#5b3b2b');box(ctx,-215,-60,430,215,4,'#f6dfa4');
 for(let i=0;i<8;i++)shape(ctx,[[-245+i*61.25,-170],[-245+(i+1)*61.25,-170],[-252+(i+1)*63,-82],[-252+i*63,-82]],i%2?'#f3ead8':'#b8433f');
 for(let i=0;i<8;i++)disc(ctx,-220+i*63,-82,31,i%2?'#f3ead8':'#b8433f');
 box(ctx,-205,70,410,12,3,'#8a5a3a');
 ctx.save();ctx.translate(-118,12);ctx.rotate(Math.sin(time*1.1)*.04);box(ctx,-42,-28,84,84,8,'#3f6f86');box(ctx,-28,-58,56,42,20,'#3f6f86');disc(ctx,0,12,18,'#f3ead8');ctx.restore();
 disc(ctx,18,28,38,'#d7653f');ctx.strokeStyle='#f3ead8';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-20,28);ctx.lineTo(56,28);ctx.moveTo(18,-10);ctx.lineTo(18,66);ctx.stroke();
 box(ctx,92,-8,94,74,8,'#c7924a');box(ctx,104,4,48,50,5,'#6f8f74');disc(ctx,169,18,7,'#4a3326');disc(ctx,169,40,7,'#4a3326');
 ctx.strokeStyle='#ffffff88';ctx.lineWidth=9;const shine=-170+((time*55)%330);ctx.beginPath();ctx.moveTo(shine,140);ctx.lineTo(shine+45,-45);ctx.stroke();
}
function grocery(ctx,time){
 box(ctx,-230,-185,460,175,8,'#6a4630');
 for(const y of [-102,-22])box(ctx,-218,y,436,10,2,'#3f2a1e');
 const jars=['#c94f43','#e0b04f','#6f9a6a','#e7dcc6','#4f7f98','#c77f43'];
 for(let row=0;row<2;row++)for(let i=0;i<7;i++){const x=-206+i*60,y=row?-80:-160;box(ctx,x,y,42,56,7,jars[(i+row*2)%6]);box(ctx,x+5,y-7,32,11,3,'#efe3cf')}
 box(ctx,-245,40,490,145,10,'#8f5f3c');box(ctx,-252,22,504,28,7,'#b57c50');
 for(let i=0;i<5;i++)box(ctx,-228+i*94,66,80,98,4,'#7b4f31');
 const tilt=Math.sin(time*1.5)*.09;ctx.save();ctx.translate(-95,-24);box(ctx,-8,-38,16,84,3,'#c9a566');ctx.rotate(tilt);ctx.strokeStyle='#c9a566';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-76,-36);ctx.lineTo(76,-36);ctx.stroke();for(const s of [-1,1]){shape(ctx,[[s*76-34,-4],[s*76+34,-4],[s*76+22,12],[s*76-22,12]],'#e3c27c');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s*76,-36);ctx.lineTo(s*76-30,-4);ctx.moveTo(s*76,-36);ctx.lineTo(s*76+30,-4);ctx.stroke()}ctx.restore();
 box(ctx,70,-28,120,52,5,'#f3ead8','#3f2a1e');label(ctx,'VERESİYE',130,-4,21,'#a8323a');ctx.fillStyle='#8a7f75';ctx.fillRect(84,6,92,4);
}
function tubeTV(ctx,time){
 ctx.strokeStyle='#b9bcc2';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-10,-140);ctx.lineTo(-82,-222);ctx.moveTo(10,-140);ctx.lineTo(92,-215);ctx.stroke();
 box(ctx,-225,-142,450,300,26,'#7a4d30','#4a2d1b',5);box(ctx,-200,-118,300,250,34,'#211d1c');
 const glow=.75+Math.sin(time*9)*.08;ctx.save();ctx.globalAlpha*=glow;box(ctx,-184,-102,268,218,42,'#8fb7bd');ctx.restore();
 ctx.fillStyle='#2f4a52';const walk=-120+((time*34)%170);disc(ctx,walk,-8,20,'#2f4a52');box(ctx,walk-19,14,38,58,12,'#2f4a52');ctx.fillRect(-170,76,240,7);
 ctx.fillStyle='#ffffff2e';for(let i=0;i<9;i++)ctx.fillRect(-180,-92+i*23+((time*18)%23),260,3);
 for(const [y,a] of [[-82,time*.5],[-18,1.2]]){disc(ctx,160,y,25,'#c9a566','#4a2d1b');ctx.save();ctx.translate(160,y);ctx.rotate(a);ctx.fillStyle='#4a2d1b';ctx.fillRect(-3,-21,6,21);ctx.restore()}
 ctx.fillStyle='#4a2d1b';for(let i=0;i<6;i++)ctx.fillRect(130,36+i*14,62,6);
 for(const s of [-1,1])shape(ctx,[[s*150-12,158],[s*150+12,158],[s*168+8,200],[s*168-8,200]],'#4a2d1b');
}
function cassette(ctx,time){
 box(ctx,-190,-120,380,240,20,'#2d3340','#9aa6b8',4);box(ctx,-165,-98,330,138,10,'#efe3cf');ctx.fillStyle='#b8433f';ctx.fillRect(-165,-58,330,14);label(ctx,'KARIŞIK 1989',0,-68,27,'#2d3340');
 box(ctx,-110,-32,220,62,30,'#2d3340');for(const x of [-70,70]){disc(ctx,x,-1,25,'#f3ead8');ctx.save();ctx.translate(x,-1);ctx.rotate(time*2.4);ctx.fillStyle='#2d3340';for(let i=0;i<3;i++){ctx.rotate(Math.PI*2/3);ctx.fillRect(-4,8,8,14)}ctx.restore()}
 shape(ctx,[[-115,120],[-95,62],[95,62],[115,120]],'#414a5b');
}
function letter(ctx,time){
 const lift=Math.sin(time*1.2)*10;box(ctx,-190,-90,380,240,8,'#d9c39a');ctx.save();ctx.translate(0,-38-lift);box(ctx,-150,-125,300,210,5,'#fbf3df');ctx.fillStyle='#7c7f95';for(let i=0;i<6;i++)ctx.fillRect(-122,-94+i*27,i%3===2?150:242,5);ctx.restore();
 shape(ctx,[[-190,-20],[0,82],[190,-20],[190,150],[-190,150]],'#ead6ac');shape(ctx,[[-190,150],[0,42],[190,150]],'#e0c898');box(ctx,118,82,52,50,3,'#a8323a','#f3ead8');label(ctx,'PTT',144,114,18,'#f3ead8');
}
function lacePhone(ctx,time){
 box(ctx,-215,150,430,26,8,'#6f4528');for(const x of [-185,165])box(ctx,x,172,20,62,4,'#55331d');
 rotaryPhone(ctx,time*.12);
 ctx.fillStyle='#fbf6ea';ctx.beginPath();ctx.moveTo(-150,-128);ctx.quadraticCurveTo(0,-160,150,-128);ctx.lineTo(128,-20);for(let i=0;i<8;i++){const x=128-i*32;ctx.quadraticCurveTo(x-16,18+(i%2)*14,x-32,-20)}ctx.closePath();ctx.fill();
 for(let r=0;r<2;r++)for(let i=0;i<6;i++)disc(ctx,-100+i*40,-98+r*44,9,'#d9ccb4');
}
function soup(ctx,time){
 box(ctx,-245,110,490,30,8,'#8b5a35');for(let i=0;i<10;i++)box(ctx,-245+i*49,110,49,52,2,i%2?'#f3ead8':'#b8433f');
 ctx.fillStyle='#f3ead8';ctx.beginPath();ctx.ellipse(-20,15,150,100,0,0,Math.PI);ctx.fill();box(ctx,-75,100,110,16,6,'#d9ccb4');
 ctx.fillStyle='#d9ccb4';ctx.beginPath();ctx.ellipse(-20,15,150,34,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d2733a';ctx.beginPath();ctx.ellipse(-20,18,130,25,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#b9bcc2';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(60,15);ctx.lineTo(170,-85);ctx.stroke();
 ctx.strokeStyle='#ffffff66';ctx.lineWidth=9;for(let i=0;i<3;i++){ctx.beginPath();for(let k=0;k<=12;k++){const x=-80+i*55+Math.sin(k*.6+time*2.4+i)*13,y=-20-k*12;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
 shape(ctx,[[165,110],[238,110],[225,48],[178,48]],'#c9874a');
}
function slippers(ctx,time){
 box(ctx,-230,110,460,55,10,'#7c4b2f');for(let i=0;i<9;i++)box(ctx,-215+i*50,122,28,30,3,'#a06a44');
 for(const side of [-1,1]){const hop=Math.max(0,Math.sin(time*3+side))*18;ctx.save();ctx.translate(side*95,40-hop);ctx.rotate(side*-.16);ctx.fillStyle='#4a2d1b';ctx.beginPath();ctx.ellipse(0,20,55,105,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9b574';ctx.beginPath();ctx.ellipse(0,18,43,90,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a8323a';ctx.beginPath();ctx.ellipse(0,-32,62,62,0,Math.PI*.95,Math.PI*2.05);ctx.lineTo(58,2);ctx.lineTo(-58,2);ctx.closePath();ctx.fill();disc(ctx,0,-48,15,'#f3ead8');ctx.restore()}
}
function calendar(ctx,time){
 box(ctx,-135,-185,270,360,10,'#efe3cf','#6f4528',6);box(ctx,-135,-185,270,74,10,'#a8323a');label(ctx,'YILLAR',0,-134,40,'#f3ead8');
 const step=time*1.1,year=1984+Math.floor(step)%12,turn=step%1;label(ctx,String(year),0,50,92,'#3f2a1e');
 for(let i=0;i<5;i++)box(ctx,-100+i*43,100,30,24,3,'#d9c39a');
 ctx.save();ctx.globalAlpha*=1-turn;ctx.translate(turn*150,turn*130);ctx.rotate(turn*.9);box(ctx,-118,-100,236,255,5,'#fbf3df');label(ctx,String(1984+(Math.floor(step)+11)%12),0,50,92,'#3f2a1e');ctx.restore();disc(ctx,0,-198,11,'#b9bcc2');
}
// Sıra önemlidir: daha özel anahtar kelimeler önce gelir. Tam sözcük başı aranır ("kapı" ≠ "kapanış").
const start='(?<![\\p{L}\\p{N}])';
const PROPS=[
 ['lacePhone','dantel',lacePhone],
 ['soup','çorba|sofra|kaşık',soup],
 ['slippers','terlik|ayakkabı',slippers],
 ['calendar','takvim|yıllar geç',calendar],
 ['tubeTV','televizyon|tv(?![\\p{L}])|ekran başı|dizi izle|haber bülteni',tubeTV],
 ['grocery','bakkal|veresiye|tezgâh|tezgah|kasiyer|terazi',grocery],
 ['shopWindow','vitrin|dükkân|dükkan|mağaza|oyuncakçı|çarşı',shopWindow],
 ['cassette','kaset|walkman|teyp|plak',cassette],
 ['letter','mektup|zarf|postacı|telgraf|kartpostal',letter],
 ['rotaryPhone','telefon|ahize|jeton|çevirmeli',rotaryPhone],
 ['door','kapı(?!l|n[ıi]ş)|zil(?![\\p{L}])|eşik|apartman',door]
].map(([name,words,draw])=>({name,test:new RegExp(start+'(?:'+words+')','u'),draw}));
const MODERN=/akıllı telefon|cep telefonu|smartphone|uygulama|bildirim/u;
export function retroProp(text){const s=String(text).toLocaleLowerCase('tr');const found=PROPS.find(p=>p.test.test(s));return found&&!(found.name==='rotaryPhone'&&MODERN.test(s))?found:null}
export const RETRO_PROPS=PROPS.map(p=>p.name);
