/* ============================================================================
 * PathoMaster v3.0 — 4-bosqich, 4.4-qism: Test Banki Admin, Import & Xato Xabari
 * Fayl yo‘li: js/04-quiz-bank-tools.js
 * ----------------------------------------------------------------------------
 * Vazifalari:
 *  - window.PM_QUIZ.modules.admin sifatida ulanadi
 *  - Adminlar uchun savollar banki konstruktori:
 *      Qo‘shish, tahrirlash, o‘chirish, mavzu bo‘yicha filtr, qidiruv,
 *      qiyinlik (Oson/O‘rta/Qiyin), Oddiy / PRO ajratish, rasm URL
 *  - Ommaviy import (JSON yoki matn/Word/Excel nusxasi -> avtomatik ajratish)
 *  - Talabalar uchun «🚩 Xato topsam xabar berish» oynasi (openReport)
 *  - Admin uchun kelgan xato xabarlarini ko‘rish va yopish / savolni tahrirlash
 *  - Supabase bilan ixtiyoriy sinxronlash (push / pull) — oflaynda ham ishlaydi
 *  - Yorug‘/tungi mavzu, telefon va planshet (Redmi Pad 2) uchun mos
 * ============================================================================ */

(function (window, document) {
  'use strict';

  const VERSION = '3.0.4.4';
  const ADMIN_OVERLAY_ID = 'pm-quiz-admin-overlay';
  const REPORT_MODAL_ID = 'pm-quiz-report-modal';
  const ADMIN_STYLE_ID = 'pm-quiz-admin-styles';

  function getCore() {
    return window.PM_QUIZ || null;
  }

  /* ==========================================================================
   * 1. USLUBLAR (CSS)
   * ========================================================================== */
  function ensureAdminStyles() {
    if (document.getElementById(ADMIN_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = ADMIN_STYLE_ID;
    style.textContent = `
      /* ===== PathoMaster v3.0 — Stage 4.4 (Question Bank Admin & Import) ===== */
      .pm-qb-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 5px;
        margin-bottom: 14px;
      }
      body.dark .pm-qb-tabs, [data-theme="dark"] .pm-qb-tabs {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-qb-tab {
        border: none;
        background: transparent;
        color: var(--muted, #64748B);
        padding: 9px 6px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        transition: 0.16s;
      }
      .pm-qb-tab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #FFFFFF;
        box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
      }

      .pm-qb-toolbar {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pm-qb-inp, .pm-qb-sel, .pm-qb-ta {
        width: 100%;
        box-sizing: border-box;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border-radius: 13px;
        padding: 10px 12px;
        font-size: 13px;
        font-weight: 600;
        font-family: inherit;
        outline: none;
      }
      body.dark .pm-qb-inp,
      body.dark .pm-qb-sel,
      body.dark .pm-qb-ta,
      [data-theme="dark"] .pm-qb-inp,
      [data-theme="dark"] .pm-qb-sel,
      [data-theme="dark"] .pm-qb-ta {
        background: #1E293B;
        border-color: #334155;
        color: #F8FAFC;
      }
      .pm-qb-inp:focus, .pm-qb-sel:focus, .pm-qb-ta:focus {
        border-color: var(--primary, #2563EB);
      }

      .pm-qb-field {
        margin-bottom: 11px;
      }
      .pm-qb-field label {
        display: block;
        font-size: 11.5px;
        font-weight: 800;
        color: var(--muted, #64748B);
        margin-bottom: 5px;
      }
      .pm-qb-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .pm-qb-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .pm-qb-item {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 12px 14px;
        margin-bottom: 9px;
      }
      body.dark .pm-qb-item, [data-theme="dark"] .pm-qb-item {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
      .pm-qb-item-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 6px;
      }
      .pm-qb-item-q {
        font-size: 13.5px;
        font-weight: 800;
        line-height: 1.4;
        margin-bottom: 6px;
      }
      .pm-qb-item-ans {
        font-size: 12px;
        color: var(--emerald, #059669);
        font-weight: 700;
        margin-bottom: 8px;
      }
      body.dark .pm-qb-item-ans, [data-theme="dark"] .pm-qb-item-ans {
        color: #34D399;
      }
      .pm-qb-item-actions {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .pm-qb-mini-btn {
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        padding: 6px 10px;
        border-radius: 10px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      body.dark .pm-qb-mini-btn, [data-theme="dark"] .pm-qb-mini-btn {
        background: #1E293B;
        border-color: #334155;
        color: #F8FAFC;
      }
      .pm-qb-mini-btn.del {
        color: var(--danger, #EF4444);
        border-color: rgba(239, 68, 68, 0.35);
        background: rgba(239, 68, 68, 0.08);
      }

      /* Report Modal */
      .pm-qb-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 980;
        background: rgba(2, 6, 23, 0.62);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }
      .pm-qb-modal-backdrop.open {
        opacity: 1;
        pointer-events: auto;
      }
      .pm-qb-modal-sheet {
        width: 100%;
        max-width: 520px;
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border-radius: 26px 26px 0 0;
        padding: 18px 18px calc(22px + env(safe-area-inset-bottom, 0px));
        border-top: 1px solid var(--border, #E2E8F0);
        box-shadow: 0 -10px 32px rgba(0, 0, 0, 0.25);
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      body.dark .pm-qb-modal-sheet, [data-theme="dark"] .pm-qb-modal-sheet {
        background: #111827;
        color: #F8FAFC;
        border-color: #1E293B;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==========================================================================
   * 2. HOLAT
   * ========================================================================== */
  let activeTab = 'list'; // 'list' | 'import' | 'reports'
  let filterTopic = 'all';
  let searchQuery = '';
  let editingId = null;

  function getReports() {
    const core = getCore();
    if (!core) return [];
    const list = core.ui.readJSON(core.keys.REPORTS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveReports(list) {
    const core = getCore();
    if (!core) return;
    core.ui.writeJSON(core.keys.REPORTS_KEY, list.slice(0, 300));
  }

  /* ==========================================================================
   * 3. ADMIN PANELINI OCHISH
   * ========================================================================== */
  function open(topicId = null) {
    const core = getCore();
    if (!core) return;
    if (!core.canManageBank() && !core.isTestMode()) {
      core.ui.toast('🔒 Savollar banki faqat ruxsatli adminlar uchun ochiq', 'err');
      return;
    }
    core.ui.ensureStyles();
    ensureAdminStyles();
    filterTopic = topicId ? core.resolveTopicKey(topicId) : 'all';
    editingId = null;
    activeTab = 'list';
    core.ui.mountOverlay(ADMIN_OVERLAY_ID, '');
    renderAdmin();
  }

  function close() {
    const core = getCore();
    if (!core) return;
    core.ui.closeOverlayById(ADMIN_OVERLAY_ID);
    if (typeof core.ui.popOverlayHistory === 'function') {
      core.ui.popOverlayHistory(ADMIN_OVERLAY_ID);
    }
    if (typeof core.ui.renderHubContent === 'function') {
      const hub = document.getElementById(core.ui.HUB_OVERLAY_ID);
      if (hub && hub.classList.contains('open')) core.ui.renderHubContent();
    }
  }

  function renderAdmin() {
    const core = getCore();
    if (!core) return;
    const el = document.getElementById(ADMIN_OVERLAY_ID);
    if (!el) return;

    const { esc } = core.ui;
    const allCount = core.getAllQuestions({ allTiers: true, includePro: true }).length;
    const openReportsCnt = getReports().filter(r => r.status !== 'resolved').length;

    let bodyHtml = '';
    if (activeTab === 'list') bodyHtml = buildListTabHtml();
    else if (activeTab === 'import') bodyHtml = buildImportTabHtml();
    else bodyHtml = buildReportsTabHtml();

    el.innerHTML = `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-qb-back">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">⚙️ Savollar banki</div>
          <div class="pm-q-head-sub">Jami: ${allCount} savol • Oddiy / PRO ajratilgan</div>
        </div>
        <button class="pm-q-chip-btn" id="pm-qb-sync" title="Supabase bilan sinxronlash">☁️ Sync</button>
      </div>
      <div class="pm-q-body">
        <div class="pm-qb-tabs">
          <button type="button" class="pm-qb-tab ${activeTab === 'list' ? 'active' : ''}" data-tab="list">📋 Savollar (${allCount})</button>
          <button type="button" class="pm-qb-tab ${activeTab === 'import' ? 'active' : ''}" data-tab="import">📥 Import</button>
          <button type="button" class="pm-qb-tab ${activeTab === 'reports' ? 'active' : ''}" data-tab="reports">🚩 Xabarlar (${openReportsCnt})</button>
        </div>
        <div id="pm-qb-content">${bodyHtml}</div>
      </div>
    `;

    document.getElementById('pm-qb-back').onclick = () => close();
    document.getElementById('pm-qb-sync').onclick = () => handleCloudSync();
    el.querySelectorAll('.pm-qb-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        editingId = null;
        renderAdmin();
      });
    });

    if (activeTab === 'list') bindListEvents();
    else if (activeTab === 'import') bindImportEvents();
    else bindReportsEvents();
  }

  /* ==========================================================================
   * 4. TAB 1: SAVOLLAR RO‘YXATI + QO‘SHISH / TAHRIRLASH FORMASI
   * ========================================================================== */
  function buildFormHtml(existing) {
    const core = getCore();
    const { esc } = core.ui;
    const topics = core.getTopicsList();
    const q = existing || {
      topicId: filterTopic !== 'all' ? filterTopic : (topics[0]?.id || 't1'),
      q: '',
      opts: ['', '', '', ''],
      ans: 0,
      exp: '',
      diff: 'medium',
      tier: 'free',
      imageUrl: ''
    };
    const opts = [0, 1, 2, 3].map(i => (q.opts && q.opts[i] !== undefined ? q.opts[i] : ''));

    return `
      <div class="pm-q-card" id="pm-qb-form-card" style="border-color:rgba(37,99,235,0.4);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <b style="font-size:14px;">${existing ? '✏️ Savolni tahrirlash' : '➕ Yangi savol qo‘shish'}</b>
          ${existing ? `<button type="button" class="pm-qb-mini-btn" id="pm-qb-cancel-edit">Bekor qilish</button>` : ''}
        </div>

        <div class="pm-qb-grid-3 pm-qb-field">
          <div>
            <label>Mavzu</label>
            <select class="pm-qb-sel" id="pm-qb-f-topic">
              ${topics.map(t => `<option value="${esc(t.id)}" ${core.resolveTopicKey(q.topicId) === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label>Daraja</label>
            <select class="pm-qb-sel" id="pm-qb-f-diff">
              <option value="easy" ${q.diff === 'easy' ? 'selected' : ''}>Oson</option>
              <option value="medium" ${q.diff === 'medium' ? 'selected' : ''}>O‘rta</option>
              <option value="hard" ${q.diff === 'hard' ? 'selected' : ''}>Qiyin</option>
            </select>
          </div>
          <div>
            <label>Tarif</label>
            <select class="pm-qb-sel" id="pm-qb-f-tier">
              <option value="free" ${q.tier !== 'pro' ? 'selected' : ''}>⚡ Oddiy</option>
              <option value="pro" ${q.tier === 'pro' ? 'selected' : ''}>👑 PRO</option>
            </select>
          </div>
        </div>

        <div class="pm-qb-field">
          <label>Savol matni</label>
          <textarea class="pm-qb-ta" id="pm-qb-f-q" rows="2" placeholder="Savolni kiriting...">${esc(q.q)}</textarea>
        </div>

        <div class="pm-qb-grid-2 pm-qb-field">
          <div>
            <label>A varianti</label>
            <input class="pm-qb-inp" id="pm-qb-f-o0" value="${esc(opts[0])}" placeholder="Variant A">
          </div>
          <div>
            <label>B varianti</label>
            <input class="pm-qb-inp" id="pm-qb-f-o1" value="${esc(opts[1])}" placeholder="Variant B">
          </div>
          <div>
            <label>C varianti</label>
            <input class="pm-qb-inp" id="pm-qb-f-o2" value="${esc(opts[2])}" placeholder="Variant C">
          </div>
          <div>
            <label>D varianti</label>
            <input class="pm-qb-inp" id="pm-qb-f-o3" value="${esc(opts[3])}" placeholder="Variant D">
          </div>
        </div>

        <div class="pm-qb-grid-2 pm-qb-field">
          <div>
            <label>To‘g‘ri javob</label>
            <select class="pm-qb-sel" id="pm-qb-f-ans">
              <option value="0" ${q.ans === 0 ? 'selected' : ''}>A varianti</option>
              <option value="1" ${q.ans === 1 ? 'selected' : ''}>B varianti</option>
              <option value="2" ${q.ans === 2 ? 'selected' : ''}>C varianti</option>
              <option value="3" ${q.ans === 3 ? 'selected' : ''}>D varianti</option>
            </select>
          </div>
          <div>
            <label>Rasm URL (ixtiyoriy)</label>
            <input class="pm-qb-inp" id="pm-qb-f-img" value="${esc(q.imageUrl || '')}" placeholder="https://...">
          </div>
        </div>

        <div class="pm-qb-field">
          <label>Izoh (xato qilganda ko‘rinadi)</label>
          <textarea class="pm-qb-ta" id="pm-qb-f-exp" rows="2" placeholder="Qisqa tushuntirish...">${esc(q.exp || '')}</textarea>
        </div>

        <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-qb-save-btn">
          ${existing ? '💾 O‘zgarishlarni saqlash' : '➕ Savolni bankka qo‘shish'}
        </button>
      </div>
    `;
  }

  function buildListTabHtml() {
    const core = getCore();
    const { esc } = core.ui;
    const topics = core.getTopicsList();
    const editingItem = editingId ? core.findQuestion(editingId) : null;

    let list = core.getAllQuestions({ allTiers: true, includePro: true });
    if (filterTopic !== 'all') {
      const k = core.resolveTopicKey(filterTopic);
      list = list.filter(q => core.resolveTopicKey(q.topicId) === k);
    }
    if (searchQuery.trim()) {
      const sq = searchQuery.trim().toLowerCase();
      list = list.filter(q =>
        q.q.toLowerCase().includes(sq) ||
        q.opts.some(o => o.toLowerCase().includes(sq)) ||
        (q.exp || '').toLowerCase().includes(sq)
      );
    }

    const itemsHtml = list.length ? list.map(q => {
      const tm = core.getTopicMeta(q.topicId);
      const ansText = q.opts[q.ans] !== undefined ? q.opts[q.ans] : '';
      return `
        <div class="pm-qb-item">
          <div class="pm-qb-item-head">
            <span class="pm-q-tag">${esc(tm.icon)} ${esc(tm.title)}</span>
            <div style="display:flex; gap:5px;">
              ${q.tier === 'pro' ? '<span class="pm-q-tag pro">👑 PRO</span>' : '<span class="pm-q-tag">Oddiy</span>'}
              <span class="pm-q-tag diff-${esc(q.diff)}">${esc(q.diff)}</span>
            </div>
          </div>
          <div class="pm-qb-item-q">${esc(q.q)}</div>
          <div class="pm-qb-item-ans">✓ ${esc(ansText)}</div>
          <div class="pm-qb-item-actions">
            <button type="button" class="pm-qb-mini-btn" data-edit="${esc(q.id)}">✏️ Tahrirlash</button>
            <button type="button" class="pm-qb-mini-btn del" data-del="${esc(q.id)}">🗑️ O‘chirish</button>
          </div>
        </div>
      `;
    }).join('') : `<div class="pm-q-banner">Bu filtr bo‘yicha savollar topilmadi.</div>`;

    return `
      ${buildFormHtml(editingItem)}

      <div class="pm-qb-toolbar">
        <input class="pm-qb-inp" id="pm-qb-search" value="${esc(searchQuery)}" placeholder="🔍 Savol yoki variant qidirish...">
        <select class="pm-qb-sel" id="pm-qb-filter-topic" style="width:auto; min-width:130px;">
          <option value="all" ${filterTopic === 'all' ? 'selected' : ''}>Barcha mavzu</option>
          ${topics.map(t => `<option value="${esc(t.id)}" ${filterTopic === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}
        </select>
      </div>

      <div style="font-size:12px; color:var(--muted,#64748B); font-weight:700; margin:6px 2px 10px;">
        Ko‘rsatilmoqda: ${list.length} ta savol
      </div>
      ${itemsHtml}
    `;
  }

  function bindListEvents() {
    const core = getCore();
    const cancelBtn = document.getElementById('pm-qb-cancel-edit');
    if (cancelBtn) cancelBtn.onclick = () => { editingId = null; renderAdmin(); };

    const saveBtn = document.getElementById('pm-qb-save-btn');
    if (saveBtn) {
      saveBtn.onclick = async () => {
        const topicId = document.getElementById('pm-qb-f-topic').value;
        const diff = document.getElementById('pm-qb-f-diff').value;
        const tier = document.getElementById('pm-qb-f-tier').value;
        const q = document.getElementById('pm-qb-f-q').value.trim();
        const opts = [0, 1, 2, 3].map(i => document.getElementById(`pm-qb-f-o${i}`).value.trim()).filter(Boolean);
        const ans = Number(document.getElementById('pm-qb-f-ans').value) || 0;
        const imageUrl = document.getElementById('pm-qb-f-img').value.trim();
        const exp = document.getElementById('pm-qb-f-exp').value.trim();

        if (!q || opts.length < 2) {
          return core.ui.toast('⚠️ Savol matni va kamida 2 ta variant kiriting!', 'warn');
        }
        const saved = core.upsertCustomQuestion({
          id: editingId || undefined,
          topicId,
          q,
          opts,
          ans: Math.min(ans, opts.length - 1),
          exp: exp || 'To‘g‘ri javobni ma’ruza asosida eslab qoling.',
          diff,
          tier,
          imageUrl
        });
        if (saved) {
          await pushQuestionToCloud(saved);
          core.ui.toast(editingId ? '✅ Savol yangilandi!' : '✅ Yangi savol qo‘shildi!', 'ok');
          editingId = null;
          renderAdmin();
        }
      };
    }

    const searchInp = document.getElementById('pm-qb-search');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        searchQuery = searchInp.value;
        const pos = searchInp.selectionStart;
        renderAdmin();
        const again = document.getElementById('pm-qb-search');
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
      });
    }

    const filterSel = document.getElementById('pm-qb-filter-topic');
    if (filterSel) {
      filterSel.addEventListener('change', () => {
        filterTopic = filterSel.value;
        renderAdmin();
      });
    }

    document.querySelectorAll(`#${ADMIN_OVERLAY_ID} [data-edit]`).forEach(btn => {
      btn.addEventListener('click', () => {
        editingId = btn.getAttribute('data-edit');
        renderAdmin();
        const body = document.querySelector(`#${ADMIN_OVERLAY_ID} .pm-q-body`);
        if (body) body.scrollTop = 0;
      });
    });

    document.querySelectorAll(`#${ADMIN_OVERLAY_ID} [data-del]`).forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del');
        if (!window.confirm('Ushbu savolni bankdan o‘chirmoqchimisiz?')) return;
        core.deleteCustomQuestion(id);
        await deleteQuestionFromCloud(id);
        core.ui.toast('🗑️ Savol o‘chirildi', 'info');
        renderAdmin();
      });
    });
  }

  /* ==========================================================================
   * 5. TAB 2: OMMAVIY IMPORT (JSON / WORD / EXCEL MATN) & EKSPORT
   * ========================================================================== */
  function buildImportTabHtml() {
    const core = getCore();
    const { esc } = core.ui;
    const topics = core.getTopicsList();
    return `
      <div class="pm-q-banner">
        <b>📥 Tezkor ommaviy import:</b><br>
        1) <b>JSON</b> massivini tashlang, yoki<br>
        2) <b>Word/Excel matnini</b> quyidagi ko‘rinishda joylang:<br>
        <code>Savol matni? | A | B | C | D | A | Izoh</code>
      </div>

      <div class="pm-qb-grid-2 pm-qb-field">
        <div>
          <label>Standart mavzu (matnda bo‘lmasa)</label>
          <select class="pm-qb-sel" id="pm-qb-imp-topic">
            ${topics.map(t => `<option value="${esc(t.id)}">${esc(t.title)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label>Standart tarif</label>
          <select class="pm-qb-sel" id="pm-qb-imp-tier">
            <option value="free">⚡ Oddiy</option>
            <option value="pro">👑 PRO</option>
          </select>
        </div>
      </div>

      <div class="pm-qb-field">
        <label>Import matni (JSON yoki "|" ajratilgan qatorlar)</label>
        <textarea class="pm-qb-ta" id="pm-qb-imp-text" rows="8" placeholder="Miokard yog‘li distrofiyasi qanday ataladi? | Yo‘lbars yuragi | Tukli yurak | Sovutli yurak | Buqa yuragi | A | Endokard ostida sariq chiziqlar ko‘rinadi"></textarea>
      </div>

      <div class="pm-q-grid-2">
        <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-qb-imp-run">📥 Import qilish</button>
        <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-qb-exp-json">📤 JSON eksport</button>
      </div>
    `;
  }

  function parseBulkText(rawText, defaultTopic, defaultTier) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return [];

    // 1. JSON formatni sinab ko‘rish
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        return arr.map(item => Object.assign({
          topicId: defaultTopic,
          tier: defaultTier
        }, item));
      } catch (e) {}
    }

    // 2. Excel / Word "|" bilan ajratilgan qatorlar
    const results = [];
    trimmed.split(/\r?\n/).forEach(line => {
      const clean = line.trim();
      if (!clean) return;
      const parts = clean.split('|').map(p => p.trim());
      if (parts.length < 3) return;
      const q = parts[0];
      const opts = parts.slice(1, Math.min(5, parts.length)).filter(Boolean);
      const ansToken = parts[5] || 'A';
      const exp = parts[6] || 'Darslik asosida takrorlab oling.';
      const letterIdx = ['a', 'b', 'c', 'd'].indexOf(ansToken.toLowerCase());
      const ans = letterIdx >= 0 ? letterIdx : (Number(ansToken) >= 0 ? Number(ansToken) : 0);
      results.push({ topicId: defaultTopic, tier: defaultTier, q, opts, ans, exp });
    });
    return results;
  }

  function bindImportEvents() {
    const core = getCore();
    document.getElementById('pm-qb-imp-run').onclick = () => {
      const defTopic = document.getElementById('pm-qb-imp-topic').value;
      const defTier = document.getElementById('pm-qb-imp-tier').value;
      const raw = document.getElementById('pm-qb-imp-text').value;
      const parsed = parseBulkText(raw, defTopic, defTier);
      if (!parsed.length) {
        return core.ui.toast('⚠️ Import qilish uchun mos savollar topilmadi. Formatni tekshiring.', 'warn');
      }
      let added = 0;
      parsed.forEach(item => {
        if (core.upsertCustomQuestion(item)) added++;
      });
      core.ui.toast(`✅ ${added} ta savol muvaffaqiyatli import qilindi!`, 'ok');
      document.getElementById('pm-qb-imp-text').value = '';
      activeTab = 'list';
      renderAdmin();
    };

    document.getElementById('pm-qb-exp-json').onclick = () => {
      const all = core.getAllQuestions({ allTiers: true, includePro: true });
      const blob = new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pathomaster_quiz_bank.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      core.ui.toast(`📤 ${all.length} ta savol JSON qilib yuklandi`, 'ok');
    };
  }

  /* ==========================================================================
   * 6. TAB 3: XATO XABARLARI (TALABALAR YUBORGAN)
   * ========================================================================== */
  function buildReportsTabHtml() {
    const core = getCore();
    const { esc } = core.ui;
    const reports = getReports();
    if (!reports.length) {
      return `<div class="pm-q-banner ok">🎉 Hozircha talabalardan xato haqida xabar kelmagan.</div>`;
    }
    return reports.map(r => `
      <div class="pm-qb-item" style="border-left:4px solid ${r.status === 'resolved' ? '#10B981' : '#F59E0B'};">
        <div class="pm-qb-item-head">
          <span class="pm-q-tag">${r.status === 'resolved' ? '✓ Hal qilingan' : '⏳ Ochilgan'}</span>
          <span style="font-size:11px; color:var(--muted,#64748B);">${esc((r.createdAt || '').slice(0, 10))}</span>
        </div>
        <div class="pm-qb-item-q">${esc(r.questionPreview || r.questionId)}</div>
        <div style="font-size:12px; color:var(--muted,#64748B); margin-bottom:8px;"><b>Izoh:</b> ${esc(r.note || '—')}</div>
        <div class="pm-qb-item-actions">
          <button type="button" class="pm-qb-mini-btn" data-rep-edit="${esc(r.questionId)}">✏️ Savolni tahrirlash</button>
          ${r.status !== 'resolved' ? `<button type="button" class="pm-qb-mini-btn" data-rep-ok="${esc(r.id)}">✓ Hal qilindi</button>` : ''}
          <button type="button" class="pm-qb-mini-btn del" data-rep-del="${esc(r.id)}">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function bindReportsEvents() {
    const core = getCore();
    document.querySelectorAll(`#${ADMIN_OVERLAY_ID} [data-rep-edit]`).forEach(btn => {
      btn.addEventListener('click', () => {
        editingId = btn.getAttribute('data-rep-edit');
        activeTab = 'list';
        renderAdmin();
      });
    });
    document.querySelectorAll(`#${ADMIN_OVERLAY_ID} [data-rep-ok]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-rep-ok');
        const list = getReports().map(r => r.id === id ? Object.assign({}, r, { status: 'resolved' }) : r);
        saveReports(list);
        core.ui.toast('✓ Xabar yopildi', 'ok');
        renderAdmin();
      });
    });
    document.querySelectorAll(`#${ADMIN_OVERLAY_ID} [data-rep-del]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-rep-del');
        saveReports(getReports().filter(r => r.id !== id));
        renderAdmin();
      });
    });
  }

  /* ==========================================================================
   * 7. TALABA UCHUN «XATO TOPSAM XABAR BERISH» MODALI
   * ========================================================================== */
  function openReport(questionId) {
    const core = getCore();
    if (!core) return;
    core.ui.ensureStyles();
    ensureAdminStyles();
    const { modals } = core.ui.ensureRoots();
    const { esc } = core.ui;
    const q = core.findQuestion(questionId);

    let backdrop = document.getElementById(REPORT_MODAL_ID);
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = REPORT_MODAL_ID;
      backdrop.className = 'pm-qb-modal-backdrop';
      modals.appendChild(backdrop);
    }

    backdrop.innerHTML = `
      <div class="pm-qb-modal-sheet">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <b style="font-size:15.5px;">🚩 Savolda xato bormi?</b>
          <button type="button" class="pm-qb-mini-btn" id="pm-rep-close">✕</button>
        </div>
        <div style="font-size:12.5px; color:var(--muted,#64748B); margin-bottom:10px;">
          ${esc(q ? q.q.slice(0, 120) : questionId)}
        </div>
        <div class="pm-qb-field">
          <label>Xatolik turi</label>
          <select class="pm-qb-sel" id="pm-rep-reason">
            <option value="Javob kaliti noto‘g‘ri">Javob kaliti noto‘g‘ri</option>
            <option value="Savol yoki variantda imlo xato">Savol yoki variantda imlo xato</option>
            <option value="Izoh tushunarsiz yoki xato">Izoh tushunarsiz yoki xato</option>
            <option value="Boshqa taklif">Boshqa taklif</option>
          </select>
        </div>
        <div class="pm-qb-field">
          <label>Qisqa izoh (ixtiyoriy)</label>
          <textarea class="pm-qb-ta" id="pm-rep-note" rows="2" placeholder="To‘g‘ri variant qaysi bo‘lishi kerak?"></textarea>
        </div>
        <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-rep-send">📨 Adminga yuborish</button>
      </div>
    `;

    const closeModal = () => backdrop.classList.remove('open');
    backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };
    document.getElementById('pm-rep-close').onclick = closeModal;
    document.getElementById('pm-rep-send').onclick = () => {
      const reason = document.getElementById('pm-rep-reason').value;
      const note = document.getElementById('pm-rep-note').value.trim();
      const list = getReports();
      list.unshift({
        id: `rep_${Date.now().toString(36)}`,
        questionId: String(questionId),
        topicId: q ? q.topicId : '',
        questionPreview: q ? q.q.slice(0, 110) : String(questionId),
        userId: core.getUserId(),
        note: note ? `${reason}: ${note}` : reason,
        status: 'open',
        createdAt: new Date().toISOString()
      });
      saveReports(list);
      closeModal();
      core.ui.toast('🚩 Rahmat! Xabar kontent adminga yuborildi.', 'ok');
    };

    requestAnimationFrame(() => backdrop.classList.add('open'));
  }

  /* ==========================================================================
   * 8. SUPABASE SINXRONLASH (IXTIYORIY — Oflaynda ham ishlaydi)
   * ========================================================================== */
  async function pushQuestionToCloud(q) {
    const core = getCore();
    const sb = core && core.getSupabaseClient();
    if (!sb || !q) return false;
    try {
      await sb.from('quiz_questions').upsert([{
        id: q.id,
        topic_id: q.topicId,
        question: q.q,
        options: q.opts,
        correct_index: q.ans,
        explanation: q.exp,
        difficulty: q.diff,
        tier: q.tier,
        image_url: q.imageUrl || null,
        updated_at: new Date().toISOString()
      }]);
      return true;
    } catch (e) {
      return false;
    }
  }

  async function deleteQuestionFromCloud(id) {
    const core = getCore();
    const sb = core && core.getSupabaseClient();
    if (!sb || !id) return false;
    try {
      await sb.from('quiz_questions').delete().eq('id', String(id));
      return true;
    } catch (e) {
      return false;
    }
  }

  async function handleCloudSync() {
    const core = getCore();
    if (!core) return;
    if (!core.getSupabaseClient()) {
      return core.ui.toast('ℹ️ Supabase ulanmagan — savollar lokal xotirada saqlanmoqda', 'warn');
    }
    const res = await core.syncQuestionsFromCloud();
    if (res && res.ok) {
      core.ui.toast(`☁️ Sinxronlandi: ${res.count} ta savol olindi`, 'ok');
      renderAdmin();
    } else {
      core.ui.toast('⚠️ Bulutdan savollarni olib bo‘lmadi (jadval/ulanishni tekshiring)', 'warn');
    }
  }

  /* ==========================================================================
   * 9. PM_QUIZ GA ULANISH
   * ========================================================================== */
  const adminApi = {
    version: VERSION,
    open,
    close,
    openReport,
    getReports
  };

  function register() {
    const core = getCore();
    if (core && core.modules) {
      core.modules.admin = adminApi;
      return true;
    }
    return false;
  }

  if (!register()) {
    document.addEventListener('pm:quizReady', register, { once: true });
    window.addEventListener('DOMContentLoaded', register);
  }
})(window, document);
