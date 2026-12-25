/* ============================================================================
 * PathoMaster v3.0 — 6.3-qism: Gistokimyoviy Bo'yoqlar Laboratoriyasi
 * Fayl: js/06-micro-stains.js
 * Ulanishi: window.PM_MICRO_LAB.registerModule('stains', ...)
 * Vazifasi:
 *  - Sudan III, Kongo qizil, Van-Gizon, Perls, PAS (ShIK) va H&E bo'yoqlarini
 *    pipetka bilan tomizib tanlash (interaktiv laboratoriya).
 *  - To'g'ri bo'yoq tomizilganda preparat o'sha rangda "ochilib" chiqadi va
 *    toliq gistokimyoviy izoh beradi.
 *  - "Bo'yoqlar jadvali" tezkor eslatma rejimi.
 * ============================================================================ */

(function () {
  'use strict';

  /* -------------------- 1. BO'YOQLAR VA NAMUNALAR BAZASI -------------------- */
  const STAINS = [
    {
      id: 'sudan3',
      name: 'Sudan III',
      color: '#EA580C',
      dropColor: '#F97316',
      target: 'Neytral yog‘lar (triglitseridlar)',
      resultColor: 'To‘q sariq-qizil tomchilar',
      hint: 'Sudan III faqat lipid (yog‘) tomchilarini bo‘yaydi.'
    },
    {
      id: 'congo',
      name: 'Kongo qizil',
      color: '#DC2626',
      dropColor: '#EF4444',
      target: 'Amiloid (fibrillyar oqsil)',
      resultColor: 'G‘isht-qizil; qutblangan nurda olma-yashil',
      hint: 'Kongo qizil amiloidozni tasdiqlash uchun «oltin standart».'
    },
    {
      id: 'vangieson',
      name: 'Van-Gizon',
      color: '#BE123C',
      dropColor: '#E11D48',
      target: 'Biriktiruvchi to‘qima (kollagen)',
      resultColor: 'Kollagen — yorqin qizil; mushak — sariq',
      hint: 'Van-Gizon skleroz va chandiqdagi kollagen tolalarini ajratadi.'
    },
    {
      id: 'perls',
      name: 'Perls reaksiyasi',
      color: '#1D4ED8',
      dropColor: '#2563EB',
      target: 'Gemosiderin (uch valentli temir)',
      resultColor: 'To‘q ko‘k (Berlin ko‘ki) donachalar',
      hint: 'Perls reaksiyasi temir saqlovchi gemosiderin pigmentini ko‘rsatadi.'
    },
    {
      id: 'pas',
      name: 'ShIK (PAS)',
      color: '#A21CAF',
      dropColor: '#C026D3',
      target: 'Glikogen va mukopolisaxaridlar',
      resultColor: 'Malina-qizil (purpur) donachalar',
      hint: 'ShIK (PAS) uglevodlar, glikogen va bazal membranani bo‘yaydi.'
    },
    {
      id: 'he',
      name: 'H&E (Gematoksilin-Eozin)',
      color: '#6D28D9',
      dropColor: '#8B5CF6',
      target: 'Umumiy hujayra tuzilishi (yadro va sitoplazma)',
      resultColor: 'Yadro — ko‘k-binafsha; sitoplazma — pushti',
      hint: 'H&E barcha gistologik kesmalar uchun bazaviy umumiy bo‘yoqdir.'
    }
  ];

  const CASES = [
    {
      id: 'c_fat',
      short: '1. Jigar steatozi',
      title: 'Jigar kesmasi — Yog‘li distrofiya (Steatoz) shubhasi',
      clue: 'Gepatotsitlar sitoplazmasida bo‘sh vakuollar ko‘rinmoqda. Ularning neytral yog‘ tomchisi ekanini tasdiqlash uchun qaysi bo‘yoqni tomizasiz?',
      correctStain: 'sudan3',
      explain: 'Ajoyib! Sudan III neytral yog‘larni (triglitseridlarni) to‘q sariq-qizil rangga bo‘yab, jigar steatozini 100% tasdiqlaydi.'
    },
    {
      id: 'c_amyloid',
      short: '2. Buyrak amiloidozi',
      title: 'Buyrak koptokchasi — Amiloidoz shubhasi',
      clue: 'Koptokcha kapillyarlari va tomir devorida bir jinsli pushti massalar to‘plangan. Amiloid ekanini tasdiqlash uchun qaysi bo‘yoqni tanlaysiz?',
      correctStain: 'congo',
      explain: 'To‘g‘ri! Kongo qizil amiloidni g‘isht-qizil rangga bo‘yaydi, qutblangan mikroskopda esa xos olma-yashil (apple-green) tovlanish beradi.'
    },
    {
      id: 'c_fibrosis',
      short: '3. Kardioskleroz',
      title: 'Miokard kesmasi — Infarktdan keyingi chandiq (Fibroz)',
      clue: 'Tirik yurak mushak tolalari orasida o‘sib kirgan kollagen (chandiq) to‘qimasini aniq ajratib ko‘rsatish uchun qaysi bo‘yoqni tomizasiz?',
      correctStain: 'vangieson',
      explain: 'Barakalla! Van-Gizon usulida kollagen tolalari yorqin qizil, tirik miokard mushak tolalari esa sariq rangda yaqqol ajraladi.'
    },
    {
      id: 'c_hemosid',
      short: '4. O‘pka gemosiderozi',
      title: 'O‘pka kesmasi — Qo‘ng‘ir induratsiya (Gemosiderin)',
      clue: 'Alveolyar makrofaglar («yurak nuqsoni hujayralari») ichidagi qo‘ng‘ir pigment temir (gemosiderin) ekanini isbotlash uchun qaysi reaksiyani qo‘llaysiz?',
      correctStain: 'perls',
      explain: 'Aniq! Perls reaksiyasida uch valentli temir (gemosiderin) to‘q ko‘k — Berlin ko‘ki rangiga kiradi.'
    },
    {
      id: 'c_glycogen',
      short: '5. Glikogen infiltratsiyasi',
      title: 'Buyrak kanalchalari — Qandli diabetda glikogen',
      clue: 'Buyrak kanalchalari epiteliysida glikogen donachalari va bazal membranani aniq ko‘rish uchun qaysi bo‘yoqni tomizasiz?',
      correctStain: 'pas',
      explain: 'To‘g‘ri! ShIK (PAS) reaksiyasi glikogen va glikoproteidlarni yorqin malina-qizil (purpur) rangga bo‘yaydi.'
    },
    {
      id: 'c_general',
      short: '6. Umumiy morfologiya',
      title: 'O‘sma biopsiyasi — Yadro atipizmi va mitozlarni baholash',
      clue: 'To‘qimaning umumiy tuzilishini, giperxrom yadrolar va sitoplazmani birlamchi ko‘rish uchun qaysi standart bo‘yoqni tanlaysiz?',
      correctStain: 'he',
      explain: 'To‘g‘ri! Gematoksilin-eozin (H&E) — patologik anatomiyaning asosiy bazaviy bo‘yog‘i: yadrolarni ko‘k-binafsha, sitoplazmani pushti rangga bo‘yaydi.'
    }
  ];

  /* -------------------- 2. HOLAT (STATE) -------------------- */
  const state = {
    mode: 'lab', // 'lab' | 'table'
    caseIdx: 0,
    selectedStain: null,
    solvedMap: {}, // { caseId: true }
    dropping: false,
    polarized: false,
    feedback: null // { ok: bool, text: string }
  };

  /* -------------------- 3. CSS USLUBLAR -------------------- */
  function injectStyles() {
    if (document.getElementById('pm-stains-css')) return;
    const style = document.createElement('style');
    style.id = 'pm-stains-css';
    style.textContent = `
      .pm-st-modebar {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;
      }
      .pm-st-stage {
        position: relative; width: 100%; height: 230px; border-radius: 22px;
        background: #0F172A; border: 2px solid var(--border, #E2E8F0);
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        margin-bottom: 12px;
      }
      .pm-st-slide {
        position: relative; width: 220px; height: 220px; border-radius: 50%;
        overflow: hidden; border: 4px solid #334155;
        box-shadow: 0 0 0 2px rgba(255,255,255,0.12), inset 0 0 20px rgba(0,0,0,0.45);
      }
      .pm-st-slide canvas { width: 100%; height: 100%; display: block; }
      .pm-st-drop {
        position: absolute; top: 18px; left: 50%; transform: translateX(-50%);
        width: 18px; height: 24px; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
        z-index: 6; opacity: 0; pointer-events: none;
      }
      .pm-st-drop.fall {
        animation: pmStainDrop 0.65s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      @keyframes pmStainDrop {
        0%   { top: 14px; opacity: 1; transform: translateX(-50%) scale(0.9); }
        75%  { top: 108px; opacity: 1; transform: translateX(-50%) scale(1.1); }
        100% { top: 118px; opacity: 0; transform: translateX(-50%) scale(2.8); }
      }
      .pm-st-pipette-grid {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px;
      }
      .pm-st-bottle {
        background: var(--card, #fff); border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 16px; padding: 10px 6px; text-align: center;
        cursor: pointer; transition: transform 0.15s, border-color 0.2s;
      }
      .pm-st-bottle:active { transform: scale(0.95); }
      .pm-st-bottle.active { border-color: var(--primary, #2563EB); background: rgba(37,99,235,0.08); }
      .pm-st-swatch {
        width: 28px; height: 28px; border-radius: 50%; margin: 0 auto 6px;
        border: 2px solid rgba(255,255,255,0.6); box-shadow: 0 3px 8px rgba(0,0,0,0.2);
      }
      .pm-st-bottle span {
        display: block; font-size: 11px; font-weight: 800; color: var(--text, #0F172A); line-height: 1.2;
      }
      .pm-st-fb {
        border-radius: 16px; padding: 11px 13px; margin-bottom: 12px; font-size: 12.2px; line-height: 1.48;
      }
      .pm-st-fb.ok {
        background: rgba(16,185,129,0.12); border: 1.5px solid rgba(16,185,129,0.45); color: var(--text, #0F172A);
      }
      .pm-st-fb.no {
        background: rgba(239,68,68,0.11); border: 1.5px solid rgba(239,68,68,0.42); color: var(--text, #0F172A);
      }
      .pm-st-table-card {
        background: var(--card, #fff); border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px; padding: 11px 13px; margin-bottom: 8px;
        display: flex; align-items: center; gap: 11px;
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- 4. CANVAS CHIZISH (BO'YALMAGAN vs BO'YALGAN) -------------------- */
  function drawStainCanvas(caseObj, stainId, polarized) {
    const canvas = document.getElementById('pm-st-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const stained = stainId === caseObj.correctStain;

    // 1. Bo'yalmagan (xira kulrang-oq) holat
    if (!stained) {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 65; i++) {
        const x = (i * 67) % W;
        const y = (i * 53) % H;
        ctx.fillStyle = 'rgba(148,163,184,0.35)';
        ctx.strokeStyle = 'rgba(100,116,139,0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 12 + (i % 14), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Bo‘yalmagan kesma', W / 2, H / 2);
      return;
    }

    // 2. To'g'ri bo'yoq tomizilgandagi ko'rinish
    if (stainId === 'sudan3') {
      ctx.fillStyle = '#FFF7ED'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 75; i++) {
        const x = (i * 71) % W, y = (i * 43) % H;
        ctx.fillStyle = '#EA580C';
        ctx.beginPath(); ctx.arc(x, y, 8 + (i % 14), 0, Math.PI * 2); ctx.fill();
      }
    } else if (stainId === 'congo') {
      ctx.fillStyle = polarized ? '#064E3B' : '#FEF2F2';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
        const x = 55 + ((i * 83) % (W - 110));
        const y = 55 + ((i * 59) % (H - 110));
        ctx.fillStyle = polarized ? '#84CC16' : '#DC2626';
        ctx.beginPath(); ctx.ellipse(x, y, 28, 18, i, 0, Math.PI * 2); ctx.fill();
      }
    } else if (stainId === 'vangieson') {
      ctx.fillStyle = '#FEF9C3'; ctx.fillRect(0, 0, W, H);
      for (let y = 20; y < H; y += 26) {
        ctx.strokeStyle = '#EAB308'; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 10); ctx.stroke();
      }
      for (let y = 12; y < H; y += 34) {
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(0, y + 15); ctx.bezierCurveTo(120, y - 10, 240, y + 25, W, y); ctx.stroke();
      }
    } else if (stainId === 'perls') {
      ctx.fillStyle = '#EFF6FF'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        const x = (i * 59) % W, y = (i * 79) % H;
        ctx.fillStyle = i % 2 === 0 ? '#1D4ED8' : '#1E3A8A';
        ctx.beginPath(); ctx.arc(x, y, 4 + (i % 7), 0, Math.PI * 2); ctx.fill();
      }
    } else if (stainId === 'pas') {
      ctx.fillStyle = '#FDF4FF'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) {
        const x = (i * 61) % W, y = (i * 47) % H;
        ctx.fillStyle = '#C026D3';
        ctx.beginPath(); ctx.arc(x, y, 6 + (i % 9), 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // H&E
      ctx.fillStyle = '#FCE7F3'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 55; i++) {
        const x = (i * 67) % W, y = (i * 53) % H;
        ctx.fillStyle = '#F472B6';
        ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4C1D95';
        ctx.beginPath(); ctx.arc(x + 2, y - 1, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* -------------------- 5. ASOSIY RENDER -------------------- */
  function render(container) {
    injectStyles();
    const esc = window.PM_MICRO_LAB ? window.PM_MICRO_LAB.escHtml : function (s) { return String(s || ''); };

    const modeBar = `
      <div class="pm-st-modebar">
        <button class="pm-ms-btn ${state.mode === 'lab' ? 'active' : ''}" onclick="PM_MICRO_STAINS.setMode('lab')">🧪 Pipetka laboratoriyasi</button>
        <button class="pm-ms-btn ${state.mode === 'table' ? 'active' : ''}" onclick="PM_MICRO_STAINS.setMode('table')">📑 Bo‘yoqlar jadvali</button>
      </div>
    `;

    if (state.mode === 'table') {
      container.innerHTML = modeBar + STAINS.map(function (s) {
        return `
          <div class="pm-st-table-card">
            <div class="pm-st-swatch" style="background:${s.color}; margin:0; flex-shrink:0;"></div>
            <div>
              <b style="font-size:13px; color:var(--text,#0F172A);">${esc(s.name)}</b>
              <div style="font-size:11.5px; color:var(--primary,#2563EB); font-weight:700;">Aniqlaydi: ${esc(s.target)}</div>
              <div style="font-size:11.5px; color:var(--muted,#64748B);">Rang: ${esc(s.resultColor)}</div>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    const curCase = CASES[state.caseIdx] || CASES[0];
    const isSolved = !!state.solvedMap[curCase.id];
    const solvedCount = Object.keys(state.solvedMap).length;

    const chips = CASES.map(function (c, i) {
      const check = state.solvedMap[c.id] ? ' ✓' : '';
      return `<button class="pm-ms-chip ${i === state.caseIdx ? 'active' : ''}" onclick="PM_MICRO_STAINS.selectCase(${i})">${esc(c.short)}${check}</button>`;
    }).join('');

    const polBtn = isSolved && curCase.correctStain === 'congo'
      ? `<button class="pm-ms-pill" style="cursor:pointer;" onclick="PM_MICRO_STAINS.togglePolarized()">${state.polarized ? '🌈 Qutblangan nur: YOQ' : '🔦 Qutblangan nur: O‘CH'}</button>`
      : '';

    const bottles = STAINS.map(function (s) {
      const act = state.selectedStain === s.id ? 'active' : '';
      return `
        <div class="pm-st-bottle ${act}" onclick="PM_MICRO_STAINS.applyStain('${s.id}')">
          <div class="pm-st-swatch" style="background:${s.color};"></div>
          <span>${esc(s.name)}</span>
        </div>
      `;
    }).join('');

    const fbHtml = state.feedback
      ? `<div class="pm-st-fb ${state.feedback.ok ? 'ok' : 'no'}"><b>${state.feedback.ok ? '✅ To‘g‘ri bo‘yoq!' : '❌ Mos kelmadi:'}</b> ${esc(state.feedback.text)}</div>`
      : '';

    container.innerHTML = `
      ${modeBar}
      <div class="pm-ms-chips">${chips}</div>

      <div class="pm-ms-info" style="margin-bottom:10px;">
        <h4>🧪 ${esc(curCase.title)} (${solvedCount}/${CASES.length})</h4>
        <p>${esc(curCase.clue)}</p>
      </div>

      <div class="pm-st-stage">
        <div class="pm-ms-hud top">
          <span class="pm-ms-pill">${isSolved ? '✅ Bo‘yaldi' : '💧 Pipetkadan bo‘yoq tanlang'}</span>
          ${polBtn}
        </div>
        <div class="pm-st-drop" id="pm-st-drop"></div>
        <div class="pm-st-slide">
          <canvas id="pm-st-canvas" width="320" height="320"></canvas>
        </div>
      </div>

      ${fbHtml}

      <div class="pm-st-pipette-grid">${bottles}</div>
    `;

    drawStainCanvas(curCase, isSolved ? curCase.correctStain : null, state.polarized);
  }

  /* -------------------- 6. INTERAKTIV PIPETKA HARAKATI -------------------- */
  function applyStain(stainId) {
    if (state.dropping) return;
    const curCase = CASES[state.caseIdx];
    const stain = STAINS.find(function (s) { return s.id === stainId; });
    if (!curCase || !stain) return;

    state.selectedStain = stainId;
    state.dropping = true;

    const drop = document.getElementById('pm-st-drop');
    if (drop) {
      drop.style.background = stain.dropColor;
      drop.classList.remove('fall');
      void drop.offsetWidth;
      drop.classList.add('fall');
    }

    setTimeout(function () {
      state.dropping = false;
      if (stainId === curCase.correctStain) {
        state.solvedMap[curCase.id] = true;
        state.feedback = { ok: true, text: curCase.explain };
        if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('✅ ' + stain.name + ' bilan muvaffaqiyatli bo‘yaldi!');
      } else {
        state.feedback = { ok: false, text: stain.name + ' bu namuna uchun mos emas. ' + stain.hint };
      }
      const container = document.getElementById('pm-ml-stage-container');
      if (container) render(container);
    }, 620);
  }

  function selectCase(idx) {
    state.caseIdx = idx;
    state.selectedStain = null;
    state.polarized = false;
    state.feedback = null;
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
  }

  function setMode(m) {
    state.mode = m;
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
  }

  function togglePolarized() {
    state.polarized = !state.polarized;
    const container = document.getElementById('pm-ml-stage-container');
    if (container) render(container);
  }

  /* -------------------- 7. RO'YXATDAN O'TKAZISH -------------------- */
  window.PM_MICRO_STAINS = {
    render: render,
    applyStain: applyStain,
    selectCase: selectCase,
    setMode: setMode,
    togglePolarized: togglePolarized
  };

  function register() {
    if (window.PM_MICRO_LAB && typeof window.PM_MICRO_LAB.registerModule === 'function') {
      window.PM_MICRO_LAB.registerModule('stains', { render: render });
    }
  }

  register();
  document.addEventListener('pm:ready', register);
})();
