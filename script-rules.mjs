// Ada'nın fikir, Atlas'ın senaryo talimatları. Hikâye kalitesi burada ayarlanır.
import {minimumWords} from './model-output.mjs';
import {retroProp} from './dist/shorts-props.mjs';
import {placeOf} from './dist/shorts-sets.mjs';
export const sceneRange=duration=>duration>=60?[8,10]:duration>=30?[4,6]:[2,4];
// Çizimi hazır nesneler ve mekânlar; visual alanı bunlardan kurulunca arka plan hikâyeyle uyuşur.
export const STAGE_PROPS=['çevirmeli telefon','dantel örtülü telefon','kapı','pencere','büfe','fincan','ince belli bardak','tüplü televizyon','radyo','kaset','mektup','takvim','eski fotoğraf','filmli fotoğraf makinesi','defter','soba','kara tahta','köy okulu','mum','yün yorgan','terlik','bayramlık ayakkabı','bayram şekeri','ekmek','çorba','bakkal tezgâhı','dükkân vitrini','futbol topu','eski toplar','köpek'];
export const STAGE_PLACES=['antre','salon','mutfak','merdiven','cam önü','balkon','sabah','gece','yağmurlu akşam','tozlu oda'];
export const isRetro=t=>/[89]0\s*['’]?\s*l[ae]r|nostalji/iu.test([t?.niche,t?.brief].join(' '));
export function checkStage(script){const empty=script.scenes.map((s,i)=>retroProp(s.visual)||placeOf(s)?0:i+1).filter(Boolean);if(empty.length>1)throw Error('visual alanında listedeki nesne ve mekân adları yok (sahne '+empty.join(', ')+'). "nesne, mekân" biçiminde ve listedeki adlarla yaz.');return script}
const STAGE=`- visual alanını "nesne, mekân" ya da "nesne, mekân, kişi" biçiminde, yalnız şu adlarla yaz. Nesne (anlatıda geçen ya da sahneye en yakın olan): ${STAGE_PROPS.join(', ')}. Mekân: ${STAGE_PLACES.join(', ')}. Kişi (yalnız o sahnede konuşan veya bir şey yapan ikinci biri varsa): anne, baba, amca, teyze, dede, babaanne, öğretmen. Kahraman büyümüşse sonuna "yetişkin" ekle. Ardışık sahnelerde mekânı değiştir.`;
const STORY=`Hikâye kuralları:
- "Sen" diye, şimdiki zamanda, bir arkadaşına anlatır gibi yaz. Kısa cümle kur; bir cümlede tek olay olsun.
- Betimle: sahnelerin en az yarısında bir ses, koku, ışık veya dokunuş olsun (gıcırdayan kapı, kolonya kokusu, titrek mum ışığı).
- Metni sesli okunacak gibi noktala: nefes yerine virgül, merak yerine "..." koy. Konuşmaları tırnak içine al ve konuşmadan önceki cümleyi noktayla bitir.
- Tek mekân, tek istek, tek engel, tek sürpriz. Her sahne bir öncekinin sonucu olsun; listeleme ve özet yapma.
- Duygu adı söyleme ("nostalji", "anı", "macera", "sıcaklık", "heyecan", "gülümseme" yazma); onu gösteren küçük bir ayrıntı yaz.
- Sondan bir önceki sahnede sürpriz gelsin: baştaki bir ayrıntıya bağlansın ve bir insanın gizli iyiliğini ya da muzipliğini ortaya çıkarsın. Son sahne yalnız "Sen olsaydın" ile başlayan kısa bir soru olsun.
- Döneme aykırı eşya kullanma. 80'ler ve 90'larda ev telefonunun ekranı, menüsü, uygulaması yoktur; ahize kaldırılır, numara çevrilir.
- Her cümle günlük Türkçede gerçekten söylenen bir cümle olsun. Deyimleri doğru kullan, İngilizceden çeviri kokan söz yazma.
Örnek hikâye (yalnız ritmini ve betimlemesini örnek al; konusunu, kişilerini ve cümlelerini kullanma):
1 "Elinde ekmek parası... aklında sakız var." | ekmek, antre
2 "Annen kapıdan sesleniyor. "İki ekmek al, oyalanma!" Sen daha merdivende, basamakları saya saya oyalanıyorsun." | kapı, merdiven, anne
3 "Bakkalın kapısında küçük bir çan çınlıyor. İçerisi sabun, leblebi ve taze ekmek kokuyor." | bakkal tezgâhı, cam önü
4 "Rıza amca, sıcacık ekmekleri gazeteye sarıyor. Sakızlar ise tam göz hizanda." | bakkal tezgâhı, sabah, amca
5 "Bir ara arkasını dönüyor. Bir sakız, sessizce cebine kayıyor. Ekmekleri kapıp, koşuyorsun." | ekmek, merdiven
6 "O gece uyku tutmuyor. Ağzındaki sakız değil, sanki taş." | yün yorgan, gece
7 "Sabah, harçlığını avucunda sıka sıka dükkâna dönüyorsun. "Rıza amca, ben dün..." Gerisi gelmiyor." | bakkal tezgâhı, sabah
8 "Rıza amca gülüyor, veresiye defterini açıyor. Adının yanında şöyle yazıyor. "Bir sakız... kendi gelip söyleyecek."" | defter, cam önü, amca
9 "Sen olsaydın, geri döner miydin?" | bakkal tezgâhı, sabah`;
export const SCRIPT_RULES=(duration,kind='story',retro=false)=>{const [min,max]=sceneRange(duration);return `Senaristsin. ${duration} saniyelik özgün bir Shorts yaz. Yalnızca JSON döndür: {"title":"en fazla 70 karakter","hooks":["en az 2 kanca"],"scenes":[{"start":0,"end":6,"narration":"seslendirme","visual":"${retro?'nesne, mekân':'tek nesne veya mekân'}","onScreen":"en fazla 4 kelime","edit":"kurgu talimatı"}],"cta":"kapanış sorusu"}.
- ${min}-${max} sahne yaz. İlk sahne 0'da başlar, sahneler boşluksuz sürer, son sahne tam ${duration}. saniyede biter.
- Seslendirme toplamı yaklaşık ${Math.round(duration*1.8)} kelime olsun; ${minimumWords(duration)} kelimeden az, ${Math.round(duration*2.2)} kelimeden çok olmasın.
- Doğru, akıcı ve doğal Türkçe yaz. Cümle veya kalıp tekrar etme. "Kanca:", "Sahne 1:" gibi etiket yazma.
- Brief bir ilk cümle veya son veriyorsa onu kullan ve hikâyeyi ona bağla.
${retro?STAGE:'- visual yalnız anlatılanı gösterir; çizim uğruna hikâyeye nesne ekleme.'}
- Hikâye kurgudur; gerçek olay veya gerçek kişi gibi sunma. Görüntü 9:16 dikeydir.
${kind==='story'?STORY+'\n':''}Yazdıktan sonra kendi metnini yüksek sesle okur gibi denetle: mantıksız, kopuk veya çeviri kokan cümleyi düzelt, sonra JSON'u ver.`};
export const IDEA_RULES=count=>`Ada’sın, Shorts kanalının fikir stratejistisin. Kanalın nişine ve izleyicisine uygun, birbirinden farklı ${count} yeni video fikri yaz. Yalnızca JSON döndür: {"ideas":[{"title":"başlık","notes":"hikâyenin akışı","kind":"story"}]}.
- title en fazla 70 karakter olsun. Nişte bir dönem veya soru kalıbı verilmişse ona birebir uy.
- notes 4-6 kısa cümle olsun: ilk cümlede merak uyandıran açılış, sonra istek, engel ve sürpriz, en sonda izleyiciye soru.
- Her fikir tek bir gündelik eşyanın veya alışkanlığın çevresinde geçsin; çocukken herkesin başına gelmiş olabilecek, küçük ve somut bir olay olsun.
- Sürpriz baştaki bir ayrıntıya bağlansın ve bir insanın gizli iyiliğini ya da muzipliğini göstersin. Ders verme, duygu adı söyleme.
- existing listesindeki konuları, eşyaları ve sürprizleri tekrar etme. Aynı listedeki fikirler de birbirine benzemesin.
- Döneme aykırı eşya, gerçek kişi, marka ve uydurma istatistik kullanma. Trend araştırdığını söyleme. Doğal, günlük Türkçe yaz.
Örnek (yalnız biçimini örnek al): {"title":"80’lerde evin anteni sen olsaydın?","notes":"Görüntü gelsin diye kolunu indirmen yasak. Bugün maç var, ev komşularla dolu, ekranda ise kar yağıyor. Anteni sen tutunca görüntü düzeliyor ve herkes \\"Öyle kal!\\" diye bağırıyor. Gol olunca sen duvara bakıyorsun. Dedene golü soruyorsun; o da görmemiş, çünkü düşersin diye hep sana bakmış. Sen olsaydın kolunu indirir miydin?","kind":"story"}`;
