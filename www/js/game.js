// DigPopeyeDug v2.0 — Kum Fizikli Kazı & Aksiyon Bulmaca Oyunu
//
// MİMARİ:
// - 120x144 hücrelik kum fiziği ızgarası (her hücre 6x6 px). Tüm 64 bölümün fizik
//   geometrisi ve kayıt anahtarları (dpd_*) önceki sürümle %100 uyumludur.
// - Yeni v2.0 katmanları: katmanlı jeolojik zemin dokusu, canlı kıyı atmosferi (vfx.js),
//   gömülü hazineler + Ispanak Turbo gücü, kombo zinciri, 3 yıldızlı bölüm ustalığı,
//   coyote-time + zıplama tamponu, esnek (squash & stretch) animasyonlar ve yenilenmiş arayüz.

const W = 720, H = 1280;
const C = 6;
const HARITA_KARE = 6;
const SUTUN = 20, SATIR = 24;
const KARE_PX = HARITA_KARE * C; // 36
const GX = SUTUN * HARITA_KARE;  // 120
const GY = SATIR * HARITA_KARE;  // 144
const OY = 130;
const ALAN_H = GY * C;           // 864
const ALT = OY + ALAN_H;         // 994
const KONTROL_Y = 1143;

const BOS = 0, KUM = 1, KAYA = 2, KAPAK = 3, TOPRAK = 4, TAS = 5;

const REIS_OLCEK = 0.585, DUSMAN_OLCEK = 0.63;
const REIS_BOY = 126, REIS_EGIK_BOY = 85;
const REIS_YERE_BATMA = 4;
const EGIK_HIZ = 0.8, EGIK_OLCEK = 0.85;
const RUZGAR_HIZ = 110, RUZGAR_MENZIL = 84, PERVANE_OLCEK = 0.65;
const HEYKEL_BOY = 148 * PERVANE_OLCEK;
const HEYKEL_EN = HEYKEL_BOY * 0.709;
const HEYKEL_AGIZ_X = 0.39, HEYKEL_AGIZ_Y = 0.11;
const PERVANE_YON = { ">": "r", "<": "l", "^": "u", "v": "d" };
const ZIPLA_V = 590;
const KAYA_ITME = 0.6, KAYA_BOY = 12;
const SALINIM_SURE = 3.8, SALINIM_ACI = 1.0;
const TESTERE_R = 28, TOP_R = 26, FIRLAMA_HIZ = 340, RAY_HIZ = 80;
const KUS_HAVA = 110;
const YERCEKIMI = 1400, MAX_DUSME = 700;
const REIS_HIZ = 200, KAZMA_HIZ = 110;

// Yeni v2 pompa görselindeki pirinç hortum çıkış noktası (görsel pikseli: [merkezden sağa, tabandan yukarı])
const POMPA_HORTUM_CIKIS = { reis_pump0: [76, 9], reis_pump1: [76, 9] };

// Boşta bekleme zamanlaması (ms)
const IDLE_BEKLEME_MIN = 1400, IDLE_BEKLEME_MAX = 2800;
const IDLE_SABIR_ESIGI = 9000;
const AYAK_KALDIR_SURE = 100, AYAK_VURUS_ARALIK = 1000;
const IDLE_KIRPMA_ARALIK_MIN = 3500, IDLE_KIRPMA_ARALIK_MAX = 7000;
const IDLE_KIRPMA_KARE_SURE = 110;

// Platform oyun hissi (Coyote-time & Jump Buffer & Ispanak Turbo)
const COYOTE_SURE = 0.09;
const ZIPLA_TAMPON = 0.11;
const ISPANAK_SURE = 6.0;
const KOMBO_PENCERE = 3500;

const SPRITELAR = [
  ...[0, 1, 2, 3, 4, 5].map((i) => "reis_walk" + i),
  "reis_pump0", "reis_pump1", "reis_dus", "kaya", "ball", "saw", "spike_up", "spike_dn",
  "pervane_kapali", "pervane_acik",
  ...[0, 1, 2, 3, 4].map((i) => "reis_egil" + i), "btn_egil", "btn_kalk",
  "reis_zipla", "reis_zipla_in",
  ...[0, 1, 2, 3].map((i) => "bird_walk" + i),
  ...[0, 1, 2, 3].map((i) => "bird_pump" + i), "bird_pop0",
  ...[0, 1, 2, 3, 4, 5].map((i) => "reis_idle" + i),
  ...[0, 1, 2, 3, 4, 5].map((i) => "reis_kaz" + i),
  ...[0, 1, 2, 3].map((i) => "reis_fall" + i),
  ...[0, 1, 2, 3, 4].map((i) => "crab_walk" + i),
  ...[0, 1, 2, 3].map((i) => "crab_pump" + i), "crab_pop0",
  ...[0, 1, 2].map((i) => "octo_walk" + i),
  ...[0, 1, 2, 3].map((i) => "octo_pump" + i), "octo_pop0",
  "item_ruby", "item_emerald", "item_coin", "item_spinach",
  "ui_star_full", "ui_star_empty",
  "btn_ses", "btn_muzik_kapali", "btn_sessiz",
  "ui_can_dolu", "ui_can_bos", "btn_dil_tr", "btn_dil_en",
  "btn_sol", "btn_sag", "btn_pompa", "btn_yeniden",
  "bar_yesil", "bar_mor", "bar_turuncu", "panel",
  "doku_kum", "doku_tahta", "kapak_tahta", "btn_zipla"
];

const OZ = window.OYUN_CONFIG.ozellik || {};
const SPRITELAR_PASIF = [
  ...(OZ.bolumSecimi ? ["btn_bolumler", "btn_bolum_daire", "panel_bolumler", "btn_sayfa_sol", "btn_sayfa_sag"] : []),
  ...(OZ.tamEkran ? ["btn_tamekran"] : [])
];
const CAN_MAX = window.OYUN_CONFIG.canSayisi || 3;

const SESLER = [
  "ses_pompa", "ses_sisme", "ses_sonme", "ses_yengec_pop", "ses_ahtapot_pop",
  "ses_kum_kazma", "ses_kapak", "ses_adim1", "ses_adim2", "ses_adim3",
  "ses_dusme", "ses_dustu", "ses_kum_dokul", "ses_kum_dok", "ses_olme", "ses_kazandi",
  "ses_ayak_vur", "ses_ruzgar", "ses_muzik"
];

const MUZIK_SES = 0.35;
let MUZIK = null;
const SES_IKON = ["btn_ses", "btn_muzik_kapali", "btn_sessiz"];
const sesDurumu = () => { const v = kayitOku("dpd_ses", null); return v !== null ? v : (kayitOku("dpd_muzik", true) ? 0 : 1); };
const muzikAcikMi = () => sesDurumu() === 0;

const KARELER = {
  reis_walk: [0, 1, 2, 3].map((i) => "reis_walk" + i),
  reis_fall: [0, 1, 2, 3].map((i) => "reis_fall" + i),
  reis_pump: ["reis_pump0", "reis_pump1"],
  reis_kaz: [0, 1, 2, 3, 4, 5].map((i) => "reis_kaz" + i),
  crab_walk: [0, 1, 2, 3].map((i) => "crab_walk" + i),
  octo_walk: [0, 1, 2].map((i) => "octo_walk" + i),
  bird_walk: [0, 1, 2, 3].map((i) => "bird_walk" + i),
  reis_egil: [0, 1, 2, 3, 4].map((i) => "reis_egil" + i)
};

const DUSMAN_TIP = {
  c: { ad: "crab", hiz: 65, w: 81, h: 63, renk: 0xff5a45 },
  o: { ad: "octo", hiz: 48, w: 99, h: 66, renk: 0xa652e8 },
  b: { ad: "bird", hiz: 115, w: 60, h: 46, ucar: true, renk: 0x35b8ff }
};

const YAZI = {
  fontFamily: "Fredoka, 'Arial Black', 'Trebuchet MS', Arial, sans-serif",
  fontStyle: "bold",
  color: "#ffffff",
  stroke: "#2a1810",
  strokeThickness: 8
};

const METIN = {
  en: {
    level: "LEVEL", score: "SCORE", best: "BEST", hint: "Tap the hatches to open them!",
    levels: "LEVELS", done: "LEVEL COMPLETE!", over: "GAME OVER",
    next: "NEXT LEVEL", harder: "PLAY HARDER!", ad: "WATCH AD, CONTINUE",
    startOver: "START OVER", adFail: "Ad not available, try again",
    combo: "COMBO!", spinach: "SPINACH TURBO!", treasure: "TREASURE!",
    stars: "STARS"
  },
  tr: {
    level: "BÖLÜM", score: "SKOR", best: "REKOR", hint: "Kapaklara dokun, açılsın!",
    levels: "BÖLÜMLER", done: "BÖLÜM TAMAM!", over: "OYUN BİTTİ",
    next: "SONRAKİ BÖLÜM", harder: "DAHA ZOR BAŞLA!", ad: "REKLAM İZLE, DEVAM ET",
    startOver: "BAŞTAN BAŞLA", adFail: "Reklam yüklenemedi, tekrar dene",
    combo: "KOMBO!", spinach: "ISPANAK GÜCÜ!", treasure: "HAZİNE!",
    stars: "YILDIZ"
  }
};

let DIL = kayitOku("dpd_dil", "en");
if (!METIN[DIL]) DIL = "en";
const metin = (k) => METIN[DIL][k];

function kayitOku(k, v) { try { const x = localStorage.getItem(k); return x === null ? v : JSON.parse(x); } catch (e) { return v; } }
function kayitYaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

function enYuksekBolum(enAz = 1) {
  const deger = Math.max(enAz, kayitOku("dpd_en_yuksek_bolum", 1), kayitOku("dpd_acilan_bolum", 1), kayitOku("dpd_bolum", 0) + 1);
  kayitYaz("dpd_en_yuksek_bolum", deger);
  return deger;
}

function yildizOku() { return kayitOku("dpd_yildizlar", {}) || {}; }
function yildizYaz(bolumIdx, yildiz) {
  const map = yildizOku();
  if ((map[bolumIdx] || 0) < yildiz) {
    map[bolumIdx] = yildiz;
    kayitYaz("dpd_yildizlar", map);
  }
}
function toplamYildiz() {
  const map = yildizOku();
  let t = 0;
  for (const k in map) t += (map[k] || 0);
  return t;
}

// Deterministik rastgele sayı (bölüm hazineleri hep aynı dengeli yerlerde doğsun)
function seededRng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let DOKU_ONBELLEK = null;

const renk32 = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
function carp(c, f) {
  let r = (c & 255) * f, g = ((c >>> 8) & 255) * f, b = ((c >>> 16) & 255) * f;
  if (r > 255) r = 255; if (g > 255) g = 255; if (b > 255) b = 255;
  return ((c & 0xff000000) | (b << 16) | (g << 8) | r) >>> 0;
}

class Oyun extends Phaser.Scene {
  constructor() { super("Oyun"); }

  init(data) {
    this.bolum = data && data.bolum !== undefined ? data.bolum : kayitOku("dpd_bolum", 0);
    if (this.bolum >= BOLUMLER.length) this.bolum = 0;
    this.skor = data && data.skor ? data.skor : 0;
    this.baslangicSkor = this.skor;
    this.tur = data && data.tur !== undefined ? data.tur : kayitOku("dpd_tur", 0);
    this.hizCarpan = 1 + 0.25 * this.tur;
    this.bolumdeOldu = !!(data && data.oldu);

    this.can = kayitOku("dpd_can", CAN_MAX);
    if (this.can <= 0) {
      this.can = CAN_MAX;
      kayitYaz("dpd_can", this.can);
      if (!(data && data.bolum !== undefined)) { this.bolum = 0; kayitYaz("dpd_bolum", 0); }
    }
    enYuksekBolum(this.bolum + 1);
  }

  preload() {
    [...SPRITELAR, ...SPRITELAR_PASIF].forEach((k) => this.load.image(k, "assets/" + k + ".png"));
    SESLER.forEach((k) => this.load.audio(k, "assets/ses/" + k + ".mp3"));
  }

  ses(key, ayar) {
    try { if (sesDurumu() < 2 && this.cache.audio.exists(key)) this.sound.play(key, ayar); } catch (e) {}
  }

  dusmeSesiDurdur() {
    const s = this.dusmeSes;
    if (!s) return;
    this.dusmeSes = null;
    try {
      this.tweens.add({ targets: s, volume: 0, duration: 80, onComplete: () => { try { s.stop(); s.destroy(); } catch (e) {} } });
    } catch (e) {}
  }

  geciciDoku(key) { (this.geciciDokular || (this.geciciDokular = [])).push(key); return key; }
  geciciDokulariSil() {
    for (const k of this.geciciDokular || []) if (this.textures.exists(k)) this.textures.remove(k);
    this.geciciDokular = [];
  }

  create() {
    this.geciciDokulariSil();
    if (this.dusmeSes) { try { this.dusmeSes.stop(); this.dusmeSes.destroy(); } catch (e) {} }
    if (this.ruzgarSes) { try { this.ruzgarSes.stop(); this.ruzgarSes.destroy(); } catch (e) {} }
    this.ruzgarSes = null;
    this.dusmeSes = null;
    this.kumSayac = 0;
    this.sonKumSes = 0;
    this.sonKazmaSes = 0;
    this.durum = "oyun";
    this.kare = 0;
    this.tuslar = { sol: false, sag: false };
    this.hitStop = 0;
    this.bolumPaneliAcik = false;

    // Yeni v2 oyun durumu
    this.combo = 0;
    this.maxCombo = 0;
    this.sonOlumZaman = 0;
    this.toplananHazine = 0;
    this.ispanakKalan = 0;
    this.bolumBaslangic = performance.now();
    this.sonZaman = 0;

    this.kareler = KARELER;
    this.backdrop = Vfx.createBackdrop(this, W, OY, ALT);
    this.vfx = Vfx.createEmitters(this);

    this.haritaYukle(BOLUMLER[this.bolum]);
    this.dokulariHazirla();
    this.altKaya();

    this.kumTex = this.textures.createCanvas(this.geciciDoku("zemin" + Date.now()), W, ALAN_H);
    this.add.image(0, OY, this.kumTex.key).setOrigin(0).setDepth(1);
    this.imgData = this.kumTex.context.createImageData(W, ALAN_H);
    this.piksel = new Uint32Array(this.imgData.data.buffer);

    this.kapakCizim = this.add.graphics().setDepth(2);
    this.kapakDegisti = true;
    this.kapakKur();
    this.hortum = this.add.graphics().setDepth(4.5);

    // Ispanak güç aurası (Reis arkasında)
    this.ispanakAura = this.add.circle(this.reis.x, this.reis.y - 54, 58, 0xffe45e, 0).setDepth(4.2);

    this.reis.spr = this.add.image(this.reis.x, this.reis.y, "reis_walk0").setOrigin(0.5, 1).setScale(REIS_OLCEK).setDepth(5);
    this.reis.squashX = 1;
    this.reis.squashY = 1;
    this.reis.coyote = 0;
    this.reis.ziplaTampon = 0;

    this.dusmanlar.forEach((d) => {
      d.spr = this.add.image(d.x, d.tip.ucar ? d.y - d.h / 2 : d.y, d.tip.ad + "_walk0")
        .setOrigin(0.5, d.tip.ucar ? 0.5 : 1)
        .setScale(DUSMAN_OLCEK)
        .setDepth(3);
    });

    this.kayalar.forEach((k) => {
      k.sx = k.gx * C;
      k.sy = OY + k.gy * C;
      k.spr = this.add.image(k.sx, k.sy, "kaya").setOrigin(0, 0).setDisplaySize(k.w * C, k.h * C).setDepth(3.5);
    });

    this.tehlikeKur();
    this.pervaneKur();
    this.hazineKur();
    this.ruzgarCizim = this.add.graphics().setDepth(6);
    this.ruzgarSay = 0;

    this.arayuz();
    this.kontroller();
    this.sesUygula();
    this.tumunuKirlet();
    this.kumCiz();

    // Açılış görseli yumuşakça kalkar
    const acilis = document.getElementById("acilis");
    if (acilis) {
      setTimeout(() => {
        acilis.classList.add("kapan");
        setTimeout(() => acilis.remove(), 600);
      }, Math.max(0, 1400 - performance.now()));
    }
  }

