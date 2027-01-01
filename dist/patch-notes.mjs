// Sürüm notları: en yeni sürüm en üstte. Repoya giden her güncelleme yeni sürüm numarası ve buraya sade Türkçe bir not alır.
export const PATCH_NOTES=[
 {version:'4.12.1',date:'1 Ocak 2027',title:'Seslendirmeye daha çok süre',changes:['Bilgisayar yoğunken uzun hikâyelerin seslendirmesi yarıda kesilmiyor.']},
 {version:'4.12.0',date:'1 Ocak 2027',title:'Yeni anlatıcı sesi',changes:['Ses motoru Enpe ile değişti; anlatıcı artık seçtiğin erkek ses.','Cümleler virgülde bölünmeden, tek nefeste ve duraklayarak okunuyor.','5 erkek, 4 kadın ses var; konuşan karakterler anlatıcıdan farklı sesle okunuyor.','Sayılar, saatler ve yüzdeler yazıyla okunuyor.']},
 {version:'4.11.0',date:'1 Ocak 2027',title:'Yenilikler ekranı',changes:['Ayarlar’da Güncelle düğmesinin yanına Yenilikler düğmesi eklendi.','Her güncellemeden sonra neyin değiştiği kendiliğinden gösteriliyor.']},
 {version:'4.10.0',date:'1 Ocak 2027',title:'Tek tıkla güncelleme',changes:['Ayarlar’a Güncelle düğmesi eklendi: yeni sürümü repodan çekip programı yeniden açıyor.','Yeni sürüm açılmazsa program eski sürüme geri dönüyor.']},
 {version:'4.9.0',date:'1 Ocak 2027',title:'Sesli izleme ve yeni çizimler',changes:['Videolar Üretimler ekranından sesli izleniyor.','10 farklı mekân çizildi; her sahnenin arka planı ve rengi konusuna göre değişiyor.','Anlatım yavaşladı, nokta ve virgülde duruyor; konuşmaları ayrı bir ses okuyor.','Fon müziği, ses efektleri ve ikinci karakter eklendi.','Seslendirme ve video kaydı tek düğmede birleşti.']},
 {version:'4.8.0',date:'1 Ocak 2027',title:'Türkçe ses',changes:['İnternetsiz çalışan Türkçe yapay ses eklendi: 10 ses arasından seçiliyor.','80’ler ve 90’lar için 30 nesne çizimi eklendi.']}
];
// Son görülen sürümden sonra gelen notlar. Hiç not görülmediyse yalnız en yenisi gösterilir.
export function notesSince(seen,notes=PATCH_NOTES){const i=notes.findIndex(n=>n.version===seen);return i<0?notes.slice(0,1):notes.slice(0,i)}
