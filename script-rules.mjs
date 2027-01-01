// Senaristin yazım talimatı. Hikâye kalitesi burada ayarlanır.
import {minimumWords} from './model-output.mjs';
export const sceneRange=duration=>duration>=60?[7,10]:duration>=30?[4,6]:[2,4];
const STORY=`Hikâye kuralları:
- "Sen" diye, şimdiki zamanda, bir arkadaşına anlatır gibi yaz. Kısa cümle kur; bir cümlede tek olay olsun.
- Tek mekân, tek istek, tek engel, tek sürpriz. Her sahne bir öncekinin sonucu olsun; listeleme ve özet yapma.
- Duygu adını söyleme ("nostalji", "anı", "macera", "sıcaklık" yazma); onu gösteren küçük bir ayrıntı yaz: terlik sesi, dantel örtü, mandal.
- Sondan bir önceki sahnede sürpriz gelsin ve baştaki bir ayrıntıya bağlansın. Son sahne yalnızca kısa bir soru olsun.
- Döneme aykırı eşya kullanma. 80'ler ve 90'larda ev telefonunun ekranı, menüsü, uygulaması yoktur; ahize kaldırılır, numara çevrilir.
- Deyimleri Türkçedeki gibi kullan, İngilizceden çeviri kokan söz yazma.
Üslup örneği (yalnız ritmi örnek al, konusunu ve cümlelerini kullanma): "Annen seni ekmeğe yolluyor. Avucunda tam para var, bir kuruş fazlası yok. Bakkalın camında o sakızı görüyorsun. Ekmeği alıyorsun, ayakların gitmiyor. Bakkal gözlüğünün üstünden bakıyor: Deftere mi yazayım?"`;
export const SCRIPT_RULES=(duration,kind='story')=>{const [min,max]=sceneRange(duration);return `Senaristsin. ${duration} saniyelik özgün bir Shorts yaz. Yalnızca JSON döndür: {"title":"en fazla 70 karakter","hooks":["en az 2 kanca"],"scenes":[{"start":0,"end":6,"narration":"seslendirme","visual":"tek nesne veya mekân","onScreen":"en fazla 5 kelime","edit":"kurgu talimatı"}],"cta":"kapanış sorusu"}.
- ${min}-${max} sahne yaz. İlk sahne 0'da başlar, sahneler boşluksuz sürer, son sahne tam ${duration}. saniyede biter.
- Seslendirme toplamı yaklaşık ${Math.round(duration*2)} kelime olsun; ${minimumWords(duration)} kelimeden az, ${Math.round(duration*2.4)} kelimeden çok olmasın.
- Doğru, akıcı ve doğal Türkçe yaz. Cümle veya kalıp tekrar etme. "Kanca:", "Sahne 1:" gibi etiket yazma.
- Brief bir ilk cümle veya son veriyorsa onu kullan ve hikâyeyi ona bağla.
- visual yalnız anlatılanı gösterir; çizim uğruna hikâyeye nesne ekleme. Anlatıda zaten geçiyorsa şu adları aynen kullan: çevirmeli telefon, kapı, vitrin, bakkal tezgâhı, tüplü televizyon, kaset, mektup.
- Hikâye kurgudur; gerçek olay veya gerçek kişi gibi sunma. Görüntü 9:16 dikeydir.
${kind==='story'?STORY+'\n':''}Yazdıktan sonra kendi metnini yüksek sesle okur gibi denetle: mantıksız, kopuk veya çeviri kokan cümleyi düzelt, sonra JSON'u ver.`};
