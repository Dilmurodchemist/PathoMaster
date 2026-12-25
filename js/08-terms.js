/**
 * PathoMaster v3.0 — 8.1-qism: Terminologiya va 3D Flesh-kartochkalar
 * Fayl: js/08-terms.js
 * Global obyekt: window.PM_TERMS_GAMES
 *
 * Imkoniyatlar:
 * - 3D aylanuvchi flesh-kartochkalar (sensorli swipe + bosib aylantirish)
 * - 3 bosqichli o'rganish: 1. Yodlash | 2. Takrorlash (Bilaman / Qayta takrorlash) | 3. Termin testi (Mini-test + Moslashtirish)
 * - AI termin ajratgich (ma'ruza/darslik matnidan avtomatik termin ajratish + PM_TOPICS/PM_VIDEO_LIB integratsiyasi)
 * - Mavzu bo'yicha dinamik filtr va qidiruv
 * - Kuchaytirilgan Admin / Kontent Admin uchun termin qo'shish, tahrirlash va o'chirish
 */
(function () {
  "use strict";

  const STORAGE_KEY = "pm_v3_terms_state";
  const STYLE_ID = "pm-terms-v3-styles";
  const OVERLAY_ID = "pm-terms-overlay";

  /* ==================== DEFAULT BAZA (DEMO MAVZU VA ASOSIY TERMINLAR) ==================== */
  const DEFAULT_TOPICS = [
    { id: "t1", num: 1, title: "Distrofiya" },
    { id: "t2", num: 2, title: "Nekroz va Apoptoz" },
    { id: "t3", num: 3, title: "Yallig‘lanish" },
    { id: "t4", num: 4, title: "Tromboz va Emboliya" },
    { id: "t5", num: 5, title: "O‘smalar" }
  ];

  const DEFAULT_TERMS = [
    { id: "tm_1", topicId: "t1", term: "Distrofiya", origin: "yun. dys + trophe", def: "Hujayra va to‘qimalarda moddalar almashinuvi buzilishi natijasida tuzilish va funksiyaning o‘zgarishi.", example: "Gipoksiyada miokardda yog‘ tomchilari to‘planishi («yo‘lbars yuragi»)." },
    { id: "tm_2", topicId: "t1", term: "Faneroz (Dekompozitsiya)", origin: "yun. phaneros — aniq", def: "Hujayra membranalari va oqsil-lipid komplekslarining parchalanishi hisobiga yashirin moddalarning ajralib chiqishi.", example: "Difteriya toksini ta’sirida kardiomiotsit membranalarining parchalanishi." },
    { id: "tm_3", topicId: "t1", term: "Gidropik distrofiya", origin: "yun. hydor — suv", def: "Sitoplazmada suyuqlik bilan to‘lgan vakuollar paydo bo‘lishi bilan kechuvchi parenximatoz oqsil distrofiyasi.", example: "Virusli gepatitda gepatotsitlarning ballon distrofiyaga uchrashi." },
    { id: "tm_4", topicId: "t1", term: "Steatoz (Yog‘li distrofiya)", origin: "yun. stear — yog‘", def: "Parenximatoz a’zolar hujayralarida neytral yog‘larning (triglitseridlar) ortiqcha to‘planishi.", example: "Jigarning kattalashib, sariq tusga kirishi («g‘oz jigari» — Sudan III)." },
    { id: "tm_5", topicId: "t1", term: "Amiloidoz", origin: "yun. amylon — kraxmal", def: "To‘qimalar stromasi va tomir devorlarida patologik fibrillyar oqsil — amiloidning to‘planishi.", example: "Kongo qizil bilan bo‘yalganda qutblangan nurda olma-yashil tovlanish." },
    { id: "tm_6", topicId: "t1", term: "Gialinoz", origin: "yun. hyalos — shisha", def: "Biriktiruvchi to‘qima va arteriola devorlarida zich, shaffof, gialinga o‘xshash oqsil massalarining to‘planishi.", example: "Gipertoniya kasalligida buyrak arteriolalarining gialinozi." },

    { id: "tm_7", topicId: "t2", term: "Kariopiknoz", origin: "yun. karyon + pyknos", def: "Nekrozning dastlabki bosqichida xromatin kondensatsiyasi hisobiga hujayra yadrosining burishib kichrayishi.", example: "O‘tkir miokard infarktining ilk 6–12 soatida kuzatiladi." },
    { id: "tm_8", topicId: "t2", term: "Karioreksis", origin: "yun. karyon + rhexis", def: "Burishgan hujayra yadrosining mayda xromatin bo‘lakchalariga parchalanib ketishi.", example: "Yiringli o‘choq markazidagi halok bo‘layotgan neytrofillarda." },
    { id: "tm_9", topicId: "t2", term: "Kariolizis", origin: "yun. karyon + lysis", def: "DNKaza fermentlari ta’sirida hujayra yadrosining to‘liq erib, ko‘rinmay qolishi.", example: "Bosh miya ishemik insultida neyronlarning «soya hujayra»ga aylanishi." },
    { id: "tm_10", topicId: "t2", term: "Kazeoz nekroz", origin: "lot. caseum — tvorog", def: "Koagulyatsion nekroz shakli: o‘lik to‘qima oq-sarg‘ish, uvalanuvchan tvorogsimon ko‘rinish oladi.", example: "O‘pka sili (tuberkulyoz) granulemasi markazida klassik ko‘rinish." },
    { id: "tm_11", topicId: "t2", term: "Apoptoz", origin: "yun. apoptosis", def: "Genetik dasturlashtirilgan, energiyaga bog‘liq va atrofida yallig‘lanish chaqirmaydigan yakka hujayra o‘limi.", example: "Virusli gepatitda Kaunsilmen tanachalari hosil bo‘lishi." },

    { id: "tm_12", topicId: "t3", term: "Alteratsiya", origin: "lot. alteratio", def: "Yallig‘lanishning 1-bosqichi: to‘qimaning shikastlanishi va mediatorlar (gistamin, prostaglandin) ajralishi.", example: "Kuyish yoki infeksiya o‘chog‘ida dastlabki qon tomir reaksiyasi." },
    { id: "tm_13", topicId: "t3", term: "Ekssudatsiya", origin: "lot. exsudare", def: "Tomir o‘tkazuvchanligi oshishi natijasida oqsilga boy suyuqlik va leykotsitlarning to‘qimaga chiqishi.", example: "O‘tkir plevritda plevra bo‘shlig‘ida fibrinoz ekssudat yig‘ilishi." },
    { id: "tm_14", topicId: "t3", term: "Flegmona", origin: "yun. phlegmone", def: "Yiringli ekssudatning to‘qimalararo bo‘shliqlar bo‘ylab chegarasiz, diffuz tarqalishi.", example: "Tish ildizi infeksiyasidan kelib chiqqan og‘iz tubi flegmonasi." },
    { id: "tm_15", topicId: "t3", term: "Granulema", origin: "lot. granulum", def: "Surunkali proliferativ yallig‘lanishda makrofag, epitelioid va gigant hujayralardan tuzilgan tuguncha.", example: "Sil granulemasida Pirogov-Langxans gigant hujayralari." },

    { id: "tm_16", topicId: "t4", term: "Tromboz", origin: "yun. thrombos", def: "Tirik organizm qon tomirlari yoki yurak bo‘shliqlarida qonning hayot davomida ivib, devorga yopishishi.", example: "Aterosklerotik pilakcha yorilganda koronar arteriyada okklyuzion tromb." },
    { id: "tm_17", topicId: "t4", term: "Emboliya", origin: "yun. embole", def: "Qon yoki limfa oqimi bilan yot zarrachalarning (embol) ko‘chib yurib, tomirni tiqib qo‘yishi.", example: "Oyoq chuqur venalaridan uzilgan trombning o‘pka arteriyasini tiqishi (TELA)." },
    { id: "tm_18", topicId: "t4", term: "Rekanalizatsiya", origin: "lot. re + canalis", def: "Organizatsiyalangan tromb ichida endoteliy bilan qoplangan yangi qon o‘tuvchi yoriqlar shakllanishi.", example: "Venoz trombozdan keyin qon oqimining qisman tiklanishi." },
    { id: "tm_19", topicId: "t4", term: "Paradoksal emboliya", origin: "yun. paradoxos", def: "Venoz embolning yurak to‘siq nuqsoni orqali o‘pkani chetlab, katta qon aylanish arteriyasiga o‘tishi.", example: "Ochiq oval darchali bemorda miya arteriyasi emboliyasi." },

    { id: "tm_20", topicId: "t5", term: "Atipizm", origin: "yun. a + typos", def: "O‘sma to‘qimasi va hujayralarining normal ona to‘qimadan tuzilishi va yadro xususiyatlari bilan farq qilishi.", example: "Xavfli o‘smada giperxromiya, polimorfizm va patologik mitozlar." },
    { id: "tm_21", topicId: "t5", term: "Karsinoma (Rak)", origin: "yun. karkinos", def: "Epiteliy to‘qimasidan (teri, shilliq qavat, bezlar) kelib chiqadigan xavfli o‘sma.", example: "Me’da adenokarsinomasi (ko‘pincha limfogen metastaz beradi)." },
    { id: "tm_22", topicId: "t5", term: "Sarkoma", origin: "yun. sarx — go‘sht", def: "Mezenximal (biriktiruvchi, suyak, mushak, tomir) to‘qimalardan rivojlanuvchi xavfli o‘sma.", example: "Son suyagi osteosarkomasi (erta gematogen metastaz)." },
    { id: "tm_23", topicId: "t5", term: "Carcinoma in situ", origin: "lot. in situ", def: "Xavfli epiteliy hujayralarining bazal membranani yorib o‘tmasdan, epiteliy qavati ichida joylashgan erta bosqichi.", example: "Bachadon bo‘yni invaziyasiz boshlang‘ich raki." }
  ];

  const AI_GLOSSARY = [
    { key: "infiltratsiya", term: "Infiltratsiya", origin: "lot. in + filtrare", def: "Qon va limfadan moddalarning hujayra hamda to‘qimalarga ortiqcha kirib to‘planishi.", example: "Qandli diabetda buyrak kanalchalarida glikogen infiltratsiyasi." },
    { key: "mukoid", term: "Mukoid bo‘kish", origin: "lot. mucus", def: "Biriktiruvchi to‘qimaning yuzaki va qaytar dezorganizatsiyasi.", example: "Revmatizmning erta bosqichida yurak klapanlari stromasida." },
    { key: "fibrinoid", term: "Fibrinoid bo‘kish", origin: "lot. fibra", def: "Biriktiruvchi to‘qima va tomir devorining chuqur, qaytmas dezorganizatsiyasi.", example: "Tugunchali periarteriitda tomir devorining fibrinoid nekrozi." },
    { key: "kollikvatsion", term: "Kollikvatsion nekroz", origin: "lot. colliquatio", def: "Suyuqlik va gidrolitik fermentlarga boy to‘qimalarning erib yumshashi (ho‘l nekroz).", example: "Bosh miya ishemik insultida kulrang yumshash o‘chog‘i." },
    { key: "koagulyatsion", term: "Koagulyatsion nekroz", origin: "lot. coagulatio", def: "Oqsillarga boy va suyuqligi kam to‘qimalarda kechadigan quruq nekroz.", example: "Miokard, buyrak va taloq ishemik infarktida." },
    { key: "gangrena", term: "Gangrena", origin: "yun. gangraina", def: "Tashqi muhit bilan aloqadagi to‘qimalar nekrozi (quruq, ho‘l, gazli).", example: "Qandli diabetda oyoq barmoqlarining quruq gangrenasi." },
    { key: "abssess", term: "Abssess", origin: "lot. abscessus", def: "Piogen membrana bilan chegaralangan yiringli bo‘shliq.", example: "Stafilokokk infeksiyasida o‘pka yoki jigar abssessi." },
    { key: "krupoz", term: "Krupoz yallig‘lanish", origin: "ingl. croup", def: "Fibrin pardasi yuzaki joylashib, ostki to‘qimadan oson ko‘chadigan fibrinoz yallig‘lanish.", example: "Traxeya, bronxlar va «tukli yurak» (perikardit)." },
    { key: "difteritik", term: "Difteritik yallig‘lanish", origin: "yun. diphthera", def: "Chuqur nekrozli fibrinoz yallig‘lanish: parda zich birikkan, ko‘chirilsa qonaydi.", example: "Tomoq difteriyasida bodom bezlaridagi kulrang parda." },
    { key: "virxov", term: "Virxov triadasi", origin: "R. Virchow, 1856", def: "Trombozning 3 asosiy omili: endoteliy shikasti, qon oqimi sekinlashishi, giperkoagulyatsiya.", example: "Operatsiyadan keyingi uzoq yotoq rejimida chuqur venalar trombozi." },
    { key: "tela", term: "TELA", origin: "Tromboemboliya", def: "O‘pka arteriyasining tromb bilan tiqilib qolishi — hayot uchun o‘ta xavfli holat.", example: "To‘satdan hansirash va pulmo-koronar refleks." },
    { key: "kaxeksiya", term: "Kaxeksiya", origin: "yun. kakos + hexis", def: "Xavfli o‘smalar va og‘ir kasalliklarda organizmning keskin ozib-to‘zib holdan toyishi.", example: "Me’da va oshqozon osti bezi rakining kechki bosqichida." },
    { key: "metaplaziya", term: "Metaplaziya", origin: "yun. metaplasis", def: "Bir turdagi yetuk to‘qimaning boshqa turdagi yetuk to‘qimaga moslashuvchan aylanishi.", example: "Chekuvchilarda bronx silindrik epiteliysining yassi epiteliyga aylanishi." },
    { key: "giperplaziya", term: "Giperplaziya", origin: "yun. hyper + plasis", def: "A’zo yoki to‘qima hajmining hujayralar soni ko‘payishi hisobiga kattalashishi.", example: "Gormonal ta’sir ostida endometriy bezlari giperplaziyasi." },
    { key: "zahn", term: "Zahn chiziqlari", origin: "F.W. Zahn", def: "Hayot davomidagi trombda och pushti trombotsit-fibrin va qizil eritrotsit qatlamlarining almashinishi.", example: "Trombni o‘limdan keyingi qon laxtasidan ajratuvchi asosiy mikroskopik belgi." }
  ];

  /* ==================== HOLAT (STATE) ==================== */
  let state = {
    customTerms: [],     // AI yoki Admin qo'shgan terminlar
    deletedIds: [],      // Admin o'chirgan default termin ID lari
    overrides: {},       // { id: { term, origin, def, example, topicId } }
    termStatus: {},      // { id: 'known' | 'review' }
    stats: { studied: 0, testsPassed: 0 }
  };

  let ui = {
    topicFilter: "all",
    searchQuery: "",
    stage: "learn",        // 'learn' | 'review' | 'test'
    fcIdx: 0,
    fcFlipped: false,
    reviewOnlyPending: false,
    reviewIdx: 0,
    reviewFlipped: false,
    testMode: "mcq",       // 'mcq' | 'match'
    mcqSession: null,
    matchSession: null,
    aiPanelOpen: false,
    editingTermId: null
  };

  /* ==================== YORDAMCHI FUNKSIYALAR ==================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = Object.assign(state, parsed);
        if (!Array.isArray(state.customTerms)) state.customTerms = [];
        if (!Array.isArray(state.deletedIds)) state.deletedIds = [];
        if (!state.overrides) state.overrides = {};
        if (!state.termStatus) state.termStatus = {};
      }
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (window.PM_DB && typeof window.PM_DB.saveLocal === "function") {
        window.PM_DB.saveLocal("terms_state", state);
      }
    } catch (e) {}
  }

  function toast(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === "function") {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg);
    } else {
      console.log("[PM_TERMS]", msg);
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

  function canManageTerms() {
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

  function getTopicsList() {
    try {
      if (window.PM_TOPICS && typeof window.PM_TOPICS.getTopics === "function") {
        const list = window.PM_TOPICS.getTopics();
        if (Array.isArray(list) && list.length) {
          return list.map((t, idx) => ({
            id: t.id || ("t" + (idx + 1)),
            num: t.order || t.num || (idx + 1),
            title: t.title || ("Mavzu " + (idx + 1)),
            lectureText: t.theoryHtml || t.fullLecture || t.summary || ""
          }));
        }
      }
    } catch (e) {}
    return DEFAULT_TOPICS;
  }

  function getTopicLabel(topicId) {
    if (topicId === "all") return "Umumiy";
    const found = getTopicsList().find(t => t.id === topicId);
    return found ? `${found.num}. ${found.title}` : "Umumiy fan";
  }

  function getAllTerms() {
    const deleted = new Set(state.deletedIds);
    const base = DEFAULT_TERMS
      .filter(t => !deleted.has(t.id))
      .map(t => state.overrides[t.id] ? Object.assign({}, t, state.overrides[t.id]) : t);
    const custom = state.customTerms
      .filter(t => !deleted.has(t.id))
      .map(t => state.overrides[t.id] ? Object.assign({}, t, state.overrides[t.id]) : t);
    return [...custom, ...base];
  }

  function getFilteredTerms() {
    let list = getAllTerms();
    if (ui.topicFilter === "ai") {
      list = list.filter(t => t.isAi);
    } else if (ui.topicFilter === "review") {
      list = list.filter(t => state.termStatus[t.id] !== "known");
    } else if (ui.topicFilter !== "all") {
      list = list.filter(t => t.topicId === ui.topicFilter);
    }
    if (ui.searchQuery.trim()) {
      const q = ui.searchQuery.trim().toLowerCase();
      list = list.filter(t =>
        (t.term + " " + t.origin + " " + t.def + " " + t.example).toLowerCase().includes(q)
      );
    }
    return list;
  }

  /* ==================== STILLAR (YORUG' / TUNGI MAVZUGA MOS) ==================== */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .pm-tm-overlay {
        position: fixed;
        inset: 0;
        z-index: 920;
        background: var(--bg, #F1F5F9);
        color: var(--text, #0F172A);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .pm-tm-overlay.open { display: flex; }
      .pm-tm-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
      }
      .pm-tm-head-title {
        font-size: 16px;
        font-weight: 900;
        flex: 1;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pm-tm-btn-chip {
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
        transition: transform 0.14s, border-color 0.2s;
      }
      .pm-tm-btn-chip:active { transform: scale(0.96); }
      .pm-tm-btn-primary {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        border: none;
        padding: 12px 16px;
        border-radius: 15px;
        font-size: 13.5px;
        font-weight: 800;
        cursor: pointer;
        width: 100%;
        box-shadow: 0 8px 20px var(--primary-glow, rgba(37,99,235,0.25));
        transition: transform 0.14s;
      }
      .pm-tm-btn-primary:active { transform: scale(0.98); }
      .pm-tm-btn-emerald {
        background: linear-gradient(135deg, #059669, var(--emerald, #10B981));
        color: #fff;
        border: none;
        padding: 12px 14px;
        border-radius: 15px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        width: 100%;
      }
      .pm-tm-btn-warn {
        background: rgba(245, 158, 11, 0.14);
        border: 1.5px solid rgba(245, 158, 11, 0.45);
        color: var(--gold, #D97706);
        padding: 12px 14px;
        border-radius: 15px;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        width: 100%;
      }
      .pm-tm-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px calc(28px + env(safe-area-inset-bottom, 0px));
        max-width: 680px;
        width: 100%;
        margin: 0 auto;
      }
      .pm-tm-body::-webkit-scrollbar { width: 0; }

      /* Search & Filters */
      .pm-tm-search-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pm-tm-search {
        flex: 1;
        padding: 11px 14px;
        border-radius: 14px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 600;
        outline: none;
      }
      .pm-tm-search:focus { border-color: var(--primary, #2563EB); }
      .pm-tm-filters {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 8px;
        margin-bottom: 10px;
      }
      .pm-tm-filters::-webkit-scrollbar { height: 0; }
      .pm-tm-fchip {
        padding: 7px 12px;
        border-radius: 99px;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        cursor: pointer;
      }
      .pm-tm-fchip.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }

      /* AI Extractor Card */
      .pm-tm-ai-card {
        background: linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(37, 99, 235, 0.1));
        border: 1.5px solid rgba(124, 58, 237, 0.3);
        border-radius: 20px;
        padding: 12px 14px;
        margin-bottom: 12px;
      }
      .pm-tm-ai-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        cursor: pointer;
      }
      .pm-tm-ai-body {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid var(--border, #E2E8F0);
      }
      .pm-tm-ai-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 8px;
      }
      .pm-tm-input, .pm-tm-select, .pm-tm-textarea {
        width: 100%;
        padding: 10px 12px;
        border-radius: 13px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 600;
        outline: none;
        font-family: inherit;
      }
      .pm-tm-textarea { resize: vertical; min-height: 74px; margin-bottom: 9px; }

      /* Progress Bar */
      .pm-tm-prog {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 11px 14px;
        margin-bottom: 12px;
      }
      .pm-tm-prog-top {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        font-weight: 800;
        margin-bottom: 7px;
      }
      .pm-tm-prog-track {
        height: 8px;
        border-radius: 99px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        overflow: hidden;
      }
      .pm-tm-prog-fill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, var(--emerald, #10B981), var(--cyan, #06B6D4));
        transition: width 0.35s ease;
      }

      /* 3 Stage Tabs */
      .pm-tm-stages {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        background: var(--card, #FFFFFF);
        padding: 5px;
        border-radius: 16px;
        border: 1px solid var(--border, #E2E8F0);
        margin-bottom: 14px;
      }
      .pm-tm-stab {
        padding: 10px 6px;
        text-align: center;
        font-size: 12px;
        font-weight: 800;
        border-radius: 12px;
        cursor: pointer;
        color: var(--muted, #64748B);
        transition: 0.2s;
      }
      .pm-tm-stab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        box-shadow: 0 5px 14px var(--primary-glow, rgba(37,99,235,0.25));
      }

      /* 3D Flip Flashcard */
      .pm-fc-scene {
        width: 100%;
        height: 274px;
        perspective: 1200px;
        margin-bottom: 14px;
        cursor: pointer;
        touch-action: pan-y;
        user-select: none;
      }
      .pm-fc-card {
        width: 100%;
        height: 100%;
        position: relative;
        transform-style: preserve-3d;
        transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pm-fc-card.flipped { transform: rotateY(180deg); }
      .pm-fc-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        border-radius: 26px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        border: 1.5px solid var(--border, #E2E8F0);
        box-shadow: var(--shadow, 0 12px 32px rgba(15,23,42,0.06));
        overflow-y: auto;
      }
      .pm-fc-front {
        background: linear-gradient(145deg, var(--card, #FFFFFF) 0%, rgba(37, 99, 235, 0.07) 100%);
        text-align: center;
      }
      .pm-fc-back {
        background: linear-gradient(145deg, var(--card, #FFFFFF) 0%, rgba(16, 185, 129, 0.09) 100%);
        transform: rotateY(180deg);
      }
      .pm-fc-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
      }
      .pm-fc-tag {
        font-size: 11px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 99px;
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }
      .pm-fc-origin {
        font-size: 11px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 99px;
        background: rgba(124, 58, 237, 0.12);
        color: var(--accent, #7C3AED);
      }
      .pm-fc-title {
        font-size: 26px;
        font-weight: 900;
        line-height: 1.24;
        margin: 10px 0 6px;
        letter-spacing: -0.3px;
      }
      .pm-fc-def {
        font-size: 14px;
        line-height: 1.55;
        font-weight: 600;
        margin: 10px 0;
      }
      .pm-fc-example {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--emerald, #10B981);
        border-radius: 13px;
        padding: 10px 12px;
        font-size: 12.5px;
        line-height: 1.45;
      }
      .pm-fc-nav {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 10px;
        align-items: center;
        margin-bottom: 12px;
      }
      .pm-fc-cnt {
        font-size: 13px;
        font-weight: 900;
        color: var(--muted, #64748B);
        padding: 0 6px;
      }
      .pm-tm-grid2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      /* Quiz & Matching */
      .pm-tm-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 16px;
        margin-bottom: 12px;
        box-shadow: var(--shadow, 0 10px 26px rgba(15,23,42,0.05));
      }
      .pm-tm-opt {
        width: 100%;
        text-align: left;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 15px;
        padding: 13px 14px;
        margin-bottom: 9px;
        color: var(--text, #0F172A);
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
        transition: 0.15s;
      }
      .pm-tm-opt .let {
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
      .pm-tm-opt.correct { border-color: var(--emerald, #10B981); background: rgba(16,185,129,0.12); }
      .pm-tm-opt.correct .let { background: var(--emerald, #10B981); color: #fff; border-color: transparent; }
      .pm-tm-opt.wrong { border-color: var(--danger, #EF4444); background: rgba(239,68,68,0.12); }
      .pm-tm-opt.wrong .let { background: var(--danger, #EF4444); color: #fff; border-color: transparent; }

      .pm-match-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 9px;
        margin-bottom: 12px;
      }
      .pm-match-col { display: flex; flex-direction: column; gap: 8px; }
      .pm-match-item {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 14px;
        padding: 11px 10px;
        min-height: 62px;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.35;
        display: flex;
        align-items: center;
        cursor: pointer;
        transition: 0.15s;
      }
      .pm-match-item.sel {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }
      .pm-match-item.ok {
        border-color: var(--emerald, #10B981);
        background: rgba(16, 185, 129, 0.12);
        color: var(--emerald, #10B981);
        opacity: 0.6;
        pointer-events: none;
      }
      .pm-match-item.err {
        border-color: var(--danger, #EF4444);
        background: rgba(239, 68, 68, 0.14);
      }
      .pm-tm-ring {
        width: 96px;
        height: 96px;
        border-radius: 50%;
        margin: 0 auto 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        font-weight: 900;
        border: 6px solid var(--emerald, #10B981);
        color: var(--emerald, #10B981);
      }
      .pm-tm-ring.fail { border-color: var(--danger, #EF4444); color: var(--danger, #EF4444); }

      /* Admin Term Modal */
      .pm-tm-modal {
        position: fixed;
        inset: 0;
        z-index: 960;
        background: rgba(0, 0, 0, 0.56);
        backdrop-filter: blur(4px);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      .pm-tm-modal.open { display: flex; }
      .pm-tm-modal-box {
        width: 100%;
        max-width: 560px;
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border-radius: 26px 26px 0 0;
        padding: 20px;
        max-height: 88vh;
        overflow-y: auto;
        border-top: 1px solid var(--border, #E2E8F0);
      }
      .pm-tm-field { margin-bottom: 11px; }
      .pm-tm-field label {
        display: block;
        font-size: 12px;
        font-weight: 800;
        color: var(--muted, #64748B);
        margin-bottom: 5px;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== OVERLAY DOM YARATISH ==================== */
  function ensureOverlayDOM() {
    let ov = document.getElementById(OVERLAY_ID);
    if (ov) return ov;

    const root = document.getElementById("pm-overlays-root") || document.body;
    ov = document.createElement("div");
    ov.id = OVERLAY_ID;
    ov.className = "pm-tm-overlay";
    ov.innerHTML = `
      <div class="pm-tm-head">
        <button class="pm-tm-btn-chip" id="pm-tm-back">← Orqaga</button>
        <div class="pm-tm-head-title">🧬 Terminologiya</div>
        <button class="pm-tm-btn-chip" id="pm-tm-admin-add" style="display:none;">➕ Termin</button>
      </div>
      <div class="pm-tm-body" id="pm-tm-body"></div>
    `;
    root.appendChild(ov);

    ov.querySelector("#pm-tm-back").addEventListener("click", closeTerms);
    ov.querySelector("#pm-tm-admin-add").addEventListener("click", () => openTermEditor(null));

    // Admin Editor Modal
    const modalRoot = document.getElementById("pm-modals-root") || document.body;
    if (!document.getElementById("pm-tm-editor-modal")) {
      const m = document.createElement("div");
      m.id = "pm-tm-editor-modal";
      m.className = "pm-tm-modal";
      m.innerHTML = `
        <div class="pm-tm-modal-box" onclick="event.stopPropagation()">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <b id="pm-tme-title" style="font-size:16px;">➕ Yangi termin qo‘shish</b>
            <button class="pm-tm-btn-chip" onclick="window.PM_TERMS_GAMES.closeTermEditor()">✕</button>
          </div>
          <div class="pm-tm-field">
            <label>Mavzu</label>
            <select id="pm-tme-topic" class="pm-tm-select"></select>
          </div>
          <div class="pm-tm-ai-grid">
            <div class="pm-tm-field">
              <label>Termin nomi *</label>
              <input type="text" id="pm-tme-term" class="pm-tm-input" placeholder="Masalan: Amiloidoz">
            </div>
            <div class="pm-tm-field">
              <label>Kelib chiqishi (lot./yun.)</label>
              <input type="text" id="pm-tme-origin" class="pm-tm-input" placeholder="yun. amylon">
            </div>
          </div>
          <div class="pm-tm-field">
            <label>Ta’rif *</label>
            <textarea id="pm-tme-def" class="pm-tm-textarea" placeholder="Qisqa va aniq tibbiy ta’rif..."></textarea>
          </div>
          <div class="pm-tm-field">
            <label>Klinik misol</label>
            <textarea id="pm-tme-ex" class="pm-tm-textarea" style="min-height:56px;" placeholder="Amaliyotdagi klinik holat..."></textarea>
          </div>
          <button class="pm-tm-btn-primary" onclick="window.PM_TERMS_GAMES.saveTermEditor()">💾 Saqlash</button>
        </div>
      `;
      m.addEventListener("click", closeTermEditor);
      modalRoot.appendChild(m);
    }
    return ov;
  }

  /* ==================== ASOSIY RENDER ==================== */
  function renderAll() {
    const ov = ensureOverlayDOM();
    const body = ov.querySelector("#pm-tm-body");
    const addBtn = ov.querySelector("#pm-tm-admin-add");
    if (addBtn) addBtn.style.display = canManageTerms() ? "inline-flex" : "none";

    const topics = getTopicsList();
    const allTerms = getAllTerms();
    const list = getFilteredTerms();
    const knownCnt = list.filter(t => state.termStatus[t.id] === "known").length;
    const pct = list.length ? Math.round((knownCnt / list.length) * 100) : 0;
    const aiCnt = allTerms.filter(t => t.isAi).length;
    const revCnt = allTerms.filter(t => state.termStatus[t.id] !== "known").length;

    let filterChips = `
      <button class="pm-tm-fchip ${ui.topicFilter === "all" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setFilter('all')">Barchasi (${allTerms.length})</button>
      <button class="pm-tm-fchip ${ui.topicFilter === "review" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setFilter('review')">🔄 O‘rganilmoqda (${revCnt})</button>
    `;
    topics.forEach(t => {
      const c = allTerms.filter(x => x.topicId === t.id).length;
      filterChips += `<button class="pm-tm-fchip ${ui.topicFilter === t.id ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setFilter('${esc(t.id)}')">${t.num}. ${esc(t.title)} (${c})</button>`;
    });
    filterChips += `<button class="pm-tm-fchip ${ui.topicFilter === "ai" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setFilter('ai')">✨ AI ajratgan (${aiCnt})</button>`;

    const topicOptions = topics.map(t => `<option value="${esc(t.id)}">${t.num}. ${esc(t.title)}</option>`).join("");

    body.innerHTML = `
      <div class="pm-tm-search-row">
        <input type="text" class="pm-tm-search" id="pm-tm-search-inp" value="${esc(ui.searchQuery)}" placeholder="🔍 Termin, ta’rif yoki klinik misol qidirish...">
      </div>

      <div class="pm-tm-filters">${filterChips}</div>

      <div class="pm-tm-ai-card">
        <div class="pm-tm-ai-head" onclick="window.PM_TERMS_GAMES.toggleAiPanel()">
          <div style="display:flex; align-items:center; gap:9px;">
            <span style="font-size:22px;">🤖</span>
            <div>
              <b style="font-size:13px; display:block;">AI Termin Ajratgich</b>
              <span style="font-size:11.5px; color:var(--muted);">Ma’ruza yoki darslik matnidan avtomatik kartochka yaratish</span>
            </div>
          </div>
          <span class="pm-tm-btn-chip" style="padding:5px 10px; font-size:11px;">${ui.aiPanelOpen ? "Yopish ▴" : "Ochish ▾"}</span>
        </div>
        ${ui.aiPanelOpen ? `
          <div class="pm-tm-ai-body">
            <div class="pm-tm-ai-grid">
              <select id="pm-tm-ai-topic" class="pm-tm-select">${topicOptions}</select>
              <button class="pm-tm-btn-chip" style="justify-content:center;" onclick="window.PM_TERMS_GAMES.loadFromTopicLecture()">📥 Ma’ruzadan yuklash</button>
            </div>
            <textarea id="pm-tm-ai-text" class="pm-tm-textarea" placeholder="Darslik yoki ma’ruza matnini shu yerga qo‘ying (yoki «Termin — ta’rif» formatida yozing)..."></textarea>
            <button class="pm-tm-btn-primary" id="pm-tm-ai-run" onclick="window.PM_TERMS_GAMES.runAiExtract()">✨ AI bilan terminlarni ajratish</button>
          </div>
        ` : ""}
      </div>

      <div class="pm-tm-prog">
        <div class="pm-tm-prog-top">
          <span>O‘zlashtirildi: <b>${knownCnt} / ${list.length}</b> termin</span>
          <span style="color:var(--emerald);">${pct}%</span>
        </div>
        <div class="pm-tm-prog-track"><div class="pm-tm-prog-fill" style="width:${pct}%;"></div></div>
      </div>

      <div class="pm-tm-stages">
        <div class="pm-tm-stab ${ui.stage === "learn" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setStage('learn')">1. Yodlash</div>
        <div class="pm-tm-stab ${ui.stage === "review" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setStage('review')">2. Takrorlash</div>
        <div class="pm-tm-stab ${ui.stage === "test" ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setStage('test')">3. Termin testi</div>
      </div>

      <div id="pm-tm-stage-slot"></div>
    `;

    const searchInp = body.querySelector("#pm-tm-search-inp");
    if (searchInp) {
      searchInp.addEventListener("input", (e) => {
        ui.searchQuery = e.target.value;
        ui.fcIdx = 0;
        ui.reviewIdx = 0;
        renderStageContent();
      });
    }

    renderStageContent();
  }

  function renderStageContent() {
    const slot = document.getElementById("pm-tm-stage-slot");
    if (!slot) return;
    const list = getFilteredTerms();

    if (!list.length) {
      slot.innerHTML = `
        <div class="pm-tm-card" style="text-align:center; padding:28px 18px;">
          <div style="font-size:42px; margin-bottom:8px;">🧬</div>
          <h4 style="font-size:16px; font-weight:900; margin-bottom:6px;">Terminlar topilmadi</h4>
          <p style="font-size:12.5px; color:var(--muted); margin-bottom:14px;">Filtrni o‘zgartiring yoki AI Termin Ajratgich orqali yangi terminlar qo‘shing.</p>
          <button class="pm-tm-btn-primary" onclick="window.PM_TERMS_GAMES.setFilter('all')">Barchasini ko‘rish</button>
        </div>
      `;
      return;
    }

    if (ui.stage === "learn") renderLearnStage(list, slot);
    else if (ui.stage === "review") renderReviewStage(list, slot);
    else renderTestStage(list, slot);
  }

  /* ==================== 1-BOSQICH: YODLASH (3D FLASHCARD + SWIPE) ==================== */
  function renderLearnStage(list, slot) {
    if (ui.fcIdx >= list.length) ui.fcIdx = 0;
    if (ui.fcIdx < 0) ui.fcIdx = list.length - 1;
    const item = list[ui.fcIdx];
    const st = state.termStatus[item.id];
    const stHtml = st === "known"
      ? `<span style="font-size:12px; font-weight:900; color:var(--emerald);">✅ Bilaman</span>`
      : st === "review"
        ? `<span style="font-size:12px; font-weight:900; color:var(--gold);">🔄 Qayta takrorlashda</span>`
        : `<span style="font-size:12px; font-weight:700; color:var(--muted);">Yangi termin</span>`;

    const adminControls = canManageTerms() ? `
      <div style="display:flex; justify-content:flex-end; gap:6px; margin-bottom:8px;">
        <button class="pm-tm-btn-chip" style="padding:5px 10px; font-size:11px;" onclick="window.PM_TERMS_GAMES.openTermEditor('${esc(item.id)}')">✏️ Tahrirlash</button>
        <button class="pm-tm-btn-chip" style="padding:5px 10px; font-size:11px; color:var(--danger);" onclick="window.PM_TERMS_GAMES.deleteTerm('${esc(item.id)}')">🗑️ O‘chirish</button>
      </div>
    ` : "";

    slot.innerHTML = `
      ${adminControls}
      <div class="pm-fc-scene" id="pm-fc-scene">
        <div class="pm-fc-card ${ui.fcFlipped ? "flipped" : ""}" id="pm-fc-card">
          <div class="pm-fc-face pm-fc-front">
            <div class="pm-fc-top">
              <span class="pm-fc-tag">${esc(getTopicLabel(item.topicId))}</span>
              <span class="pm-fc-origin">${esc(item.origin || "Tibbiy termin")}</span>
            </div>
            <div>
              <div class="pm-fc-title">${esc(item.term)}</div>
              ${stHtml}
            </div>
            <div style="font-size:11.5px; color:var(--muted); font-weight:700;">Aylantirish uchun bosing ↻ • Surish ← →</div>
          </div>
          <div class="pm-fc-face pm-fc-back">
            <div class="pm-fc-top">
              <span class="pm-fc-tag" style="background:rgba(16,185,129,0.14); color:var(--emerald);">Ta’rif va Klinik misol</span>
              <b style="font-size:12.5px; color:var(--primary);">${esc(item.term)}</b>
            </div>
            <div class="pm-fc-def">${esc(item.def)}</div>
            <div class="pm-fc-example"><b>🏥 Klinik misol:</b> ${esc(item.example || "Amaliy mashg‘ulotda qo‘llaniladi.")}</div>
          </div>
        </div>
      </div>

      <div class="pm-fc-nav">
        <button class="pm-tm-btn-chip" style="justify-content:center; padding:11px;" onclick="window.PM_TERMS_GAMES.stepLearn(-1)">‹ Oldingi</button>
        <div class="pm-fc-cnt">${ui.fcIdx + 1} / ${list.length}</div>
        <button class="pm-tm-btn-primary" style="padding:11px;" onclick="window.PM_TERMS_GAMES.stepLearn(1)">Keyingi ›</button>
      </div>

      <div class="pm-tm-grid2">
        <button class="pm-tm-btn-chip" style="justify-content:center; padding:10px;" onclick="window.PM_TERMS_GAMES.flipLearn()">↻ Aylantirish</button>
        <button class="pm-tm-btn-chip" style="justify-content:center; padding:10px; color:var(--primary);" onclick="window.PM_TERMS_GAMES.setStage('review')">2. Takrorlash →</button>
      </div>
    `;

    bindFlashcardSwipe(slot.querySelector("#pm-fc-scene"), () => flipLearn(), (dir) => stepLearn(dir));
  }

  function bindFlashcardSwipe(el, onTap, onSwipe) {
    if (!el) return;
    let startX = 0, startY = 0, moved = false;
    el.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
    });
    el.addEventListener("pointermove", (e) => {
      if (Math.abs(e.clientX - startX) > 12 || Math.abs(e.clientY - startY) > 12) moved = true;
    });
    el.addEventListener("pointerup", (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        onSwipe(dx < 0 ? 1 : -1);
      } else if (!moved) {
        onTap();
      }
    });
  }

  function flipLearn() {
    ui.fcFlipped = !ui.fcFlipped;
    const c = document.getElementById("pm-fc-card");
    if (c) c.classList.toggle("flipped", ui.fcFlipped);
  }

  function stepLearn(dir) {
    const list = getFilteredTerms();
    if (!list.length) return;
    ui.fcIdx = (ui.fcIdx + dir + list.length) % list.length;
    ui.fcFlipped = false;
    renderStageContent();
  }

  /* ==================== 2-BOSQICH: TAKRORLASH (BILAMAN / QAYTA TAKRORLASH) ==================== */
  function renderReviewStage(list, slot) {
    const pending = list.filter(t => state.termStatus[t.id] !== "known");
    const pool = ui.reviewOnlyPending ? pending : list;

    const topToggle = `
      <div class="pm-tm-grid2" style="margin-bottom:11px;">
        <button class="pm-tm-fchip ${!ui.reviewOnlyPending ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setReviewMode(false)">Barchasi (${list.length})</button>
        <button class="pm-tm-fchip ${ui.reviewOnlyPending ? "active" : ""}" onclick="window.PM_TERMS_GAMES.setReviewMode(true)">Qolganlar (${pending.length})</button>
      </div>
    `;

    if (!pool.length) {
      slot.innerHTML = topToggle + `
        <div class="pm-tm-card" style="text-align:center; padding:26px 16px;">
          <div style="font-size:46px; margin-bottom:8px;">🏆</div>
          <h3 style="font-size:17px; font-weight:900; margin-bottom:6px;">Barcha terminlar o‘zlashtirildi!</h3>
          <p style="font-size:12.5px; color:var(--muted); margin-bottom:14px;">Endi 3-bosqich — Termin testida bilimingizni mustahkamlang.</p>
          <button class="pm-tm-btn-primary" onclick="window.PM_TERMS_GAMES.setStage('test')">3. Termin testini boshlash →</button>
        </div>
      `;
      return;
    }

    if (ui.reviewIdx >= pool.length) ui.reviewIdx = 0;
    const item = pool[ui.reviewIdx];

    slot.innerHTML = topToggle + `
      <div class="pm-fc-scene" id="pm-rev-scene" style="height:248px;">
        <div class="pm-fc-card ${ui.reviewFlipped ? "flipped" : ""}" id="pm-rev-card">
          <div class="pm-fc-face pm-fc-front">
            <div class="pm-fc-top">
              <span class="pm-fc-tag">Takrorlash • ${ui.reviewIdx + 1}/${pool.length}</span>
              <span class="pm-fc-origin">${esc(item.origin || "Termin")}</span>
            </div>
            <div class="pm-fc-title">${esc(item.term)}</div>
            <div style="font-size:11.5px; color:var(--muted); font-weight:700;">Javobni tekshirish uchun bosing ↻</div>
          </div>
          <div class="pm-fc-face pm-fc-back">
            <div class="pm-fc-top">
              <span class="pm-fc-tag" style="background:rgba(16,185,129,0.14); color:var(--emerald);">Ta’rif</span>
              <b style="font-size:12.5px;">${esc(item.term)}</b>
            </div>
            <div class="pm-fc-def">${esc(item.def)}</div>
            <div class="pm-fc-example"><b>🏥 Misol:</b> ${esc(item.example || "")}</div>
          </div>
        </div>
      </div>

      <div class="pm-tm-grid2">
        <button class="pm-tm-btn-warn" onclick="window.PM_TERMS_GAMES.markTerm('${esc(item.id)}', 'review')">🔄 Qayta takrorlash</button>
        <button class="pm-tm-btn-emerald" onclick="window.PM_TERMS_GAMES.markTerm('${esc(item.id)}', 'known')">✅ Bilaman</button>
      </div>
    `;

    bindFlashcardSwipe(
      slot.querySelector("#pm-rev-scene"),
      () => {
        ui.reviewFlipped = !ui.reviewFlipped;
        const c = document.getElementById("pm-rev-card");
        if (c) c.classList.toggle("flipped", ui.reviewFlipped);
      },
      (dir) => {
        markTerm(item.id, dir > 0 ? "known" : "review");
      }
    );
  }

  function markTerm(id, status) {
    state.termStatus[id] = status;
    state.stats.studied++;
    saveState();
    ui.reviewFlipped = false;
    ui.reviewIdx++;
    renderAll();
  }

  /* ==================== 3-BOSQICH: TERMIN TESTI (MINI-TEST + MOSLASHTIRISH) ==================== */
  function renderTestStage(list, slot) {
    const switcher = `
      <div class="pm-tm-grid2" style="margin-bottom:12px;">
        <button class="pm-tm-btn-chip" style="justify-content:center; ${ui.testMode === "mcq" ? "border-color:var(--primary); color:var(--primary); background:rgba(37,99,235,0.1);" : ""}" onclick="window.PM_TERMS_GAMES.setTestMode('mcq')">⚡ Tezkor mini-test</button>
        <button class="pm-tm-btn-chip" style="justify-content:center; ${ui.testMode === "match" ? "border-color:var(--primary); color:var(--primary); background:rgba(37,99,235,0.1);" : ""}" onclick="window.PM_TERMS_GAMES.setTestMode('match')">🧩 Moslashtirish</button>
      </div>
    `;

    if (ui.testMode === "mcq") renderMcqTest(list, slot, switcher);
    else renderMatchTest(list, slot, switcher);
  }

  function renderMcqTest(list, slot, switcher) {
    const allPool = getAllTerms();
    if (!ui.mcqSession) {
      const picked = shuffle(list).slice(0, Math.min(6, list.length));
      const questions = picked.map(item => {
        const distractors = shuffle(allPool.filter(x => x.id !== item.id)).slice(0, 3);
        const opts = shuffle([
          { text: item.term, ok: true },
          ...distractors.map(d => ({ text: d.term, ok: false }))
        ]);
        return { item, opts };
      });
      ui.mcqSession = { questions, idx: 0, correct: 0, answered: false };
    }

    const qs = ui.mcqSession;
    if (qs.idx >= qs.questions.length) {
      const pct = Math.round((qs.correct / qs.questions.length) * 100);
      if (pct >= 70) {
        state.stats.testsPassed++;
        saveState();
      }
      slot.innerHTML = switcher + `
        <div class="pm-tm-card" style="text-align:center; padding:24px 16px;">
          <div class="pm-tm-ring ${pct >= 70 ? "" : "fail"}">${pct}%</div>
          <h3 style="font-size:18px; font-weight:900; margin-bottom:4px;">${pct >= 80 ? "🎉 Ajoyib natija!" : "📚 Yana mashq qiling"}</h3>
          <p style="font-size:13px; color:var(--muted); margin-bottom:14px;">To‘g‘ri javoblar: <b>${qs.correct} / ${qs.questions.length}</b></p>
          <button class="pm-tm-btn-primary" onclick="window.PM_TERMS_GAMES.restartTermTest()">🔄 Yangi mini-test</button>
        </div>
      `;
      return;
    }

    const cur = qs.questions[qs.idx];
    const letters = ["A", "B", "C", "D"];
    const optsHtml = cur.opts.map((o, i) => `
      <button class="pm-tm-opt" id="pm-tm-qopt-${i}" onclick="window.PM_TERMS_GAMES.answerMcq(${i})">
        <span class="let">${letters[i]}</span>
        <span>${esc(o.text)}</span>
      </button>
    `).join("");

    slot.innerHTML = switcher + `
      <div class="pm-tm-card">
        <span class="pm-fc-tag" style="display:inline-block; margin-bottom:8px;">Savol ${qs.idx + 1} / ${qs.questions.length} • ${esc(getTopicLabel(cur.item.topicId))}</span>
        <div style="font-size:14.5px; font-weight:800; line-height:1.45;">${esc(cur.item.def)}</div>
      </div>
      <div>${optsHtml}</div>
      <div class="pm-fc-example" id="pm-tm-qexp" style="display:none; margin-bottom:12px;">
        <b>🏥 Klinik misol:</b> ${esc(cur.item.example || "")}
      </div>
      <button class="pm-tm-btn-primary" id="pm-tm-qnext" style="display:none;" onclick="window.PM_TERMS_GAMES.nextMcq()">
        ${qs.idx + 1 === qs.questions.length ? "Natijani ko‘rish →" : "Keyingi savol →"}
      </button>
    `;
  }

  function answerMcq(optIdx) {
    const qs = ui.mcqSession;
    if (!qs || qs.answered) return;
    qs.answered = true;
    const cur = qs.questions[qs.idx];
    cur.opts.forEach((o, i) => {
      const btn = document.getElementById(`pm-tm-qopt-${i}`);
      if (!btn) return;
      btn.disabled = true;
      if (o.ok) btn.classList.add("correct");
      else if (i === optIdx) btn.classList.add("wrong");
    });
    if (cur.opts[optIdx].ok) {
      qs.correct++;
      state.termStatus[cur.item.id] = "known";
      saveState();
    }
    const exp = document.getElementById("pm-tm-qexp");
    const nxt = document.getElementById("pm-tm-qnext");
    if (exp) exp.style.display = "block";
    if (nxt) nxt.style.display = "block";
  }

  function nextMcq() {
    if (!ui.mcqSession) return;
    ui.mcqSession.idx++;
    ui.mcqSession.answered = false;
    renderAll();
  }

  function renderMatchTest(list, slot, switcher) {
    if (list.length < 2) {
      slot.innerHTML = switcher + `<div class="pm-tm-card">Moslashtirish uchun kamida 2 ta termin kerak.</div>`;
      return;
    }
    if (!ui.matchSession) {
      const picked = shuffle(list).slice(0, Math.min(4, list.length));
      ui.matchSession = {
        left: shuffle(picked.map(x => ({ id: x.id, text: x.term }))),
        right: shuffle(picked.map(x => ({ id: x.id, text: x.def.length > 78 ? x.def.slice(0, 76) + "…" : x.def }))),
        selL: null,
        selR: null,
        matched: [],
        mistakes: 0
      };
    }

    const ms = ui.matchSession;
    if (ms.matched.length === ms.left.length) {
      slot.innerHTML = switcher + `
        <div class="pm-tm-card" style="text-align:center; padding:24px 16px;">
          <div class="pm-tm-ring">✓</div>
          <h3 style="font-size:18px; font-weight:900; margin-bottom:4px;">Barcha juftliklar topildi!</h3>
          <p style="font-size:13px; color:var(--muted); margin-bottom:14px;">Xato urinishlar: <b>${ms.mistakes}</b></p>
          <button class="pm-tm-btn-primary" onclick="window.PM_TERMS_GAMES.restartTermTest()">🔄 Yangi raund</button>
        </div>
      `;
      return;
    }

    const leftHtml = ms.left.map(x => {
      const ok = ms.matched.includes(x.id);
      const sel = ms.selL === x.id;
      return `<div class="pm-match-item ${ok ? "ok" : ""} ${sel ? "sel" : ""}" id="pm-ml-${esc(x.id)}" onclick="window.PM_TERMS_GAMES.pickMatch('L','${esc(x.id)}')">${esc(x.text)}</div>`;
    }).join("");

    const rightHtml = ms.right.map(x => {
      const ok = ms.matched.includes(x.id);
      const sel = ms.selR === x.id;
      return `<div class="pm-match-item ${ok ? "ok" : ""} ${sel ? "sel" : ""}" style="font-size:11.5px; font-weight:600;" id="pm-mr-${esc(x.id)}" onclick="window.PM_TERMS_GAMES.pickMatch('R','${esc(x.id)}')">${esc(x.text)}</div>`;
    }).join("");

    slot.innerHTML = switcher + `
      <div class="pm-fc-example" style="margin-bottom:10px; border-left-color:var(--primary);">
        🧩 Chapdagi <b>termin</b>ni o‘ngdagi mos <b>ta’rif</b> bilan juftlang (${ms.matched.length}/${ms.left.length}).
      </div>
      <div class="pm-match-grid">
        <div class="pm-match-col">${leftHtml}</div>
        <div class="pm-match-col">${rightHtml}</div>
      </div>
    `;
  }

  function pickMatch(side, id) {
    const ms = ui.matchSession;
    if (!ms || ms.matched.includes(id)) return;
    if (side === "L") ms.selL = id;
    else ms.selR = id;

    if (ms.selL && ms.selR) {
      if (ms.selL === ms.selR) {
        ms.matched.push(ms.selL);
        state.termStatus[ms.selL] = "known";
        saveState();
        ms.selL = null;
        ms.selR = null;
        renderAll();
      } else {
        ms.mistakes++;
        const lEl = document.getElementById("pm-ml-" + ms.selL);
        const rEl = document.getElementById("pm-mr-" + ms.selR);
        if (lEl) lEl.classList.add("err");
        if (rEl) rEl.classList.add("err");
        ms.selL = null;
        ms.selR = null;
        setTimeout(() => renderStageContent(), 360);
      }
    } else {
      renderStageContent();
    }
  }

  /* ==================== AI TERMIN AJRATGICH ==================== */
  function loadFromTopicLecture() {
    const sel = document.getElementById("pm-tm-ai-topic");
    const tid = sel ? sel.value : "t1";
    const found = getTopicsList().find(t => t.id === tid);
    const box = document.getElementById("pm-tm-ai-text");
    if (!box) return;

    let text = "";
    if (found && found.lectureText) {
      const tmp = document.createElement("div");
      tmp.innerHTML = found.lectureText;
      text = tmp.textContent.replace(/\s+/g, " ").trim();
    } else {
      text = "Distrofiya mexanizmlari: infiltratsiya, dekompozitsiya, mukoid bo‘kish va fibrinoid bo‘kish. Nekrozda koagulyatsion va kollikvatsion nekroz, gangrena. Yallig‘lanishda abssess, krupoz va difteritik shakllar. Trombozda Virxov triadasi, Zahn chiziqlari va TELA. O‘smalarda metaplaziya, giperplaziya va kaxeksiya.";
    }
    box.value = text;
    toast("📥 Ma’ruza matni yuklandi!");
  }

  function runAiExtract() {
    const box = document.getElementById("pm-tm-ai-text");
    const sel = document.getElementById("pm-tm-ai-topic");
    const btn = document.getElementById("pm-tm-ai-run");
    const txt = (box?.value || "").trim();
    if (txt.length < 12) return toast("⚠️ Avval matn kiriting yoki «Ma’ruzadan yuklash» tugmasini bosing!");

    if (btn) {
      btn.disabled = true;
      btn.textContent = "🤖 AI matnni tahlil qilmoqda...";
    }

    setTimeout(() => {
      const targetTopic = sel ? sel.value : "t1";
      const lower = txt.toLowerCase();
      const existing = new Set(getAllTerms().map(x => x.term.toLowerCase()));
      let added = 0;

      // 1. Ichki tibbiy lug'at bo'yicha ajratish
      AI_GLOSSARY.forEach(g => {
        if (lower.includes(g.key) && !existing.has(g.term.toLowerCase())) {
          state.customTerms.unshift({
            id: "ai_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
            topicId: targetTopic,
            term: g.term,
            origin: g.origin + " • AI",
            def: g.def,
            example: g.example,
            isAi: true
          });
          existing.add(g.term.toLowerCase());
          added++;
        }
      });

      // 2. "Termin — ta'rif" formatidagi qatorlarni avtomatik o'qish
      txt.split(/[\n.;]+/).forEach(line => {
        const m = line.match(/^\s*([A-ZА-ЯЁO‘G‘][A-Za-zА-Яа-яЁё‘’'\-\s]{2,28})\s*[—–-]\s*(.{16,180})/);
        if (m && added < 8) {
          const tName = m[1].trim();
          const tDef = m[2].trim();
          if (!existing.has(tName.toLowerCase()) && tName.split(/\s+/).length <= 3) {
            state.customTerms.unshift({
              id: "ai_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
              topicId: targetTopic,
              term: tName,
              origin: "AI ajratgan",
              def: tDef,
              example: "Kiritilgan ma’ruza matnidan avtomatik ajratildi.",
              isAi: true
            });
            existing.add(tName.toLowerCase());
            added++;
          }
        }
      });

      if (btn) {
        btn.disabled = false;
        btn.textContent = "✨ AI bilan terminlarni ajratish";
      }

      if (added > 0) {
        saveState();
        ui.topicFilter = "ai";
        ui.fcIdx = 0;
        ui.fcFlipped = false;
        renderAll();
        toast(`✨ AI ${added} ta yangi terminni ajratib kartochka yaratdi!`);
      } else {
        toast("ℹ️ Matndagi barcha asosiy terminlar bazada allaqachon mavjud.");
      }
    }, 480);
  }

  /* ==================== ADMIN TERMIN MUHARRIRI ==================== */
  function openTermEditor(termId) {
    if (!canManageTerms()) return toast("🔒 Faqat ruxsatli adminlar termin qo‘sha oladi!");
    ui.editingTermId = termId || null;
    const modal = document.getElementById("pm-tm-editor-modal");
    if (!modal) return;

    const topicSel = document.getElementById("pm-tme-topic");
    topicSel.innerHTML = getTopicsList().map(t => `<option value="${esc(t.id)}">${t.num}. ${esc(t.title)}</option>`).join("");

    const existing = termId ? getAllTerms().find(x => x.id === termId) : null;
    document.getElementById("pm-tme-title").textContent = existing ? "✏️ Terminni tahrirlash" : "➕ Yangi termin qo‘shish";
    topicSel.value = existing ? existing.topicId : (ui.topicFilter !== "all" && ui.topicFilter !== "ai" && ui.topicFilter !== "review" ? ui.topicFilter : "t1");
    document.getElementById("pm-tme-term").value = existing ? existing.term : "";
    document.getElementById("pm-tme-origin").value = existing ? (existing.origin || "") : "";
    document.getElementById("pm-tme-def").value = existing ? existing.def : "";
    document.getElementById("pm-tme-ex").value = existing ? (existing.example || "") : "";
    modal.classList.add("open");
  }

  function closeTermEditor() {
    const modal = document.getElementById("pm-tm-editor-modal");
    if (modal) modal.classList.remove("open");
    ui.editingTermId = null;
  }

  function saveTermEditor() {
    const topicId = document.getElementById("pm-tme-topic").value;
    const term = document.getElementById("pm-tme-term").value.trim();
    const origin = document.getElementById("pm-tme-origin").value.trim();
    const def = document.getElementById("pm-tme-def").value.trim();
    const example = document.getElementById("pm-tme-ex").value.trim();

    if (!term || !def) return toast("⚠️ Termin nomi va ta’rifini kiriting!");

    if (ui.editingTermId) {
      state.overrides[ui.editingTermId] = { topicId, term, origin, def, example };
      toast("✅ Termin yangilandi!");
    } else {
      state.customTerms.unshift({
        id: "adm_" + Date.now(),
        topicId,
        term,
        origin: origin || "Kafedra termini",
        def,
        example,
        isAi: false
      });
      toast("✅ Yangi termin qo‘shildi!");
    }
    saveState();
    closeTermEditor();
    renderAll();
  }

  function deleteTerm(termId) {
    if (!canManageTerms()) return;
    if (!confirm("Ushbu terminni o‘chirishni tasdiqlaysizmi?")) return;
    if (!state.deletedIds.includes(termId)) state.deletedIds.push(termId);
    state.customTerms = state.customTerms.filter(t => t.id !== termId);
    saveState();
    ui.fcIdx = 0;
    renderAll();
    toast("🗑️ Termin o‘chirildi");
  }

  /* ==================== OCHISH / YOPISH VA HODISALAR ==================== */
  function openTerms(topicId, prefillText) {
    injectStyles();
    const ov = ensureOverlayDOM();
    if (topicId) ui.topicFilter = topicId;
    ui.fcFlipped = false;
    ui.reviewFlipped = false;
    if (prefillText) {
      ui.aiPanelOpen = true;
    }
    renderAll();
    ov.classList.add("open");
    if (prefillText) {
      const box = document.getElementById("pm-tm-ai-text");
      if (box) box.value = prefillText;
    }
  }

  function closeTerms() {
    const ov = document.getElementById(OVERLAY_ID);
    if (ov) ov.classList.remove("open");
  }

  function init() {
    loadState();
    injectStyles();

    document.addEventListener("pm:openModule", (e) => {
      const detail = e.detail || {};
      if (detail.module === "terms") {
        openTerms(detail.topicId || null, detail.text || null);
      }
    });
  }

  /* ==================== PUBLIC API (8.2 bilan birlashadi) ==================== */
  window.PM_TERMS_GAMES = Object.assign(window.PM_TERMS_GAMES || {}, {
    openTerms,
    closeTerms,
    getAllTerms,
    setFilter(f) {
      ui.topicFilter = f;
      ui.fcIdx = 0;
      ui.fcFlipped = false;
      ui.reviewIdx = 0;
      ui.reviewFlipped = false;
      ui.mcqSession = null;
      ui.matchSession = null;
      renderAll();
    },
    setStage(st) {
      ui.stage = st;
      ui.fcFlipped = false;
      ui.reviewFlipped = false;
      ui.mcqSession = null;
      ui.matchSession = null;
      renderAll();
    },
    toggleAiPanel() {
      ui.aiPanelOpen = !ui.aiPanelOpen;
      renderAll();
    },
    loadFromTopicLecture,
    runAiExtract,
    flipLearn,
    stepLearn,
    setReviewMode(onlyPending) {
      ui.reviewOnlyPending = !!onlyPending;
      ui.reviewIdx = 0;
      ui.reviewFlipped = false;
      renderStageContent();
    },
    markTerm,
    setTestMode(m) {
      ui.testMode = m;
      ui.mcqSession = null;
      ui.matchSession = null;
      renderStageContent();
    },
    restartTermTest() {
      ui.mcqSession = null;
      ui.matchSession = null;
      renderStageContent();
    },
    answerMcq,
    nextMcq,
    pickMatch,
    openTermEditor,
    closeTermEditor,
    saveTermEditor,
    deleteTerm
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
