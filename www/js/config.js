// Oyunun tüm ayarları burada. AdMob ID'leri de burada.
window.OYUN_CONFIG = {
  oyunAdi: "DigPopeyeDug",
  surum: "v0.62", // sağ altta görünür
  paketAdi: "com.jawk.digpopeyedug", // Play Store'a yüklendikten sonra DEĞİŞTİRİLEMEZ

  // Pasif özellikler: kod duruyor, sadece kapalı. true yapınca geri gelir.
  ozellik: {
    bolumSecimi: false, // üstteki bölüm seçme butonu + paneli
    tamEkran: false     // tarayıcıda tam ekran butonu (telefonda zaten tam ekran)
  },

  // Can sistemi: bölüm içinde ölünce 1 can gider. Canlar bitince oyun baştan başlar
  // ya da ödüllü reklam izlenip kalınan bölümden tam canla devam edilir.
  canSayisi: 3,

  reklam: {
    // true iken Google'ın test reklamları gösterilir (tıklamak güvenli).
    // Yayın sürümünde false yap.
    testModu: false,

    uygulamaId: "ca-app-pub-7983529419004158~9043242260",
    odullu: "ca-app-pub-7983529419004158/1164752246",      // uzun ödüllü: canlar bitince tam canla devam, bölüm atla
    odulluGecis: "ca-app-pub-7983529419004158/8144568844", // kısa ödüllü geçiş: +1 can, 2x puan, 1 canla devam
    acilis: "ca-app-pub-7983529419004158/9178973631",   // uygulamaya dönünce / açılınca (app open)
    gecis: "ca-app-pub-7983529419004158/3926646959",    // geçiş reklamı (interstitial)

    // Geçiş reklamı: bölüm geçince ve her olumGecisSikligi ölümde bir denenir; ama iki tam ekran
    // reklam arasında en az gecisAralikSn saniye olmalı (oyuncu bıkmasın).
    gecisAralikSn: 150,
    olumGecisSikligi: 3,
    bolumAtlaOlum: 2 // aynı bölümde kaç ölümden sonra "reklam izle, bölümü atla" çıkar
  }
};
