/**
 * PathoMaster v3.0 — 7.3: Kafedra va Shaxsiy Kutubxona
 * Fayl: js/07-library.js
 * Kengaytiradi: window.PM_VIDEO_LIB
 *
 * Imkoniyatlar:
 *  1. Kafedra kutubxonasi:
 *     - Admin yuklagan darslik boblari, qo'llanmalar va PDF fayllar (cheksiz)
 *     - Barcha talabalar (Oddiy va PRO) ilovadan chiqmay o'qiy oladi (In-app Reader + PDF viewer)
 *     - Qidiruv, kategoriya (Darslik / Qo'llanma / PDF) va mavzu bo'yicha filtr
 *     - Admin CRUD: yangi kitob/qo'llanma qo'shish, tahrirlash va o'chirish
 *  2. Shaxsiy kutubxona:
 *     - Oddiy talaba: maks. 2 ta fayl (150 MB)
 *     - PRO talaba: maks. 10 ta fayl (1 GB = 1000 MB)
 *     - Kvota progress bari (fayl soni va MB bo'yicha)
 *     - Fayl yuklash, mavjud faylni almashtirish (replace) va o'chirish
 */

(function () {
  'use strict';

  const LIB_STORAGE_KEY = 'pm_v3_library_state_v1';

  const DEFAULT_DEPT_BOOKS = [
    {
      id: 'bk_dept_1',
      cat: 'darslik',
      topicId: 't1',
      title: 'M.S. Abdullaxo‘jayeva — 1-bob: Hujayra shikastlanishi va Distrofiyalar',
      author: 'Akad. M.S. Abdullaxo‘jayeva • Odam patologiyasi asoslari',
      pages: '34 bet',
      pdfUrl: '',
      desc: 'Parenximatoz, stromal-tomir va aralash distrofiyalar tasnifi, morfogenez va gistokimyoviy bo‘yoqlar.',
      content: `
        <h4>1.1. Distrofiyalar tasnifi</h4>
        <p>Distrofiyalar joylashuviga ko‘ra <b>parenximatoz</b>, <b>stromal-tomir (mezenximal)</b> va <b>aralash</b> turlarga bo‘linadi. Modda almashinuvi turiga ko‘ra oqsil (disproteinoz), yog‘ (lipidoz), uglevod va mineral distrofiyalar farqlanadi.</p>
        <h4>1.2. Morfogenetik mexanizmlar</h4>
        <ul>
          <li><b>Infiltratsiya:</b> qon va limfadan moddalarning hujayraga ortiqcha kirishi.</li>
          <li><b>Dekompozitsiya (faneroz):</b> hujayra membranasi oqsil-lipid komplekslarining parchalanishi.</li>
          <li><b>Buzilgan sintez:</b> patologik moddalar (amiloid, gialin) sintezi.</li>
          <li><b>Transformatsiya:</b> bir moddaning boshqa moddaga aylanishi.</li>
        </ul>
        <h4>1.3. Asosiy bo‘yoqlar</h4>
        <p>Neytral yog‘lar — <b>Sudan III</b> (sariq-qizil), amiloid — <b>Kongo qizil</b> (qutblangan nurda olma-yashil), glikogen — <b>ShIK (PAS)</b>.</p>
      `
    },
    {
      id: 'bk_dept_2',
      cat: 'darslik',
      topicId: 't2',
      title: 'M.S. Abdullaxo‘jayeva — 2-bob: Nekroz, Apoptoz va O‘lim belgilari',
      author: 'Akad. M.S. Abdullaxo‘jayeva • Odam patologiyasi asoslari',
      pages: '26 bet',
      pdfUrl: '',
      desc: 'Kariopiknoz, karioreksis, kariolizis, koagulyatsion va kollikvatsion nekroz, gangrena hamda infarkt.',
      content: `
        <h4>2.1. Nekrozda yadro o‘zgarishlari</h4>
        <p>Hujayra o‘limida yadro ketma-ket o‘zgaradi: <b>kariopiknoz</b> (burishish) → <b>karioreksis</b> (parchalanish) → <b>kariolizis</b> (erib yo‘qolish).</p>
        <h4>2.2. Klinik-morfologik shakllar</h4>
        <ul>
          <li><b>Koagulyatsion (quruq):</b> miokard, buyrak, taloq; sil kasalligida <i>kazeoz nekroz</i>.</li>
          <li><b>Kollikvatsion (ho‘l):</b> bosh miya ishemik insulti (kulrang yumshash).</li>
          <li><b>Gangrena va Infarkt:</b> quruq/ho‘l gangrena, oq va gemorragik infarktlar.</li>
        </ul>
        <h4>2.3. Apoptoz</h4>
        <p>Dasturlashtirilgan yakka hujayra o‘limi bo‘lib, membrana butun qoladi va atrofda <b>yallig‘lanish reaksiyasi kuzatilmaydi</b>.</p>
      `
    },
    {
      id: 'bk_dept_3',
      cat: 'darslik',
      topicId: 't4',
      title: 'M.S. Abdullaxo‘jayeva — 4-bob: Tromboz, Emboliya va Infarkt',
      author: 'Akad. M.S. Abdullaxo‘jayeva • Odam patologiyasi asoslari',
      pages: '28 bet',
      pdfUrl: '',
      desc: 'Virxov triadasi, tromb turlari, Zahn chiziqlari, TELA, yog‘li va paradoksal emboliya.',
      content: `
        <h4>4.1. Virxov triadasi</h4>
        <p>Tromboz uch omil natijasida yuzaga keladi: endoteliy shikastlanishi, qon oqimining sekinlashishi/turbulentligi va giperkoagulyatsiya.</p>
        <h4>4.2. Tromb vs O‘limdan keyingi laxta</h4>
        <p>Hayot davomidagi tromb <b>quruq, mo‘rt, g‘adir-budur (Zahn chiziqlari) va tomir devoriga yopishgan</b> bo‘ladi. O‘limdan keyingi laxta esa silliq, nam, elastik va bo‘shliqda erkin yotadi.</p>
      `
    },
    {
      id: 'bk_dept_4',
      cat: 'qollanma',
      topicId: 't1',
      title: 'Amaliy qo‘llanma #1: Gistokimyoviy bo‘yoqlar jadvali',
      author: 'SamDTU Patologik anatomiya kafedrasi',
      pages: '10 bet',
      pdfUrl: '',
      desc: 'H&E, Sudan III, Kongo qizil, Van-Gizon, Perls va ShIK (PAS) reaksiyalarining tezkor jadvali.',
      content: `
        <h4>Gistokimyoviy bo‘yoqlar shpalgalkasi</h4>
        <ul>
          <li><b>Gematoksilin-eozin (H&E):</b> Yadro — ko‘k-binafsha, sitoplazma — pushti.</li>
          <li><b>Sudan III / IV:</b> Neytral yog‘lar — to‘q sariq-qizil.</li>
          <li><b>Kongo qizil:</b> Amiloid — g‘isht-qizil, qutblangan nurda olma-yashil.</li>
          <li><b>Van-Gizon:</b> Kollagen tolalar — yorqin qizil, mushak — sariq.</li>
          <li><b>Perls reaksiyasi:</b> Gemosiderin (Fe3+) — to‘q ko‘k (Berlin ko‘ki).</li>
          <li><b>ShIK (PAS):</b> Glikogen va mukopolisaxaridlar — malina-qizil.</li>
        </ul>
      `
    },
    {
      id: 'bk_dept_5',
      cat: 'qollanma',
      topicId: 't4',
      title: 'Amaliy qo‘llanma #2: Makropreparatni tavsiflash 6 qadami',
      author: 'SamDTU Patologik anatomiya kafedrasi',
      pages: '12 bet',
      pdfUrl: '',
      desc: 'Og‘zaki imtihonda makro- va mikropreparatlarni to‘g‘ri bayon qilish algoritmi.',
      content: `
        <h4>Makropreparat tavsiflash standarti</h4>
        <ul>
          <li><b>1. A’zoni aniqlash</b> (yurak, jigar, o‘pka, buyrak va h.k.).</li>
          <li><b>2. O‘lcham va shakl</b> (kattalashgan, kichraygan, deformatsiya).</li>
          <li><b>3. Yuza va kapsula</b> (silliq, g‘adir-budur, fibrin parda).</li>
          <li><b>4. Rang va konsistensiya</b> (sariq-yumshoq, zich-oqish).</li>
          <li><b>5. Kesma yuzasi</b> (ponasimon infarkt, kazeoz o‘choq, chandiq).</li>
          <li><b>6. Patologik tashxis va asorati.</b></li>
        </ul>
      `
    }
  ];

  const DEFAULT_PERSONAL_FILES = [
    {
      id: 'ps_demo_1',
      name: 'PatAnatomiya_Oraliq_Konspekt.pdf',
      sizeMB: 14.2,
      topicId: 't4',
      note: 'Tromboz va emboliya bo‘yicha shaxsiy eslatmalar hamda test kalitlari.',
      date: '2026-12-10',
      mime: 'application/pdf',
      dataUrl: '',
      textPreview: ''
    }
  ];

  /* ==================== STILLAR ==================== */
  function injectLibStyles() {
    if (document.getElementById('pm-lib-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-lib-styles';
    style.textContent = `
      .pm-lib-subtabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 4px;
        margin-bottom: 12px;
      }
      .pm-lib-subtab {
        padding: 10px 8px;
        border-radius: 12px;
        border: none;
        background: transparent;
        color: var(--muted, #64748B);
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: 0.18s;
      }
      .pm-lib-subtab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
      }
      .pm-lib-cnt {
        font-size: 10.5px;
        font-weight: 900;
        padding: 2px 7px;
        border-radius: 99px;
        background: rgba(37, 99, 235, 0.14);
        color: var(--primary, #2563EB);
      }
      .pm-lib-subtab.active .pm-lib-cnt {
        background: rgba(255, 255, 255, 0.24);
        color: #fff;
      }

      .pm-lib-quota {
        background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 58%, #4C1D95 100%);
        color: #fff;
        border-radius: 22px;
        padding: 16px;
        margin-bottom: 14px;
        box-shadow: 0 10px 26px rgba(37, 99, 235, 0.22);
      }
      .pm-lib-qbar {
        height: 9px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.2);
        overflow: hidden;
        margin: 9px 0;
      }
      .pm-lib-qfill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, #34D399, #22D3EE);
        transition: width 0.3s ease;
      }
      .pm-lib-qfill.warn {
        background: linear-gradient(90deg, #F59E0B, #EF4444);
      }

      .pm-lib-list {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
      }
      @media (min-width: 720px) {
        .pm-lib-list { grid-template-columns: repeat(2, 1fr); }
      }

      .pm-lib-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 20px;
        padding: 14px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        cursor: pointer;
        box-shadow: var(--shadow, 0 8px 20px rgba(15, 23, 42, 0.05));
        transition: transform 0.14s ease, border-color 0.18s ease;
      }
      .pm-lib-card:active { transform: scale(0.985); }
      .pm-lib-ico {
        width: 46px;
        height: 46px;
        border-radius: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        flex-shrink: 0;
      }
      .pm-lib-meta { flex: 1; min-width: 0; }
      .pm-lib-meta h4 {
        font-size: 14px;
        font-weight: 900;
        line-height: 1.32;
        margin-bottom: 4px;
      }
      .pm-lib-meta p {
        font-size: 12px;
        color: var(--muted, #64748B);
        line-height: 1.42;
        margin-bottom: 8px;
      }
      .pm-lib-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-items: center;
      }
      .pm-lib-tag {
        font-size: 10.5px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 8px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
      }
      .pm-lib-tag.primary {
        background: rgba(37, 99, 235, 0.12);
        border-color: rgba(37, 99, 235, 0.28);
        color: var(--primary, #2563EB);
      }
      .pm-lib-tag.emerald {
        background: rgba(16, 185, 129, 0.13);
        border-color: rgba(16, 185, 129, 0.28);
        color: var(--emerald, #10B981);
      }
      .pm-lib-reader-body {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 15px;
        font-size: 13.5px;
        line-height: 1.62;
        max-height: 55vh;
        overflow-y: auto;
        margin: 10px 0 14px;
      }
      .pm-lib-reader-body h4 {
        font-size: 15px;
        font-weight: 900;
        color: var(--primary, #2563EB);
        margin: 12px 0 6px;
      }
      .pm-lib-reader-body h4:first-child { margin-top: 0; }
      .pm-lib-reader-body ul { padding-left: 18px; margin: 6px 0 10px; }
      .pm-lib-reader-body li { margin-bottom: 5px; }
      .pm-lib-pdf-frame {
        width: 100%;
        height: 52vh;
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 14px;
        background: #fff;
        margin: 10px 0 14px;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== MODULE EXTENSION ==================== */
  function attachLibraryModule() {
    const VL = window.PM_VIDEO_LIB;
    if (!VL || VL._libraryAttached) return;
    VL._libraryAttached = true;

    injectLibStyles();

    const libState = {
      subTab: 'dept', // 'dept' | 'personal'
      catFilter: 'all',
      topicFilter: 'all',
      searchQuery: '',
      deptBooks: [],
      personalFiles: [],
      editingBookId: null,
      replacingPersonalId: null
    };

    function loadLibState() {
      try {
        const raw = localStorage.getItem(LIB_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.deptBooks) && parsed.deptBooks.length) {
            libState.deptBooks = parsed.deptBooks;
          }
          if (Array.isArray(parsed.personalFiles)) {
            libState.personalFiles = parsed.personalFiles;
          }
        }
      } catch (e) {}

      if (!libState.deptBooks.length) libState.deptBooks = DEFAULT_DEPT_BOOKS.slice();
      if (!localStorage.getItem(LIB_STORAGE_KEY)) {
        libState.personalFiles = DEFAULT_PERSONAL_FILES.slice();
      }
    }

    function saveLibState() {
      try {
        localStorage.setItem(LIB_STORAGE_KEY, JSON.stringify({
          deptBooks: libState.deptBooks,
          personalFiles: libState.personalFiles
        }));
      } catch (e) {
        // Agar katta dataUrl tufayli localStorage to'lsa, faqat metadatalarni saqlaymiz
        try {
          const slim = libState.personalFiles.map(f => Object.assign({}, f, { dataUrl: '' }));
          localStorage.setItem(LIB_STORAGE_KEY, JSON.stringify({
            deptBooks: libState.deptBooks,
            personalFiles: slim
          }));
        } catch (e2) {}
      }
    }

    function getQuotaLimits() {
      return VL.isProUser()
        ? { maxFiles: 10, maxMB: 1000, label: '👑 PRO KUTUBXONA KVOTASI (1 GB)' }
        : { maxFiles: 2, maxMB: 150, label: '⚡ ODDIY REJIM KVOTASI (150 MB)' };
    }

    function getUsedMB(excludeId) {
      return +libState.personalFiles
        .filter(f => f.id !== excludeId)
        .reduce((sum, f) => sum + (parseFloat(f.sizeMB) || 0), 0)
        .toFixed(1);
    }

    loadLibState();
    VL.libraryState = libState;

    /* ==================== ASOSIY RENDER ==================== */
    VL.renderLibrary = function (container) {
      const lim = getQuotaLimits();
      const persCnt = libState.personalFiles.length;

      container.innerHTML = `
        <div class="pm-lib-subtabs">
          <button class="pm-lib-subtab ${libState.subTab === 'dept' ? 'active' : ''}" id="pm-lib-t-dept">
            🏛️ Kafedra kutubxonasi <span class="pm-lib-cnt">${libState.deptBooks.length}</span>
          </button>
          <button class="pm-lib-subtab ${libState.subTab === 'personal' ? 'active' : ''}" id="pm-lib-t-pers">
            📁 Shaxsiy <span class="pm-lib-cnt">${persCnt}/${lim.maxFiles}</span>
          </button>
        </div>
        <div id="pm-lib-panel"></div>
      `;

      document.getElementById('pm-lib-t-dept').addEventListener('click', () => {
        libState.subTab = 'dept';
        VL.renderLibrary(container);
      });
      document.getElementById('pm-lib-t-pers').addEventListener('click', () => {
        libState.subTab = 'personal';
        VL.renderLibrary(container);
      });

      const panel = document.getElementById('pm-lib-panel');
      if (libState.subTab === 'dept') renderDeptPanel(panel, container);
      else renderPersonalPanel(panel, container);
    };

    /* ==================== BO'LIM 1: KAFEDRA KUTUBXONASI ==================== */
    function renderDeptPanel(panel, rootContainer) {
      const admin = VL.canManageVideos();
      const topics = VL.getTopicsList();
      const q = (libState.searchQuery || '').toLowerCase().trim();

      const filtered = libState.deptBooks.filter(b => {
        const cOk = libState.catFilter === 'all' || b.cat === libState.catFilter;
        const tOk = libState.topicFilter === 'all' || b.topicId === libState.topicFilter;
        const qOk = !q || (b.title + ' ' + b.desc + ' ' + b.author + ' ' + (b.content || '')).toLowerCase().includes(q);
        return cOk && tOk && qOk;
      });

      const catChips = [
        { id: 'all', lbl: `Barchasi (${libState.deptBooks.length})` },
        { id: 'darslik', lbl: '📕 Darslik boblari' },
        { id: 'qollanma', lbl: '🧪 Amaliy qo‘llanmalar' },
        { id: 'pdf', lbl: '📄 PDF fayllar' }
      ].map(c => `<button class="pm-vl-chip ${libState.catFilter === c.id ? 'active' : ''}" data-lcat="${c.id}">${c.lbl}</button>`).join('');

      const topicChips = [
        `<button class="pm-vl-chip ${libState.topicFilter === 'all' ? 'active' : ''}" data-ltop="all">Barcha mavzular</button>`
      ].concat(
        topics.map(t => `<button class="pm-vl-chip ${libState.topicFilter === t.id ? 'active' : ''}" data-ltop="${VL.esc(t.id)}">${t.num}. ${VL.esc(t.title)}</button>`)
      ).join('');

      const listHtml = filtered.length
        ? filtered.map(b => {
            const ico = b.cat === 'darslik' ? '📕' : (b.cat === 'pdf' ? '📄' : '🧪');
            const bg = b.cat === 'darslik' ? 'rgba(37,99,235,0.13)' : (b.cat === 'pdf' ? 'rgba(239,68,68,0.12)' : 'rgba(6,182,212,0.14)');
            return `
              <div class="pm-lib-card" data-read-dept="${VL.esc(b.id)}">
                <div class="pm-lib-ico" style="background:${bg};">${ico}</div>
                <div class="pm-lib-meta">
                  <h4>${VL.esc(b.title)}</h4>
                  <p>${VL.esc(b.desc)}</p>
                  <div class="pm-lib-tags">
                    <span class="pm-lib-tag primary">${VL.esc(VL.getTopicLabel(b.topicId))}</span>
                    <span class="pm-lib-tag">📄 ${VL.esc(b.pages || 'PDF')}</span>
                    <span class="pm-lib-tag emerald">O‘qish ›</span>
                  </div>
                </div>
                ${admin ? `
                  <div style="display:flex;flex-direction:column;gap:5px;">
                    <button class="pm-vl-btn" style="padding:5px 8px;font-size:11px;" data-edit-bk="${VL.esc(b.id)}">✏️</button>
                    <button class="pm-vl-btn danger" style="padding:5px 8px;font-size:11px;" data-del-bk="${VL.esc(b.id)}">🗑️</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')
        : `<div style="text-align:center;padding:34px 16px;color:var(--muted);">🔍 Qidiruv bo‘yicha darslik yoki qo‘llanma topilmadi.</div>`;

      panel.innerHTML = `
        <div class="pm-vl-toolbar">
          <input type="text" class="pm-vl-search" id="pm-lib-search" placeholder="Darslik bobi, qo‘llanma yoki termin qidirish..." value="${VL.esc(libState.searchQuery)}">
          ${admin ? `<button class="pm-vl-btn primary" id="pm-lib-add-bk">➕ Kitob qo‘shish</button>` : ''}
        </div>
        <div class="pm-vl-chips">${catChips}</div>
        <div class="pm-vl-chips">${topicChips}</div>
        <div class="pm-lib-list">${listHtml}</div>
      `;

      document.getElementById('pm-lib-search').addEventListener('input', (e) => {
        libState.searchQuery = e.target.value;
        renderDeptPanel(panel, rootContainer);
      });
      panel.querySelectorAll('[data-lcat]').forEach(btn => {
        btn.addEventListener('click', () => {
          libState.catFilter = btn.getAttribute('data-lcat');
          renderDeptPanel(panel, rootContainer);
        });
      });
      panel.querySelectorAll('[data-ltop]').forEach(btn => {
        btn.addEventListener('click', () => {
          libState.topicFilter = btn.getAttribute('data-ltop');
          renderDeptPanel(panel, rootContainer);
        });
      });
      panel.querySelectorAll('[data-read-dept]').forEach(card => {
        card.addEventListener('click', () => openDeptBookReader(card.getAttribute('data-read-dept')));
      });

      if (admin) {
        const addBtn = document.getElementById('pm-lib-add-bk');
        if (addBtn) addBtn.addEventListener('click', () => openDeptBookForm(null, rootContainer));
        panel.querySelectorAll('[data-edit-bk]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openDeptBookForm(btn.getAttribute('data-edit-bk'), rootContainer);
          });
        });
        panel.querySelectorAll('[data-del-bk]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            libState.deptBooks = libState.deptBooks.filter(x => x.id !== btn.getAttribute('data-del-bk'));
            saveLibState();
            VL.toast('🗑️ Manba kafedra kutubxonasidan o‘chirildi');
            VL.renderLibrary(rootContainer);
          });
        });
      }
    }

    /* ==================== IN-APP READER (ILOVADAN CHIQMAY O'QISH) ==================== */
    function openDeptBookReader(bookId) {
      const b = libState.deptBooks.find(x => x.id === bookId);
      if (!b) return;

      const bodyHtml = b.pdfUrl
        ? `<iframe class="pm-lib-pdf-frame" src="${VL.esc(b.pdfUrl)}"></iframe>`
        : `<div class="pm-lib-reader-body">${b.content || `<p>${VL.esc(b.desc)}</p>`}</div>`;

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="font-size:15.5px;font-weight:900;line-height:1.3;">${VL.esc(b.title)}</h3>
          <button class="pm-vl-btn" id="lib-r-x">✕</button>
        </div>
        <div class="pm-lib-tags" style="margin-bottom:6px;">
          <span class="pm-lib-tag primary">${VL.esc(b.author || 'SamDTU Kafedra')}</span>
          <span class="pm-lib-tag">${VL.esc(VL.getTopicLabel(b.topicId))}</span>
          <span class="pm-lib-tag">📄 ${VL.esc(b.pages || 'PDF')}</span>
        </div>
        ${bodyHtml}
        <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;">
          <button class="pm-vl-btn" id="lib-r-topic">📚 Mavzuga o‘tish</button>
          <button class="pm-vl-btn primary" id="lib-r-close">Yopish</button>
        </div>
      `;

      document.getElementById('lib-r-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('lib-r-close').addEventListener('click', () => VL.closeModal());
      document.getElementById('lib-r-topic').addEventListener('click', () => {
        VL.close();
        window.dispatchEvent(new CustomEvent('pm:openModule', { detail: { module: 'topics', topicId: b.topicId } }));
      });
      document.getElementById('pm-vl-modal').classList.add('open');
    }

    /* ==================== ADMIN: KAFEDRA KITOBI QO'SHISH / TAHRIRLASH ==================== */
    function openDeptBookForm(bookId, rootContainer) {
      const b = bookId ? libState.deptBooks.find(x => x.id === bookId) : null;
      libState.editingBookId = b ? b.id : null;
      const topics = VL.getTopicsList();

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">${b ? '✏️ Kitob / qo‘llanmani tahrirlash' : '➕ Kafedra kutubxonasiga qo‘shish'}</h3>
          <button class="pm-vl-btn" id="bk-f-x">✕</button>
        </div>
        <div class="pm-vl-field">
          <label>Sarlavha</label>
          <input type="text" id="bk-f-title" value="${VL.esc(b ? b.title : '')}" placeholder="Masalan: 3-bob: Yallig‘lanish patologiyasi">
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Kategoriya</label>
            <select id="bk-f-cat">
              <option value="darslik" ${!b || b.cat === 'darslik' ? 'selected' : ''}>📕 Darslik bobi</option>
              <option value="qollanma" ${b && b.cat === 'qollanma' ? 'selected' : ''}>🧪 Amaliy qo‘llanma</option>
              <option value="pdf" ${b && b.cat === 'pdf' ? 'selected' : ''}>📄 PDF fayl</option>
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Mavzu</label>
            <select id="bk-f-topic">
              ${topics.map(t => `<option value="${VL.esc(t.id)}" ${b && b.topicId === t.id ? 'selected' : ''}>${t.num}. ${VL.esc(t.title)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Muallif / Kafedra</label>
            <input type="text" id="bk-f-author" value="${VL.esc(b ? b.author : 'SamDTU Patologik anatomiya kafedrasi')}">
          </div>
          <div class="pm-vl-field">
            <label>Hajmi / Betlar</label>
            <input type="text" id="bk-f-pages" value="${VL.esc(b ? b.pages : '18 bet')}">
          </div>
        </div>
        <div class="pm-vl-field">
          <label>PDF havolasi (ixtiyoriy — kiritilsa ilova ichida PDF ochiladi)</label>
          <input type="text" id="bk-f-pdf" value="${VL.esc(b ? b.pdfUrl : '')}" placeholder="https://.../darslik.pdf">
        </div>
        <div class="pm-vl-field">
          <label>Qisqa tavsif</label>
          <input type="text" id="bk-f-desc" value="${VL.esc(b ? b.desc : '')}" placeholder="Bobning qisqa mazmuni...">
        </div>
        <div class="pm-vl-field">
          <label>Ilova ichida o‘qiladigan matn (HTML yoki oddiy matn)</label>
          <textarea id="bk-f-content" rows="5" placeholder="Matnni shu yerga kiriting...">${VL.esc(b ? b.content : '')}</textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="bk-f-cancel">Bekor qilish</button>
          <button class="pm-vl-btn primary" id="bk-f-save">💾 Saqlash</button>
        </div>
      `;

      document.getElementById('bk-f-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('bk-f-cancel').addEventListener('click', () => VL.closeModal());
      document.getElementById('bk-f-save').addEventListener('click', () => {
        const title = document.getElementById('bk-f-title').value.trim();
        const cat = document.getElementById('bk-f-cat').value;
        const topicId = document.getElementById('bk-f-topic').value;
        const author = document.getElementById('bk-f-author').value.trim() || 'SamDTU Kafedra';
        const pages = document.getElementById('bk-f-pages').value.trim() || 'PDF';
        const pdfUrl = document.getElementById('bk-f-pdf').value.trim();
        const desc = document.getElementById('bk-f-desc').value.trim();
        const rawContent = document.getElementById('bk-f-content').value.trim();
        const content = rawContent && !rawContent.includes('<') ? `<p>${VL.esc(rawContent).replace(/\n/g, '<br>')}</p>` : rawContent;

        if (!title) {
          VL.toast('⚠️ Sarlavhani kiriting!');
          return;
        }

        if (libState.editingBookId) {
          const idx = libState.deptBooks.findIndex(x => x.id === libState.editingBookId);
          if (idx !== -1) {
            Object.assign(libState.deptBooks[idx], { title, cat, topicId, author, pages, pdfUrl, desc, content });
          }
          VL.toast('✅ Kafedra manbasi yangilandi!');
        } else {
          libState.deptBooks.unshift({
            id: 'bk_dept_' + Date.now(),
            cat, topicId, title, author, pages, pdfUrl, desc, content
          });
          VL.toast('✅ Kafedra kutubxonasiga qo‘shildi!');
        }

        saveLibState();
        VL.closeModal();
        VL.renderLibrary(rootContainer);
      });
      document.getElementById('pm-vl-modal').classList.add('open');
    }

    /* ==================== BO'LIM 2: SHAXSIY KUTUBXONA (2 vs 10 FAYL) ==================== */
    function renderPersonalPanel(panel, rootContainer) {
      const lim = getQuotaLimits();
      const count = libState.personalFiles.length;
      const usedMB = getUsedMB(null);
      const pctMB = Math.min(100, Math.round((usedMB / lim.maxMB) * 100));
      const isWarn = pctMB >= 85 || count >= lim.maxFiles;

      const listHtml = count
        ? libState.personalFiles.map(f => {
            const ext = (f.name.split('.').pop() || 'PDF').toUpperCase();
            const ico = ext === 'PDF' ? '📄' : (['JPG', 'JPEG', 'PNG', 'WEBP'].includes(ext) ? '🖼️' : '📝');
            return `
              <div class="pm-lib-card" data-read-pers="${VL.esc(f.id)}">
                <div class="pm-lib-ico" style="background:rgba(16,185,129,0.14);">${ico}</div>
                <div class="pm-lib-meta">
                  <h4>${VL.esc(f.name)}</h4>
                  <p>${VL.esc(f.note || 'Shaxsiy yuklangan o‘quv adabiyoti')}</p>
                  <div class="pm-lib-tags">
                    <span class="pm-lib-tag primary">${VL.esc(VL.getTopicLabel(f.topicId))}</span>
                    <span class="pm-lib-tag">${f.sizeMB} MB</span>
                    <span class="pm-lib-tag">${VL.esc(f.date || '')}</span>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <button class="pm-vl-btn" style="padding:5px 8px;font-size:11px;" data-rep-ps="${VL.esc(f.id)}" title="Almashtirish">🔄</button>
                  <button class="pm-vl-btn danger" style="padding:5px 8px;font-size:11px;" data-del-ps="${VL.esc(f.id)}" title="O‘chirish">🗑️</button>
                </div>
              </div>
            `;
          }).join('')
        : `
          <div style="text-align:center;padding:34px 16px;background:var(--card);border:1px solid var(--border);border-radius:20px;">
            <div style="font-size:42px;margin-bottom:8px;">📂</div>
            <h4 style="font-size:15.5px;font-weight:900;margin-bottom:5px;">Shaxsiy kutubxona bo‘sh</h4>
            <p style="font-size:12.5px;color:var(--muted);">O‘z konspekt, slayd yoki PDF kitoblaringizni yuklab, ilova ichida saqlang.</p>
          </div>
        `;

      panel.innerHTML = `
        <div class="pm-lib-quota">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span style="font-size:11px;font-weight:800;opacity:0.88;">${lim.label}</span>
            <b style="font-size:13px;">${count} / ${lim.maxFiles} fayl</b>
          </div>
          <div class="pm-lib-qbar">
            <div class="pm-lib-qfill ${isWarn ? 'warn' : ''}" style="width:${pctMB}%;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;flex-wrap:wrap;">
            <span>Xotira: <b>${usedMB} MB</b> / ${lim.maxMB === 1000 ? '1 GB (1000 MB)' : lim.maxMB + ' MB'}</span>
            ${!VL.isProUser()
              ? `<button class="pm-vl-btn" style="background:#fff;color:#1E3A8A;border:none;padding:5px 10px;font-size:11px;" id="pm-lib-go-pro">👑 PRO (10 fayl / 1 GB)</button>`
              : `<span style="color:#34D399;font-weight:800;">✓ PRO kvota faol</span>`}
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <button class="pm-vl-btn primary" style="flex:1;padding:12px;" id="pm-lib-up-btn">➕ Yangi shaxsiy fayl yuklash</button>
        </div>

        <div class="pm-lib-list">${listHtml}</div>
      `;

      const proBtn = document.getElementById('pm-lib-go-pro');
      if (proBtn) {
        proBtn.addEventListener('click', () => {
          VL.close();
          window.dispatchEvent(new CustomEvent('pm:openModule', { detail: { module: 'pro_upgrade' } }));
          VL.toast('👑 PRO obuna orqali 10 tagacha fayl (1 GB) yuklashingiz mumkin!');
        });
      }

      document.getElementById('pm-lib-up-btn').addEventListener('click', () => {
        if (count >= lim.maxFiles) {
          VL.toast(VL.isProUser()
            ? `⚠️ Maksimal ${lim.maxFiles} ta fayl limitiga yetdingiz. Eskisini 🔄 almashtiring yoki o‘chiring.`
            : `🔒 Oddiy rejimda maks. 2 ta fayl! Almashtirish (🔄) yoki PRO (10 ta) dan foydalaning.`);
          return;
        }
        openPersonalUploadModal(null, rootContainer);
      });

      panel.querySelectorAll('[data-read-pers]').forEach(card => {
        card.addEventListener('click', () => openPersonalFileReader(card.getAttribute('data-read-pers')));
      });
      panel.querySelectorAll('[data-rep-ps]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openPersonalUploadModal(btn.getAttribute('data-rep-ps'), rootContainer);
        });
      });
      panel.querySelectorAll('[data-del-ps]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          libState.personalFiles = libState.personalFiles.filter(x => x.id !== btn.getAttribute('data-del-ps'));
          saveLibState();
          VL.toast('🗑️ Fayl o‘chirildi, kvota bo‘shatildi');
          VL.renderLibrary(rootContainer);
        });
      });
    }

    function openPersonalUploadModal(replaceId, rootContainer) {
      libState.replacingPersonalId = replaceId;
      const existing = replaceId ? libState.personalFiles.find(x => x.id === replaceId) : null;
      const lim = getQuotaLimits();
      const usedOtherMB = getUsedMB(replaceId);
      const freeMB = Math.max(0, +(lim.maxMB - usedOtherMB).toFixed(1));
      const topics = VL.getTopicsList();

      let pickedDataUrl = existing ? (existing.dataUrl || '') : '';
      let pickedText = existing ? (existing.textPreview || '') : '';
      let pickedMime = existing ? (existing.mime || 'application/pdf') : 'application/pdf';

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:16px;font-weight:900;">${existing ? '🔄 Shaxsiy faylni almashtirish' : '📤 Yangi shaxsiy fayl yuklash'}</h3>
          <button class="pm-vl-btn" id="ps-u-x">✕</button>
        </div>
        <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">
          Bo‘sh joy: <b>${freeMB} MB</b> • Limit: <b>${lim.maxFiles} fayl / ${lim.maxMB === 1000 ? '1 GB' : lim.maxMB + ' MB'}</b>
        </p>

        <div class="pm-vl-field">
          <label>Fayl tanlash (PDF, DOCX, PPTX, TXT, Rasm)</label>
          <input type="file" id="ps-u-file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.webp">
        </div>
        <div class="pm-vl-field">
          <label>Fayl nomi</label>
          <input type="text" id="ps-u-name" value="${VL.esc(existing ? existing.name : '')}" placeholder="Masalan: 3-mavzu_Konspekt.pdf">
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Hajmi (MB)</label>
            <input type="number" id="ps-u-size" step="0.1" min="0.1" max="${lim.maxMB}" value="${existing ? existing.sizeMB : '5.0'}">
          </div>
          <div class="pm-vl-field">
            <label>Mavzuga biriktirish</label>
            <select id="ps-u-topic">
              ${topics.map(t => `<option value="${VL.esc(t.id)}" ${existing && existing.topicId === t.id ? 'selected' : ''}>${t.num}. ${VL.esc(t.title)}</option>`).join('')}
              <option value="all" ${existing && existing.topicId === 'all' ? 'selected' : ''}>Umumiy fan</option>
            </select>
          </div>
        </div>
        <div class="pm-vl-field">
          <label>Shaxsiy izoh (ixtiyoriy)</label>
          <textarea id="ps-u-note" rows="2" placeholder="Imtihon uchun muhim sahifalar...">${VL.esc(existing ? existing.note : '')}</textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="ps-u-cancel">Bekor qilish</button>
          <button class="pm-vl-btn emerald" id="ps-u-save">${existing ? '🔄 Almashtirish' : '💾 Yuklash'}</button>
        </div>
      `;

      document.getElementById('ps-u-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        document.getElementById('ps-u-name').value = file.name;
        const mb = Math.max(0.1, +(file.size / (1024 * 1024)).toFixed(1));
        document.getElementById('ps-u-size').value = mb;
        pickedMime = file.type || 'application/octet-stream';
        pickedDataUrl = '';
        pickedText = '';

        // Kichik TXT yoki Rasm fayllarni ilova ichida darhol ko'rish uchun o'qib olamiz
        if (file.type === 'text/plain' && file.size <= 300 * 1024) {
          const r = new FileReader();
          r.onload = () => { pickedText = String(r.result || ''); };
          r.readAsText(file);
        } else if (file.type.startsWith('image/') && file.size <= 1.5 * 1024 * 1024) {
          const r = new FileReader();
          r.onload = () => { pickedDataUrl = String(r.result || ''); };
          r.readAsDataURL(file);
        }
      });

      document.getElementById('ps-u-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('ps-u-cancel').addEventListener('click', () => VL.closeModal());
      document.getElementById('ps-u-save').addEventListener('click', () => {
        const name = document.getElementById('ps-u-name').value.trim();
        const sizeMB = parseFloat(document.getElementById('ps-u-size').value);
        const topicId = document.getElementById('ps-u-topic').value;
        const note = document.getElementById('ps-u-note').value.trim();

        if (!name) {
          VL.toast('⚠️ Fayl nomini kiriting!');
          return;
        }
        if (isNaN(sizeMB) || sizeMB <= 0) {
          VL.toast('⚠️ To‘g‘ri fayl hajmini (MB) kiriting!');
          return;
        }
        if (usedOtherMB + sizeMB > lim.maxMB) {
          VL.toast(`⚠️ Kvota yetarli emas! Bo‘sh joy: ${freeMB} MB.`);
          return;
        }

        const date = new Date().toISOString().slice(0, 10);
        const obj = {
          id: existing ? existing.id : 'ps_' + Date.now(),
          name,
          sizeMB: +sizeMB.toFixed(1),
          topicId,
          note,
          date,
          mime: pickedMime,
          dataUrl: pickedDataUrl,
          textPreview: pickedText
        };

        if (existing) {
          const idx = libState.personalFiles.findIndex(x => x.id === existing.id);
          if (idx !== -1) libState.personalFiles[idx] = obj;
          VL.toast('✅ Shaxsiy fayl almashtirildi!');
        } else {
          libState.personalFiles.unshift(obj);
          VL.toast(`✅ «${name}» shaxsiy kutubxonaga yuklandi!`);
        }

        saveLibState();
        VL.closeModal();
        VL.renderLibrary(rootContainer);
      });

      document.getElementById('pm-vl-modal').classList.add('open');
    }

    function openPersonalFileReader(id) {
      const f = libState.personalFiles.find(x => x.id === id);
      if (!f) return;

      let previewHtml = '';
      if (f.dataUrl && f.mime && f.mime.startsWith('image/')) {
        previewHtml = `<div class="pm-lib-reader-body" style="text-align:center;"><img src="${f.dataUrl}" alt="${VL.esc(f.name)}" style="max-width:100%;border-radius:12px;"></div>`;
      } else if (f.textPreview) {
        previewHtml = `<div class="pm-lib-reader-body"><pre style="white-space:pre-wrap;font-family:inherit;">${VL.esc(f.textPreview)}</pre></div>`;
      } else {
        previewHtml = `
          <div class="pm-lib-reader-body">
            <h4>📁 Shaxsiy fayl ma’lumoti</h4>
            <p>${VL.esc(f.note || 'Ushbu fayl shaxsiy kutubxonangizda saqlangan.')}</p>
            <p style="font-size:12px;color:var(--muted);margin-top:8px;">
              ℹ️ Bulutli xotira (Supabase Storage / Cloudflare R2) ulanganda PDF/DOCX fayllar to‘liq ko‘rish oynasida ochiladi.
            </p>
          </div>
        `;
      }

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <h3 style="font-size:15.5px;font-weight:900;">${VL.esc(f.name)}</h3>
          <button class="pm-vl-btn" id="ps-r-x">✕</button>
        </div>
        <div class="pm-lib-tags" style="margin-bottom:6px;">
          <span class="pm-lib-tag primary">${VL.esc(VL.getTopicLabel(f.topicId))}</span>
          <span class="pm-lib-tag">${f.sizeMB} MB</span>
          <span class="pm-lib-tag">${VL.esc(f.date || '')}</span>
        </div>
        ${previewHtml}
        <div style="display:flex;justify-content:flex-end;">
          <button class="pm-vl-btn primary" id="ps-r-close">Yopish</button>
        </div>
      `;
      document.getElementById('ps-r-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('ps-r-close').addEventListener('click', () => VL.closeModal());
      document.getElementById('pm-vl-modal').classList.add('open');
    }
  }

  if (window.PM_VIDEO_LIB) {
    attachLibraryModule();
  } else {
    window.addEventListener('DOMContentLoaded', attachLibraryModule);
    window.addEventListener('pm:ready', attachLibraryModule);
  }
})();
