<div align="center"> 🌍 Blok Dünya Oyna 

Tarayıcıda oynanan 3D blok oyunları koleksiyonu. İndirme yok, kurulum yok — tıkla ve oyna.

Hemen Oyna

Node.js WebSocket Platform

</div> 🎮 Oyunlar <table> <tr> <td align="center" width="50%"> <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya.html"> <img src="blokdunya.jpg" alt="Blok Dünya" width="100%"><br> <b>🧱 Blok Dünya</b> </a> <p>Bloklar dünyasında keşfe çık, hayatta kal ve kendi sınırlarını aş.</p> </td> <td align="center" width="50%"> <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya_online.html"> <img src="blokdunyamodayiharitasi.jpg" alt="Blok Dünya: Online" width="100%"><br> <b>🌐 Blok Dünya: Online</b> </a> <p>Arkadaşlarınla veya dünyanın dört bir yanından oyuncularla aynı haritada oyna. Oda koduyla 4 kişiye kadar.</p> </td> </tr> <tr> <td align="center" width="50%"> <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya-okul.html"> <img src="blokdunya-okul.jpg" alt="Blok Dünya: Okul" width="100%"><br> <b>🏫 Blok Dünya: Okul</b> </a> <p>Okul temalı yeni maceraya atıl, keşfet ve kendi dünyanı inşa et.</p> </td> <td align="center" width="50%"> <a href="https://blok-dunya-oyna.onrender.com/"> <img src="hello-neighbor.jpg" alt="Hello Neighbor" width="100%"><br> <b>👋 Hello Neighbor</b> </a> <p>Gizemli komşunun evine sız, sırları ortaya çıkar ve hayatta kal.<br><sub>⚠️ 3D model dosyaları ayrıca indirilir (aşağıya bakın).</sub></p> </td> </tr> </table> 🔒 Bedrock Kutu (özel mod) 

Yayıncıya özel, şifre korumalı gizli mod. Ana menüdeki karta tıklayıp yayıncı şifresini girerek açılır. YouTube canlı sohbetine yazılan mesajlar sunucu üzerinden oyuna anlık olarak aktarılır. Kurulum için bkz. YouTube Canlı Sohbet bölümü.

👋 Hello Neighbor için ek dosyalar 

Oyunun çalışması için .glb (3D model) dosyaları gerekir. Dosyalar 25 MB'tan büyük olduğu için depoya eklenemedi; Releases → Update4 sayfasından indirilir. Ana menüde Hello Neighbor kartına tıklandığında açılan pencere de bu bağlantıya yönlendirir.

✨ Özellikler 🌓 Aydınlık / karanlık tema: Seçiminiz localStorage'da saklanır; ilk ziyarette cihazınızın teması (prefers-color-scheme) kullanılır. 🎬 Sinematik açılış: Temaya göre whiteopening.mp4 veya darkopening.mp4 oynar. "Atla ve Gir" düğmesiyle ya da ekrana tıklayarak geçilebilir. 🌐 Çok oyunculu mod: WebSocket tabanlı, oda kodlu, 4 kişilik odalar. 📺 YouTube canlı sohbet entegrasyonu: Bedrock Kutu'da sohbet mesajları sunucudan SSE (Server-Sent Events) ile oyuna akar. 🔒 Şifreli özel mod: Bedrock Kutu'ya giriş, sunucuda tanımlı şifreyle yapılır. 📱 Duyarlı menü: Oyun kartları ekran genişliğine göre otomatik dizilir. ♿ Erişilebilirlik: Klavye odak çerçevesi, etiketli düğmeler ve prefers-reduced-motion desteği (hareketi azaltmayı tercih edenlerde animasyonlar kapanır, açılış ekranı atlanır). 🎨 Tasarım: Doğal renk paleti, Playfair Display + Inter yazı tipleri, yumuşak geçiş animasyonları. 🚀 Hızlı Başlangıç 

