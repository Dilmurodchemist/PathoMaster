/* ============================================================================
 * PathoMaster v3.0 — 6.1-qism: Mikroskopiya va Laboratoriya Markazi
 * Fayl: js/06-microscope-lab.js
 * Global obyekt: window.PM_MICRO_LAB
 * Vazifasi:
 *  - #view-atlas ichida va #pm-overlays-root da 4 ta laboratoriya modulini boshqarish:
 *      1) microscope   (Virtual Mikroskop — shu faylda)
 *      2) norma_patho  (Norma vs Patologiya — 6.2)
 *      3) stains       (Bo'yoqlar laboratoriyasi — 6.3)
 *      4) macro_trainer(Makropreparat trenajyori — 6.4)
 *  - Virtual Mikroskop: ×4 / ×10 / ×40 ob'yektivlar, pan, pinch-zoom, belgilar,
 *    "Topish o'yini", Admin rasm yuklash + AI avto-tahlil + effekt/animatsiya sozlamalari.
 * ============================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'pm_v3_micro_lab_v1';

  /* -------------------- 1. YORDAMCHI FUNKSIYALAR -------------------- */
  function isAdminUser() {
    try {
      if (window.PM_ROLES && typeof window.PM_ROLES.hasPermission === 'function') {
        return (
          window.PM_ROLES.hasPermission('upload_content') ||
          window.PM_ROLES.hasPermission('manage_all') ||
          window.PM_ROLES.hasPermission('manage_department')
        );
      }
      const st = window.PM_STATE || {};
      const role = (st.user && st.user.role) || st.role || '';
      return ['super_admin', 'enhanced_admin', 'content_admin', 'dept_head', 'supervisor_admin'].includes(role) || !!st.isStaff;
    } catch (e) {
      return false;
    }
  }

  function isProUser() {
    try {
      const st = window.PM_STATE || {};
      return !!(st.isPro || (st.user && st.user.isPro) || isAdminUser());
    } catch (e) {
      return false;
    }
  }

  function notify(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === 'function') {
      window.showToast(msg);
    } else {
      console.log('[PM_MICRO_LAB]', msg);
    }
  }

  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function escHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* -------------------- 2. STANDART MIKROPREPARATLAR BAZASI -------------------- */
  const DEFAULT_SLIDES = [
    {
      id: 'steatosis',
      short: 'Yog‘li distrofiya',
      title: 'Yog‘li distrofiya (Jigar — Sudan III)',
      stain: 'Sudan III',
      topicId: 't1',
      pro: false,
      bg: '#FFF7ED',
      imgData: '',
      effects: { vignette: true, crosshair: true, smoothZoom: true, pulseAnim: true, filter: 'none' },
      desc: 'Jigar gepatotsitlari sitoplazmasida Sudan III bilan to‘q sariq-qizil rangga bo‘yalgan neytral yog‘ tomchilari (steatoz). Markaziy vena va portal triada saqlangan.',
      targets: [
        { id: 'fat', x: 195, y: 210, r: 54, label: 'Sudan III yog‘ tomchisi', prompt: 'Sudan III bilan to‘q sariq-qizil bo‘yalgan yirik yog‘ tomchisini topib bosing!' },
        { id: 'cv', x: 290, y: 290, r: 54, label: 'Markaziy vena', prompt: 'Jigar bo‘lakchasi markazidagi Markaziy venani topib bosing!' },
        { id: 'triad', x: 420, y: 175, r: 54, label: 'Portal triada', prompt: 'Chekkada joylashgan Portal triadani (tomirlar va o‘t yo‘li) belgilang!' }
      ]
    },
    {
      id: 'miokard',
      short: 'Miokard infarkti',
      title: 'O‘tkir miokard infarkti (H&E)',
      stain: 'Gematoksilin-Eozin (H&E)',
      topicId: 't2',
      pro: false,
      bg: '#FCE7F3',
      imgData: '',
      effects: { vignette: true, crosshair: true, smoothZoom: true, pulseAnim: true, filter: 'none' },
      desc: 'O‘ng tomonda yadrolari erib ketgan (kariolizis) yorqin pushti nekroz zonasi, o‘rtada zich binafsha neytrofil demarkatsiya valigi va chapda tirik yadroli kardiomiotsitlar.',
      targets: [
        { id: 'nec', x: 415, y: 280, r: 64, label: 'Nekroz zonasi (Kariolizis)', prompt: 'Yadrosiz, yorqin pushti Koagulyatsion nekroz zonasini belgilang!' },
        { id: 'neut', x: 286, y: 286, r: 56, label: 'Neytrofil demarkatsiya', prompt: 'Nekroz va tirik to‘qima chegarasidagi Neytrofil infiltratsiya zonasini bosing!' },
        { id: 'viable', x: 145, y: 270, r: 62, label: 'Tirik kardiomiotsitlar', prompt: 'Yadrolari saqlangan Tirik kardiomiotsitlar sohasini topib bosing!' }
      ]
    },
    {
      id: 'tromb',
      short: 'Venoz tromb',
      title: 'Venoz aralash tromb (Zahn chiziqlari — H&E)',
      stain: 'Gematoksilin-Eozin (H&E)',
      topicId: 't4',
      pro: false,
      bg: '#FFF1F2',
      imgData: '',
      effects: { vignette: true, crosshair: true, smoothZoom: true, pulseAnim: true, filter: 'none' },
      desc: 'Tomir devoriga mustahkam yopishgan hayot davomidagi tromb. Och pushti fibrin-trombotsit va to‘q qizil eritrotsit qatlamlari (Zahn chiziqlari) almashinadi.',
      targets: [
        { id: 'zahn', x: 285, y: 255, r: 58, label: 'Zahn chizig‘i (Fibrin)', prompt: 'Och pushti to‘lqinsimon Zahn chizig‘ini (trombotsit-fibrin qatlami) bosing!' },
        { id: 'rbc', x: 335, y: 345, r: 56, label: 'Eritrotsitlar qatlami', prompt: 'To‘q qizil rangli Eritrotsitlar to‘plangan qatlamni belgilang!' },
        { id: 'wall', x: 135, y: 280, r: 58, label: 'Vena devori (Endoteliy)', prompt: 'Tromb yopishib turgan Vena devori (endoteliy) qismini topib bosing!' }
      ]
    },
    {
      id: 'adeno',
      short: 'Adenokarsinoma',
      title: 'Me’da/Ichak adenokarsinomasi (H&E)',
      stain: 'Gematoksilin-Eozin (H&E)',
      topicId: 't5',
      pro: true,
      bg: '#F5F3FF',
      imgData: '',
      effects: { vignette: true, crosshair: true, smoothZoom: true, pulseAnim: true, filter: 'none' },
      desc: 'Noto‘g‘ri shaklli atipik bezlar desmoplastik stromaga infiltrativ o‘sib kirgan. Hujayra polimorfizmi, giperxrom yadrolar va patologik mitozlar yaqqol ko‘rinadi.',
      targets: [
        { id: 'gland', x: 225, y: 245, r: 58, label: 'Atipik o‘sma bezi', prompt: 'Ko‘p qatorli giperxrom yadroli Atipik o‘sma bezini topib bosing!' },
        { id: 'mitosis', x: 375, y: 235, r: 52, label: 'Patologik mitoz', prompt: 'Yadrolari bo‘linayotgan Patologik mitoz zonasini belgilang!' },
        { id: 'stroma', x: 295, y: 385, r: 56, label: 'Desmoplastik stroma', prompt: 'O‘sma bezlari o‘sib kirgan pushti fibroz (Desmoplastik) stromani bosing!' }
      ]
    }
  ];

  /* -------------------- 3. HOLAT (STATE) -------------------- */
  const state = {
    activeTab: 'microscope', // microscope | norma_patho | stains | macro_trainer
    slides: [],
    slideId: 'steatosis',
    obj: 10,
    zoom: 1.45,
    panX: 0,
    panY: 0,
    labelsOn: true,
    gameOn: false,
    gameIdx: 0,
    gameFound: [],
    pulseMark: null,
    imgCache: {},
    drag: { active: false, moved: false, sx: 0, sy: 0, px: 0, py: 0, pinchDist: 0, pinchZoom: 1 }
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.slides) && parsed.slides.length) {
          state.slides = parsed.slides;
          return;
        }
      }
    } catch (e) {}
    state.slides = JSON.parse(JSON.stringify(DEFAULT_SLIDES));
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ slides: state.slides }));
    } catch (e) {
      notify('⚠️ Xotira to‘ldi (rasm hajmini kichraytirib yuklang).');
    }
  }

  /* -------------------- 4. CSS USLUBLAR (YORUG' & TUNGI MAVZU) -------------------- */
  function injectStyles() {
    if (document.getElementById('pm-micro-lab-css')) return;
    const style = document.createElement('style');
    style.id = 'pm-micro-lab-css';
    style.textContent = `
      .pm-ml-section {
        margin-top: 16px;
        background: var(--card, #fff);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 24px;
        padding: 15px;
        box-shadow: var(--shadow, 0 10px 28px rgba(15,23,42,0.06));
      }
      .pm-ml-head {
        display: flex; justify-content: space-between; align-items: center; gap: 10px;
        margin-bottom: 12px;
      }
      .pm-ml-head h3 { font-size: 15.5px; font-weight: 900; color: var(--text, #0F172A); margin: 0; }
      .pm-ml-grid {
        display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;
      }
      .pm-ml-card {
        background: var(--card-soft, #F8FAFC);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 13px 12px;
        cursor: pointer;
        transition: transform 0.15s, border-color 0.2s;
        display: flex; flex-direction: column; gap: 6px;
      }
      .pm-ml-card:active { transform: scale(0.97); }
      .pm-ml-card:hover { border-color: var(--primary, #2563EB); }
      .pm-ml-ico {
        width: 38px; height: 38px; border-radius: 12px;
        display: flex; align-items: center; justify-content: center; font-size: 19px;
      }
      .pm-ml-card b { font-size: 13px; color: var(--text, #0F172A); }
      .pm-ml-card span { font-size: 11px; color: var(--muted, #64748B); line-height: 1.3; }

      /* OVERLAY */
      #pm-micro-overlay {
        position: fixed; inset: 0; z-index: 86;
        background: var(--bg, #F1F5F9);
        display: none; flex-direction: column;
        max-width: 640px; margin: 0 auto;
      }
      #pm-micro-overlay.open { display: flex; }
      .pm-ml-ov-top {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 14px 16px 10px;
        background: var(--card, #fff);
        border-bottom: 1px solid var(--border, #E2E8F0);
      }
      .pm-ml-ov-body {
        flex: 1; overflow-y: auto; padding: 14px 16px calc(28px + env(safe-area-inset-bottom, 0px));
      }
      .pm-ml-ov-body::-webkit-scrollbar { width: 0; }
      .pm-ml-tabs {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
        background: var(--card, #fff); padding: 5px; border-radius: 16px;
        border: 1px solid var(--border, #E2E8F0); margin-bottom: 12px;
      }
      .pm-ml-tab {
        padding: 8px 4px; text-align: center; border-radius: 12px;
        font-size: 11px; font-weight: 800; color: var(--muted, #64748B);
        cursor: pointer; transition: 0.2s; border: none; background: transparent;
      }
      .pm-ml-tab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
      }

      /* VIRTUAL MICROSCOPE */
      .pm-ms-chips {
        display: flex; gap: 7px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 10px;
      }
      .pm-ms-chips::-webkit-scrollbar { height: 0; }
      .pm-ms-chip {
        padding: 7px 12px; border-radius: 99px; white-space: nowrap;
        background: var(--card, #fff); border: 1.5px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B); font-size: 11.5px; font-weight: 800; cursor: pointer;
      }
      .pm-ms-chip.active {
        border-color: var(--primary, #2563EB); color: var(--primary, #2563EB);
        background: rgba(37,99,235,0.1);
      }
      .pm-ms-stage {
        position: relative; width: 100%; height: 320px; border-radius: 24px;
        background: radial-gradient(circle at 50% 50%, #111827 0%, #030712 100%);
        border: 2px solid var(--border, #E2E8F0); overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        margin-bottom: 12px; touch-action: none; user-select: none;
      }
      .pm-ms-ring {
        position: relative; width: 288px; height: 288px; border-radius: 50%;
        overflow: hidden; border: 5px solid #1E293B;
        box-shadow: 0 0 0 2px rgba(56,189,248,0.35), inset 0 0 24px rgba(0,0,0,0.65);
        cursor: grab;
      }
      .pm-ms-ring:active { cursor: grabbing; }
      .pm-ms-ring canvas { width: 100%; height: 100%; display: block; }
      .pm-ms-cross {
        position: absolute; inset: 0; pointer-events: none;
        background:
          linear-gradient(to right, transparent 49.6%, rgba(255,255,255,0.18) 49.8%, rgba(255,255,255,0.18) 50.2%, transparent 50.4%),
          linear-gradient(to bottom, transparent 49.6%, rgba(255,255,255,0.18) 49.8%, rgba(255,255,255,0.18) 50.2%, transparent 50.4%);
      }
      .pm-ms-hud {
        position: absolute; left: 10px; right: 10px;
        display: flex; justify-content: space-between; align-items: center;
        pointer-events: none; z-index: 4;
      }
      .pm-ms-hud.top { top: 10px; }
      .pm-ms-hud.bot { bottom: 10px; }
      .pm-ms-pill {
        background: rgba(15,23,42,0.78); backdrop-filter: blur(6px);
        color: #F8FAFC; border: 1px solid rgba(255,255,255,0.18);
        padding: 5px 10px; border-radius: 99px; font-size: 11px; font-weight: 800;
        pointer-events: auto;
      }
      .pm-ms-zbtn {
        width: 32px; height: 32px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.22); background: rgba(15,23,42,0.82);
        color: #fff; font-size: 15px; font-weight: 900; cursor: pointer; pointer-events: auto;
      }
      .pm-ms-controls {
        display: grid; grid-template-columns: repeat(3, 1fr) auto auto;
        gap: 6px; margin-bottom: 12px; align-items: center;
      }
      .pm-ms-obj {
        padding: 9px 6px; border-radius: 12px; font-size: 12px; font-weight: 900;
        border: 1.5px solid var(--border, #E2E8F0); background: var(--card, #fff);
        color: var(--text, #0F172A); cursor: pointer;
      }
      .pm-ms-obj.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff; border-color: transparent;
      }
      .pm-ms-btn {
        padding: 9px 10px; border-radius: 12px; font-size: 11.5px; font-weight: 800;
        border: 1.5px solid var(--border, #E2E8F0); background: var(--card, #fff);
        color: var(--text, #0F172A); cursor: pointer;
      }
      .pm-ms-btn.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff; border-color: transparent;
      }
      .pm-ms-info {
        background: var(--card, #fff); border: 1.5px solid rgba(37,99,235,0.28);
        border-left: 4px solid var(--primary, #2563EB);
        border-radius: 18px; padding: 12px 14px; margin-bottom: 12px;
      }
      .pm-ms-info h4 { font-size: 13.5px; font-weight: 900; color: var(--primary, #2563EB); margin: 0 0 4px; }
      .pm-ms-info p { font-size: 12.2px; line-height: 1.5; color: var(--text, #0F172A); margin: 0; }
      .pm-ms-banner {
        background: linear-gradient(135deg, rgba(124,58,237,0.12), rgba(37,99,235,0.12));
        border: 1.5px solid rgba(124,58,237,0.35); border-radius: 16px;
        padding: 11px 13px; margin-bottom: 10px; font-size: 12px;
      }
      .pm-ms-banner.ok { background: rgba(16,185,129,0.13); border-color: rgba(16,185,129,0.45); }

      /* ADMIN MODAL */
      .pm-ml-modal-bg {
        position: fixed; inset: 0; z-index: 95;
        background: rgba(0,0,0,0.58); backdrop-filter: blur(4px);
        display: none; align-items: flex-end; justify-content: center;
      }
      .pm-ml-modal-bg.open { display: flex; }
      .pm-ml-modal {
        width: 100%; max-width: 600px; max-height: 88vh; overflow-y: auto;
        background: var(--card, #fff); color: var(--text, #0F172A);
        border-radius: 26px 26px 0 0; padding: 18px;
        border-top: 1px solid var(--border, #E2E8F0);
      }
      .pm-ml-inp {
        width: 100%; padding: 10px 12px; border-radius: 12px;
        border: 1.5px solid var(--border, #E2E8F0); background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A); font-size: 13px; font-weight: 600; margin-top: 4px;
      }
      .pm-ml-row { margin-bottom: 10px; }
      .pm-ml-row label { font-size: 11.5px; font-weight: 800; color: var(--muted, #64748B); display: block; }
      .pm-ml-checks { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
      .pm-ml-check {
        display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700;
        padding: 6px 10px; border-radius: 10px; background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0); cursor: pointer;
      }
      .pm-ml-primary {
        width: 100%; padding: 12px; border-radius: 14px; border: none;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff; font-size: 13.5px; font-weight: 800; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- 5. #view-atlas GA KARTA ULASH VA OVERLAY -------------------- */
  function mountAtlasSection() {
    const atlas = document.getElementById('view-atlas');
    if (!atlas || document.getElementById('pm-micro-lab-entry')) return;

    const sec = document.createElement('div');
    sec.id = 'pm-micro-lab-entry';
    sec.className = 'pm-ml-section';
    sec.innerHTML = `
      <div class="pm-ml-head">
        <h3>🔬 Mikroskopiya & Patologiya Laboratoriyasi</h3>
        <span style="font-size:11px; font-weight:800; color:var(--primary,#2563EB);">4 ta modul</span>
      </div>
      <div class="pm-ml-grid">
        <div class="pm-ml-card" onclick="PM_MICRO_LAB.open('microscope')">
          <div class="pm-ml-ico" style="background:rgba(37,99,235,0.12);">🔬</div>
          <b>Virtual Mikroskop</b>
          <span>×4, ×10, ×40 zoom, belgilar va Topish o‘yini</span>
        </div>
        <div class="pm-ml-card" onclick="PM_MICRO_LAB.open('norma_patho')">
          <div class="pm-ml-ico" style="background:rgba(16,185,129,0.13);">⚖️</div>
          <b>Norma vs Patologiya</b>
          <span>Suriladigan chiziq (Before/After) solishtirish</span>
        </div>
        <div class="pm-ml-card" onclick="PM_MICRO_LAB.open('stains')">
          <div class="pm-ml-ico" style="background:rgba(245,158,11,0.15);">🧪</div>
          <b>Bo‘yoqlar laboratoriyasi</b>
          <span>Sudan III, Kongo qizil, Van-Gizon, Perls, PAS</span>
        </div>
        <div class="pm-ml-card" onclick="PM_MICRO_LAB.open('macro_trainer')">
          <div class="pm-ml-ico" style="background:rgba(124,58,237,0.13);">📋</div>
          <b>Makropreparat trenajyori</b>
          <span>6 qadamli og‘zaki imtihon javob shabloni</span>
        </div>
      </div>
    `;
    atlas.appendChild(sec);
  }

  function ensureOverlay() {
    if (document.getElementById('pm-micro-overlay')) return;
    const root = document.getElementById('pm-overlays-root') || document.body;
    const ov = document.createElement('div');
    ov.id = 'pm-micro-overlay';
    ov.innerHTML = `
      <div class="pm-ml-ov-top">
        <button class="pm-ms-btn" style="padding:6px 10px;" onclick="PM_MICRO_LAB.close()">← Orqaga</button>
        <b id="pm-ml-ov-title" style="font-size:14px;">🔬 Patologiya Laboratoriyasi</b>
        <button class="pm-ms-btn" id="pm-ml-admin-btn" style="padding:6px 10px; display:none;" onclick="PM_MICRO_LAB.openAdminForActiveTab()">⚙️ Admin</button>
      </div>
      <div class="pm-ml-ov-body">
        <div class="pm-ml-tabs">
          <button class="pm-ml-tab active" data-tab="microscope" onclick="PM_MICRO_LAB.switchTab('microscope')">🔬 Mikroskop</button>
          <button class="pm-ml-tab" data-tab="norma_patho" onclick="PM_MICRO_LAB.switchTab('norma_patho')">⚖️ Norma/Pat</button>
          <button class="pm-ml-tab" data-tab="stains" onclick="PM_MICRO_LAB.switchTab('stains')">🧪 Bo‘yoqlar</button>
          <button class="pm-ml-tab" data-tab="macro_trainer" onclick="PM_MICRO_LAB.switchTab('macro_trainer')">📋 Makro 6</button>
        </div>
        <div id="pm-ml-stage-container"></div>
      </div>
    `;
    root.appendChild(ov);
    ensureAdminModal();
  }

  /* -------------------- 6. VIRTUAL MIKROSKOP RENDERI VA BOSHQARUVI -------------------- */
  function getActiveSlide() {
    return state.slides.find(function (s) { return s.id === state.slideId; }) || state.slides[0];
  }

  function renderMicroscopeTab(container) {
    const slide = getActiveSlide();
    const adminBtnHtml = isAdminUser()
      ? `<button class="pm-ms-chip" style="border-color:var(--emerald,#10B981); color:var(--emerald,#10B981);" onclick="PM_MICRO_LAB.openSlideAdminModal()">➕ Preparat yuklash</button>`
      : '';

    const chipsHtml = state.slides.map(function (s, idx) {
      const lock = s.pro && !isProUser() ? ' 👑' : '';
      return `<button class="pm-ms-chip ${s.id === state.slideId ? 'active' : ''}" onclick="PM_MICRO_LAB.selectSlide('${s.id}')">${idx + 1}. ${escHtml(s.short)}${lock}</button>`;
    }).join('') + adminBtnHtml;

    const scaleMap = { 4: '500 µm', 10: '200 µm', 40: '50 µm' };

    container.innerHTML = `
      <div class="pm-ms-chips">${chipsHtml}</div>

      <div class="pm-ms-banner" id="pm-ms-game-box" style="display:${state.gameOn ? 'block' : 'none'};"></div>

      <div class="pm-ms-stage">
        <div class="pm-ms-hud top">
          <span class="pm-ms-pill" id="pm-ms-stain">${escHtml(slide.stain)}</span>
          <span class="pm-ms-pill" id="pm-ms-mag">Ob’yektiv ×${state.obj} • ${scaleMap[state.obj] || '100 µm'}</span>
        </div>

        <div class="pm-ms-ring" id="pm-ms-ring">
          <canvas id="pm-ms-canvas" width="576" height="576"></canvas>
          <div class="pm-ms-cross" id="pm-ms-cross" style="display:${slide.effects && slide.effects.crosshair === false ? 'none' : 'block'};"></div>
        </div>

        <div class="pm-ms-hud bot">
          <span class="pm-ms-pill">Surish / Pinch-Zoom</span>
          <div style="display:flex; gap:5px;">
            <button class="pm-ms-zbtn" onclick="PM_MICRO_LAB.zoomStep(1.22)" title="Yaqinlashtirish">+</button>
            <button class="pm-ms-zbtn" onclick="PM_MICRO_LAB.zoomStep(0.82)" title="Uzoqlashtirish">−</button>
            <button class="pm-ms-zbtn" onclick="PM_MICRO_LAB.resetView()" title="Markazlash">↺</button>
          </div>
        </div>
      </div>

      <div class="pm-ms-controls">
        <button class="pm-ms-obj ${state.obj === 4 ? 'active' : ''}" onclick="PM_MICRO_LAB.setObjective(4)">×4</button>
        <button class="pm-ms-obj ${state.obj === 10 ? 'active' : ''}" onclick="PM_MICRO_LAB.setObjective(10)">×10</button>
        <button class="pm-ms-obj ${state.obj === 40 ? 'active' : ''}" onclick="PM_MICRO_LAB.setObjective(40)">×40</button>
        <button class="pm-ms-btn ${state.labelsOn ? 'active' : ''}" onclick="PM_MICRO_LAB.toggleLabels()">🏷️ ${state.labelsOn ? 'YOQ' : 'O‘CH'}</button>
        <button class="pm-ms-btn ${state.gameOn ? 'active' : ''}" onclick="PM_MICRO_LAB.toggleGame()">🎯 Topish</button>
      </div>

      <div class="pm-ms-info">
        <h4>🔬 ${escHtml(slide.title)}</h4>
        <p>${escHtml(slide.desc)}</p>
      </div>
    `;

    bindMicroscopePointer();
    if (state.gameOn) updateGameBanner();
    drawSlide();
  }

  function bindMicroscopePointer() {
    const ring = document.getElementById('pm-ms-ring');
    const canvas = document.getElementById('pm-ms-canvas');
    if (!ring || !canvas) return;

    ring.addEventListener('pointerdown', function (e) {
      state.drag.active = true;
      state.drag.moved = false;
      state.drag.sx = e.clientX;
      state.drag.sy = e.clientY;
      state.drag.px = state.panX;
      state.drag.py = state.panY;
      try { ring.setPointerCapture(e.pointerId); } catch (err) {}
    });

    ring.addEventListener('pointermove', function (e) {
      if (!state.drag.active) return;
      const dx = e.clientX - state.drag.sx;
      const dy = e.clientY - state.drag.sy;
      if (Math.hypot(dx, dy) > 6) state.drag.moved = true;
      const ratio = 576 / (ring.clientWidth || 288);
      state.panX = state.drag.px + dx * ratio;
      state.panY = state.drag.py + dy * ratio;
      clampPan();
      drawSlide();
    });

    ring.addEventListener('pointerup', function (e) {
      if (!state.drag.active) return;
      const wasClick = !state.drag.moved;
      state.drag.active = false;
      if (wasClick && state.gameOn) {
        const rect = canvas.getBoundingClientRect();
        const cx = (e.clientX - rect.left) * (576 / rect.width);
        const cy = (e.clientY - rect.top) * (576 / rect.height);
        const wx = (cx - 288 - state.panX) / state.zoom + 288;
        const wy = (cy - 288 - state.panY) / state.zoom + 288;
        checkGameHit(wx, wy);
      }
    });

    ring.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoomStep(e.deltaY < 0 ? 1.14 : 0.88);
    }, { passive: false });

    // Pinch-zoom (telefon va Redmi Pad 2 uchun)
    ring.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        state.drag.active = false;
        state.drag.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        state.drag.pinchZoom = state.zoom;
      }
    }, { passive: true });

    ring.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && state.drag.pinchDist > 0) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        state.zoom = Math.max(0.95, Math.min(4.2, state.drag.pinchZoom * (dist / state.drag.pinchDist)));
        clampPan();
        drawSlide();
      }
    }, { passive: true });
  }

  function clampPan() {
    const maxPan = Math.max(0, (state.zoom - 0.95) * 205);
    state.panX = Math.max(-maxPan, Math.min(maxPan, state.panX));
    state.panY = Math.max(-maxPan, Math.min(maxPan, state.panY));
  }

  function zoomStep(factor) {
    state.zoom = Math.max(0.95, Math.min(4.2, state.zoom * factor));
    clampPan();
    drawSlide();
  }

  function setObjective(mag) {
    state.obj = mag;
    state.zoom = mag === 4 ? 1.0 : (mag === 10 ? 1.55 : 2.75);
    clampPan();
    renderActiveTab();
  }

  function resetView() {
    state.obj = 10;
    state.zoom = 1.45;
    state.panX = 0;
    state.panY = 0;
    renderActiveTab();
  }

  function selectSlide(id) {
    const found = state.slides.find(function (s) { return s.id === id; });
    if (!found) return;
    if (found.pro && !isProUser()) {
      notify('👑 Bu mikropreparat PRO rejimda ochiladi.');
      return;
    }
    state.slideId = id;
    state.gameIdx = 0;
    state.gameFound = [];
    state.pulseMark = null;
    state.panX = 0;
    state.panY = 0;
    state.obj = 10;
    state.zoom = 1.45;
    renderActiveTab();
  }

  function toggleLabels() {
    state.labelsOn = !state.labelsOn;
    renderActiveTab();
  }

  function toggleGame() {
    const slide = getActiveSlide();
    if (!slide.targets || !slide.targets.length) {
      notify('ℹ️ Ushbu preparatda topish nuqtalari hali belgilanmagan.');
      return;
    }
    state.gameOn = !state.gameOn;
    state.gameIdx = 0;
    state.gameFound = [];
    state.pulseMark = null;
    renderActiveTab();
  }

  function updateGameBanner(feedbackHtml) {
    const box = document.getElementById('pm-ms-game-box');
    if (!box) return;
    const slide = getActiveSlide();
    const total = (slide.targets || []).length;
    if (state.gameIdx >= total) {
      box.className = 'pm-ms-banner ok';
      box.innerHTML = `<b>🏆 Barakalla! (${total}/${total})</b><br>Barcha gistologik tuzilmalarni to‘g‘ri topdingiz!`;
    } else {
      const cur = slide.targets[state.gameIdx];
      box.className = 'pm-ms-banner';
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:3px;">
          <b>🎯 TOPISH O‘YINI (${state.gameIdx + 1}/${total})</b>
          <b>${state.gameFound.length}/${total}</b>
        </div>
        <div>${escHtml(cur.prompt)}</div>
        ${feedbackHtml ? `<div style="margin-top:4px;">${feedbackHtml}</div>` : ''}
      `;
    }
  }

  function checkGameHit(wx, wy) {
    const slide = getActiveSlide();
    if (!slide.targets || state.gameIdx >= slide.targets.length) return;
    const t = slide.targets[state.gameIdx];
    const dist = Math.hypot(wx - t.x, wy - t.y);
    if (dist <= (t.r || 54) + 18) {
      state.gameFound.push(t.id);
      state.pulseMark = { x: t.x, y: t.y, ok: true };
      state.gameIdx++;
      updateGameBanner(`<span style="color:var(--emerald,#10B981); font-weight:800;">✅ To‘g‘ri! «${escHtml(t.label)}» topildi!</span>`);
      if (state.gameIdx >= slide.targets.length) notify('🏆 Barcha tuzilmalar topildi!');
    } else {
      state.pulseMark = { x: wx, y: wy, ok: false };
      updateGameBanner(`<span style="color:var(--danger,#EF4444); font-weight:700;">❌ Bu joy emas. Surib yoki ×4/×10 da qayta urining.</span>`);
    }
    drawSlide();
  }

  /* -------------------- 7. CANVAS CHIZISH (RASM + PROSEDURAL GISTOLOGIYA) -------------------- */
  function drawSlide() {
    const canvas = document.getElementById('pm-ms-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const slide = getActiveSlide();
    const eff = slide.effects || {};

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = slide.bg || '#FFF7ED';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (eff.filter === 'contrast') ctx.filter = 'contrast(1.25) saturate(1.18)';
    else if (eff.filter === 'warm') ctx.filter = 'sepia(0.18) saturate(1.25)';
    else ctx.filter = 'none';

    ctx.translate(288 + state.panX, 288 + state.panY);
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-288, -288);

    if (slide.imgData) {
      let img = state.imgCache[slide.id];
      if (!img) {
        img = new Image();
        img.onload = function () { drawSlide(); };
        img.src = slide.imgData;
        state.imgCache[slide.id] = img;
      }
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, W, H);
      }
    } else {
      drawProceduralHistology(ctx, slide.id);
    }

    ctx.filter = 'none';

    if (state.pulseMark) {
      ctx.beginPath();
      ctx.arc(state.pulseMark.x, state.pulseMark.y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = state.pulseMark.ok ? '#10B981' : '#EF4444';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    const targets = slide.targets || [];
    if (!state.gameOn && state.labelsOn) {
      targets.forEach(function (t, i) { drawPin(ctx, t.x, t.y, (i + 1) + '. ' + t.label, '#1E3A8A'); });
    } else if (state.gameOn) {
      targets.forEach(function (t) {
        if (state.gameFound.includes(t.id)) drawPin(ctx, t.x, t.y, '✓ ' + t.label, '#059669');
      });
    }
    ctx.restore();

    if (eff.vignette !== false) {
      const grad = ctx.createRadialGradient(288, 288, 195, 288, 288, 292);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.46)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawPin(ctx, x, y, text, color) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 13px Inter, sans-serif';
    const tw = ctx.measureText(text).width + 14;
    const bx = Math.min(556 - tw, Math.max(12, x - tw / 2));
    const by = Math.max(12, y - 34);
    ctx.fillStyle = 'rgba(15,23,42,0.86)';
    ctx.fillRect(bx, by, tw, 22);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, bx + 7, by + 15);
    ctx.restore();
  }

  function drawProceduralHistology(ctx, id) {
    const rnd = seededRand(id === 'miokard' ? 202 : id === 'tromb' ? 404 : id === 'adeno' ? 505 : 101);
    if (id === 'miokard') {
      for (let y = 40; y < 536; y += 22) {
        ctx.strokeStyle = '#F472B6'; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(20, y); ctx.bezierCurveTo(100, y + 8, 180, y - 8, 265, y + 3); ctx.stroke();
        for (let x = 55; x < 245; x += 48) {
          ctx.fillStyle = '#4C1D95'; ctx.beginPath(); ctx.ellipse(x, y, 7, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = '#FB7185'; ctx.lineWidth = 15;
        ctx.beginPath(); ctx.moveTo(310, y); ctx.bezierCurveTo(380, y - 10, 460, y + 12, 556, y - 4); ctx.stroke();
      }
      for (let i = 0; i < 210; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#312E81' : '#5B21B6';
        ctx.beginPath(); ctx.arc(258 + rnd() * 58, 35 + rnd() * 505, 3.5 + rnd() * 2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (id === 'tromb') {
      ctx.fillStyle = '#FBCFE8'; ctx.fillRect(20, 20, 130, 536);
      ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(150, 20); ctx.lineTo(150, 556); ctx.stroke();
      for (let b = 0; b < 8; b++) {
        const y0 = 65 + b * 64;
        ctx.fillStyle = b % 2 === 0 ? 'rgba(251,207,232,0.92)' : 'rgba(185,28,28,0.85)';
        ctx.beginPath();
        ctx.moveTo(152, y0 - 24); ctx.bezierCurveTo(260, y0 - 46, 390, y0 + 10, 556, y0 - 20);
        ctx.lineTo(556, y0 + 22); ctx.bezierCurveTo(390, y0 + 48, 260, y0 - 8, 152, y0 + 16);
        ctx.closePath(); ctx.fill();
      }
    } else if (id === 'adeno') {
      const glands = [[155, 165, 48, 32], [225, 245, 58, 38], [355, 155, 44, 28], [375, 245, 50, 34], [170, 355, 52, 30], [415, 365, 48, 34]];
      glands.forEach(function (g) {
        ctx.fillStyle = '#A855F7'; ctx.beginPath(); ctx.ellipse(g[0], g[1], g[2], g[3], 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FAF5FF'; ctx.beginPath(); ctx.ellipse(g[0], g[1], g[2] * 0.5, g[3] * 0.45, 0.2, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      for (let i = 0; i < 120; i++) {
        const x = 55 + rnd() * 466, y = 55 + rnd() * 466;
        if (Math.hypot(x - 290, y - 290) < 46) continue;
        const r = 7 + rnd() * 14;
        ctx.fillStyle = '#EA580C'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#7C2D12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(290, 290, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(219,234,254,0.88)'; ctx.strokeStyle = '#6D28D9'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(420, 175, 36, 26, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  /* -------------------- 8. ADMIN: RASM YUKLASH + AI AVTO-TAHLIL + EFFEKTLAR -------------------- */
  function ensureAdminModal() {
    if (document.getElementById('pm-ms-admin-modal')) return;
    const root = document.getElementById('pm-modals-root') || document.body;
    const m = document.createElement('div');
    m.id = 'pm-ms-admin-modal';
    m.className = 'pm-ml-modal-bg';
    m.onclick = function () { m.classList.remove('open'); };
    m.innerHTML = `
      <div class="pm-ml-modal" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; font-size:15.5px; font-weight:900;">⚙️ Mikropreparat yuklash (Admin)</h3>
          <button class="pm-ms-btn" style="padding:5px 10px;" onclick="document.getElementById('pm-ms-admin-modal').classList.remove('open')">✕</button>
        </div>
        <div class="pm-ml-row">
          <label>Preparat nomi</label>
          <input id="pm-ms-adm-title" class="pm-ml-inp" placeholder="Masalan: Buyrak amiloidozi (Kongo qizil)">
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="pm-ml-row">
            <label>Bo‘yoq turi</label>
            <select id="pm-ms-adm-stain" class="pm-ml-inp">
              <option value="Gematoksilin-Eozin (H&E)">H&E</option>
              <option value="Sudan III">Sudan III</option>
              <option value="Kongo qizil">Kongo qizil</option>
              <option value="Van-Gizon">Van-Gizon</option>
              <option value="Perls reaksiyasi">Perls</option>
              <option value="ShIK (PAS)">ShIK (PAS)</option>
            </select>
          </div>
          <div class="pm-ml-row">
            <label>Kirish darajasi</label>
            <select id="pm-ms-adm-pro" class="pm-ml-inp">
              <option value="0">⚡ Oddiy (Hamma)</option>
              <option value="1">👑 Faqat PRO</option>
            </select>
          </div>
        </div>
        <div class="pm-ml-row">
          <label>Mikropreparat rasmini yuklash (JPG/PNG)</label>
          <input type="file" id="pm-ms-adm-file" accept="image/*" class="pm-ml-inp">
        </div>
        <div class="pm-ml-row">
          <label>Morfologik tahlil (bo‘sh qoldirsangiz AI o‘zi yozadi)</label>
          <textarea id="pm-ms-adm-desc" rows="3" class="pm-ml-inp" placeholder="Bo‘sh qoldiring — AI bo‘yoq va nomga qarab avtomatik tahlil yozadi..."></textarea>
        </div>
        <div class="pm-ml-checks">
          <label class="pm-ml-check"><input type="checkbox" id="pm-ms-eff-vig" checked> 🔬 Okulyar vinyetka</label>
          <label class="pm-ml-check"><input type="checkbox" id="pm-ms-eff-cross" checked> ➕ Kesishma chiziq</label>
          <label class="pm-ml-check"><input type="checkbox" id="pm-ms-eff-con"> ✨ Kontrast filtri</label>
        </div>
        <button class="pm-ml-primary" onclick="PM_MICRO_LAB.saveAdminSlide()">💾 Saqlash va Mikroskopga qo‘shish</button>
      </div>
    `;
    root.appendChild(m);
  }

  function generateAutoAnalysis(title, stain) {
    const t = (title || 'Patologik kesma').trim();
    const stainHint = {
      'Sudan III': 'neytral yog‘ tomchilari to‘q sariq-qizil rangda yaqqol ajralib turadi',
      'Kongo qizil': 'amiloid massalari g‘isht-qizil bo‘yalib, qutblangan nurda olma-yashil tovlanish beradi',
      'Van-Gizon': 'kollagen tolalari yorqin qizil, mushak va epiteliy esa sariq rangda ko‘rinadi',
      'Perls reaksiyasi': 'gemosiderin (temir) donachalari to‘q ko‘k (Berlin ko‘ki) rangda aniqlanadi',
      'ShIK (PAS)': 'glikogen va mukopolisaxaridlar malina-qizil tusda namoyon bo‘ladi'
    }[stain] || 'hujayra yadrolari ko‘k-binafsha, sitoplazma va stroma esa pushti-qizil rangda farqlanadi';

    return `🤖 [AI avto-tahlil] «${t}» mikropreparati (${stain}): ushbu gistologik kesmada ${stainHint}. ×4 ob’yektivda umumiy arxitektonika, ×10 va ×40 da esa hujayra hamda yadro o‘zgarishlari batafsil baholanadi.`;
  }

  function saveAdminSlide() {
    const title = (document.getElementById('pm-ms-adm-title').value || '').trim();
    const stain = document.getElementById('pm-ms-adm-stain').value;
    const isPro = document.getElementById('pm-ms-adm-pro').value === '1';
    let desc = (document.getElementById('pm-ms-adm-desc').value || '').trim();
    const fileInp = document.getElementById('pm-ms-adm-file');
    const file = fileInp && fileInp.files && fileInp.files[0];

    if (!title) return notify('⚠️ Preparat nomini kiriting!');
    if (!desc) desc = generateAutoAnalysis(title, stain);

    const finalize = function (imgData) {
      const newSlide = {
        id: 'ms_' + Date.now(),
        short: title.length > 18 ? title.slice(0, 17) + '…' : title,
        title: title,
        stain: stain,
        topicId: 'custom',
        pro: isPro,
        bg: '#0F172A',
        imgData: imgData || '',
        effects: {
          vignette: document.getElementById('pm-ms-eff-vig').checked,
          crosshair: document.getElementById('pm-ms-eff-cross').checked,
          filter: document.getElementById('pm-ms-eff-con').checked ? 'contrast' : 'none'
        },
        desc: desc,
        targets: [
          { id: 'c1', x: 288, y: 288, r: 65, label: 'Asosiy patologik o‘choq', prompt: 'Preparat markazidagi asosiy patologik o‘choqni bosing!' }
        ]
      };
      state.slides.push(newSlide);
      saveStore();
      state.slideId = newSlide.id;
      document.getElementById('pm-ms-admin-modal').classList.remove('open');
      renderActiveTab();
      notify('✅ Yangi mikropreparat saqlandi!');
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = function () { finalize(reader.result); };
      reader.readAsDataURL(file);
    } else {
      finalize('');
    }
  }

  /* -------------------- 9. TABLAR VA SUB-MODULLAR REGISTRATSIYASI -------------------- */
  const subModules = {};

  function renderActiveTab() {
    const container = document.getElementById('pm-ml-stage-container');
    if (!container) return;

    document.querySelectorAll('#pm-micro-overlay .pm-ml-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.activeTab);
    });

    const admBtn = document.getElementById('pm-ml-admin-btn');
    if (admBtn) admBtn.style.display = isAdminUser() ? 'inline-block' : 'none';

    if (state.activeTab === 'microscope') {
      renderMicroscopeTab(container);
    } else if (subModules[state.activeTab] && typeof subModules[state.activeTab].render === 'function') {
      subModules[state.activeTab].render(container);
    } else {
      container.innerHTML = `
        <div class="pm-ms-info" style="text-align:center; padding:24px;">
          <h4>⏳ Modul yuklanmagan</h4>
          <p>Ushbu bo‘lim keyingi qism (.js fayl) ulangandan so‘ng avtomatik ishga tushadi.</p>
        </div>
      `;
    }
  }

  /* -------------------- 10. GLOBAL API (window.PM_MICRO_LAB) -------------------- */
  const PM_MICRO_LAB = {
    init: function () {
      loadStore();
      injectStyles();
      mountAtlasSection();
      ensureOverlay();
    },
    registerModule: function (name, modApi) {
      subModules[name] = modApi;
      if (document.getElementById('pm-micro-overlay')?.classList.contains('open') && state.activeTab === name) {
        renderActiveTab();
      }
    },
    open: function (tabName, opts) {
      this.init();
      state.activeTab = tabName || 'microscope';
      if (opts && opts.slideId) state.slideId = opts.slideId;
      document.getElementById('pm-micro-overlay').classList.add('open');
      renderActiveTab();
    },
    close: function () {
      const ov = document.getElementById('pm-micro-overlay');
      if (ov) ov.classList.remove('open');
    },
    switchTab: function (tabName) {
      state.activeTab = tabName;
      renderActiveTab();
    },
    openAdminForActiveTab: function () {
      if (state.activeTab === 'microscope') {
        this.openSlideAdminModal();
      } else if (subModules[state.activeTab] && typeof subModules[state.activeTab].openAdmin === 'function') {
        subModules[state.activeTab].openAdmin();
      } else {
        notify('ℹ️ Bu bo‘lim uchun admin oynasi mavjud emas.');
      }
    },
    openSlideAdminModal: function () {
      ensureAdminModal();
      document.getElementById('pm-ms-adm-title').value = '';
      document.getElementById('pm-ms-adm-desc').value = '';
      document.getElementById('pm-ms-adm-file').value = '';
      document.getElementById('pm-ms-admin-modal').classList.add('open');
    },
    saveAdminSlide: saveAdminSlide,
    selectSlide: selectSlide,
    setObjective: setObjective,
    zoomStep: zoomStep,
    resetView: resetView,
    toggleLabels: toggleLabels,
    toggleGame: toggleGame,
    isAdmin: isAdminUser,
    isPro: isProUser,
    notify: notify,
    escHtml: escHtml
  };

  window.PM_MICRO_LAB = PM_MICRO_LAB;

  /* -------------------- 11. TIZIM HODISALARIGA ULANISH -------------------- */
  document.addEventListener('pm:ready', function () { PM_MICRO_LAB.init(); });
  document.addEventListener('pm:tabChanged', function (e) {
    if (e && e.detail && e.detail.tab === 'atlas') {
      PM_MICRO_LAB.init();
    }
  });
  document.addEventListener('pm:openModule', function (e) {
    const d = (e && e.detail) || {};
    if (['microscope', 'norma_patho', 'stains', 'macro_trainer'].includes(d.module)) {
      PM_MICRO_LAB.open(d.module, d);
    }
  });

  if (document.readyState !== 'loading') {
    PM_MICRO_LAB.init();
  } else {
    document.addEventListener('DOMContentLoaded', function () { PM_MICRO_LAB.init(); });
  }
})();
