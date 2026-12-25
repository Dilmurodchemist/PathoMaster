/**
 * PathoMaster v3.0 — 8.2-qism: Tibbiy O‘yinlar Markazi va Halol XP Tizimi
 * Fayl: js/08-games.js
 * Global obyekt: window.PM_TERMS_GAMES (8.1 bilan birlashadi)
 *
 * Imkoniyatlar:
 * - 3 ta interaktiv tibbiy o'yin:
 *   1) Preparatni top (45s, 6 savol, bo'yoqlar va makro/mikro tavsif, vaqt bonusi + Combo ×2/×3)
 *   2) Tezkor Blitz: Patologiya Dueti (30s, To'g'ri/Noto'g'ri, refleks va seriya ×2/×3)
 *   3) Klinik Zanjir (4 qadamli patogenez bosqichlarini to'g'ri tartiblash, 3 raund)
 * - Halol XP va anti-farming tizimi (kunlik maks. +60 XP limiti, shaxsiy rekordlar)
 * - Admin uchun yangi o'yin savoli qo'shish (Preparat / Blitz)
 * - Yorug' va tungi mavzuga (CSS variables) mos, Redmi Pad 2 va telefonlar uchun silliq sensorli UI
 */
(function () {
  "use strict";

  const STORAGE_KEY = "pm_v3_games_state";
  const STYLE_ID = "pm-games-v3-styles";
  const HUB_OVERLAY_ID = "pm-games-hub-overlay";
  const PLAY_OVERLAY_ID = "pm-games-play-overlay";
  const DAILY_XP_LIMIT = 60;

  /* ==================== DEFAULT O'YIN BANKLARI ==================== */
  const DEFAULT_PREP_BANK = [
    {
      id: "pr_1",
      tag: "Makropreparat • Distrofiya",
      clue: "Endokard ostida sariq-oq chiziqlar ko‘rinib, yurak mushagi «Yo‘lbars yuragi» manzarasini beradi.",
      opts: ["Miokardning yog‘li distrofiyasi", "Fibrinoz perikardit", "Miokard infarkti", "Amiloidoz"],
      ans: 0,
      exp: "Venoz bo‘limlar atrofida o‘choqli yog‘ to‘planishi «yo‘lbars yuragi» ko‘rinishini hosil qiladi."
    },
    {
      id: "pr_2",
      tag: "Makropreparat • Steatoz",
      clue: "Jigar keskin kattalashgan, yumshoq, sarg‘ish-och jigarrang («G‘oz jigari»), kesmada yog‘li yaltiraydi.",
      opts: ["Jigar yog‘li distrofiyasi (Steatoz)", "Jigar sirrozi", "Muskat jigari", "Jigar amiloidozi"],
      ans: 0,
      exp: "Gepatotsitlarda neytral yog‘larning diffuz to‘planishi «g‘oz jigari» deb ataladi."
    },
    {
      id: "pr_3",
      tag: "Makropreparat • Yallig‘lanish",
      clue: "Epikard yuzasi kulrang-oqish tuksimon fibrin iplari bilan qoplangan — «Tukli yurak» (Cor villosum).",
      opts: ["Krupoz fibrinoz perikardit", "Gemorragik miokardit", "Miokard yog‘li distrofiyasi", "Seroz perikardit"],
      ans: 0,
      exp: "Yurak qisqarishi ta’sirida fibrin ekssudati tuksimon ko‘rinish oladi (fibrinoz perikardit)."
    },
    {
      id: "pr_4",
      tag: "Gistokimyoviy bo‘yoq",
      clue: "To‘qima kesmasi «Sudan III» bilan bo‘yalganda hujayra sitoplazmasida to‘q sariq-qizil tomchilar aniqlandi.",
      opts: ["Neytral yog‘lar (Steatoz)", "Amiloid", "Gemosiderin", "Glikogen"],
      ans: 0,
      exp: "Sudan III va Sudan IV neytral yog‘larni (triglitseridlarni) to‘q sariq-qizil rangga bo‘yaydi."
    },
    {
      id: "pr_5",
      tag: "Gistokimyoviy bo‘yoq",
      clue: "«Kongo qizil» bo‘yog‘i bilan g‘isht-qizil, qutblangan mikroskopda esa olma-yashil (apple-green) tovlanish beradi.",
      opts: ["Amiloidoz", "Gialinoz", "Kalsinoz", "Kollagen sklerozi"],
      ans: 0,
      exp: "Kongo qizil va qutblangan nurda olma-yashil tovlanish amiloidozning oltin standartidir."
    },
    {
      id: "pr_6",
      tag: "Gistokimyoviy bo‘yoq",
      clue: "«Van-Gizon» usulida bo‘yalganda chandiq va biriktiruvchi to‘qima (kollagen) yorqin qizil, mushak esa sariq rangda ko‘rinadi.",
      opts: ["Skleroz / Fibroz (Kollagen)", "Yog‘li distrofiya", "Gemosideroz", "Amiloidoz"],
      ans: 0,
      exp: "Van-Gizon bo‘yog‘i kollagen tolalarini yorqin qizil, mushak va epiteliyni sariq rangga ajratadi."
    },
    {
      id: "pr_7",
      tag: "Gistokimyoviy bo‘yoq",
      clue: "«Perls reaksiyasi» o‘tkazilganda makrofaglar sitoplazmasida to‘q ko‘k (Berlin ko‘ki) donachalar aniqlandi.",
      opts: ["Gemosiderin (Temir pigmenti)", "Melanin", "Bilirubin", "Glikogen"],
      ans: 0,
      exp: "Perls reaksiyasi uch valentli temir saqlovchi gemosiderinni to‘q ko‘k rangga bo‘yaydi."
    },
    {
      id: "pr_8",
      tag: "Gistokimyoviy bo‘yoq",
      clue: "«ShIK (PAS) reaksiyasi»da buyrak kanalchalari epiteliysi va bazal membranada malina-qizil donachalar ko‘rindi.",
      opts: ["Glikogen va mukopolisaxaridlar", "Neytral yog‘lar", "Gemosiderin", "Kalsiy tuzlari"],
      ans: 0,
      exp: "ShIK (PAS) reaksiyasi uglevodlar (glikogen, glikoproteidlar)ni malina-qizil rangda ko‘rsatadi."
    },
    {
      id: "pr_9",
      tag: "Mikropreparat • Tromboz",
      clue: "Tomir devoriga yopishgan quruq massada och pushti fibrin-trombotsit va to‘q qizil eritrotsit qatlamlari («Zahn chiziqlari») almashinadi.",
      opts: ["Hayot davomidagi aralash tromb", "O‘limdan keyingi qon laxtasi", "Gialin tromb", "Yog‘li embol"],
      ans: 0,
      exp: "Zahn chiziqlari faqat hayot davomida oqayotgan qonda shakllangan trombga xos belgi."
    },
    {
      id: "pr_10",
      tag: "Mikropreparat • Granulema",
      clue: "Markazda tvorogsimon kazeoz nekroz, atrofida epitelioid hujayralar va yadrolari taqasimon joylashgan «Pirogov-Langxans hujayralari».",
      opts: ["Sil (Tuberkulyoz) granulemasi", "Revmatik Ashoff tugunchasi", "Yot jism granulemasi", "Abssess kapsulasi"],
      ans: 0,
      exp: "Kazeoz nekroz + Pirogov-Langxans gigant hujayralari sil granulemasining klassik tasviridir."
    },
    {
      id: "pr_11",
      tag: "Mikropreparat • Nekroz",
      clue: "Bosh miyada kulrang yumshash o‘chog‘i: to‘qima erib ketgan, neyron yadrolari yo‘qolib «soya hujayra»ga aylangan.",
      opts: ["Kollikvatsion (ho‘l) nekroz", "Koagulyatsion (quruq) nekroz", "Mumsimon nekroz", "Fibrinoid nekroz"],
      ans: 0,
      exp: "Bosh miya suyuqlik va lipidlarga boy bo‘lgani uchun ishemiyada kollikvatsion nekroz beradi."
    },
    {
      id: "pr_12",
      tag: "Mikropreparat • O‘sma",
      clue: "Noto‘g‘ri shaklli atipik bezlar fibroz stromaga infiltrativ o‘sib kirgan, giperxrom yadrolar va patologik mitozlar ko‘p.",
      opts: ["Adenokarsinoma (Xavfli o‘sma)", "Adenoma (Xavfsiz o‘sma)", "Fibroma", "Papilloma"],
      ans: 0,
      exp: "Infiltrativ o‘sish, hujayra atipizmi va patologik mitozlar xavfli bezli o‘sma (adenokarsinoma) belgisidir."
    }
  ];

  const DEFAULT_BLITZ_BANK = [
    { id: "bl_1", stmt: "Mukoid bo‘kish qaytmas jarayon hisoblanadi.", ans: false, exp: "Noto‘g‘ri! Mukoid bo‘kish qaytar, fibrinoid bo‘kish esa qaytmasdir." },
    { id: "bl_2", stmt: "Sarkoma asosan gematogen yo‘l bilan metastaz beradi.", ans: true, exp: "To‘g‘ri! Mezenximal xavfli o‘smalar (sarkomalar) ko‘pincha qon orqali metastazlanadi." },
    { id: "bl_3", stmt: "Apoptoz atrofida kuchli yallig‘lanish reaksiyasi kuzatiladi.", ans: false, exp: "Noto‘g‘ri! Apoptozda membrana butun qoladi va yallig‘lanish bo‘lmaydi." },
    { id: "bl_4", stmt: "Sudan III bo‘yog‘i neytral yog‘larni sariq-qizil rangga bo‘yaydi.", ans: true, exp: "To‘g‘ri! Sudan III steatozni aniqlashda ishlatiladi." },
    { id: "bl_5", stmt: "Xavfsiz o‘smalar ham ba’zan limfogen metastaz beradi.", ans: false, exp: "Noto‘g‘ri! Xavfsiz o‘smalar hech qachon metastaz bermaydi." },
    { id: "bl_6", stmt: "Rak (karsinoma) epiteliy to‘qimasidan kelib chiqadi.", ans: true, exp: "To‘g‘ri! Epiteliy xavfli o‘smasi karsinoma (rak) deyiladi." },
    { id: "bl_7", stmt: "Flegmona piogen kapsula bilan aniq chegaralangan yiringli bo‘shliqdir.", ans: false, exp: "Noto‘g‘ri! Chegaralangan bo‘shliq — Abssess; Flegmona — tarqoq va chegarasiz." },
    { id: "bl_8", stmt: "Bosh miya ishemik infarktida kollikvatsion (ho‘l) nekroz rivojlanadi.", ans: true, exp: "To‘g‘ri! Bosh miyada kulrang yumshash va kista hosil bo‘ladi." },
    { id: "bl_9", stmt: "Krupoz yallig‘lanishda fibrin pardasi chuqur birikib, ko‘chirilsa qonaydi.", ans: false, exp: "Noto‘g‘ri! Bu Difteritik yallig‘lanish belgisi; Krupoz parda oson ko‘chadi." },
    { id: "bl_10", stmt: "Kongo qizil bo‘yog‘i amiloidozni tasdiqlashda qo‘llaniladi.", ans: true, exp: "To‘g‘ri! Qutblangan nurda olma-yashil tovlanish beradi." },
    { id: "bl_11", stmt: "O‘limdan keyingi qon laxtasi tomir devoriga mustahkam yopishgan bo‘ladi.", ans: false, exp: "Noto‘g‘ri! Laxta silliq, nam va erkin yotadi; devorga yopishadigani — Tromb." },
    { id: "bl_12", stmt: "Uzun naysimon suyaklar singanda yog‘li emboliya xavfi yuqori.", ans: true, exp: "To‘g‘ri! Suyak iligi yog‘ tomchilari venalarga o‘tishi mumkin." },
    { id: "bl_13", stmt: "Arterial gipotoniya Virxov triadasining asosiy omilidir.", ans: false, exp: "Noto‘g‘ri! Virxov triadasi: endoteliy shikasti, qon oqimi sekinlashishi, giperkoagulyatsiya." },
    { id: "bl_14", stmt: "Carcinoma in situ bazal membranani yorib o‘tmagan boshlang‘ich rakdir.", ans: true, exp: "To‘g‘ri! Invaziyasiz eng erta bosqich." },
    { id: "bl_15", stmt: "Kazeoz (tvorogsimon) nekroz sil kasalligi uchun eng xos belgi.", ans: true, exp: "To‘g‘ri! Sil granulemasi markazida kazeoz nekroz bo‘ladi." },
    { id: "bl_16", stmt: "Empiyema — bu teri ostida tarqoq yiringli yallig‘lanishdir.", ans: false, exp: "Noto‘g‘ri! Empiyema tabiiy bo‘shliqlarda (plevra, o‘t pufagi) yiring to‘planishidir." },
    { id: "bl_17", stmt: "Hujayra atipizmi faqat xavfli o‘smalarga xos muhim belgidir.", ans: true, exp: "To‘g‘ri! Xavfsiz o‘smalarda faqat to‘qima atipizmi kuzatiladi." },
    { id: "bl_18", stmt: "Kariolizis nekrozda yadro o‘zgarishining eng birinchi bosqichidir.", ans: false, exp: "Noto‘g‘ri! Ketma-ketlik: Kariopiknoz → Karioreksis → Kariolizis (oxirgi)." },
    { id: "bl_19", stmt: "Paradoksal emboliyada embol yurak to‘siq nuqsoni orqali o‘pkani chetlab o‘tadi.", ans: true, exp: "To‘g‘ri! Masalan, ochiq oval darcha orqali katta qon aylanish doirasiga tushadi." },
    { id: "bl_20", stmt: "O‘tkir yiringli yallig‘lanish o‘chog‘ida asosiy hujayralar neytrofillardir.", ans: true, exp: "To‘g‘ri! Tirik va halok bo‘lgan neytrofillar yiring tanachalarini tashkil qiladi." }
  ];

  const DEFAULT_CHAIN_BANK = [
    {
      id: "ch_1",
      title: "Nekrozda hujayra yadrosi o‘zgarishlari",
      topic: "2-mavzu • Nekroz",
      steps: [
        "Paranekroz va qaytmas shikastlanish",
        "Kariopiknoz (yadroning burishib kichrayishi)",
        "Karioreksis (bo‘lakchalarga parchalanishi)",
        "Kariolizis (yadroning to‘liq erib yo‘qolishi)"
      ]
    },
    {
      id: "ch_2",
      title: "Yallig‘lanish jarayonining rivojlanish fazalari",
      topic: "3-mavzu • Yallig‘lanish",
      steps: [
        "Patogen omil ta’siri va hujayra shikasti",
        "Alteratsiya va mediatorlar (gistamin) ajralishi",
        "Ekssudatsiya (suyuqlik va leykotsitlar chiqishi)",
        "Proliferatsiya (hujayralar ko‘payib tiklanishi)"
      ]
    },
    {
      id: "ch_3",
      title: "Arteriyada tromb shakllanishi (Trombogenez)",
      topic: "4-mavzu • Tromboz",
      steps: [
        "Qon tomir endoteliysining shikastlanishi",
        "Trombotsitlar adgeziyasi va agregatsiyasi",
        "Koagulyatsiya va fibrin to‘rining hosil bo‘lishi",
        "Qon shaklli elementlari yopishib tromb o‘sishi"
      ]
    },
    {
      id: "ch_4",
      title: "O‘tkir miokard infarktining klinik-morfologik kechishi",
      topic: "2 va 4-mavzu • Infarkt",
      steps: [
        "Koronar arteriyaning aterotrombotik tiqilishi",
        "Miokardda koagulyatsion nekroz shakllanishi",
        "Neytrofil demarkatsiya va makrofag rezorbsiyasi",
        "Organizatsiya (infarktdan keyingi kardioskleroz)"
      ]
    },
    {
      id: "ch_5",
      title: "Biriktiruvchi to‘qima dezorganizatsiyasi bosqichlari",
      topic: "1-mavzu • Mezenximal distrofiya",
      steps: [
        "Mukoid bo‘kish (yuzaki, qaytar bosqich)",
        "Fibrinoid bo‘kish (chuqur, qaytmas bosqich)",
        "Fibrinoid nekroz (tolalarning to‘liq parchalanishi)",
        "Skleroz va gialinoz (chandiqlanish)"
      ]
    },
    {
      id: "ch_6",
      title: "Xavfli o‘smaning metastazlanish zanjiri",
      topic: "5-mavzu • O‘smalar",
      steps: [
        "Birlamchi o‘sma hujayralarining bazal membranani yorishi",
        "Qon yoki limfa tomiriga kirish (intravazatsiya)",
        "Qon/limfa oqimida o‘sma emboli sifatida ko‘chish",
        "Uzoq a’zoda o‘rnashib ikkilamchi o‘choq o‘sishi"
      ]
    }
  ];

  /* ==================== HOLAT (STATE) ==================== */
  let state = {
    xpDate: "",
    dailyXpEarned: 0,
    bestScores: { prep: 0, blitz: 0, chain: 0 },
    totalRounds: 0,
    customPrep: [],
    customBlitz: []
  };

  let timerId = null;
  let activeSession = null;

  /* ==================== YORDAMCHI FUNKSIYALAR ==================== */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = Object.assign(state, parsed);
        if (!state.bestScores) state.bestScores = { prep: 0, blitz: 0, chain: 0 };
        if (!Array.isArray(state.customPrep)) state.customPrep = [];
        if (!Array.isArray(state.customBlitz)) state.customBlitz = [];
      }
    } catch (e) {}
    ensureDailyReset();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (window.PM_DB && typeof window.PM_DB.saveLocal === "function") {
        window.PM_DB.saveLocal("games_state", state);
      }
    } catch (e) {}
  }

  function ensureDailyReset() {
    const today = getTodayKey();
    if (state.xpDate !== today) {
      state.xpDate = today;
      state.dailyXpEarned = 0;
      saveState();
    }
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function toast(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === "function") {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg);
    } else {
      console.log("[PM_GAMES]", msg);
    }
  }

  function isTestMode() {
    return !!(window.PM_STATE && window.PM_STATE.testMode);
  }

  function canManageGames() {
    try {
      if (window.PM_ROLES && typeof window.PM_ROLES.can === "function") {
        const role = window.PM_STATE?.user?.role || window.PM_STATE?.role || "student";
        return window.PM_ROLES.can(role, "manage_content") || window.PM_ROLES.can(role, "manage_topics");
      }
      const r = window.PM_STATE?.user?.role || window.PM_STATE?.role || "";
      return ["super_admin", "enhanced_admin", "content_admin", "supervisor_admin", "dept_head"].includes(r);
    } catch (e) {
      return false;
    }
  }

  function getUserTotalXP() {
    if (window.PM_STATE) {
      if (typeof window.PM_STATE.xp === "number") return window.PM_STATE.xp;
      if (window.PM_STATE.user && typeof window.PM_STATE.user.xp === "number") return window.PM_STATE.user.xp;
    }
    return Number(localStorage.getItem("pm_v3_user_xp") || 0);
  }

  function addUserTotalXP(amount) {
    if (amount <= 0) return;
    if (window.PM_STATE) {
      if (typeof window.PM_STATE.addXp === "function") {
        window.PM_STATE.addXp(amount, "games");
      } else if (window.PM_STATE.user && typeof window.PM_STATE.user.xp === "number") {
        window.PM_STATE.user.xp += amount;
      } else if (typeof window.PM_STATE.xp === "number") {
        window.PM_STATE.xp += amount;
      } else {
        window.PM_STATE.xp = getUserTotalXP() + amount;
      }
    }
    try {
      localStorage.setItem("pm_v3_user_xp", String(getUserTotalXP()));
    } catch (e) {}
    document.dispatchEvent(new CustomEvent("pm:xpUpdated", { detail: { added: amount, total: getUserTotalXP(), source: "games" } }));
  }

  /* ==================== HALOL XP & ANTI-FARMING ==================== */
  function awardFairXP(rawXp) {
    ensureDailyReset();
    const clean = Math.max(0, Math.round(rawXp));
    if (clean === 0) {
      return { granted: 0, capped: false, bypassed: false, remaining: Math.max(0, DAILY_XP_LIMIT - state.dailyXpEarned) };
    }

    if (isTestMode()) {
      addUserTotalXP(clean);
      state.dailyXpEarned += clean;
      saveState();
      return { granted: clean, capped: false, bypassed: true, remaining: Math.max(0, DAILY_XP_LIMIT - state.dailyXpEarned) };
    }

    const remBefore = Math.max(0, DAILY_XP_LIMIT - state.dailyXpEarned);
    const granted = Math.min(clean, remBefore);
    if (granted > 0) {
      addUserTotalXP(granted);
      state.dailyXpEarned += granted;
      saveState();
    }
    return {
      granted,
      capped: granted < clean,
      bypassed: false,
      remaining: Math.max(0, DAILY_XP_LIMIT - state.dailyXpEarned)
    };
  }

  /* ==================== STILLAR ==================== */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .pm-gm-overlay {
        position: fixed;
        inset: 0;
        z-index: 925;
        background: var(--bg, #F1F5F9);
        color: var(--text, #0F172A);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .pm-gm-overlay.open { display: flex; }
      #pm-games-play-overlay { z-index: 935; }

      .pm-gm-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
      }
      .pm-gm-head-title {
        font-size: 16px;
        font-weight: 900;
        flex: 1;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pm-gm-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px calc(30px + env(safe-area-inset-bottom, 0px));
        max-width: 680px;
        width: 100%;
        margin: 0 auto;
      }
      .pm-gm-body::-webkit-scrollbar { width: 0; }

      .pm-gm-chip {
        background: var(--card-soft, #F8FAFC);
        border: 1.5px solid var(--border, #E2E8F0);
        color: var(--text, #0F172A);
        padding: 8px 12px;
        border-radius: 13px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .pm-gm-chip:active { transform: scale(0.96); }

      .pm-gm-btn {
        width: 100%;
        padding: 13px 16px;
        border-radius: 15px;
        border: none;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 20px var(--primary-glow, rgba(37,99,235,0.25));
      }
      .pm-gm-btn:active { transform: scale(0.98); }
      .pm-gm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .pm-gm-btn-outline {
        width: 100%;
        padding: 13px 16px;
        border-radius: 15px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
      }

      /* XP Hero */
      .pm-gm-hero {
        background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 55%, #6D28D9 100%);
        color: #fff;
        border-radius: 24px;
        padding: 18px;
        margin-bottom: 16px;
        box-shadow: 0 12px 28px rgba(37, 99, 235, 0.24);
      }
      .pm-gm-hero-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pm-gm-pill {
        font-size: 11px;
        font-weight: 900;
        padding: 5px 11px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.18);
        color: #FDE68A;
      }
      .pm-gm-track {
        height: 9px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.2);
        overflow: hidden;
        margin: 8px 0 10px;
      }
      .pm-gm-fill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, #34D399, #22D3EE, #FBBF24);
        transition: width 0.35s ease;
      }
      .pm-gm-hero-sub {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 12px;
        opacity: 0.92;
      }

      /* Game Cards */
      .pm-gm-card {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 24px;
        padding: 16px;
        margin-bottom: 13px;
        box-shadow: var(--shadow, 0 12px 28px rgba(15,23,42,0.06));
        cursor: pointer;
        transition: transform 0.14s, border-color 0.2s;
      }
      .pm-gm-card:active { transform: scale(0.985); }
      .pm-gm-card-top {
        display: flex;
        gap: 13px;
        align-items: flex-start;
        margin-bottom: 12px;
      }
      .pm-gm-ico {
        width: 52px;
        height: 52px;
        border-radius: 17px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        flex-shrink: 0;
      }
      .pm-gm-card h4 { font-size: 15.5px; font-weight: 900; margin-bottom: 4px; }
      .pm-gm-card p { font-size: 12.5px; color: var(--muted, #64748B); line-height: 1.45; }
      .pm-gm-card-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding-top: 11px;
        border-top: 1px solid var(--border, #E2E8F0);
      }
      .pm-gm-tags { display: flex; flex-wrap: wrap; gap: 6px; }
      .pm-gm-tag {
        font-size: 11px;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 9px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
      }
      .pm-gm-tag.best {
        background: rgba(245, 158, 11, 0.14);
        border-color: rgba(245, 158, 11, 0.35);
        color: var(--gold, #D97706);
      }
      .pm-gm-play-mini {
        padding: 8px 15px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
      }

      /* HUD & Timer */
      .pm-gm-hud {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 20px;
        padding: 13px 15px;
        margin-bottom: 13px;
      }
      .pm-gm-hud-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 9px;
        font-size: 13px;
        font-weight: 900;
      }
      .pm-gm-combo {
        font-size: 11.5px;
        font-weight: 900;
        padding: 4px 10px;
        border-radius: 99px;
        background: rgba(245, 158, 11, 0.16);
        color: var(--gold, #D97706);
      }
      .pm-gm-combo.hot {
        background: linear-gradient(135deg, #F59E0B, #EF4444);
        color: #fff;
      }
      .pm-gm-ttrack {
        height: 8px;
        border-radius: 99px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        overflow: hidden;
      }
      .pm-gm-tfill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, var(--emerald, #10B981), var(--cyan, #06B6D4));
        transition: width 0.25s linear;
      }
      .pm-gm-tfill.warn { background: linear-gradient(90deg, #F59E0B, #EF4444); }

      /* Prep & Options */
      .pm-gm-qbox {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 18px;
        margin-bottom: 14px;
      }
      .pm-gm-qtag {
        display: inline-block;
        font-size: 11px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 99px;
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
        margin-bottom: 9px;
      }
      .pm-gm-qtxt { font-size: 15.5px; font-weight: 800; line-height: 1.48; }
      .pm-gm-opt {
        width: 100%;
        text-align: left;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 13px 14px;
        margin-bottom: 9px;
        color: var(--text, #0F172A);
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .pm-gm-opt .let {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        flex-shrink: 0;
      }
      .pm-gm-opt.ok { border-color: var(--emerald, #10B981); background: rgba(16,185,129,0.12); }
      .pm-gm-opt.ok .let { background: var(--emerald, #10B981); color: #fff; border-color: transparent; }
      .pm-gm-opt.bad { border-color: var(--danger, #EF4444); background: rgba(239,68,68,0.12); }
      .pm-gm-opt.bad .let { background: var(--danger, #EF4444); color: #fff; border-color: transparent; }

      .pm-gm-exp {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--primary, #2563EB);
        border-radius: 14px;
        padding: 12px 13px;
        font-size: 12.5px;
        line-height: 1.48;
        margin: 10px 0 14px;
      }

      /* Blitz */
      .pm-gm-blitz-card {
        background: var(--card, #FFFFFF);
        border: 2px solid var(--border, #E2E8F0);
        border-radius: 26px;
        padding: 26px 20px;
        min-height: 185px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        margin-bottom: 14px;
        transition: border-color 0.2s, background 0.2s;
      }
      .pm-gm-blitz-card.flash-ok { border-color: var(--emerald, #10B981); background: rgba(16,185,129,0.12); }
      .pm-gm-blitz-card.flash-no { border-color: var(--danger, #EF4444); background: rgba(239,68,68,0.12); }
      .pm-gm-tf-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 12px;
      }
      .pm-gm-tf-btn {
        padding: 20px 12px;
        border-radius: 20px;
        border: 2px solid transparent;
        font-size: 15.5px;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .pm-gm-tf-btn:active { transform: scale(0.96); }
      .pm-gm-tf-btn.t { background: rgba(16,185,129,0.14); border-color: rgba(16,185,129,0.45); color: var(--emerald, #10B981); }
      .pm-gm-tf-btn.f { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.45); color: var(--danger, #EF4444); }

      /* Clinical Chain */
      .pm-gm-slot {
        background: var(--card-soft, #F8FAFC);
        border: 1.5px dashed var(--border, #E2E8F0);
        border-radius: 15px;
        padding: 12px 13px;
        min-height: 50px;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .pm-gm-slot.filled { background: var(--card, #FFFFFF); border-style: solid; border-color: var(--primary, #2563EB); }
      .pm-gm-slot.ok { border-color: var(--emerald, #10B981); background: rgba(16,185,129,0.12); color: var(--emerald, #10B981); }
      .pm-gm-slot.bad { border-color: var(--danger, #EF4444); background: rgba(239,68,68,0.12); color: var(--danger, #EF4444); }
      .pm-gm-snum {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: rgba(37, 99, 235, 0.14);
        color: var(--primary, #2563EB);
        font-size: 12px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .pm-gm-arrow { text-align: center; font-size: 12px; color: var(--muted, #64748B); margin: 2px 0; }
      .pm-gm-pchip {
        width: 100%;
        text-align: left;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 14px;
        padding: 12px 14px;
        margin-bottom: 8px;
        font-size: 13px;
        font-weight: 700;
        color: var(--text, #0F172A);
        cursor: pointer;
      }
      .pm-gm-pchip.used { opacity: 0.32; pointer-events: none; }

      /* Result */
      .pm-gm-res {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 26px;
        padding: 22px 16px;
        text-align: center;
        margin-bottom: 14px;
      }
      .pm-gm-ring {
        width: 106px;
        height: 106px;
        border-radius: 50%;
        margin: 0 auto 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        font-weight: 900;
        border: 6px solid var(--emerald, #10B981);
        color: var(--emerald, #10B981);
      }
      .pm-gm-ring.zero { border-color: var(--danger, #EF4444); color: var(--danger, #EF4444); }
      .pm-gm-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-top: 14px;
      }
      .pm-gm-mbox {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 14px;
        padding: 10px 6px;
      }
      .pm-gm-mbox span { display: block; font-size: 11px; color: var(--muted, #64748B); font-weight: 700; }
      .pm-gm-mbox b { font-size: 14px; font-weight: 900; }
      .pm-gm-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    `;
    document.head.appendChild(style);
  }

  /* ==================== DOM OVERLAYLAR ==================== */
  function ensureDOM() {
    const root = document.getElementById("pm-overlays-root") || document.body;

    if (!document.getElementById(HUB_OVERLAY_ID)) {
      const hub = document.createElement("div");
      hub.id = HUB_OVERLAY_ID;
      hub.className = "pm-gm-overlay";
      hub.innerHTML = `
        <div class="pm-gm-head">
          <button class="pm-gm-chip" id="pm-gm-hub-back">← Orqaga</button>
          <div class="pm-gm-head-title">🎮 Tibbiy O‘yinlar</div>
          <button class="pm-gm-chip" id="pm-gm-admin-add" style="display:none;">➕ Savol</button>
        </div>
        <div class="pm-gm-body" id="pm-gm-hub-body"></div>
      `;
      root.appendChild(hub);
      hub.querySelector("#pm-gm-hub-back").addEventListener("click", closeGames);
      hub.querySelector("#pm-gm-admin-add").addEventListener("click", openGameAdminModal);
    }

    if (!document.getElementById(PLAY_OVERLAY_ID)) {
      const play = document.createElement("div");
      play.id = PLAY_OVERLAY_ID;
      play.className = "pm-gm-overlay";
      play.innerHTML = `
        <div class="pm-gm-head">
          <button class="pm-gm-chip" id="pm-gm-play-back">← Chiqish</button>
          <div class="pm-gm-head-title" id="pm-gm-play-title">Tibbiy o‘yin</div>
          <span id="pm-gm-play-score" style="font-size:13px; font-weight:900; color:var(--primary);">0 ball</span>
        </div>
        <div class="pm-gm-body" id="pm-gm-play-body"></div>
      `;
      root.appendChild(play);
      play.querySelector("#pm-gm-play-back").addEventListener("click", closeGamePlay);
    }

    // Admin Add Question Modal
    const modalRoot = document.getElementById("pm-modals-root") || document.body;
    if (!document.getElementById("pm-gm-admin-modal")) {
      const m = document.createElement("div");
      m.id = "pm-gm-admin-modal";
      m.className = "pm-tm-modal";
      m.style.cssText = "position:fixed;inset:0;z-index:965;background:rgba(0,0,0,0.56);backdrop-filter:blur(4px);display:none;align-items:flex-end;justify-content:center;";
      m.innerHTML = `
        <div style="width:100%;max-width:540px;background:var(--card,#fff);color:var(--text,#0F172A);border-radius:26px 26px 0 0;padding:20px;max-height:88vh;overflow-y:auto;" onclick="event.stopPropagation()">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <b style="font-size:16px;">➕ O‘yinga yangi savol qo‘shish</b>
            <button class="pm-gm-chip" onclick="window.PM_TERMS_GAMES.closeGameAdminModal()">✕</button>
          </div>
          <div style="margin-bottom:10px;">
            <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:5px;">O‘yin turi</label>
            <select id="pm-gma-type" style="width:100%;padding:10px 12px;border-radius:13px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);font-weight:700;" onchange="window.PM_TERMS_GAMES.toggleAdminGameFields()">
              <option value="blitz">⚡ Tezkor Blitz (To‘g‘ri / Noto‘g‘ri)</option>
              <option value="prep">🔬 Preparatni top (4 variantli)</option>
            </select>
          </div>
          <div id="pm-gma-blitz-fields">
            <div style="margin-bottom:10px;">
              <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:5px;">Bayonot matni *</label>
              <textarea id="pm-gma-stmt" rows="2" style="width:100%;padding:10px;border-radius:13px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="Masalan: Sudan III neytral yog‘larni sariq-qizilga bo‘yaydi."></textarea>
            </div>
            <div style="margin-bottom:10px;">
              <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:5px;">To‘g‘ri javob</label>
              <select id="pm-gma-ans" style="width:100%;padding:10px;border-radius:13px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);font-weight:700;">
                <option value="true">✅ To‘g‘ri</option>
                <option value="false">❌ Noto‘g‘ri</option>
              </select>
            </div>
          </div>
          <div id="pm-gma-prep-fields" style="display:none;">
            <div style="margin-bottom:8px;">
              <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:4px;">Preparat / Bo‘yoq tavsifi *</label>
              <textarea id="pm-gma-clue" rows="2" style="width:100%;padding:10px;border-radius:13px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="Makro/mikro belgi..."></textarea>
            </div>
            <div style="margin-bottom:8px;">
              <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:4px;">To‘g‘ri javob *</label>
              <input id="pm-gma-o0" style="width:100%;padding:10px;border-radius:12px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="To‘g‘ri tashxis / jarayon">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
              <input id="pm-gma-o1" style="padding:9px;border-radius:12px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="Chalg‘ituvchi 1 *">
              <input id="pm-gma-o2" style="padding:9px;border-radius:12px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="Chalg‘ituvchi 2 *">
            </div>
            <input id="pm-gma-o3" style="width:100%;padding:9px;border-radius:12px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);margin-bottom:8px;" placeholder="Chalg‘ituvchi 3 *">
          </div>
          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:800;color:var(--muted);margin-bottom:4px;">Qisqa izoh</label>
            <input id="pm-gma-exp" style="width:100%;padding:10px;border-radius:12px;border:1.5px solid var(--border);background:var(--card-soft);color:var(--text);" placeholder="Nima uchun bu javob to‘g‘ri?">
          </div>
          <button class="pm-gm-btn" onclick="window.PM_TERMS_GAMES.saveGameAdminQuestion()">💾 Bazaga qo‘shish</button>
        </div>
      `;
      m.addEventListener("click", closeGameAdminModal);
      modalRoot.appendChild(m);
    }
  }

  /* ==================== O'YINLAR MARKAZI (HUB) ==================== */
  function renderHub() {
    ensureDailyReset();
    ensureDOM();
    const addBtn = document.getElementById("pm-gm-admin-add");
    if (addBtn) addBtn.style.display = canManageGames() ? "inline-flex" : "none";

    const used = state.dailyXpEarned;
    const rem = Math.max(0, DAILY_XP_LIMIT - used);
    const pct = Math.min(100, Math.round((used / DAILY_XP_LIMIT) * 100));
    const totalXp = getUserTotalXP();

    const prepTotal = DEFAULT_PREP_BANK.length + state.customPrep.length;
    const blitzTotal = DEFAULT_BLITZ_BANK.length + state.customBlitz.length;

    const games = [
      {
        id: "prep",
        ico: "🔬",
        bg: "rgba(37,99,235,0.14)",
        title: "Preparatni top",
        desc: `Sudan III, Kongo qizil, Van-Gizon, Perls, ShIK bo‘yoqlari va makro/mikropreparat tavsiflari bo‘yicha tezkor diagnostika (${prepTotal} ta savol).`,
        tags: ["⏱️ 45 soniya", "6 savol", "🔥 Combo ×2/×3"],
        best: state.bestScores.prep || 0
      },
      {
        id: "blitz",
        ico: "⚡",
        bg: "rgba(245,158,11,0.16)",
        title: "Tezkor Blitz: Patologiya Dueti",
        desc: `30 soniya ichida tibbiy bayonotlarni «To‘g‘ri» yoki «Noto‘g‘ri» deb tezkor ajrating va seriya to‘plang (${blitzTotal} ta bayonot).`,
        tags: ["⏱️ 30 soniya", "✅ / ❌ Duet", "⚡ Seriya ×3"],
        best: state.bestScores.blitz || 0
      },
      {
        id: "chain",
        ico: "🧩",
        bg: "rgba(16,185,129,0.14)",
        title: "Klinik Zanjir",
        desc: "Nekroz yadro bosqichlari, yallig‘lanish fazalari, trombogenez va metastazlanish kabi 4 qadamli patogenezni to‘g‘ri tartiblang.",
        tags: ["4 qadamli zanjir", "3 ta raund", "🧠 Patogenez"],
        best: state.bestScores.chain || 0
      }
    ];

    const body = document.getElementById("pm-gm-hub-body");
    body.innerHTML = `
      <div class="pm-gm-hero">
        <div class="pm-gm-hero-top">
          <div>
            <div style="font-size:11px; opacity:0.82; font-weight:700;">🛡️ HALOL XP & ANTI-FARMING</div>
            <b style="font-size:17px;">Kunlik o‘yin XP: ${used} / ${DAILY_XP_LIMIT} XP</b>
          </div>
          <span class="pm-gm-pill">${isTestMode() ? "🧪 Cheklovsiz" : (rem > 0 ? "+" + rem + " XP qoldi" : "Limit to‘ldi")}</span>
        </div>
        <div class="pm-gm-track"><div class="pm-gm-fill" style="width:${pct}%;"></div></div>
        <div class="pm-gm-hero-sub">
          <span>Jami XP: <b>💎 ${totalXp} XP</b></span>
          <span>O‘ynalgan raundlar: <b>${state.totalRounds}</b></span>
        </div>
      </div>

      ${games.map(g => `
        <div class="pm-gm-card" onclick="window.PM_TERMS_GAMES.launchGame('${g.id}')">
          <div class="pm-gm-card-top">
            <div class="pm-gm-ico" style="background:${g.bg};">${g.ico}</div>
            <div>
              <h4>${g.title}</h4>
              <p>${g.desc}</p>
            </div>
          </div>
          <div class="pm-gm-card-foot">
            <div class="pm-gm-tags">
              ${g.tags.map(t => `<span class="pm-gm-tag">${t}</span>`).join("")}
              <span class="pm-gm-tag best">🏆 Rekord: ${g.best}</span>
            </div>
            <button class="pm-gm-play-mini" onclick="event.stopPropagation(); window.PM_TERMS_GAMES.launchGame('${g.id}')">O‘ynash ›</button>
          </div>
        </div>
      `).join("")}
    `;
  }

  /* ==================== TAYMER VA BOSHQARUV ==================== */
  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerBar() {
    if (!activeSession) return;
    const val = document.getElementById("pm-gm-tval");
    const fill = document.getElementById("pm-gm-tfill");
    if (val) val.textContent = `${Math.max(0, activeSession.timeLeft)}s`;
    if (fill) {
      const pct = Math.max(0, Math.round((activeSession.timeLeft / activeSession.maxTime) * 100));
      fill.style.width = pct + "%";
      fill.classList.toggle("warn", activeSession.timeLeft <= 10);
    }
  }

  function launchGame(gameId) {
    injectStyles();
    ensureDOM();
    clearTimer();
    document.getElementById(PLAY_OVERLAY_ID).classList.add("open");
    if (gameId === "prep") startPrepGame();
    else if (gameId === "blitz") startBlitzGame();
    else if (gameId === "chain") startChainGame();
  }

  /* ==================== 1-O'YIN: PREPARATNI TOP (45s, COMBO x2/x3) ==================== */
  function startPrepGame() {
    const pool = [...DEFAULT_PREP_BANK, ...state.customPrep];
    const picked = shuffle(pool).slice(0, 6).map(item => ({
      tag: item.tag || "Patologik anatomiya",
      clue: item.clue,
      exp: item.exp || "",
      opts: shuffle(item.opts.map((t, i) => ({ text: t, ok: i === item.ans })))
    }));

    activeSession = {
      id: "prep",
      title: "🔬 Preparatni top",
      questions: picked,
      idx: 0,
      score: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0,
      timeLeft: 45,
      maxTime: 45,
      answered: false,
      qStart: Date.now()
    };

    document.getElementById("pm-gm-play-title").textContent = activeSession.title;
    renderPrepStep();

    timerId = setInterval(() => {
      if (!activeSession || activeSession.id !== "prep") return clearTimer();
      activeSession.timeLeft--;
      updateTimerBar();
      if (activeSession.timeLeft <= 0) {
        clearTimer();
        finishGame("⏱️ Vaqt tugadi!");
      }
    }, 1000);
  }

  function renderPrepStep() {
    const g = activeSession;
    if (!g) return;
    if (g.idx >= g.questions.length) {
      clearTimer();
      return finishGame("🎉 Raund yakunlandi!");
    }

    document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
    const cur = g.questions[g.idx];
    const mult = g.combo >= 4 ? 3 : (g.combo >= 2 ? 2 : 1);
    const pct = Math.round((g.timeLeft / g.maxTime) * 100);
    const letters = ["A", "B", "C", "D"];

    document.getElementById("pm-gm-play-body").innerHTML = `
      <div class="pm-gm-hud">
        <div class="pm-gm-hud-row">
          <span>⏱️ <b id="pm-gm-tval">${g.timeLeft}s</b></span>
          <span>Savol ${g.idx + 1} / ${g.questions.length}</span>
          <span class="pm-gm-combo ${mult > 1 ? "hot" : ""}">🔥 Combo ×${mult}</span>
        </div>
        <div class="pm-gm-ttrack"><div class="pm-gm-tfill ${g.timeLeft <= 10 ? "warn" : ""}" id="pm-gm-tfill" style="width:${pct}%;"></div></div>
      </div>

      <div class="pm-gm-qbox">
        <span class="pm-gm-qtag">${esc(cur.tag)}</span>
        <div class="pm-gm-qtxt">${esc(cur.clue)}</div>
      </div>

      <div>
        ${cur.opts.map((o, i) => `
          <button class="pm-gm-opt" id="pm-gp-opt-${i}" onclick="window.PM_TERMS_GAMES.answerPrep(${i})">
            <span class="let">${letters[i]}</span>
            <span>${esc(o.text)}</span>
          </button>
        `).join("")}
      </div>

      <div class="pm-gm-exp" id="pm-gp-exp" style="display:none;"></div>
      <button class="pm-gm-btn" id="pm-gp-next" style="display:none;" onclick="window.PM_TERMS_GAMES.nextPrep()">
        ${g.idx + 1 === g.questions.length ? "Natijani ko‘rish →" : "Keyingi preparat →"}
      </button>
    `;
    g.answered = false;
    g.qStart = Date.now();
  }

  function answerPrep(optIdx) {
    const g = activeSession;
    if (!g || g.id !== "prep" || g.answered) return;
    g.answered = true;
    const cur = g.questions[g.idx];
    const elapsed = Math.max(0.5, (Date.now() - g.qStart) / 1000);

    cur.opts.forEach((o, i) => {
      const btn = document.getElementById(`pm-gp-opt-${i}`);
      if (!btn) return;
      btn.disabled = true;
      if (o.ok) btn.classList.add("ok");
      else if (i === optIdx) btn.classList.add("bad");
    });

    const expEl = document.getElementById("pm-gp-exp");
    if (cur.opts[optIdx].ok) {
      g.correct++;
      g.combo++;
      if (g.combo > g.maxCombo) g.maxCombo = g.combo;
      const mult = g.combo >= 4 ? 3 : (g.combo >= 2 ? 2 : 1);
      const timeBonus = Math.max(2, Math.round(12 - elapsed));
      const pts = (20 + timeBonus) * mult;
      g.score += pts;
      document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
      expEl.innerHTML = `<b style="color:var(--emerald);">✅ To‘g‘ri! +${pts} ball</b> (Vaqt bonusi +${timeBonus} • Combo ×${mult})<br>${esc(cur.exp)}`;
    } else {
      g.combo = 0;
      expEl.innerHTML = `<b style="color:var(--danger);">❌ Noto‘g‘ri</b> (Combo uzildi)<br>${esc(cur.exp)}`;
    }
    expEl.style.display = "block";
    document.getElementById("pm-gp-next").style.display = "block";
  }

  /* ==================== 2-O'YIN: TEZKOR BLITZ (30s, TO'G'RI / NOTO'G'RI) ==================== */
  function startBlitzGame() {
    const deck = shuffle([...DEFAULT_BLITZ_BANK, ...state.customBlitz]);
    activeSession = {
      id: "blitz",
      title: "⚡ Tezkor Blitz",
      deck,
      idx: 0,
      score: 0,
      correct: 0,
      answeredCount: 0,
      combo: 0,
      maxCombo: 0,
      timeLeft: 30,
      maxTime: 30,
      locked: false,
      feedback: ""
    };

    document.getElementById("pm-gm-play-title").textContent = activeSession.title;
    renderBlitzStep();

    timerId = setInterval(() => {
      if (!activeSession || activeSession.id !== "blitz") return clearTimer();
      activeSession.timeLeft--;
      updateTimerBar();
      if (activeSession.timeLeft <= 0) {
        clearTimer();
        finishGame("⏱️ 30 soniya tugadi!");
      }
    }, 1000);
  }

  function renderBlitzStep() {
    const g = activeSession;
    if (!g) return;
    if (g.idx >= g.deck.length) {
      clearTimer();
      return finishGame("⚡ Barcha bayonotlar yechildi!");
    }

    document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
    const cur = g.deck[g.idx];
    const mult = g.combo >= 5 ? 3 : (g.combo >= 3 ? 2 : 1);
    const pct = Math.round((g.timeLeft / g.maxTime) * 100);

    document.getElementById("pm-gm-play-body").innerHTML = `
      <div class="pm-gm-hud">
        <div class="pm-gm-hud-row">
          <span>⏱️ <b id="pm-gm-tval">${g.timeLeft}s</b></span>
          <span>✅ ${g.correct} / ${g.answeredCount}</span>
          <span class="pm-gm-combo ${mult > 1 ? "hot" : ""}">🔥 Seriya: ${g.combo} (×${mult})</span>
        </div>
        <div class="pm-gm-ttrack"><div class="pm-gm-tfill ${g.timeLeft <= 8 ? "warn" : ""}" id="pm-gm-tfill" style="width:${pct}%;"></div></div>
      </div>

      <div class="pm-gm-blitz-card" id="pm-gb-card">
        <span class="pm-gm-qtag">Bayonot #${g.idx + 1}</span>
        <div style="font-size:17.5px; font-weight:800; line-height:1.45;">${esc(cur.stmt)}</div>
      </div>

      <div class="pm-gm-tf-grid">
        <button class="pm-gm-tf-btn t" onclick="window.PM_TERMS_GAMES.answerBlitz(true)">
          <span style="font-size:28px;">✅</span><span>To‘g‘ri</span>
        </button>
        <button class="pm-gm-tf-btn f" onclick="window.PM_TERMS_GAMES.answerBlitz(false)">
          <span style="font-size:28px;">❌</span><span>Noto‘g‘ri</span>
        </button>
      </div>

      <div class="pm-gm-exp" id="pm-gb-fb" style="margin-top:0;">
        ${g.feedback || "⚡ 30 soniya ichida imkon qadar ko‘p bayonotni to‘g‘ri ajrating!"}
      </div>
    `;
  }

  function answerBlitz(val) {
    const g = activeSession;
    if (!g || g.id !== "blitz" || g.locked) return;
    g.locked = true;
    const cur = g.deck[g.idx];
    g.answeredCount++;

    const card = document.getElementById("pm-gb-card");
    if (val === cur.ans) {
      g.correct++;
      g.combo++;
      if (g.combo > g.maxCombo) g.maxCombo = g.combo;
      const mult = g.combo >= 5 ? 3 : (g.combo >= 3 ? 2 : 1);
      const pts = 15 * mult;
      g.score += pts;
      g.feedback = `<b style="color:var(--emerald);">+${pts} ball!</b> ${esc(cur.exp)}`;
      if (card) card.classList.add("flash-ok");
    } else {
      g.combo = 0;
      g.feedback = `<b style="color:var(--danger);">Xato!</b> ${esc(cur.exp)}`;
      if (card) card.classList.add("flash-no");
    }

    document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
    const fb = document.getElementById("pm-gb-fb");
    if (fb) fb.innerHTML = g.feedback;

    setTimeout(() => {
      if (!activeSession || activeSession.id !== "blitz") return;
      g.idx++;
      g.locked = false;
      renderBlitzStep();
    }, 330);
  }

  /* ==================== 3-O'YIN: KLINIK ZANJIR (4 QADAMLI PATOGENEZ) ==================== */
  function startChainGame() {
    const picked = shuffle(DEFAULT_CHAIN_BANK).slice(0, 3).map(ch => ({
      title: ch.title,
      topic: ch.topic,
      correctOrder: ch.steps,
      pool: shuffle(ch.steps.map((text, idx) => ({ idx, text })))
    }));

    activeSession = {
      id: "chain",
      title: "🧩 Klinik Zanjir",
      chains: picked,
      idx: 0,
      placed: [],
      checked: false,
      score: 0,
      correct: 0,
      combo: 0,
      maxCombo: 0
    };

    document.getElementById("pm-gm-play-title").textContent = activeSession.title;
    renderChainStep();
  }

  function renderChainStep() {
    const g = activeSession;
    if (!g) return;
    if (g.idx >= g.chains.length) {
      return finishGame("🧩 Barcha klinik zanjirlar yakunlandi!");
    }

    document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
    const cur = g.chains[g.idx];

    let slotsHtml = "";
    for (let i = 0; i < 4; i++) {
      const pIdx = g.placed[i];
      const hasVal = pIdx !== undefined;
      const item = hasVal ? cur.pool[pIdx] : null;
      let cls = "pm-gm-slot" + (hasVal ? " filled" : "");
      if (g.checked && item) cls += item.idx === i ? " ok" : " bad";

      slotsHtml += `
        <div class="${cls}" onclick="window.PM_TERMS_GAMES.removeChainSlot(${i})">
          <span class="pm-gm-snum">${i + 1}</span>
          <span style="flex:1; color:${hasVal ? "inherit" : "var(--muted)"};">${hasVal ? esc(item.text) : (i + 1) + "-bosqichni pastdan tanlang..."}</span>
          ${hasVal && !g.checked ? '<span style="font-size:11px; opacity:0.65;">✕</span>' : ""}
        </div>
        ${i < 3 ? '<div class="pm-gm-arrow">↓</div>' : ""}
      `;
    }

    const poolHtml = cur.pool.map((item, pIdx) => `
      <button class="pm-gm-pchip ${g.placed.includes(pIdx) ? "used" : ""}" onclick="window.PM_TERMS_GAMES.pickChain(${pIdx})">${esc(item.text)}</button>
    `).join("");

    const footerHtml = !g.checked
      ? `
        <div class="pm-gm-grid2" style="margin-top:12px;">
          <button class="pm-gm-btn-outline" onclick="window.PM_TERMS_GAMES.clearChain()">↺ Tozalash</button>
          <button class="pm-gm-btn" ${g.placed.length < 4 ? "disabled" : ""} onclick="window.PM_TERMS_GAMES.checkChain()">✓ Tekshirish</button>
        </div>
      `
      : `
        <div class="pm-gm-exp" style="margin-top:12px;">
          <b>✅ To‘g‘ri patogenez ketma-ketligi:</b><br>
          ${cur.correctOrder.map((s, i) => `${i + 1}) ${esc(s)}`).join("<br>")}
        </div>
        <button class="pm-gm-btn" onclick="window.PM_TERMS_GAMES.nextChain()">
          ${g.idx + 1 === g.chains.length ? "Natijani ko‘rish →" : "Keyingi zanjir →"}
        </button>
      `;

    document.getElementById("pm-gm-play-body").innerHTML = `
      <div class="pm-gm-hud">
        <div class="pm-gm-hud-row" style="margin-bottom:0;">
          <span>🧩 Zanjir ${g.idx + 1} / ${g.chains.length}</span>
          <span class="pm-gm-qtag" style="margin:0;">${esc(cur.topic)}</span>
        </div>
      </div>

      <div class="pm-gm-qbox" style="padding:14px 16px;">
        <div style="font-size:15px; font-weight:900;">${esc(cur.title)}</div>
      </div>

      <div style="margin-bottom:14px;">${slotsHtml}</div>
      ${!g.checked ? `<div>${poolHtml}</div>` : ""}
      ${footerHtml}
    `;
  }

  function checkChain() {
    const g = activeSession;
    if (!g || g.id !== "chain" || g.checked || g.placed.length < 4) return;
    g.checked = true;
    const cur = g.chains[g.idx];
    let right = 0;
    g.placed.forEach((pIdx, slotIdx) => {
      if (cur.pool[pIdx].idx === slotIdx) right++;
    });

    if (right === 4) {
      g.correct++;
      g.combo++;
      if (g.combo > g.maxCombo) g.maxCombo = g.combo;
      g.score += 60;
      toast("✅ Mukammal! Barcha 4 bosqich to‘g‘ri tartiblandi (+60 ball)");
    } else {
      g.combo = 0;
      const pts = right * 10;
      g.score += pts;
      toast(`ℹ️ ${right}/4 bosqich to‘g‘ri joyda (+${pts} ball)`);
    }
    renderChainStep();
  }

  /* ==================== YAKUNIY NATIJA VA HALOL XP ==================== */
  function finishGame(headline) {
    const g = activeSession;
    if (!g) return;
    clearTimer();

    const prevBest = state.bestScores[g.id] || 0;
    const isRecord = g.score > prevBest && g.score > 0;
    if (isRecord) state.bestScores[g.id] = g.score;
    state.totalRounds++;
    saveState();

    let rawXp = 0;
    if (g.id === "prep") rawXp = Math.min(25, Math.round(g.correct * 4 + (g.maxCombo >= 3 ? 3 : 0)));
    else if (g.id === "blitz") rawXp = Math.min(25, Math.round(g.correct * 2));
    else if (g.id === "chain") rawXp = Math.min(25, Math.round(g.score / 8));

    const xpRes = awardFairXP(rawXp);

    let xpHtml = "";
    if (xpRes.granted > 0) {
      xpHtml = `
        <div class="pm-gm-exp" style="border-left-color:var(--emerald); background:rgba(16,185,129,0.1);">
          <b style="color:var(--emerald);">💎 +${xpRes.granted} XP balingizga qo‘shildi!</b> (Jami: ${getUserTotalXP()} XP)<br>
          ${xpRes.bypassed
            ? "🧪 Tekshiruv rejimi: kunlik 60 XP limiti chetlab o‘tildi."
            : `🛡️ Bugun o‘yinlardan qolgan halol limit: <b>${xpRes.remaining} XP</b>`}
        </div>
      `;
    } else if (xpRes.capped) {
      xpHtml = `
        <div class="pm-gm-exp" style="border-left-color:var(--gold); background:rgba(245,158,11,0.1);">
          <b>🛡️ Kunlik halol XP limiti (${DAILY_XP_LIMIT} XP) to‘ldi!</b><br>
          Rekord yangilash va mashq qilish uchun cheksiz davom ettirishingiz mumkin.
        </div>
      `;
    } else {
      xpHtml = `<div class="pm-gm-exp">ℹ️ XP olish uchun kamida bitta to‘g‘ri javob toping va yana urinib ko‘ring!</div>`;
    }

    const totalLabel = g.id === "prep"
      ? `${g.correct} / ${g.questions.length}`
      : (g.id === "blitz" ? `${g.correct} / ${g.answeredCount}` : `${g.correct} / ${g.chains.length}`);

    document.getElementById("pm-gm-play-score").textContent = `${g.score} ball`;
    document.getElementById("pm-gm-play-body").innerHTML = `
      <div class="pm-gm-res">
        <div class="pm-gm-ring ${g.score > 0 ? "" : "zero"}">${g.score}</div>
        <h3 style="font-size:19px; font-weight:900; margin-bottom:4px;">${esc(headline)}</h3>
        <p style="font-size:13px; color:var(--muted);">${esc(g.title)}</p>
        ${isRecord ? '<div style="display:inline-block;margin-top:8px;padding:4px 12px;border-radius:99px;background:linear-gradient(135deg,#F59E0B,#D97706);color:#fff;font-size:12px;font-weight:900;">🏆 Yangi shaxsiy rekord!</div>' : ""}
        <div class="pm-gm-metrics">
          <div class="pm-gm-mbox"><span>To‘g‘ri</span><b>${totalLabel}</b></div>
          <div class="pm-gm-mbox"><span>Maks Combo</span><b>×${Math.max(1, g.maxCombo)}</b></div>
          <div class="pm-gm-mbox"><span>Rekord</span><b>${state.bestScores[g.id]}</b></div>
        </div>
      </div>

      ${xpHtml}

      <div class="pm-gm-grid2">
        <button class="pm-gm-btn-outline" onclick="window.PM_TERMS_GAMES.launchGame('${g.id}')">🔄 Qayta o‘ynash</button>
        <button class="pm-gm-btn" onclick="window.PM_TERMS_GAMES.closeGamePlay()">🎮 O‘yinlar markazi</button>
      </div>
    `;
  }

  /* ==================== ADMIN SAVOL QO'SHISH ==================== */
  function openGameAdminModal() {
    if (!canManageGames()) return toast("🔒 Faqat ruxsatli adminlar savol qo‘sha oladi!");
    const m = document.getElementById("pm-gm-admin-modal");
    if (m) m.style.display = "flex";
  }

  function closeGameAdminModal() {
    const m = document.getElementById("pm-gm-admin-modal");
    if (m) m.style.display = "none";
  }

  function toggleAdminGameFields() {
    const type = document.getElementById("pm-gma-type")?.value;
    const b = document.getElementById("pm-gma-blitz-fields");
    const p = document.getElementById("pm-gma-prep-fields");
    if (b) b.style.display = type === "blitz" ? "block" : "none";
    if (p) p.style.display = type === "prep" ? "block" : "none";
  }

  function saveGameAdminQuestion() {
    const type = document.getElementById("pm-gma-type")?.value;
    const exp = (document.getElementById("pm-gma-exp")?.value || "").trim();

    if (type === "blitz") {
      const stmt = (document.getElementById("pm-gma-stmt")?.value || "").trim();
      const ans = document.getElementById("pm-gma-ans")?.value === "true";
      if (!stmt) return toast("⚠️ Bayonot matnini kiriting!");
      state.customBlitz.unshift({ id: "cbl_" + Date.now(), stmt, ans, exp: exp || (ans ? "To‘g‘ri bayonot." : "Noto‘g‘ri bayonot.") });
      document.getElementById("pm-gma-stmt").value = "";
    } else {
      const clue = (document.getElementById("pm-gma-clue")?.value || "").trim();
      const o0 = (document.getElementById("pm-gma-o0")?.value || "").trim();
      const o1 = (document.getElementById("pm-gma-o1")?.value || "").trim();
      const o2 = (document.getElementById("pm-gma-o2")?.value || "").trim();
      const o3 = (document.getElementById("pm-gma-o3")?.value || "").trim();
      if (!clue || !o0 || !o1 || !o2 || !o3) return toast("⚠️ Tavsif va barcha 4 ta variantni to‘ldiring!");
      state.customPrep.unshift({ id: "cpr_" + Date.now(), tag: "Kafedra savoli", clue, opts: [o0, o1, o2, o3], ans: 0, exp: exp || "Kafedra bazasidan qo‘shildi." });
      ["pm-gma-clue", "pm-gma-o0", "pm-gma-o1", "pm-gma-o2", "pm-gma-o3"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
    }
    document.getElementById("pm-gma-exp").value = "";
    saveState();
    closeGameAdminModal();
    renderHub();
    toast("✅ Yangi o‘yin savoli bazaga qo‘shildi!");
  }

  /* ==================== OCHISH / YOPISH ==================== */
  function openGames(directGameId) {
    injectStyles();
    ensureDOM();
    renderHub();
    document.getElementById(HUB_OVERLAY_ID).classList.add("open");
    if (directGameId && ["prep", "blitz", "chain"].includes(directGameId)) {
      launchGame(directGameId);
    }
  }

  function closeGames() {
    clearTimer();
    activeSession = null;
    const hub = document.getElementById(HUB_OVERLAY_ID);
    const play = document.getElementById(PLAY_OVERLAY_ID);
    if (play) play.classList.remove("open");
    if (hub) hub.classList.remove("open");
  }

  function closeGamePlay() {
    clearTimer();
    activeSession = null;
    const play = document.getElementById(PLAY_OVERLAY_ID);
    if (play) play.classList.remove("open");
    renderHub();
  }

  function init() {
    loadState();
    injectStyles();
    document.addEventListener("pm:openModule", (e) => {
      const d = e.detail || {};
      if (d.module === "games") {
        openGames(d.gameId || null);
      }
    });
  }

  /* ==================== PUBLIC API (PM_TERMS_GAMES ga biriktirish) ==================== */
  window.PM_TERMS_GAMES = Object.assign(window.PM_TERMS_GAMES || {}, {
    openGames,
    closeGames,
    launchGame,
    closeGamePlay,
    getGamesStats() {
      ensureDailyReset();
      return {
        dailyXpEarned: state.dailyXpEarned,
        dailyXpLimit: DAILY_XP_LIMIT,
        bestScores: Object.assign({}, state.bestScores),
        totalRounds: state.totalRounds
      };
    },
    answerPrep,
    nextPrep() {
      if (!activeSession || activeSession.id !== "prep") return;
      activeSession.idx++;
      renderPrepStep();
    },
    answerBlitz,
    pickChain(pIdx) {
      const g = activeSession;
      if (!g || g.id !== "chain" || g.checked || g.placed.length >= 4 || g.placed.includes(pIdx)) return;
      g.placed.push(pIdx);
      renderChainStep();
    },
    removeChainSlot(slotIdx) {
      const g = activeSession;
      if (!g || g.id !== "chain" || g.checked || g.placed[slotIdx] === undefined) return;
      g.placed.splice(slotIdx, 1);
      renderChainStep();
    },
    clearChain() {
      const g = activeSession;
      if (!g || g.id !== "chain" || g.checked) return;
      g.placed = [];
      renderChainStep();
    },
    checkChain,
    nextChain() {
      const g = activeSession;
      if (!g || g.id !== "chain") return;
      g.idx++;
      g.placed = [];
      g.checked = false;
      renderChainStep();
    },
    openGameAdminModal,
    closeGameAdminModal,
    toggleAdminGameFields,
    saveGameAdminQuestion
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
