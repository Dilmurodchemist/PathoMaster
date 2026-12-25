/* ============================================================================
 * PathoMaster v3.0 — 4-bosqich, 4.2-qism: Imtihon Simulyatori (Real vaqt)
 * Fayl yo‘li: js/04-quiz-exam.js
 * ----------------------------------------------------------------------------
 * Vazifalari:
 *  - window.PM_QUIZ.modules.exam sifatida ulanadi
 *  - Imtihon sozlamalari (10/15/20 savol, taymer, mavzular tanlovi, tarix)
 *  - Real vaqtli taymer (vaqt tugasa avtomatik topshirish)
 *  - Javob berganda izoh va to‘g‘ri/noto‘g‘ri rang yashirin
 *  - Savollar to‘ri (palette) va «Keyin ko‘rish» (🚩) belgisi
 *  - Suzuvchi PathoAI qulflash: PM_QUIZ.setFloatingAILocked(true)
 *  - Tab/sahifadan chiqish (visibilitychange) sonini sanash va qayd etish
 *  - Yakunda mavzular kesimida zaif joylar foiz/grafik tahlili
 *  - Xato savollarni avtomatik Xatolar omboriga (PM_QUIZ.addMistakes) yuborish
 *  - Yorug‘/tungi mavzu, telefon va planshet (Redmi Pad 2) uchun moslashuvchan
 * ============================================================================ */