  // ---------- Katmanlı Jeolojik Zemin Dokuları ----------
  dokulariHazirla() {
    if (DOKU_ONBELLEK) { this.src = DOKU_ONBELLEK; return; }
    const doku = (key) => {
      const img = this.textures.get(key).getSourceImage();
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = ALAN_H;
      const cx = cv.getContext("2d");
      for (let y = 0; y < ALAN_H; y += img.height) {
        for (let x = 0; x < W; x += img.width) cx.drawImage(img, x, y);
      }
      return cx.getImageData(0, 0, W, ALAN_H).data;
    };
    const kum = doku("doku_kum"), tahta = doku("doku_tahta");
    const n = W * ALAN_H;
    const sinir = (v) => (v > 255 ? 255 : v < 0 ? 0 : v) | 0;

    const kumOut = new Uint32Array(n);
    const toprakOut = new Uint32Array(n);
    const kayaOut = new Uint32Array(n);
    const kapakOut = new Uint32Array(n);
    const magaraOut = new Uint32Array(n);

    for (let y = 0; y < ALAN_H; y++) {
      // Derinliğe göre hafif jeolojik toprak katmanı (strata) dalgalanması
      const derin = y / ALAN_H;
      const strata = 1 + Math.sin(y * 0.085) * 0.055 + Math.sin(y * 0.21) * 0.025;
      const dMul = 1 - derin * 0.14;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const p = i * 4;
        const r = kum[p], g = kum[p + 1], b = kum[p + 2];

        // 1. Akışkan Kum (KUM): Parlak sıcak bal sarısı plaj kumu
        kumOut[i] = renk32(
          sinir(r * 1.04 + 12),
          sinir(g * 1.02 + 8),
          sinir(b * 0.88 + 6)
        );

        // 2. Kazılabilir Sıkı Toprak (TOPRAK): Zengin katmanlı terracotta-kumtaşı
        const tf = strata * dMul;
        toprakOut[i] = renk32(
          sinir(r * 0.86 * tf),
          sinir(g * 0.67 * tf),
          sinir(b * 0.56 * tf)
        );

        // 3. Kırılmaz Ana Kaya (KAYA): Belirgin koyu kıyı arduvaz-granit kayası (taş blok blok dokusu!)
        const lum = r * 0.35 + g * 0.45 + b * 0.2;
        const brickY = ((y / 18) | 0);
        const bx = (x + (brickY & 1) * 20) % 40;
        const by = y % 18;
        const seam = (bx === 0 || by === 0) ? 0.72 : (bx === 1 || by === 1) ? 1.12 : 1.0;
        const kTone = (0.34 + (lum / 255) * 0.44) * seam;
        kayaOut[i] = renk32(
          sinir(112 * kTone + 10),
          sinir(106 * kTone + 12),
          sinir(118 * kTone + 14)
        );

        // 4. Kapak yedek doku
        kapakOut[i] = renk32(sinir(tahta[p] * 1.25), sinir(tahta[p + 1] * 1.12), sinir(tahta[p + 2] * 0.96));

        // 5. Mağara arka planı: Sıcak koyu yeraltı gölgesi
        magaraOut[i] = renk32(sinir(r * 0.25), sinir(g * 0.17), sinir(b * 0.13));
      }
    }

