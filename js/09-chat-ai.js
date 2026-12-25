/* ==========================================================================
   PathoMaster v3.0 — 9-bosqich (9.3-qism): PathoAI Dvigateli, Suzuvchi Orb
   va Imtihon Rejimi Qulfi
   Fayl: js/09-chat-ai.js
   Bog'liqlik: styles/chat-ai.css, js/09-chat-data.js, js/09-chat-rooms.js
   Mas'uliyat:
     - Suzuvchi Orb (🤖 PathoAI + 🌿 Dam olish / PM_RELAX.open())
     - Sensorli drag & click boshqaruvi (telefon va Redmi Pad 2 planshet)
     - pm:examModeChanged hodisasi: imtihon/masala paytida AI avtomatik qulfi,
       tugagach xatolar tahlili uchun qayta ochish
     - PathoAI dvigateli: Cloudflare Worker Proxy / Gemini API + boy oflayn
       Patologik anatomiya bilimlar bazasi (Oddiy vs PRO farqi bilan)
     - Admin/xodim uchun AI Proxy & API sozlamalari modali
   ========================================================================== */

(function () {
  "use strict";

  const PM = window.PM_CHAT_AI;
  if (!PM || !PM.utils) {
    console.error("[PM_CHAT_AI] Avval js/09-chat-data.js va js/09-chat-rooms.js yuklanishi kerak!");
    return;
  }

  const U = PM.utils;

  /* ==================== 1. BOY OFLAYN PATOLOGIK ANATOMIYA BAZASI ==================== */
  const OFFLINE_KB = [
    {
      id: "distrofiya",
      keys: [
        "distrofiya", "steatoz", "yog‘li", "yogli", "yo‘lbars", "yolbars",
        "g‘oz jigari", "goz jigari", "amiloid", "kongo", "sudan", "mukoid",
        "fibrinoid", "gialinoz", "faneroz", "gidropik", "ballon"
      ],
      title: "1-mavzu: Distrofiyalar va Gistokimyoviy bo‘yoqlar",
      free:
        "<div class='pm9-ai-card-head'><span>📘 Distrofiyalar (Darslik)</span><span>⚡ Oddiy</span></div>" +
        "<b>Distrofiya</b> — hujayra va to‘qimalarda moddalar almashinuvining buzilishidir.<br>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>4 asosiy mexanizm:</b> Infiltratsiya, dekompozitsiya (faneroz), buzilgan sintez, transformatsiya.</li>" +
          "<li><b>Yog‘li distrofiya:</b> Miokardda «yo‘lbars yuragi», jigarda «g‘oz jigari». <b>Sudan III</b> bilan to‘q sariq-qizil bo‘yaladi.</li>" +
          "<li><b>Amiloidoz:</b> <b>Kongo qizil</b> bilan qutblangan nurda olma-yashil tovlanish beradi.</li>" +
          "<li><b>Qaytar vs Qaytmas:</b> Mukoid bo‘kish qaytar; fibrinoid bo‘kish va gialinoz qaytmas.</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Klinik Tahlil: Distrofiyalar</span><span>Chuqur</span></div>" +
        "<b>1. Patogenez (4 mexanizm):</b> Infiltratsiya (qondan ortiqcha kirish), dekompozitsiya/faneroz (membrana komplekslari parchalanishi — masalan, difteriyada), buzilgan sintez (amiloid/gialin), transformatsiya (uglevoddan yog‘ hosil bo‘lishi).<br>" +
        "<b>2. Makroskopik farqlar:</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>«Yo‘lbars yuragi»:</b> Endokard osti so‘rg‘ichsimon mushaklarda venoz o‘choqli sariq-oq chiziqlar (og‘ir anemiya, gipoksiya).</li>" +
          "<li><b>«G‘oz jigari»:</b> Kattalashgan, chetlari to‘mtoq, yumshoq, sarg‘ish, kesmada pichoqda yog‘ izi qoldiradi.</li>" +
          "<li><b>«Yog‘li buyrak / Sago taloq»:</b> Amiloidozda a’zolar kattalashgan, zich va mumsimon yaltiroq.</li>" +
        "</ul>" +
        "<b>3. Mikroskopiya va Bo‘yoqlar:</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>H&amp;E da yog‘:</b> Spirtda erib ketgani uchun bo‘sh oq vakuollar ko‘rinadi → aniq tasdiqlash uchun muzlatilgan kesmada <b>Sudan III / Oil Red O</b> kerak.</li>" +
          "<li><b>Kongo qizil:</b> Oddiy nurda g‘isht-qizil, qutblangan nurda olma-yashil (apple-green) ikkilanma nur sinishi.</li>" +
        "</ul>" +
        "<div class='pm9-ai-note'>🎯 <b>Imtihon kaliti:</b> Gidropik (vakuol) distrofiya chuqurlashsa «ballon distrofiya»ga va kollikvatsion nekrozga o‘tadi.</div>"
    },
    {
      id: "nekroz",
      keys: [
        "nekroz", "apoptoz", "kariopiknoz", "karioreksis", "kariolizis",
        "kazeoz", "koagulyatsion", "kollikvatsion", "gangrena", "sekvestr",
        "infarkt", "miokard", "ko‘krak", "kokrak", "organizatsiya"
      ],
      title: "2-mavzu: Nekroz, Apoptoz va Infarkt",
      free:
        "<div class='pm9-ai-card-head'><span>📘 Nekroz va Apoptoz</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Yadro bosqichlari (Pi-Re-Li):</b> Kariopiknoz (burishish) → Karioreksis (parchalanish) → Kariolizis (erib ketish).</li>" +
          "<li><b>Koagulyatsion (quruq):</b> Miokard, buyrak, taloq; <i>kazeoz nekroz</i> — silga xos.</li>" +
          "<li><b>Kollikvatsion (ho‘l):</b> Bosh miya ishemik insultida (kulrang yumshash).</li>" +
          "<li><b>Apoptoz:</b> Dasturlashtirilgan yakka hujayra o‘limi, <b>yallig‘lanish bo‘lmaydi</b>.</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Klinik Tahlil: Nekroz, Apoptoz &amp; Infarkt</span><span>Chuqur</span></div>" +
        "<b>1. Mikroskopik ketma-ketlik:</b> Paranekroz → nekrobioz → hujayra o‘limi → autoliz. Yadroda <b>kariopiknoz → karioreksis → kariolizis</b>, sitoplazmada plazmokoagulyatsiya va plazmoliz.<br>" +
        "<b>2. Nekroz vs Apoptoz (Differensial diagnostika):</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Nekroz:</b> Hujayralar guruhi, hujayra shishadi, membrana yoriladi, atrofda kuchli <b>demarkatsion yallig‘lanish</b> bo‘ladi.</li>" +
          "<li><b>Apoptoz:</b> Yakka hujayra, burishadi, membrana butun, apoptotik tanachalar makrofaglar bilan yutiladi, <b>yallig‘lanish YO‘Q</b> (masalan, virusli gepatitda Kaunsilmen tanachalari).</li>" +
        "</ul>" +
        "<b>3. Vaziyatli masala tahlili (O‘tkir miokard infarkti):</b> Koronar aterotromboz → gemorragik hoshiyali oq koagulyatsion nekroz → 24 soatda neytrofil demarkatsiya → 1–2 haftada makrofag rezorbsiya → 6–8 haftada <b>organizatsiya</b> (infarktdan keyingi kardioskleroz).<br>" +
        "<div class='pm9-ai-note'>⚠️ <b>Eng xavfli asoratlar:</b> 3–7 kunlarda miomalyatsiya tufayli yurak devori yorilishi (gemotamponada), o‘tkir yurak yetishmovchiligi, kardiogen shok va tromboemboliya.</div>"
    },
    {
      id: "yalliglanish",
      keys: [
        "yallig", "alteratsiya", "ekssudat", "proliferatsiya", "abssess",
        "flegmona", "empiyema", "krupoz", "difteritik", "fibrinoz",
        "granulema", "pirogov", "langxans", "tukli yurak", "sil", "tuberkul"
      ],
      title: "3-mavzu: Yallig‘lanish (Ekssudativ va Proliferativ)",
      free:
        "<div class='pm9-ai-card-head'><span>📘 Yallig‘lanish (Darslik)</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>3 faza:</b> Alteratsiya → Ekssudatsiya → Proliferatsiya.</li>" +
          "<li><b>Fibrinoz turlari:</b> <i>Krupoz</i> (parda yuzaki, oson ko‘chadi — traxeya, «tukli yurak»); <i>Difteritik</i> (chuqur birikkan, ko‘chirilsa qonaydi — tomoq).</li>" +
          "<li><b>Yiringli turlari:</b> <i>Abssess</i> (chegaralangan), <i>Flegmona</i> (tarqoq), <i>Empiyema</i> (tabiiy bo‘shliqda).</li>" +
          "<li><b>Sil granulemasi:</b> Kazeoz nekroz + epitelioid hujayralar + <b>Pirogov-Langxans</b> gigant hujayralari.</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Klinik Tahlil: Yallig‘lanish</span><span>Chuqur</span></div>" +
        "<b>1. Tomir-hujayra dinamikasi:</b> Qisqa spazm → arterial giperemiya → venoz giperemiya va staz → o‘tkazuvchanlik oshishi (gistamin, bradikinin) → leykotsitlarning chetki turishi, diapedezi, xemotaksisi va fagotsitozi.<br>" +
        "<b>2. Krupoz vs Difteritik farqi (Nima uchun turlicha?):</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Krupoz:</b> Bir qavatli silindrik epiteliy va zich bazal membrana (traxeya, bronx, seroz pardalar) → yuzaki nekroz, parda oson ko‘chadi (xavfi: <b>chin krup</b> — bo‘g‘ilish!).</li>" +
          "<li><b>Difteritik:</b> Ko‘p qavatli yassi epiteliy (tomoq, bodom bezlari, yo‘g‘on ichak) → chuqur nekroz, fibrin chuqur shimiladi, ko‘chirilsa qonaydi va chuqur yara qoldiradi.</li>" +
        "</ul>" +
        "<b>3. O‘tkir vs Surunkali hujayralar:</b> O‘tkir yiringlida — <b>neytrofillar</b>; surunkali proliferativda — <b>limfotsit, makrofag, plazmotsit</b>.<br>" +
        "<div class='pm9-ai-note'>🦷 <b>Stomatologik jihat:</b> Odontogen infeksiya bo‘yin va og‘iz tubi fassial bo‘shliqlariga tarqalib, hayot uchun xavfli <b>Lyudvig flegmonasi</b> va mediastinit berishi mumkin.</div>"
    },
    {
      id: "tromboz",
      keys: [
        "tromb", "embol", "virxov", "zahn", "laxta", "tela", "rekanalizatsiya",
        "paradoksal", "yog‘li embol", "havo embol", "dvs", "ateroskleroz", "pilakcha"
      ],
      title: "4-mavzu: Tromboz, Emboliya va Ateroskleroz",
      free:
        "<div class='pm9-ai-card-head'><span>📘 Tromboz va Emboliya</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Virxov triadasi:</b> (1) Endoteliy shikasti, (2) Qon oqimi sekinlashishi/turbulentlik, (3) Giperkoagulyatsiya.</li>" +
          "<li><b>Tromb vs Laxta:</b> Tromb quruq, mo‘rt, g‘adir-budur va devorga yopishgan; o‘limdan keyingi laxta nam, silliq, elastik va erkin yotadi.</li>" +
          "<li><b>Emboliya turlari:</b> Tromboemboliya (TELA), yog‘li (naysimon suyak sinishi), havo (bo‘yin venasi jarohati), paradoksal (yurak nuqsoni).</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Klinik Tahlil: Tromboz &amp; Emboliya</span><span>Chuqur</span></div>" +
        "<b>1. Tromb turlari va gemodinamik bog‘liqligi:</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Oq tromb:</b> Trombotsit + fibrin, tez oqimli arteriyalarda sekin shakllanadi.</li>" +
          "<li><b>Qizil tromb:</b> Eritrotsitlarga boy, sekin oqimli venalarda tez hosil bo‘ladi.</li>" +
          "<li><b>Aralash (qatlamli) tromb:</b> Bosh (oq) + tana (aralash, <b>Zahn chiziqlari</b>) + dum (qizil — oson uzilib embol beradi!).</li>" +
          "<li><b>Gialin tromb:</b> DVS-sindromda kapillyar va venulalarda.</li>" +
        "</ul>" +
        "<b>2. Oqibatlar:</b> Qulay — aseptik autoliz, organizatsiya va <b>rekanalizatsiya</b>; Noqulay — <b>TELA</b> (pulmo-koronar refleks → to‘satdan o‘lim), septik erish (piemiya).<br>" +
        "<div class='pm9-ai-note'>🩺 <b>Vaziyatli masala kaliti:</b> Operatsiyadan 5 kun o‘tib bemor o‘rnidan turganda to‘satdan hansirash, sianoz va o‘lim → oyoq chuqur venalaridan kelgan <b>TELA</b>.</div>"
    },
    {
      id: "osmalar",
      keys: [
        "o‘sma", "osma", "neoplaziya", "atipizm", "rak", "karsinoma", "sarkoma",
        "metastaz", "in situ", "kaxeksiya", "retsidiv", "ekspansiv", "infiltrativ",
        "adenoma", "papilloma", "adenokarsinoma", "mitoz"
      ],
      title: "5-mavzu: O‘smalar (Neoplaziya)",
      free:
        "<div class='pm9-ai-card-head'><span>📘 O‘smalar (Darslik)</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Xavfsiz o‘sma:</b> Ekspansiv o‘sadi, kapsulali, faqat to‘qima atipizmi bor, <b>metastaz bermaydi</b>.</li>" +
          "<li><b>Xavfli o‘sma:</b> Infiltrativ o‘sadi, to‘qima + <b>hujayra atipizmi</b> bor, metastaz beradi, retsidiv va kaxeksiya chaqiradi.</li>" +
          "<li><b>Rak (Karsinoma):</b> Epiteliydan (birinchi navbatda limfogen metastaz).</li>" +
          "<li><b>Sarkoma:</b> Mezenximadan (birinchi navbatda gematogen metastaz).</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Klinik Tahlil: O‘smalar (Onkomorfologiya)</span><span>Chuqur</span></div>" +
        "<b>1. Xavfli o‘smaning mikroskopik triadasi (Hujayra atipizmi):</b> Hujayra va yadro polimorfizmi, yadro-sitoplazma nisbatining keskin ortishi + giperxromiya, <b>ko‘p va patologik (uch/to‘rt qutbli) mitozlar</b>.<br>" +
        "<b>2. Metastazlanish yo‘llari va klinik misollar:</b>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Limfogen (Rak):</b> Me’da raki → chap o‘mrov usti limfa tuguni (<b>Virxov metastazi</b>).</li>" +
          "<li><b>Gematogen (Sarkoma, buyrak/qalqonsimon bez raki):</b> Darvoza venasi orqali jigarga, kava venasi orqali o‘pkaga.</li>" +
          "<li><b>Implantatsion:</b> Me’da rakining tuxumdonlarga (<b>Krukenberg metastazi</b>) va qorin pardaga tarqalishi.</li>" +
        "</ul>" +
        "<b>3. Carcinoma in situ:</b> Bazal membrana butun, invaziya va metastaz yo‘q → erta aniqlansa to‘liq davolanadi.<br>" +
        "<div class='pm9-ai-note'>🎯 <b>Imtihon farqi:</b> Metaplaziya (bir yetuk to‘qimaning boshqasiga o‘tishi) va displaziya o‘sma oldi holatlardir; og‘ir displaziya in situ rakka chegaradosh.</div>"
    },
    {
      id: "boyoqlar",
      keys: [
        "bo‘yoq", "boyoq", "van-gizon", "van gizon", "perls", "shik", "pas",
        "gemosiderin", "glikogen", "gematoksilin", "eozin", "h&e", "makropreparat", "tavsif"
      ],
      title: "Gistokimyoviy bo‘yoqlar va Preparat tavsifi",
      free:
        "<div class='pm9-ai-card-head'><span>🧪 Asosiy Bo‘yoqlar Jadvali</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>H&amp;E:</b> Yadro — ko‘k-binafsha, sitoplazma/kollagen — pushti.</li>" +
          "<li><b>Sudan III:</b> Neytral yog‘lar — to‘q sariq-qizil.</li>" +
          "<li><b>Kongo qizil:</b> Amiloid — g‘isht-qizil (qutblangan nurda olma-yashil).</li>" +
          "<li><b>Van-Gizon:</b> Kollagen — yorqin qizil, mushak — sariq.</li>" +
          "<li><b>Perls:</b> Gemosiderin (temir) — to‘q ko‘k (Berlin ko‘ki).</li>" +
          "<li><b>ShIK (PAS):</b> Glikogen va mukopolisaxaridlar — malina-qizil.</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Laboratoriya &amp; Makropreparat Algoritmi</span><span>Chuqur</span></div>" +
        "<b>1. Bo‘yoqlar diagnostik ahamiyati:</b><br>" +
        "• <b>Sudan III / Oil Red O:</b> Yog‘li distrofiya (steatoz), ateroskleroz pilakchasi, yog‘li emboliya.<br>" +
        "• <b>Kongo qizil:</b> Birlamchi/ikkilamchi amiloidoz.<br>" +
        "• <b>Van-Gizon / Masson trixromi:</b> Skleroz, sirroz, infarktdan keyingi kardioskleroz.<br>" +
        "• <b>Perls reaksiyasi:</b> O‘pkaning qo‘ng‘ir induratsiyasi (yurak nuqsoni hujayralari — siderofaglar), mahalliy gemosideroz.<br>" +
        "• <b>ShIK (PAS):</b> Qandli diabet nefropatiyasi (glikogen), bazal membrana qalinlashishi, zamburug‘lar.<br>" +
        "<b>2. Og‘zaki imtihonda Makropreparatni tavsiflash 6 qadami:</b> (1) A’zo nomi → (2) O‘lcham/shakl → (3) Yuza/kapsula → (4) Rang/konsistensiya → (5) Kesma manzarasi → (6) Patologik tashxis va asorati."
    },
    {
      id: "adaptatsiya",
      keys: [
        "kompensatsiya", "adaptatsiya", "gipertrofiya", "giperplaziya",
        "atrofiya", "metaplaziya", "regeneratsiya", "displaziya", "skleroz"
      ],
      title: "Kompensator-moslashuv jarayonlari",
      free:
        "<div class='pm9-ai-card-head'><span>📘 Kompensatsiya va Moslashuv</span><span>⚡ Oddiy</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Gipertrofiya:</b> Hujayralar hajmi kattalashishi (masalan, gipertoniyada chap qorincha miokardi).</li>" +
          "<li><b>Giperplaziya:</b> Hujayralar soni ko‘payishi.</li>" +
          "<li><b>Atrofiya:</b> A’zo hajmining tirik paytda kichrayishi va funksiyasi pasayishi.</li>" +
          "<li><b>Metaplaziya:</b> Bir yetuk to‘qimaning boshqa yetuk to‘qimaga aylanishi (masalan, chekuvchilarda bronx epiteliysi).</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PRO Tahlil: Adaptatsiya &amp; Kompensatsiya</span><span>Chuqur</span></div>" +
        "<b>1. Kompensatsiya 3 bosqichi:</b> Shakllanish (avariya) → Mustahkamlanish (nisbiy barqaror) → Tuzilishdan chiqish (dekompensatsiya — yog‘li distrofiya va skleroz rivojlanib, a’zo yetishmovchiligi kelib chiqadi).<br>" +
        "<b>2. Atrofiya turlari:</b> Fiziologik (timus) va patologik (harakatsizlik, bosim — gidronefroz, qon ta’minoti yetishmovchiligi, neyrotrofik). Jigarda va yurakda <i>lipofussin</i> to‘planib <b>qo‘ng‘ir atrofiya</b> beradi.<br>" +
        "<div class='pm9-ai-note'>🎯 <b>Muhim farq:</b> Regeneratsiya — yo‘qotilgan to‘qimani tiklash (restitutsiya — to‘liq; substittusiya — chandiq bilan to‘ldirish).</div>"
    },
    {
      id: "platforma",
      keys: ["70/30", "baho", "nb", "davomat", "xatolar ombori", "pro", "imtihon", "qoida"],
      title: "PathoMaster v3.0 O‘quv va Baholash qoidalari",
      free:
        "<div class='pm9-ai-card-head'><span>ℹ️ Platforma qoidalari</span><span>Yordam</span></div>" +
        "<ul class='pm9-ai-list'>" +
          "<li><b>Ketma-ketlik:</b> Mavzu testidan <b>70%+</b> natija olsangiz keyingi mavzu ochiladi.</li>" +
          "<li><b>Xatolar ombori:</b> Izohlarni o‘qib, qayta testda <b>80%+</b> olsangiz tozalanadi.</li>" +
          "<li><b>Baholash:</b> Fakultetingiz bo‘yicha (masalan, 70% joriy + 30% yakuniy) <b>Profil</b> bo‘limida avtomatik hisoblanadi.</li>" +
          "<li><b>Imtihon rejimi:</b> Imtihon va vaziyatli masala yechishda PathoAI vaqtincha o‘chiriladi, tugagach xatolar tahlili uchun ochiladi.</li>" +
        "</ul>",
      pro:
        "<div class='pm9-ai-card-head'><span>👑 PathoMaster PRO Imkoniyatlari</span><span>PRO</span></div>" +
        "Sizda <b>👑 PRO</b> rejim faol: qisqa imtihon konspektlari, chuqur klinik PathoAI tahlili, kengaytirilgan 3D modellar, shaxsiy kutubxonada <b>10 tagacha fayl (1 GB)</b> va chatda <b>3 tagacha reaksiya</b> imkoniyati ochiq."
    }
  ];

  /* Yuklangan boshqa modullardan (PM_TOPICS / PM_TERMS_GAMES) jonli ma'lumot qidirish */
  function searchLiveAppModules(queryLower) {
    const snippets = [];
    try {
      if (window.PM_TOPICS && Array.isArray(window.PM_TOPICS.topics)) {
        window.PM_TOPICS.topics.forEach(function (t) {
          const hay = (String(t.title || "") + " " + String(t.subtitle || "") + " " + String(t.summary || "")).toLowerCase();
          if (hay.includes(queryLower)) {
            snippets.push("📚 <b>Mavzu topildi:</b> " + U.escapeHtml(t.title) + (t.subtitle ? " — " + U.escapeHtml(t.subtitle) : ""));
          }
        });
      }
      if (window.PM_TERMS_GAMES && typeof window.PM_TERMS_GAMES.getAllTerms === "function") {
        const terms = window.PM_TERMS_GAMES.getAllTerms() || [];
        const matchedTerms = terms.filter(function (item) {
          return String(item.term || "").toLowerCase().includes(queryLower) ||
            String(item.def || "").toLowerCase().includes(queryLower);
        }).slice(0, 2);
        matchedTerms.forEach(function (tm) {
          snippets.push("🧬 <b>" + U.escapeHtml(tm.term) + ":</b> " + U.escapeHtml(tm.def));
        });
      }
    } catch (e) {}
    return snippets;
  }

  /* ==================== 2. PATHOAI DVIGATELI (PROXY / GEMINI / OFLAYN) ==================== */
  PM.getAiQuickPrompts = function () {
    const u = U.getCurrentUser();
    const list = [];
    if (PM.runtime.lastExamResult) {
      list.push("🔍 Oxirgi imtihon / masala xatolarimni tahlil qil");
    }
    if (u.isPro) {
      return list.concat([
        "🏥 Vaziyatli masala: 62 yoshli bemorda o‘tkir ko‘krak og‘rig‘i",
        "🔬 Tromb va o‘limdan keyingi laxta (chuqur tahlil)",
        "🧬 Xavfsiz va xavfli o‘sma (onkomorfologiya)",
        "🔥 Krupoz vs Difteritik yallig‘lanish",
        "🧪 Gistokimyoviy bo‘yoqlar va makropreparat 6 qadami"
      ]);
    }
    return list.concat([
      "📘 Virxov triadasi nima?",
      "📘 Sudan III va Kongo qizil farqi",
      "📘 Nekroz yadro bosqichlari",
      "📘 Abssess va Flegmona farqi",
      "📘 Rak va Sarkoma farqi"
    ]);
  };

  function buildPostExamAnalysisHtml(examData, isPro) {
    const mistakes = Array.isArray(examData.mistakes) ? examData.mistakes : [];
    const title = examData.title || "Oxirgi imtihon / vaziyatli masala";
    const score = examData.score !== undefined ? examData.score + "%" : "";

    let itemsHtml = "";
    if (mistakes.length) {
      itemsHtml =
        "<ul class='pm9-ai-list'>" +
        mistakes.slice(0, 6).map(function (m, i) {
          const qText = typeof m === "string" ? m : (m.question || m.q || m.title || "Savol #" + (i + 1));
          const right = typeof m === "object" && (m.correct || m.answer) ? " — <b>To‘g‘ri:</b> " + U.escapeHtml(m.correct || m.answer) : "";
          const exp = isPro && typeof m === "object" && m.exp ? "<br><span style='opacity:0.85;'>💡 " + U.escapeHtml(m.exp) + "</span>" : "";
          return "<li>" + U.escapeHtml(qText) + right + exp + "</li>";
        }).join("") +
        "</ul>";
    } else {
      itemsHtml = "<p>Ajoyib! Xatolar qayd etilmagan yoki barcha asosiy punktlar to‘g‘ri yechilgan.</p>";
    }

    return (
      "<div class='pm9-ai-card-head'><span>🔍 " + U.escapeHtml(title) + (score ? " (" + U.escapeHtml(score) + ")" : "") + "</span><span>" + (isPro ? "👑 PRO Tahlil" : "⚡ Tahlil") + "</span></div>" +
      itemsHtml +
      "<div class='pm9-ai-note'>📌 <b>Tavsiya:</b> Xato qilingan savollar avtomatik <b>Xatolar ombori</b>ga tushdi. Ularni 80%+ natija bilan tozalab, 3D Atlasda mos preparatni ko‘rib chiqing.</div>"
    );
  }

  PM.askPathoAI = async function (userText, extraCtx) {
    const u = U.getCurrentUser();
    const isPro = Boolean(extraCtx && typeof extraCtx.isPro === "boolean" ? extraCtx.isPro : u.isPro);
    const cleanText = String(userText || "").trim();
    const qLower = cleanText.toLowerCase();

    /* 0. Oxirgi imtihon / vaziyatli masala xatolarini tahlil qilish so'rovi */
    if (
      PM.runtime.lastExamResult &&
      (qLower.includes("oxirgi") || qLower.includes("xatolarimni") || qLower.includes("imtihon tahlil"))
    ) {
      await new Promise(function (r) { setTimeout(r, 320); });
      return buildPostExamAnalysisHtml(PM.runtime.lastExamResult, isPro);
    }

    const sysPrompt = isPro
      ? "Sen PathoMaster v3.0 platformasining PRO PathoAI patologik anatomiya mentorisan. O‘zbek tilida chuqur klinik tahlil: patogenez, makroskopiya, mikroskopiya, differensial diagnostika va imtihon kalitlarini aniq struktura bilan ber."
      : "Sen PathoMaster v3.0 platformasining Oddiy rejimdagi PathoAI yordamchisisisan. O‘zbek tilida darslik va mavzular doirasida lo‘nda, aniq va tushunarli javob ber.";

    /* 1. Cloudflare Worker Proxy (kelajakda backend ulansa) */
    const workerUrl = (PM.aiConfig && PM.aiConfig.workerUrl || "").trim();
    if (workerUrl) {
      try {
        const res = await fetch(workerUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: cleanText,
            systemPrompt: sysPrompt,
            mode: isPro ? "pro" : "free",
            model: PM.aiConfig.model || "gemini-2.5-flash",
            user: { faculty: u.faculty, course: u.course, group: u.group }
          })
        });
        if (res.ok) {
          const data = await res.json();
          const out = data.reply || data.text || data.output || "";
          if (out) {
            return (
              "<div class='pm9-ai-card-head'><span>🤖 PathoAI (Cloud)</span><span>" +
              (isPro ? "👑 PRO" : "⚡ Oddiy") +
              "</span></div>" +
              U.escapeHtml(out).replace(/\n/g, "<br>")
            );
          }
        }
      } catch (err) {
        /* Fallback to next provider */
      }
    }

    /* 2. To'g'ridan-to'g'ri Gemini API (agar admin kalit kiritgan bo'lsa) */
    const apiKey = (PM.aiConfig && PM.aiConfig.geminiApiKey || "").trim();
    if (apiKey.length > 10) {
      try {
        const model = PM.aiConfig.model || "gemini-2.5-flash";
        const resp = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" +
            encodeURIComponent(model) +
            ":generateContent?key=" +
            encodeURIComponent(apiKey),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: sysPrompt + "\n\nTalaba savoli: " + cleanText }] }]
            })
          }
        );
        if (resp.ok) {
          const json = await resp.json();
          const txt =
            json &&
            json.candidates &&
            json.candidates[0] &&
            json.candidates[0].content &&
            json.candidates[0].content.parts &&
            json.candidates[0].content.parts[0] &&
            json.candidates[0].content.parts[0].text;
          if (txt) {
            return (
              "<div class='pm9-ai-card-head'><span>✨ Gemini PathoAI</span><span>" +
              (isPro ? "👑 PRO" : "⚡ Oddiy") +
              "</span></div>" +
              U.escapeHtml(txt).replace(/\n/g, "<br>")
            );
          }
        }
      } catch (err) {
        /* Fallback to offline KB */
      }
    }

    /* 3. Boy Oflayn Patologik Anatomiya Bilimlar Bazasi + Jonli Modullar */
    await new Promise(function (r) { setTimeout(r, 380); });

    let bestMatch = null;
    let bestScore = 0;
    OFFLINE_KB.forEach(function (entry) {
      let score = 0;
      entry.keys.forEach(function (k) {
        if (qLower.includes(k)) score += k.length > 5 ? 2 : 1;
      });
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    });

    const liveHits = qLower.length >= 3 ? searchLiveAppModules(qLower) : [];

    if (bestMatch) {
      let html = isPro ? bestMatch.pro : bestMatch.free;
      if (liveHits.length) {
        html += "<div class='pm9-ai-note'>" + liveHits.join("<br>") + "</div>";
      }
      return html;
    }

    if (liveHits.length) {
      return (
        "<div class='pm9-ai-card-head'><span>📚 Platforma bazasidan topildi</span><span>" +
        (isPro ? "👑 PRO" : "⚡ Oddiy") +
        "</span></div>" +
        liveHits.join("<br><br>")
      );
    }

    return isPro
      ? "<div class='pm9-ai-card-head'><span>👑 PathoAI PRO</span><span>Klinik rejim</span></div>" +
          "Savolingiz qabul qilindi: <i>«" + U.escapeHtml(cleanText) + "»</i>.<br>" +
          "Aniq patogenez, makro/mikro va vaziyatli masala tahlili uchun mavzu kalit so‘zini yozing: " +
          "<b>Distrofiya, Nekroz, Apoptoz, Yallig‘lanish, Tromboz, Emboliya, Infarkt, O‘smalar, Bo‘yoqlar</b> yoki pastdagi tezkor tugmalardan birini bosing."
      : "<div class='pm9-ai-card-head'><span>🤖 PathoAI</span><span>⚡ Oddiy rejim</span></div>" +
          "Darslik bo‘yicha tezkor javob olish uchun <b>Distrofiya, Nekroz, Yallig‘lanish, Tromboz, O‘smalar</b> yoki <b>bo‘yoqlar</b> (Sudan III, Kongo qizil, Van-Gizon, Perls) haqida so‘rang.<br>" +
          "<div class='pm9-ai-note'>👑 Chuqur klinik tahlil va vaziyatli masalalar yechimi <b>PRO</b> rejimda ochiladi.</div>";
  };

  PM.handleAiPrompt = async function (rawText) {
    if (PM.runtime.examLocked) {
      U.toast("🔒 Imtihon vaqtida PathoAI o‘chirilgan!");
      return;
    }
    if (PM.runtime.aiBusy) return;
    PM.runtime.aiBusy = true;

    const u = U.getCurrentUser();
    const typingId = "ai_typing_" + Date.now();
    PM.addMessage(
      "ai",
      {
        id: typingId,
        senderId: "patho_ai",
        sender: u.isPro ? "PathoAI 👑 PRO" : "PathoAI",
        role: "ai",
        text: u.isPro
          ? "<i>👑 PRO klinik tahlil tayyorlanmoqda...</i>"
          : "<i>🤖 Darslik asosida javob tayyorlanmoqda...</i>",
        time: "..."
      },
      { skipCloud: true, silentUnread: true }
    );
    PM.renderRoomMessages();

    try {
      const replyHtml = await PM.askPathoAI(rawText, { isPro: u.isPro });
      PM.store.messages.ai = (PM.store.messages.ai || []).filter(function (m) {
        return m.id !== typingId;
      });
      PM.addMessage(
        "ai",
        {
          senderId: "patho_ai",
          sender: u.isPro ? "PathoAI 👑 PRO" : "PathoAI",
          role: "ai",
          text: replyHtml,
          time: U.nowTime()
        },
        { skipCloud: true, silentUnread: true }
      );
    } finally {
      PM.runtime.aiBusy = false;
      PM.renderRoomMessages();
    }
  };

  /* ==================== 3. SUZUVCHI ORB (PathoAI + DAM OLISH) ==================== */
  let orbMenuOpen = false;

  function ensureOrbDOM() {
    const overlaysRoot = document.getElementById("pm-overlays-root") || document.body;

    if (!document.getElementById("pm9-orb-backdrop")) {
      const bd = document.createElement("div");
      bd.id = "pm9-orb-backdrop";
      bd.className = "pm9-orb-backdrop";
      bd.addEventListener("click", function () {
        toggleOrbMenu(false);
      });
      overlaysRoot.appendChild(bd);
    }

    if (!document.getElementById("pm9-orb-menu")) {
      const menu = document.createElement("div");
      menu.id = "pm9-orb-menu";
      menu.className = "pm9-orb-menu";
      menu.innerHTML =
        '<button type="button" class="pm9-orb-item" id="pm9-orb-ai-btn">' +
          '<div class="pm9-orb-circle ai">🤖</div>' +
          '<span>PathoAI</span>' +
          '<small id="pm9-orb-ai-sub">AI yordamchi</small>' +
        '</button>' +
        '<button type="button" class="pm9-orb-item" id="pm9-orb-relax-btn">' +
          '<div class="pm9-orb-circle relax">🌿</div>' +
          '<span>Dam olish</span>' +
          '<small>Nafas &amp; musiqa</small>' +
        '</button>';
      overlaysRoot.appendChild(menu);

      document.getElementById("pm9-orb-ai-btn").addEventListener("click", function () {
        toggleOrbMenu(false);
        PM.openAI();
      });
      document.getElementById("pm9-orb-relax-btn").addEventListener("click", function () {
        toggleOrbMenu(false);
        PM.openRelax();
      });
    }

    if (!document.getElementById("pm9-orb-root")) {
      const root = document.createElement("div");
      root.id = "pm9-orb-root";
      root.className = "pm9-orb-root";
      root.innerHTML =
        '<button type="button" class="pm9-orb-btn" id="pm9-orb-btn" title="PathoAI va Dam olish" aria-label="PathoAI va Dam olish">' +
          '<span id="pm9-orb-ico">✨</span>' +
          '<span class="pm9-orb-badge" id="pm9-orb-unread">0</span>' +
        '</button>';
      overlaysRoot.appendChild(root);

      bindOrbTouchDragAndTap(root, document.getElementById("pm9-orb-btn"));
    }

    refreshOrbStateUI();
  }

  /* Telefon va Redmi Pad 2 planshet uchun silliq drag + tap boshqaruvi */
  function bindOrbTouchDragAndTap(root, btn) {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startBottom = 86;
    let startRight = 16;

    btn.addEventListener("pointerdown", function (e) {
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = root.getBoundingClientRect();
      startRight = Math.max(12, window.innerWidth - rect.right);
      startBottom = Math.max(20, window.innerHeight - rect.bottom);
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    });

    btn.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      if (!moved) return;

      const nextRight = Math.max(10, Math.min(window.innerWidth - 68, startRight - dx));
      const nextBottom = Math.max(20, Math.min(window.innerHeight - 86, startBottom - dy));
      root.style.right = nextRight + "px";
      root.style.bottom = nextBottom + "px";

      const menu = document.getElementById("pm9-orb-menu");
      if (menu) {
        menu.style.right = Math.max(10, Math.min(window.innerWidth - 220, nextRight)) + "px";
        menu.style.bottom = Math.min(window.innerHeight - 160, nextBottom + 66) + "px";
      }
    });

    btn.addEventListener("pointerup", function () {
      if (!dragging) return;
      dragging = false;
      if (!moved) {
        toggleOrbMenu();
      }
    });

    btn.addEventListener("pointercancel", function () {
      dragging = false;
    });
  }

  function toggleOrbMenu(force) {
    const bd = document.getElementById("pm9-orb-backdrop");
    const menu = document.getElementById("pm9-orb-menu");
    if (!bd || !menu) return;
    orbMenuOpen = typeof force === "boolean" ? force : !orbMenuOpen;
    if (orbMenuOpen) refreshOrbStateUI();
    bd.classList.toggle("open", orbMenuOpen);
    menu.classList.toggle("open", orbMenuOpen);
  }

  function refreshOrbStateUI() {
    const btn = document.getElementById("pm9-orb-btn");
    const ico = document.getElementById("pm9-orb-ico");
    const aiBtn = document.getElementById("pm9-orb-ai-btn");
    const aiSub = document.getElementById("pm9-orb-ai-sub");
    const locked = Boolean(PM.runtime.examLocked);

    if (btn) btn.classList.toggle("exam-locked", locked);
    if (ico) ico.textContent = locked ? "🌿" : "✨";
    if (aiBtn) aiBtn.classList.toggle("disabled", locked);
    if (aiSub) {
      aiSub.textContent = locked
        ? "🔒 Imtihon vaqtida o‘chirilgan"
        : U.getCurrentUser().isPro
        ? "👑 PRO tahlil"
        : "Darslik AI";
    }
    PM.syncUnreadBadges();
  }

  PM.updateOrbVisibility = function () {
    const root = document.getElementById("pm9-orb-root");
    if (!root) return;
    const roomOpen = Boolean(PM.runtime.activeRoomId);
    const authVisible = Boolean(
      document.querySelector("#auth-screen.active, #view-auth.active, .pm-auth-screen.active")
    );
    const shouldHide = roomOpen || authVisible;
    root.classList.toggle("hidden", shouldHide);
    if (shouldHide) toggleOrbMenu(false);
  };

  /* ==================== 4. IMTIHON REJIMI QULFI (pm:examModeChanged) ==================== */
  PM.setExamLock = function (active, detail) {
    const info = detail || {};
    const wasLocked = PM.runtime.examLocked;
    PM.runtime.examLocked = Boolean(active);
    PM.runtime.examReason = info.reason || "Imtihon / vaziyatli masala rejimi";

    if (PM.runtime.examLocked) {
      if (PM.runtime.activeRoomId === "ai") {
        PM.closeRoom();
      }
      toggleOrbMenu(false);
      if (!wasLocked) {
        U.toast("🔒 Imtihon vaqtida PathoAI o‘chirilgan (Dam olish ochiq)");
      }
    } else if (wasLocked) {
      if (info.mistakes || info.summary || info.score !== undefined) {
        PM.runtime.lastExamResult = {
          title: info.title || "Imtihon / Vaziyatli masala",
          score: info.score,
          mistakes: info.mistakes || [],
          summary: info.summary || ""
        };
        PM.addMessage(
          "ai",
          {
            senderId: "patho_ai",
            sender: "PathoAI",
            role: "ai",
            text:
              "🔓 <b>Imtihon / vaziyatli masala yakunlandi!</b><br>" +
              "Endi PathoAI qayta faol. Xatolaringizni tahlil qilish uchun pastdagi <b>«🔍 Oxirgi imtihon / masala xatolarimni tahlil qil»</b> tugmasini bosing.",
            time: U.nowTime()
          },
          { skipCloud: true }
        );
        U.toast("🔓 PathoAI ochildi — endi xatolarni tahlil qilishingiz mumkin!");
      } else {
        U.toast("🔓 PathoAI qayta faollashtirildi");
      }
    }

    refreshOrbStateUI();
    if (typeof PM.renderChatView === "function") PM.renderChatView();
    if (PM.runtime.activeRoomId === "ai") {
      PM.renderRoomQuickStrip();
      PM.renderRoomComposer();
    }
  };

  PM.analyzeExamMistakes = function (resultData) {
    PM.setExamLock(false, resultData || {});
    PM.openAI("🔍 Oxirgi imtihon / masala xatolarimni tahlil qil");
  };

  /* ==================== 5. ADMIN UCHUN AI API / WORKER SOZLAMALARI MODALI ==================== */
  PM.openAiSettingsModal = function () {
    const modalsRoot = document.getElementById("pm-modals-root") || document.body;
    let mod = document.getElementById("pm9-ai-cfg-modal");
    if (!mod) {
      mod = document.createElement("div");
      mod.id = "pm9-ai-cfg-modal";
      mod.className = "pm9-modal";
      mod.innerHTML =
        '<div class="pm9-modal-box">' +
          '<div class="pm9-modal-head">' +
            '<h3>⚙️ PathoAI API &amp; Proxy Sozlamalari</h3>' +
            '<button type="button" class="pm9-icon-btn" id="pm9-aicfg-close">✕</button>' +
          '</div>' +
          '<p style="font-size:12px; color:var(--pm9-muted); margin-bottom:12px; line-height:1.45;">' +
            'Cloudflare Worker proxy yoki Gemini API kaliti kiritilsa jonli AI ishlaydi. Bo‘sh qoldirilsa oflayn patologik anatomiya bilimlar bazasi ishlaydi.' +
          '</p>' +
          '<div class="pm9-field">' +
            '<label>Cloudflare Worker Proxy URL (tavsiya etiladi)</label>' +
            '<input type="url" id="pm9-cfg-worker" placeholder="https://patho-ai.your-domain.workers.dev/chat">' +
          '</div>' +
          '<div class="pm9-field">' +
            '<label>Gemini API Key (ixtiyoriy, test uchun)</label>' +
            '<input type="password" id="pm9-cfg-key" placeholder="AIza...">' +
          '</div>' +
          '<div class="pm9-field">' +
            '<label>Model</label>' +
            '<select id="pm9-cfg-model">' +
              '<option value="gemini-2.5-flash">gemini-2.5-flash (Tezkor)</option>' +
              '<option value="gemini-2.5-pro">gemini-2.5-pro (Chuqur klinik)</option>' +
            '</select>' +
          '</div>' +
          '<div style="display:flex; gap:8px; margin-top:10px;">' +
            '<button type="button" class="pm9-pill-btn danger" id="pm9-cfg-clear-hist" style="flex:1; min-height:42px;">🗑️ AI tarixni tozalash</button>' +
            '<button type="button" class="pm9-pill-btn primary" id="pm9-cfg-save" style="flex:1; min-height:42px;">💾 Saqlash</button>' +
          '</div>' +
        '</div>';
      modalsRoot.appendChild(mod);

      mod.addEventListener("click", function (e) {
        if (e.target === mod) mod.classList.remove("open");
      });
      document.getElementById("pm9-aicfg-close").addEventListener("click", function () {
        mod.classList.remove("open");
      });
      document.getElementById("pm9-cfg-save").addEventListener("click", function () {
        PM.saveAiConfig({
          workerUrl: (document.getElementById("pm9-cfg-worker").value || "").trim(),
          geminiApiKey: (document.getElementById("pm9-cfg-key").value || "").trim(),
          model: document.getElementById("pm9-cfg-model").value || "gemini-2.5-flash"
        });
        mod.classList.remove("open");
        U.toast("✅ PathoAI sozlamalari saqlandi!");
      });
      document.getElementById("pm9-cfg-clear-hist").addEventListener("click", function () {
        PM.store.messages.ai = (PM.store.messages.ai || []).slice(0, 1);
        PM.saveStore();
        if (PM.runtime.activeRoomId === "ai") PM.renderRoomMessages();
        mod.classList.remove("open");
        U.toast("🗑️ PathoAI suhbat tarixi tozalandi");
      });
    }

    document.getElementById("pm9-cfg-worker").value = PM.aiConfig.workerUrl || "";
    document.getElementById("pm9-cfg-key").value = PM.aiConfig.geminiApiKey || "";
    document.getElementById("pm9-cfg-model").value = PM.aiConfig.model || "gemini-2.5-flash";
    mod.classList.add("open");
  };

  /* ==================== 6. OMMAVIY API & HODISALAR ==================== */
  PM.openAI = function (prefillPrompt) {
    if (PM.runtime.examLocked) {
      U.toast("🔒 Imtihon vaqtida PathoAI o‘chirilgan!");
      return;
    }
    PM.openRoom("ai");
    if (prefillPrompt) {
      const inp = document.getElementById("pm9-msg-inp");
      if (inp) {
        inp.value = prefillPrompt;
        PM.sendActiveRoomMessage();
      }
    }
  };

  PM.openChat = function (roomId) {
    if (roomId) {
      PM.openRoom(roomId);
      return;
    }
    if (window.PM_APP && typeof window.PM_APP.switchTab === "function") {
      window.PM_APP.switchTab("chat");
    }
    PM.renderChatView();
  };

  PM.openRelax = function () {
    if (window.PM_RELAX && typeof window.PM_RELAX.open === "function") {
      window.PM_RELAX.open();
      return;
    }
    window.dispatchEvent(new CustomEvent("pm:openModule", { detail: { module: "relax" } }));
    U.toast("🌿 Dam olish oynasi ochilmoqda...");
  };

  PM.refresh = function () {
    refreshOrbStateUI();
    PM.updateOrbVisibility();
    if (typeof PM.renderChatView === "function") PM.renderChatView();
    if (PM.runtime.activeRoomId) {
      PM.renderRoomMessages();
      PM.renderRoomQuickStrip();
      PM.renderRoomComposer();
    }
  };

  PM.init = function () {
    if (PM.runtime.initialized) {
      PM.refresh();
      return;
    }
    PM.runtime.initialized = true;
    ensureOrbDOM();
    PM.updateOrbVisibility();

    /* Supabase real-vaqt ulanishi (fon rejimida, xato bersa localStorage ishlayveradi) */
    if (PM.cloud && typeof PM.cloud.connect === "function") {
      PM.cloud.connect().then(function () {
        PM.refresh();
      });
    }
  };

  /* Platforma hodisalarini tinglash */
  window.addEventListener("pm:examModeChanged", function (e) {
    const detail = (e && e.detail) || {};
    PM.setExamLock(Boolean(detail.active), detail);
  });

  window.addEventListener("pm:tabChanged", function () {
    PM.updateOrbVisibility();
  });

  window.addEventListener("pm:userChanged", function () {
    PM.refresh();
  });

  window.addEventListener("pm:planChanged", function () {
    PM.refresh();
  });

  window.addEventListener("pm:ready", function () {
    PM.init();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      PM.init();
    });
  } else {
    PM.init();
  }
})();
