# Shorts Ofisi 4.16 kullanımı

## Açılış

Baslat.cmd çalıştır. Varsayılan yerel Ollama modeli anahtar istemez. Node.js ve model motoru bu pakettedir; ayrıca kurulum gerekmez. Adres başlatıcıda gösterilir (varsayılan http://127.0.0.1:4173/). Başlatıcı açık kalmalıdır. Taşınabilir başlatıcı sabit sürümü çalıştırır; devam eden işte tamamlanan aşamalar korunur.

Yayımlanan site arayüzü gösterir; kişisel kayıtların ve model işlemleri yerel sunucudadır. Site bilgisayarına uzaktan bağlanmaz. Codex bağlantısı eklenmedi. Metin modeli bilgisayarda çalışır; seslendirme uygun Windows sesiyle yerelde denenir; ücretli sağlayıcıya otomatik geçiş yapılmaz.

## Otomatik üretim

Mira → Otomatik üretim hattı bölümünde süreç izlenir. Arda video fikrini kendisi seçer, gerçek Üretimler kaydı açar ve işi sıraya koyar. Mira yalnız Shorts prodüksiyonundaki görevleri kurar: müdür Arda; fikir/kanca Ada; senaryo Atlas; animasyon Selin; ses/altyazı Deniz; kalite Luna; tempo Bora; kurgu/yayın paketi Efe. API servislerine göre oluşturulan eski kaynak uzmanları aktif kadrodan çıkarılmış, önceki çalışmaları arşivde korunmuştur.

Ayarlar → Kanal profilindeki niş, hedef izleyici, dil ve üslup otomatik briefte kullanılır. Niş boşsa genel izleyiciye özgün kısa hikâyeler ve günlük pratik fikirler seçilir; bir API'nin adına göre uzay/kitap gibi alanlara sapılmaz. Gerçek trend taraması iddia edilmez.

Akış komut beklemez: fikir → senaryo/yayın paketi → animasyon → tempo kontrolü → gerekiyorsa bir senaryo revizyonu → ses → gerçek WebM dosyası. Aynı anda tek aktif otomatik üretim vardır. Kısa kalan, aynı cümleyi tekrarlayan veya yapısı bozuk senaryo videoya dönüşmeden en fazla iki kez yeniden yazdırılır. Hikâyeler 60, diğer türler 30 saniyedir. Kaliteden geçmeyen içerik video hazır sayılmaz. Üretim, Mira ekranından ve Üretimler listesinden açılabilir.

Varsayılan yeni üretim aralığı 30 dakika ve yerel modda saatlik model işi sınırı yoktur. Mira'dan değiştirilebilir. Bu sınır token/ücret bütçesi değildir; sağlayıcı tekrarları ayrıca istek yapabilir. Bulut kotası dolarsa üretim bekler; tamamlanmamış aşamalar kota açılınca otomatik sürdürülür, yerel modele kendiliğinden geçilmez. Otomatik üretimi duraklat yeni işleri durdurur; tekrar açıldığında mevcut iş korunur. Hatalar sınırlı tekrar edilir, dosya olmayan iş hazır işaretlenmez.

## Gerçek ses ve video

Türkçe ses, bilgisayarda çalışan Enpe modeliyle internetsiz üretilir; 5 erkek, 4 kadın ses vardır. Hikâyeyi aç → Dikey video → ses seç → **Sesli videoyu hazırla**. Video kaydedilince Üretimler ekranında **Sesli izle** düğmesi çıkar. Fon müziği ve efektleri program kendisi üretir; hazır kayıt kullanılmaz. Sahne süreleri ve altyazı gerçek sese göre ayarlanır; senaryoyu değiştirirsen yeniden seslendir. Yapay zekâ sesi kullanıldığında yayın açıklamasına bunu belirten cümle eklenir. Motor ve model **outputs/ses** klasöründedir ve GitHub'a yüklenmez. Bu klasör yoksa ses, uygun dilde kurulu Windows sesiyle istenir. Uygun yerel ses yoksa hata kaydedilir; video sessiz TASLAK olarak işaretlenir. Ses varmış gibi gösterilmez. Ses dosyası WAV olarak saklanır.

Animasyon, tarayıcıdaki ortak Canvas renderer ile 1080×1920 WebM olarak kaydedilir. Ofis sekmesi açık olmalıdır; arkada kalsa da kayıt sürer. Video kare kare işlenir: bilgisayar yoğunsa hazırlık uzar ama kare atlanmaz. Sekme kapalıysa kayıt bekler; metin/ses aşamaları sunucuda devam eder. Otomatik üretim açıkken Ada fikir havuzunu doldurur, senaryosu hazır bekleyen üretimler de yeni fikirden önce videoya çevrilir. Birden çok sekme aynı kaydı üstlenmesin diye süreli render oturumu kullanılır.

Dosya oluşunca Mira ve Dikey video ekranlarında indirme bağlantısı çıkar. Önizleme üretmek ile gerçekten kaydedilmiş dosya farklıdır; Mira teslim sayacı yalnız dosya sunucuya kaydedildiğinde artar. Ses süresi kayıt süresine uydurulur; otomatik kelime zamanlaması yaklaşık sahne zamanlarıdır.

2D karakter, kinetik tipografi, görselli kurgu; kaydırma/yumuşak geçiş/yakınlaşma desteklenir. Hazır vektör nesneler sahne anahtar kelimeleriyle seçilir (80'ler ve 90'lar için çevirmeli telefon, kapı, vitrin, bakkal tezgâhı, tüplü televizyon, kaset, soba, radyo, ekmek, fincan, futbol topu ve fotoğraf makinesi gibi 30 nesne vardır); özel yapay görüntü/film üretimi değildir. Kullanıcı görsel/ses ekleyerek elle video oluşturmayı da sürdürebilir.

## Elle üretim ve kayıt yönetimi

Yeni video ile kendi briefini oluşturabilirsin. Senaryo düzenleme, SRT, seslendirme metni, Markdown/JSON ve yayın metni dışa aktarımları vardır. Sil kaydı çöp kutusuna taşır; Çöp kutusu → Geri al ile geri yüklenir. Çalışan işi önce durdur. Sohbete sil yazmak kayıt değiştirmez.

Takvim, sonuçlar ve YouTube yayınlama manueldir. Otomatik YouTube yüklemesi veya kanal analitiği bağlı değildir. Yayın öncesi kaynakları, ses/görsel haklarını ve kadrajı kontrol et.

## Nova

Nova hazır ücretsiz adaptörleri 15 dakikada, topluluk dizinini 12 saatte kontrol eder. Otomatik tarama model kullanmaz. Wikipedia/NASA/Crossref/Open Library yalnız kaynak arama araçlarıdır; bunların varlığı kendi başına bir model ajanı işe alma gerekçesi değildir. Yeni adaylar anahtar, kullanım koşulu ve adaptör incelemesi bekler.

## Veri ve yedek

Ana veriler data/shorts/office.json ve önceki sağlam .bak içindedir. Müdür/işe alım geçmişi workforce.json, Nova durumu nova.json içindedir. Üretim dosyaları outputs/shorts/<kimlik>/voice.wav ve video.webm yollarına yazılır. Tam yedek için data/shorts ile outputs/shorts klasörlerini birlikte sakla; uygulamanın JSON yedeği medya dosyalarını içermez.

Bu devir paketi güncel Shorts kayıtlarını ve medya dosyalarını içerir. Eski kripto arşivi ve çalışma günlükleri çıkarılmıştır. Kişisel bulut anahtarları pakete eklenmemiştir.


Yerel kurulum ve donanım sınırları için README.md dosyasına bak. Ayarlar ekranı motor ve seçili modelin kurulu olup olmadığını gösterir. Bulut modeli kendi kendine devreye girmez.

## Yapay zekâ sağlayıcısı

Ayarlar → Yapay zekâ bağlantısı → Sağlayıcı listesinde Gemini 3.8 Flash, Groq ve yerel Ollama bulunur. Gemini seçilince hikâye ve fikirleri Gemini 3.8 Flash, kontrol, yayın metni ve sohbet gibi hafif işleri Gemini 3.5 Flash-Lite yazar. Her sağlayıcının anahtarı ayrı ve şifreli saklanır; aralarında geçerken yeniden girmek gerekmez. Günlük ücretsiz kota dolarsa üretim bekler. Google, ücretsiz katmanda yazılanları ürünlerini geliştirmek için kullanabilir.
