/**
 * PathoMaster v3.0 — 8.3-qism: Takomillashtirilgan Dam Olish Paneli (Wellness & Chalg‘ish)
 * Fayl: js/10-relax.js (+ styles/relax.css)
 * Global obyekt: window.PM_RELAX
 *
 * Imkoniyatlar:
 * - Chalg'ituvchi to'liq ekranli oyna, har bir mashg'ulot uchun alohida taymer
 * - Interaktiv 3D/SVG O'pka nafas animatsiyasi (traxeya, bronxlar, diafragma bilan kengayib-kichrayadi)
 *   • Ko'rsatmalar ("Nafas oling / Ushlab turing / Chiqaring") va yumshoq ovoz signalini talaba istasa yoqadi/o'chiradi
 * - Musiqa / fon tovushlari (Web Audio API oflayn sintez + tashqi MP3 havola + fonda eshitish mini-pleyeri)
 * - Ko'z gimnastikasi (20-20-20 qoidasi + harakatlanuvchi nurli nuqta: ∞, gorizontal, aylana)
 * - Suv (kunlik 8 stakan treker) + Piyoda / Chigilyozdi tanaffusi + Kayfiyat tavsiyasi + Tanaffus eslatmasi
 * - 7.2 dagi AI Reels Ruletkani (PM_VIDEO_LIB.openAiRoulette) ochuvchi tugma
 * - Kuchaytirilgan Admin / Super Admin uchun TO'LIQ boshqaruv:
 *   har bir karta, matn, orqa fon (gradient / rasm URL / fayl yuklash), musiqa va nafas sxemasini qo'shish, tahrirlash va o'chirish
 */
