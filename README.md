# 🌍 Blok Dünya Oyna

Modern, şık ve tamamen tarayıcı tabanlı 3D blok (voxel) oyunları koleksiyonu. İndirme gerektirmeden, anında oynanabilir!

🚀 **Hemen Oynamak İçin:** [blok-dunya-oyna.onrender.com](https://blok-dunya-oyna.onrender.com/)

---

## 🎮 Oyunlar

<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya.html">
        <img src="blokdunya.jpg" alt="Blok Dünya" width="100%" style="border-radius: 12px;">
        <br><b>🧱 Blok Dünya</b>
      </a>
      <p>Sonsuz bir küp dünyası. Kaynakları topla, hayatta kal veya yaratıcı modda sınırsız inşa et.</p>
    </td>
    <td align="center" width="50%">
      <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya_online.html">
        <img src="blokdunyamodayiharitasi.jpg" alt="Blok Dünya Online" width="100%" style="border-radius: 12px;">
        <br><b>🌐 Blok Dünya: Online</b>
      </a>
      <p>Arkadaşlarınla veya dünyanın dört bir yanından oyuncularla aynı haritada oyna. (WebSocket destekli 4 kişilik çok oyunculu mod).</p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://blok-dunya-oyna.onrender.com/oyna.html?g=blokdunya-okul.html">
        <img src="blokdunya-okul.jpg" alt="Blok Dünya Okul" width="100%" style="border-radius: 12px;">
        <br><b>🏫 Blok Dünya: Okul</b>
      </a>
      <p>Okul temalı yeni maceraya atıl, keşfet ve kendi dünyanı inşa et.</p>
    </td>
    <td align="center" width="50%">
      <a href="https://blok-dunya-oyna.onrender.com/">
        <img src="bedrock-kutu.jpg" alt="Bedrock Kutu" width="100%" style="border-radius: 12px;">
        <br><b>🔒 Bedrock Kutu</b>
      </a>
      <p>Yayıncıya özel, şifre korumalı gizli mod. YouTube canlı sohbetinden gelen komutlarla yayıncıya meydan okuyun!</p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://blok-dunya-oyna.onrender.com/">
        <img src="hello-neighbor.jpg" alt="Hello Neighbor" width="100%" style="border-radius: 12px;">
        <br><b>👋 Hello Neighbor</b>
      </a>
      <p>Gizemli komşunun evine sızın. <i>(Not: 3D dosyaları boyutundan dolayı GitHub Releases üzerinden yüklenmektedir.)</i></p>
    </td>
    <td align="center" width="50%"></td>
  </tr>
</table>

## ✨ Özellikler

*   🌓 **Aydınlık / Karanlık Mod:** Seçimlerinizi `localStorage` ile kaydeder, göz yormayan renk paletleri sunar.
*   🎬 **Sinematik Açılış (Splash Screen):** Temanıza göre (aydınlık/karanlık) açılış videoları oynatılır.
*   📺 **YouTube Canlı Sohbet Entegrasyonu:** Bedrock Kutu oyununda, YouTube API ve SSE (Server-Sent Events) kullanılarak canlı sohbet komutları doğrudan oyuna aktarılır.
*   🛡️ **Güvenli ve Şifreli Oyun:** Bedrock Kutu moduna sadece yetkili kişiler (sunucu şifresiyle) erişebilir.
*   📱 **Tam Mobil Uyumluluk:** Safari ve Chrome başta olmak üzere mobil cihazlarda (iOS/Android) çift tıklama yakınlaştırma sorunları özel olarak engellenmiştir.
*   🎨 **Premium Tasarım (WYUW):** *Web Yapıcı Ultimate Warning* standartlarında; doğal renk tonları, pürüzsüz animasyonlar (cubic-bezier) ve erişilebilirlik (a11y) odaklı arayüz.

## 🛠️ Kurulum ve Çalıştırma (Geliştiriciler İçin)

Projeyi kendi bilgisayarınızda çalıştırmak için Node.js yüklü olmalıdır.

```bash
# Depoyu klonlayın
git clone https://github.com/HereHacksYT/Blok-Dunya-Oyna.git
cd Blok-Dunya-Oyna

# Bağımlılıkları yükleyin
npm install

# Sunucuyu başlatın
node server.js