Gereksinim: Node.js 18 veya üzeri (sunucu, YouTube API istekleri için Node'un yerleşik fetch özelliğini kullanır).

git clone https://github.com/HereHacksYT/Blok-Dunya-Oyna.git cd Blok-Dunya-Oyna npm install npm start 

Sunucu başladığında konsolda Sunucu Hazır → Port: 3000 yazar. Tarayıcıdan http://localhost:3000 adresini açın.

[!NOTE] Çok oyunculu mod, Bedrock Kutu şifre girişi ve YouTube sohbeti server.js gerektirir; index.html dosyasını doğrudan açmak bunlar için yeterli olmaz.

⚙️ Ortam Değişkenleri Değişken Zorunlu mu? Açıklama PORT Hayır Sunucunun dinleyeceği port. Varsayılan: 3000 (Render gibi platformlar bunu kendisi atar). GAME_PASS Önerilir Bedrock Kutu giriş şifresi. Tanımlanmazsa server.js içindeki varsayılan şifre geçerli olur — canlıya almadan önce mutlaka kendi şifrenizi belirleyin. YT_KEY İsteğe bağlı YouTube Data API v3 anahtarı. YT_VIDEO İsteğe bağlı Canlı yayının video kimliği (youtube.com/watch?v= sonrasındaki kısım). 

YT_KEY ve YT_VIDEO birlikte tanımlanmazsa YouTube bağlantısı kurulmaz; diğer oyunlar bundan etkilenmez.

Değişkenleri komut satırından vermek için:

# macOS / Linux GAME_PASS="sifreniz" YT_KEY="api-anahtariniz" YT_VIDEO="video-id" npm start # Windows (PowerShell) $env:GAME_PASS="sifreniz"; $env:YT_KEY="api-anahtariniz"; $env:YT_VIDEO="video-id"; npm start 

[!WARNING] Şifreyi ve API anahtarını asla koda yazıp depoya göndermeyin; yalnızca ortam değişkeni olarak verin.

🌐 Çok Oyunculu Mod (Blok Dünya: Online) Bir oyuncu oda kurar; sunucu 4 karakterli bir oda kodu üretir (kodda 0, 1, I, L, O, Q gibi karışabilecek karakterler kullanılmaz). Diğer oyuncular bu kodla odaya katılır. Odada en fazla 4 oyuncu olabilir. Oda sahibi (host) oyunu başlatır. Oyun başladıktan sonra odaya yeni oyuncu alınmaz. Host odadan çıkarsa sahiplik odada kalan ilk oyuncuya geçer; oda boşalınca silinir. 

Oyuncu adı en fazla 12 karakterdir (harf, rakam, boşluk, _ ve -). Oyuncu görünümü Steve veya Ayı olabilir. Oyuncu konumları ve blok değişiklikleri odadaki diğer oyunculara anlık iletilir.

Mesaj Anlamı Böyle bir oda yok Oda kodu hatalı ya da oda kapanmış. Oda dolu Odada zaten 4 oyuncu var. Oyun zaten başladı Host oyunu başlatmış; yeni oyuncu alınmıyor. 📺 YouTube Canlı Sohbet (Bedrock Kutu) Google Cloud Console'da YouTube Data API v3'ü etkinleştirip bir API anahtarı oluşturun → YT_KEY Canlı yayınınızın video kimliğini alın → YT_VIDEO Sunucuyu bu iki değişkenle başlatın. 

Sunucu canlı sohbete bağlanır ve yeni mesajları /events adresindeki SSE akışına iletir. Sohbet en az 5 saniyede bir sorgulanır; sunucu bağlandığı andan önceki mesajlar iletilmez. Yayın açık değilse ya da bağlantı kopsa sunucu kendiliğinden yeniden dener.

☁️ Render'da Yayınlama 

Proje, Render üzerinde Web Service olarak çalışacak şekilde hazırdır:

Ayar Değer Build Command npm install Start Command npm start Health Check Path /saglik Environment GAME_PASS, YT_KEY, YT_VIDEO 🧩 Sunucu Uç Noktaları 

server.js, tek bir Node.js sürecinde statik dosyaları, WebSocket odalarını ve YouTube köprüsünü sunar:

Yol Açıklama / Ana menü (index.html) ve diğer statik dosyalar /saglik Sağlık kontrolü (ok döner) POST /auth Bedrock Kutu şifre doğrulaması /events SSE akışı: YouTube sohbet mesajları ve bağlantı durumu WebSocket (aynı port) Çok oyunculu oda sistemi 🗂️ Proje Yapısı Blok-Dunya-Oyna/ ├── index.html # Ana menü: oyun kartları, tema, açılış videosu ├── oyna.html # Oyunları açan sayfa (?g=dosya-adi.html) ├── blokdunya.html # 🧱 Blok Dünya ├── blokdunya_online.html # 🌐 Blok Dünya: Online ├── blokdunya-okul.html # 🏫 Blok Dünya: Okul ├── bedrock-kutu.html # 🔒 Bedrock Kutu (şifreli) ├── hello-neighbor-blokdunya.html # 👋 Hello Neighbor ├── server.js # Node.js sunucusu (statik dosya, WebSocket, SSE, YouTube, şifre) ├── package.json # Bağımlılık: ws ├── *.jpg # Oyun önizleme görselleri └── darkopening.mp4 / whiteopening.mp4 # Açılış videoları 👤 Yapımcı 

Sahibi: OsmanBurda · GitHub: HereHacksYT

📄 Lisans 

© 2026 Blok Dünya Oyna. Tüm hakları saklıdır.

