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
function oval(ctx,x,y,rx,ry,fill,a=0,b=Math.PI*2){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,a,b);ctx.fillStyle=fill;ctx.fill()}
function stroke(ctx,points,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
function steam(ctx,time,x,y,n=3){for(let i=0;i<n;i++)stroke(ctx,Array.from({length:12},(_,k)=>[x+i*38+Math.sin(k*.6+time*2.4+i)*11,y-k*11]),'#ffffff66',8)}
function smallCup(ctx,x,y,s,handle=true){if(handle){ctx.strokeStyle='#d9b574';ctx.lineWidth=9*s;ctx.beginPath();ctx.arc(x+62*s,y+2*s,24*s,-1.4,1.5);ctx.stroke()}oval(ctx,x,y-30*s,62*s,70*s+28*s,'#fbf6ea',0,Math.PI);oval(ctx,x,y-30*s,62*s,15*s,'#d9b574');oval(ctx,x,y-29*s,54*s,11*s,'#5b3b2b');for(const k of [-1,0,1])disc(ctx,x+k*27*s,y+8*s,7*s,'#a8323a')}
function cup(ctx,time){oval(ctx,-10,138,190,36,'#d9b574');oval(ctx,-10,132,176,30,'#fbf6ea');smallCup(ctx,-10,52,1.55,false);const drop=Math.abs(Math.sin(time*1.1))*12;ctx.strokeStyle='#d9b574';ctx.lineWidth=14;ctx.beginPath();ctx.arc(165,70+drop,37,-1.7,1.9);ctx.stroke();for(const [a,b] of [[118,20],[132,-12]])stroke(ctx,[[a,b],[a+24,b-14]],'#fff1c9',6);steam(ctx,time,-50,-35)}
function cabinet(ctx,time){box(ctx,-215,-195,430,385,12,'#5c3a26','#3b2417',6);box(ctx,-190,-170,380,225,5,'#c9a06b');for(const y of [-62,45])box(ctx,-190,y,380,10,2,'#5c3a26');for(let r=0;r<2;r++)for(let i=0;i<3;i++)smallCup(ctx,-125+i*118,-95+r*107,.62);for(const s of [-1,1]){box(ctx,s*100-85,78,170,92,6,'#7a4d30');disc(ctx,s*22,124,8,'#d9b574')}const shine=-170+((time*50)%290);stroke(ctx,[[shine,40],[shine+50,-155]],'#ffffff55',10);box(ctx,-5,-170,10,225,2,'#5c3a26')}
function teaGlass(ctx,time){box(ctx,-205,128,410,18,9,'#b9bcc2');oval(ctx,0,118,120,22,'#f3ead8');oval(ctx,0,113,98,15,'#a8323a');ctx.beginPath();ctx.moveTo(-62,-80);ctx.quadraticCurveTo(-55,-10,-38,10);ctx.quadraticCurveTo(-62,55,-42,108);ctx.lineTo(42,108);ctx.quadraticCurveTo(62,55,38,10);ctx.quadraticCurveTo(55,-10,62,-80);ctx.closePath();ctx.fillStyle='#b8441fdd';ctx.fill();ctx.strokeStyle='#ffffffaa';ctx.lineWidth=5;ctx.stroke();oval(ctx,0,-80,62,13,'#d9683a');box(ctx,130,92,34,26,4,'#fbf6ea');box(ctx,150,72,34,26,4,'#fffdf6');steam(ctx,time,-35,-98)}
function bread(ctx,time){ctx.save();ctx.rotate(-.13+Math.sin(time*1.4)*.03);for(const [x,y] of [[-30,48],[25,-50]]){oval(ctx,x,y,205,66,'#a9662c');oval(ctx,x,y-8,192,54,'#d1914a');for(let i=0;i<4;i++)stroke(ctx,[[x-120+i*72,y-38],[x-92+i*72,y+20]],'#f0cf94',13)}box(ctx,-105,-105,190,215,8,'#e9e3d4');for(let i=0;i<8;i++)box(ctx,-85,-80+i*22,i%3?150:95,7,2,'#8f8b84');ctx.restore();box(ctx,-215,138,430,18,6,'#7c4b2f')}
function notebook(ctx,time){ctx.save();ctx.rotate(-.05);box(ctx,-185,-165,370,330,12,'#2f4a6b');box(ctx,-165,-150,330,300,5,'#fbf3df');ctx.fillStyle='#a8323a88';ctx.fillRect(70,-150,4,300);for(let i=0;i<8;i++){ctx.fillStyle='#8fb7bd99';ctx.fillRect(-165,-88+i*30,330,3)}label(ctx,'VERESİYE',-40,-108,34,'#a8323a');for(let i=0;i<5;i++)stroke(ctx,Array.from({length:10},(_,k)=>[-140+k*(i%2?16:20),-72+i*30-(k%2)*9]),'#3d4763',4);label(ctx,'1 sakız',-65,100,36,'#2d3340');const p=(time*.7)%1;ctx.restore();ctx.save();ctx.translate(20+p*50,90+Math.sin(time*9)*4);ctx.rotate(.6);box(ctx,-8,-130,16,112,3,'#e0b04f');shape(ctx,[[-8,-18],[8,-18],[0,4]],'#3f2a1e');ctx.restore()}
function radio(ctx,time){stroke(ctx,[[150,-110],[215,-222]],'#b9bcc2',7);box(ctx,-235,-112,470,270,22,'#39404e','#9aa6b8',5);box(ctx,-125,-148,250,40,18,null,'#9aa6b8',10);for(const s of [-1,1]){disc(ctx,s*155,55,66,'#20242d','#9aa6b8',4);disc(ctx,s*155,55,38+Math.sin(time*11)*4,'#4b5466');disc(ctx,s*155,55,13,'#9aa6b8')}box(ctx,-210,-88,420,42,6,'#f0d9a0');for(let i=0;i<14;i++)ctx.fillRect(-190+i*29,-80,3,i%3?12:22);ctx.fillStyle='#a8323a';ctx.fillRect(-150+(Math.sin(time*.5)+1)*145,-88,6,42);box(ctx,-76,-22,152,104,8,'#20242d');for(const x of [-34,34]){disc(ctx,x,28,20,'#efe3cf');ctx.save();ctx.translate(x,28);ctx.rotate(time*2.4);ctx.fillStyle='#20242d';ctx.fillRect(-3,-15,6,30);ctx.restore()}for(let i=0;i<5;i++)box(ctx,-76+i*31,102,27,30+(i===1?6:0),4,i===1?'#c9343d':'#d5d9df');if(Math.sin(time*5)>0)disc(ctx,0,-5,7,'#ff5a50')}
function stove(ctx,time){box(ctx,25,-225,46,150,4,'#4a4f58');box(ctx,25,-225,210,44,6,'#4a4f58');box(ctx,-150,-85,300,32,8,'#5b616c');box(ctx,-130,-55,260,205,16,'#31353d','#1f2228',4);for(const s of [-1,1])box(ctx,s*100-12,145,24,48,5,'#1f2228');box(ctx,-82,-25,164,112,10,'#15171b');for(let i=0;i<5;i++){const h=52+Math.sin(time*8+i*1.9)*17,x=-58+i*29;shape(ctx,[[x-19,80],[x,80-h],[x+19,80]],i%2?'#f0a53a':'#e0602c')}for(let i=0;i<4;i++)box(ctx,-62+i*36,-25,9,112,2,'#31353d');box(ctx,-82,104,164,22,5,'#5b616c');oval(ctx,-60,-105,48,34,'#b8433f');box(ctx,-74,-148,28,14,5,'#3f2a1e');stroke(ctx,[[-18,-108],[8,-128]],'#b8433f',13);box(ctx,160,120,80,24,10,'#8b5a35');box(ctx,172,150,80,24,10,'#a06a44')}
function blackboard(ctx,time){box(ctx,-235,-165,470,300,8,'#7c4b2f');box(ctx,-215,-146,430,262,3,'#27483c');label(ctx,'Ali ata bak.',-20,-70,50,'#f3ead8');label(ctx,'12 + 7 = 19',-20,10,46,'#e8d9a8');const n=Math.floor((time*6)%18)+2;stroke(ctx,Array.from({length:n},(_,i)=>[-160+i*18,70-(i%2)*16]),'#f3ead8',5);box(ctx,-150,128,300,15,4,'#5c3a26');box(ctx,-40,118,42,10,3,'#fbf6ea');box(ctx,60,112,72,17,4,'#a8323a')}
function candle(ctx,time){const f=Math.sin(time*9)*6;ctx.save();ctx.globalAlpha*=.2;disc(ctx,0,-125,150+f*2,'#ffd27a');disc(ctx,0,-125,90+f,'#ffe3a5');ctx.restore();oval(ctx,0,158,130,26,'#f3ead8');oval(ctx,0,152,98,16,'#a8323a');box(ctx,-32,-55,64,210,10,'#f6edd8');box(ctx,-32,-55,20,70,9,'#e3d6b8');box(ctx,14,-52,16,112,8,'#fffaf0');stroke(ctx,[[0,-55],[2,-78]],'#3f2a1e',6);ctx.beginPath();ctx.moveTo(0,-172-f);ctx.quadraticCurveTo(38+f,-102,0,-70);ctx.quadraticCurveTo(-36+f,-102,0,-172-f);ctx.fillStyle='#f6a02f';ctx.fill();oval(ctx,1,-92,11,20,'#fff1b8')}
function nightWindow(ctx,time){box(ctx,-190,-190,380,350,8,'#f0e6d2','#8b5a35',8);box(ctx,-165,-165,330,300,3,'#16243d');disc(ctx,100,-105,29,'#f6e7b4');for(let i=0;i<7;i++)disc(ctx,-140+(i*67)%290,-145+(i*41)%90,3,'#fff8d8');box(ctx,-120,-45,150,180,2,'#2b3b57');box(ctx,45,0,105,135,2,'#24324b');for(let r=0;r<3;r++)for(let c=0;c<3;c++)box(ctx,-104+c*45,-28+r*52,28,32,2,Math.sin(time*.8+r*2+c)>.55?'#f2c879':'#17223a');box(ctx,-6,-165,12,300,1,'#f0e6d2');for(const s of [-1,1])shape(ctx,[[s*185,-185],[s*80,-185],[s*135,-20],[s*(165+Math.sin(time)*5),155],[s*190,155]],'#b8433fdd');box(ctx,-205,155,410,22,5,'#8b5a35');box(ctx,-215,-205,430,17,6,'#8b5a35')}
function school(ctx,time){for(let i=0;i<4;i++){const k=(time*.35+i*.25)%1;ctx.save();ctx.globalAlpha*=.55*(1-k);disc(ctx,112+k*55,-185-k*85,17+k*27,'#dfe3e8');ctx.restore()}box(ctx,90,-180,42,85,3,'#7d4038');shape(ctx,[[-225,-45],[0,-155],[225,-45]],'#98443b');box(ctx,-200,-48,400,205,3,'#ead9b4');for(const x of [-150,82]){box(ctx,x,0,70,72,3,'#5b7f93','#fffaf0',6);ctx.fillStyle='#fffaf0';ctx.fillRect(x+32,0,6,72)}box(ctx,-40,28,80,130,4,'#6f4528');disc(ctx,24,96,6,'#d9b574');box(ctx,-62,-22,124,34,4,'#f3ead8','#6f4528');label(ctx,'İLKOKUL',0,3,23,'#3f2a1e');stroke(ctx,[[-228,160],[-228,-150]],'#b9bcc2',7);const wave=Math.sin(time*3)*7;shape(ctx,[[-225,-150],[-150,-145+wave],[-150,-95+wave],[-225,-100]],'#c9343d');box(ctx,-245,155,490,18,9,'#f4f7fa')}
function ballAt(ctx,x,y,r,a,base='#f6f1e6',patch='#2d3340'){ctx.save();ctx.translate(x,y);ctx.rotate(a);disc(ctx,0,0,r,base,'#1f222888',3);const pent=(px,py,s)=>shape(ctx,Array.from({length:5},(_,i)=>[px+Math.cos(i*1.257-1.57)*s,py+Math.sin(i*1.257-1.57)*s]),patch);pent(0,0,r*.34);for(let i=0;i<5;i++){const t=i*1.257-1.57;stroke(ctx,[[Math.cos(t)*r*.34,Math.sin(t)*r*.34],[Math.cos(t)*r*.72,Math.sin(t)*r*.72]],patch,3);pent(Math.cos(t)*r*.8,Math.sin(t)*r*.8,r*.16)}ctx.restore()}
function gardenWall(ctx){for(let r=0;r<3;r++)for(let i=-1;i<6;i++){const x=Math.max(-245,-245+i*88+(r%2)*44),e=Math.min(245,-245+(i+1)*88+(r%2)*44);if(e-x>12)box(ctx,x,70+r*36,e-x-5,31,4,(i+r)%2?'#a65d43':'#b56b4e')}box(ctx,-252,54,504,18,5,'#d8cdb9')}
function ball(ctx,time){gardenWall(ctx);const h=Math.abs(Math.sin(time*2.3));ballAt(ctx,0,-28-h*85,76,time*1.5)}
function oldBalls(ctx,time){const c=[['#f6f1e6','#2d3340'],['#d7653f','#7d2f22'],['#e0b04f','#6f4528'],['#6f9a6a','#2f4a35'],['#8fb7bd','#2f4a6b'],['#f6f1e6','#a8323a']];box(ctx,-240,142,480,14,7,'#00000033');[[-160,80],[-54,80],[52,80],[158,80],[-107,-10],[-1,-10],[105,-10],[-54,-100],[52,-100]].forEach(([x,y],i)=>ballAt(ctx,x,y+(i>6?Math.sin(time*3+i)*5:0),55,i+Math.sin(time+i)*.15,...c[i%6]))}
function dog(ctx,time){const wag=Math.sin(time*9)*.35;oval(ctx,0,172,190,18,'#00000033');ctx.save();ctx.translate(-118,55);ctx.rotate(-.7+wag);box(ctx,-95,-14,105,28,14,'#a06a3c');ctx.restore();for(const x of [-95,-50,60,100])box(ctx,x,80,34,92,15,'#8f5c33');box(ctx,-130,0,260,118,56,'#b67a47');oval(ctx,-20,38,62,38,'#f0dfc4');const nod=Math.sin(time*2)*5;ctx.save();ctx.translate(118,-50+nod);box(ctx,-62,-60,128,122,50,'#b67a47');box(ctx,18,-5,86,60,27,'#f0dfc4');oval(ctx,92,8,15,12,'#2a211c');disc(ctx,20,-20,9,'#2a211c');oval(ctx,-46,-8,24,54,'#7d4f2b');oval(ctx,62,58,13,19+Math.sin(time*9)*5,'#d7737a');ctx.restore();box(ctx,70,12,82,18,8,'#c9343d');disc(ctx,112,36,11,'#e0b04f')}
function filmCamera(ctx,time){ctx.strokeStyle='#4a2d1b';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(-200,-50);ctx.quadraticCurveTo(-250,210,0,186);ctx.quadraticCurveTo(250,210,200,-50);ctx.stroke();box(ctx,-205,-95,410,225,24,'#24272e');box(ctx,-205,-95,410,66,20,'#b9bcc2');box(ctx,-62,-135,124,52,10,'#9da2aa');box(ctx,-34,-122,68,30,5,'#16243d');box(ctx,-172,-118,60,26,7,'#7d828b');box(ctx,112,-112,46,20,7,'#c9343d');box(ctx,122,-75,60,34,5,Math.sin(time*2.1)>.93?'#ffffff':'#f0e6c4');disc(ctx,0,42,88,'#3a3f49','#9da2aa',7);disc(ctx,0,42,60,'#14171d');disc(ctx,0,42,39,'#2f4a6b');disc(ctx,-15,26,11,'#ffffffaa');label(ctx,'36',-150,20,40,'#e0b04f');if(Math.sin(time*2.1)>.93){ctx.save();ctx.globalAlpha*=.45;disc(ctx,152,-58,105,'#fffbe0');ctx.restore()}}
function photo(ctx,time){ctx.save();ctx.rotate(-.06+Math.sin(time*.9)*.025);box(ctx,-205,-165,410,320,5,'#fbf3df');box(ctx,-180,-140,360,245,2,'#d8b684');box(ctx,-180,30,360,75,1,'#a88556');disc(ctx,125,-95,24,'#f3dfb4');[[-120,1.05,'#7c5a3a'],[-45,1.15,'#5d4630'],[35,.72,'#8b5a35'],[105,1,'#6d5138']].forEach(([x,s,c],i)=>{const y=45-60*s;box(ctx,x-30*s,y+22*s,60*s,105*s,19,c);disc(ctx,x,y,25*s,'#ecc79d');ctx.beginPath();ctx.arc(x,y-4*s,26*s,Math.PI,Math.PI*2);ctx.fillStyle='#3f2a1e';ctx.fill();ctx.beginPath();ctx.arc(x,y+4*s,10*s,.2,2.9);ctx.strokeStyle='#7d3b2f';ctx.lineWidth=3;ctx.stroke()});label(ctx,'Yaz 1991',0,142,26,'#8a7f75');ctx.restore()}
function holidayShoes(ctx,time){box(ctx,-215,55,430,110,8,'#a8323a');box(ctx,-228,34,456,32,6,'#c9474c');label(ctx,'KUNDURA',0,126,38,'#f3ead8');for(const [x,y] of [[-112,10],[92,4]]){ctx.beginPath();ctx.moveTo(x-92,y);ctx.lineTo(x-88,y-92);ctx.quadraticCurveTo(x-45,y-72,x-8,y-82);ctx.quadraticCurveTo(x+20,y-40,x+80,y-36);ctx.quadraticCurveTo(x+118,y-22,x+106,y);ctx.closePath();ctx.fillStyle='#191b22';ctx.fill();box(ctx,x-94,y-2,202,15,5,'#4a2d1b');stroke(ctx,[[x+36,y-31],[x+80,y-25]],'#ffffffaa',7);for(let i=0;i<3;i++)stroke(ctx,[[x-10+i*15,y-72+i*14],[x+8+i*15,y-82+i*14]],'#f3ead8',5);}const a=Math.abs(Math.sin(time*2.4))*17;for(const [x,y] of [[-20,-122],[190,-100]]){stroke(ctx,[[x-a,y],[x+a,y]],'#fff1b8',6);stroke(ctx,[[x,y-a],[x,y+a]],'#fff1b8',6)}}
function quiltBed(ctx,time){const b=Math.sin(time*1.6)*7;for(const x of [-225,205])box(ctx,x,x<0?-130:-60,22,x<0?300:230,9,'#c9a566');for(let i=0;i<4;i++)box(ctx,-225,-105+i*34,12,20,4,'#c9a566');box(ctx,-210,70,420,50,10,'#f3ead8');box(ctx,-195,-5,125,80,26,'#fffaf0');disc(ctx,-120,-5,39,'#ecc79d');ctx.beginPath();ctx.arc(-122,-13,40,Math.PI*.95,Math.PI*2);ctx.fillStyle='#3f2a1e';ctx.fill();disc(ctx,-106,0,5,'#2a211c');disc(ctx,-133,0,5,'#2a211c');box(ctx,-85,-28-b,290,140+b,36,'#a8323a');for(let i=0;i<4;i++)for(let r=0;r<2;r++){const x=-43+i*66,y=10+r*56-b/2;shape(ctx,[[x,y-22],[x+26,y],[x,y+22],[x-26,y]],r?'#e0b04f':'#f3ead8')}}
function candy(ctx,time){oval(ctx,0,112,165,64,'#8fb7bdaa',0,Math.PI);oval(ctx,0,112,165,30,'#cfe3e6');const c=['#c9343d','#e0b04f','#6f9a6a','#8f6fb0','#d7653f'];[[-100,92],[-48,98],[5,94],[60,98],[108,92],[-72,52],[-18,55],[36,52],[84,56],[-42,14],[14,10],[56,18]].forEach(([x,y],i)=>{ctx.save();ctx.translate(x,y+(i>8?Math.sin(time*3+i)*5:0));ctx.rotate(i*.7);shape(ctx,[[-44,-15],[-20,0],[-44,15]],c[i%5]);shape(ctx,[[44,-15],[20,0],[44,15]],c[i%5]);oval(ctx,0,0,27,19,c[i%5]);stroke(ctx,[[-8,-10],[4,-12]],'#ffffffaa',5);ctx.restore()});box(ctx,-40,170,80,15,7,'#cfe3e6')}
// Sıra önemlidir: daha özel anahtar kelimeler önce gelir. Tam sözcük başı aranır ("kapı" ≠ "kapanış").
const start='(?<![\\p{L}\\p{N}])';
const PROPS=[
 ['cabinet','büfe',cabinet],
 ['cup','fincan',cup],
 ['teaGlass','ince belli',teaGlass],
 ['notebook','(?:veresiye |bakkal )?defter',notebook],
 ['radio','radyo|kasetçalar',radio],
 ['stove','soba',stove],
 ['blackboard','kara ?tahta|tebeşir',blackboard],
 ['candle','mum(?![\\p{L}])|mumu',candle],
 ['school','köy okulu|ilkokul',school],
 ['oldBalls','eski toplar',oldBalls],
 ['ball','futbol topu',ball],
 ['dog','köpek',dog],
 ['filmCamera','filmli fotoğraf|36 poz',filmCamera],
 ['photo','eski fotoğraf|fotoğraf albümü|fotoğraf$',photo],
 ['holidayShoes','bayramlık',holidayShoes],
 ['quiltBed','yün yorgan',quiltBed],
 ['candy','bayram şekeri',candy],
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
 ['bread','ekmek',bread],
 ['nightWindow','pencere',nightWindow],
 ['door','kapı(?!l|n[ıi]ş)|zil(?![\\p{L}])|eşik|apartman',door]
].map(([name,words,draw])=>({name,test:new RegExp(start+'(?:'+words+')','u'),draw}));
const MODERN=/akıllı telefon|cep telefonu|smartphone|uygulama|bildirim/u;
export function retroProp(text){const s=String(text).toLocaleLowerCase('tr');const found=PROPS.find(p=>p.test.test(s));return found&&!(found.name==='rotaryPhone'&&MODERN.test(s))?found:null}
export const OUTDOOR=new Set(['ball','oldBalls','dog','school']);
export const RETRO_PROPS=PROPS.map(p=>p.name);
