/**
 * PathoMaster v3.0 — 3.3-qism: Admin Mavzu Konstruktori, Smart Copy, AI Avto-to'ldirish va Ustoz Qo'shimchasi
 * Fayl: js/03-topics-admin-tools.js
 * Bog'lanishlar:
 *  - window.PM_TOPICS.registerExtension('openAdminCreator', ...)
 *  - window.PM_TOPICS.registerExtension('openTeacherSupplementModal', ...)
 *  - Konteyner: #pm-modals-root
 */
(function (window, document) {
  'use strict';

  /* ==================== 1. USLUBLAR ==================== */
  function injectAdminToolsStyles() {
    if (document.getElementById('pm-topics-admin-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-topics-admin-styles';
    style.textContent = `
      .pma-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 95;
        background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(5px);
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      @media (min-width: 640px) {
        .pma-modal-backdrop { align-items: center; padding: 18px; }
      }
      .pma-modal-box {
        width: 100%;
        max-width: 580px;
        max-height: 90vh;
        overflow-y: auto;
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 28px 28px 0 0;
        padding: 18px 18px 26px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.35);
      }
      @media (min-width: 640px) {
        .pma-modal-box { border-radius: 26px; }
      }
      .pma-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 14px;
      }
      .pma-head h3 { font-size: 16.5px; font-weight: 900; margin: 0; }
      .pma-close {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        font-weight: 900;
        cursor: pointer;
      }
      .pma-field { margin-bottom: 12px; }
      .pma-field label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        font-weight: 800;
        color: var(--muted, #64748B);
        margin-bottom: 5px;
      }
      .pma-field input, .pma-field select, .pma-field textarea {
        width: 100%;
        padding: 11px 13px;
        border-radius: 14px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 600;
        outline: none;
        font-family: inherit;
      }
      .pma-field input:focus, .pma-field select:focus, .pma-field textarea:focus {
        border-color: var(--primary, #2563EB);
        background: var(--card, #FFFFFF);
      }
      .pma-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .pma-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }

      /* Smart Copy Banner */
      .pma-smart-box {
        background: linear-gradient(145deg, rgba(37, 99, 235, 0.1), rgba(124, 58, 237, 0.1));
        border: 1.5px solid rgba(37, 99, 235, 0.35);
        border-radius: 18px;
        padding: 12px 13px;
        margin-bottom: 12px;
      }
      .pma-smart-item {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 13px;
        padding: 10px 11px;
        margin-top: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }

      /* AI Autofill Box */
      .pma-ai-box {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.1));
        border: 1.5px solid rgba(16, 185, 129, 0.38);
        border-radius: 18px;
        padding: 12px 14px;
        margin-bottom: 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
      .pma-mini-btn {
        padding: 7px 12px;
        border-radius: 11px;
        border: none;
        background: linear-gradient(135deg, #059669, #10B981);
        color: #FFFFFF;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .pma-mini-btn.blue {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
      }
      .pma-mini-btn.soft {
        background: var(--card-soft, #F8FAFC);
        color: var(--primary, #2563EB);
        border: 1px solid var(--border, #E2E8F0);
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== 2. SMART COPY UCHUN FAKULTETLARARO NAMUNA BAZA ==================== */
  const CROSS_FACULTY_CATALOG = [
    {
      id: 'cat_inflamm',
      faculty: 'Davolash ishi',
      course: '2',
      order: 4,
      icon: '🔥',
      title: 'Yallig‘lanish (Ekssudativ va Proliferativ)',
      subtitle: 'Alteratsiya, ekssudatsiya, proliferatsiya, krupoz va difteritik shakllar',
      keywords: ['yallig', 'ekssudat', 'proliferat', 'abssess', 'flegmona', 'granulema'],
      fullLectureHtml: `
        <h4>1. Yallig‘lanishning 3 fazasi</h4>
        <p><b>Yallig‘lanish</b> — shikastlanishga nisbatan organizmning murakkab tomir-mezenximal himoya reaksiyasidir: <b>Alteratsiya</b>, <b>Ekssudatsiya</b> va <b>Proliferatsiya</b>.</p>
        <h4>2. Ekssudativ yallig‘lanish shakllari</h4>
        <ul>
          <li><b>Seroz:</b> shaffof, oqsilga kam suyuqlik (plevrit, kuyish pufakchasi).</li>
          <li><b>Fibrinoz:</b> <i>krupoz</i> (parda yuzaki, oson ko‘chadi) va <i>difteritik</i> (chuqur birikkan, ko‘chirilsa qonaydi).</li>
          <li><b>Yiringli:</b> <i>abssess</i> (chegaralangan), <i>flegmona</i> (tarqoq), <i>empiyema</i> (tabiiy bo‘shliqda).</li>
        </ul>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • QISQA KONSPEKT</span>
        <ul>
          <li><b>3 faza:</b> Alteratsiya → Ekssudatsiya → Proliferatsiya.</li>
          <li><b>Krupoz vs Difteritik:</b> Krupoz — oson ko‘chadi; Difteritik — chuqur nekroz, qonaydi.</li>
          <li><b>Yiringli turlar:</b> Abssess (kapsulali), Flegmona (diffuz), Empiyema (bo‘shliqda).</li>
        </ul>
      `,
      independentStudy: {
        title: 'Mustaqil ish: Yallig‘lanish shakllari',
        deadline: 'Keyingi amaliy mashg‘ulotgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_y1', text: 'Krupoz va difteritik yallig‘lanishning 4 ta farqini jadvalga tushiring.' },
          { id: 'ind_y2', text: 'Abssess, flegmona va empiyemaga klinik misollar keltiring.' }
        ]
      },
      cases: [
        {
          id: 'case_yallig_1',
          title: 'Klinik holat: Og‘iz tubi flegmonasi (Lyudvig anginasi)',
          patient: '31 yoshli bemor, pastki aql tishi yiringli periodontitidan 4 kun o‘tgach',
          difficulty: 'O‘rta',
          proOnly: false,
          scenario: 'Bemorda jag‘ osti sohasida tez tarqaluvchi, chegarasiz, qattiq og‘riqli shish, yutish va nafas olish qiyinlashishi, harorat 39°C kuzatildi.',
          question: 'Yiringli yallig‘lanishning qaysi shakli rivojlangan?',
          options: ['Flegmona (chegarasiz diffuz yiringli)', 'Abssess (chegaralangan)', 'Empiyema', 'Seroz shish'],
          correctIndex: 0,
          analysis: 'Yiringli ekssudatning biriktiruvchi to‘qima va mushakaro bo‘shliqlarga chegarasiz tarqalishi flegmona deyiladi.'
        }
      ]
    },
    {
      id: 'cat_tumors',
      faculty: 'Davolash ishi',
      course: '3',
      order: 5,
      icon: '🔬',
      title: 'O‘smalar (Neoplaziya, Atipizm va Metastaz)',
      subtitle: 'Xavfsiz va xavfli o‘smalar farqi, karsinoma va sarkoma',
      keywords: ['osma', 'o‘sma', 'neoplaz', 'rak', 'karsinoma', 'sarkoma', 'metastaz', 'atipizm'],
      fullLectureHtml: `
        <h4>1. O‘sma tuzilishi va Atipizm</h4>
        <p>Har qanday o‘sma <b>parenxima</b> va <b>stroma</b>dan iborat. Xavfsiz o‘smalarda faqat <b>to‘qima atipizmi</b>, xavfli o‘smalarda esa ham to‘qima, ham <b>hujayra atipizmi</b> (polimorfizm, giperxromiya, patologik mitozlar) kuzatiladi.</p>
        <h4>2. Xavfsiz va Xavfli o‘smalar</h4>
        <ul>
          <li><b>Xavfsiz:</b> ekspansiv o‘sadi, kapsulali, metastaz bermaydi.</li>
          <li><b>Xavfli:</b> infiltrativ o‘sadi, metastaz beradi (<i>rak</i> — limfogen, <i>sarkoma</i> — gematogen).</li>
        </ul>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • QISQA KONSPEKT</span>
        <ul>
          <li><b>Rak (Karsinoma):</b> Epiteliy → birinchi navbatda limfogen metastaz.</li>
          <li><b>Sarkoma:</b> Mezenxima → birinchi navbatda gematogen metastaz.</li>
          <li><b>Carcinoma in situ:</b> Bazal membranani yorib o‘tmagan boshlang‘ich rak.</li>
        </ul>
      `,
      independentStudy: {
        title: 'Mustaqil ish: Xavfsiz va xavfli o‘smalar',
        deadline: 'Keyingi amaliy mashg‘ulotgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_o1', text: 'Xavfsiz va xavfli o‘smalarning 6 ta asosiy farqini jadval qiling.' }
        ]
      },
      cases: []
    },
    {
      id: 'cat_dystrophy',
      faculty: 'Pediatriya',
      course: '2',
      order: 2,
      icon: '🧬',
      title: 'Parenximatoz va Mezenximal Distrofiyalar',
      subtitle: 'Yog‘li distrofiya, amiloidoz, gialinoz va gistokimyoviy bo‘yoqlar',
      keywords: ['distrofiya', 'steatoz', 'amiloid', 'gialin', 'sudan', 'kongo'],
      fullLectureHtml: `
        <h4>1. Distrofiya mexanizmlari</h4>
        <p>Distrofiyalar 4 mexanizm orqali rivojlanadi: <b>infiltratsiya</b>, <b>dekompozitsiya (faneroz)</b>, <b>buzilgan sintez</b> va <b>transformatsiya</b>.</p>
        <h4>2. Asosiy bo‘yoqlar</h4>
        <ul>
          <li><b>Sudan III:</b> neytral yog‘lar (steatoz — «yo‘lbars yuragi», «g‘oz jigari»).</li>
          <li><b>Kongo qizil:</b> amiloidoz (qutblangan nurda olma-yashil tovlanish).</li>
        </ul>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • QISQA KONSPEKT</span>
        <ul>
          <li><b>Mukoid bo‘kish:</b> qaytar; <b>Fibrinoid bo‘kish:</b> qaytmas.</li>
          <li><b>Sudan III</b> = yog‘; <b>Kongo qizil</b> = amiloid.</li>
        </ul>
      `,
      independentStudy: {
        title: 'Mustaqil ish: Distrofiyalar diagnostikasi',
        deadline: 'Keyingi darsgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_d1', text: '«Yo‘lbars yuragi» va «G‘oz jigari» makroskopik belgilarini yozing.' }
        ]
      },
      cases: []
    }
  ];

  /* ==================== 3. YORDAMCHILAR ==================== */
  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function notify(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === 'function') {
      window.showToast(msg);
    }
  }

  function getModalRoot() {
    return document.getElementById('pm-modals-root') || document.body;
  }

  function closeModalById(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  /* ==================== 4. SMART COPY QIDIRUVI ==================== */
  function findSimilarTopics(queryText) {
    const q = (queryText || '').trim().toLowerCase();
    if (q.length < 3) return [];

    const words = q.split(/\s+/).filter(w => w.length >= 3);
    const results = [];
    const seenTitles = new Set();

    // 1. Boshqa fakultet/kurs katalogidan qidirish
    CROSS_FACULTY_CATALOG.forEach(item => {
      const hay = (item.title + ' ' + item.subtitle + ' ' + (item.keywords || []).join(' ')).toLowerCase();
      const matched = words.some(w => hay.includes(w));
      if (matched && !seenTitles.has(item.title)) {
        seenTitles.add(item.title);
        results.push(item);
      }
    });

    // 2. Mavjud PM_TOPICS ro'yxatidan qidirish
    if (window.PM_TOPICS && typeof window.PM_TOPICS.getTopics === 'function') {
      window.PM_TOPICS.getTopics().forEach(t => {
        const hay = (t.title + ' ' + (t.subtitle || '')).toLowerCase();
        const matched = words.some(w => hay.includes(w));
        if (matched && !seenTitles.has(t.title)) {
          seenTitles.add(t.title);
          results.push(t);
        }
      });
    }

    return results.slice(0, 3);
  }

  /* ==================== 5. KUTUBXONA ASOSIDA AI AVTO-TO'LDIRISH ==================== */
  function generateAiLibraryDraft(title, faculty) {
    const cleanTitle = (title || 'Patologik jarayon').trim();
    const low = cleanTitle.toLowerCase();

    // Katalogda aniq moslik bo'lsa, boy kontentni qaytaradi
    const match = findSimilarTopics(cleanTitle)[0];
    if (match && match.fullLectureHtml && match.fullLectureHtml.length > 120) {
      return {
        subtitle: match.subtitle || `${cleanTitle} — etiologiya, patogenez va morfologiya`,
        fullLectureHtml: match.fullLectureHtml,
        proSummaryHtml: match.proSummaryHtml,
        independentTasks: (match.independentStudy?.tasks || []).map(x => x.text),
        cases: match.cases || []
      };
    }

    // Umumiy Abdullaxo'jayeva darsligi shabloni asosida avto-to'ldirish
    return {
      subtitle: `${cleanTitle} — etiologiya, patogenez, makro- va mikroskopik belgilar (${faculty || 'Umumiy'})`,
      fullLectureHtml: `
        <h4>1. ${escapeHtml(cleanTitle)} — ta’rif va etiologiya</h4>
        <p><b>${escapeHtml(cleanTitle)}</b> (M.S. Abdullaxo‘jayeva darsligi asosida AI tomonidan shakllantirildi) — to‘qima va a’zolarda moddalar almashinuvi, qon aylanishi yoki hujayra tuzilishining buzilishi bilan kechuvchi asosiy patologik jarayonlardan biridir.</p>
        <h4>2. Makroskopik va mikroskopik ko‘rinishi</h4>
        <ul>
          <li><b>Makroskopik:</b> a’zoning o‘lchami, rangi, konsistensiyasi va kesma yuzasidagi o‘zgarishlar.</li>
          <li><b>Mikroskopik:</b> Gematoksilin-eozin (H&E) hamda maxsus gistokimyoviy bo‘yoqlarda hujayra yadrosi va sitoplazmasidagi tipik belgilar.</li>
        </ul>
        <h4>3. Klinik ahamiyati va oqibatlari</h4>
        <p>Jarayonning qulay (tiklanish, organizatsiya) va noqulay (nekroz, a’zo yetishmovchiligi) oqibatlari klinik amaliyotda tashxis qo‘yishda hal qiluvchi ahamiyatga ega.</p>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • AI QISQA KONSPEKT</span>
        <h4>⚡ ${escapeHtml(cleanTitle)} — Imtihon kalitlari</h4>
        <ul>
          <li><b>Asosiy mexanizm:</b> patogenetik zanjir va yetakchi morfologik belgi.</li>
          <li><b>Diagnostika:</b> makropreparat + mikroskopiya (H&E / maxsus bo‘yoq).</li>
          <li><b>Oqibat:</b> o‘z vaqtida davolansa qaytar, aks holda qaytmas asorat beradi.</li>
        </ul>
      `,
      independentTasks: [
        `${cleanTitle} mavzusi bo‘yicha makro- va mikroskopik belgilarni konspekt daftariga yozing.`,
        `${cleanTitle} ning boshqa o‘xshash patologik jarayonlardan farqini jadval ko‘rinishida tayyorlang.`
      ],
      cases: low.includes('nekroz') ? [
        {
          id: 'case_ai_' + Date.now(),
          title: `Klinik holat: ${cleanTitle}`,
          patient: '54 yoshli bemor, o‘tkir ishemiya belgilari bilan',
          difficulty: 'O‘rta',
          proOnly: false,
          scenario: 'To‘qima biopsiyasida hujayra yadrolarining kariopiknoz, karioreksis va kariolizis bosqichlari aniqlandi.',
          question: 'Qaysi patologik jarayon kuzatilmoqda?',
          options: ['Nekroz', 'Apoptoz', 'Giperplaziya', 'Metaplaziya'],
          correctIndex: 0,
          analysis: 'Kariopiknoz → karioreksis → kariolizis ketma-ketligi nekrozning klassik mikroskopik belgisidir.'
        }
      ] : []
    };
  }

  /* ==================== 6. ADMIN MAVZU KONSTRUKTORI MODALI ==================== */
  function openAdminCreator() {
    injectAdminToolsStyles();
    closeModalById('pma-topic-creator-modal');

    const root = getModalRoot();
    const wrap = document.createElement('div');
    wrap.id = 'pma-topic-creator-modal';
    wrap.className = 'pma-modal-backdrop';

    let pendingCases = [];
    let pendingTasks = [];

    wrap.innerHTML = `
      <div class="pma-modal-box" onclick="event.stopPropagation()">
        <div class="pma-head">
          <h3>🛠️ Yangi mavzu qo‘shish (Admin)</h3>
          <button class="pma-close" id="pma-close-creator">✕</button>
        </div>

        <div class="pma-grid-3">
          <div class="pma-field">
            <label>Fakultet</label>
            <select id="pma-fac">
              <option value="Stomatologiya">Stomatologiya</option>
              <option value="Davolash ishi">Davolash ishi</option>
              <option value="Pediatriya">Pediatriya</option>
              <option value="Farmatsiya">Farmatsiya</option>
            </select>
          </div>
          <div class="pma-field">
            <label>Kurs</label>
            <select id="pma-course">
              <option value="1">1-kurs</option>
              <option value="2" selected>2-kurs</option>
              <option value="3">3-kurs</option>
              <option value="4">4-kurs</option>
            </select>
          </div>
          <div class="pma-field">
            <label>O‘tish % (Qulf)</label>
            <input type="number" id="pma-pass" value="70" min="50" max="100">
          </div>
        </div>

        <div class="pma-field">
          <label>Mavzu nomi <span style="color:var(--primary,#2563EB);">Smart Copy faol</span></label>
          <input type="text" id="pma-title" placeholder="Masalan: Yallig‘lanish yoki O‘smalar...">
        </div>

        <!-- SMART COPY TAKLIF BLOKI -->
        <div id="pma-smart-copy-area" style="display:none;"></div>

        <!-- KUTUBXONA ASOSIDA AI AVTO-TO'LDIRISH -->
        <div class="pma-ai-box">
          <div style="flex:1; min-width:190px;">
            <b style="font-size:12.5px; display:block;">🤖 Kutubxona asosida AI avto-to‘ldirish</b>
            <span style="font-size:11px; color:var(--muted,#64748B);">Bo‘sh qolgan ma’ruza, PRO konspekt va mustaqil ishni darslikdan olib to‘ldiradi</span>
          </div>
          <button type="button" class="pma-mini-btn" id="pma-ai-fill-btn">✨ AI bilan to‘ldirish</button>
        </div>

        <div class="pma-field">
          <label>Qisqa tavsif (Subtitle)</label>
          <input type="text" id="pma-sub" placeholder="Mavzuning asosiy qismlari...">
        </div>

        <div class="pma-field">
          <label>
            <span>⚡ Oddiy: To‘liq ma’ruza (HTML / Matn)</span>
            <button type="button" class="pma-mini-btn soft" id="pma-copy-to-pro" style="padding:3px 8px; font-size:10.5px;">PRO ga nusxa ↓</button>
          </label>
          <textarea id="pma-full" rows="4" placeholder="Asosiy ma’ruza matni, jadvallar va rasmlar..."></textarea>
        </div>

        <div class="pma-field">
          <label>👑 PRO: Qisqa konspekt (Imtihon shpalgalkasi)</label>
          <textarea id="pma-pro" rows="3" placeholder="Faqat PRO talabalar ko‘radigan qisqa konspekt..."></textarea>
        </div>

        <div class="pma-field">
          <label>📝 Mustaqil ish topshiriqlari (har bir qator — 1 topshiriq)</label>
          <textarea id="pma-ind" rows="2" placeholder="1-topshiriq...\n2-topshiriq..."></textarea>
        </div>

        <div class="pma-grid-2" style="margin-top:14px;">
          <button type="button" class="pmt-btn-outline" id="pma-cancel-btn">Bekor qilish</button>
          <button type="button" class="pmt-btn-primary" id="pma-save-topic-btn">💾 Mavzuni saqlash</button>
        </div>
      </div>
    `;

    wrap.addEventListener('click', () => closeModalById('pma-topic-creator-modal'));
    root.appendChild(wrap);

    const titleInp = wrap.querySelector('#pma-title');
    const smartArea = wrap.querySelector('#pma-smart-copy-area');

    function renderSmartCopySuggestions() {
      const matches = findSimilarTopics(titleInp.value);
      if (!matches.length) {
        smartArea.style.display = 'none';
        smartArea.innerHTML = '';
        return;
      }
      smartArea.style.display = 'block';
      smartArea.innerHTML = `
        <div class="pma-smart-box">
          <b style="font-size:12.5px; color:var(--primary,#2563EB);">💡 O‘xshash mavzu topildi (Smart Copy):</b>
          <div style="font-size:11px; color:var(--muted,#64748B); margin-top:2px;">Boshqa fakultet/kursdan barcha ma’lumotlarni bir bosishda nusxalash:</div>
          ${matches.map((m, idx) => `
            <div class="pma-smart-item">
              <div style="min-width:0;">
                <b style="font-size:12.5px; display:block;">${escapeHtml(m.title)}</b>
                <span style="font-size:11px; color:var(--muted,#64748B);">${escapeHtml(m.faculty)} • ${escapeHtml(m.course)}-kurs</span>
              </div>
              <button type="button" class="pma-mini-btn blue" data-smart-idx="${idx}">📋 Nusxalash</button>
            </div>
          `).join('')}
        </div>
      `;

      smartArea.querySelectorAll('[data-smart-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = matches[parseInt(btn.getAttribute('data-smart-idx'), 10)];
          if (!item) return;
          wrap.querySelector('#pma-title').value = item.title;
          wrap.querySelector('#pma-sub').value = item.subtitle || '';
          wrap.querySelector('#pma-full').value = item.fullLectureHtml || '';
          wrap.querySelector('#pma-pro').value = item.proSummaryHtml || '';
          const tasks = (item.independentStudy?.tasks || []).map(x => x.text);
          wrap.querySelector('#pma-ind').value = tasks.join('\n');
          pendingCases = JSON.parse(JSON.stringify(item.cases || []));
          smartArea.style.display = 'none';
          notify(`📋 «${item.title}» (${item.faculty}) barcha ma’lumotlari bilan nusxalandi!`);
        });
      });
    }

    titleInp.addEventListener('input', renderSmartCopySuggestions);

    // AI avto-to'ldirish tugmasi
    wrap.querySelector('#pma-ai-fill-btn').addEventListener('click', () => {
      const tVal = titleInp.value.trim();
      if (!tVal) {
        notify('⚠️ Avval mavzu nomini kiriting, so‘ng AI to‘ldiradi!');
        titleInp.focus();
        return;
      }
      const draft = generateAiLibraryDraft(tVal, wrap.querySelector('#pma-fac').value);
      if (!wrap.querySelector('#pma-sub').value.trim()) wrap.querySelector('#pma-sub').value = draft.subtitle;
      if (!wrap.querySelector('#pma-full').value.trim()) wrap.querySelector('#pma-full').value = draft.fullLectureHtml;
      if (!wrap.querySelector('#pma-pro').value.trim()) wrap.querySelector('#pma-pro').value = draft.proSummaryHtml;
      if (!wrap.querySelector('#pma-ind').value.trim() && draft.independentTasks.length) {
        wrap.querySelector('#pma-ind').value = draft.independentTasks.join('\n');
      }
      if (!pendingCases.length && draft.cases.length) {
        pendingCases = draft.cases;
      }
      notify('✨ AI kutubxona asosida bo‘sh qismlarni avtomatik to‘ldirdi!');
    });

    // Oddiydan PRO ga nusxa olish
    wrap.querySelector('#pma-copy-to-pro').addEventListener('click', () => {
      const fullVal = wrap.querySelector('#pma-full').value.trim();
      if (!fullVal) return notify('⚠️ Avval Oddiy ma’ruza matnini kiriting!');
      wrap.querySelector('#pma-pro').value = `<span class="pmt-pro-badge">👑 PRO KONSPEKT</span>\n` + fullVal;
      notify('📋 Oddiy ma’ruza PRO qismiga nusxalandi');
    });

    wrap.querySelector('#pma-close-creator').addEventListener('click', () => closeModalById('pma-topic-creator-modal'));
    wrap.querySelector('#pma-cancel-btn').addEventListener('click', () => closeModalById('pma-topic-creator-modal'));

    wrap.querySelector('#pma-save-topic-btn').addEventListener('click', () => {
      const title = titleInp.value.trim();
      if (!title) return notify('⚠️ Mavzu nomini kiriting!');

      const indLines = wrap.querySelector('#pma-ind').value
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);

      pendingTasks = indLines.map((text, i) => ({ id: 'ind_' + Date.now() + '_' + i, text }));

      const created = window.PM_TOPICS && window.PM_TOPICS.addTopic({
        title: title,
        subtitle: wrap.querySelector('#pma-sub').value.trim() || 'Kafedra o‘quv mavzusi',
        faculty: wrap.querySelector('#pma-fac').value,
        course: wrap.querySelector('#pma-course').value,
        passScore: parseInt(wrap.querySelector('#pma-pass').value, 10) || 70,
        fullLectureHtml: wrap.querySelector('#pma-full').value.trim() || `<p>${escapeHtml(title)}</p>`,
        proSummaryHtml: wrap.querySelector('#pma-pro').value.trim() || `<span class="pmt-pro-badge">👑 PRO</span><p>${escapeHtml(title)}</p>`,
        independentStudy: {
          title: `Mustaqil ish: ${title}`,
          deadline: 'Keyingi amaliy mashg‘ulotgacha',
          maxPoints: 10,
          tasks: pendingTasks
        },
        cases: pendingCases
      });

      if (created) {
        closeModalById('pma-topic-creator-modal');
        notify(`✅ «${created.title}» mavzusi muvaffaqiyatli qo‘shildi!`);
      }
    });
  }

  /* ==================== 7. USTOZ QO'SHIMCHASI MODALI (GURUHGA BIRIKTIRISH) ==================== */
  function openTeacherSupplementModal(topicId) {
    injectAdminToolsStyles();
    closeModalById('pma-sup-modal');

    const root = getModalRoot();
    const wrap = document.createElement('div');
    wrap.id = 'pma-sup-modal';
    wrap.className = 'pma-modal-backdrop';

    const user = (window.PM_STATE && window.PM_STATE.user) || {};

    wrap.innerHTML = `
      <div class="pma-modal-box" onclick="event.stopPropagation()">
        <div class="pma-head">
          <h3>👨‍⚕️ Guruhga qo‘shimcha material</h3>
          <button class="pma-close" id="pma-sup-close">✕</button>
        </div>
        <p style="font-size:12px; color:var(--muted,#64748B); margin-bottom:12px;">
          Asosiy mavzu o‘zgarmaydi — bu qo‘shimcha faqat siz ko‘rsatgan guruh talabalariga «👨‍⚕️ Ustoz qo‘shimchasi» blokida ko‘rinadi.
        </p>

        <div class="pma-grid-2">
          <div class="pma-field">
            <label>Guruh raqami</label>
            <input type="text" id="pma-sup-group" value="${escapeHtml(user.group || '210')}" placeholder="210">
          </div>
          <div class="pma-field">
            <label>Biriktirma nomi (ixtiyoriy)</label>
            <input type="text" id="pma-sup-file" placeholder="Masalan: Slayd_210.pdf">
          </div>
        </div>

        <div class="pma-field">
          <label>Sarlavha</label>
          <input type="text" id="pma-sup-title" placeholder="Amaliy mashg‘ulot uchun qo‘shimcha eslatma">
        </div>

        <div class="pma-field">
          <label>Izoh / Topshiriq matni</label>
          <textarea id="pma-sup-body" rows="3" placeholder="Talabalar uchun qo‘shimcha tushuntirish yoki jadval..."></textarea>
        </div>

        <div class="pma-grid-2">
          <button type="button" class="pmt-btn-outline" id="pma-sup-cancel">Bekor qilish</button>
          <button type="button" class="pmt-btn-emerald" id="pma-sup-save">✓ Guruhga qo‘shish</button>
        </div>
      </div>
    `;

    wrap.addEventListener('click', () => closeModalById('pma-sup-modal'));
    root.appendChild(wrap);

    wrap.querySelector('#pma-sup-close').addEventListener('click', () => closeModalById('pma-sup-modal'));
    wrap.querySelector('#pma-sup-cancel').addEventListener('click', () => closeModalById('pma-sup-modal'));
    wrap.querySelector('#pma-sup-save').addEventListener('click', () => {
      const title = wrap.querySelector('#pma-sup-title').value.trim();
      const body = wrap.querySelector('#pma-sup-body').value.trim();
      const group = wrap.querySelector('#pma-sup-group').value.trim();
      const file = wrap.querySelector('#pma-sup-file').value.trim();

      if (!title || !body) return notify('⚠️ Sarlavha va izoh matnini kiriting!');

      if (window.PM_TOPICS && window.PM_TOPICS.addTeacherSupplement(topicId, {
        group: group,
        title: title,
        body: escapeHtml(body).replace(/\n/g, '<br>'),
        attachmentLabel: file ? ('📎 ' + file) : ''
      })) {
        closeModalById('pma-sup-modal');
        notify(`✅ ${group ? group + '-guruhga' : 'Barcha guruhlarga'} ustoz qo‘shimchasi saqlandi!`);
      }
    });
  }

  /* ==================== 8. PM_TOPICS GA ULANISH ==================== */
  function registerAdminTools() {
    if (window.PM_TOPICS && typeof window.PM_TOPICS.registerExtension === 'function') {
      window.PM_TOPICS.registerExtension('openAdminCreator', openAdminCreator);
      window.PM_TOPICS.registerExtension('openTeacherSupplementModal', openTeacherSupplementModal);
      window.PM_TOPICS.findSimilarTopics = findSimilarTopics;
      window.PM_TOPICS.generateAiLibraryDraft = generateAiLibraryDraft;
      return true;
    }
    return false;
  }

  if (!registerAdminTools()) {
    window.addEventListener('pm:ready', registerAdminTools);
    document.addEventListener('DOMContentLoaded', registerAdminTools);
  }
})(window, document);