(function () {
  "use strict";

  const CFG_KEY = "pm_v3_relax_config";
  const USER_KEY = "pm_v3_relax_user";
  const OVERLAY_ID = "pm-relax-overlay";
  const ADMIN_MODAL_ID = "pm-relax-admin-modal";
  const MINI_PLAYER_ID = "pm-relax-mini-player";

  /* ==================== DEFAULT KONFIGURATSIYA (ADMIN TAHRIRLAY OLADI) ==================== */
  function getDefaultConfig() {
    return {
      title: "Dam olish & Tiklanish",
      subtitle: "Ko‘z, miya va nafas uchun qisqa chalg‘ish",
      cards: [
        {
          id: "c_breath",
          type: "breath",
          icon: "🫁",
          title: "3D O‘pka Nafas Mashqi",
          subtitle: "4-4-4 / 4-7-8 • Stressni tushirish",
          desc: "Anatomik 3D o‘pka bilan birga chuqur nafas olib, yurak urishi va diqqatni me’yorga keltiring.",
          durationSec: 180,
          featured: true,
          enabled: true
        },
        {
          id: "c_music",
          type: "music",
          icon: "🎵",
          title: "Musiqa & Fon Tovushlari",
          subtitle: "Yomg‘ir, dengiz, fortepiano, MP3",
          desc: "O‘qish paytida fonda ham qoldirish mumkin bo‘lgan sokin tovushlar va binaural to‘lqinlar.",
          durationSec: 600,
          featured: false,
          enabled: true
        },
        {
          id: "c_eye",
          type: "eye",
          icon: "👁️",
          title: "Ko‘z Gimnastikasi",
          subtitle: "20-20-20 va nurli nuqta",
          desc: "Ekran charchog‘ini yo‘qotish uchun ko‘z mushaklarini harakatlantirish mashqi.",
          durationSec: 90,
          featured: false,
          enabled: true
        },
        {
          id: "c_water",
          type: "water",
          icon: "💧",
          title: "Suv & Piyoda Tanaffus",
          subtitle: "Kunlik suv balansi + yurish",
          desc: "1 stakan suv iching, o‘rningizdan turib 3–5 daqiqa piyoda yuring (miya qon aylanishi uchun).",
          durationSec: 300,
          featured: false,
          enabled: true
        },
        {
          id: "c_stretch",
          type: "stretch",
          icon: "🧘",
          title: "Bo‘yin & Yelka Mashqi",
          subtitle: "Talabalar uchun chigilyozdi",
          desc: "Uzoq o‘tirib o‘qigandan so‘ng bo‘yin, yelka va qo‘l barmoqlarini bo‘shashtirish.",
          durationSec: 120,
          featured: false,
          enabled: true
        },
        {
          id: "c_roulette",
          type: "roulette",
          icon: "🎬",
          title: "AI Reels Ruletka",
          subtitle: "Qisqa foydali PathoShorts",
          desc: "Chalg‘ib olish bilan birga qisqa tibbiy video-faktlar ruletkasini aylantiring.",
          durationSec: 180,
          featured: false,
          enabled: true
        }
      ],
      backgrounds: [
        { id: "bg_forest", name: "Tungi O‘rmon", kind: "gradient", value: "linear-gradient(155deg, #071F1D 0%, #115E59 50%, #0F172A 100%)", swatch: "#14B8A6" },
        { id: "bg_ocean", name: "Okean Tubi", kind: "gradient", value: "linear-gradient(155deg, #082F49 0%, #0369A1 50%, #0F172A 100%)", swatch: "#38BDF8" },
        { id: "bg_lavender", name: "Lavanda Tuni", kind: "gradient", value: "linear-gradient(155deg, #1E1B4B 0%, #5B21B6 52%, #0F172A 100%)", swatch: "#A78BFA" },
        { id: "bg_sunset", name: "Issiq Shafaq", kind: "gradient", value: "linear-gradient(155deg, #2A1215 0%, #9A3412 52%, #1E1B4B 100%)", swatch: "#FB923C" },
        { id: "bg_midnight", name: "Sokin Tun", kind: "gradient", value: "linear-gradient(155deg, #020617 0%, #1E293B 55%, #0F172A 100%)", swatch: "#64748B" }
      ],
      sounds: [
        { id: "snd_rain", name: "Mayin Yomg‘ir", icon: "🌧️", desc: "Tinchlantiruvchi iliq yomg‘ir shovqini (Oflayn)", engine: "rain", url: "" },
        { id: "snd_ocean", name: "Dengiz To‘lqini", icon: "🌊", desc: "Sohilga urilayotgan ritmik to‘lqinlar (Oflayn)", engine: "ocean", url: "" },
        { id: "snd_forest", name: "O‘rmon & Shamol", icon: "🌲", desc: "Yumshoq shabada va mayin tabiat ohanglari (Oflayn)", engine: "forest", url: "" },
        { id: "snd_piano", name: "Sokin Meditatsiya (Alpha)", icon: "🎹", desc: "432Hz + 10Hz Alpha to‘lqinli sokin akkordlar (Oflayn)", engine: "piano", url: "" },
        { id: "snd_fire", name: "Issiq O‘choq / Kafe", icon: "🔥", desc: "Chuqur diqqat va iliqlik beruvchi yumshoq shovqin", engine: "fire", url: "" }
      ],
      breathPresets: [
        {
          id: "bp_box",
          name: "4-4-4 Kvadrat (Diqqat)",
          inhale: 4, hold: 4, exhale: 4, rest: 2,
          txtInhale: "Burundan sekin chuqur nafas oling",
          txtHold: "Nafasni yengil ushlab turing",
          txtExhale: "Og‘izdan ohista chiqaring",
          txtRest: "Yelkalarni bo‘shashtiring"
        },
        {
          id: "bp_478",
          name: "4-7-8 Tinchlantiruvchi",
          inhale: 4, hold: 7, exhale: 8, rest: 1,
          txtInhale: "Chuqur va sokin nafas oling",
          txtHold: "O‘pkani to‘la ushlab turing",
          txtExhale: "Butun charchoqni chiqarib yuboring",
          txtRest: "Qisqa pauza"
        },
        {
          id: "bp_deep",
          name: "5-5 Chuqur Tiklanish",
          inhale: 5, hold: 2, exhale: 5, rest: 1,
          txtInhale: "O‘pka to‘lguncha sekin torting",
          txtHold: "1–2 soniya ushlab turing",
          txtExhale: "To‘liq va yengil chiqaring",
          txtRest: "Tanaffus"
        }
      ],
      stretchSteps: [
        { title: "1. Bo‘yin yumshatish (20 s)", text: "Boshni sekin o‘ng yelkaga, so‘ng chap yelkaga egib 10 soniyadan ushlab turing. Keskin harakat qilmang." },
        { title: "2. Yelka aylanishi (20 s)", text: "Yelkalarni 5 marta orqaga, 5 marta oldinga keng doira bo‘ylab sekin aylantiring." },
        { title: "3. Qo‘l va bilak chigilyozdisi (30 s)", text: "Barmoqlarni birlashtirib oldinga cho‘zing, so‘ng bilaklarni 10 soniya aylantiring (stomatolog va talabalar uchun juda foydali)." },
        { title: "4. Bel va qomatni rostlash (30 s)", text: "O‘rningizdan turib ikki qo‘lni tepaga ko‘taring, chuqur nafas olib umurtqani yengil cho‘zing." }
      ]
    };
  }

  /* ==================== HOLAT (STATE) ==================== */
  let cfg = getDefaultConfig();
  let userPref = {
    bgId: "bg_forest",
    guideTextOn: true,
    guideSoundOn: true,
    volume: 0.45,
    mood: "",
    waterDate: "",
    waterCups: 0,
    reminderMin: 0 // 0 = off, 25 or 45 min
  };

  let ui = {
    view: "hub", // 'hub' | 'breath' | 'music' | 'eye' | 'water' | 'stretch' | 'custom'
    activeCardId: null,
    breathPresetId: "bp_box",
    breathRunning: false,
    breathPhase: "rest", // 'inhale' | 'hold' | 'exhale' | 'rest'
    breathPhaseLeft: 0,
    breathCycles: 0,
    timerRunning: false,
    timerTotal: 180,
    timerLeft: 180,
    eyePattern: "infinity", // 'infinity' | 'horiz' | 'circle' | 'nearfar'
    eyeRunning: false,
    adminTab: "cards", // 'cards' | 'backgrounds' | 'sounds' | 'breath'
    adminEditId: null
  };

  let sessionTimerId = null;
  let breathTickId = null;
  let eyeAnimId = null;
  let reminderIntervalId = null;

  /* ==================== AUDIO ENGINE (WEB AUDIO API + MP3) ==================== */
  const AudioEngine = {
    ctx: null,
    masterGain: null,
    currentNodes: [],
    currentInterval: null,
    htmlAudio: null,
    playingId: null,

    ensureCtx() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = userPref.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    setVolume(v) {
      userPref.volume = Math.max(0, Math.min(1, Number(v)));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(userPref.volume, this.ctx.currentTime, 0.05);
      }
      if (this.htmlAudio) {
        this.htmlAudio.volume = userPref.volume;
      }
      saveUserPref();
    },

    stop() {
      this.currentNodes.forEach(n => {
        try { if (typeof n.stop === "function") n.stop(); } catch (e) {}
        try { if (typeof n.disconnect === "function") n.disconnect(); } catch (e) {}
      });
      this.currentNodes = [];
      if (this.currentInterval) {
        clearInterval(this.currentInterval);
        this.currentInterval = null;
      }
      if (this.htmlAudio) {
        try {
          this.htmlAudio.pause();
          this.htmlAudio.src = "";
        } catch (e) {}
        this.htmlAudio = null;
      }
      this.playingId = null;
      syncMiniPlayer();
    },

    playChime(freq = 528, dur = 0.45) {
      try {
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.14 * Math.max(0.25, userPref.volume), ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur + 0.05);
      } catch (e) {}
    },

    createNoiseBuffer(ctx, type) {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (type === "brown") {
          out[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = out[i];
          out[i] *= 3.2;
        } else {
          // Pink-ish rain noise
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
        }
      }
      return buf;
    },

    play(track) {
      if (!track) return;
      if (this.playingId === track.id) {
        this.stop();
        return false;
      }
      this.stop();
      this.playingId = track.id;

      // Custom MP3 / Audio URL
      if (track.engine === "url" && track.url) {
        try {
          const audio = new Audio(track.url);
          audio.loop = true;
          audio.volume = userPref.volume;
          audio.play().catch(() => {
            toast("⚠️ Audio havolani ijro etishda xatolik (CORS yoki noto‘g‘ri havola).");
            this.stop();
          });
          this.htmlAudio = audio;
          syncMiniPlayer();
          return true;
        } catch (e) {
          this.stop();
          return false;
        }
      }

      // Procedural Web Audio API soundscapes (100% oflayn ishlaydi)
      const ctx = this.ensureCtx();
      if (!ctx) {
        toast("⚠️ Qurilma Web Audio API ni qo‘llab-quvvatlamaydi.");
        this.playingId = null;
        return false;
      }

      if (track.engine === "rain" || track.engine === "fire") {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, track.engine === "fire" ? "brown" : "pink");
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = track.engine === "fire" ? 380 : 1250;
        const g = ctx.createGain();
        g.gain.value = track.engine === "fire" ? 0.65 : 0.45;
        src.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        src.start();
        this.currentNodes.push(src, filter, g);
      } else if (track.engine === "ocean") {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, "brown");
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 520;
        const waveGain = ctx.createGain();
        waveGain.gain.value = 0.35;

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.14; // Sekin to'lqin sikli
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 0.25;
        lfo.connect(lfoDepth);
        lfoDepth.connect(waveGain.gain);

        src.connect(filter);
        filter.connect(waveGain);
        waveGain.connect(this.masterGain);
        src.start();
        lfo.start();
        this.currentNodes.push(src, filter, waveGain, lfo, lfoDepth);
      } else if (track.engine === "forest") {
        const src = ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer(ctx, "pink");
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 650;
        bp.Q.value = 0.7;
        const g = ctx.createGain();
        g.gain.value = 0.28;
        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start();
        this.currentNodes.push(src, bp, g);

        // Mayin qush/ohang tomchilari
        const notes = [523.25, 659.25, 783.99, 880, 1046.5];
        this.currentInterval = setInterval(() => {
          if (this.playingId !== track.id) return;
          const n = notes[Math.floor(Math.random() * notes.length)];
          this.playChime(n, 0.7);
        }, 3800);
      } else {
        // Piano / Alpha 10Hz meditation chord pad
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const pad = ctx.createOscillator();
        oscL.type = "sine";
        oscR.type = "sine";
        pad.type = "triangle";
        oscL.frequency.value = 216;   // 432Hz harmonic base
        oscR.frequency.value = 226;   // +10Hz Alpha binaural beat
        pad.frequency.value = 324;

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 620;
        const g = ctx.createGain();
        g.gain.value = 0.16;

        oscL.connect(lp);
        oscR.connect(lp);
        pad.connect(lp);
        lp.connect(g);
        g.connect(this.masterGain);
        oscL.start();
        oscR.start();
        pad.start();
        this.currentNodes.push(oscL, oscR, pad, lp, g);

        const chordNotes = [261.63, 329.63, 392.0, 493.88, 523.25];
        let step = 0;
        this.currentInterval = setInterval(() => {
          if (this.playingId !== track.id) return;
          this.playChime(chordNotes[step % chordNotes.length], 1.4);
          step++;
        }, 3200);
      }

      syncMiniPlayer();
      return true;
    }
  };

  /* ==================== SAQLASH VA YUKLASH ==================== */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadAll() {
    try {
      const rawCfg = localStorage.getItem(CFG_KEY);
      if (rawCfg) {
        const parsed = JSON.parse(rawCfg);
        cfg = Object.assign(getDefaultConfig(), parsed);
        if (!Array.isArray(cfg.cards) || !cfg.cards.length) cfg.cards = getDefaultConfig().cards;
        if (!Array.isArray(cfg.backgrounds) || !cfg.backgrounds.length) cfg.backgrounds = getDefaultConfig().backgrounds;
        if (!Array.isArray(cfg.sounds) || !cfg.sounds.length) cfg.sounds = getDefaultConfig().sounds;
        if (!Array.isArray(cfg.breathPresets) || !cfg.breathPresets.length) cfg.breathPresets = getDefaultConfig().breathPresets;
      }
    } catch (e) {}

    try {
      const rawU = localStorage.getItem(USER_KEY);
      if (rawU) userPref = Object.assign(userPref, JSON.parse(rawU));
    } catch (e) {}

    const today = getTodayKey();
    if (userPref.waterDate !== today) {
      userPref.waterDate = today;
      userPref.waterCups = 0;
      saveUserPref();
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
      if (window.PM_DB && typeof window.PM_DB.saveLocal === "function") {
        window.PM_DB.saveLocal("relax_config", cfg);
      }
    } catch (e) {}
  }

  function saveUserPref() {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userPref));
    } catch (e) {}
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function toast(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === "function") {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg);
    } else {
      console.log("[PM_RELAX]", msg);
    }
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function canAdminRelax() {
    try {
      const role = window.PM_STATE?.user?.role || window.PM_STATE?.role || "student";
      if (window.PM_ROLES && typeof window.PM_ROLES.can === "function") {
        return window.PM_ROLES.can(role, "manage_relax") ||
               window.PM_ROLES.can(role, "manage_settings") ||
               window.PM_ROLES.can(role, "manage_content");
      }
      return ["super_admin", "enhanced_admin"].includes(role);
    } catch (e) {
      return false;
    }
  }

  /* ==================== DOM YARATISH ==================== */
  function ensureDOM() {
    const overlayRoot = document.getElementById("pm-overlays-root") || document.body;
    const modalRoot = document.getElementById("pm-modals-root") || document.body;

    if (!document.getElementById(OVERLAY_ID)) {
      const ov = document.createElement("div");
      ov.id = OVERLAY_ID;
      ov.className = "pm-rx-overlay";
      ov.innerHTML = `
        <div class="pm-rx-backdrop-veil"></div>
        <div class="pm-rx-inner">
          <div class="pm-rx-header">
            <div class="pm-rx-hgroup">
              <button class="pm-rx-glass-btn" id="pm-rx-back-btn">← Chiqish</button>
            </div>
            <div class="pm-rx-title-wrap">
              <h2 id="pm-rx-hdr-title">Dam olish</h2>
              <span id="pm-rx-hdr-sub">Tiklanish hududi</span>
            </div>
            <div class="pm-rx-hgroup">
              <button class="pm-rx-glass-btn" id="pm-rx-sound-quick" title="Fon musiqasi">🎵</button>
              <button class="pm-rx-glass-btn" id="pm-rx-admin-btn" style="display:none;" title="Kuchaytirilgan Admin boshqaruvi">🛡️</button>
            </div>
          </div>
          <div class="pm-rx-body" id="pm-rx-body"></div>
        </div>
      `;
      overlayRoot.appendChild(ov);

      ov.querySelector("#pm-rx-back-btn").addEventListener("click", handleBackClick);
      ov.querySelector("#pm-rx-sound-quick").addEventListener("click", () => openSubView("music"));
      ov.querySelector("#pm-rx-admin-btn").addEventListener("click", openAdminModal);
    }

    if (!document.getElementById(MINI_PLAYER_ID)) {
      const mp = document.createElement("div");
      mp.id = MINI_PLAYER_ID;
      mp.className = "pm-rx-mini-player";
      mp.innerHTML = `
        <span class="pm-rx-eq"><i></i><i></i><i></i></span>
        <span id="pm-rx-mp-name" style="cursor:pointer;" onclick="window.PM_RELAX.open('music')">Fon musiqasi</span>
        <button onclick="window.PM_RELAX.stopAudio()" title="To‘xtatish">■</button>
      `;
      document.body.appendChild(mp);
    }

    if (!document.getElementById(ADMIN_MODAL_ID)) {
      const am = document.createElement("div");
      am.id = ADMIN_MODAL_ID;
      am.className = "pm-rx-admin-modal";
      am.innerHTML = `<div class="pm-rx-admin-sheet" id="pm-rx-admin-sheet" onclick="event.stopPropagation()"></div>`;
      am.addEventListener("click", closeAdminModal);
      modalRoot.appendChild(am);
    }
  }

  function applyBackground() {
    const ov = document.getElementById(OVERLAY_ID);
    if (!ov) return;
    const bg = cfg.backgrounds.find(b => b.id === userPref.bgId) || cfg.backgrounds[0];
    if (!bg) return;
    if (bg.kind === "image" && bg.value) {
      ov.style.background = `url("${bg.value}") center/cover no-repeat`;
    } else {
      ov.style.background = bg.value;
    }
  }

  function syncMiniPlayer() {
    const mp = document.getElementById(MINI_PLAYER_ID);
    const ov = document.getElementById(OVERLAY_ID);
    if (!mp) return;
    const isOvOpen = ov && ov.classList.contains("open");
    if (AudioEngine.playingId && !isOvOpen) {
      const tr = cfg.sounds.find(s => s.id === AudioEngine.playingId);
      const lbl = document.getElementById("pm-rx-mp-name");
      if (lbl && tr) lbl.textContent = `${tr.icon} ${tr.name}`;
      mp.classList.add("show");
    } else {
      mp.classList.remove("show");
    }
  }

  /* ==================== TAYMERLARNI TOZALASH ==================== */
  function stopSubTimers() {
    if (sessionTimerId) {
      clearInterval(sessionTimerId);
      sessionTimerId = null;
    }
    if (breathTickId) {
      clearInterval(breathTickId);
      breathTickId = null;
    }
    if (eyeAnimId) {
      cancelAnimationFrame(eyeAnimId);
      eyeAnimId = null;
    }
    ui.timerRunning = false;
    ui.breathRunning = false;
    ui.eyeRunning = false;
  }

  function handleBackClick() {
    if (ui.view !== "hub") {
      stopSubTimers();
      ui.view = "hub";
      ui.activeCardId = null;
      renderView();
    } else {
      closeRelax();
    }
  }

  /* ==================== ASOSIY RENDER ==================== */
  function renderView() {
    ensureDOM();
    applyBackground();

    const backBtn = document.getElementById("pm-rx-back-btn");
    const hdrTitle = document.getElementById("pm-rx-hdr-title");
    const hdrSub = document.getElementById("pm-rx-hdr-sub");
    const adminBtn = document.getElementById("pm-rx-admin-btn");
    const soundBtn = document.getElementById("pm-rx-sound-quick");

    if (adminBtn) adminBtn.style.display = canAdminRelax() ? "inline-flex" : "none";
    if (soundBtn) soundBtn.classList.toggle("active", !!AudioEngine.playingId);
    if (backBtn) backBtn.textContent = ui.view === "hub" ? "← Darsga qaytish" : "← Bo‘limlar";

    const activeCard = cfg.cards.find(c => c.id === ui.activeCardId);
    if (ui.view === "hub") {
      hdrTitle.textContent = cfg.title || "Dam olish";
      hdrSub.textContent = cfg.subtitle || "Chalg‘ish va tiklanish";
      renderHub();
    } else if (ui.view === "breath") {
      hdrTitle.textContent = activeCard ? activeCard.title : "🫁 3D O‘pka Nafas Mashqi";
      hdrSub.textContent = "Chuqur nafas va tinchlanish";
      renderBreathView();
    } else if (ui.view === "music") {
      hdrTitle.textContent = activeCard ? activeCard.title : "🎵 Musiqa & Fon Tovushlari";
      hdrSub.textContent = "Oflayn tabiat tovushlari va MP3";
      renderMusicView();
    } else if (ui.view === "eye") {
      hdrTitle.textContent = activeCard ? activeCard.title : "👁️ Ko‘z Gimnastikasi";
      hdrSub.textContent = "20-20-20 qoidasi • Ekran dami";
      renderEyeView();
    } else if (ui.view === "water") {
      hdrTitle.textContent = activeCard ? activeCard.title : "💧 Suv & Piyoda Tanaffus";
      hdrSub.textContent = "Sog‘lom odatlar va qon aylanishi";
      renderWaterView();
    } else if (ui.view === "stretch") {
      hdrTitle.textContent = activeCard ? activeCard.title : "🧘 Bo‘yin & Yelka Mashqi";
      hdrSub.textContent = "4 ta tezkor chigilyozdi";
      renderStretchView();
    } else {
      hdrTitle.textContent = activeCard ? activeCard.title : "🌿 Tanaffus";
      hdrSub.textContent = activeCard ? activeCard.subtitle : "Maxsus dam olish";
      renderCustomCardView(activeCard);
    }
  }

  /* ==================== 1. HUB (BOSH EKRAN) ==================== */
  function renderHub() {
    const body = document.getElementById("pm-rx-body");
    const moods = [
      { id: "tired", ico: "😴", lbl: "Charchadim", rec: "breath", recTxt: "3D O‘pka nafas mashqi (3 daq) tavsiya etiladi" },
      { id: "stress", ico: "🤯", lbl: "Stress", rec: "breath", recTxt: "4-7-8 tinchlantiruvchi nafas va yomg‘ir tovushi" },
      { id: "eyes", ico: "👀", lbl: "Ko‘z toliqdi", rec: "eye", recTxt: "Ko‘z gimnastikasi (20-20-20) ni boshlang" },
      { id: "bored", ico: "⚡", lbl: "Chalg‘ish", rec: "roulette", recTxt: "AI Reels Ruletka yoki piyoda tanaffus qiling" }
    ];
    const selMood = moods.find(m => m.id === userPref.mood);

    const visibleCards = cfg.cards.filter(c => c.enabled !== false);

    body.innerHTML = `
      <!-- KAYFIYAT CHECK-IN -->
      <div class="pm-rx-mood-bar">
        <div class="pm-rx-mood-top">
          <span>✨ Hozir o‘zingizni qanday his qilyapsiz?</span>
          <button class="pm-rx-pill-btn ${userPref.reminderMin > 0 ? "active" : ""}" style="padding:4px 10px; font-size:11px;" onclick="window.PM_RELAX.cycleReminder()">
            ⏰ Eslatma: ${userPref.reminderMin > 0 ? userPref.reminderMin + " daq" : "O‘chiq"}
          </button>
        </div>
        <div class="pm-rx-mood-chips">
          ${moods.map(m => `
            <div class="pm-rx-mood-chip ${userPref.mood === m.id ? "selected" : ""}" onclick="window.PM_RELAX.selectMood('${m.id}')">
              <span style="font-size:19px;">${m.ico}</span>
              <span>${m.lbl}</span>
            </div>
          `).join("")}
        </div>
        ${selMood ? `
          <div class="pm-rx-mood-hint">
            <span>💡 ${selMood.recTxt}</span>
            <button class="pm-rx-pill-btn active" style="padding:5px 10px; font-size:11px; flex-shrink:0;" onclick="window.PM_RELAX.openSubView('${selMood.rec}')">Boshlash ›</button>
          </div>
        ` : ""}
      </div>

      <!-- ORQA FON TANLASH -->
      <div class="pm-rx-bg-strip">
        ${cfg.backgrounds.map(b => `
          <button class="pm-rx-bg-pill ${userPref.bgId === b.id ? "active" : ""}" onclick="window.PM_RELAX.setBackground('${esc(b.id)}')">
            <span class="pm-rx-bg-swatch" style="background:${b.swatch || "#38BDF8"};"></span>
            <span>${esc(b.name)}</span>
          </button>
        `).join("")}
      </div>

      <!-- DAM OLISH BO'LIMLARI -->
      <div class="pm-rx-grid">
        ${visibleCards.map(c => `
          <div class="pm-rx-card ${c.featured ? "featured" : ""} ${c.type === "roulette" ? "roulette-card" : ""}" onclick="window.PM_RELAX.openCard('${esc(c.id)}')">
            <div class="pm-rx-card-top">
              <div class="pm-rx-card-ico">${esc(c.icon || "🌿")}</div>
              <span class="pm-rx-time-badge">${c.type === "music" ? (AudioEngine.playingId ? "▶ Ijroda" : "Oflayn") : (c.type === "roulette" ? "Shorts" : Math.max(1, Math.round((c.durationSec || 120) / 60)) + " daq")}</span>
            </div>
            <div>
              <h4>${esc(c.title)}</h4>
              <p>${esc(c.subtitle || c.desc)}</p>
            </div>
          </div>
        `).join("")}
      </div>

      <!-- TEZKOR FON MUSIQASI QATORI -->
      <div class="pm-rx-mood-bar" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:0;">
        <div style="font-size:12.5px;">
          <b>🎧 Fon tovushi:</b>
          <span style="opacity:0.85;">${AudioEngine.playingId ? esc((cfg.sounds.find(s => s.id === AudioEngine.playingId) || {}).name || "Ijroda") : "O‘chiq"}</span>
        </div>
        <div style="display:flex; gap:6px;">
          ${AudioEngine.playingId ? `<button class="pm-rx-glass-btn" style="padding:6px 10px; font-size:11.5px;" onclick="window.PM_RELAX.stopAudio()">■ To‘xtatish</button>` : ""}
          <button class="pm-rx-glass-btn" style="padding:6px 11px; font-size:11.5px;" onclick="window.PM_RELAX.openSubView('music')">Tanlash ›</button>
        </div>
      </div>
    `;
  }

  /* ==================== 2. 3D/SVG O'PKA NAFAS ANIMATSIYASI ==================== */
  function getLungSVG() {
    return `
      <svg class="pm-rx-lung-svg" viewBox="0 0 260 250" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pmTracheaG" x1="130" y1="12" x2="130" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="55%" stop-color="#7DD3FC"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </linearGradient>
          <radialGradient id="pmLobeLeftG" cx="38%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#FDA4AF"/>
            <stop offset="45%" stop-color="#FB7185"/>
            <stop offset="85%" stop-color="#BE123C"/>
            <stop offset="100%" stop-color="#881337"/>
          </radialGradient>
          <radialGradient id="pmLobeRightG" cx="62%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#FDA4AF"/>
            <stop offset="45%" stop-color="#FB7185"/>
            <stop offset="85%" stop-color="#BE123C"/>
            <stop offset="100%" stop-color="#881337"/>
          </radialGradient>
          <linearGradient id="pmHighlightG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="pmDiaG" x1="40" y1="210" x2="220" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.25"/>
            <stop offset="50%" stop-color="#34D399" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.25"/>
          </linearGradient>
        </defs>

        <!-- CHAP O'PKA (3D BO'LAKLAR + BRONX DARAXTI) -->
        <g class="pm-rx-lobe-left">
          <path d="M112 72 C95 52, 62 56, 46 86 C28 120, 22 162, 30 192 C36 212, 62 216, 86 206 C103 199, 114 185, 114 162 C114 134, 118 92, 112 72 Z" fill="url(#pmLobeLeftG)" stroke="#FFE4E6" stroke-opacity="0.45" stroke-width="2"/>
          <!-- 3D Yorug'lik qiyshiq qatlami -->
          <path d="M98 76 C84 64, 62 70, 50 96 C41 116, 38 140, 40 158 C56 130, 82 104, 98 76 Z" fill="url(#pmHighlightG)"/>
          <!-- Bo'laklararo egat (Fissura) -->
          <path d="M40 132 Q74 142 110 124" stroke="#881337" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Alveola kislorod nurlari -->
          <g class="pm-rx-alveoli-glow" stroke="#BAE6FD" stroke-width="2.2" stroke-linecap="round">
            <path d="M114 102 L86 112 M86 112 L68 98 M86 112 L66 128 M86 112 L78 156 M78 156 L58 172 M78 156 L92 178"/>
            <circle cx="66" cy="96" r="4" fill="#7DD3FC" stroke="none"/>
            <circle cx="63" cy="130" r="4.5" fill="#6EE7B7" stroke="none"/>
            <circle cx="56" cy="174" r="5" fill="#7DD3FC" stroke="none"/>
            <circle cx="93" cy="180" r="4" fill="#6EE7B7" stroke="none"/>
          </g>
        </g>

        <!-- O'NG O'PKA (3D BO'LAKLAR + BRONX DARAXTI) -->
        <g class="pm-rx-lobe-right">
          <path d="M148 72 C165 52, 198 56, 214 86 C232 120, 238 162, 230 192 C224 212, 198 216, 174 206 C157 199, 146 185, 146 162 C146 134, 142 92, 148 72 Z" fill="url(#pmLobeRightG)" stroke="#FFE4E6" stroke-opacity="0.45" stroke-width="2"/>
          <path d="M162 76 C176 64, 198 70, 210 96 C219 116, 222 140, 220 158 C204 130, 178 104, 162 76 Z" fill="url(#pmHighlightG)"/>
          <path d="M220 120 Q188 128 150 116" stroke="#881337" stroke-opacity="0.42" stroke-width="2" stroke-linecap="round"/>
          <path d="M224 156 Q188 168 152 152" stroke="#881337" stroke-opacity="0.42" stroke-width="2" stroke-linecap="round"/>
          <g class="pm-rx-alveoli-glow" stroke="#BAE6FD" stroke-width="2.2" stroke-linecap="round">
            <path d="M146 102 L174 112 M174 112 L192 98 M174 112 L194 128 M174 112 L182 156 M182 156 L202 172 M182 156 L168 178"/>
            <circle cx="194" cy="96" r="4" fill="#7DD3FC" stroke="none"/>
            <circle cx="197" cy="130" r="4.5" fill="#6EE7B7" stroke="none"/>
            <circle cx="204" cy="174" r="5" fill="#7DD3FC" stroke="none"/>
            <circle cx="167" cy="180" r="4" fill="#6EE7B7" stroke="none"/>
          </g>
        </g>

        <!-- TRAXEYA VA ASOSIY BRONXLAR (BIFURKATSIYA) -->
        <g>
          <path d="M122 14 L138 14 L138 88 L156 104 L149 112 L130 96 L111 112 L104 104 L122 88 Z" fill="url(#pmTracheaG)" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.5"/>
          <!-- Tog'ay halqalari -->
          <line x1="123" y1="24" x2="137" y2="24" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <line x1="123" y1="35" x2="137" y2="35" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <line x1="123" y1="46" x2="137" y2="46" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <line x1="123" y1="57" x2="137" y2="57" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <line x1="123" y1="68" x2="137" y2="68" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
          <line x1="123" y1="79" x2="137" y2="79" stroke="#0369A1" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
        </g>

        <!-- DIAFRAGMA -->
        <path class="pm-rx-diaphragm" d="M36 226 Q130 198 224 226" stroke="url(#pmDiaG)" stroke-width="6" stroke-linecap="round" fill="none"/>
      </svg>
    `;
  }

  function getActivePreset() {
    return cfg.breathPresets.find(p => p.id === ui.breathPresetId) || cfg.breathPresets[0];
  }

  function renderBreathView() {
    const body = document.getElementById("pm-rx-body");
    const p = getActivePreset();
    const durations = [60, 180, 300, 600];

    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <!-- Nafas texnikasi tanlash -->
        <div class="pm-rx-preset-row">
          ${cfg.breathPresets.map(bp => `
            <button class="pm-rx-pill-btn ${bp.id === p.id ? "active" : ""}" onclick="window.PM_RELAX.setBreathPreset('${esc(bp.id)}')">${esc(bp.name)}</button>
          `).join("")}
        </div>

        <!-- 3D/SVG O'PKA -->
        <div class="pm-rx-lung-viewport phase-${ui.breathPhase}" id="pm-rx-lung-vp" style="--breath-dur:${p.inhale}s;">
          <div class="pm-rx-lung-aura"></div>
          ${getLungSVG()}
        </div>

        <!-- MATNLI KO'RSATMA (ISTASA YOQADI / O'CHIRADI) -->
        <div class="pm-rx-breath-guide" id="pm-rx-guide-wrap" style="display:${userPref.guideTextOn ? "block" : "none"};">
          <div class="pm-rx-phase-label" id="pm-rx-phase-lbl">${ui.breathRunning ? "Nafas oling..." : "Boshlashga tayyormisiz?"}</div>
          <div class="pm-rx-phase-sub" id="pm-rx-phase-sub">${esc(p.txtInhale)} • Sikllar: <b id="pm-rx-cycles">${ui.breathCycles}</b></div>
        </div>

        <div class="pm-rx-timer-big" id="pm-rx-timer-val">${fmtTime(ui.timerLeft)}</div>

        <!-- VAQT TANLASH -->
        <div class="pm-rx-preset-row" style="margin-bottom:10px;">
          ${durations.map(d => `
            <button class="pm-rx-pill-btn ${ui.timerTotal === d ? "active" : ""}" onclick="window.PM_RELAX.setSessionDuration(${d})">${d / 60} daq</button>
          `).join("")}
        </div>

        <!-- KO'RSATMA VA OVOZ TUGMALARI -->
        <div class="pm-rx-toggle-row">
          <button class="pm-rx-glass-btn ${userPref.guideTextOn ? "active" : ""}" onclick="window.PM_RELAX.toggleGuideText()">
            💬 Ko‘rsatma: ${userPref.guideTextOn ? "YOQ" : "O‘CH"}
          </button>
          <button class="pm-rx-glass-btn ${userPref.guideSoundOn ? "active" : ""}" onclick="window.PM_RELAX.toggleGuideSound()">
            🔔 Ovoz signali: ${userPref.guideSoundOn ? "YOQ" : "O‘CH"}
          </button>
        </div>

        <div class="pm-rx-cta-row">
          <button class="pm-rx-primary-btn" id="pm-rx-breath-toggle" onclick="window.PM_RELAX.toggleBreathRun()">
            ${ui.breathRunning ? "⏸️ Pauza" : "▶ Boshlash"}
          </button>
          <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.resetBreath()">↺ Qayta</button>
        </div>
      </div>
    `;
  }

  function updateBreathVisual(phase, secLeft, phaseTotalSec, text) {
    const vp = document.getElementById("pm-rx-lung-vp");
    const lbl = document.getElementById("pm-rx-phase-lbl");
    const sub = document.getElementById("pm-rx-phase-sub");
    if (vp) {
      vp.style.setProperty("--breath-dur", Math.max(0.6, phaseTotalSec) + "s");
      vp.classList.remove("phase-inhale", "phase-hold", "phase-exhale", "phase-rest");
      vp.classList.add("phase-" + phase);
    }
    const mapTitle = {
      inhale: `Nafas oling (${secLeft}s)`,
      hold: `Ushlab turing (${secLeft}s)`,
      exhale: `Sekin chiqaring (${secLeft}s)`,
      rest: `Dam oling (${secLeft}s)`
    };
    if (lbl) lbl.textContent = mapTitle[phase] || "";
    if (sub) sub.innerHTML = `${esc(text)} • Sikllar: <b>${ui.breathCycles}</b>`;
  }

  function toggleBreathRun() {
    if (ui.breathRunning) {
      stopSubTimers();
      const btn = document.getElementById("pm-rx-breath-toggle");
      if (btn) btn.textContent = "▶ Davom etish";
      return;
    }

    if (ui.timerLeft <= 0) ui.timerLeft = ui.timerTotal;
    ui.breathRunning = true;
    ui.timerRunning = true;
    const btn = document.getElementById("pm-rx-breath-toggle");
    if (btn) btn.textContent = "⏸️ Pauza";

    const p = getActivePreset();
    const seq = [
      { key: "inhale", dur: Math.max(1, Number(p.inhale) || 4), txt: p.txtInhale, tone: 432 },
      { key: "hold", dur: Math.max(0, Number(p.hold) || 0), txt: p.txtHold, tone: 528 },
      { key: "exhale", dur: Math.max(1, Number(p.exhale) || 4), txt: p.txtExhale, tone: 396 },
      { key: "rest", dur: Math.max(0, Number(p.rest) || 0), txt: p.txtRest, tone: 340 }
    ].filter(s => s.dur > 0);

    let seqIdx = 0;
    let phaseLeft = seq[0].dur;
    ui.breathPhase = seq[0].key;
    if (userPref.guideSoundOn) AudioEngine.playChime(seq[0].tone, 0.35);
    updateBreathVisual(seq[0].key, phaseLeft, seq[0].dur, seq[0].txt);

    breathTickId = setInterval(() => {
      if (!ui.breathRunning) return;
      ui.timerLeft--;
      const tEl = document.getElementById("pm-rx-timer-val");
      if (tEl) tEl.textContent = fmtTime(ui.timerLeft);

      if (ui.timerLeft <= 0) {
        stopSubTimers();
        if (userPref.guideSoundOn) AudioEngine.playChime(659.25, 0.9);
        const btn2 = document.getElementById("pm-rx-breath-toggle");
        if (btn2) btn2.textContent = "▶ Qayta boshlash";
        toast("🌿 Nafas mashqi yakunlandi! Darsga tetik qaytishingiz mumkin.");
        return;
      }

      phaseLeft--;
      if (phaseLeft <= 0) {
        seqIdx = (seqIdx + 1) % seq.length;
        if (seqIdx === 0) ui.breathCycles++;
        const cur = seq[seqIdx];
        phaseLeft = cur.dur;
        ui.breathPhase = cur.key;
        if (userPref.guideSoundOn) AudioEngine.playChime(cur.tone, 0.35);
        updateBreathVisual(cur.key, phaseLeft, cur.dur, cur.txt);
      } else {
        const cur = seq[seqIdx];
        const lbl = document.getElementById("pm-rx-phase-lbl");
        if (lbl) {
          const mapTitle = {
            inhale: `Nafas oling (${phaseLeft}s)`,
            hold: `Ushlab turing (${phaseLeft}s)`,
            exhale: `Sekin chiqaring (${phaseLeft}s)`,
            rest: `Dam oling (${phaseLeft}s)`
          };
          lbl.textContent = mapTitle[cur.key];
        }
      }
    }, 1000);
  }

  function resetBreath() {
    stopSubTimers();
    ui.timerLeft = ui.timerTotal;
    ui.breathPhase = "rest";
    ui.breathCycles = 0;
    renderBreathView();
  }

  /* ==================== 3. MUSIQA & FON TOVUSHLARI ==================== */
  function renderMusicView() {
    const body = document.getElementById("pm-rx-body");
    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <div class="pm-rx-vol-box">
          <span>🔉</span>
          <input type="range" min="0" max="1" step="0.05" value="${userPref.volume}" oninput="window.PM_RELAX.setVolume(this.value)">
          <span id="pm-rx-vol-pct" style="font-size:12px; font-weight:800; min-width:36px;">${Math.round(userPref.volume * 100)}%</span>
        </div>

        <div class="pm-rx-sound-list">
          ${cfg.sounds.map(s => {
            const isPlay = AudioEngine.playingId === s.id;
            return `
              <div class="pm-rx-sound-item ${isPlay ? "playing" : ""}" onclick="window.PM_RELAX.toggleSound('${esc(s.id)}')">
                <div class="pm-rx-sound-left">
                  <div class="pm-rx-sound-ico">${esc(s.icon || "🎵")}</div>
                  <div style="min-width:0;">
                    <b style="font-size:14px; display:block;">${esc(s.name)}</b>
                    <span style="font-size:11.5px; color:rgba(248,250,252,0.74);">${esc(s.desc || (s.engine === "url" ? "Tashqi MP3 audio" : "Oflayn fon tovushi"))}</span>
                  </div>
                </div>
                <div>
                  ${isPlay ? '<span class="pm-rx-eq"><i></i><i></i><i></i></span>' : '<span style="font-size:18px;">▶</span>'}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <div style="font-size:12px; color:#BAE6FD; margin-bottom:12px; line-height:1.45;">
          💡 Musiqani yoqib, <b>«Darsga qaytish»</b> tugmasini bossangiz, tovush fonda chalinib turadi va ekranda kichik mini-pleyer chiqadi.
        </div>

        <div class="pm-rx-cta-row">
          <button class="pm-rx-primary-btn" onclick="window.PM_RELAX.close()">🎧 Fonda qoldirib o‘qish</button>
          <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.stopAudio(); window.PM_RELAX.renderCurrent();">■ To‘xtatish</button>
        </div>
      </div>
    `;
  }

  /* ==================== 4. KO'Z GIMNASTIKASI (20-20-20) ==================== */
  function renderEyeView() {
    const body = document.getElementById("pm-rx-body");
    const patterns = [
      { id: "infinity", lbl: "∞ Sakkizlik" },
      { id: "horiz", lbl: "↔ Chap–O‘ng" },
      { id: "circle", lbl: "⭕ Aylana" },
      { id: "nearfar", lbl: "🔍 Yaqin–Uzoq" }
    ];

    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <div style="font-size:12.5px; color:#BAE6FD; margin-bottom:10px; line-height:1.45;">
          <b>20-20-20 qoidasi:</b> Har 20 daqiqada 20 soniya davomida uzoqqa qarang yoki quyidagi nurli nuqtani boshni qimirlatmay faqat ko‘zingiz bilan kuzating.
        </div>

        <div class="pm-rx-preset-row">
          ${patterns.map(pt => `
            <button class="pm-rx-pill-btn ${ui.eyePattern === pt.id ? "active" : ""}" onclick="window.PM_RELAX.setEyePattern('${pt.id}')">${pt.lbl}</button>
          `).join("")}
        </div>

        <div class="pm-rx-eye-arena" id="pm-rx-eye-arena">
          <div class="pm-rx-eye-grid"></div>
          <div class="pm-rx-eye-dot" id="pm-rx-eye-dot"></div>
        </div>

        <div class="pm-rx-timer-big" id="pm-rx-timer-val">${fmtTime(ui.timerLeft)}</div>

        <div class="pm-rx-cta-row">
          <button class="pm-rx-primary-btn" id="pm-rx-eye-toggle" onclick="window.PM_RELAX.toggleEyeRun()">
            ${ui.eyeRunning ? "⏸️ To‘xtatish" : "▶ Mashqni boshlash"}
          </button>
          <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.resetGenericTimer(90)">↺ 1:30</button>
        </div>
      </div>
    `;
  }

  function toggleEyeRun() {
    if (ui.eyeRunning) {
      stopSubTimers();
      const btn = document.getElementById("pm-rx-eye-toggle");
      if (btn) btn.textContent = "▶ Davom etish";
      return;
    }

    if (ui.timerLeft <= 0) ui.timerLeft = 90;
    ui.eyeRunning = true;
    ui.timerRunning = true;
    const btn = document.getElementById("pm-rx-eye-toggle");
    if (btn) btn.textContent = "⏸️ To‘xtatish";

    const startTs = performance.now();
    function stepEye(now) {
      if (!ui.eyeRunning) return;
      const arena = document.getElementById("pm-rx-eye-arena");
      const dot = document.getElementById("pm-rx-eye-dot");
      if (arena && dot) {
        const t = (now - startTs) / 1000;
        const maxX = (arena.clientWidth / 2) - 28;
        const maxY = (arena.clientHeight / 2) - 28;
        let x = 0, y = 0, s = 1;
        if (ui.eyePattern === "infinity") {
          x = Math.sin(t * 1.15) * maxX;
          y = Math.sin(t * 2.3) * (maxY * 0.72);
        } else if (ui.eyePattern === "horiz") {
          x = Math.sin(t * 1.4) * maxX;
          y = 0;
        } else if (ui.eyePattern === "circle") {
          const r = Math.min(maxX, maxY) * 0.85;
          x = Math.cos(t * 1.3) * r;
          y = Math.sin(t * 1.3) * r;
        } else {
          // Near-far focus scaling
          s = 0.45 + (Math.sin(t * 1.2) + 1) * 0.65;
        }
        dot.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
      }
      eyeAnimId = requestAnimationFrame(stepEye);
    }
    eyeAnimId = requestAnimationFrame(stepEye);

    startCountdownOnly(() => {
      stopSubTimers();
      const b = document.getElementById("pm-rx-eye-toggle");
      if (b) b.textContent = "▶ Qayta boshlash";
      if (userPref.guideSoundOn) AudioEngine.playChime(587.33, 0.7);
      toast("👁️ Ko‘z gimnastikasi tugadi! Ko‘zlaringiz dam oldi.");
    });
  }

  /* ==================== 5. SUV & PIYODA TANAFFUS ==================== */
  function renderWaterView() {
    const body = document.getElementById("pm-rx-body");
    const cups = [1, 2, 3, 4, 5, 6, 7, 8];

    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <h3 style="font-size:17px; font-weight:900; margin-bottom:4px;">💧 Kunlik suv balansi: ${userPref.waterCups} / 8 stakan</h3>
        <p style="font-size:12px; color:#BAE6FD;">Miya hujayralari diqqatni saqlashi uchun kuniga 1.5–2 litr suv zarur.</p>

        <div class="pm-rx-water-cups">
          ${cups.map(n => `
            <button class="pm-rx-cup ${n <= userPref.waterCups ? "filled" : ""}" onclick="window.PM_RELAX.setWaterCups(${n})">
              <span style="font-size:20px;">${n <= userPref.waterCups ? "💧" : "🥛"}</span>
              <span>${n}-stakan</span>
            </button>
          `).join("")}
        </div>

        <div style="border-top:1px solid rgba(255,255,255,0.16); padding-top:14px; margin-top:10px;">
          <div style="font-size:13px; font-weight:800; color:#D1FAE5;">🚶 Piyoda yurish taymeri</div>
          <div class="pm-rx-timer-big" id="pm-rx-timer-val">${fmtTime(ui.timerLeft)}</div>
          <div class="pm-rx-preset-row">
            <button class="pm-rx-pill-btn ${ui.timerTotal === 180 ? "active" : ""}" onclick="window.PM_RELAX.setSessionDuration(180)">3 daq</button>
            <button class="pm-rx-pill-btn ${ui.timerTotal === 300 ? "active" : ""}" onclick="window.PM_RELAX.setSessionDuration(300)">5 daq</button>
            <button class="pm-rx-pill-btn ${ui.timerTotal === 600 ? "active" : ""}" onclick="window.PM_RELAX.setSessionDuration(600)">10 daq</button>
          </div>
          <div class="pm-rx-cta-row">
            <button class="pm-rx-primary-btn" id="pm-rx-gen-toggle" onclick="window.PM_RELAX.toggleGenericTimer()">
              ${ui.timerRunning ? "⏸️ Pauza" : "▶ Yurishni boshlash"}
            </button>
            <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.resetGenericTimer(ui.timerTotal)">↺ Qayta</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ==================== 6. BO'YIN & YELKA CHIGILYOZDI ==================== */
  function renderStretchView() {
    const body = document.getElementById("pm-rx-body");
    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <div class="pm-rx-timer-big" id="pm-rx-timer-val">${fmtTime(ui.timerLeft)}</div>
        <div style="margin-bottom:14px;">
          ${(cfg.stretchSteps || []).map(st => `
            <div class="pm-rx-stretch-step">
              <b style="display:block; color:#6EE7B7; margin-bottom:3px;">${esc(st.title)}</b>
              <span>${esc(st.text)}</span>
            </div>
          `).join("")}
        </div>
        <div class="pm-rx-cta-row">
          <button class="pm-rx-primary-btn" id="pm-rx-gen-toggle" onclick="window.PM_RELAX.toggleGenericTimer()">
            ${ui.timerRunning ? "⏸️ Pauza" : "▶ Taymerni yoqish"}
          </button>
          <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.resetGenericTimer(120)">↺ 2:00</button>
        </div>
      </div>
    `;
  }

  /* ==================== 7. ADMIN QO'SHGAN MAXSUS KARTA EKRANI ==================== */
  function renderCustomCardView(card) {
    const body = document.getElementById("pm-rx-body");
    body.innerHTML = `
      <div class="pm-rx-stage-panel">
        <div style="font-size:52px; margin-bottom:8px;">${esc(card?.icon || "🌿")}</div>
        <h3 style="font-size:19px; font-weight:900; margin-bottom:6px;">${esc(card?.title || "Tanaffus")}</h3>
        <p style="font-size:13.5px; color:#E2E8F0; line-height:1.55; margin-bottom:14px;">${esc(card?.desc || "")}</p>
        <div class="pm-rx-timer-big" id="pm-rx-timer-val">${fmtTime(ui.timerLeft)}</div>
        <div class="pm-rx-cta-row">
          <button class="pm-rx-primary-btn" id="pm-rx-gen-toggle" onclick="window.PM_RELAX.toggleGenericTimer()">
            ${ui.timerRunning ? "⏸️ Pauza" : "▶ Boshlash"}
          </button>
          <button class="pm-rx-secondary-btn" onclick="window.PM_RELAX.resetGenericTimer(${card?.durationSec || 180})">↺ Qayta</button>
        </div>
      </div>
    `;
  }

  function startCountdownOnly(onDone) {
    if (sessionTimerId) clearInterval(sessionTimerId);
    sessionTimerId = setInterval(() => {
      ui.timerLeft--;
      const el = document.getElementById("pm-rx-timer-val");
      if (el) el.textContent = fmtTime(ui.timerLeft);
      if (ui.timerLeft <= 0) {
        clearInterval(sessionTimerId);
        sessionTimerId = null;
        ui.timerRunning = false;
        if (typeof onDone === "function") onDone();
      }
    }, 1000);
  }

  function toggleGenericTimer() {
    const btn = document.getElementById("pm-rx-gen-toggle");
    if (ui.timerRunning) {
      stopSubTimers();
      if (btn) btn.textContent = "▶ Davom etish";
      return;
    }
    if (ui.timerLeft <= 0) ui.timerLeft = ui.timerTotal;
    ui.timerRunning = true;
    if (btn) btn.textContent = "⏸️ Pauza";
    startCountdownOnly(() => {
      if (btn) btn.textContent = "▶ Qayta boshlash";
      if (userPref.guideSoundOn) AudioEngine.playChime(659.25, 0.8);
      toast("🌿 Tanaffus yakunlandi! Darsga qaytishingiz mumkin.");
    });
  }

  /* ==================== AI REELS RULETKA INTEGRATSIYASI (7.2) ==================== */
  function openAiRouletteBridge() {
    closeRelax();
    if (window.PM_VIDEO_LIB && typeof window.PM_VIDEO_LIB.openAiRoulette === "function") {
      window.PM_VIDEO_LIB.openAiRoulette();
    } else {
      document.dispatchEvent(new CustomEvent("pm:openModule", { detail: { module: "ai_roulette" } }));
      toast("🎬 AI Reels Ruletka ochilmoqda...");
    }
  }

  /* ==================== KUCHAYTIRILGAN ADMIN BOSHQARUV MODALI ==================== */
  function openAdminModal() {
    if (!canAdminRelax()) return toast("🔒 Faqat Kuchaytirilgan Admin yoki Super Admin tahrirlay oladi!");
    ui.adminEditId = null;
    renderAdminModal();
    const m = document.getElementById(ADMIN_MODAL_ID);
    if (m) m.classList.add("open");
  }

  function closeAdminModal() {
    const m = document.getElementById(ADMIN_MODAL_ID);
    if (m) m.classList.remove("open");
    ui.adminEditId = null;
  }

  function renderAdminModal() {
    const sheet = document.getElementById("pm-rx-admin-sheet");
    if (!sheet) return;

    let tabBody = "";
    if (ui.adminTab === "cards") {
      const editItem = ui.adminEditId ? cfg.cards.find(c => c.id === ui.adminEditId) : null;
      tabBody = `
        <div class="pm-rx-afield" style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label>Panel sarlavhasi</label>
            <input id="pm-rxa-hdr-t" value="${esc(cfg.title)}">
          </div>
          <div>
            <label>Ostki matn</label>
            <input id="pm-rxa-hdr-s" value="${esc(cfg.subtitle)}">
          </div>
        </div>
        <button class="pm-rx-abtn primary" style="width:100%; padding:9px; margin-bottom:12px;" onclick="window.PM_RELAX.adminSaveHeader()">💾 Sarlavhani saqlash</button>

        ${cfg.cards.map(c => `
          <div class="pm-rx-aitem">
            <div style="min-width:0;">
              <b style="font-size:13px;">${esc(c.icon)} ${esc(c.title)} ${c.enabled === false ? '<span style="color:var(--danger);font-size:11px;">(Yashirin)</span>' : ""}</b>
              <div style="font-size:11px; color:var(--muted);">${esc(c.type)} • ${Math.round((c.durationSec || 60) / 60)} daq</div>
            </div>
            <div style="display:flex; gap:5px; flex-shrink:0;">
              <button class="pm-rx-abtn" onclick="window.PM_RELAX.adminToggleCard('${esc(c.id)}')">${c.enabled === false ? "👁️" : "🙈"}</button>
              <button class="pm-rx-abtn" onclick="window.PM_RELAX.adminEditItem('${esc(c.id)}')">✏️</button>
              <button class="pm-rx-abtn danger" onclick="window.PM_RELAX.adminDeleteCard('${esc(c.id)}')">🗑️</button>
            </div>
          </div>
        `).join("")}

        <div class="pm-rx-aform">
          <b style="font-size:13px; display:block; margin-bottom:8px;">${editItem ? "✏️ Kartani tahrirlash" : "➕ Yangi dam olish kartasi qo‘shish"}</b>
          <div style="display:grid; grid-template-columns:72px 1fr; gap:8px;" class="pm-rx-afield">
            <div><label>Emoji</label><input id="pm-rxa-c-ico" value="${esc(editItem?.icon || "🌿")}"></div>
            <div><label>Nomi *</label><input id="pm-rxa-c-title" value="${esc(editItem?.title || "")}" placeholder="Masalan: Meditatsiya"></div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;" class="pm-rx-afield">
            <div>
              <label>Turi</label>
              <select id="pm-rxa-c-type">
                ${["breath", "music", "eye", "water", "stretch", "roulette", "custom"].map(t => `<option value="${t}" ${editItem?.type === t ? "selected" : ""}>${t}</option>`).join("")}
              </select>
            </div>
            <div><label>Taymer (soniya)</label><input type="number" id="pm-rxa-c-dur" value="${editItem?.durationSec || 180}"></div>
          </div>
          <div class="pm-rx-afield"><label>Qisqa sarlavha</label><input id="pm-rxa-c-sub" value="${esc(editItem?.subtitle || "")}"></div>
          <div class="pm-rx-afield"><label>Batafsil tavsif</label><textarea id="pm-rxa-c-desc" rows="2">${esc(editItem?.desc || "")}</textarea></div>
          <button class="pm-rx-abtn primary" style="width:100%; padding:10px;" onclick="window.PM_RELAX.adminSaveCard()">💾 ${editItem ? "Yangilash" : "Qo‘shish"}</button>
        </div>
      `;
    } else if (ui.adminTab === "backgrounds") {
      tabBody = `
        ${cfg.backgrounds.map(b => `
          <div class="pm-rx-aitem">
            <div style="display:flex; align-items:center; gap:9px;">
              <span style="width:24px;height:24px;border-radius:8px;background:${b.kind === "image" ? `url('${b.value}') center/cover` : b.value};border:1px solid var(--border);display:inline-block;"></span>
              <div>
                <b style="font-size:13px;">${esc(b.name)}</b>
                <div style="font-size:11px; color:var(--muted);">${b.kind === "image" ? "Rasm fon" : "Gradient"}</div>
              </div>
            </div>
            <div style="display:flex; gap:5px;">
              <button class="pm-rx-abtn" onclick="window.PM_RELAX.setBackground('${esc(b.id)}')">Tanlash</button>
              <button class="pm-rx-abtn danger" onclick="window.PM_RELAX.adminDeleteBg('${esc(b.id)}')">🗑️</button>
            </div>
          </div>
        `).join("")}

        <div class="pm-rx-aform">
          <b style="font-size:13px; display:block; margin-bottom:8px;">➕ Yangi orqa fon qo‘shish</b>
          <div class="pm-rx-afield"><label>Fon nomi *</label><input id="pm-rxa-bg-name" placeholder="Masalan: Tog‘ tonggi"></div>
          <div class="pm-rx-afield">
            <label>Turi</label>
            <select id="pm-rxa-bg-kind">
              <option value="gradient">CSS Gradient</option>
              <option value="image">Rasm URL (havola)</option>
            </select>
          </div>
          <div class="pm-rx-afield"><label>Gradient yoki Rasm URL *</label><input id="pm-rxa-bg-val" placeholder="linear-gradient(...) yoki https://..."></div>
          <div class="pm-rx-afield">
            <label>Yoki qurilmadan rasm yuklash (avtomatik saqlanadi)</label>
            <input type="file" accept="image/*" onchange="window.PM_RELAX.adminUploadBgFile(event)">
          </div>
          <button class="pm-rx-abtn primary" style="width:100%; padding:10px;" onclick="window.PM_RELAX.adminAddBg()">💾 Fonni qo‘shish</button>
        </div>
      `;
    } else if (ui.adminTab === "sounds") {
      tabBody = `
        ${cfg.sounds.map(s => `
          <div class="pm-rx-aitem">
            <div>
              <b style="font-size:13px;">${esc(s.icon)} ${esc(s.name)}</b>
              <div style="font-size:11px; color:var(--muted);">${s.engine === "url" ? "MP3 URL" : "Web Audio (" + esc(s.engine) + ")"}</div>
            </div>
            <button class="pm-rx-abtn danger" onclick="window.PM_RELAX.adminDeleteSound('${esc(s.id)}')">🗑️</button>
          </div>
        `).join("")}

        <div class="pm-rx-aform">
          <b style="font-size:13px; display:block; margin-bottom:8px;">➕ Yangi musiqa / tovush qo‘shish</b>
          <div style="display:grid; grid-template-columns:72px 1fr; gap:8px;" class="pm-rx-afield">
            <div><label>Emoji</label><input id="pm-rxa-s-ico" value="🎶"></div>
            <div><label>Nomi *</label><input id="pm-rxa-s-name" placeholder="Masalan: Lo-Fi Study"></div>
          </div>
          <div class="pm-rx-afield">
            <label>Manba turi</label>
            <select id="pm-rxa-s-eng">
              <option value="url">MP3 / Audio URL havola</option>
              <option value="rain">Web Audio: Yomg‘ir</option>
              <option value="ocean">Web Audio: Dengiz</option>
              <option value="forest">Web Audio: O‘rmon</option>
              <option value="piano">Web Audio: Meditatsiya</option>
            </select>
          </div>
          <div class="pm-rx-afield"><label>MP3 Havola (agar URL tanlansa)</label><input id="pm-rxa-s-url" placeholder="https://.../relax.mp3"></div>
          <div class="pm-rx-afield"><label>Qisqa tavsif</label><input id="pm-rxa-s-desc" placeholder="Tinchlantiruvchi musiqa..."></div>
          <button class="pm-rx-abtn primary" style="width:100%; padding:10px;" onclick="window.PM_RELAX.adminAddSound()">💾 Tovushni qo‘shish</button>
        </div>
      `;
    } else {
      tabBody = `
        ${cfg.breathPresets.map(bp => `
          <div class="pm-rx-aitem">
            <div>
              <b style="font-size:13px;">🫁 ${esc(bp.name)}</b>
              <div style="font-size:11px; color:var(--muted);">Olish ${bp.inhale}s • Ushlash ${bp.hold}s • Chiqarish ${bp.exhale}s • Pauza ${bp.rest}s</div>
            </div>
            <button class="pm-rx-abtn danger" onclick="window.PM_RELAX.adminDeleteBreath('${esc(bp.id)}')">🗑️</button>
          </div>
        `).join("")}

        <div class="pm-rx-aform">
          <b style="font-size:13px; display:block; margin-bottom:8px;">➕ Yangi nafas sxemasi qo‘shish</b>
          <div class="pm-rx-afield"><label>Sxema nomi *</label><input id="pm-rxa-b-name" placeholder="Masalan: 3-3-6 Imtihondan oldin"></div>
          <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px;" class="pm-rx-afield">
            <div><label>Olish (s)</label><input type="number" id="pm-rxa-b-in" value="4"></div>
            <div><label>Ushlash</label><input type="number" id="pm-rxa-b-ho" value="4"></div>
            <div><label>Chiqarish</label><input type="number" id="pm-rxa-b-ex" value="6"></div>
            <div><label>Pauza</label><input type="number" id="pm-rxa-b-re" value="1"></div>
          </div>
          <div class="pm-rx-afield"><label>«Nafas olish» tavsiya matni</label><input id="pm-rxa-b-tin" value="Chuqur va ohista nafas oling"></div>
          <div class="pm-rx-afield"><label>«Chiqarish» tavsiya matni</label><input id="pm-rxa-b-tex" value="Butun zo‘riqishni sekin chiqaring"></div>
          <button class="pm-rx-abtn primary" style="width:100%; padding:10px;" onclick="window.PM_RELAX.adminAddBreath()">💾 Sxemani qo‘shish</button>
        </div>
      `;
    }

    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <b style="font-size:16px;">🛡️ Dam olish paneli — Admin boshqaruvi</b>
        <button class="pm-rx-abtn" onclick="window.PM_RELAX.closeAdminModal()">✕</button>
      </div>

      <div class="pm-rx-admin-tabs">
        <div class="pm-rx-atab ${ui.adminTab === "cards" ? "active" : ""}" onclick="window.PM_RELAX.setAdminTab('cards')">Kartalar</div>
        <div class="pm-rx-atab ${ui.adminTab === "backgrounds" ? "active" : ""}" onclick="window.PM_RELAX.setAdminTab('backgrounds')">Fonlar</div>
        <div class="pm-rx-atab ${ui.adminTab === "sounds" ? "active" : ""}" onclick="window.PM_RELAX.setAdminTab('sounds')">Musiqa</div>
        <div class="pm-rx-atab ${ui.adminTab === "breath" ? "active" : ""}" onclick="window.PM_RELAX.setAdminTab('breath')">Nafas</div>
      </div>

      ${tabBody}

      <div style="margin-top:14px; padding-top:12px; border-top:1px solid var(--border); display:flex; justify-content:space-between; gap:8px;">
        <button class="pm-rx-abtn danger" onclick="window.PM_RELAX.adminResetDefaults()">↺ Standart holatga qaytarish</button>
        <button class="pm-rx-abtn primary" onclick="window.PM_RELAX.closeAdminModal()">Tayyor</button>
      </div>
    `;
  }

  /* ==================== TANAFFUS ESLATMASI (POMODORO) ==================== */
  function setupReminderLoop() {
    if (reminderIntervalId) {
      clearInterval(reminderIntervalId);
      reminderIntervalId = null;
    }
    if (userPref.reminderMin > 0) {
      reminderIntervalId = setInterval(() => {
        const ov = document.getElementById(OVERLAY_ID);
        if (!ov || !ov.classList.contains("open")) {
          toast(`🌿 ${userPref.reminderMin} daqiqa o‘tdi — ko‘zingiz va miyangizga 2 daqiqa dam bering!`);
        }
      }, userPref.reminderMin * 60 * 1000);
    }
  }

  /* ==================== OCHISH / YOPISH ==================== */
  function openSubView(type, cardObj) {
    if (type === "roulette") {
      return openAiRouletteBridge();
    }
    stopSubTimers();
    ui.view = ["breath", "music", "eye", "water", "stretch"].includes(type) ? type : "custom";
    ui.activeCardId = cardObj ? cardObj.id : (cfg.cards.find(c => c.type === type)?.id || null);
    const defaultDur = cardObj?.durationSec || (type === "eye" ? 90 : (type === "stretch" ? 120 : (type === "water" ? 300 : 180)));
    ui.timerTotal = defaultDur;
    ui.timerLeft = defaultDur;
    ui.breathPhase = "rest";
    renderView();
  }

  function openCard(cardId) {
    const c = cfg.cards.find(x => x.id === cardId);
    if (!c) return;
    openSubView(c.type, c);
  }

  function openRelax(directType) {
    ensureDOM();
    const ov = document.getElementById(OVERLAY_ID);
    if (directType && directType !== "hub") {
      const card = cfg.cards.find(c => c.type === directType) || null;
      openSubView(directType, card);
    } else {
      stopSubTimers();
      ui.view = "hub";
      ui.activeCardId = null;
      renderView();
    }
    ov.classList.add("open");
    syncMiniPlayer();
  }

  function closeRelax() {
    stopSubTimers();
    const ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.classList.remove("open");
    syncMiniPlayer();
  }

  function init() {
    loadAll();
    setupReminderLoop();

    document.addEventListener("pm:openModule", (e) => {
      const d = e.detail || {};
      if (d.module === "relax") {
        openRelax(d.subView || null);
      }
    });
  }

  /* ==================== PUBLIC API (window.PM_RELAX) ==================== */
  window.PM_RELAX = {
    open: openRelax,
    close: closeRelax,
    openCard,
    openSubView,
    renderCurrent: renderView,
    stopAudio() {
      AudioEngine.stop();
      const sBtn = document.getElementById("pm-rx-sound-quick");
      if (sBtn) sBtn.classList.remove("active");
    },
    toggleSound(soundId) {
      const tr = cfg.sounds.find(s => s.id === soundId);
      if (!tr) return;
      AudioEngine.play(tr);
      if (ui.view === "music") renderMusicView();
      const sBtn = document.getElementById("pm-rx-sound-quick");
      if (sBtn) sBtn.classList.toggle("active", !!AudioEngine.playingId);
    },
    setVolume(v) {
      AudioEngine.setVolume(v);
      const p = document.getElementById("pm-rx-vol-pct");
      if (p) p.textContent = Math.round(userPref.volume * 100) + "%";
    },
    setBackground(bgId) {
      userPref.bgId = bgId;
      saveUserPref();
      applyBackground();
      if (ui.view === "hub") renderHub();
      toast("🎨 Orqa fon yangilandi");
    },
    selectMood(moodId) {
      userPref.mood = userPref.mood === moodId ? "" : moodId;
      saveUserPref();
      renderHub();
    },
    cycleReminder() {
      const order = [0, 25, 45];
      const next = order[(order.indexOf(userPref.reminderMin) + 1) % order.length];
      userPref.reminderMin = next;
      saveUserPref();
      setupReminderLoop();
      renderHub();
      toast(next > 0 ? `⏰ Har ${next} daqiqada tanaffus eslatmasi yoqildi` : "⏰ Tanaffus eslatmasi o‘chirildi");
    },
    setBreathPreset(id) {
      stopSubTimers();
      ui.breathPresetId = id;
      ui.breathPhase = "rest";
      ui.breathCycles = 0;
      renderBreathView();
    },
    setSessionDuration(sec) {
      stopSubTimers();
      ui.timerTotal = sec;
      ui.timerLeft = sec;
      renderView();
    },
    toggleGuideText() {
      userPref.guideTextOn = !userPref.guideTextOn;
      saveUserPref();
      const g = document.getElementById("pm-rx-guide-wrap");
      if (g) g.style.display = userPref.guideTextOn ? "block" : "none";
      renderBreathView();
    },
    toggleGuideSound() {
      userPref.guideSoundOn = !userPref.guideSoundOn;
      saveUserPref();
      if (userPref.guideSoundOn) AudioEngine.playChime(528, 0.25);
      renderBreathView();
    },
    toggleBreathRun,
    resetBreath,
    setEyePattern(pt) {
      ui.eyePattern = pt;
      renderEyeView();
    },
    toggleEyeRun,
    toggleGenericTimer,
    resetGenericTimer(sec) {
      stopSubTimers();
      ui.timerTotal = sec;
      ui.timerLeft = sec;
      renderView();
    },
    setWaterCups(n) {
      userPref.waterCups = (userPref.waterCups === n) ? Math.max(0, n - 1) : n;
      saveUserPref();
      renderWaterView();
      if (userPref.waterCups === 8) toast("💧 Ajoyib! Bugungi 8 stakan suv normasi bajarildi!");
    },

    /* --- ADMIN API --- */
    openAdminModal,
    closeAdminModal,
    setAdminTab(tab) {
      ui.adminTab = tab;
      ui.adminEditId = null;
      renderAdminModal();
    },
    adminEditItem(id) {
      ui.adminEditId = id;
      renderAdminModal();
    },
    adminSaveHeader() {
      cfg.title = (document.getElementById("pm-rxa-hdr-t")?.value || "").trim() || "Dam olish";
      cfg.subtitle = (document.getElementById("pm-rxa-hdr-s")?.value || "").trim();
      saveConfig();
      renderView();
      toast("✅ Panel sarlavhasi saqlandi");
    },
    adminToggleCard(id) {
      const c = cfg.cards.find(x => x.id === id);
      if (!c) return;
      c.enabled = c.enabled === false ? true : false;
      saveConfig();
      renderAdminModal();
      renderView();
    },
    adminSaveCard() {
      const icon = (document.getElementById("pm-rxa-c-ico")?.value || "🌿").trim();
      const title = (document.getElementById("pm-rxa-c-title")?.value || "").trim();
      const type = document.getElementById("pm-rxa-c-type")?.value || "custom";
      const durationSec = Math.max(30, Number(document.getElementById("pm-rxa-c-dur")?.value) || 180);
      const subtitle = (document.getElementById("pm-rxa-c-sub")?.value || "").trim();
      const desc = (document.getElementById("pm-rxa-c-desc")?.value || "").trim();
      if (!title) return toast("⚠️ Karta nomini kiriting!");

      if (ui.adminEditId) {
        const idx = cfg.cards.findIndex(x => x.id === ui.adminEditId);
        if (idx >= 0) {
          cfg.cards[idx] = Object.assign(cfg.cards[idx], { icon, title, type, durationSec, subtitle, desc });
        }
        toast("✅ Karta yangilandi");
      } else {
        cfg.cards.push({ id: "c_" + Date.now(), icon, title, type, durationSec, subtitle, desc, featured: false, enabled: true });
        toast("✅ Yangi karta qo‘shildi");
      }
      ui.adminEditId = null;
      saveConfig();
      renderAdminModal();
      renderView();
    },
    adminDeleteCard(id) {
      if (cfg.cards.length <= 1) return toast("⚠️ Kamida 1 ta karta qolishi kerak!");
      cfg.cards = cfg.cards.filter(x => x.id !== id);
      saveConfig();
      renderAdminModal();
      renderView();
      toast("🗑️ Karta o‘chirildi");
    },
    adminUploadBgFile(ev) {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const nameInp = document.getElementById("pm-rxa-bg-name");
        const kindSel = document.getElementById("pm-rxa-bg-kind");
        const valInp = document.getElementById("pm-rxa-bg-val");
        if (nameInp && !nameInp.value) nameInp.value = file.name.replace(/\.[^.]+$/, "");
        if (kindSel) kindSel.value = "image";
        if (valInp) valInp.value = reader.result;
        toast("🖼️ Rasm tayyor — «Fonni qo‘shish» tugmasini bosing!");
      };
      reader.readAsDataURL(file);
    },
    adminAddBg() {
      const name = (document.getElementById("pm-rxa-bg-name")?.value || "").trim();
      const kind = document.getElementById("pm-rxa-bg-kind")?.value || "gradient";
      const value = (document.getElementById("pm-rxa-bg-val")?.value || "").trim();
      if (!name || !value) return toast("⚠️ Fon nomi va qiymatini kiriting!");
      const id = "bg_" + Date.now();
      cfg.backgrounds.push({ id, name, kind, value, swatch: "#38BDF8" });
      userPref.bgId = id;
      saveConfig();
      saveUserPref();
      renderAdminModal();
      renderView();
      toast("✅ Yangi fon qo‘shildi!");
    },
    adminDeleteBg(id) {
      if (cfg.backgrounds.length <= 1) return toast("⚠️ Kamida 1 ta fon qolishi kerak!");
      cfg.backgrounds = cfg.backgrounds.filter(b => b.id !== id);
      if (userPref.bgId === id) userPref.bgId = cfg.backgrounds[0].id;
      saveConfig();
      saveUserPref();
      renderAdminModal();
      renderView();
    },
    adminAddSound() {
      const icon = (document.getElementById("pm-rxa-s-ico")?.value || "🎶").trim();
      const name = (document.getElementById("pm-rxa-s-name")?.value || "").trim();
      const engine = document.getElementById("pm-rxa-s-eng")?.value || "url";
      const url = (document.getElementById("pm-rxa-s-url")?.value || "").trim();
      const desc = (document.getElementById("pm-rxa-s-desc")?.value || "").trim();
      if (!name) return toast("⚠️ Musiqa nomini kiriting!");
      if (engine === "url" && !url) return toast("⚠️ MP3 audio havolasini kiriting!");
      cfg.sounds.push({ id: "snd_" + Date.now(), icon, name, engine, url, desc });
      saveConfig();
      renderAdminModal();
      renderView();
      toast("✅ Yangi tovush qo‘shildi!");
    },
    adminDeleteSound(id) {
      if (AudioEngine.playingId === id) AudioEngine.stop();
      cfg.sounds = cfg.sounds.filter(s => s.id !== id);
      saveConfig();
      renderAdminModal();
      renderView();
    },
    adminAddBreath() {
      const name = (document.getElementById("pm-rxa-b-name")?.value || "").trim();
      const inhale = Math.max(1, Number(document.getElementById("pm-rxa-b-in")?.value) || 4);
      const hold = Math.max(0, Number(document.getElementById("pm-rxa-b-ho")?.value) || 0);
      const exhale = Math.max(1, Number(document.getElementById("pm-rxa-b-ex")?.value) || 4);
      const rest = Math.max(0, Number(document.getElementById("pm-rxa-b-re")?.value) || 0);
      const txtInhale = (document.getElementById("pm-rxa-b-tin")?.value || "").trim() || "Sekin nafas oling";
      const txtExhale = (document.getElementById("pm-rxa-b-tex")?.value || "").trim() || "Sekin chiqaring";
      if (!name) return toast("⚠️ Sxema nomini kiriting!");
      cfg.breathPresets.push({
        id: "bp_" + Date.now(),
        name, inhale, hold, exhale, rest,
        txtInhale,
        txtHold: "Nafasni yengil ushlab turing",
        txtExhale,
        txtRest: "Qisqa dam oling"
      });
      saveConfig();
      renderAdminModal();
      renderView();
      toast("✅ Yangi nafas sxemasi qo‘shildi!");
    },
    adminDeleteBreath(id) {
      if (cfg.breathPresets.length <= 1) return toast("⚠️ Kamida 1 ta nafas sxemasi qolishi kerak!");
      cfg.breathPresets = cfg.breathPresets.filter(b => b.id !== id);
      if (ui.breathPresetId === id) ui.breathPresetId = cfg.breathPresets[0].id;
      saveConfig();
      renderAdminModal();
      renderView();
    },
    adminResetDefaults() {
      if (!confirm("Dam olish panelini standart holatga qaytarasizmi?")) return;
      AudioEngine.stop();
      cfg = getDefaultConfig();
      userPref.bgId = cfg.backgrounds[0].id;
      saveConfig();
      saveUserPref();
      renderAdminModal();
      renderView();
      toast("↺ Standart sozlamalar tiklandi");
    },
    getConfig() {
      return cfg;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
