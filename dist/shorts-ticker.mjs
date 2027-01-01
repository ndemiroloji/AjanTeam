// Kayıt sırasında kareleri işçi sürecin saati yürütür: sekme arkada kalınca requestAnimationFrame durur, bu durmaz.
if(typeof document==='undefined'&&typeof postMessage==='function')setInterval(()=>postMessage(0),1000/30);
