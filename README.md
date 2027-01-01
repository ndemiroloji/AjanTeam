# Ajans Team / Shorts Ofisi 4.14 — taşınabilir tam paket

## Hemen başlat

1. ZIP'e sağ tıklayıp **Tümünü ayıkla** seç. Uygulamayı ZIP'in içinden çalıştırma.
2. Çıkan **Ajans-Team** klasörünü yazılabilir bir konuma koy. Örnek: Masaüstü.
3. **Baslat.cmd** dosyasına çift tıkla. Model açıldıktan sonra ofis tarayıcıda açılır.
4. Başlatıcı penceresini açık tut. Tarayıcı açılmazsa pencerede yazan yerel adresi aç.

Windows 64 bit için hazırlanmıştır. Node.js, Ollama motoru ve qwen2.5:1.5b modeli pakettedir; ayrıca Node/npm/model kurulumu gerekmez. Varsayılan metin üretimi yereldir ve API anahtarı istemez. Küçük modelin yanıt kalitesi ve hızı donanıma bağlıdır; CPU üzerinde aşamalar zaman alabilir. En az 8 GB RAM ve arşivi açmak için yaklaşık 4 GB boş alan önerilir.

## Paket içeriği

- Güncel uygulamanın kaynak kodu, arayüzü, kullanım belgesi ve otomatik testleri.
- Taşınabilir Node.js, Ollama motoru, CPU/GPU çalışma kitaplıkları ve yerel model.
- Mevcut Shorts kayıtları/sohbetleri/kanal ayarları: **data/shorts**.
- Mevcut üretim raporları, ses ve videolar: **outputs/shorts**.
- Üçüncü taraf lisans bildirimleri: **licenses** ve motorun kendi lisans dosyaları.

Kayıtlar da devredildiği için bu ZIP'i alan kişi mevcut Shorts kayıtlarını görebilir. Tam yedek için **data/shorts** ve **outputs/shorts** birlikte saklanmalıdır. JSON yedeği tek başına medya içermez.

## Ses ve video

Türkçe seslendirme **outputs/ses** klasöründeki [Enpe AI TTS](https://huggingface.co/Enpeai/enpe-ai-tts) modeliyle yerelde üretilir (Apache-2.0; eğitim verileri antalia-voice-corpus ve alania-tr-250h-24k CC BY 4.0, vocos MIT). Bu dosyalar depoda yoktur: modelin `onnx_studio` klasöründeki dört dosya **outputs/ses/enpe**, [ONNX Runtime](https://github.com/microsoft/onnxruntime/releases) paketindeki `onnxruntime.dll` **outputs/ses/motor** klasörüne konur. Bu klasör yoksa Windows'ta kurulu, uygun dildeki System.Speech sesi kullanılır. Türkçe/İngilizce ses yoksa sessiz taslak üretir; düzenleyiciye ses dosyası eklenebilir. İşletim sisteminin ses paketleri bu ZIP'in içinde değildir. **Baslat.cmd --check** mevcut sesleri ve paket dosyalarını kontrol eder.

Video, tarayıcıdaki Canvas ile WebM olarak kaydedilir. Chrome veya Edge'de ofis sekmesi açık kalmalıdır; arkada kalsa da kayıt sürer. Ses oynatma izni için sayfaya bir kez tıklamak gerekebilir. YouTube'a yükleme ve sonuç/analitik girişi manueldir. Özel yapay görüntü/video üretimi bağlı değildir.

## Bağlantı ve kapatma

Başlatıcı, arayüz için 4173–4183; yerel motor için 11435–11450 aralığında boş bir loopback portu seçer. Kurulu başka Ollama'yı kullanmaz; kendi model klasörünü açar. Başlatıcı kapanırken yalnız kendi başlattığı motoru durdurur. Groq, Ayarlar'dan kullanıcının kendi anahtarıyla açılır ve Türkçe senaryo için önerilir. Anahtar bir kez girilir; Windows hesabına bağlı şifreyle yalnız o bilgisayarda (**data/shorts/baglanti.json**) saklanır, repoya ve JSON yedeğine girmez.

## GitHub ve güncelleme

Ana kaynak bu repodur. Programda **Ayarlar → Güncelle** düğmesi son sürümü çeker, açılıp açılmadığını dener ve programı kendisi yeniden açar. Yeni sürüm açılmazsa eskisine döner. Program kapalıyken **Guncelle.cmd** dosyasına çift tıklamak da son sürümü çeker. İkisi de kayıtlara ve videolara dokunmaz. Model, motor ve Node.js dosyaları (yaklaşık 3 GB), **data** ve **outputs** repoda yoktur; repo tek başına yeni bir bilgisayarda çalışmaz.

Metin modeli internet olmadan çalışabilir; Nova'nın dış kaynak taraması ve isteğe bağlı Groq bağlantısı internet ister. Daha büyük model seçenekleri ayrıca indirilmedikçe hazır sayılmaz; paketteki varsayılan modeli kullan.

## Sorun giderme ve geliştirme

- Açılış sorunu varsa klasör içinde **Baslat.cmd --check** çalıştır.
- Tüm model/UI portları doluysa diğer Ajans Team pencerelerini kapatıp yeniden aç.
- Klasörü Program Files gibi yazma izni gerektiren bir konuma koyma.
- Geliştirici testleri: klasör içinde **runtime\node\node.exe --test test/*.test.mjs**.
- Ayrıntılı üretim akışı: **KULLANIM.md**.

Eski sürüm arşivleri, Git/OpenAI çalışma bilgileri, QA ekran görüntüleri, geçici dosyalar, günlükler, eski kripto ofisi arşivi, tekrar eden Ollama ZIP'i ve ses yanıt önbellekleri bu devir paketinden çıkarıldı.
