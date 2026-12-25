/* ============================================================================
 * PathoMaster v3.0 — 6.2-qism: "Norma vs Patologiya" (Before/After Slider)
 * Fayl: js/06-micro-norma-patho.js
 * Ulanishi: window.PM_MICRO_LAB.registerModule('norma_patho', ...)
 * Vazifasi:
 *  - Ekranni o'rtadan suriladigan chiziq (Before/After) bilan 2 ga bo'lib,
 *    sog'lom (Norma) va patologik (Patologiya) tasvirni yonma-yon solishtirish.
 *  - Telefon va planshetda (Redmi Pad 2) pointer/touch bilan silliq boshqaruv.
 *  - Admin 2 ta rasm yuklab, farqlarini yozishi va Oddiy / PRO qilib ajratishi.
 * ============================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'pm_v3_norma_patho_v1';

  /* -------------------- 1. STANDART DEMO JUFTLIKLAR -------------------- */
  const DEFAULT_PAIRS = [
    {
      id: 'np_liver',
      short: 'Jigar: Steatoz',
      title: 'Jigar — Norma vs Yog‘li distrofiya (Steatoz)',
      topicId: 't1',
      pro: false,
      normaLabel: 'Sog‘lom jigar',
      pathoLabel: 'Yog‘li distrofiya',
      normaImg: '',
      pathoImg: '',
      preset: 'liver',
      diffs: [
        'Rangi: Sog‘lom jigar to‘q qizil-qo‘ng‘ir; steatozda sariq-och jigarrang («g‘oz jigari»).',
        'O‘lcham va cheti: Normada cheti o‘tkir; patologiyada kattalashgan va cheti to‘mtoq.',
        'Konsistensiya: Normada elastik; steatozda yumshoq, kesmada pichoqda yog‘ izi qoladi.',
        'Mikroskopiya: Gepatotsitlar sitoplazmasi yirik Sudan III+ yog‘ tomchilari bilan to‘lgan.'
      ]
    },
    {
      id: 'np_heart',
      short: 'Miokard: Infarkt',
      title: 'Miokard — Sog‘lom vs O‘tkir infarkt',
      topicId: 't2',
      pro: false,
      normaLabel: 'Sog‘lom miokard',
      pathoLabel: 'Miokard infarkti',
      normaImg: '',
      pathoImg: '',
      preset: 'heart',
      diffs: [
        'Tuzilma: Normada bir xil qizil-qo‘ng‘ir tolalar; infarktda sarg‘ish-kulrang koagulyatsion nekroz o‘chog‘i.',
        'Chegara: Nekroz o‘chog‘i atrofida qizil gemorragik demarkatsiya hoshiyasi paydo bo‘ladi.',
        'Yadro: Sog‘lom kardiomiotsitlarda yadro saqlangan; infarkt zonasida kariolizis (yadrosiz tolalar).',
        'Oqibat: Infarkt o‘rnida granulyatsion to‘qima o‘sib, chandiq (kardioskleroz) shakllanadi.'
      ]
    },
    {
      id: 'np_lung',
      short: 'O‘pka: Pnevmoniya',
      title: 'O‘pka — Sog‘lom vs Krupoz pnevmoniya',
      topicId: 't3',
      pro: true,
      normaLabel: 'Sog‘lom o‘pka',
      pathoLabel: 'Krupoz pnevmoniya',
      normaImg: '',
      pathoImg: '',
      preset: 'lung',
      diffs: [
        'Havo to‘lishi: Normada g‘ovak va havodor; pnevmoniyada zichlashgan («jigarlanish» bosqichi).',
        'Alveolalar: Normada bo‘sh; patologiyada fibrin to‘ri va neytrofil ekssudat bilan to‘lgan.',
        'Plevra: Kasallangan bo‘lak ustida fibrinoz parda (plevrit) hosil bo‘ladi.'
      ]
    },
    {
      id: 'np_vessel',
      short: 'Arteriya: Tromboz',
      title: 'Arteriya — Sog‘lom vs Ateroskleroz va Tromboz',
      topicId: 't4',
      pro: true,
      normaLabel: 'Sog‘lom arteriya',
      pathoLabel: 'Aterotromboz',
      normaImg: '',
      pathoImg: '',
      preset: 'vessel',
      diffs: [
        'Intima: Normada silliq endoteliy; patologiyada sariq xolesterin pilakchasi va yorilish.',
        'Bo‘shliq: Normada keng va erkin; aterotrombozda devoroldi/okklyuzion tromb oqimni to‘sadi.',
        'Klinik xavf: Trombdan bo‘lak uzilib, distal arteriyalarda tromboemboliya (infarkt, insult) chaqiradi.'
      ]
    }
  ];

  /* -------------------- 2. HOLAT (STATE) -------------------- */
  const state = {
    pairs: [],
    activeId: 'np_liver',
    pos: 50, // 0..100%
    dragging: false
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.pairs) && parsed.pairs.length) {
          state.pairs = parsed.pairs;
          return;
        }
      }
    } catch (e) {}
    state.pairs = JSON.parse(JSON.stringify(DEFAULT_PAIRS));
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ pairs: state.pairs }));
    } catch (e) {
      if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('⚠️ Xotira to‘ldi (rasm hajmini kichraytiring).');
    }
  }

  /* -------------------- 3. CSS USLUBLAR -------------------- */
  function injectStyles() {
    if (document.getElementById('pm-np-css')) return;
    const style = document.createElement('style');
    style.id = 'pm-np-css';
    style.textContent = `
      .pm-np-stage {
        position: relative; width: 100%; height: 290px; border-radius: 22px;
        overflow: hidden; background: #0F172A;
        border: 2px solid var(--border, #E2E8F0);
        margin-bottom: 12px; touch-action: none; user-select: none;
        cursor: ew-resize;
      }
      .pm-np-layer {
        position: absolute; inset: 0; width: 100%; height: 100%;
        display: flex; align-items: center; justify-content: center;
      }
      .pm-np-layer img, .pm-np-layer canvas {
        width: 100%; height: 100%; object-fit: cover; display: block;
      }
      .pm-np-top {
        clip-path: inset(0 50% 0 0);
      }
      .pm-np-divider {
        position: absolute; top: 0; bottom: 0; left: 50%;
        width: 3px; background: #fff; transform: translateX(-50%);
        box-shadow: 0 0 14px rgba(0,0,0,0.65); z-index: 4; pointer-events: none;
      }
      .pm-np-handle {
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        width: 42px; height: 42px; border-radius: 50%;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        border: 3px solid #fff; color: #fff;
        display: flex; align-items: center; justify-content: center;
        font-size: 15px; font-weight: 900;
        box-shadow: 0 6px 18px rgba(0,0,0,0.4);
      }
      .pm-np-tag {
        position: absolute; top: 10px; z-index: 5;
        padding: 5px 10px; border-radius: 99px; font-size: 11px; font-weight: 800;
        background: rgba(15,23,42,0.78); color: #fff; backdrop-filter: blur(6px);
        border: 1px solid rgba(255,255,255,0.2); pointer-events: none;
      }
      .pm-np-tag.left { left: 10px; border-color: rgba(16,185,129,0.6); }
      .pm-np-tag.right { right: 10px; border-color: rgba(239,68,68,0.6); }

      .pm-np-range-wrap {
        display: flex; align-items: center; gap: 10px;
        background: var(--card, #fff); border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px; padding: 10px 14px; margin-bottom: 12px;
      }
      .pm-np-range-wrap input[type="range"] {
        flex: 1; accent-color: var(--primary, #2563EB);
      }
      .pm-np-diffs {
        background: var(--card, #fff); border: 1px solid var(--border, #E2E8F0);
        border-radius: 20px; padding: 14px; margin-bottom: 12px;
      }
      .pm-np-diffs h4 {
        font-size: 14px; font-weight: 900; color: var(--text, #0F172A);
        margin: 0 0 8px; display: flex; justify-content: space-between; align-items: center;
      }
      .pm-np-diffs ul {
        margin: 0; padding-left: 18px; color: var(--text, #0F172A);
        font-size: 12.5px; line-height: 1.55;
      }
      .pm-np-diffs li { margin-bottom: 5px; }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- 4. PROSEDURAL CANVAS TASVIRLAR (RASM BO'LMAGANDA) -------------------- */
  function drawPresetCanvas(canvas, preset, isPatho) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (preset === 'liver') {
      ctx.fillStyle = isPatho ? '#D97706' : '#7F1D1D';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        const x = (i * 73) % W;
        const y = (i * 47) % H;
        ctx.fillStyle = isPatho ? 'rgba(254,240,138,0.72)' : 'rgba(153,27,27,0.55)';
        ctx.beginPath();
        ctx.arc(x, y, isPatho ? 10 + (i % 14) : 8 + (i % 6), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (preset === 'heart') {
      ctx.fillStyle = isPatho ? '#9F1239' : '#881337';
      ctx.fillRect(0, 0, W, H);
      for (let y = 16; y < H; y += 18) {
        ctx.strokeStyle = isPatho ? 'rgba(251,113,133,0.45)' : 'rgba(244,63,94,0.42)';
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 8); ctx.stroke();
      }
      if (isPatho) {
        ctx.fillStyle = '#DC2626';
        ctx.beginPath(); ctx.ellipse(W * 0.52, H * 0.52, 130, 82, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.ellipse(W * 0.52, H * 0.52, 96, 58, 0.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (preset === 'lung') {
      ctx.fillStyle = isPatho ? '#9D174D' : '#FECDD3';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 65; i++) {
        const x = (i * 89) % W, y = (i * 53) % H;
        ctx.fillStyle = isPatho ? 'rgba(244,114,182,0.7)' : 'rgba(255,255,255,0.78)';
        ctx.strokeStyle = isPatho ? '#831843' : '#FB7185';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, 22 + (i % 10), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else {
      // vessel
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(0, 42, W, H - 84);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(0, 68, W, H - 136);
      if (isPatho) {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.ellipse(W * 0.5, H - 72, 175, 58, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#7F1D1D';
        ctx.beginPath(); ctx.ellipse(W * 0.52, H * 0.5, 115, 56, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* -------------------- 5. ASOSIY RENDER -------------------- */
  function getActivePair() {
    return state.pairs.find(function (p) { return p.id === state.activeId; }) || state.pairs[0];
  }

  function render(container) {
    injectStyles();
    const lab = window.PM_MICRO_LAB;
    const esc = lab ? lab.escHtml : function (s) { return String(s || ''); };
    const isAdmin = lab && lab.isAdmin();
    const isPro = lab && lab.isPro();
    const pair = getActivePair();

    const chips = state.pairs.map(function (p, i) {
      const lock = p.pro && !isPro ? ' 👑' : '';
      return `<button class="pm-ms-chip ${p.id === state.activeId ? 'active' : ''}" onclick="PM_MICRO_NP.selectPair('${p.id}')">${i + 1}. ${esc(p.short)}${lock}</button>`;
    }).join('') + (isAdmin ? `<button class="pm-ms-chip" style="border-color:var(--emerald,#10B981); color:var(--emerald,#10B981);" onclick="PM_MICRO_NP.openAdmin()">➕ Juftlik qo‘shish</button>` : '');

    const delBtn = isAdmin && pair.id.startsWith('np_custom_')
      ? `<button class="pm-ms-btn" style="padding:4px 8px; color:var(--danger,#EF4444); border-color:rgba(239,68,68,0.35);" onclick="PM_MICRO_NP.deletePair('${pair.id}')">🗑️</button>`
      : '';

    container.innerHTML = `
      <div class="pm-ms-chips">${chips}</div>

      <div class="pm-np-stage" id="pm-np-stage">
        <span class="pm-np-tag left">✅ ${esc(pair.normaLabel || 'Norma')}</span>
        <span class="pm-np-tag right">⚠️ ${esc(pair.pathoLabel || 'Patologiya')}</span>

        <div class="pm-np-layer pm-np-bottom">
          ${pair.pathoImg ? `<img src="${pair.pathoImg}" alt="Patologiya">` : `<canvas id="pm-np-c-patho" width="600" height="320"></canvas>`}
        </div>

        <div class="pm-np-layer pm-np-top" id="pm-np-top" style="clip-path: inset(0 ${100 - state.pos}% 0 0);">
          ${pair.normaImg ? `<img src="${pair.normaImg}" alt="Norma">` : `<canvas id="pm-np-c-norma" width="600" height="320"></canvas>`}
        </div>

        <div class="pm-np-divider" id="pm-np-divider" style="left:${state.pos}%;">
          <div class="pm-np-handle">⇄</div>
        </div>
      </div>

      <div class="pm-np-range-wrap">
        <span style="font-size:11.5px; font-weight:800; color:var(--emerald,#10B981);">Norma</span>
        <input type="range" id="pm-np-range" min="0" max="100" value="${state.pos}" oninput="PM_MICRO_NP.setPos(this.value)">
        <span style="font-size:11.5px; font-weight:800; color:var(--danger,#EF4444);">Patologiya</span>
      </div>

      <div class="pm-np-diffs">
        <h4>
          <span>⚖️ ${esc(pair.title)}</span>
          ${delBtn}
        </h4>
        <ul>
          ${(pair.diffs || []).map(function (d) { return `<li>${esc(d)}</li>`; }).join('')}
        </ul>
      </div>
    `;

    if (!pair.normaImg) drawPresetCanvas(document.getElementById('pm-np-c-norma'), pair.preset, false);
    if (!pair.pathoImg) drawPresetCanvas(document.getElementById('pm-np-c-patho'), pair.preset, true);

    bindSliderDrag();
    ensureAdminModal();
  }

  function updateSliderVisual() {
    const top = document.getElementById('pm-np-top');
    const div = document.getElementById('pm-np-divider');
    const rng = document.getElementById('pm-np-range');
    if (top) top.style.clipPath = `inset(0 ${100 - state.pos}% 0 0)`;
    if (div) div.style.left = state.pos + '%';
    if (rng) rng.value = state.pos;
  }

  function setPos(val) {
    state.pos = Math.max(0, Math.min(100, parseFloat(val) || 0));
    updateSliderVisual();
  }

  function bindSliderDrag() {
    const stage = document.getElementById('pm-np-stage');
    if (!stage) return;

    const calcFromClientX = function (clientX) {
      const rect = stage.getBoundingClientRect();
      const pct = ((clientX - rect.left) / (rect.width || 1)) * 100;
      setPos(pct);
    };

    stage.addEventListener('pointerdown', function (e) {
      state.dragging = true;
      calcFromClientX(e.clientX);
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      calcFromClientX(e.clientX);
    });
    stage.addEventListener('pointerup', function () { state.dragging = false; });
    stage.addEventListener('pointercancel', function () { state.dragging = false; });
  }

  function selectPair(id) {
    const p = state.pairs.find(function (x) { return x.id === id; });
    if (!p) return;
    if (p.pro && window.PM_MICRO_LAB && !window.PM_MICRO_LAB.isPro()) {
      window.PM_MICRO_LAB.notify('👑 Bu solishtirish juftligi PRO rejimda ochiladi.');
      return;
    }
    state.activeId = id;
    state.pos = 50;
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
  }

  function deletePair(id) {
    state.pairs = state.pairs.filter(function (x) { return x.id !== id; });
    if (!state.pairs.length) state.pairs = JSON.parse(JSON.stringify(DEFAULT_PAIRS));
    state.activeId = state.pairs[0].id;
    saveStore();
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
    if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('🗑️ Solishtirish juftligi o‘chirildi.');
  }

  /* -------------------- 6. ADMIN MODAL (2 TA RASM + FARQLAR + ODDIY/PRO) -------------------- */
  function ensureAdminModal() {
    if (document.getElementById('pm-np-admin-modal')) return;
    const root = document.getElementById('pm-modals-root') || document.body;
    const m = document.createElement('div');
    m.id = 'pm-np-admin-modal';
    m.className = 'pm-ml-modal-bg';
    m.onclick = function () { m.classList.remove('open'); };
    m.innerHTML = `
      <div class="pm-ml-modal" onclick="event.stopPropagation()">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="margin:0; font-size:15.5px; font-weight:900;">⚖️ Norma vs Patologiya qo‘shish</h3>
          <button class="pm-ms-btn" style="padding:5px 10px;" onclick="document.getElementById('pm-np-admin-modal').classList.remove('open')">✕</button>
        </div>
        <div class="pm-ml-row">
          <label>Sarlavha</label>
          <input id="pm-np-adm-title" class="pm-ml-inp" placeholder="Masalan: Buyrak — Norma vs Amiloidoz">
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="pm-ml-row">
            <label>1. Norma rasmi (Chap)</label>
            <input type="file" id="pm-np-adm-norma" accept="image/*" class="pm-ml-inp">
          </div>
          <div class="pm-ml-row">
            <label>2. Patologiya rasmi (O‘ng)</label>
            <input type="file" id="pm-np-adm-patho" accept="image/*" class="pm-ml-inp">
          </div>
        </div>
        <div class="pm-ml-row">
          <label>Kirish darajasi</label>
          <select id="pm-np-adm-pro" class="pm-ml-inp">
            <option value="0">⚡ Oddiy (Hamma)</option>
            <option value="1">👑 Faqat PRO</option>
          </select>
        </div>
        <div class="pm-ml-row">
          <label>Asosiy farqlar (har bir qator — alohida punkt)</label>
          <textarea id="pm-np-adm-diffs" rows="4" class="pm-ml-inp" placeholder="Rangi: Normada qizil, patologiyada oqish...&#10;O‘lchami: Kattalashgan..."></textarea>
        </div>
        <button class="pm-ml-primary" onclick="PM_MICRO_NP.saveAdminPair()">💾 Saqlash</button>
      </div>
    `;
    root.appendChild(m);
  }

  function openAdmin() {
    ensureAdminModal();
    document.getElementById('pm-np-adm-title').value = '';
    document.getElementById('pm-np-adm-norma').value = '';
    document.getElementById('pm-np-adm-patho').value = '';
    document.getElementById('pm-np-adm-diffs').value = '';
    document.getElementById('pm-np-admin-modal').classList.add('open');
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve) {
      if (!file) return resolve('');
      const r = new FileReader();
      r.onload = function () { resolve(r.result || ''); };
      r.onerror = function () { resolve(''); };
      r.readAsDataURL(file);
    });
  }

  async function saveAdminPair() {
    const title = (document.getElementById('pm-np-adm-title').value || '').trim();
    const isPro = document.getElementById('pm-np-adm-pro').value === '1';
    const diffsRaw = (document.getElementById('pm-np-adm-diffs').value || '').trim();
    const f1 = document.getElementById('pm-np-adm-norma').files[0];
    const f2 = document.getElementById('pm-np-adm-patho').files[0];

    if (!title) {
      if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('⚠️ Sarlavhani kiriting!');
      return;
    }

    const normaImg = await readFileAsDataUrl(f1);
    const pathoImg = await readFileAsDataUrl(f2);
    const diffs = diffsRaw
      ? diffsRaw.split('\n').map(function (s) { return s.trim(); }).filter(Boolean)
      : ['Sog‘lom va patologik a’zo o‘rtasidagi morfologik farqlarni chiziqni surib solishtiring.'];

    const newPair = {
      id: 'np_custom_' + Date.now(),
      short: title.length > 18 ? title.slice(0, 17) + '…' : title,
      title: title,
      topicId: 'custom',
      pro: isPro,
      normaLabel: 'Norma',
      pathoLabel: 'Patologiya',
      normaImg: normaImg,
      pathoImg: pathoImg,
      preset: 'liver',
      diffs: diffs
    };

    state.pairs.push(newPair);
    saveStore();
    state.activeId = newPair.id;
    state.pos = 50;
    document.getElementById('pm-np-admin-modal').classList.remove('open');
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
    if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('✅ Yangi «Norma vs Patologiya» juftligi qo‘shildi!');
  }

  /* -------------------- 7. RO'YXATDAN O'TKAZISH -------------------- */
  loadStore();
  window.PM_MICRO_NP = {
    render: render,
    openAdmin: openAdmin,
    saveAdminPair: saveAdminPair,
    selectPair: selectPair,
    deletePair: deletePair,
    setPos: setPos
  };

  function register() {
    if (window.PM_MICRO_LAB && typeof window.PM_MICRO_LAB.registerModule === 'function') {
      window.PM_MICRO_LAB.registerModule('norma_patho', { render: render, openAdmin: openAdmin });
    }
  }

  register();
  document.addEventListener('pm:ready', register);
})();
