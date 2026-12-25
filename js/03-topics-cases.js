/**
 * PathoMaster v3.0 — 3.2-qism: Vaziyatli Masalalar va AI Qulflash Moduli
 * Fayl: js/03-topics-cases.js
 * Bog'lanish: window.PM_TOPICS.registerExtension('renderCasesTab', ...)
 *
 * Vazifasi:
 *  - Mavzuga tegishli vaziyatli masalalarni interaktiv yechish
 *  - Masala yechish vaqtida suzuvchi PathoAI tugmasini avtomatik qulflash
 *  - Yechib bo'lgach klinik tahlilni ochish va PathoAI ni qayta faollashtirish
 *  - Oddiy / PRO masalalarni ajratish va natijalarni saqlash
 */
(function (window, document) {
  'use strict';

  /* ==================== 1. USLUBLAR ==================== */
  function injectCaseStyles() {
    if (document.getElementById('pm-cases-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-cases-styles';
    style.textContent = `
      .pmc-banner-lock {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: rgba(239, 68, 68, 0.1);
        border: 1.5px solid rgba(239, 68, 68, 0.35);
        color: #DC2626;
        border-radius: 16px;
        padding: 11px 14px;
        margin-bottom: 14px;
        font-size: 12px;
        font-weight: 800;
      }
      body.dark .pmc-banner-lock {
        color: #FCA5A5;
        background: rgba(239, 68, 68, 0.16);
      }
      .pmc-banner-unlock {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: rgba(16, 185, 129, 0.1);
        border: 1.5px solid rgba(16, 185, 129, 0.38);
        color: #059669;
        border-radius: 16px;
        padding: 11px 14px;
        margin-bottom: 14px;
        font-size: 12px;
        font-weight: 800;
      }
      body.dark .pmc-banner-unlock { color: #6EE7B7; }

      .pmc-summary-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 12px 14px;
        margin-bottom: 12px;
      }
      .pmc-case-card {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 15px;
        margin-bottom: 12px;
        box-shadow: var(--shadow, 0 8px 24px rgba(15, 23, 42, 0.04));
      }
      .pmc-case-card.solved {
        border-color: rgba(16, 185, 129, 0.45);
      }
      .pmc-meta-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 6px 0 10px;
      }
      .pmc-pill {
        font-size: 10.5px;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 99px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
      }
      .pmc-pill.pro {
        background: linear-gradient(135deg, #F59E0B, #D97706);
        color: #FFFFFF;
        border-color: transparent;
      }
      .pmc-pill.ok {
        background: rgba(16, 185, 129, 0.14);
        color: #059669;
        border-color: rgba(16, 185, 129, 0.35);
      }
      .pmc-scenario-box {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-left: 4px solid var(--primary, #2563EB);
        border-radius: 14px;
        padding: 12px 14px;
        font-size: 13.5px;
        line-height: 1.58;
        margin-bottom: 14px;
      }
      .pmc-opt-btn {
        width: 100%;
        text-align: left;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 16px;
        padding: 13px 14px;
        margin-bottom: 9px;
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        transition: 0.15s;
      }
      .pmc-opt-btn:hover:not(:disabled) {
        border-color: var(--primary, #2563EB);
      }
      .pmc-opt-btn:disabled {
        cursor: default;
      }
      .pmc-opt-let {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        flex-shrink: 0;
      }
      .pmc-opt-btn.correct {
        border-color: #10B981;
        background: rgba(16, 185, 129, 0.12);
      }
      .pmc-opt-btn.correct .pmc-opt-let {
        background: #10B981;
        border-color: #10B981;
        color: #FFFFFF;
      }
      .pmc-opt-btn.wrong {
        border-color: #EF4444;
        background: rgba(239, 68, 68, 0.12);
      }
      .pmc-opt-btn.wrong .pmc-opt-let {
        background: #EF4444;
        border-color: #EF4444;
        color: #FFFFFF;
      }
      .pmc-analysis-box {
        background: linear-gradient(145deg, var(--card, #FFFFFF), rgba(37, 99, 235, 0.06));
        border: 1.5px solid rgba(37, 99, 235, 0.32);
        border-radius: 18px;
        padding: 14px 15px;
        margin: 14px 0;
        font-size: 13px;
        line-height: 1.58;
      }
      .pmc-timer {
        font-variant-numeric: tabular-nums;
        background: rgba(239, 68, 68, 0.14);
        padding: 3px 9px;
        border-radius: 99px;
        font-size: 11.5px;
        font-weight: 900;
        flex-shrink: 0;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== 2. YORDAMCHILAR ==================== */
  let activeCaseSession = null;
  let caseTimerInterval = null;

  function clearCaseTimer() {
    if (caseTimerInterval) {
      clearInterval(caseTimerInterval);
      caseTimerInterval = null;
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function isProAllowed() {
    const s = window.PM_STATE || {};
    const u = s.user || {};
    return !!(s.isPro || u.isPro || s.testMode || ['super_admin', 'enhanced_admin', 'content_admin'].includes(u.role));
  }

  function notify(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === 'function') {
      window.showToast(msg);
    }
  }

  function formatSec(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  /* ==================== 3. MASALALAR RO'YXATI ==================== */
  function renderCasesTab(topic, body) {
    injectCaseStyles();

    if (activeCaseSession && activeCaseSession.topicId === topic.id) {
      renderCaseSolver(topic, body);
      return;
    }

    clearCaseTimer();
    if (window.PM_TOPICS && typeof window.PM_TOPICS.lockFloatingAI === 'function') {
      window.PM_TOPICS.lockFloatingAI(false);
    }

    const cases = topic.cases || [];
    const progress = window.PM_TOPICS ? window.PM_TOPICS.getProgress() : { casesSolved: {} };
    const solvedMap = progress.casesSolved || {};
    const solvedCount = cases.filter(c => !!solvedMap[c.id]).length;
    const proOk = isProAllowed();

    if (!cases.length) {
      body.innerHTML = `
        <div class="pmt-box" style="text-align:center; padding:28px 16px;">
          <div style="font-size:40px; margin-bottom:8px;">🏥</div>
          <b style="font-size:15px; display:block; margin-bottom:4px;">Bu mavzuda hali vaziyatli masalalar yo‘q</b>
          <span style="font-size:12.5px; color:var(--muted,#64748B);">Admin panelidan yoki AI avto-to‘ldirish orqali qo‘shish mumkin.</span>
        </div>
      `;
      return;
    }

    let html = `
      <div class="pmc-summary-bar">
        <div>
          <b style="font-size:13.5px; display:block;">🏥 Klinik vaziyatli masalalar</b>
          <span style="font-size:11.5px; color:var(--muted,#64748B);">Yechish vaqtida PathoAI avtomatik qulflanadi</span>
        </div>
        <span class="pmc-pill ok">${solvedCount} / ${cases.length} yechildi</span>
      </div>
    `;

    cases.forEach((c, idx) => {
      const rec = solvedMap[c.id];
      const lockedByPro = !!c.proOnly && !proOk;

      html += `
        <div class="pmc-case-card ${rec ? 'solved' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <b style="font-size:14.5px; line-height:1.35;">${escapeHtml(c.title)}</b>
            ${c.proOnly ? '<span class="pmc-pill pro">👑 PRO</span>' : '<span class="pmc-pill">⚡ Oddiy</span>'}
          </div>
          <div class="pmc-meta-row">
            <span class="pmc-pill">👤 ${escapeHtml(c.patient || 'Bemor')}</span>
            <span class="pmc-pill">📊 ${escapeHtml(c.difficulty || 'O‘rta')}</span>
            ${rec ? `<span class="pmc-pill ok">${rec.correct ? '✓ To‘g‘ri yechilgan' : '↻ Yechilgan'}</span>` : ''}
          </div>
          <p style="font-size:12.5px; color:var(--muted,#64748B); line-height:1.5; margin-bottom:12px;">
            ${escapeHtml(c.scenario.length > 140 ? c.scenario.slice(0, 138) + '…' : c.scenario)}
          </p>
          <button class="${lockedByPro ? 'pmt-btn-outline' : 'pmt-btn-primary'}" data-start-case="${idx}">
            ${lockedByPro
              ? '🔒 PRO rejimda ochiladi'
              : (rec ? '🔄 Qayta yechish / Tahlilni ko‘rish →' : '🏥 Masalani yechishni boshlash →')}
          </button>
        </div>
      `;
    });

    body.innerHTML = html;

    body.querySelectorAll('[data-start-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-start-case'), 10);
        const target = cases[idx];
        if (!target) return;
        if (target.proOnly && !proOk) {
          notify('👑 Bu murakkab klinik masala PRO rejimda ochiladi!');
          return;
        }
        startCaseSession(topic, idx, body);
      });
    });
  }

  /* ==================== 4. INTERAKTIV YECHISH OYNASI (AI QULFLANADI) ==================== */
  function startCaseSession(topic, caseIdx, body) {
    clearCaseTimer();
    const c = topic.cases[caseIdx];
    activeCaseSession = {
      topicId: topic.id,
      caseIdx: caseIdx,
      caseData: c,
      answered: false,
      chosenIdx: null,
      isCorrect: false,
      elapsedSec: 0
    };

    // Suzuvchi PathoAI tugmasini qulflash
    if (window.PM_TOPICS && typeof window.PM_TOPICS.lockFloatingAI === 'function') {
      window.PM_TOPICS.lockFloatingAI(true, 'Vaziyatli masala yechish vaqtida PathoAI qulflangan');
    }

    caseTimerInterval = setInterval(() => {
      if (!activeCaseSession || activeCaseSession.answered) return clearCaseTimer();
      activeCaseSession.elapsedSec++;
      const tEl = document.getElementById('pmc-live-timer');
      if (tEl) tEl.textContent = '⏱️ ' + formatSec(activeCaseSession.elapsedSec);
    }, 1000);

    renderCaseSolver(topic, body);
  }

  function renderCaseSolver(topic, body) {
    const s = activeCaseSession;
    if (!s) return renderCasesTab(topic, body);

    const c = s.caseData;
    const letters = ['A', 'B', 'C', 'D'];
    const hasNext = s.caseIdx + 1 < (topic.cases || []).length;

    const statusBanner = !s.answered
      ? `<div class="pmc-banner-lock">
           <span>🔒 Vaziyatli masala rejimi: PathoAI vaqtincha qulflangan</span>
           <span class="pmc-timer" id="pmc-live-timer">⏱️ ${formatSec(s.elapsedSec)}</span>
         </div>`
      : `<div class="pmc-banner-unlock">
           <span>🔓 Masala yakunlandi — Klinik tahlil va PathoAI qayta ochildi!</span>
           <span>⏱️ ${formatSec(s.elapsedSec)}</span>
         </div>`;

    const optsHtml = (c.options || []).map((opt, i) => {
      let cls = 'pmc-opt-btn';
      if (s.answered) {
        if (i === c.correctIndex) cls += ' correct';
        else if (i === s.chosenIdx) cls += ' wrong';
      }
      return `
        <button class="${cls}" data-opt="${i}" ${s.answered ? 'disabled' : ''}>
          <span class="pmc-opt-let">${letters[i] || (i + 1)}</span>
          <span>${escapeHtml(opt)}</span>
        </button>
      `;
    }).join('');

    const analysisHtml = s.answered
      ? `
        <div class="pmc-analysis-box">
          <div style="font-weight:900; font-size:14px; margin-bottom:6px; color:${s.isCorrect ? '#059669' : '#DC2626'};">
            ${s.isCorrect ? '✅ To‘g‘ri tashxis!' : '❌ Noto‘g‘ri javob — Klinik tahlilni o‘qing:'}
          </div>
          <p style="margin:0;"><b>💡 Patologik tahlil:</b> ${escapeHtml(c.analysis || 'Tahlil kiritilmagan.')}</p>
        </div>

        <div style="display:flex; flex-direction:column; gap:9px;">
          <button class="pmt-btn-primary" id="pmc-ask-ai">🤖 PathoAI bilan chuqur tahlil qilish</button>
          <div class="pmt-grid-2">
            <button class="pmt-btn-outline" id="pmc-back-list">← Masalalar ro‘yxati</button>
            ${hasNext
              ? '<button class="pmt-btn-emerald" id="pmc-next-case">Keyingi masala →</button>'
              : '<button class="pmt-btn-emerald" id="pmc-finish-cases">✓ Yakunlash</button>'}
          </div>
        </div>
      `
      : `
        <button class="pmt-btn-outline" id="pmc-cancel-case" style="margin-top:6px;">
          ← Ro‘yxatga qaytish (AI qulfini ochish)
        </button>
      `;

    body.innerHTML = `
      ${statusBanner}
      <div class="pmt-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <b style="font-size:15px;">${escapeHtml(c.title)}</b>
          <span class="pmc-pill">📊 ${escapeHtml(c.difficulty || 'O‘rta')}</span>
        </div>
        <div style="font-size:12px; color:var(--muted,#64748B); font-weight:700; margin-bottom:10px;">
          👤 ${escapeHtml(c.patient || '')}
        </div>
        <div class="pmc-scenario-box">${escapeHtml(c.scenario)}</div>
        <div style="font-size:14px; font-weight:900; margin-bottom:12px;">❓ ${escapeHtml(c.question)}</div>
        <div>${optsHtml}</div>
        ${analysisHtml}
      </div>
    `;

    if (!s.answered) {
      body.querySelectorAll('.pmc-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-opt'), 10);
          submitCaseAnswer(topic, idx, body);
        });
      });

      const cancelBtn = body.querySelector('#pmc-cancel-case');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          activeCaseSession = null;
          renderCasesTab(topic, body);
        });
      }
    } else {
      const backBtn = body.querySelector('#pmc-back-list');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          activeCaseSession = null;
          renderCasesTab(topic, body);
        });
      }

      const finBtn = body.querySelector('#pmc-finish-cases');
      if (finBtn) {
        finBtn.addEventListener('click', () => {
          activeCaseSession = null;
          renderCasesTab(topic, body);
        });
      }

      const nextBtn = body.querySelector('#pmc-next-case');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          const nextCase = topic.cases[s.caseIdx + 1];
          if (nextCase && nextCase.proOnly && !isProAllowed()) {
            notify('👑 Keyingi masala PRO rejimda ochiladi!');
            activeCaseSession = null;
            renderCasesTab(topic, body);
            return;
          }
          startCaseSession(topic, s.caseIdx + 1, body);
        });
      }

      const aiBtn = body.querySelector('#pmc-ask-ai');
      if (aiBtn) {
        aiBtn.addEventListener('click', () => {
          const promptText = `Vaziyatli masala tahlili (${c.title}): ${c.scenario} — Savol: ${c.question}`;
          window.dispatchEvent(new CustomEvent('pm:openModule', {
            detail: { module: 'chat', chatId: 'ai', prefill: promptText }
          }));
          notify('🤖 PathoAI ochildi — masala tahlili yuborildi!');
        });
      }
    }
  }

  function submitCaseAnswer(topic, chosenIdx, body) {
    const s = activeCaseSession;
    if (!s || s.answered) return;

    clearCaseTimer();
    s.answered = true;
    s.chosenIdx = chosenIdx;
    s.isCorrect = chosenIdx === s.caseData.correctIndex;

    // PathoAI qulfini darhol ochish
    if (window.PM_TOPICS && typeof window.PM_TOPICS.lockFloatingAI === 'function') {
      window.PM_TOPICS.lockFloatingAI(false);
    }

    // Progressni saqlash
    if (window.PM_TOPICS) {
      const prog = window.PM_TOPICS.getProgress();
      if (!prog.casesSolved) prog.casesSolved = {};
      prog.casesSolved[s.caseData.id] = {
        correct: s.isCorrect,
        chosenIdx: chosenIdx,
        timeSec: s.elapsedSec,
        solvedAt: new Date().toISOString()
      };
      window.PM_TOPICS.saveProgress();
    }

    notify(s.isCorrect ? '✅ To‘g‘ri! Klinik tahlil va PathoAI ochildi.' : '📖 Javob qabul qilindi. Klinik tahlilni ko‘rib chiqing.');
    renderCaseSolver(topic, body);
  }

  /* ==================== 5. PM_TOPICS GA ULANISH ==================== */
  function registerWithTopics() {
    if (window.PM_TOPICS && typeof window.PM_TOPICS.registerExtension === 'function') {
      window.PM_TOPICS.registerExtension('renderCasesTab', renderCasesTab);
      return true;
    }
    return false;
  }

  if (!registerWithTopics()) {
    window.addEventListener('pm:ready', registerWithTopics);
    document.addEventListener('DOMContentLoaded', registerWithTopics);
  }
})(window, document);
