// Metni ses modelinin okuyabileceği biçime getirir: sayılar, saatler, yüzdeler ve kısaltmalar yazıya çevrilir,
// inceltme işareti gereken sözcükler düzeltilir. Kurallar Enpe AI TTS'in yayımladığı örnekten uyarlandı (Apache-2.0).
const ONES=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],TENS=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
const HATS='hârika hikâye rüzgâr kâğıt mekân imkân kâmil kâtip kâbus dükkân zekâ lâzım ahlâk istiklâl inkâr hâkim mahkûm malûm sükûnet şâhane'.split(' ');
const plain=w=>w.replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u'),HAT=new Map(HATS.map(w=>[plain(w),w]));
// Ek almış biçimler de tanınır: hikayesi, dükkandan, rüzgarı.
const HAT_RE=new RegExp(`(?<!\\p{L})(${[...HAT.keys()].join('|')})(?=(?:s?[ıiuü]|l[ae](?:r\\p{L}*)?|n?[ıiuü]n\\p{L}*|[dt][ae]n?|n[dt]?[ae]n?|y?[ae]|m\\p{L}*|c[ıiuü]\\p{L}*|l[ıiuü]\\p{L}*|s[ıiuü]z\\p{L}*|s[ıiuü]n\\p{L}*|y?d[ıiuü]\\p{L}*)?(?!\\p{L}))`,'gu');
const SHORT={dr:'doktor',prof:'profesör',doç:'doçent',av:'avukat',vb:'ve benzeri',vs:'vesaire',örn:'örneğin'};
const below=n=>[n>=200?ONES[Math.floor(n/100)]+' yüz':n>=100?'yüz':'',TENS[Math.floor(n%100/10)],ONES[n%10]].filter(Boolean).join(' ');
export function numberWords(n){if(!n)return 'sıfır';const out=[];for(const [size,name] of [[1e9,'milyar'],[1e6,'milyon'],[1e3,'bin'],[1,'']]){const q=Math.floor(n/size);n%=size;if(q)out.push(size===1e3&&q===1?'bin':(below(q)+' '+name).trim())}return out.join(' ')}
const decimals=d=>/^0+$/.test(d)?'sıfır':'sıfır '.repeat(d.match(/^0*/)[0].length)+numberWords(Number(d));
export function readable(text){
 let s=String(text).normalize('NFC').replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/…/g,'...').replace(/["“”]/g,'');
 s=s.replace(/(?<!\p{L})(dr|prof|doç|av|vb|vs|örn)\.(?=\s)/giu,(_,a)=>SHORT[a.toLocaleLowerCase('tr')]);
 s=s.replace(/(?<!\d)\d{1,3}(?:\.\d{3})+(?!\d)/g,m=>m.replace(/\./g,''));
 s=s.replace(/(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g,(_,a,b)=>numberWords(Number(a))+(b==='00'?'':' '+decimals(b)));
 s=s.replace(/%\s*(?=\d)/g,'yüzde ');
 s=s.replace(/(\d{1,12})([,.])(\d{1,12})/g,(_,a,p,b)=>numberWords(Number(a))+(p==='.'?' nokta ':' virgül ')+decimals(b));
 s=s.replace(/\d{1,12}/g,m=>numberWords(Number(m)));
 s=s.toLocaleLowerCase('tr').replace(HAT_RE,w=>HAT.get(w));
 return s.replace(/[^a-zçğıöşüâîû .,!?;:\-']/g,' ').replace(/\s+/g,' ').trim();
}
