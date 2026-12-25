/* ============================================================================
 * PathoMaster v3.0 — 4-bosqich, 4.3-qism: Aqlli Xatolar Ombori (80%+ tozalash)
 * Fayl yo‘li: js/04-quiz-mistakes.js
 * ----------------------------------------------------------------------------
 * Vazifalari:
 *  - window.PM_QUIZ.modules.mistakes sifatida ulanadi
 *  - Mavzu testi va Imtihon simulyatorida xato qilingan savollarni ko‘rsatish
 *  - Mavzular kesimida filtr (Umumiy / har bir mavzu) va qidiruv
 *  - Majburiy «Izohlarni o‘qib chiqdim» tasdiqlash bosqichi (TestMode da ochiq)
 *  - Tasodifiy qayta test (PM_QUIZ.startQuizSession orqali)
 *  - 80%+ natijada «🧹 Tozalash» tugmasi:
 *      FAQAT to‘g‘ri topilgan savollar o‘chiriladi, xato qolganlari esa
 *      yashirincha omborda saqlanib qoladi (aqlli mustahkamlash qoidasi)
 *  - Yorug‘/tungi mavzu, telefon va planshet (Redmi Pad 2) uchun mos
 * ============================================================================ */

(function (window, document) {
  'use strict';

  const VERSION = '3.0.4.3';
  const MISTAKES_OVERLAY_ID = 'pm-quiz-mistakes-overlay';
  const MISTAKES_STYLE_ID = 'pm-quiz-mistakes-styles';

  function getCore() {
    return window.PM_QUIZ || null;
  }

  /* ==========================================================================
   * 1. USLUBLAR (CSS)
   * ========================================================================== */
  function ensureMistakesStyles() {
    if (document.getElementById(MISTAKES_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = MISTAKES_STYLE_ID;
    style.textContent = `
      /* ===== PathoMaster v3.0 — Stage 4.3 (Smart Mistakes Bank) ===== */
      .pm-ms-hero {
        background: linear-gradient(135deg, #7F1D1D 0%, #B91C1C 52%, #DC2626 100%);
        color: #FFFFFF;
        border-radius: 22px;
        padding: 16px 18px;
        margin-bottom: 14px;
        box-shadow: 0 12px 24px rgba(220, 38, 38, 0.22);
      }
      .pm-ms-hero.clean {
        background: linear-gradient(135deg, #065F46 0%, #059669 55%, #10B981 100%);
        box-shadow: 0 12px 24px rgba(16, 185, 129, 0.22);
      }
      .pm-ms-hero-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .pm-ms-hero-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin-top: 12px;
      }
      .pm-ms-stat {
        background: rgba(255, 255, 255, 0.14);
        border-radius: 13px;
        padding: 8px 6px;
        text-align: center;
      }
      .pm-ms-stat span { display: block; font-size: 10.5px; opacity: 0.88; font-weight: 600; }
      .pm-ms-stat b { font-size: 15px; font-weight: 900; }

      .pm-ms-filters {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 6px;
        margin-bottom: 12px;
        -webkit-overflow-scrolling: touch;
      }
      .pm-ms-filters::-webkit-scrollbar { height: 0; }
      .pm-ms-chip {
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--muted, #64748B);
        border-radius: 999px;
        padding: 7px 12px;
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        cursor: pointer;
        transition: 0.15s;
      }
      body.dark .pm-ms-chip, [data-theme="dark"] .pm-ms-chip {
        background: var(--card, #111827);
        border-color: #334155;
        color: #94A3B8;
      }
      .pm-ms-chip.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.13);
        color: var(--primary, #2563EB);
      }

      .pm-ms-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--danger, #EF4444);
        border-radius: 18px;
        padding: 14px 15px;
        margin-bottom: 10px;
        box-shadow: var(--shadow, 0 8px 22px rgba(15, 23, 42, 0.05));
      }
      body.dark .pm-ms-card, [data-theme="dark"] .pm-ms-card {
        background: var(--card, #111827);
        border-color: #1E293B;
        border-left-color: #F87171;
      }
      .pm-ms-card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 6px;
        flex-wrap: wrap;
      }
      .pm-ms-topic-tag {
        font-size: 11px;
        font-weight: 800;
        color: var(--primary, #2563EB);
      }
      .pm-ms-count-pill {
        font-size: 10.5px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(239, 68, 68, 0.12);
        color: var(--danger, #EF4444);
      }
      .pm-ms-q {
        font-size: 14px;
        font-weight: 800;
        line-height: 1.45;
        margin-bottom: 9px;
      }
      .pm-ms-right {
        font-size: 12.5px;
        font-weight: 800;
        color: var(--emerald, #059669);
        background: rgba(16, 185, 129, 0.11);
        border-radius: 11px;
        padding: 7px 10px;
        margin-bottom: 7px;
      }
      body.dark .pm-ms-right, [data-theme="dark"] .pm-ms-right {
        color: #34D399;
      }
      .pm-ms-exp {
        font-size: 12.2px;
        color: var(--muted, #64748B);
        line-height: 1.48;
      }

      .pm-ms-sticky-cta {
        position: sticky;
        bottom: 0;
        background: linear-gradient(to top, var(--bg, #F1F5F9) 75%, transparent);
        padding: 14px 0 6px;
        margin-top: 8px;
      }
      body.dark .pm-ms-sticky-cta, [data-theme="dark"] .pm-ms-sticky-cta {
        background: linear-gradient(to top, var(--bg, #090D16) 75%, transparent);
      }

      .pm-ms-empty {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 24px;
        padding: 32px 18px;
        text-align: center;
      }
      body.dark .pm-ms-empty, [data-theme="dark"] .pm-ms-empty {
        background: var(--card, #111827);
        border-color: #1E293B;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==========================================================================
   * 2. HOLAT VA FILTR
   * ========================================================================== */
  let activeScope = 'all';

  function getScopeKey(scope) {
    const core = getCore();
    if (!scope || scope === 'all') return 'all';
    return core ? core.resolveTopicKey(scope) : String(scope);
  }

  function isScopeReviewed(scope) {
    const core = getCore();
    if (!core) return false;
    if (core.isTestMode()) return true;
    const st = core.getState();
    const key = getScopeKey(scope);
    return !!(st.mistakeReviewedScopes && st.mistakeReviewedScopes[key]);
  }

  function markScopeReviewed(scope) {
    const core = getCore();
    if (!core) return;
    const st = core.getState();
    const key = getScopeKey(scope);
    if (!st.mistakeReviewedScopes) st.mistakeReviewedScopes = {};
    st.mistakeReviewedScopes[key] = true;
    core.saveState();
    core.ui.toast('✅ Izohlar o‘qildi! Endi qayta testni boshlashingiz mumkin.', 'ok');
    renderMistakesView();
  }

  /* ==========================================================================
   * 3. ASOSIY OYNA (OPEN & RENDER)
   * ========================================================================== */
  function open(scope = 'all') {
    const core = getCore();
    if (!core) return;
    core.ui.ensureStyles();
    ensureMistakesStyles();
    activeScope = getScopeKey(scope);
    core.ui.mountOverlay(MISTAKES_OVERLAY_ID, '');
    renderMistakesView();
  }

  function renderMistakesView() {
    const core = getCore();
    if (!core) return;
    const el = document.getElementById(MISTAKES_OVERLAY_ID);
    if (!el) return;

    const { esc, safeImgUrl } = core.ui;
    const st = core.getState();
    const allMistakes = core.getMistakes('all');
    const scopedMistakes = core.getMistakes(activeScope);
    const topics = core.getTopicsList();
    const clearThreshold = core.rules.mistakeClearScore;
    const reviewed = isScopeReviewed(activeScope);

    // Filtr chiplari
    let chipsHtml = `
      <button type="button" class="pm-ms-chip ${activeScope === 'all' ? 'active' : ''}" data-scope="all">
        Umumiy (${allMistakes.length})
      </button>
    `;
    topics.forEach(t => {
      const cnt = core.getMistakesCount(t.id);
      if (cnt > 0 || activeScope === t.id) {
        chipsHtml += `
          <button type="button" class="pm-ms-chip ${activeScope === t.id ? 'active' : ''}" data-scope="${esc(t.id)}">
            ${esc(t.icon)} ${esc(t.title)} (${cnt})
          </button>
        `;
      }
    });

    // Kartochkalar yoki bo‘sh holat
    let listHtml = '';
    if (!scopedMistakes.length) {
      listHtml = `
        <div class="pm-ms-empty">
          <div style="font-size:48px; margin-bottom:10px;">🎉</div>
          <h3 style="font-size:18px; font-weight:900; margin-bottom:6px;">
            ${allMistakes.length === 0 ? 'Xatolar ombori mutlaqo toza!' : 'Bu mavzuda xato savollar yo‘q'}
          </h3>
          <p style="font-size:13px; color:var(--muted,#64748B); line-height:1.5; margin-bottom:16px;">
            ${allMistakes.length === 0
              ? 'Mavzu testlari va Imtihon simulyatorida xato qilingan savollar avtomatik ravishda shu yerga yig‘iladi.'
              : 'Boshqa mavzuni yoki «Umumiy» bo‘limni tanlab ko‘ring.'}
          </p>
          <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-ms-go-hub">
            ${allMistakes.length === 0 ? '📚 Test markaziga o‘tish' : '📋 Barcha xatolarni ko‘rish'}
          </button>
        </div>
      `;
    } else {
      const cardsHtml = scopedMistakes.map((entry, idx) => {
        const q = core.findQuestion(entry.id) || (entry.snapshot ? core.normalizeQuestion(entry.snapshot, entry.topicId) : null);
        if (!q) return '';
        const tMeta = core.getTopicMeta(entry.topicId || q.topicId);
        const rightText = q.opts[q.ans] !== undefined ? q.opts[q.ans] : '';
        const img = safeImgUrl(q.imageUrl);
        return `
          <div class="pm-ms-card">
            <div class="pm-ms-card-top">
              <span class="pm-ms-topic-tag">${esc(tMeta.icon)} ${esc(tMeta.title)} • #${idx + 1}</span>
              <span class="pm-ms-count-pill">✕ ${entry.wrongCount || 1} marta xato</span>
            </div>
            <div class="pm-ms-q">${esc(q.q)}</div>
            ${img ? `<img class="pm-q-img" src="${esc(img)}" alt="Savol rasmi" style="margin:0 0 10px;" loading="lazy">` : ''}
            <div class="pm-ms-right">✓ To‘g‘ri javob: ${esc(rightText)}</div>
            <div class="pm-ms-exp"><b>💡 Izoh:</b> ${esc(q.exp)}</div>
          </div>
        `;
      }).join('');

      const ctaHtml = !reviewed
        ? `
          <div class="pm-ms-sticky-cta">
            <button type="button" class="pm-q-btn pm-q-btn-emerald" id="pm-ms-confirm-read">
              📖 Xato izohlarini o‘qib chiqdim → Qayta testni ochish
            </button>
          </div>
        `
        : `
          <div class="pm-ms-sticky-cta">
            <button type="button" class="pm-q-btn pm-q-btn-primary" id="pm-ms-start-retry">
              🎯 Qayta testni boshlash (${scopedMistakes.length} ta savol • ${clearThreshold}%+ tozalash) →
            </button>
          </div>
        `;

      listHtml = `
        <div class="pm-q-banner">
          <b>📌 ${clearThreshold}%+ Aqlli tozalash tartibi:</b>
          Avval <b>${scopedMistakes.length} ta</b> xato savolning izohini o‘qib chiqing, so‘ng qayta test topshiring.
          Natijangiz <b>${clearThreshold}%+</b> bo‘lsa <b>«🧹 Tozalash»</b> tugmasi ochiladi.
        </div>
        ${cardsHtml}
        ${ctaHtml}
      `;
    }

    el.innerHTML = `
      <div class="pm-q-head">
        <button class="pm-q-chip-btn" id="pm-ms-back">← Orqaga</button>
        <div class="pm-q-head-center">
          <div class="pm-q-head-title">🎯 Xatolar ombori</div>
          <div class="pm-q-head-sub">${clearThreshold}%+ natija bilan aqlli tozalash</div>
        </div>
        <span class="pm-q-pill ${allMistakes.length === 0 ? 'ok' : 'bad'}">${allMistakes.length} ta</span>
      </div>
      <div class="pm-q-body">
        <div class="pm-ms-hero ${allMistakes.length === 0 ? 'clean' : ''}">
          <div class="pm-ms-hero-row">
            <div>
              <div style="font-size:11px; font-weight:800; opacity:0.86;">AQLLI MUSTAHKAMLASH</div>
              <div style="font-size:18px; font-weight:900; margin-top:2px;">
                ${allMistakes.length === 0 ? 'Barcha xatolar tozalandi!' : `${allMistakes.length} ta savol takrorlashni kutmoqda`}
              </div>
            </div>
            <span style="font-size:30px;">${allMistakes.length === 0 ? '🏆' : '🎯'}</span>
          </div>
          <div class="pm-ms-hero-stats">
            <div class="pm-ms-stat"><span>Omborda</span><b>${allMistakes.length}</b></div>
            <div class="pm-ms-stat"><span>Tozalangan</span><b>${st.mistakeClearedCount || 0}</b></div>
            <div class="pm-ms-stat"><span>Chegara</span><b>${clearThreshold}%+</b></div>
          </div>
        </div>

        <div class="pm-ms-filters">${chipsHtml}</div>
        ${listHtml}
      </div>
    `;

    // Hodisalar
    document.getElementById('pm-ms-back').onclick = () => close();

    el.querySelectorAll('.pm-ms-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeScope = btn.getAttribute('data-scope') || 'all';
        renderMistakesView();
      });
    });

    const goHub = document.getElementById('pm-ms-go-hub');
    if (goHub) {
      goHub.onclick = () => {
        if (allMistakes.length === 0) {
          close();
          core.openHub();
        } else {
          activeScope = 'all';
          renderMistakesView();
        }
      };
    }

    const confirmBtn = document.getElementById('pm-ms-confirm-read');
    if (confirmBtn) confirmBtn.onclick = () => markScopeReviewed(activeScope);

    const startBtn = document.getElementById('pm-ms-start-retry');
    if (startBtn) startBtn.onclick = () => startRetryQuiz(activeScope);
  }

  /* ==========================================================================
   * 4. QAYTA TEST VA 80%+ AQLLI TOZALASH
   * ========================================================================== */
  function startRetryQuiz(scope) {
    const core = getCore();
    if (!core) return;
    if (!isScopeReviewed(scope)) {
      core.ui.toast('📖 Avval xato izohlarini o‘qib chiqib, tasdiqlash tugmasini bosing!', 'warn');
      return;
    }

    const entries = core.getMistakes(scope);
    const questions = entries
      .map(e => core.findQuestion(e.id) || (e.snapshot ? core.normalizeQuestion(e.snapshot, e.topicId) : null))
      .filter(Boolean);

    if (!questions.length) {
      core.ui.toast('🎉 Bu bo‘limda xato savollar qolmadi!', 'ok');
      renderMistakesView();
      return;
    }

    const scopeLabel = scope === 'all' ? 'Umumiy xatolar' : core.getTopicMeta(scope).title;
    const clearThreshold = core.rules.mistakeClearScore;
    const prepared = core.ui.prepareShuffledItems(questions);

    core.startQuizSession({
      mode: 'mistakes',
      scope,
      topicId: scope,
      rawTopicId: scope,
      title: `🎯 Qayta test: ${scopeLabel}`,
      subtitle: `${prepared.length} ta savol • Tozalash: ${clearThreshold}%+`,
      questions: prepared,
      passThreshold: clearThreshold,
      onComplete: (res) => {
        renderRetryResult(res, scope, clearThreshold);
        return true; // 4.1 standart natijasini o‘rniga maxsus 80%+ oynani ko‘rsatamiz
      }
    });
  }

  function renderRetryResult(res, scope, clearThreshold) {
    const core = getCore();
    if (!core) return;
    const { buildScoreRingSvg, formatDuration } = core.ui;
    const { total, correct, wrong, pct, durationSec, session, container } = res;

    const testMode = core.isTestMode();
    const canClear = pct >= clearThreshold || testMode;
    const bypassed = testMode && pct < clearThreshold;

    container.innerHTML = `
      <div class="pm-q-res-hero">
        ${buildScoreRingSvg(pct, canClear)}
        <h3 style="font-size:20px; font-weight:900; margin-bottom:4px;">
          ${canClear ? `✨ Ajoyib! ${clearThreshold}%+ chegaradan o‘tdingiz` : `⚠️ Natija ${clearThreshold}% dan past`}
        </h3>
        <p style="font-size:13px; color:var(--muted,#64748B);">
          To‘g‘ri topildi: <b>${correct}/${total}</b> • Xato: <b>${wrong}</b>
        </p>
        <div class="pm-q-stats-row">
          <div class="pm-q-stat-box"><span>To‘g‘ri</span><b style="color:var(--emerald,#10B981);">${correct}</b></div>
          <div class="pm-q-stat-box"><span>Xato</span><b style="color:var(--danger,#EF4444);">${wrong}</b></div>
          <div class="pm-q-stat-box"><span>Vaqt</span><b>${formatDuration(durationSec)}</b></div>
        </div>
      </div>

      ${canClear ? `
        <div class="pm-q-banner ok">
          ${bypassed
            ? `🧪 <b>Tekshiruv rejimi:</b> Natija ${pct}% bo‘lsa ham (real qoidada ${clearThreshold}%+ kerak) tozalashni sinashingiz mumkin.`
            : `✅ Natijangiz <b>${pct}% (≥${clearThreshold}%)</b>. Endi <b>«🧹 Tozalash»</b> tugmasini bosib, o‘zlashtirilgan xatolarni ombordan tozalang.`}
        </div>
        <button type="button" class="pm-q-btn pm-q-btn-emerald" id="pm-ms-do-clear" style="margin-bottom:10px;">
          🧹 Tozalash
        </button>
      ` : `
        <div class="pm-q-banner bad">
          🔒 <b>${clearThreshold}%+ qoidasi:</b> «Tozalash» tugmasi faqat natija <b>${clearThreshold}% yoki undan yuqori</b> bo‘lgandagina ochiladi. Izohlarni qayta ko‘rib, yana urinib ko‘ring!
        </div>
      `}

      <button type="button" class="pm-q-btn pm-q-btn-outline" id="pm-ms-back-to-bank">
        📖 Xatolar omboriga qaytish
      </button>
    `;

    const clearBtn = document.getElementById('pm-ms-do-clear');
    if (clearBtn) {
      clearBtn.onclick = () => {
        // AQLLI QOIDA:
        // Faqat shu urinishda TO‘G‘RI topilgan savollar (session.correctIds) o‘chiriladi.
        // 80%+ olgan bo‘lsa ham xato qolgan savollar YASHIRINCHA omborda saqlanib qoladi!
        core.removeMistakeIds(session.correctIds);

        // Qayta kirishda qolgan xatolar uchun izohni yana tasdiqlash so‘raladi
        const st = core.getState();
        st.mistakeReviewedScopes = {};
        core.saveState();

        core.closeOverlay();
        renderMistakesView();
        core.ui.toast('🧹 Xatolar ombori tozalandi!', 'ok');
      };
    }

    const backBtn = document.getElementById('pm-ms-back-to-bank');
    if (backBtn) {
      backBtn.onclick = () => {
        core.closeOverlay();
        renderMistakesView();
      };
    }
  }

  function close() {
    const core = getCore();
    if (core) {
      core.ui.closeOverlayById(MISTAKES_OVERLAY_ID);
      if (typeof core.ui.popOverlayHistory === 'function') {
        core.ui.popOverlayHistory(MISTAKES_OVERLAY_ID);
      }
    }
  }

  /* ==========================================================================
   * 5. PM_QUIZ GA ULANISH
   * ========================================================================== */
  const mistakesApi = {
    version: VERSION,
    open,
    close,
    refresh: renderMistakesView
  };

  function register() {
    const core = getCore();
    if (core && core.modules) {
      core.modules.mistakes = mistakesApi;
      return true;
    }
    return false;
  }

  if (!register()) {
    document.addEventListener('pm:quizReady', register, { once: true });
    window.addEventListener('DOMContentLoaded', register);
  }
})(window, document);