    this.src = {
      [KUM]: kumOut,
      [TOPRAK]: toprakOut,
      [KAYA]: kayaOut,
      [KAPAK]: kapakOut,
      magara: magaraOut
    };
    DOKU_ONBELLEK = this.src;
  }

  // Alt kontrol konsolu: oyulmuş gemi güvertesi & pirinç kenarlık
  altKaya() {
    const yuk = H - ALT;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = yuk;
    const cx = cv.getContext("2d");

    // Koyu denizci ahşap konsol arka planı
    const grd = cx.createLinearGradient(0, 0, 0, yuk);
    grd.addColorStop(0, "#4a2c16");
    grd.addColorStop(0.18, "#382010");
    grd.addColorStop(1, "#221208");
    cx.fillStyle = grd;
    cx.fillRect(0, 0, W, yuk);

    // Yatay tahta çizgileri
    cx.strokeStyle = "rgba(18,8,3,0.45)";
    cx.lineWidth = 3;
    for (let y = 44; y < yuk; y += 52) {
      cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke();
      cx.strokeStyle = "rgba(255,215,150,0.06)";
      cx.beginPath(); cx.moveTo(0, y + 3); cx.lineTo(W, y + 3); cx.stroke();
      cx.strokeStyle = "rgba(18,8,3,0.45)";
    }

    // Üst pirinç-altın şerit ayırıcı
    const rim = cx.createLinearGradient(0, 0, 0, 14);
    rim.addColorStop(0, "#ffe484");
    rim.addColorStop(0.55, "#c98524");
    rim.addColorStop(1, "#6b3c0c");
    cx.fillStyle = rim;
    cx.fillRect(0, 0, W, 14);
    cx.fillStyle = "#2a1810";
    cx.fillRect(0, 0, W, 3);
    cx.fillRect(0, 13, W, 3);

    // Dekoratif pirinç perçinler
    for (let x = 28; x < W; x += 66) {
      cx.fillStyle = "#7a4912";
      cx.beginPath(); cx.arc(x, 7.5, 4, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = "#fff1a8";
      cx.beginPath(); cx.arc(x - 1, 6.5, 1.8, 0, Math.PI * 2); cx.fill();
    }

    const key = this.geciciDoku("altkaya" + Date.now());
    this.textures.addCanvas(key, cv);
    this.add.image(0, ALT, key).setOrigin(0).setDepth(0.5);
  }

  haritaYukle(bolum) {
    this.g = new Uint8Array(GX * GY);
    this.srcI = new Int32Array(GX * GY);
    this.engel = new Uint8Array(GX * GY);
    this.durgun = new Uint8Array(GX * GY);
    this.kirli = new Uint8Array(GX * GY);
    this.dusmanlar = [];
    this.pervaneler = [];
    this.dikenler = [];
    this.testereler = [];
    this.toplar = [];
    this.ruzgarYon = new Uint8Array(GX * GY);
    this.reis = null;
    const satirlar = bolum.harita.slice();
    while (satirlar.length < SATIR) satirlar.push("#".repeat(SUTUN));

    for (let r = 0; r < SATIR; r++) {
      const s = satirlar[r].padEnd(SUTUN, "#");
      for (let c = 0; c < SUTUN; c++) {
        const ch = s[c];
        let tip = BOS;
        if (ch === "d") tip = TOPRAK;
        else if (ch === "s") tip = KUM;
        else if (ch === "#") tip = KAYA;
        else if (ch === "k") tip = KAPAK;
        for (let y = 0; y < HARITA_KARE; y++) {
          for (let x = 0; x < HARITA_KARE; x++) {
            const i = (r * HARITA_KARE + y) * GX + c * HARITA_KARE + x;
            this.g[i] = tip;
            this.srcI[i] = i;
          }
        }
        const px = c * KARE_PX + KARE_PX / 2, py = OY + (r + 1) * KARE_PX;
        let rx = px;
        if (ch === "R") {
          const kati = (k) => k === undefined || "#dskT".includes(k);
          if (kati(s[c - 1]) && !kati(s[c + 1])) rx = c * KARE_PX + 25;
          else if (kati(s[c + 1]) && !kati(s[c - 1])) rx = c * KARE_PX + KARE_PX - 25;
        }
        if (ch === "R") this.reis = { x: rx, y: py, w: 45, h: REIS_BOY, egik: false, vy: 0, yon: px > W / 2 ? -1 : 1, yerde: false, kare: 0, pompa: 0, olu: false };
        const tepe = OY + r * KARE_PX, taban = tepe + KARE_PX;
        if (ch === "A") this.dikenler.push({ tip: "yer", x: px, y0: taban - 48, y1: taban, gx: c * HARITA_KARE, gy: r * HARITA_KARE, aktif: true });
        if (ch === "W") this.dikenler.push({ tip: "tavan", x: px, y0: tepe, y1: tepe + 38, gx: c * HARITA_KARE, gy: r * HARITA_KARE, aktif: true });
        if (ch === "X") this.testereler.push({ mod: "sabit", x: px, y: taban - TESTERE_R, yon: 1, durum: "don", aci: 0 });
        if (ch === "N") this.testereler.push({ mod: "ray", x: px, y: taban - TESTERE_R, yon: 1, durum: "don", aci: 0 });
        if (ch === "Y" || ch === "Z") this.testereler.push({ mod: "firlat", x0: px, x: px, y: taban - TESTERE_R, yon: ch === "Y" ? 1 : -1, durum: "bekle", aci: 0 });
        if (ch === "S" || ch === "P") this.toplar.push({ mod: ch === "S" ? "oto" : "dokun", px, py: tepe + KARE_PX / 2, uz: (bolum.zincir || 4) * KARE_PX, amp: ch === "S" ? SALINIM_ACI : 0, acik: ch === "S", t: 0, x: px, y: tepe + KARE_PX / 2 });
        if (PERVANE_YON[ch]) this.pervaneler.push({ yon: PERVANE_YON[ch], px, py, acik: false });
        if (DUSMAN_TIP[ch]) {
          const t = DUSMAN_TIP[ch];
          this.dusmanlar.push({ tip: t, x: px, y: t.ucar ? py - KUS_HAVA : py, zemin: py, faz: Math.random() * 6.28, w: t.w, h: t.h, vy: 0, yon: bolum.dusmanYon || (Math.random() < 0.5 ? -1 : 1), kare: 0, sisme: 0, sonPompa: 0, olu: false });
        }
      }
    }

    this.kayalar = [];
    const alinmis = new Set();
    for (let r = 0; r < SATIR; r++) {
      const s = satirlar[r].padEnd(SUTUN, "#");
      for (let c = 0; c < SUTUN; c++) {
        if (s[c] !== "T" || alinmis.has(r * SUTUN + c)) continue;
        [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b]) => alinmis.add((r + a) * SUTUN + c + b));
        const k = { gx: c * HARITA_KARE, gy: r * HARITA_KARE, w: KAYA_BOY, h: KAYA_BOY, vy: 0, dy: 0, rx: 0, ry: 0 };
        this.kayalar.push(k);
        this.kayaYaz(k, TAS);
      }
    }
    if (!this.reis) this.reis = { x: 60, y: OY, w: 45, h: REIS_BOY, egik: false, vy: 0, yon: 1, yerde: false, kare: 0, pompa: 0, olu: false };

    this.magara = new Uint8Array(GX * GY);
    for (let x = 0; x < GX; x++) {
      let yer = false;
      for (let y = 0; y < GY; y++) {
        if (this.g[y * GX + x] !== BOS && this.g[y * GX + x] !== TAS) yer = true;
        if (yer) this.magara[y * GX + x] = 1;
      }
    }
  }

  // ---------- Gömülü Hazine Mücevherleri & Ispanak Gücü ----------
  hazineKur() {
    this.hazineler = [];
    const rng = seededRng(this.bolum + 101);
    const adaylar = [];

    // Kazılabilir toprak veya kum içindeki güvenli kareleri topla
    for (let r = 2; r < SATIR - 2; r++) {
      for (let c = 1; c < SUTUN - 1; c++) {
        const gx = c * HARITA_KARE + 3;
        const gy = r * HARITA_KARE + 3;
        const tip = this.g[gy * GX + gx];
        if (tip !== TOPRAK && tip !== KUM) continue;
        const px = c * KARE_PX + KARE_PX / 2;
        const py = OY + r * KARE_PX + KARE_PX / 2;
        if (Math.hypot(px - this.reis.x, py - (this.reis.y - 50)) < 95) continue;
        adaylar.push({ gx, gy, px, py });
      }
    }
    if (!adaylar.length) return;

    // Karıştır (Fisher-Yates)
    for (let i = adaylar.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = adaylar[i]; adaylar[i] = adaylar[j]; adaylar[j] = tmp;
    }

    const hedefAdet = Math.min(4, Math.max(2, Math.floor(adaylar.length / 22) + 2));
    const turler = [
      { key: "item_coin", puan: 100, renk: 0xffd94a, ispanak: false, tier: 0 },
      { key: "item_emerald", puan: 150, renk: 0x3ef2b0, ispanak: false, tier: 1 },
      { key: "item_ruby", puan: 250, renk: 0xff4b6e, ispanak: false, tier: 2 }
    ];

    const secilen = [];
    for (const a of adaylar) {
      if (secilen.length >= hedefAdet) break;
      if (secilen.some((s) => Math.hypot(s.px - a.px, s.py - a.py) < 115)) continue;
      secilen.push(a);
    }

    const ispanakEk = this.dusmanlar.length >= 2 && secilen.length >= 3;
    secilen.forEach((a, idx) => {
      const tur = (ispanakEk && idx === secilen.length - 1)
        ? { key: "item_spinach", puan: 200, renk: 0x6bff7b, ispanak: true, tier: 2 }
        : turler[idx % turler.length];
      const spr = this.add.image(a.px, a.py, tur.key)
        .setDisplaySize(32, 32)
        .setAlpha(0.32)
        .setDepth(2.6);
      const glint = this.add.image(a.px, a.py, "p_sparkle")
        .setScale(0.75)
        .setAlpha(0.6)
        .setDepth(2.7);
      this.hazineler.push({
        ...a,
        ...tur,
        spr,
        glint,
        acik: false,
        alindi: false,
        faz: rng() * 6.28
      });
    });
  }

  hazineGuncelle(dt, zaman) {
    const r = this.reis;
    for (const h of this.hazineler) {
      if (h.alindi) continue;
      if (!h.acik) {
        // Etraftaki hücrelerin en az yarısı kazıldıysa veya döküldüyse hazine ortaya çıkar!
        let bos = 0, top = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            top++;
            if (this.hucre(h.gx + dx, h.gy + dy) === BOS) bos++;
          }
        }
        // Gömülüyken hafif parıltı nabzı
        const pulse = 0.25 + 0.55 * Math.max(0, Math.sin(zaman * 0.004 + h.faz));
        h.glint.setAlpha(pulse).setScale(0.55 + pulse * 0.55).setRotation(zaman * 0.002);
        if (bos / top >= 0.45) {
          h.acik = true;
          h.spr.setAlpha(1).setDepth(4.2);
          h.glint.setDepth(4.3);
          this.tweens.add({ targets: h.spr, displayWidth: 42, displayHeight: 42, duration: 220, ease: "Back.Out" });
        }
      } else {
        const bob = Math.sin(zaman * 0.0055 + h.faz) * 4.5;
        h.spr.setPosition(h.px, h.py + bob);
        h.glint.setPosition(h.px + Math.cos(zaman * 0.004 + h.faz) * 14, h.py + bob - 12)
          .setAlpha(0.6 + 0.4 * Math.sin(zaman * 0.008))
          .setRotation(zaman * 0.003);

        // Reis topladı mı?
        if (!r.olu && Math.abs(h.px - r.x) < 42 && Math.abs(h.py - (r.y - r.h / 2)) < r.h / 2 + 22) {
          h.alindi = true;
          h.spr.destroy();
          h.glint.destroy();
          this.toplananHazine++;
          const carpan = this.ispanakKalan > 0 ? 2 : 1;
          const kazanc = h.puan * carpan;
          this.vfx.pickup(this, h.px, h.py, h.renk);
          if (h.ispanak) {
            this.ispanakKalan = ISPANAK_SURE;
            Vfx.Sfx.spinach(sesDurumu() < 2);
            this.vfx.callout(this, h.px, h.py - 30, metin("spinach"), "#7dff8a", 34);
            this.cameras.main.flash(180, 255, 240, 140, false);
          } else {
            Vfx.Sfx.gem(sesDurumu() < 2, h.tier);
          }
          this.puanEkle(kazanc, h.px, h.py - 10);
        }
      }
    }

    // Ispanak güç sayacı & altın aura
    if (this.ispanakKalan > 0) {
      this.ispanakKalan = Math.max(0, this.ispanakKalan - dt);
      const ratio = this.ispanakKalan / ISPANAK_SURE;
      this.ispanakAura
        .setPosition(r.x, r.y - r.h * 0.52)
        .setAlpha(0.24 + 0.14 * Math.sin(zaman * 0.02))
        .setScale(0.95 + 0.12 * Math.sin(zaman * 0.015));
      if (this.ispanakBarBg) {
        this.ispanakBarBg.setVisible(true);
        this.ispanakBarFill.setVisible(true).setScale(ratio, 1);
      }
    } else {
      this.ispanakAura.setAlpha(0);
      if (this.ispanakBarBg) {
        this.ispanakBarBg.setVisible(false);
        this.ispanakBarFill.setVisible(false);
      }
    }
  }

  // ---------- Yenilenmiş Denizci HUD Arayüzü ----------
  skorMetni() { return metin("score") + ": " + this.skor; }
  bolumMetni() { return metin("level") + " " + (this.bolum + 1); }
  ipucuMetni() { const h = BOLUMLER[this.bolum].ipucu; return h ? (typeof h === "string" ? h : h[DIL] || h.en) : metin("hint"); }

  arayuz() {
    // Üst ahşap-pirinç yarı saydam HUD şeridi
    const hudBg = this.add.graphics().setDepth(9);
    hudBg.fillStyle(0x2a1810, 0.72);
    hudBg.fillRoundedRect(12, 10, 232, 88, 18);
    hudBg.lineStyle(3.5, 0xe8b042, 0.95);
    hudBg.strokeRoundedRect(12, 10, 232, 88, 18);

    // Kalplerin arkasındaki zarif koyu kapsül
    hudBg.fillStyle(0x2a1810, 0.58);
    hudBg.fillRoundedRect(256, 28, 162, 54, 27);
    hudBg.lineStyle(3, 0xe8b042, 0.85);
    hudBg.strokeRoundedRect(256, 28, 162, 54, 27);

    this.bolumYazi = this.add.text(28, 18, this.bolumMetni(), { ...YAZI, fontSize: "26px", color: "#fff7db", strokeThickness: 6 }).setDepth(10);
    this.skorYazi = this.add.text(28, 52, this.skorMetni(), { ...YAZI, fontSize: "27px", color: "#ffe159", strokeThickness: 6 }).setDepth(10);

    // Can kalpleri
    this.kalpler = [0, 1, 2].slice(0, CAN_MAX).map((i) =>
      this.add.image(287 + i * 50, 55, i < this.can ? "ui_can_dolu" : "ui_can_bos").setDisplaySize(44, 40).setDepth(10)
    );

    // Sağ üst butonlar (Yeniden, Ses, Dil, Bölümler) — dengeli kompakt yerleşim
    let bx = W - 44;
    const step = OZ.bolumSecimi ? 74 : 88;
    const btnSz = OZ.bolumSecimi ? 68 : 78;
    const yer = () => { const x = bx; bx -= step; return x; };
    this.ikonButon(yer(), 55, "btn_yeniden", btnSz, () => {
      Vfx.Sfx.click(sesDurumu() < 2);
      this.scene.restart({ bolum: this.bolum, skor: this.baslangicSkor, tur: this.tur, oldu: this.bolumdeOldu });
    });
    this.muzikBtn = this.ikonButon(yer(), 55, SES_IKON[sesDurumu()], btnSz, () => this.sesDegistir());
    this.dilBtn = this.ikonButon(yer(), 55, "btn_dil_" + DIL, btnSz, () => this.dilDegistir());
    if (OZ.bolumSecimi) {
      this.ikonButon(yer(), 55, "btn_bolumler", btnSz, () => {
        Vfx.Sfx.click(sesDurumu() < 2);
        this.bolumSecimEkraniAc();
      });
    }
    if (OZ.tamEkran && !Ads.native && this.sys.game.device.fullscreen.available) {
      this.ikonButon(yer(), 55, "btn_tamekran", btnSz, () => {
        if (this.scale.isFullscreen) this.scale.stopFullscreen(); else this.scale.startFullscreen();
      });
    }

    // Ispanak Turbo enerji çubuğu (sadece güç aktifken görünür)
    this.ispanakBarBg = this.add.rectangle(W / 2, 114, 240, 14, 0x2a1810, 0.85)
      .setStrokeStyle(2.5, 0xffe46b, 1).setDepth(12).setVisible(false);
    this.ispanakBarFill = this.add.rectangle(W / 2 - 116, 114, 232, 8, 0x6bff7b, 1)
      .setOrigin(0, 0.5).setDepth(12.1).setVisible(false);

    // Zarif kayan bölüm ipucu şeridi
    this.ipucu = this.add.text(W / 2, 115, this.ipucuMetni(), {
      ...YAZI, fontSize: "24px", color: "#fff6cc", strokeThickness: 6
    }).setOrigin(0.5).setDepth(11).setAlpha(0);
    this.tweens.add({
      targets: this.ipucu,
      alpha: 1,
      duration: 280,
      onComplete: () => {
        this.tweens.add({ targets: this.ipucu, alpha: 0, delay: 3600, duration: 750 });
      }
    });
  }

  dilDegistir() {
    Vfx.Sfx.click(sesDurumu() < 2);
    DIL = DIL === "tr" ? "en" : "tr";
    kayitYaz("dpd_dil", DIL);
    this.dilBtn.setTexture("btn_dil_" + DIL);
    this.bolumYazi.setText(this.bolumMetni());
    this.skorYazi.setText(this.skorMetni());
    this.ipucu.setText(this.ipucuMetni());
  }

  kalpGuncelle(kaybedilen) {
    this.kalpler.forEach((k, i) => k.setTexture(i < this.can ? "ui_can_dolu" : "ui_can_bos"));
    if (kaybedilen !== undefined && this.kalpler[kaybedilen]) {
      const k = this.kalpler[kaybedilen];
      this.tweens.add({ targets: k, scaleX: k.scaleX * 1.55, scaleY: k.scaleY * 1.55, yoyo: true, duration: 180, repeat: 1 });
    }
  }

  muzikBaslat() {
    if (!muzikAcikMi() || !this.cache.audio.exists("ses_muzik")) return;
    if (MUZIK && MUZIK.isPlaying) return;
    if (this.sound.locked) { this.sound.once("unlocked", () => this.muzikBaslat()); return; }
    try {
      if (!MUZIK) MUZIK = this.sound.add("ses_muzik", { loop: true, volume: MUZIK_SES });
      MUZIK.play();
    } catch (e) {}
  }

  sesDegistir() {
    kayitYaz("dpd_ses", (sesDurumu() + 1) % 3);
    this.sesUygula();
    this.muzikBtn.setTexture(SES_IKON[sesDurumu()]);
    Vfx.Sfx.click(sesDurumu() < 2);
  }

  sesUygula() {
    const d = sesDurumu();
    this.sound.mute = d === 2;
    if (d === 2) { if (this.ruzgarSes) this.ruzgarSesiAyarla(false); this.dusmeSesiDurdur(); }
    if (d === 0) this.muzikBaslat();
    else if (MUZIK) { try { MUZIK.stop(); } catch (e) {} }
  }

  // ---------- Yıldızlı Sayfalı Bölüm Seçim Ekranı ----------
  bolumSecimEkraniAc() {
    if (this.bolumPaneliAcik) return;
    this.bolumPaneliAcik = true;

    const overlay = this.add.container(0, 0).setDepth(60);
    const bg = this.add.rectangle(W / 2, H / 2, W, H, 0x0c0704, 0.72).setInteractive();
    overlay.add(bg);

    const panelH = 1020, panelW = Math.round(panelH * 0.64);
    const panelY = H / 2;
    const panel = this.add.image(W / 2, panelY, "panel_bolumler").setDisplaySize(panelW, panelH);
    overlay.add(panel);

    const baslik = this.add.text(W / 2, panelY - 285, metin("levels"), {
      ...YAZI, fontSize: "42px", color: "#ffe066", strokeThickness: 8
    }).setOrigin(0.5);
    overlay.add(baslik);

    // Toplam kazanılan yıldız sayacı
    const maxStar = BOLUMLER.length * 3;
    const starBadge = this.add.text(W / 2, panelY - 235, `★ ${toplamYildiz()} / ${maxStar}`, {
      ...YAZI, fontSize: "24px", color: "#fff3b8", strokeThickness: 6
    }).setOrigin(0.5);
    overlay.add(starBadge);

    const kapatBtn = this.add.text(W / 2 + panelW / 2 - 74, panelY - 285, "✖", {
      ...YAZI, fontSize: "38px", color: "#ff7675", strokeThickness: 6
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    kapatBtn.on("pointerdown", () => {
      Vfx.Sfx.click(sesDurumu() < 2);
      this.bolumPaneliAcik = false;
      overlay.destroy();
    });
    overlay.add(kapatBtn);

    const toplamGosterilecek = Math.min(enYuksekBolum(this.bolum + 1), BOLUMLER.length);
    const yildizMap = yildizOku();

    const sutunSayisi = 3, satirSayisi = 4, sayfaBasi = sutunSayisi * satirSayisi;
    const butonCapi = 108, aralikX = 148, aralikY = 142;
    const baslangicX = W / 2 - aralikX;
    const baslangicY = panelY - 155;
    const sayfaSayisi = Math.max(1, Math.ceil(toplamGosterilecek / sayfaBasi));
    let sayfa = Math.min(sayfaSayisi - 1, Math.floor(Math.min(this.bolum, toplamGosterilecek - 1) / sayfaBasi));

    const izgara = this.add.container(0, 0);
    overlay.add(izgara);

    const sayfaCiz = () => {
      izgara.removeAll(true);
      const ilk = sayfa * sayfaBasi, bitis = Math.min(toplamGosterilecek, ilk + sayfaBasi);
      for (let idx = ilk; idx < bitis; idx++) {
        const k = idx - ilk;
        const bx = baslangicX + (k % sutunSayisi) * aralikX;
        const by = baslangicY + Math.floor(k / sutunSayisi) * aralikY;

        const btnItem = this.add.image(bx, by, "btn_bolum_daire")
          .setDisplaySize(butonCapi, butonCapi)
          .setInteractive({ useHandCursor: true });

        const noTxt = this.add.text(bx, by - 6, (idx + 1).toString(), {
          ...YAZI, fontSize: "40px", color: idx === this.bolum ? "#ffeaa7" : "#ffffff", strokeThickness: 7
        }).setOrigin(0.5);

        izgara.add(btnItem);
        izgara.add(noTxt);

        // Altında kazanılmış mini yıldızlar (madalyonun üstünde görünür!)
        const ySayi = yildizMap[idx] || 0;
        for (let s = 0; s < 3; s++) {
          const st = this.add.image(bx + (s - 1) * 26, by + 40, s < ySayi ? "ui_star_full" : "ui_star_empty")
            .setDisplaySize(26, 26);
          izgara.add(st);
        }

        if (idx === this.bolum) {
          btnItem.setTint(0xfff5cc);
          this.tweens.add({
            targets: btnItem,
            scaleX: (butonCapi / btnItem.width) * 1.07,
            scaleY: (butonCapi / btnItem.height) * 1.07,
            yoyo: true,
            repeat: -1,
            duration: 580
          });
        }

        const hedefBolum = idx;
        btnItem.on("pointerdown", () => {
          this.ses("ses_kapak", { volume: 0.7 });
          this.bolumPaneliAcik = false;
          overlay.destroy();
          this.scene.restart({ bolum: hedefBolum, skor: 0, tur: this.tur });
        });
      }
      sayfaTxt.setText((sayfa + 1) + " / " + sayfaSayisi);
      solOk.setAlpha(sayfa > 0 ? 1 : 0.35);
      sagOk.setAlpha(sayfa < sayfaSayisi - 1 ? 1 : 0.35);
    };

    const okY = panelY + 372, okBoy = 92;
    const okButon = (x, key, yon) => {
      const b = this.add.image(x, okY, key).setInteractive({ useHandCursor: true });
      const olcek = okBoy / b.width;
      b.setScale(olcek);
      b.on("pointerdown", () => {
        b.setScale(olcek * 0.9);
        const yeni = sayfa + yon;
        if (yeni < 0 || yeni >= sayfaSayisi) return;
        sayfa = yeni;
        Vfx.Sfx.click(sesDurumu() < 2);
        sayfaCiz();
      });
      const geri = () => b.setScale(olcek);
      b.on("pointerup", geri);
      b.on("pointerout", geri);
      overlay.add(b);
      return b;
    };
    const solOk = okButon(W / 2 - 150, "btn_sayfa_sol", -1);
    const sagOk = okButon(W / 2 + 150, "btn_sayfa_sag", 1);
    const sayfaTxt = this.add.text(W / 2, okY, "", { ...YAZI, fontSize: "34px", color: "#ffe066", strokeThickness: 7 }).setOrigin(0.5);
    overlay.add(sayfaTxt);

    sayfaCiz();
  }

  ikonButon(x, y, key, boyut, bas, birak) {
    const b = this.add.image(x, y, key).setDepth(20).setInteractive({ useHandCursor: true });
    const olcek = boyut / b.width;
    b.setScale(olcek);
    b.on("pointerdown", () => { b.setScale(olcek * 0.9); b.setTint(0xfff0cc); bas && bas(); });
    const geri = () => { b.setScale(olcek); b.clearTint(); birak && birak(); };
    b.on("pointerup", geri);
    b.on("pointerout", geri);
    return b;
  }

  kontroller() {
    this.input.addPointer(3);
    this.ikonButon(91, KONTROL_Y, "btn_sol", 164, () => (this.tuslar.sol = true), () => (this.tuslar.sol = false));
    this.ikonButon(263, KONTROL_Y, "btn_sag", 164, () => (this.tuslar.sag = true), () => (this.tuslar.sag = false));
    this.egilBtn = this.ikonButon(435, KONTROL_Y, "btn_egil", 160, () => this.egilTikla());
    this.ikonButon(618, KONTROL_Y, "btn_pompa", 178, () => this.pompala());
    this.ikonButon(618, KONTROL_Y - 166, "btn_zipla", 118, () => this.ziplaIstek()).setAlpha(0.95);

    this.add.text(W - 12, H - 8, (window.OYUN_CONFIG && OYUN_CONFIG.surum) || "v2.0", {
      fontFamily: "Arial", fontWeight: "bold", fontSize: "20px", color: "#ffe6a8", stroke: "#2a1810", strokeThickness: 4
    }).setOrigin(1, 1).setDepth(30).setAlpha(0.85);

    // Kapaklara dokunma
    this.input.on("pointerdown", (p) => {
      if (this.durum !== "oyun" || this.bolumPaneliAcik || p.y < OY || p.y >= ALT) return;
      const gx = Math.floor(p.x / C), gy = Math.floor((p.y - OY) / C);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const x = gx + dx, y = gy + dy;
          if (x >= 0 && x < GX && y >= 0 && y < GY && this.g[y * GX + x] === KAPAK) { this.kapakAc(x, y); return; }
        }
      }
    });

    // Klavye kontrolleri
    const k = this.input.keyboard;
    if (k) {
      k.on("keydown-LEFT", () => (this.tuslar.sol = true));
      k.on("keyup-LEFT", () => (this.tuslar.sol = false));
      k.on("keydown-RIGHT", () => (this.tuslar.sag = true));
      k.on("keyup-RIGHT", () => (this.tuslar.sag = false));
      k.on("keydown-SPACE", () => this.pompala());
      k.on("keydown-DOWN", () => { if (!this.reis.egik) this.egilTikla(); });
      k.on("keydown-UP", () => { if (this.reis.egik) this.egilTikla(); else this.ziplaIstek(); });
      k.on("keydown-R", () => this.scene.restart({ bolum: this.bolum, skor: this.baslangicSkor, tur: this.tur, oldu: this.bolumdeOldu }));
    }
  }

  egilTikla() {
    const r = this.reis;
    if (this.durum !== "oyun" || r.olu) return;
    if (!r.egik) { r.egik = true; r.squashX = 1.15; r.squashY = 0.85; }
    else if (this.kalkabilir(r)) { r.egik = false; r.squashX = 0.9; r.squashY = 1.12; }
  }

  // Zıplama tamponu ile daha akıcı mobil kontrol
  ziplaIstek() {
    const r = this.reis;
    if (this.durum !== "oyun" || r.olu) return;
    r.ziplaTampon = ZIPLA_TAMPON;
    this.ziplaDene();
  }

  ziplaDene() {
    const r = this.reis;
    if (this.durum !== "oyun" || r.olu || r.ziplaTampon <= 0) return;
    if (!r.yerde && r.coyote <= 0) return;
    if (r.egik) { if (this.kalkabilir(r)) r.egik = false; else return; }
    r.vy = -ZIPLA_V;
    r.yerde = false;
    r.coyote = 0;
    r.ziplaTampon = 0;
    r.zipliyor = true;
    r.ziplaGecen = 0;
    r.idleSure = 0;
    r.squashX = 0.84;
    r.squashY = 1.18;
    this.vfx.stepDust(r.x, r.y - 4, 5);
    this.ses("ses_adim2", { volume: 0.7, detune: 400 });
  }

  // ---------- Kaya ----------
  kayaYaz(k, tip) {
    for (let y = k.gy; y < k.gy + k.h; y++) {
      for (let x = k.gx; x < k.gx + k.w; x++) {
        if (y < 0 || y >= GY) continue;
        const i = y * GX + x;
        this.g[i] = tip;
        this.kirlet(i);
      }
    }
  }

  kayaOnde(r, yon) {
    const b = this.govde(r, yon);
    const sx = yon > 0 ? b.x1 : b.x0;
    for (const k of this.kayalar) {
      if (sx < k.gx || sx >= k.gx + k.w) continue;
      for (let y = b.y0; y <= b.y1; y++) if (y >= k.gy && y < k.gy + k.h) return k;
    }
    return null;
  }

  kayaIt(r, k, yon, hizx) {
    const kenar = yon > 0 ? k.gx * C - (r.x + r.w / 2) : (r.x - r.w / 2) - (k.gx + k.w) * C;
    if (kenar < 1.5) this.kayaKay(k, yon, 0, true);
    return this.yatay(r, hizx * KAYA_ITME, false);
  }

  kayaKay(k, sx, sy, reisItiyor) {
    if (k.gx + sx < 0 || k.gx + sx + k.w > GX) return false;
    if (sx) { const cx = sx > 0 ? k.gx + k.w : k.gx - 1; for (let y = k.gy; y < k.gy + k.h; y++) if (this.hucre(cx, y) !== BOS) return false; }
    if (sy) {
      const cy = sy > 0 ? k.gy + k.h : k.gy - 1;
      if (cy < 0) return false;
      for (let x = k.gx; x < k.gx + k.w; x++) if (this.hucre(x, cy) !== BOS) return false;
    }
    const r = this.reis;
    const nx0 = (k.gx + sx) * C, nx1 = (k.gx + sx + k.w) * C, ny0 = OY + (k.gy + sy) * C, ny1 = OY + (k.gy + sy + k.h) * C;
    const uste = !r.olu && r.yerde && Math.floor((r.y - OY) / C) === k.gy && r.x + r.w / 2 > k.gx * C && r.x - r.w / 2 < (k.gx + k.w) * C;
    if (uste && sy < 0) { const bb = this.govde(r, 0, -C); for (let x = bb.x0; x <= bb.x1; x++) if (this.katiMi(x, bb.y0)) return false; }
    if (!r.olu && !reisItiyor && !uste) {
      const ox = Math.min(nx1, r.x + r.w / 2) - Math.max(nx0, r.x - r.w / 2), oy = Math.min(ny1, r.y) - Math.max(ny0, r.y - r.h);
      if (ox > 2 && oy > 2) { if (sy > 0) this.olum(); else return false; }
    }
    if (sx) {
      const ex = sx > 0 ? k.gx : k.gx + k.w - 1, yx = sx > 0 ? k.gx + k.w : k.gx - 1;
      for (let y = k.gy; y < k.gy + k.h; y++) { this.g[y * GX + ex] = BOS; this.kirlet(y * GX + ex); this.g[y * GX + yx] = TAS; this.kirlet(y * GX + yx); }
    }
    if (sy) {
      const ey = sy > 0 ? k.gy : k.gy + k.h - 1, yy = sy > 0 ? k.gy + k.h : k.gy - 1;
      for (let x = k.gx; x < k.gx + k.w; x++) {
        this.g[ey * GX + x] = BOS; this.kirlet(ey * GX + x);
        if (yy < GY) { this.g[yy * GX + x] = TAS; this.kirlet(yy * GX + x); }
      }
    }
    k.gx += sx; k.gy += sy;
    if (uste) {
      if (sx) this.yatay(r, sx * C, false);
      if (sy) r.y += sy * C;
    }
    for (const d of this.dusmanlar) {
      if (d.olu) continue;
      const ox = Math.min(nx1, d.x + d.w / 2) - Math.max(nx0, d.x - d.w / 2), oy = Math.min(ny1, d.y) - Math.max(ny0, d.y - d.h);
      if (ox > 4 && oy > 4) this.patlat(d, 300);
    }
    return true;
  }

  kayaGuncelle(dt) {
    for (const k of this.kayalar) {
      if (k.gy > GY + 2) { if (k.spr) { k.spr.destroy(); k.spr = null; } continue; }
      const ym = k.gy + (k.h >> 1), xm = k.gx + (k.w >> 1);
      let yukari = false;
      if (this.ruzgarAt(k.gx - 1, ym) === 1) k.rx += RUZGAR_HIZ * 0.7 * dt;
      else if (this.ruzgarAt(k.gx + k.w, ym) === 2) k.rx -= RUZGAR_HIZ * 0.7 * dt;
      else k.rx = 0;
      if (this.ruzgarAt(xm, k.gy + k.h) === 3) { yukari = true; k.ry += 85 * dt; } else k.ry = 0;
      while (Math.abs(k.rx) >= C) { const s = Math.sign(k.rx); if (!this.kayaKay(k, s, 0, false)) { k.rx = 0; break; } k.rx -= s * C; }
      if (yukari) {
        k.vy = 0; k.dy = 0;
        while (k.ry >= C) { if (!this.kayaKay(k, 0, -1, false)) { k.ry = 0; break; } k.ry -= C; }
      } else {
        let bos = true;
        for (let x = k.gx; x < k.gx + k.w && bos; x++) if (this.hucre(x, k.gy + k.h) !== BOS) bos = false;
        if (bos) {
          k.vy = Math.min(k.vy + YERCEKIMI * dt, MAX_DUSME);
          k.dy += k.vy * dt;
          while (k.dy >= C) { if (!this.kayaKay(k, 0, 1, false)) { k.vy = 0; k.dy = 0; break; } k.dy -= C; }
        } else {
          if (k.vy > 300) {
            this.cameras.main.shake(110, 0.0055);
            this.ses("ses_dustu", { volume: 0.85 });
            this.vfx.landRing(this, (k.gx + k.w / 2) * C, OY + (k.gy + k.h) * C, true);
            Vfx.vibrate(25);
          }
          k.vy = 0; k.dy = 0;
          let sol = 0, sag = 0;
          for (let x = 0; x < k.w; x++) if (this.hucre(k.gx + x, k.gy + k.h) !== BOS) { if (x < k.w / 2) sol++; else sag++; }
          if (sol + sag > 0 && sol + sag <= 4) {
            const yon = sol > sag ? 1 : -1;
            k.dev = (k.dev || 0) + 150 * dt;
            while (k.dev >= C) { k.dev -= C; if (!this.kayaKay(k, yon, 0, false)) { k.dev = 0; break; } }
          } else k.dev = 0;
        }
      }
      k.sx = k.gx * C; k.sy = OY + k.gy * C;
      k.spr.setPosition(k.sx, k.sy);
    }
  }

  // ---------- Tehlikeler ----------
  tehlikeKur() {
    this.dikenler.forEach((d) => {
      const yer = d.tip === "yer";
      d.spr = this.add.image(d.x, yer ? d.y1 : d.y0, yer ? "spike_up" : "spike_dn")
        .setOrigin(0.5, yer ? 1 : 0).setDisplaySize(36, yer ? 48 : 38).setDepth(3);
    });
    this.testereler.forEach((t) => {
      t.spr = this.add.image(t.x, t.y, "saw").setDisplaySize(68, 68).setDepth(3.6);
      if (t.mod === "firlat") {
        t.spr.setInteractive(new Phaser.Geom.Circle(72, 72, 95), Phaser.Geom.Circle.Contains);
        t.spr.on("pointerdown", () => this.testereFirlat(t));
        // Fırlatılabilir testere için hafif altın parıltı göstergesi
        t.halka = this.add.circle(t.x, t.y, 38, 0xffe46b, 0).setStrokeStyle(3, 0xffe46b, 0.7).setDepth(3.55);
      }
    });
    this.toplar.forEach((b) => {
      b.spr = this.add.image(b.px, b.py + b.uz, "ball").setDisplaySize(64, 64).setDepth(4);
      if (b.mod === "dokun") {
        b.spr.setInteractive(new Phaser.Geom.Circle(72, 72, 95), Phaser.Geom.Circle.Contains);
        b.spr.on("pointerdown", () => this.topDokun(b));
      }
    });
    this.zincirG = this.add.graphics().setDepth(3.9);
  }

  testereFirlat(t) {
    if (this.durum !== "oyun" || t.durum !== "bekle") return;
    t.durum = "ucus";
    if (t.halka) { t.halka.destroy(); t.halka = null; }
    this.vfx.shockwave(this, t.x, t.y, 0xffe46b, 50);
    this.ses("ses_kapak", { volume: 0.55, detune: 600 });
  }

  topDokun(b) {
    if (this.durum !== "oyun") return;
    b.acik = !b.acik;
    if (b.acik) b.t = 0;
    Vfx.Sfx.click(sesDurumu() < 2);
  }

  reisOldur() { if (!this.reis.olu) this.olum(); }

  daireKutu(cx, cy, rad, x0, y0, x1, y1) {
    const nx = Math.max(x0, Math.min(cx, x1)), ny = Math.max(y0, Math.min(cy, y1));
    return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) < rad * rad;
  }

  daireVurus(cx, cy, rad, dusmanlari = true) {
    const r = this.reis;
    if (!r.olu && this.daireKutu(cx, cy, rad, r.x - r.w / 2 + 5, r.y - r.h + 6, r.x + r.w / 2 - 5, r.y - 2)) this.reisOldur();
    if (!dusmanlari) return;
    for (const d of this.dusmanlar) {
      if (d.olu) continue;
      if (this.daireKutu(cx, cy, rad, d.x - d.w / 2 + 6, d.y - d.h + 6, d.x + d.w / 2 - 6, d.y - 2)) this.patlat(d, 250);
    }
  }

  dikenDoluluk(d) {
    let n = 0;
    for (let y = d.gy; y < d.gy + HARITA_KARE; y++) for (let x = d.gx; x < d.gx + HARITA_KARE; x++) if (this.hucre(x, y) !== BOS) n++;
    return n / (HARITA_KARE * HARITA_KARE);
  }

  tehlikeGuncelle(dt, zaman) {
    const r = this.reis;
    for (const d of this.dikenler) {
      if (this.kare % 4 === 0) { d.aktif = this.dikenDoluluk(d) < 0.5; d.spr.setVisible(d.aktif); }
      if (!d.aktif) continue;
      const x0 = d.x - 12, x1 = d.x + 12, y0 = d.tip === "yer" ? d.y1 - 44 : d.y0, y1 = d.tip === "yer" ? d.y1 : d.y0 + 34;
      if (!r.olu && r.x + r.w / 2 - 6 > x0 && r.x - r.w / 2 + 6 < x1 && Math.min(y1, r.y) - Math.max(y0, r.y - r.h) > 5) this.reisOldur();
    }
    for (const t of this.testereler) {
      if (t.halka) t.halka.setAlpha(0.35 + 0.4 * Math.sin(zaman * 0.008)).setScale(0.95 + 0.08 * Math.sin(zaman * 0.008));
      if (t.mod === "ray") {
        const nx = t.x + t.yon * RAY_HIZ * dt, cx = Math.floor((nx + t.yon * TESTERE_R) / C);
        let engel = cx < 0 || cx >= GX;
        for (const oy of [-18, 0, 18]) if (this.hucre(cx, Math.floor((t.y + oy - OY) / C)) !== BOS) engel = true;
        if (engel) t.yon *= -1; else t.x = nx;
      } else if (t.mod === "firlat" && t.durum === "ucus") {
        let kalan = FIRLAMA_HIZ * dt;
        while (kalan > 0) {
          const ad = Math.min(2, kalan), nx = t.x + t.yon * ad, cx = Math.floor((nx + t.yon * TESTERE_R) / C);
          let engel = cx < 0 || cx >= GX, kapaga = false;
          for (const oy of [-18, 0, 18]) {
            const hv = this.hucre(cx, Math.floor((t.y + oy - OY) / C));
            if (hv !== BOS) engel = true;
            if (hv === KAPAK) kapaga = true;
          }
          if (engel && kapaga) { t.durum = "bekle"; t.x = t.x0; break; }
          if (engel) {
            t.durum = "bitti";
            t.spr.setTint(0x777777);
            this.vfx.dig(t.x, t.y);
            this.cameras.main.shake(70, 0.003);
            break;
          }
          t.x = nx; kalan -= ad;
          this.daireVurus(t.x, t.y, TESTERE_R);
        }
      }
      t.aci += dt * (t.durum === "bekle" ? 1.4 : t.durum === "bitti" ? 0 : 9) * (t.mod === "firlat" ? t.yon : 1);
      t.spr.setPosition(t.x, t.y).setRotation(t.aci);
      if (t.durum !== "bekle" && t.durum !== "bitti") this.daireVurus(t.x, t.y, TESTERE_R, t.mod === "firlat");
    }
    const g = this.zincirG;
    g.clear();
    for (const b of this.toplar) {
      b.t += dt;
      const hedef = b.acik ? SALINIM_ACI : 0;
      b.amp += Math.max(-0.7 * dt, Math.min(0.7 * dt, hedef - b.amp));
      const aci = b.amp * Math.sin(b.t * 2 * Math.PI / SALINIM_SURE);
      b.x = b.px + b.uz * Math.sin(aci); b.y = b.py + b.uz * Math.cos(aci);
      b.spr.setPosition(b.x, b.y).setRotation(aci * 0.4);
      if (b.amp > 0.15) this.daireVurus(b.x, b.y, TOP_R);
      this.zincirCiz(g, b);
    }
  }

  zincirCiz(g, b) {
    const dx = b.x - b.px, dy = b.y - b.py, uz = Math.hypot(dx, dy), n = Math.max(2, Math.floor(uz / 13));
    const aa = Math.atan2(dy, dx), ca = Math.cos(aa), sa = Math.sin(aa);
    const elips = (cx, cy, a, bb, pts = 16) => {
      const o = [];
      for (let k = 0; k <= pts; k++) {
        const th = (k / pts) * Math.PI * 2, ex = Math.cos(th) * a, ey = Math.sin(th) * bb;
        o.push({ x: cx + ex * ca - ey * sa, y: cy + ex * sa + ey * ca });
      }
      return o;
    };
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, cx = b.px + dx * f * 0.96, cy = b.py + dy * f * 0.96;
      const yuz = i % 2 === 0, bb = yuz ? 5.2 : 2.2, a = 9;
      const p = elips(cx, cy, a, bb);
      g.lineStyle(yuz ? 4.4 : 3.6, 0x2a1810, 1).strokePoints(p, true, true);
      g.lineStyle(yuz ? 2.2 : 1.8, yuz ? 0xc2ccd6 : 0x87929d, 1).strokePoints(p, true, true);
    }
    g.fillStyle(0x2a1810, 1).fillCircle(b.px, b.py, 10);
    g.fillStyle(0xd49b38, 1).fillCircle(b.px, b.py, 7.5);
    g.fillStyle(0xffe894, 1).fillCircle(b.px - 1.5, b.py - 1.5, 3.5);
  }

  kalkabilir(r) {
    const b = this.govde({ x: r.x, y: r.y, w: r.w, h: REIS_BOY });
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (this.katiMi(x, y)) return false;
    return true;
  }

  // ---------- Rüzgar / Tiki Taş Heykel ----------
  pervaneKur() {
    const fw = HEYKEL_EN, fh = HEYKEL_BOY;
    const ax = fw * HEYKEL_AGIZ_X, ay = fh * HEYKEL_AGIZ_Y;
    this.pervaneler.forEach((p) => {
      p.dx = p.yon === "r" ? 1 : p.yon === "l" ? -1 : 0;
      p.dy = p.yon === "d" ? 1 : p.yon === "u" ? -1 : 0;
      p.cx = p.px;
      if (p.dx) p.cy = p.py - fh / 2;
      else if (p.yon === "u") p.cy = p.py - fw / 2;
      else p.cy = p.py - KARE_PX + fw / 2;
      p.yari = fh * 0.38;
      p.on = fw / 2;
      if (p.yon === "r") { p.mx = p.cx + ax; p.my = p.cy + ay; }
      else if (p.yon === "l") { p.mx = p.cx - ax; p.my = p.cy + ay; }
      else if (p.yon === "u") { p.mx = p.cx + ay; p.my = p.cy - ax; }
      else { p.mx = p.cx - ay; p.my = p.cy + ax; }

      const spr = this.add.image(p.cx, p.cy, "pervane_kapali").setDisplaySize(fw, fh).setDepth(3);
      if (p.yon === "l") spr.setFlipX(true);
      if (p.yon === "u") spr.setAngle(-90);
      if (p.yon === "d") spr.setAngle(90);
      spr.setInteractive({ useHandCursor: true });
      spr.on("pointerdown", () => this.pervaneTikla(p));
      p.spr = spr;
      p.hucre = new Int32Array(0); p.menzil = [];
      p.isin = [];
      for (let n = 0; n < 32; n++) p.isin.push({ a: Math.random() * 2 - 1, t: Math.random(), v: 0.6 + Math.random() * 0.8 });
    });
  }

  pervaneTikla(p) {
    if (this.durum !== "oyun") return;
    p.acik = !p.acik;
    p.spr.setTexture(p.acik ? "pervane_acik" : "pervane_kapali").setDisplaySize(HEYKEL_EN, HEYKEL_BOY);
    this.tweens.add({ targets: p.spr, displayWidth: HEYKEL_EN * 1.1, displayHeight: HEYKEL_BOY * 0.94, yoyo: true, duration: 95 });
    Vfx.Sfx.click(sesDurumu() < 2);
    this.ruzgarKur();
  }

  ruzgarKur() {
    this.ruzgarYon.fill(0);
    const kod = { r: 1, l: 2, u: 3, d: 4 };
    for (const p of this.pervaneler) {
      p.hucre = new Int32Array(0); p.menzil = [];
      if (!p.acik) continue;
      const gx0 = Math.floor(p.cx / C), gy0 = Math.floor((p.cy - OY) / C), bh = Math.floor(p.yari / C);
      const dx = p.dx, dy = p.dy;
      p.adim = dx + dy * GX;
      const liste = [];
      for (let o = -bh; o <= bh; o++) {
        let x = gx0 + (dx ? 0 : o), y = gy0 + (dy ? 0 : o), n = 0;
        for (let k = 0; k < RUZGAR_MENZIL; k++, x += dx, y += dy) {
          if (x < 0 || x >= GX || y < 0 || y >= GY) break;
          const i = y * GX + x, h = this.g[i];
          if (h !== BOS && h !== KUM) break;
          liste.push(i); this.ruzgarYon[i] = kod[p.yon]; n++;
        }
        p.menzil.push(n * C);
      }
      p.hucre = Int32Array.from(liste);
    }
  }

  ruzgarSesiAyarla(acik) {
    if (acik) {
      if (this.ruzgarSes || sesDurumu() === 2 || !this.cache.audio.exists("ses_ruzgar")) return;
      try {
        const s = this.sound.add("ses_ruzgar", { loop: true, volume: 0 });
        s.play();
        this.tweens.add({ targets: s, volume: 0.45, duration: 300 });
        this.ruzgarSes = s;
      } catch (e) { this.ruzgarSes = null; }
    } else if (this.ruzgarSes) {
      const s = this.ruzgarSes;
      this.ruzgarSes = null;
      try { this.tweens.add({ targets: s, volume: 0, duration: 250, onComplete: () => { try { s.stop(); s.destroy(); } catch (e) {} } }); } catch (e) {}
    }
  }

  ruzgarGuncelle(dt, zaman) {
    if (!this.pervaneler.length) return;
    this.ruzgarSay++;
    const aktif = this.pervaneler.some((p) => p.acik);
    this.ruzgarSesiAyarla(aktif && this.durum === "oyun");
    if (aktif && this.ruzgarSay % (this.kayalar.length ? 1 : 8) === 0) this.ruzgarKur();
    const g = this.ruzgarCizim;
    g.clear();
    if (!aktif) return;

    for (const p of this.pervaneler) {
      if (!p.acik) continue;
      const dx = p.dx, dy = p.dy, mx = p.mx, my = p.my;
      const nx = dy ? 1 : 0, ny = dx ? 1 : 0;

      const maxUz = Math.max(...p.menzil, 0);
      if (maxUz > p.on + 20) {
        const uLen = maxUz - p.on;
        const w0 = 10, w1 = p.yari * 0.85;
        const cone = [
          { x: mx - nx * w0, y: my - ny * w0 },
          { x: mx + dx * uLen - nx * w1, y: my + dy * uLen - ny * w1 },
          { x: mx + dx * uLen + nx * w1, y: my + dy * uLen + ny * w1 },
          { x: mx + nx * w0, y: my + ny * w0 }
        ];
        g.fillStyle(0x7ff5ff, 0.10).fillPoints(cone);

        const inner = [
          { x: mx - nx * (w0 * 0.5), y: my - ny * (w0 * 0.5) },
          { x: mx + dx * uLen - nx * (w1 * 0.45), y: my + dy * uLen - ny * (w1 * 0.45) },
          { x: mx + dx * uLen + nx * (w1 * 0.45), y: my + dy * uLen + ny * (w1 * 0.45) },
          { x: mx + nx * (w0 * 0.5), y: my + ny * (w0 * 0.5) }
        ];
        g.fillStyle(0xffffff, 0.08).fillPoints(inner);

        for (let h = 0; h < 2; h++) {
          const ph = ((zaman / 340 + h * 0.5) % 1);
          g.lineStyle(2.2, 0xa8faff, (1 - ph) * 0.55);
          g.strokeCircle(mx + dx * ph * 18, my + dy * ph * 18, 4 + ph * 13);
        }
      }

      for (const s of p.isin) {
        s.t += dt * s.v;
        if (s.t > 1) { s.t = 0; s.a = Math.random() * 2 - 1; s.v = 0.6 + Math.random() * 0.8; }
        const bi = Math.round((s.a + 1) / 2 * (p.menzil.length - 1));
        const uz = p.menzil[bi] || 0;
        if (uz < p.on + 20) continue;
        const bas = s.t * (uz - p.on), alfa = Math.sin(Math.PI * s.t) * 0.46;
        const pts = [];
        for (let j = 0; j <= 7; j++) {
          const d = bas - 68 * j / 7;
          if (d < 0) continue;
          const yan = s.a * (p.yari * (0.35 + 0.65 * (d / Math.max(1, uz - p.on)))) + Math.sin(d * 0.06 + s.t * 12) * 4.2;
          pts.push({ x: mx + dx * d + nx * yan, y: my + dy * d + ny * yan });
        }
        if (pts.length < 2) continue;
        g.lineStyle(6.5, 0x8ef5ff, alfa * 0.30).strokePoints(pts);
        g.lineStyle(3.0, 0xd8fbff, alfa * 0.72).strokePoints(pts);
        g.lineStyle(1.4, 0xffffff, Math.min(1, alfa * 1.4)).strokePoints(pts);
      }
    }
  }

  ruzgarAt(x, y) { return x < 0 || x >= GX || y < 0 || y >= GY ? 0 : this.ruzgarYon[y * GX + x]; }
  ruzgarKuvvet(e) {
    const cx = Math.floor(e.x / C), cy = Math.floor((e.y - e.h / 2 - OY) / C);
    if (cx < 0 || cx >= GX || cy < 0 || cy >= GY) return 0;
    return this.ruzgarYon[cy * GX + cx];
  }

  yukari(e, dy) {
    let n = dy;
    while (n > 0) {
      const adim = Math.min(1, n);
      const b = this.govde(e, 0, -adim);
      for (let x = b.x0; x <= b.x1; x++) if (this.katiMi(x, b.y0)) { e.vy = 0; return; }
      e.y -= adim; n -= adim;
    }
  }

  ruzgarUygula(e, dt) {
    const k = this.ruzgarKuvvet(e);
    if (!k) return 0;
    if (k === 1 || k === 2) this.yatay(e, (k === 1 ? 1 : -1) * RUZGAR_HIZ * dt, false);
    else if (k === 3) { this.yukari(e, 200 * dt); e.vy = 0; e.yerde = false; }
    else if (k === 4 && !e.yerde) e.vy = Math.min(e.vy + 2200 * dt, 900);
    return k;
  }

  // ---------- Kapak ----------
  kapakKur() {
    this.kapaklar = [];
    const gor = new Uint8Array(GX * GY), src = this.textures.get("kapak_tahta").getSourceImage();
    const SW = src.width, SH = src.height, SB = Math.round(SH * 0.22);
    for (let i = 0; i < GX * GY; i++) {
      if (this.g[i] !== KAPAK || gor[i]) continue;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      const yig = [i]; gor[i] = 1;
      while (yig.length) {
        const j = yig.pop(), x = j % GX, y = (j / GX) | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        for (const n of [x > 0 ? j - 1 : -1, x < GX - 1 ? j + 1 : -1, j - GX, j + GX]) {
          if (n >= 0 && n < GX * GY && !gor[n] && this.g[n] === KAPAK) { gor[n] = 1; yig.push(n); }
        }
      }
      const w = (x1 - x0 + 1) * C, h = (y1 - y0 + 1) * C;
      const dikey = h > w;
      let kSrc = src, sw = SW, sh = SH;
      if (dikey) {
        const rot = document.createElement("canvas");
        rot.width = SH; rot.height = SW;
        const rcx = rot.getContext("2d");
        rcx.translate(SH / 2, SW / 2);
        rcx.rotate(Math.PI / 2);
        rcx.drawImage(src, -SW / 2, -SH / 2);
        kSrc = rot; sw = SH; sh = SW;
      }
      const b = Math.max(4, Math.round(SB * Math.min(w, h) / Math.min(sw, sh)));
      const key = this.geciciDoku("kapak" + Date.now() + "_" + i), cv = this.textures.createCanvas(key, w, h), cx = cv.context;
      const p = (sx, sy, ssw, ssh, dx, dy, dw, dh) => cx.drawImage(kSrc, sx, sy, ssw, ssh, dx, dy, dw, dh);
      p(0, 0, SB, SB, 0, 0, b, b); p(sw - SB, 0, SB, SB, w - b, 0, b, b);
      p(0, sh - SB, SB, SB, 0, h - b, b, b); p(sw - SB, sh - SB, SB, SB, w - b, h - b, b, b);
      p(SB, 0, sw - 2 * SB, SB, b, 0, w - 2 * b, b); p(SB, sh - SB, sw - 2 * SB, SB, b, h - b, w - 2 * b, b);
      p(0, SB, SB, sh - 2 * SB, 0, b, b, h - 2 * b); p(sw - SB, SB, SB, sh - 2 * SB, w - b, b, b, h - 2 * b);
      p(SB, SB, sw - 2 * SB, sh - 2 * SB, b, b, w - 2 * b, h - 2 * b);
      cv.refresh();
      this.kapaklar.push({ i, x0: x0 * C, y0: OY + y0 * C, w, h, spr: this.add.image(x0 * C, OY + y0 * C, key).setOrigin(0).setDepth(1.5) });
    }
  }

  kapakAc(sx, sy) {
    const yigin = [[sx, sy]];
    let n = 0;
    while (yigin.length) {
      const [x, y] = yigin.pop();
      if (x < 0 || x >= GX || y < 0 || y >= GY) continue;
      const i = y * GX + x;
      if (this.g[i] !== KAPAK) continue;
      this.g[i] = BOS; this.kirlet(i); n++;
      yigin.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (n) {
      this.kapaklar = this.kapaklar.filter((k) => {
        if (this.g[k.i] === KAPAK) return true;
        this.vfx.hatchBreak(k.x0, k.y0 + k.h / 2, k.w);
        const key = k.spr.texture.key;
        k.spr.destroy();
        if (this.textures.exists(key)) this.textures.remove(key);
        return false;
      });
      this.kapakDegisti = true;
      this.cameras.main.shake(125, 0.0045);
      Vfx.vibrate(18);
      this.ses("ses_kapak", { volume: 0.85 });
    }
  }

  // ---------- Izgara Yardımcıları ----------
  hucre(x, y) {
    if (x < 0 || x >= GX) return KAYA;
    if (y < 0 || y >= GY) return BOS;
    return this.g[y * GX + x];
  }
  katiMi(x, y) { return this.hucre(x, y) !== BOS; }

  aradaDuvarVarMi(d, r) {
    const y0 = Math.floor((d.y - d.h - OY) / C);
    const y1 = Math.floor((d.y - 1 - OY) / C);
    const x0 = Math.floor(Math.min(d.x, r.x) / C);
    const x1 = Math.floor(Math.max(d.x, r.x) / C);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (this.katiMi(x, y)) return true;
    return false;
  }

  kirlet(i) {
    const k = this.kirli;
    k[i] = 1;
    if (i >= GX) k[i - GX] = 1;
    if (i < GX * (GY - 1)) k[i + GX] = 1;
    const x = i % GX;
    if (x > 0) { k[i - 1] = 1; if (i >= GX) k[i - GX - 1] = 1; if (i < GX * (GY - 1)) k[i + GX - 1] = 1; }
    if (x < GX - 1) { k[i + 1] = 1; if (i >= GX) k[i - GX + 1] = 1; if (i < GX * (GY - 1)) k[i + GX + 1] = 1; }
    this.cizimGerek = true;
  }
  tumunuKirlet() { this.kirli.fill(1); this.cizimGerek = true; }

  govde(e, ox = 0, oy = 0) {
    return {
      x0: Math.floor((e.x + ox - e.w / 2) / C),
      x1: Math.floor((e.x + ox + e.w / 2 - 1) / C),
      y0: Math.floor((e.y + oy - e.h - OY) / C),
      y1: Math.floor((e.y + oy - 1 - OY) / C)
    };
  }

  zeminVar(e) {
    const b = this.govde(e);
    const y = Math.floor((e.y - OY) / C);
    for (let x = b.x0; x <= b.x1; x++) if (this.katiMi(x, y)) return true;
    return false;
  }

  zemineYapis(e, maxPx) {
    if (this.zeminVar(e)) return true;
    const y0 = e.y;
    for (let d = 1; d <= maxPx; d++) { e.y = y0 + d; if (this.zeminVar(e)) return true; }
    e.y = y0;
    return false;
  }

  yercekimi(e, dt) {
    if (this.zeminVar(e)) { e.vy = 0; e.yerde = true; return; }
    e.yerde = false;
    e.vy = Math.min(e.vy + YERCEKIMI * dt, MAX_DUSME);
    let adim = e.vy * dt;
    while (adim > 0) {
      const d = Math.min(1, adim);
      e.y += d; adim -= d;
      if (this.zeminVar(e)) { e.y = Math.floor(e.y - OY) + OY; e.vy = 0; e.yerde = true; break; }
    }
    if (e.y > ALT + 200) e.y = ALT + 200;
  }

  yatay(e, dx, kazar) {
    const yon = Math.sign(dx);
    let kalan = Math.abs(dx);
    let kazdi = false, tur = null;
    while (kalan > 0) {
      const d = Math.min(1, kalan) * yon;
      const b = this.govde(e, d);
      const sx = yon > 0 ? b.x1 : b.x0;
      let engelSatir = -1, engelUst = 1e9, kazilacak = [];
      for (let y = b.y0; y <= b.y1; y++) {
        const h = this.hucre(sx, y);
        if (h === BOS) continue;
        if (kazar && (h === KUM || h === TOPRAK)) kazilacak.push(y);
        else { engelSatir = Math.max(engelSatir, y); engelUst = Math.min(engelUst, y); }
      }
      if (engelSatir >= 0) {
        if (!(e.tip && e.tip.ucar) && engelSatir >= b.y1 - 1 && engelSatir <= b.y1 && engelUst >= b.y1 - 1) {
          const tir = b.y1 - engelSatir + 1;
          let bos = true;
          for (let y = b.y0 - tir; y < b.y0; y++) for (let x = b.x0; x <= b.x1; x++) if (this.katiMi(x, y)) bos = false;
          if (bos) { e.y -= tir * C; continue; }
        }
        return { durdu: true, kazdi, tur };
      }
      for (const y of kazilacak) {
        const i = y * GX + sx;
        if (this.g[i] === TOPRAK) tur = "toprak"; else if (!tur) tur = "kum";
        this.g[i] = BOS; this.kirlet(i); kazdi = true;
      }
      e.x += d; kalan -= 1;
    }
    return { durdu: false, kazdi, tur };
  }

  // ---------- Kum Fiziği ----------
  kumAdim() {
    const g = this.g, si = this.srcI, eng = this.engel;
    eng.fill(0);
    if (!this.reis.olu) {
      const b = this.govde(this.reis);
      for (let y = Math.max(0, b.y0); y <= Math.min(GY - 1, b.y1); y++) {
        for (let x = Math.max(0, b.x0); x <= Math.min(GX - 1, b.x1); x++) eng[y * GX + x] = 1;
      }
    }
    const sagdan = (this.kare & 1) === 1;
    let hareket = 0;
    for (let x = 0, i = (GY - 1) * GX; x < GX; x++, i++) {
      if (g[i] === KUM) { g[i] = BOS; this.kirlet(i); hareket++; }
    }
    for (let y = GY - 2; y >= 0; y--) {
      for (let k = 0; k < GX; k++) {
        const x = sagdan ? GX - 1 - k : k;
        const i = y * GX + x;
        if (g[i] !== KUM) continue;
        if (this.ruzgarYon[i] === 3) continue;
        const a = i + GX;
        let hedef = -1;
        if (g[a] === BOS && !eng[a]) {
          hedef = a;
        } else {
          let s = Math.random() < 0.5 ? -1 : 1;
          for (let deneme = 0; deneme < 2; deneme++, s = -s) {
            const nx = x + s;
            if (nx < 0 || nx >= GX) continue;
            const alt = a + s;
            if (g[alt] === BOS && !eng[alt] && g[i + s] === BOS) { hedef = alt; break; }
          }
        }
        if (hedef >= 0) {
          g[hedef] = KUM; si[hedef] = si[i];
          g[i] = BOS;
          this.durgun[hedef] = 0;
          this.kirlet(i); this.kirlet(hedef);
          hareket++;
        } else if (si[i] !== i && ++this.durgun[i] > 10) {
          si[i] = i; this.kirlet(i);
        }
      }
    }
    for (const p of this.pervaneler) {
      if (!p.acik) continue;
      const lst = p.hucre, st = p.adim;
      for (let n = lst.length - 1; n >= 0; n--) {
        const i = lst[n];
        if (g[i] !== KUM || Math.random() > 0.7) continue;
        const x = i % GX;
        if ((st === 1 && x === GX - 1) || (st === -1 && x === 0)) continue;
        const t = i + st;
        if (t < 0 || t >= GX * GY) continue;
        if (g[t] === BOS && !eng[t]) {
          g[t] = KUM; si[t] = si[i]; g[i] = BOS;
          this.durgun[t] = 0;
          this.kirlet(i); this.kirlet(t);
        }
      }
    }
    this.kumSayac = (this.kumSayac || 0) * 0.93 + hareket;
    const simdi = this.time.now;
    if (this.durum === "oyun" && this.kare > 60 && this.kumSayac > 40 && simdi - (this.sonKumSes || 0) > 1300) {
      this.sonKumSes = simdi; this.kumSayac = 0;
      this.ses(Math.random() < 0.5 ? "ses_kum_dokul" : "ses_kum_dok", { volume: 0.6 });
    }
  }

  kumCiz() {
    if (!this.cizimGerek) return;
    this.cizimGerek = false;
    const g = this.g, si = this.srcI, mg = this.magara, kir = this.kirli, px = this.piksel, src = this.src;
    const magaraSrc = src.magara;
    const UST = [1.34, 1.20, 1.08], ALTG = [0.85, 0.68, 0.50];
    const bosMu = (x, y) => x >= 0 && x < GX && y >= 0 && y < GY && g[y * GX + x] === BOS;
    const doluMu = (x, y) => x < 0 || x >= GX || y >= GY || (y >= 0 && g[y * GX + x] !== BOS);
    for (let i = 0; i < GX * GY; i++) {
      if (!kir[i]) continue;
      kir[i] = 0;
      const cx = i % GX, cy = (i / GX) | 0;
      const hedef0 = cy * C * W + cx * C;
      const tip = g[i];
      if (tip === BOS) {
        if (mg[i]) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && doluMu(cx + dx, cy + dy)) n++;
          const f = 1 - n * 0.08;
          for (let yy = 0; yy < C; yy++) { const o = hedef0 + yy * W; for (let xx = 0; xx < C; xx++) px[o + xx] = carp(magaraSrc[o + xx], f); }
        } else {
          for (let yy = 0; yy < C; yy++) { const o = hedef0 + yy * W; for (let xx = 0; xx < C; xx++) px[o + xx] = 0; }
        }
        continue;
      }
      if (tip === TAS || tip === KAPAK) {
        for (let yy = 0; yy < C; yy++) { const o = hedef0 + yy * W; for (let xx = 0; xx < C; xx++) px[o + xx] = mg[i] ? magaraSrc[o + xx] : 0; }
        continue;
      }
      const s = tip === KUM ? si[i] : i;
      const kaynak0 = ((s / GX) | 0) * C * W + (s % GX) * C;
      const dz = src[tip];
      const ust = bosMu(cx, cy - 1) || cy === 0, alt = bosMu(cx, cy + 1);
      const sol = bosMu(cx - 1, cy), sag = bosMu(cx + 1, cy);

      let rampaTipi = 0;
      if (tip === KUM && ust) {
        if (sol && sag) rampaTipi = 3;
        else if (sol && !sag) rampaTipi = 1;
        else if (sag && !sol) rampaTipi = 2;
      }

      for (let yy = 0; yy < C; yy++) {
        const o = hedef0 + yy * W, ko = kaynak0 + yy * W;
        let fy = 1;
        if (ust && yy < 3) fy *= UST[yy];
        if (alt && yy >= C - 3) fy *= ALTG[yy - (C - 3)];
        for (let xx = 0; xx < C; xx++) {
          if (rampaTipi > 0) {
            let cutoff = 0;
            if (rampaTipi === 1) cutoff = C - 1 - xx;
            else if (rampaTipi === 2) cutoff = xx;
            else if (rampaTipi === 3) cutoff = xx < 3 ? 2 - xx : xx - 3;
            if (yy < cutoff) { px[o + xx] = mg[i] ? magaraSrc[o + xx] : 0; continue; }
            else if (yy === cutoff) { px[o + xx] = carp(dz[ko + xx], 1.44); continue; }
          }
          let f = fy;
          if (sol && xx < 2) f *= xx === 0 ? 1.15 : 1.06;
          if (sag && xx >= C - 2) f *= xx === C - 1 ? 0.68 : 0.84;
          px[o + xx] = f === 1 ? dz[ko + xx] : carp(dz[ko + xx], f);
        }
      }
    }
    this.kumTex.context.putImageData(this.imgData, 0, 0);
    this.kumTex.refresh();
  }

  // ---------- Pompa ----------
  pompala() {
    if (this.durum !== "oyun" || this.reis.olu) return;
    const r = this.reis;
    if (r.egik && this.kalkabilir(r)) r.egik = false;
    r.pompa = 0.35;
    r.squashX = 1.09;
    r.squashY = 0.92;
    this.ses("ses_pompa", { volume: 0.75 });
    let hedef = null, en = 1e9;
    for (const d of this.dusmanlar) {
      if (d.olu) continue;
      const dx = (d.x - r.x) * r.yon;
      const mesafe = dx - d.w / 2 - r.w / 2;
      const dikey = d.tip.ucar ? Math.abs((d.y - d.h / 2) - (r.y - 60)) < 95 : Math.abs(d.y - r.y) < 70;
      if (dx > 0 && mesafe < 190 && dikey && mesafe < en && this.gorusVar(r, d)) { en = mesafe; hedef = d; }
    }
    this.pompaHedef = hedef;
    if (!hedef) return;
    // Ispanak Turbo aktifken her pompa vuruşu 2 kademe şişirir!
    const guc = this.ispanakKalan > 0 ? 2 : 1;
    hedef.sisme += guc;
    hedef.sonPompa = this.time.now;
    Vfx.vibrate(12);
    if (hedef.sisme < 4) {
      this.ses("ses_sisme", { volume: 0.85, detune: (hedef.sisme - 1) * 250 });
      this.tweens.add({ targets: hedef.spr, scaleX: DUSMAN_OLCEK * 1.18, scaleY: DUSMAN_OLCEK * 0.88, yoyo: true, duration: 90 });
    }
    if (hedef.sisme >= 4) this.patlat(hedef, 200);
  }

  gorusVar(r, d) {
    const y = Math.floor((Math.min(r.y, d.y) - 25 - OY) / C);
    const x0 = Math.floor(Math.min(r.x, d.x) / C), x1 = Math.floor(Math.max(r.x, d.x) / C);
    for (let x = x0; x <= x1; x++) if (this.katiMi(x, y)) return false;
    return true;
  }

  patlat(d, tabanPuan) {
    d.olu = true;
    this.hitStop = 0.032; // Kısa taktiksel çarpma duraklaması
    this.ses(d.tip.ad === "octo" ? "ses_ahtapot_pop" : "ses_yengec_pop", { volume: 0.92 });

    const py = d.tip.ucar ? d.y - d.h / 2 : d.y - (d.tip.ad === "octo" ? 56 : 64);
    d.spr.setTexture(d.tip.ad + "_pop0").setOrigin(0.5, 0.5).setY(py).setScale(DUSMAN_OLCEK * 0.85);
    this.tweens.add({ targets: d.spr, alpha: 0, scale: DUSMAN_OLCEK * 1.38, duration: 560, delay: 110, ease: "Cubic.Out", onComplete: () => d.spr.destroy() });

    this.vfx.enemyPop(this, d.x, py, d.tip.renk);

    // Kombo zinciri hesabı
    const simdi = performance.now();
    if (simdi - this.sonOlumZaman <= KOMBO_PENCERE) this.combo++;
    else this.combo = 1;
    this.sonOlumZaman = simdi;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    const ispanakCarpan = this.ispanakKalan > 0 ? 2 : 1;
    const komboEk = this.combo >= 2 ? (this.combo - 1) * 100 : 0;
    const toplamPuan = (tabanPuan + komboEk) * ispanakCarpan;

    this.puanEkle(toplamPuan, d.x, d.y - d.h);
    if (this.combo >= 2) {
      Vfx.Sfx.combo(sesDurumu() < 2, this.combo);
      this.vfx.callout(this, Math.max(120, Math.min(W - 120, d.x)), py - 58, `${this.combo}x ${metin("combo")}`, "#ffea61", 40);
    }
    this.cameras.main.shake(115, 0.006);
  }

  puanEkle(p, x, y) {
    this.skor += p;
    this.skorYazi.setText(this.skorMetni());
    this.tweens.add({ targets: this.skorYazi, scaleX: 1.15, scaleY: 1.15, yoyo: true, duration: 110 });
    this.vfx.callout(this, Math.max(64, Math.min(W - 64, x)), y, "+" + p, "#ffe466", 34);
  }

  // ---------- Ana Döngü ----------
  update(zaman) {
    const simdi = performance.now();
    const rawDt = Math.min(this.sonZaman ? (simdi - this.sonZaman) / 1000 : 0.016, 0.05);
    this.sonZaman = simdi;

    this.backdrop.update(rawDt, zaman);

    if (this.hitStop > 0) {
      this.hitStop -= rawDt;
      return;
    }

    const dt = rawDt;
    this.kare++;
    this.kumAdim();
    this.ruzgarGuncelle(dt, zaman);
    if (this.durum === "oyun") {
      this.kayaGuncelle(dt);
      this.reisGuncelle(dt, zaman);
      this.dusmanGuncelle(dt, zaman);
      this.tehlikeGuncelle(dt, zaman);
      this.hazineGuncelle(dt, zaman);
      this.kontrolEt();
    } else if (this.durum === "olum") {
      this.reisGuncelle(dt, zaman);
    }
    this.kumCiz();
    this.kapakVurgu(zaman);
  }

  kapakVurgu(zaman) {
    const g = this.kapakCizim;
    g.setAlpha(0.48 + 0.44 * Math.sin(zaman / 240));
    if (!this.kapakDegisti) return;
    this.kapakDegisti = false;
    g.clear();
    g.lineStyle(4, 0xffe46b, 1);
    for (let y = 0; y < GY; y++) {
      for (let x = 0; x < GX; x++) {
        if (this.g[y * GX + x] !== KAPAK) continue;
        const px = x * C, py = OY + y * C;
        if (this.hucre(x, y - 1) !== KAPAK) g.lineBetween(px, py, px + C, py);
        if (this.hucre(x, y + 1) !== KAPAK) g.lineBetween(px, py + C, px + C, py + C);
        if (this.hucre(x - 1, y) !== KAPAK) g.lineBetween(px, py, px, py + C);
        if (this.hucre(x + 1, y) !== KAPAK) g.lineBetween(px + C, py, px + C, py + C);
      }
    }
  }

  reisGuncelle(dt, zaman) {
    const r = this.reis;
    this.hortum.clear();
    if (r.olu) {
      r.kare += dt * 10;
      r.y += r.vy * dt; r.vy += YERCEKIMI * 0.5 * dt;
      r.spr.setTexture(this.kareler.reis_fall[Math.floor(r.kare) % 4]).setScale(REIS_OLCEK * 1.1).setPosition(r.x, r.y);
      return;
    }

    // Esnek squash & stretch geri toparlanması
    r.squashX += (1 - r.squashX) * Math.min(1, dt * 14);
    r.squashY += (1 - r.squashY) * Math.min(1, dt * 14);

    const oncekiYerde = r.yerde;
    r.h = r.egik ? REIS_EGIK_BOY : REIS_BOY;
    if (this.egilBtn) {
      const k = r.egik ? "btn_kalk" : "btn_egil";
      if (this.egilBtn.texture.key !== k) this.egilBtn.setTexture(k);
    }

    if (r.vy < 0) {
      r.yerde = false;
      r.ziplaGecen = (r.ziplaGecen || 0) + dt;
      this.yukari(r, -r.vy * dt);
      if (r.vy < 0) r.vy = Math.min(0, r.vy + YERCEKIMI * dt);
    } else {
      if (r.yerde && !r.zipliyor && r.vy === 0) this.zemineYapis(r, 2 * C);
      this.yercekimi(r, dt);
    }

    // Coyote-time & Zıplama tamponu
    if (r.yerde) r.coyote = COYOTE_SURE;
    else r.coyote = Math.max(0, (r.coyote || 0) - dt);
    if (r.ziplaTampon > 0) {
      r.ziplaTampon = Math.max(0, r.ziplaTampon - dt);
      if (r.yerde) this.ziplaDene();
    }

    if (!r.yerde) {
      if (r.zipliyor) r.ziplaGecen = (r.ziplaGecen || 0) + (r.vy < 0 ? 0 : dt);
      else r.havada = (r.havada || 0) + dt;
      if (r.havada > 0.12 && !this.dusmeSes && this.cache.audio.exists("ses_dusme")) {
        try { if (sesDurumu() === 2) throw 0; this.dusmeSes = this.sound.add("ses_dusme", { volume: 0.6 }); this.dusmeSes.play(); } catch (e) { this.dusmeSes = null; }
      }
    } else {
      if (!oncekiYerde && ((r.havada || 0) > 0.12 || (r.zipliyor && r.ziplaGecen > 0.1))) {
        r.squashX = 1.18;
        r.squashY = 0.84;
        this.vfx.landRing(this, r.x, r.y, (r.havada || 0) > 0.35 || (r.ziplaGecen || 0) > 0.55);
      }
      if ((r.havada || 0) > 0.12) { this.dusmeSesiDurdur(); this.ses("ses_dustu", { volume: 0.8 }); }
      else if (r.zipliyor && r.ziplaGecen > 0.1) this.ses("ses_dustu", { volume: r.ziplaGecen > 0.6 ? 0.8 : 0.5 });
      r.havada = 0; r.zipliyor = false;
    }

    const rk = this.ruzgarUygula(r, dt);
    if (rk === 3) r.havada = 0;

    let yon = 0;
    if (this.tuslar.sol) yon = -1;
    if (this.tuslar.sag) yon = 1;
    r.pompa = Math.max(0, r.pompa - dt);
    if (!r.yerde && yon !== 0) r.yon = yon;

    const turboHiz = this.ispanakKalan > 0 ? 1.25 : 1;
    const turboKaz = this.ispanakKalan > 0 ? 1.55 : 1;

    if (r.zipliyor && !r.yerde && rk !== 3 && yon !== 0) this.yatay(r, yon * REIS_HIZ * 0.9 * this.hizCarpan * turboHiz * dt, false);
    if (rk === 3 && yon !== 0) this.yatay(r, yon * REIS_HIZ * 0.6 * this.hizCarpan * turboHiz * dt, false);

    let tex;
    if (yon !== 0 && r.pompa <= 0 && r.yerde && r.egik) {
      r.yon = yon;
      this.yatay(r, yon * REIS_HIZ * EGIK_HIZ * this.hizCarpan * turboHiz * dt, false);
      r.kazdi = false;
      r.kare += dt * 10;
      const adimNo = Math.floor(r.kare / 2);
      if (adimNo !== r.sonAdim) {
        r.sonAdim = adimNo;
        this.ses("ses_adim" + Phaser.Math.Between(1, 3), { volume: 0.5 });
      }
      tex = this.kareler.reis_egil[Math.floor(r.kare) % this.kareler.reis_egil.length];
      r.idleSure = 0; r.blinkAsama = 0; r.blinkZaman = undefined;
    } else if (yon !== 0 && r.pompa <= 0 && r.yerde) {
      r.yon = yon;
      const hizx = yon * (r.kazdi ? KAZMA_HIZ * turboKaz : REIS_HIZ * turboHiz) * this.hizCarpan * dt;
      const kk = this.kayaOnde(r, yon);
      const sonuc = kk ? this.kayaIt(r, kk, yon, hizx) : this.yatay(r, hizx, true);
      r.kazdi = sonuc.kazdi;
      if (r.kazdi) r.kazZaman = zaman;
      if (r.kazdi && zaman - (this.sonKumPartik || 0) > 65) {
        this.sonKumPartik = zaman;
        this.vfx.dig(r.x + yon * 20, r.y - 34);
      }
      if (r.kazdi && zaman - (this.sonKazmaSes || 0) > 390) {
        this.sonKazmaSes = zaman;
        this.ses("ses_kum_kazma", { volume: 0.72, detune: Phaser.Math.Between(-120, 120) });
      }
      r.kare += dt * (r.kazdi ? 10 : 9.5);
      const kaziyor = zaman - (r.kazZaman || -1e9) < 250;
      const adimNo = Math.floor(r.kare / 2);
      if (adimNo !== r.sonAdim) {
        r.sonAdim = adimNo;
        if (!kaziyor) {
          this.ses("ses_adim" + Phaser.Math.Between(1, 3), { volume: 0.55 });
          this.vfx.stepDust(r.x - yon * 10, r.y - 4, 2);
        }
      }
      tex = kaziyor ? this.kareler.reis_kaz[Math.floor(r.kare) % 6] : this.kareler.reis_walk[Math.floor(r.kare) % this.kareler.reis_walk.length];
      r.idleSure = 0; r.blinkAsama = 0; r.blinkZaman = undefined;
    } else if (r.pompa > 0) {
      tex = this.kareler.reis_pump[Math.floor(zaman / 110) % 2];
      r.idleSure = 0; r.blinkAsama = 0; r.blinkZaman = undefined;
    } else if (r.yerde && r.egik) {
      tex = "reis_egil0";
      r.idleSure = 0; r.blinkAsama = 0; r.blinkZaman = undefined;
    } else if (r.yerde) {
      r.idleSure = (r.idleSure || 0) + dt * 1000;
      const sabirsiz = r.idleSure > IDLE_SABIR_ESIGI;
      if (sabirsiz) {
        if (!r.ayakVuruyor) { r.ayakVuruyor = true; r.ayakKalkik = true; r.ayakDegisim = zaman + AYAK_KALDIR_SURE; }
        if (zaman > r.ayakDegisim) {
          if (r.ayakKalkik) {
            r.ayakKalkik = false; r.ayakDegisim = zaman + AYAK_VURUS_ARALIK;
            this.ses("ses_ayak_vur", { volume: 0.8 });
            this.vfx.stepDust(r.x + r.yon * 12, r.y - 3, 2);
          } else { r.ayakKalkik = true; r.ayakDegisim = zaman + AYAK_KALDIR_SURE; }
        }
        tex = r.ayakKalkik ? "reis_idle3" : "reis_idle2";
        r.blinkAsama = 0; r.blinkZaman = undefined;
      } else {
        r.ayakVuruyor = false;
        if (r.idleDegisim === undefined || zaman > r.idleDegisim) {
          r.idlePoz = r.idlePoz === 0 ? 1 : 0;
          r.idleDegisim = zaman + Phaser.Math.Between(IDLE_BEKLEME_MIN, IDLE_BEKLEME_MAX);
        }
        if (r.blinkZaman === undefined) r.blinkZaman = zaman + Phaser.Math.Between(IDLE_KIRPMA_ARALIK_MIN, IDLE_KIRPMA_ARALIK_MAX);
        if (!r.blinkAsama && zaman > r.blinkZaman) { r.blinkAsama = 1; r.blinkDegisim = zaman + IDLE_KIRPMA_KARE_SURE; }
        if (r.blinkAsama && zaman > r.blinkDegisim) {
          r.blinkAsama++;
          r.blinkDegisim = zaman + IDLE_KIRPMA_KARE_SURE;
          if (r.blinkAsama > 4) {
            r.blinkAsama = 0;
            r.blinkZaman = zaman + Phaser.Math.Between(IDLE_KIRPMA_ARALIK_MIN, IDLE_KIRPMA_ARALIK_MAX);
          }
        }
        if (r.blinkAsama === 1 || r.blinkAsama === 3) tex = "reis_idle5";
        else if (r.blinkAsama === 2 || r.blinkAsama === 4) tex = "reis_idle4";
        else tex = r.idlePoz === 0 ? "reis_idle0" : "reis_idle1";
      }
    } else {
      tex = "reis_walk0";
    }

    const havada = !r.yerde;
    const ziplamaPozu = havada && r.zipliyor;
    if (havada) tex = ziplamaPozu ? (r.vy < -120 ? "reis_zipla" : "reis_zipla_in") : "reis_dus";

    if (havada || r.gorselY === undefined || Math.abs(r.y - r.gorselY) > 3 * C) r.gorselY = r.y;
    else r.gorselY += (r.y - r.gorselY) * Math.min(1, dt * 18);

    const baseSc = tex.startsWith("reis_egil") ? REIS_OLCEK * EGIK_OLCEK : REIS_OLCEK;
    if (havada && !ziplamaPozu) {
      r.spr.setOrigin(0.5, 0.5).setTexture(tex).setFlipX(r.yon > 0)
        .setScale(REIS_OLCEK * 0.82 * r.squashX, REIS_OLCEK * 0.82 * r.squashY)
        .setPosition(r.x, r.y - 58);
    } else {
      r.spr.setOrigin(0.5, 1).setTexture(tex).setFlipX(r.yon < 0)
        .setScale(baseSc * r.squashX, baseSc * r.squashY)
        .setPosition(r.x, havada ? r.y : r.gorselY + REIS_YERE_BATMA);
    }

    // Ispanak Turbo aktifken altın parıltı tonu
    if (this.ispanakKalan > 0) {
      const parlak = Math.floor(zaman / 90) % 2 === 0;
      r.spr.setTint(parlak ? 0xfff3b0 : 0xffffff);
    } else {
      r.spr.clearTint();
    }

    // Pompa hortumu (3D kauçuk boru + pirinç başlık)
    const h = this.pompaHedef;
    if (r.pompa > 0 && h && !h.olu) {
      const cikis = POMPA_HORTUM_CIKIS[tex] || POMPA_HORTUM_CIKIS.reis_pump0;
      const sx = r.x + r.yon * cikis[0] * REIS_OLCEK, sy = r.y - cikis[1] * REIS_OLCEK;
      const ex = h.x - r.yon * h.w * 0.28, ey = h.tip.ucar ? h.y - h.h / 2 : h.y - 16;
      const yer = Math.min(r.y, h.y) - 3;
      const kontrol = new Phaser.Math.Vector2((sx + ex) / 2, Math.min(yer, Math.max(sy, ey) + 12));
      const egri = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(sx, sy), kontrol, new Phaser.Math.Vector2(ex, ey));
      const nok = egri.getPoints(20);
      const kay = (dy) => nok.map((p) => new Phaser.Math.Vector2(p.x, p.y + dy));
      const hg = this.hortum;
      hg.lineStyle(7.2, 0x2a1810, 1).strokePoints(nok);
      hg.lineStyle(4.8, 0x45413e, 1).strokePoints(nok);
      hg.lineStyle(1.8, 0x221f1d, 1).strokePoints(kay(1.4));
      hg.lineStyle(1.4, 0x857f7a, 1).strokePoints(kay(-1.1));
      const t = egri.getTangent(1);
      const L = 8.5, bx = ex - t.x * L, by = ey - t.y * L;
      const nx = -t.y, ny = t.x;
      hg.lineStyle(7.2, 0x2a1810, 1).lineBetween(bx, by, ex, ey);
      hg.lineStyle(5.2, 0xd49c38, 1).lineBetween(bx, by, ex, ey);
      hg.lineStyle(1.6, 0xfff0a8, 0.9).lineBetween(bx - nx * 1.4, by - ny * 1.4, ex - nx * 1.4, ey - ny * 1.4);
    }
  }

  dusmanGuncelle(dt, zaman) {
    const r = this.reis;
    for (const d of this.dusmanlar) {
      if (d.olu) continue;
      if (d.tip.ucar) d.yerde = true; else this.yercekimi(d, dt);

      const b = this.govde(d);
      let dolu = 0, top = 0;
      for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { top++; if (this.hucre(x, y) === KUM) dolu++; }
      if (top && dolu / top > 0.45) { this.patlat(d, 300); continue; }

      if (d.y > ALT + 100) { d.olu = true; d.spr.destroy(); this.puanEkle(150, d.x, ALT - 20); continue; }

      const rk = this.ruzgarKuvvet(d);
      if (d.tip.ucar) {
        if (rk === 1 || rk === 2) this.yatay(d, (rk === 1 ? 1 : -1) * RUZGAR_HIZ * dt, false);
        if (rk === 4) d.hoverEk = Math.max((d.hoverEk || 0) - 160 * dt, -85);
        else if (d.hoverEk) d.hoverEk += Math.sign(-d.hoverEk) * Math.min(Math.abs(d.hoverEk), 70 * dt);
      } else if (rk) this.ruzgarUygula(d, dt);

      if (d.sisme > 0 && zaman - d.sonPompa > 500 && zaman - (d.sonSonme || 0) > 350) {
        d.sisme--;
        d.sonSonme = zaman;
        this.ses("ses_sonme", { volume: 0.6 });
      }

      if (d.sisme > 0) {
        // Şişme kademesi 3'te patlamak üzereyken panik titremesi!
        const jitter = d.sisme >= 3 ? (Math.random() - 0.5) * 5 : 0;
        d.spr.setTexture(d.tip.ad + "_pump" + Math.min(3, d.sisme))
          .setPosition(d.x + jitter, (d.tip.ucar ? d.y - d.h / 2 : d.y) + jitter * 0.5);
        continue;
      }

      if (d.tip.ucar) {
        d.faz += dt * 3.4;
        d.y = d.zemin - KUS_HAVA - (d.hoverEk || 0) + Math.sin(d.faz) * 2.8;
        const gor = !r.olu && Math.abs(r.y - d.zemin) < 70 && !this.aradaDuvarVarMi(d, r);
        if (gor && !d.hedefAldi) { d.yon = Math.sign(r.x - d.x) || d.yon; d.hedefAldi = true; }
        if (gor && (r.x - d.x) * d.yon < -280) d.yon *= -1;
        if (!gor) d.hedefAldi = false;
        const s = this.yatay(d, d.yon * d.tip.hiz * this.hizCarpan * dt, false);
        if (s.durdu) d.yon *= -1;
        d.kare += dt * 11;
        const kk = this.kareler.bird_walk;
        d.spr.setTexture(kk[Math.floor(d.kare) % kk.length]).setFlipX(d.yon < 0).setPosition(d.x, d.y - d.h / 2);
        continue;
      }

      if (Math.abs(r.y - d.y) < 70 && Math.abs(r.x - d.x) < 420 && !r.olu && !this.aradaDuvarVarMi(d, r)) d.yon = Math.sign(r.x - d.x) || d.yon;

      if (d.yerde) {
        const s = this.yatay(d, d.yon * d.tip.hiz * this.hizCarpan * dt, false);
        if (s.durdu) d.yon *= -1;
      }
      d.kare += dt * 8;
      const kr = this.kareler[d.tip.ad + "_walk"];
      d.spr.setTexture(kr[Math.floor(d.kare) % kr.length]).setFlipX(d.yon < 0).setPosition(d.x, d.y);
    }
  }

  kontrolEt() {
    const r = this.reis;
    if (r.y > ALT + 50) return this.olum();
    for (const d of this.dusmanlar) {
      if (d.olu || d.sisme > 0) continue;
      if (d.tip.ucar) {
        const oy = Math.min(d.y, r.y) - Math.max(d.y - d.h, r.y - r.h);
        if (Math.abs(d.x - r.x) < (d.w + r.w) / 2 - 14 && oy > 6) return this.olum();
        continue;
      }
      if (Math.abs(d.x - r.x) < (d.w + r.w) / 2 - 18 && Math.abs((d.y - d.h / 2) - (r.y - r.h / 2)) < (d.h + r.h) / 2 - 15) return this.olum();
    }
    if (this.dusmanlar.every((d) => d.olu)) this.bolumBitti();
  }

  olum() {
    if (this.durum !== "oyun") return;
    this.durum = "olum";
    this.reis.olu = true;
    this.reis.vy = -400;
    this.bolumdeOldu = true;
    this.dusmeSesiDurdur();
    this.cameras.main.shake(180, 0.009);
    Vfx.vibrate(45);
    this.ses("ses_olme", { volume: 0.9 });

    this.can = Math.max(0, this.can - 1);
    kayitYaz("dpd_can", this.can);
    this.kalpGuncelle(this.can);
    this.tweens.addCounter({
      from: 0, to: 1, duration: 1200,
      onComplete: () => {
        if (this.can > 0) this.scene.restart({ bolum: this.bolum, skor: this.baslangicSkor, tur: this.tur, oldu: true });
        else this.bitisEkrani(false);
      }
    });
  }

  bolumBitti() {
    if (this.durum !== "oyun") return;
    this.durum = "kazandi";
    enYuksekBolum(this.bolum + 2);

    // 3 Yıldız hesapla
    const gecenSn = (performance.now() - this.bolumBaslangic) / 1000;
    let yildiz = 1;
    if (!this.bolumdeOldu || this.toplananHazine > 0 || this.maxCombo >= 2) yildiz = 2;
    if (!this.bolumdeOldu && (this.toplananHazine >= 1 || gecenSn <= 28 || this.maxCombo >= 2)) yildiz = 3;
    this.kazanilanYildiz = yildiz;
    yildizYaz(this.bolum, yildiz);

    // En iyi skor güncelle
    const eskiRekor = kayitOku("dpd_en_iyi_skor", 0);
    if (this.skor > eskiRekor) kayitYaz("dpd_en_iyi_skor", this.skor);

    const mevcutKayitli = kayitOku("dpd_bolum", 0);
    if (this.bolum >= mevcutKayitli) {
      if (this.bolum + 1 >= BOLUMLER.length) {
        kayitYaz("dpd_bolum", 0);
        kayitYaz("dpd_tur", this.tur + 1);
      } else {
        kayitYaz("dpd_bolum", this.bolum + 1);
      }
    }
    this.ses("ses_kazandi", { volume: 0.92 });
    this.vfx.confettiBurst(W, 240);
    this.tweens.addCounter({ from: 0, to: 1, duration: 700, onComplete: () => this.bitisEkrani(true) });
  }

  bitisEkrani(kazandi) {
    const grup = this.add.container(0, 0).setDepth(50);
    grup.add(this.add.rectangle(W / 2, H / 2, W, H, 0x0b0603, 0.68).setInteractive());

    const kart = this.add.container(W / 2, 460).setScale(0.5).setAlpha(0);
    const panel = this.add.image(0, 0, "panel");
    panel.setScale(640 / panel.width);
    kart.add(panel);

    kart.add(this.add.text(0, -88, kazandi ? metin("done") : metin("over"), {
      ...YAZI, fontSize: kazandi ? "40px" : "52px", color: kazandi ? "#ffe45e" : "#ff857a", strokeThickness: 8
    }).setOrigin(0.5));

    if (kazandi) {
      const ySayi = this.kazanilanYildiz || 1;
      for (let i = 0; i < 3; i++) {
        const dolu = i < ySayi;
        const sx = (i - 1) * 102;
        const sy = i === 1 ? -16 : -6;
        const st = this.add.image(sx, sy, dolu ? "ui_star_full" : "ui_star_empty");
        const hedefSc = 84 / st.width;
        st.setScale(0.01);
        kart.add(st);
        this.tweens.add({
          targets: st,
          scaleX: hedefSc,
          scaleY: hedefSc,
          delay: 180 + i * 160,
          duration: 300,
          ease: "Back.Out",
          onStart: () => { if (dolu) Vfx.Sfx.star(sesDurumu() < 2, i); }
        });
      }
      kart.add(this.add.text(0, 68, this.skorMetni(), { ...YAZI, fontSize: "40px", color: "#fff8db", strokeThickness: 7 }).setOrigin(0.5));
      const rekor = Math.max(this.skor, kayitOku("dpd_en_iyi_skor", 0));
      kart.add(this.add.text(0, 118, `${metin("best")}: ${rekor}`, { ...YAZI, fontSize: "24px", color: "#ffe082", strokeThickness: 5 }).setOrigin(0.5));
    } else {
      kart.add(this.add.text(0, 12, this.skorMetni(), { ...YAZI, fontSize: "46px", color: "#ffe45e", strokeThickness: 7 }).setOrigin(0.5));
      const rekor = Math.max(this.skor, kayitOku("dpd_en_iyi_skor", 0));
      kart.add(this.add.text(0, 76, `${metin("best")}: ${rekor}`, { ...YAZI, fontSize: "26px", color: "#fff0c2", strokeThickness: 5 }).setOrigin(0.5));
    }

    grup.add(kart);
    this.tweens.add({ targets: kart, scale: 1, alpha: 1, duration: 320, ease: "Back.Out" });

    let mesgul = false;
    if (kazandi) {
      const son = this.bolum + 1 >= BOLUMLER.length;
      grup.add(this.barButon(W / 2, 830, "bar_yesil", son ? metin("harder") : metin("next"), async () => {
        if (mesgul) return;
        mesgul = true;
        Vfx.Sfx.click(sesDurumu() < 2);
        await Ads.bolumGecti();
        this.scene.restart({ bolum: son ? 0 : this.bolum + 1, skor: this.skor, tur: son ? this.tur + 1 : this.tur });
      }));
    } else {
      const hata = this.add.text(W / 2, 912, "", { ...YAZI, fontSize: "24px", color: "#ffd1d1", strokeThickness: 6 }).setOrigin(0.5);
      grup.add(hata);
      grup.add(this.barButon(W / 2, 815, "bar_mor", metin("ad"), async () => {
        if (mesgul) return;
        mesgul = true;
        Vfx.Sfx.click(sesDurumu() < 2);
        const izlendi = await Ads.odulluIzle();
        mesgul = false;
        if (!izlendi) { hata.setText(metin("adFail")); return; }
        kayitYaz("dpd_can", CAN_MAX);
        this.scene.restart({ bolum: this.bolum, skor: this.baslangicSkor, tur: this.tur, oldu: false });
      }));
      grup.add(this.barButon(W / 2, 995, "bar_turuncu", metin("startOver"), () => {
        Vfx.Sfx.click(sesDurumu() < 2);
        kayitYaz("dpd_can", CAN_MAX);
        kayitYaz("dpd_bolum", 0);
        this.scene.restart({ bolum: 0, skor: 0, tur: this.tur });
      }));
    }
  }

  barButon(x, y, key, yazi, tik, yaziKaydir = 0) {
    const c = this.add.container(x, y);
    const arka = this.add.image(0, 0, key).setInteractive({ useHandCursor: true });
    const olcek = 480 / arka.width;
    arka.setScale(olcek);
    const t = this.add.text(yaziKaydir, -4, yazi, { ...YAZI, fontSize: yazi.length > 16 ? "28px" : "38px", strokeThickness: 7 }).setOrigin(0.5);
    arka.on("pointerdown", () => { c.setScale(0.94); });
    arka.on("pointerout", () => c.setScale(1));
    arka.on("pointerup", () => { c.setScale(1); tik(); });
    c.add([arka, t]);
    return c;
  }
}

window.oyun = new Phaser.Game({
  type: Phaser.AUTO,
  width: W,
  height: H,
  parent: "oyun",
  backgroundColor: "#1b9cd8",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 4 },
  scene: [Oyun]
});

// Ekran oyun alanından uzun/geniş olunca kalan kenar bantlarını uyumlu doldur
function bantlariDoldur() {
  const cv = window.oyun && window.oyun.canvas;
  if (!cv) return;
  const r = cv.getBoundingClientRect();
  if (!r.height) return;
  const s = r.height / H, sinir = r.top + ALT * s;
  document.body.style.background = `linear-gradient(to bottom, #168fe0 0px, #59c7f8 ${r.top + 140 * s}px, #c4f4ff ${sinir}px, #382010 ${sinir}px, #221208 100%)`;
}
window.oyun.events.once("ready", bantlariDoldur);
window.oyun.scale.on("resize", () => setTimeout(bantlariDoldur, 0));
window.addEventListener("resize", () => setTimeout(bantlariDoldur, 60));

Ads.baslat();