(function (window, document) {
  'use strict';

  const VERSION = '3.0.4.2';
  const EXAM_OVERLAY_ID = 'pm-quiz-exam-overlay';
  const EXAM_STYLE_ID = 'pm-quiz-exam-styles';

  function getCore() {
    return window.PM_QUIZ || null;
  }

  /* ==========================================================================
   * 1. USLUBLAR (CSS — 4.1 uslublarini kengaytiradi)
   * ========================================================================== */
  function ensureExamStyles() {
    if (document.getElementById(EXAM_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = EXAM_STYLE_ID;
    style.textContent = `
      /* ===== PathoMaster v3.0 — Stage 4.2 (Exam Simulator) ===== */
      .pm-ex-timer {
        padding: 6px 11px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
        background: rgba(37, 99, 235, 0.13);
        color: var(--primary, #2563EB);
        display: inline-flex;
        align-items: center;
        gap: 5px;
        white-space: nowrap;
      }
      .pm-ex-timer.warn {
        background: rgba(245, 158, 11, 0.18);
        color: #D97706;
      }
      .pm-ex-timer.crit {
        background: rgba(239, 68, 68, 0.18);
        color: #EF4444;
        animation: pmExPulse 1s ease-in-out infinite;
      }
      @keyframes pmExPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      .pm-ex-guard-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 10px 13px;
        margin-bottom: 12px;
        font-size: 12px;
        font-weight: 700;
      }
      body.dark .pm-ex-guard-bar, [data-theme="dark"] .pm-ex-guard-bar {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-ex-guard-item {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .pm-ex-guard-item.alert { color: var(--danger, #EF4444); }

      .pm-ex-presets {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-bottom: 14px;
      }
      .pm-ex-preset {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 12px 8px;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.16s, background 0.16s, transform 0.12s;
      }
      body.dark .pm-ex-preset, [data-theme="dark"] .pm-ex-preset {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-ex-preset:active { transform: scale(0.97); }
      .pm-ex-preset.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.1);
      }
      .pm-ex-preset b { display: block; font-size: 13.5px; font-weight: 900; margin-bottom: 2px; }
      .pm-ex-preset span { font-size: 11px; color: var(--muted, #64748B); font-weight: 700; }

      .pm-ex-topic-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin-bottom: 14px;
      }
      .pm-ex-tchip {
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border-radius: 999px;
        padding: 7px 12px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: 0.15s;
      }
      body.dark .pm-ex-tchip, [data-theme="dark"] .pm-ex-tchip {
        background: var(--card, #111827);
        border-color: #334155;
        color: #F8FAFC;
      }
      .pm-ex-tchip.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.14);
        color: var(--primary, #2563EB);
      }

      /* Palette Grid */
      .pm-ex-palette {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 12px;
        margin-bottom: 14px;
      }
      body.dark .pm-ex-palette, [data-theme="dark"] .pm-ex-palette {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-ex-pal-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
        gap: 6px;
        margin-top: 8px;
      }
      .pm-ex-pal-btn {
        height: 34px;
        border-radius: 10px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        position: relative;
      }
      body.dark .pm-ex-pal-btn, [data-theme="dark"] .pm-ex-pal-btn {
        background: #1E293B;
        border-color: #334155;
        color: #F8FAFC;
      }
      .pm-ex-pal-btn.cur {
        border-color: var(--primary, #2563EB);
        box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
      }
      .pm-ex-pal-btn.ans {
        background: var(--primary, #2563EB);
        color: #FFFFFF;
        border-color: transparent;
      }
      .pm-ex-pal-btn.flag::after {
        content: '';
        position: absolute;
        top: 3px;
        right: 3px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #F59E0B;
      }

      .pm-ex-nav-row {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 8px;
        margin-top: 12px;
      }

      /* Topic Breakdown Chart */
      .pm-ex-chart-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 16px;
        margin-bottom: 14px;
      }
      body.dark .pm-ex-chart-card, [data-theme="dark"] .pm-ex-chart-card {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-ex-bar-row {
        margin-bottom: 12px;
      }
      .pm-ex-bar-row:last-child { margin-bottom: 0; }
      .pm-ex-bar-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 12.5px;
        font-weight: 800;
        margin-bottom: 5px;
      }
      .pm-ex-bar-track {
        height: 10px;
        border-radius: 999px;
        background: var(--card-soft, #E2E8F0);
        overflow: hidden;
      }
      body.dark .pm-ex-bar-track, [data-theme="dark"] .pm-ex-bar-track {
        background: #1E293B;
      }
      .pm-ex-bar-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.45s ease;
      }

      /* Post-Exam Review Accordion */
      .pm-ex-rev-item {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--border, #CBD5E1);
        border-radius: 16px;
        padding: 12px 14px;
        margin-bottom: 9px;
        font-size: 12.5px;
        line-height: 1.45;
      }
      body.dark .pm-ex-rev-item, [data-theme="dark"] .pm-ex-rev-item {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-ex-rev-item.ok { border-left-color: var(--emerald, #10B981); }
      .pm-ex-rev-item.bad { border-left-color: var(--danger, #EF4444); }
      .pm-ex-rev-item.skip { border-left-color: #F59E0B; }

      .pm-ex-hist-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        margin-bottom: 8px;
        font-size: 12px;
      }
      body.dark .pm-ex-hist-row, [data-theme="dark"] .pm-ex-hist-row {
        background: #1E293B;
        border-color: #334155;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==========================================================================
   * 2. IMTIHON HOLATI VA LOGLAR
   * ========================================================================== */
  const PRESETS = [
    { id: 'quick', label: 'Tezkor', count: 10, minutes: 10 },
    { id: 'midterm', label: 'Oraliq', count: 15, minutes: 15 },
    { id: 'final', label: 'Yakuniy', count: 20, minutes: 20 }
  ];

  let setupState = {
    presetId: 'midterm',
    selectedTopics: [] // bo‘sh = barcha mavzular
  };

  let exam = null;
  let timerId = null;
  let visibilityBound = false;

  function getLogs() {
    const core = getCore();
    if (!core) return [];
    const uid = core.getUserId();
    const all = core.ui.readJSON(core.keys.EXAM_LOG_KEY, {});
    return Array.isArray(all[uid]) ? all[uid] : [];
  }

  function saveLog(entry) {
    const core = getCore();
    if (!core) return;
    const uid = core.getUserId();
    const all = core.ui.readJSON(core.keys.EXAM_LOG_KEY, {});
    if (!Array.isArray(all[uid])) all[uid] = [];
    all[uid].unshift(entry);
    all[uid] = all[uid].slice(0, 30);
    core.ui.writeJSON(core.keys.EXAM_LOG_KEY, all);
  }

  /* ==========================================================================
   * 3. VISIBILITYCHANGE (TABDAN CHIQISH) VA TAYMER NAZORATI
   * ========================================================================== */
  function onVisibilityChange() {
    if (!exam || exam.finished) return;
    if (document.hidden) {
      exam.tabSwitches++;
      exam.tabSwitchTimes.push(new Date().toISOString());
    } else {
      const core = getCore();
      if (core) {
        core.ui.toast(`⚠️ Diqqat! Imtihon vaqtida sahifadan chiqish qayd etildi (${exam.tabSwitches} marta)`, 'warn');
      }
      updateGuardBar();
    }
  }

  function bindVisibilityMonitor() {
    if (visibilityBound) return;
    visibilityBound = true;
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  function unbindVisibilityMonitor() {
    if (!visibilityBound) return;
    visibilityBound = false;
    document.removeEventListener('visibilitychange', onVisibilityChange);
  }

  function stopExamTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerUI() {
    if (!exam) return;
    const core = getCore();
    const el = document.getElementById('pm-ex-timer');
    if (!el || !core) return;
    el.textContent = `⏱️ ${core.ui.formatDuration(exam.timeLeft)}`;
    el.classList.remove('warn', 'crit');
    if (exam.timeLeft <= 30) el.classList.add('crit');
    else if (exam.timeLeft <= 120) el.classList.add('warn');
  }

  function updateGuardBar() {
    if (!exam) return;
    const el = document.getElementById('pm-ex-tab-count');
    if (el) {
      el.textContent = `Tabdan chiqish: ${exam.tabSwitches}`;
      el.classList.toggle('alert', exam.tabSwitches > 0);
    }
  }

  /* ==========================================================================
   * 4. SOZLAMALAR EKRANI (OPEN)
   * ========================================================================== */
  function open(opts = {}) {
    const core = getCore();
    if (!core) return;
    core.ui.ensureStyles();
    ensureExamStyles();

    if (opts.topicId) {
      setupState.selectedTopics = [core.resolveTopicKey(opts.topicId)];
    }

    renderSetupScreen();
  }

  function renderSetupScreen() {
    const core = getCore();
    if (!core) return;
    const { esc } = core.ui;
    const topics = core.getTopicsList();
    const allPool = getSelectedPool();
    const activePreset = PRESETS.find(p => p.id === setupState.presetId) || PRESETS[1];
    const effectiveCount = Math.min(activePreset.count, allPool.length);
    const logs = getLogs().slice(0, 4);

    const presetsHtml = PRESETS.map(p => `
      <div class="pm-ex-preset ${p.id === setupState.presetId ? 'active' : ''}" data-preset="${p.id}">
        <b>${esc(p.label)}</b>
        <span>${p.count} savol • ${p.minutes} daq</span>
      </div>
    `).join('');

    const allActive = setupState.selectedTopics.length === 0;
    const topicChipsHtml = `
      <button type="button" class="pm-ex-tchip ${allActive ? 'active' : ''}" data-tid="all">Barcha mavzular</button>
      ${topics.map(t => {
        const isOn = setupState.selectedTopics.includes(t.id);
        return `<button type="button" class="pm-ex-tchip ${isOn ? 'active' : ''}" data-tid="${esc(t.id)}">${esc(t.icon)} ${esc(t.title)}</button>`;
      }).join('')}
    `;

    const histHtml = logs.length ? `
      <div style="margin-top:16px;">
        <b style="font-size:13.5px; display:block; margin-bottom:8px;">🕘 Oxirgi imtihonlar</b>
        ${logs.map(l => `
          <div class="pm-ex-hist-row">
            <div>
              <b>${esc(l.label || 'Imtihon')}</b> • ${l.correct}/${l.total} to‘g‘ri
              <div style="font-size:11px; color:var(--muted,#64748B);">${esc(l.dateStr || '')} • Tab chiqish: ${l.tabSwitches || 0}</div>
            </div>
            <span class="pm-q-pill ${l.pct >= 70 ? 'ok' : 'bad'}">${l.pct}%</span>
          </div>
        `).join('')}
      </div>
    ` : '';

    core.ui.mountOverlay(EXAM_OVERLAY_ID, `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-ex-close-btn">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">⏱️ Imtihon simulyatori</div>
          <div class="pm-q-head-sub">Real vaqt • AI qulflangan • Tab nazorati</div>
        </div>
        <span class="pm-q-pill">${effectiveCount} savol</span>
      </div>
      <div class="pm-q-body">
        <div class="pm-q-banner warn">
          <b>🛡️ Imtihon qoidalari:</b><br>
          • Vaqt tugaganda imtihon avtomatik topshiriladi.<br>
          • Javob tanlanganda <b>izoh va natija yashirin</b> bo‘ladi (yakunda ochiladi).<br>
          • Suzuvchi <b>PathoAI qulflanadi</b> va sahifadan chiqishlar soni sanaladi.
        </div>

        <b style="font-size:13.5px; display:block; margin-bottom:8px;">1. Imtihon formatini tanlang</b>
        <div class="pm-ex-presets">${presetsHtml}</div>

        <b style="font-size:13.5px; display:block; margin-bottom:8px;">2. Mavzular qamrovi</b>
        <div class="pm-ex-topic-chips">${topicChipsHtml}</div>

        <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-ex-start-btn" ${effectiveCount === 0 ? 'disabled' : ''}>
          🚀 Imtihonni boshlash (${effectiveCount} savol • ${activePreset.minutes} daq)
        </button>

        ${histHtml}
      </div>
    `);

    const closeBtn = document.getElementById('pm-ex-close-btn');
    if (closeBtn) closeBtn.onclick = () => close();

    document.querySelectorAll(`#${EXAM_OVERLAY_ID} .pm-ex-preset`).forEach(el => {
      el.addEventListener('click', () => {
        setupState.presetId = el.getAttribute('data-preset');
        renderSetupScreen();
      });
    });

    document.querySelectorAll(`#${EXAM_OVERLAY_ID} .pm-ex-tchip`).forEach(btn => {
      btn.addEventListener('click', () => {
        const tid = btn.getAttribute('data-tid');
        if (tid === 'all') {
          setupState.selectedTopics = [];
        } else {
          const idx = setupState.selectedTopics.indexOf(tid);
          if (idx >= 0) setupState.selectedTopics.splice(idx, 1);
          else setupState.selectedTopics.push(tid);
        }
        renderSetupScreen();
      });
    });

    const startBtn = document.getElementById('pm-ex-start-btn');
    if (startBtn) startBtn.onclick = () => startExam();
  }

  function getSelectedPool() {
    const core = getCore();
    if (!core) return [];
    const all = core.getAllQuestions({ includePro: core.isProUser() });
    if (!setupState.selectedTopics.length) return all;
    const set = new Set(setupState.selectedTopics.map(id => core.resolveTopicKey(id)));
    return all.filter(q => set.has(core.resolveTopicKey(q.topicId)));
  }

  /* ==========================================================================
   * 5. FAOL IMTIHON (REAL VAQT REJIMI)
   * ========================================================================== */
  function startExam() {
    const core = getCore();
    if (!core) return;
    const pool = getSelectedPool();
    if (!pool.length) {
      core.ui.toast('⚠️ Tanlangan mavzularda savollar topilmadi', 'warn');
      return;
    }

    const preset = PRESETS.find(p => p.id === setupState.presetId) || PRESETS[1];
    const picked = core.ui.prepareShuffledItems(pool).slice(0, Math.min(preset.count, pool.length));
    const totalSec = preset.minutes * 60;

    exam = {
      label: preset.label,
      questions: picked,
      answers: new Array(picked.length).fill(null), // selected optIdx
      flagged: new Array(picked.length).fill(false),
      idx: 0,
      timeLeft: totalSec,
      totalSec,
      startedAt: Date.now(),
      tabSwitches: 0,
      tabSwitchTimes: [],
      showPalette: false,
      finished: false
    };

    // AI qulflash va visibilitychange kuzatishni yoqish
    core.setFloatingAILocked(true);
    bindVisibilityMonitor();

    stopExamTimer();
    timerId = setInterval(() => {
      if (!exam || exam.finished) return stopExamTimer();
      exam.timeLeft--;
      updateTimerUI();
      if (exam.timeLeft <= 0) {
        stopExamTimer();
        core.ui.toast('⏱️ Vaqt tugadi! Imtihon avtomatik topshirildi.', 'warn');
        finishExam(true);
      }
    }, 1000);

    core.ui.emit('pm:examStarted', { count: picked.length, minutes: preset.minutes });
    renderExamQuestion();
  }

  function renderExamQuestion() {
    const core = getCore();
    if (!core || !exam) return;
    const { esc } = core.ui;
    const cur = exam.questions[exam.idx];
    const total = exam.questions.length;
    const answeredCnt = exam.answers.filter(a => a !== null).length;
    const topicMeta = core.getTopicMeta(cur.topicId);
    const letters = ['A', 'B', 'C', 'D', 'E'];

    const palHtml = exam.showPalette ? `
      <div class="pm-ex-palette">
        <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800;">
          <span>Savollar to‘ri (${answeredCnt}/${total} belgilangan)</span>
          <span style="color:var(--muted,#64748B);">🟠 = Keyin ko‘rish</span>
        </div>
        <div class="pm-ex-pal-grid">
          ${exam.questions.map((_, i) => {
            const cls = [
              'pm-ex-pal-btn',
              i === exam.idx ? 'cur' : '',
              exam.answers[i] !== null ? 'ans' : '',
              exam.flagged[i] ? 'flag' : ''
            ].filter(Boolean).join(' ');
            return `<button type="button" class="${cls}" data-jump="${i}">${i + 1}</button>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    const optsHtml = cur.opts.map((o, i) => {
      const isSel = exam.answers[exam.idx] === i;
      return `
        <button type="button" class="pm-q-opt ${isSel ? 'selected' : ''}" data-opt="${i}">
          <span class="pm-q-opt-let">${letters[i] || i + 1}</span>
          <span style="flex:1;">${esc(o.text)}</span>
        </button>
      `;
    }).join('');

    const imgHtml = cur.imageUrl ? `<img class="pm-q-img" src="${esc(cur.imageUrl)}" alt="Savol rasmi" loading="lazy">` : '';

    core.ui.mountOverlay(EXAM_OVERLAY_ID, `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-ex-abort-btn">✕ Chiqish</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">${esc(exam.label)} imtihon • ${exam.idx + 1}/${total}</div>
          <div class="pm-q-head-sub">Javoblar yakunda tekshiriladi</div>
        </div>
        <span class="pm-ex-timer" id="pm-ex-timer">⏱️ ${core.ui.formatDuration(exam.timeLeft)}</span>
      </div>

      <div class="pm-q-body">
        <div class="pm-ex-guard-bar">
          <span class="pm-ex-guard-item">🔒 PathoAI qulflangan</span>
          <span class="pm-ex-guard-item ${exam.tabSwitches > 0 ? 'alert' : ''}" id="pm-ex-tab-count">Tabdan chiqish: ${exam.tabSwitches}</span>
          <button type="button" class="pm-q-chip-btn" id="pm-ex-pal-toggle" style="padding:5px 10px; font-size:11.5px;">
            ${exam.showPalette ? '▲ To‘rni yopish' : `▦ To‘r (${answeredCnt}/${total})`}
          </button>
        </div>

        ${palHtml}

        <div class="pm-q-card">
          <div class="pm-q-tags">
            <span class="pm-q-tag">${esc(topicMeta.icon)} ${esc(topicMeta.title)}</span>
            <span class="pm-q-tag">Savol #${exam.idx + 1}</span>
          </div>
          <div class="pm-q-text">${esc(cur.q)}</div>
          ${imgHtml}
        </div>

        <div class="pm-q-opts">${optsHtml}</div>

        <div class="pm-ex-nav-row">
          <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-ex-prev" ${exam.idx === 0 ? 'disabled' : ''}>← Oldingi</button>
          <button type="button" class="pm-q-chip-btn" id="pm-ex-flag" style="padding:0 14px;">
            ${exam.flagged[exam.idx] ? '🚩 Belgilangan' : '🏳️ Belgilash'}
          </button>
          ${exam.idx + 1 < total
            ? `<button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-ex-next">Keyingi →</button>`
            : `<button type="button" class="pm-q-btn pm-q-btn-emerald" id="pm-ex-finish">✓ Topshirish</button>`
          }
        </div>

        ${exam.idx + 1 < total ? `
          <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-ex-finish-early" style="margin-top:10px;">
            ✓ Imtihonni yakunlash (${answeredCnt}/${total})
          </button>
        ` : ''}
      </div>
    `);

    updateTimerUI();

    document.getElementById('pm-ex-abort-btn').onclick = () => {
      if (window.confirm('Imtihonni tugatmasdan chiqmoqchimisiz? Natija saqlanmaydi.')) {
        cleanupExamSession();
        close();
      }
    };
    document.getElementById('pm-ex-pal-toggle').onclick = () => {
      exam.showPalette = !exam.showPalette;
      renderExamQuestion();
    };
    document.querySelectorAll(`#${EXAM_OVERLAY_ID} .pm-ex-pal-btn`).forEach(b => {
      b.addEventListener('click', () => {
        exam.idx = Number(b.getAttribute('data-jump'));
        renderExamQuestion();
      });
    });
    document.querySelectorAll(`#${EXAM_OVERLAY_ID} .pm-q-opt`).forEach(btn => {
      btn.addEventListener('click', () => {
        exam.answers[exam.idx] = Number(btn.getAttribute('data-opt'));
        renderExamQuestion();
      });
    });
    const prevBtn = document.getElementById('pm-ex-prev');
    if (prevBtn) prevBtn.onclick = () => { if (exam.idx > 0) { exam.idx--; renderExamQuestion(); } };
    const nextBtn = document.getElementById('pm-ex-next');
    if (nextBtn) nextBtn.onclick = () => { if (exam.idx + 1 < total) { exam.idx++; renderExamQuestion(); } };
    document.getElementById('pm-ex-flag').onclick = () => {
      exam.flagged[exam.idx] = !exam.flagged[exam.idx];
      renderExamQuestion();
    };
    const finBtn = document.getElementById('pm-ex-finish') || document.getElementById('pm-ex-finish-early');
    if (finBtn) {
      finBtn.onclick = () => {
        const unans = exam.answers.filter(a => a === null).length;
        if (unans > 0 && !window.confirm(`${unans} ta savolga javob belgilanmagan. Baribir topshirasizmi?`)) {
          return;
        }
        finishExam(false);
      };
    }
  }

  /* ==========================================================================
   * 6. YAKUNIY NATIJA VA MAVZULAR KESIMIDA ZAIF JOYLAR GRAFIGI
   * ========================================================================== */
  function cleanupExamSession() {
    stopExamTimer();
    unbindVisibilityMonitor();
    const core = getCore();
    if (core) core.setFloatingAILocked(false);
    if (exam) exam.finished = true;
  }

  function finishExam(autoTimedOut) {
    const core = getCore();
    if (!core || !exam || exam.finished) return;
    cleanupExamSession();

    const { esc, formatDuration, buildScoreRingSvg } = core.ui;
    const total = exam.questions.length;
    const durationSec = Math.max(1, Math.round((Date.now() - exam.startedAt) / 1000));

    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const wrongForBank = [];
    const topicStatsMap = {}; // { topicKey: { id, title, icon, total, correct } }

    const reviewItems = exam.questions.map((q, i) => {
      const selIdx = exam.answers[i];
      const rightIdx = q.opts.findIndex(o => o.isCorrect);
      const tKey = core.resolveTopicKey(q.topicId);
      const tMeta = core.getTopicMeta(tKey);

      if (!topicStatsMap[tKey]) {
        topicStatsMap[tKey] = { id: tKey, title: tMeta.title, icon: tMeta.icon, total: 0, correct: 0 };
      }
      topicStatsMap[tKey].total++;

      let status = 'skip';
      if (selIdx === null) {
        skipped++;
        wrongForBank.push({ question: q.rawRef || q.id, topicId: q.topicId });
      } else if (q.opts[selIdx] && q.opts[selIdx].isCorrect) {
        correct++;
        topicStatsMap[tKey].correct++;
        status = 'ok';
      } else {
        wrong++;
        status = 'bad';
        wrongForBank.push({ question: q.rawRef || q.id, topicId: q.topicId });
      }

      return {
        num: i + 1,
        q,
        topicTitle: tMeta.title,
        status,
        userText: selIdx !== null && q.opts[selIdx] ? q.opts[selIdx].text : 'Javob belgilanmagan',
        rightText: rightIdx >= 0 ? q.opts[rightIdx].text : ''
      };
    });

    const pct = Math.round((correct / total) * 100);
    const passed = pct >= core.rules.passScore;

    // Xato va o‘tkazib yuborilgan savollarni Xatolar omboriga yuborish
    if (wrongForBank.length > 0) {
      core.addMistakes(wrongForBank, { source: 'exam' });
    }

    // Mavzular bo‘yicha zaifdan kuchliga saralash
    const topicStats = Object.values(topicStatsMap)
      .map(t => Object.assign(t, { pct: Math.round((t.correct / t.total) * 100) }))
      .sort((a, b) => a.pct - b.pct);

    const weakest = topicStats[0] || null;
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const logEntry = {
      id: `ex_${Date.now().toString(36)}`,
      label: exam.label,
      pct,
      passed,
      correct,
      wrong,
      skipped,
      total,
      durationSec,
      tabSwitches: exam.tabSwitches,
      autoTimedOut: !!autoTimedOut,
      topicBreakdown: topicStats.map(t => ({ id: t.id, title: t.title, pct: t.pct, correct: t.correct, total: t.total })),
      dateStr,
      createdAt: now.toISOString()
    };
    saveLog(logEntry);
    core.syncAttemptToCloud({
      topicId: 'exam_' + exam.label.toLowerCase(),
      mode: 'exam',
      pct,
      correct,
      total,
      passed,
      durationSec,
      xpGranted: 0
    });
    core.ui.emit('pm:examCompleted', logEntry);

    const gradeText = pct >= 86 ? '5 (A’lo)' : (pct >= 71 ? '4 (Yaxshi)' : (pct >= 60 ? '3 (Qoniqarli)' : '2 (Qoniqarsiz)'));
    const integrityHtml = exam.tabSwitches === 0
      ? `<div class="pm-q-banner ok">🛡️ <b>Halol topshirildi:</b> Imtihon davomida sahifadan chiqilmadi (0 marta). PathoAI qayta ochildi.</div>`
      : `<div class="pm-q-banner warn">⚠️ <b>Nazorat qaydi:</b> Imtihon davomida sahifadan <b>${exam.tabSwitches} marta</b> chiqilgan. Bu ko‘rsatkich hisobotga yozildi.</div>`;

    const chartHtml = topicStats.map(t => {
      const barColor = t.pct < 60 ? '#EF4444' : (t.pct < 80 ? '#F59E0B' : '#10B981');
      const tag = t.pct < 60 ? '⚠️ Zaif' : (t.pct < 80 ? 'O‘rta' : '✓ Kuchli');
      return `
        <div class="pm-ex-bar-row">
          <div class="pm-ex-bar-top">
            <span>${esc(t.icon)} ${esc(t.title)} (${t.correct}/${t.total})</span>
            <span style="color:${barColor};">${t.pct}% • ${tag}</span>
          </div>
          <div class="pm-ex-bar-track">
            <div class="pm-ex-bar-fill" style="width:${t.pct}%; background:${barColor};"></div>
          </div>
        </div>
      `;
    }).join('');

    const reviewHtml = reviewItems.map(it => `
      <div class="pm-ex-rev-item ${it.status}">
        <div style="font-weight:800; margin-bottom:4px;">
          ${it.num}. ${esc(it.q.q)}
        </div>
        <div style="font-size:11.5px; color:var(--muted,#64748B); margin-bottom:5px;">${esc(it.topicTitle)}</div>
        <div><b>Sizning javobingiz:</b> <span style="color:${it.status === 'ok' ? 'var(--emerald,#10B981)' : 'var(--danger,#EF4444)'}; font-weight:700;">${esc(it.userText)}</span></div>
        ${it.status !== 'ok' ? `<div><b>To‘g‘ri javob:</b> <span style="color:var(--emerald,#10B981); font-weight:700;">${esc(it.rightText)}</span></div>` : ''}
        <div style="margin-top:5px; color:var(--muted,#64748B);"><b>💡 Izoh:</b> ${esc(it.q.exp)}</div>
      </div>
    `).join('');

    core.ui.mountOverlay(EXAM_OVERLAY_ID, `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-ex-res-back">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">Imtihon natijasi</div>
          <div class="pm-q-head-sub">${esc(exam.label)} • ${esc(gradeText)}</div>
        </div>
        <span class="pm-q-pill ${passed ? 'ok' : 'bad'}">${pct}%</span>
      </div>
      <div class="pm-q-body">
        <div class="pm-q-res-hero">
          ${buildScoreRingSvg(pct, passed)}
          <h3 style="font-size:20px; font-weight:900; margin-bottom:3px;">${esc(gradeText)}</h3>
          <p style="font-size:12.5px; color:var(--muted,#64748B);">
            ${autoTimedOut ? 'Vaqt tugagani sababli avtomatik yakunlandi' : 'Imtihon muvaffaqiyatli topshirildi'}
          </p>
          <div class="pm-q-stats-row">
            <div class="pm-q-stat-box"><span>To‘g‘ri</span><b style="color:var(--emerald,#10B981);">${correct}/${total}</b></div>
            <div class="pm-q-stat-box"><span>Vaqt</span><b>${formatDuration(durationSec)}</b></div>
            <div class="pm-q-stat-box"><span>Tab chiqish</span><b style="color:${exam.tabSwitches > 0 ? '#EF4444' : '#10B981'};">${exam.tabSwitches}</b></div>
          </div>
        </div>

        ${integrityHtml}

        <div class="pm-ex-chart-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <b style="font-size:14.5px;">📊 Mavzular kesimida tahlil</b>
            <span style="font-size:11px; color:var(--muted,#64748B); font-weight:700;">Zaifdan kuchliga</span>
          </div>
          ${chartHtml}
          ${weakest && weakest.pct < 80 ? `
            <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-ex-weak-btn" style="margin-top:12px; padding:11px;">
              📚 Eng zaif mavzuni mashq qilish: ${esc(weakest.title)} (${weakest.pct}%)
            </button>
          ` : ''}
        </div>

        ${wrongForBank.length > 0 ? `
          <button type="button" class="pm-q-btn pm-q-btn-danger-outline" id="pm-ex-go-mistakes" style="margin-bottom:10px;">
            🎯 Xatolar omborida takrorlash (${wrongForBank.length} ta yangi xato)
          </button>
        ` : ''}

        <div class="pm-q-grid-2" style="margin-bottom:14px;">
          <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-ex-again">🔄 Yangi imtihon</button>
          <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-ex-done">✓ Yakunlash</button>
        </div>

        <details>
          <summary style="cursor:pointer; font-size:13.5px; font-weight:800; padding:10px 4px;">
            📋 Barcha savollar va izohlarni ko‘rish (${total})
          </summary>
          <div style="margin-top:8px;">${reviewHtml}</div>
        </details>
      </div>
    `);

    document.getElementById('pm-ex-res-back').onclick = () => close();
    document.getElementById('pm-ex-done').onclick = () => close();
    document.getElementById('pm-ex-again').onclick = () => renderSetupScreen();
    const mBtn = document.getElementById('pm-ex-go-mistakes');
    if (mBtn) mBtn.onclick = () => { close(); core.openMistakes(); };
    const wBtn = document.getElementById('pm-ex-weak-btn');
    if (wBtn && weakest) wBtn.onclick = () => { close(); core.openTopicQuiz(weakest.id); };
  }

  function close() {
    cleanupExamSession();
    const core = getCore();
    if (core) {
      core.ui.closeOverlayById(EXAM_OVERLAY_ID);
      if (typeof core.ui.popOverlayHistory === 'function') {
        core.ui.popOverlayHistory(EXAM_OVERLAY_ID);
      }
    }
    exam = null;
  }

  /* ==========================================================================
   * 7. PM_QUIZ GA ULANISH
   * ========================================================================== */
  const examApi = {
    version: VERSION,
    open,
    close,
    getLogs,
    isActive: () => !!(exam && !exam.finished)
  };

  function register() {
    const core = getCore();
    if (core && core.modules) {
      core.modules.exam = examApi;
      return true;
    }
    return false;
  }

  if (!register()) {
    document.addEventListener('pm:quizReady', register, { once: true });
    window.addEventListener('DOMContentLoaded', register);
  }
})(window, document);
