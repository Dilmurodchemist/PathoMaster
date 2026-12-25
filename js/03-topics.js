/**
 * PathoMaster v3.0 — 3.1-qism: Mavzular, 70% Qulf Mantig'i va Mukammal DEMO Mavzu
 * Fayl: js/03-topics.js
 * Global obyekt: window.PM_TOPICS
 *
 * Bog'lanishlar:
 *  - Global obyektlar: PM_CONFIG, PM_BRAND, PM_ROLES, PM_DB, PM_STATE, PM_APP, PM_AUTH, PM_HOME, PM_PROFILE
 *  - Konteynerlar: #view-topics, #pm-overlays-root, #pm-modals-root
 *  - Hodisalar: pm:ready, pm:tabChanged, pm:openModule
 *  - Kengaytmalar: 3.2 (js/03-topics-cases.js) va 3.3 (js/03-topics-admin-tools.js)
 */
(function (window, document) {
  'use strict';

  const STORAGE_TOPICS_KEY = 'pm_v3_topics_data';
  const STORAGE_PROG_KEY = 'pm_v3_topics_progress';

  /* ==================== 1. SILLIQ PREMIUM USLUBLAR ==================== */
  function injectStyles() {
    if (document.getElementById('pm-topics-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-topics-styles';
    style.textContent = `
      .pmt-wrap { display: flex; flex-direction: column; gap: 14px; padding-bottom: 18px; }

      /* Hero progress card */
      .pmt-hero {
        background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 58%, #4F46E5 100%);
        color: #FFFFFF;
        border-radius: 24px;
        padding: 18px;
        box-shadow: 0 14px 32px rgba(37, 99, 235, 0.22);
        position: relative;
        overflow: hidden;
      }
      .pmt-hero::after {
        content: "";
        position: absolute;
        right: -28px;
        top: -28px;
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(56, 189, 248, 0.32), transparent 70%);
        pointer-events: none;
      }
      .pmt-hero-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 12px;
      }
      .pmt-hero-kicker {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.6px;
        text-transform: uppercase;
        opacity: 0.84;
      }
      .pmt-hero-title {
        font-size: 18px;
        font-weight: 900;
        margin-top: 3px;
        line-height: 1.25;
      }
      .pmt-hero-pct {
        background: rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(8px);
        padding: 6px 12px;
        border-radius: 99px;
        font-size: 13px;
        font-weight: 900;
        color: #6EE7B7;
        flex-shrink: 0;
      }
      .pmt-bar-track {
        height: 8px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
        margin-bottom: 12px;
      }
      .pmt-bar-fill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, #34D399, #38BDF8);
        transition: width 0.35s ease;
      }
      .pmt-hero-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        align-items: center;
      }
      .pmt-pill {
        font-size: 11px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.14);
        color: #F8FAFC;
      }

      /* Toolbar (Filter + Admin actions) */
      .pmt-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .pmt-filter-row {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 2px;
      }
      .pmt-filter-row::-webkit-scrollbar { height: 0; }
      .pmt-chip {
        padding: 7px 12px;
        border-radius: 99px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--muted, #64748B);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        transition: 0.18s;
      }
      .pmt-chip.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }
      .pmt-admin-btn {
        padding: 8px 13px;
        border-radius: 13px;
        border: none;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #FFFFFF;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 6px 16px rgba(37, 99, 235, 0.25);
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      /* Topic Card */
      .pmt-card {
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 15px;
        box-shadow: var(--shadow, 0 10px 28px rgba(15, 23, 42, 0.05));
        cursor: pointer;
        transition: transform 0.16s, border-color 0.2s, opacity 0.2s;
      }
      .pmt-card:active { transform: scale(0.988); }
      .pmt-card.locked {
        opacity: 0.72;
        background: var(--card-soft, #F8FAFC);
      }
      .pmt-card.passed {
        border-color: rgba(16, 185, 129, 0.45);
      }
      .pmt-card-top {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 12px;
      }
      .pmt-icon {
        width: 46px;
        height: 46px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        flex-shrink: 0;
      }
      .pmt-meta { flex: 1; min-width: 0; }
      .pmt-meta h4 {
        font-size: 15px;
        font-weight: 900;
        color: var(--text, #0F172A);
        line-height: 1.3;
        margin-bottom: 3px;
      }
      .pmt-meta p {
        font-size: 12px;
        color: var(--muted, #64748B);
        line-height: 1.38;
      }
      .pmt-status {
        font-size: 10.5px;
        font-weight: 900;
        padding: 4px 10px;
        border-radius: 99px;
        flex-shrink: 0;
      }
      .pmt-status.open { background: rgba(37, 99, 235, 0.12); color: var(--primary, #2563EB); }
      .pmt-status.done { background: rgba(16, 185, 129, 0.14); color: var(--emerald, #10B981); }
      .pmt-status.lock { background: var(--card-soft, #F8FAFC); color: var(--muted, #64748B); border: 1px solid var(--border, #E2E8F0); }

      .pmt-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 11px;
      }
      .pmt-tag {
        font-size: 10.5px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 8px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
      }
      .pmt-tag.demo {
        background: rgba(245, 158, 11, 0.14);
        border-color: rgba(245, 158, 11, 0.35);
        color: #D97706;
      }
      .pmt-tag.teacher {
        background: rgba(16, 185, 129, 0.12);
        border-color: rgba(16, 185, 129, 0.3);
        color: var(--emerald, #10B981);
      }

      .pmt-steps {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .pmt-step {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 12px;
        padding: 8px 6px;
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        color: var(--text, #0F172A);
      }
      .pmt-step.ready { border-color: rgba(37, 99, 235, 0.35); color: var(--primary, #2563EB); }
      .pmt-step.done { border-color: rgba(16, 185, 129, 0.42); color: var(--emerald, #10B981); background: rgba(16, 185, 129, 0.08); }
      .pmt-step.locked { color: var(--muted, #64748B); opacity: 0.72; }

      /* Topic Fullscreen Overlay */
      .pmt-overlay {
        position: fixed;
        inset: 0;
        z-index: 85;
        background: var(--bg, #F1F5F9);
        display: flex;
        flex-direction: column;
        animation: pmtSlideIn 0.22s ease;
      }
      @keyframes pmtSlideIn {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .pmt-ov-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
      }
      .pmt-ov-title {
        flex: 1;
        min-width: 0;
        text-align: center;
      }
      .pmt-ov-title b {
        display: block;
        font-size: 14.5px;
        font-weight: 900;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pmt-ov-title span {
        font-size: 11px;
        color: var(--muted, #64748B);
        font-weight: 700;
      }
      .pmt-ov-tabs {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 10px 14px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
      }
      .pmt-ov-tabs::-webkit-scrollbar { height: 0; }
      .pmt-ov-tab {
        padding: 8px 13px;
        border-radius: 12px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--muted, #64748B);
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        cursor: pointer;
        transition: 0.16s;
      }
      .pmt-ov-tab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #FFFFFF;
        border-color: transparent;
        box-shadow: 0 5px 14px rgba(37, 99, 235, 0.25);
      }
      .pmt-ov-body {
        flex: 1;
        overflow-y: auto;
        padding: 16px 16px 36px;
        max-width: 720px;
        width: 100%;
        margin: 0 auto;
      }

      /* Mode switch: Oddiy vs PRO */
      .pmt-mode-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 14px;
      }
      .pmt-mode-btn {
        padding: 11px 10px;
        border-radius: 14px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      .pmt-mode-btn.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.1);
        color: var(--primary, #2563EB);
      }
      .pmt-mode-btn.pro.active {
        border-color: var(--gold, #F59E0B);
        background: rgba(245, 158, 11, 0.14);
        color: #D97706;
      }

      /* Lecture box & Table */
      .pmt-box {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 22px;
        padding: 16px;
        margin-bottom: 14px;
        box-shadow: var(--shadow, 0 8px 24px rgba(15, 23, 42, 0.04));
        font-size: 13.5px;
        line-height: 1.62;
        color: var(--text, #0F172A);
      }
      .pmt-box h4 {
        font-size: 15px;
        font-weight: 900;
        color: var(--primary, #2563EB);
        margin: 14px 0 6px;
      }
      .pmt-box h4:first-child { margin-top: 0; }
      .pmt-box ul { padding-left: 18px; margin: 6px 0 10px; }
      .pmt-box li { margin-bottom: 6px; }

      .pmt-table-wrap {
        overflow-x: auto;
        margin: 12px 0;
        border-radius: 14px;
        border: 1px solid var(--border, #E2E8F0);
      }
      .pmt-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12.5px;
      }
      .pmt-table th {
        background: rgba(37, 99, 235, 0.1);
        color: var(--primary, #2563EB);
        text-align: left;
        padding: 9px 10px;
        font-weight: 800;
        border-bottom: 1px solid var(--border, #E2E8F0);
      }
      .pmt-table td {
        padding: 9px 10px;
        border-bottom: 1px solid var(--border, #E2E8F0);
        vertical-align: top;
      }
      .pmt-table tr:last-child td { border-bottom: none; }

      /* Visual Figure Card */
      .pmt-figure {
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 18px;
        padding: 12px;
        margin: 12px 0;
        text-align: center;
      }
      .pmt-figure figcaption {
        font-size: 11.5px;
        font-weight: 700;
        color: var(--muted, #64748B);
        margin-top: 8px;
      }

      /* Teacher Supplement Block */
      .pmt-teacher-box {
        background: linear-gradient(145deg, var(--card, #FFFFFF), rgba(16, 185, 129, 0.08));
        border: 1.5px solid rgba(16, 185, 129, 0.38);
        border-radius: 22px;
        padding: 15px;
        margin-bottom: 14px;
      }
      .pmt-teacher-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .pmt-teacher-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: rgba(16, 185, 129, 0.16);
        color: #059669;
        padding: 4px 10px;
        border-radius: 99px;
        font-size: 11.5px;
        font-weight: 900;
      }
      .pmt-sup-item {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 14px;
        padding: 11px 12px;
        margin-bottom: 8px;
      }
      .pmt-sup-item:last-child { margin-bottom: 0; }

      /* Independent Study Checklist */
      .pmt-check-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 11px 12px;
        border-radius: 14px;
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        margin-bottom: 8px;
        cursor: pointer;
      }
      .pmt-check-item.done {
        border-color: rgba(16, 185, 129, 0.45);
        background: rgba(16, 185, 129, 0.08);
      }
      .pmt-check-box {
        width: 22px;
        height: 22px;
        border-radius: 7px;
        border: 2px solid var(--border, #CBD5E1);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        flex-shrink: 0;
        margin-top: 1px;
      }
      .pmt-check-item.done .pmt-check-box {
        background: var(--emerald, #10B981);
        border-color: var(--emerald, #10B981);
        color: #FFFFFF;
      }

      /* Buttons */
      .pmt-btn-primary {
        width: 100%;
        padding: 13px 16px;
        border-radius: 16px;
        border: none;
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 10px 22px rgba(37, 99, 235, 0.25);
      }
      .pmt-btn-emerald {
        width: 100%;
        padding: 13px 16px;
        border-radius: 16px;
        border: none;
        background: linear-gradient(135deg, #059669, #10B981);
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 10px 20px rgba(16, 185, 129, 0.25);
      }
      .pmt-btn-outline {
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      .pmt-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .pmt-pro-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: linear-gradient(135deg, #F59E0B, #D97706);
        color: #FFFFFF;
        font-size: 11px;
        font-weight: 900;
        padding: 4px 10px;
        border-radius: 99px;
        margin-bottom: 10px;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== 2. YORDAMCHI FUNKSIYALAR ==================== */
  function getState() {
    return window.PM_STATE || {};
  }

  function getUser() {
    const s = getState();
    return s.user || {
      nick: s.nick || 'Talaba',
      fullName: s.fullName || 'Talaba',
      faculty: s.fac || s.faculty || 'Stomatologiya',
      course: String(s.course || '2'),
      group: String(s.groupNum || s.group || '210'),
      role: s.role || (s.isStaff ? 'teacher' : 'student'),
      isPro: !!s.isPro
    };
  }

  function isProUser() {
    const s = getState();
    const u = getUser();
    return !!(s.isPro || u.isPro);
  }

  function isTestMode() {
    const s = getState();
    return !!s.testMode;
  }

  function hasRolePermission(perm) {
    const u = getUser();
    const role = u.role || 'student';
    if (window.PM_ROLES && typeof window.PM_ROLES.can === 'function') {
      return window.PM_ROLES.can(role, perm);
    }
    if (perm === 'manage_topics') {
      return ['super_admin', 'enhanced_admin', 'content_admin', 'supervisor_admin'].includes(role);
    }
    if (perm === 'add_group_supplement') {
      return ['super_admin', 'enhanced_admin', 'dept_head', 'supervisor_admin', 'teacher'].includes(role);
    }
    return false;
  }

  function notify(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      window.PM_APP.toast(msg);
    } else if (typeof window.showToast === 'function') {
      window.showToast(msg);
    } else {
      console.log('[PM_TOPICS]', msg);
    }
  }

  function emit(eventName, detail) {
    window.dispatchEvent(new CustomEvent(eventName, { detail: detail || {} }));
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ==================== 3. MUKAMMAL DEMO MAVZU + BAZA ==================== */
  const VIRCHOW_SVG = `
    <svg viewBox="0 0 420 190" style="width:100%; max-width:400px; height:auto; display:block; margin:0 auto;">
      <defs>
        <linearGradient id="pmvGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#7C3AED"/>
        </linearGradient>
      </defs>
      <polygon points="210,36 86,154 334,154" fill="rgba(37,99,235,0.08)" stroke="url(#pmvGrad1)" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="210" cy="116" r="30" fill="url(#pmvGrad1)"/>
      <text x="210" y="113" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800">TROMBOZ</text>
      <text x="210" y="126" text-anchor="middle" fill="#DBEAFE" font-size="8.5" font-weight="700">Virxov triadasi</text>

      <rect x="130" y="8" width="160" height="34" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
      <text x="210" y="29" text-anchor="middle" fill="#1E3A8A" font-size="11" font-weight="800">1. Endoteliy shikastlanishi</text>

      <rect x="10" y="144" width="168" height="36" rx="10" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
      <text x="94" y="166" text-anchor="middle" fill="#92400E" font-size="10.5" font-weight="800">2. Qon oqimi sekinlashishi</text>

      <rect x="242" y="144" width="168" height="36" rx="10" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.5"/>
      <text x="326" y="166" text-anchor="middle" fill="#9D174D" font-size="10.5" font-weight="800">3. Giperkoagulyatsiya</text>
    </svg>
  `;

  const DEFAULT_TOPICS = [
    {
      id: 'demo_thrombosis',
      order: 1,
      isDemo: true,
      faculty: 'Stomatologiya',
      course: '2',
      semester: '3',
      icon: '🩸',
      color: 'rgba(239, 68, 68, 0.13)',
      title: 'Tromboz va Emboliya',
      subtitle: 'Virxov triadasi, tromb turlari, oqibatlari va emboliya xillari (Mukammal DEMO)',
      status: 'published',
      passScore: 70,
      linked3DModelId: 'thrombosis',
      linkedVideoTitle: 'Tromboz patogenezi va makropreparat tahlili (8 daq)',
      fullLectureHtml: `
        <h4>1. Tromboz tushunchasi va Virxov triadasi</h4>
        <p><b>Tromboz</b> — tirik organizm qon tomirlari yoki yurak bo‘shliqlarida qonning hayot davomida ivib, tomir devoriga yopishib qolish jarayonidir. Tromb hosil bo‘lishida <b>R. Virxov triadasi</b> (1856) asosiy patogenetik mexanizm hisoblanadi:</p>
        <ul>
          <li><b>Endoteliy shikastlanishi:</b> ateroskleroz pilakchasi yorilishi, gipertoniya, vaskulit, travma yoki toksinlar ta’sirida.</li>
          <li><b>Gemodinamika buzilishi:</b> qon oqimining sekinlashishi (venoz dimlanish, uzoq yotoq rejimi) yoki uyurmali (turbulent) harakati (anevrizma, yurak nuqsonlari).</li>
          <li><b>Giperkoagulyatsiya:</b> qon ivish tizimi faollashuvi va antikoagulyant tizim susayishi (katta operatsiyalar, xavfli o‘smalar, og‘ir suvsizlanish).</li>
        </ul>

        <figure class="pmt-figure">
          ${VIRCHOW_SVG}
          <figcaption>1-rasm. Tromboz rivojlanishining asosiy patogenetik uchligi — Virxov triadasi.</figcaption>
        </figure>

        <h4>2. Tromb turlari va makroskopik farqlari</h4>
        <ul>
          <li><b>Oq tromb:</b> trombotsit, fibrin va leykotsitlardan tuzilgan; tez oqimli arteriyalarda sekin shakllanadi.</li>
          <li><b>Qizil tromb:</b> eritrotsitlar va fibringa boy; sekin oqimli venalarda tez hosil bo‘ladi.</li>
          <li><b>Aralash (qatlamli) tromb:</b> bosh (oq), tana (aralash — <i>Zahn chiziqlari</i>) va dum (qizil) qismlaridan iborat.</li>
          <li><b>Gialin tromb:</b> mikrotsirkulyatsiya tomirlarida (DVS-sindromda) uchraydi.</li>
        </ul>

        <h4>3. Tromb va o‘limdan keyingi qon laxtasi farqi</h4>
        <div class="pmt-table-wrap">
          <table class="pmt-table">
            <thead>
              <tr>
                <th>Belgi</th>
                <th>Hayot davomidagi Tromb</th>
                <th>O‘limdan keyingi qon laxtasi</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>Yuzasi va tuzilishi</b></td>
                <td>Quruq, g‘adir-budur, mo‘rt, qatlamli (Zahn chiziqlari)</td>
                <td>Nam, silliq, yaltiroq, elastik</td>
              </tr>
              <tr>
                <td><b>Tomir devoriga aloqasi</b></td>
                <td>Devorga mustahkam yopishgan, ajratilsa endoteliy nuqsoni qoladi</td>
                <td>Bo‘shliqda erkin yotadi, osongina chiqadi</td>
              </tr>
              <tr>
                <td><b>Shakli</b></td>
                <td>Tomir shaklini takrorlamaydi, devoroldi yoki okklyuzion</td>
                <td>Tomir bo‘shlig‘i shaklini to‘liq takrorlaydi</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4>4. Emboliya va uning klinik xavfli shakllari</h4>
        <p><b>Emboliya</b> — qon yoki limfa oqimi bilan organizm uchun yot zarrachalarning (embollarning) ko‘chib yurib, distal tomirlarni tiqib qo‘yishidir. Eng xavfli shakllari: <b>TELA</b> (o‘pka arteriyasi tromboemboliyasi), <b>yog‘li emboliya</b> (uzun naysimon suyaklar singanda), <b>havo emboliyasi</b> (bo‘yin venalari jarohatida) va <b>paradoksal emboliya</b> (ochiq oval darcha orqali).</p>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • IMTIHON SHPALGALKASI</span>
        <h4>⚡ 60 soniyada takrorlash</h4>
        <ul>
          <li><b>Virxov triadasi:</b> Endoteliy shikasti + Oqim sekinlashishi + Giperkoagulyatsiya.</li>
          <li><b>Zahn chiziqlari:</b> Faqat hayot davomidagi aralash trombga xos (och fibrin-trombotsit + to‘q eritrotsit qatlamlari).</li>
          <li><b>Qulay oqibatlar:</b> Aseptik autoliz, Organizatsiya (biriktiruvchi to‘qima o‘sishi), Rekanalizatsiya (yangi qon kanallari).</li>
          <li><b>Noqulay oqibatlar:</b> Tromboemboliya (TELA), Septik erish (trombobakterial emboliya).</li>
          <li><b>Stomatologiya uchun muhim:</b> Yuz-jag‘ sohasi yiringli jarayonlarida (flegmona, furunkul) vena tromboflebiti → kavernoz sinus trombozi xavfi yuqori!</li>
        </ul>
      `,
      teacherSupplements: [
        {
          id: 'sup_demo_1',
          group: '210',
          faculty: 'Stomatologiya',
          teacherName: 'Dots. A. Karimov',
          date: '2026-12-20',
          title: 'Stomatologiya 210-guruh uchun amaliy eslatma',
          body: 'Ertaga amaliy mashg‘ulotda <b>kavernoz sinus trombozi</b> (yuqori lab furunkuli asorati) va <b>TELA</b> mexanizmini alohida so‘rayman. Jadvaldagi tromb vs laxta farqini daftaringizga ko‘chirib keling.',
          attachmentLabel: '📎 Kavernoz_sinus_sxema.pdf (Kafedra qo‘shimchasi)'
        }
      ],
      independentStudy: {
        title: 'Mustaqil ish #1: Tromboz va Emboliya diagnostikasi',
        deadline: 'Keyingi amaliy mashg‘ulotgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_1', text: 'Virxov triadasining 3 omilini stomatologik amaliyot misolida (tish sug‘urishdan keyingi qon ivishi) yozma izohlang.' },
          { id: 'ind_2', text: '3D Atlas bo‘limida Tromboz modelini ochib, tromb o‘sishini 20% dan 90% gacha solishtiring.' },
          { id: 'ind_3', text: 'Tromb va o‘limdan keyingi qon laxtasining kamida 4 ta farqini konspekt daftariga jadval shaklida tushiring.' },
          { id: 'ind_4', text: 'Vaziyatli masalalar bo‘limida kamida 2 ta klinik holatni mustaqil yeching.' }
        ]
      },
      cases: [
        {
          id: 'case_thromb_1',
          title: 'Klinik holat #1: Operatsiyadan keyingi to‘satdan hansirash',
          patient: '58 yoshli erkak, tizza bo‘g‘imi operatsiyasidan 6 kun o‘tgach',
          difficulty: 'O‘rta',
          proOnly: false,
          scenario: 'Bemor uzoq yotoq rejimidan so‘ng ilk bor o‘rnidan turganda to‘satdan kuchli hansirash, ko‘krak qafasida sanchuvchi og‘riq, sianoz va arterial bosimning keskin tushishi kuzatildi. Chap boldir venalari shishgan va paypaslaganda og‘riqli.',
          question: 'Eng ehtimoliy patologik jarayon va uning birlamchi manbaini aniqlang:',
          options: [
            'O‘pka arteriyasi tromboemboliyasi (TELA) — oyoq chuqur venalari trombozidan',
            'Yog‘li emboliya — son suyagi iligidan',
            'Havo emboliyasi — bo‘yin venalaridan',
            'Miokardning yog‘li distrofiyasi'
          ],
          correctIndex: 0,
          analysis: 'Uzoq yotoq rejimi (venoz dimlanish) va jarrohlik travmasi (giperkoagulyatsiya + endoteliy shikasti) oyoq chuqur venalarida tromb hosil qiladi. Turganda tromb uzilib, o‘ng yurak orqali o‘pka arteriyasini tiqadi (TELA) va pulmo-koronar refleks chaqiradi.'
        },
        {
          id: 'case_thromb_2',
          title: 'Klinik holat #2: Yuqori lab furunkuli asorati (Stomatologiya)',
          patient: '24 yoshli bemor, yuqori lab sohasidagi yiringli tugunni o‘zi siqib chiqargan',
          difficulty: 'Yuqori',
          proOnly: true,
          scenario: '2 kundan so‘ng bemorda yuqori harorat (39.5°C), ko‘z qovoqlarining kuchli shishi, ekzoftalm, ko‘z harakati cheklanishi va kuchli bosh og‘rig‘i paydo bo‘ldi.',
          question: 'Qaysi tomir patologiyasi rivojlangan va infeksiya qaysi yo‘l bilan tarqalgan?',
          options: [
            'Kavernoz sinusning septik trombozi — v. angularis va v. ophthalmica orqali',
            'Arterial yog‘li emboliya — uyqu arteriyasi orqali',
            'Paradoksal emboliya — yurak to‘siq nuqsoni orqali',
            'Aseptik venoz rekanalizatsiya'
          ],
          correctIndex: 0,
          analysis: 'Yuzning «xavfli uchburchagi» (yuqori lab va burun) venalarida klapanlar yo‘q. Yiringli o‘choq siqilganda septik tromb v. facialis → v. angularis → v. ophthalmica orqali bosh miya kavernoz sinusiga o‘tib, septik tromboz chaqiradi.'
        }
      ],
      questionsCount: 6
    },
    {
      id: 'topic_dystrophy',
      order: 2,
      isDemo: false,
      faculty: 'Stomatologiya',
      course: '2',
      semester: '3',
      icon: '🧬',
      color: 'rgba(37, 99, 235, 0.13)',
      title: 'Distrofiyalar (Parenximatoz va Mezenximal)',
      subtitle: '1-mavzu testidan 70%+ olgandan so‘ng ochiladi • Admin tomonidan to‘ldiriladi',
      status: 'published',
      passScore: 70,
      linked3DModelId: null,
      linkedVideoTitle: 'Admin tomonidan yuklanadi',
      fullLectureHtml: '<h4>Mavzu kontenti</h4><p>Ushbu mavzu kontentini Kuchaytirilgan Admin paneldan (yoki «Kutubxona asosida AI avto-to‘ldirish» tugmasi bilan) to‘ldirishi mumkin.</p>',
      proSummaryHtml: '<span class="pmt-pro-badge">👑 PRO KONSPEKT</span><p>Admin panelidan qo‘shiladi.</p>',
      teacherSupplements: [],
      independentStudy: {
        title: 'Mustaqil ish #2: Distrofiyalar',
        deadline: 'Keyingi darsgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_d1', text: 'Sudan III va Kongo qizil bo‘yoqlari farqini konspekt qiling.' }
        ]
      },
      cases: [],
      questionsCount: 6
    },
    {
      id: 'topic_necrosis',
      order: 3,
      isDemo: false,
      faculty: 'Stomatologiya',
      course: '2',
      semester: '3',
      icon: '☠️',
      color: 'rgba(124, 58, 237, 0.13)',
      title: 'Nekroz va Apoptoz',
      subtitle: '2-mavzu testidan 70%+ olgandan so‘ng ochiladi • Admin tomonidan to‘ldiriladi',
      status: 'published',
      passScore: 70,
      linked3DModelId: 'infarction',
      linkedVideoTitle: 'Admin tomonidan yuklanadi',
      fullLectureHtml: '<h4>Mavzu kontenti</h4><p>Ushbu mavzu kontentini Kuchaytirilgan Admin paneldan to‘ldirishi mumkin.</p>',
      proSummaryHtml: '<span class="pmt-pro-badge">👑 PRO KONSPEKT</span><p>Admin panelidan qo‘shiladi.</p>',
      teacherSupplements: [],
      independentStudy: {
        title: 'Mustaqil ish #3: Nekroz turlari',
        deadline: 'Keyingi darsgacha',
        maxPoints: 10,
        tasks: []
      },
      cases: [],
      questionsCount: 6
    }
  ];

  /* ==================== 4. HOLAT (STATE) VA SAQLASH ==================== */
  let topicsList = [];
  let progress = {
    theoryDone: [],        // ['demo_thrombosis']
    passedTopics: {},      // { demo_thrombosis: 85 }
    indChecked: {},        // { 'demo_thrombosis:ind_1': true }
    casesSolved: {}        // { case_thromb_1: true }
  };

  let activeFilter = 'all'; // 'all' | 'open' | 'done'
  let currentTopicId = null;
  let currentSubTab = 'theory'; // 'theory' | 'independent' | 'cases' | 'media'
  let currentTheoryMode = 'full'; // 'full' | 'pro'
  const extensions = {};

  function loadLocalData() {
    try {
      const savedTopics = localStorage.getItem(STORAGE_TOPICS_KEY);
      if (savedTopics) {
        const parsed = JSON.parse(savedTopics);
        if (Array.isArray(parsed) && parsed.length) {
          topicsList = parsed;
        }
      }
    } catch (e) {}

    if (!topicsList.length) {
      topicsList = JSON.parse(JSON.stringify(DEFAULT_TOPICS));
      saveTopicsLocal();
    }

    try {
      const savedProg = localStorage.getItem(STORAGE_PROG_KEY);
      if (savedProg) {
        Object.assign(progress, JSON.parse(savedProg));
      }
    } catch (e) {}
  }

  function saveTopicsLocal() {
    try {
      localStorage.setItem(STORAGE_TOPICS_KEY, JSON.stringify(topicsList));
    } catch (e) {}
  }

  function saveProgressLocal() {
    try {
      localStorage.setItem(STORAGE_PROG_KEY, JSON.stringify(progress));
    } catch (e) {}
    // Agar PM_DB mavjud bo'lsa, fon rejimida bulutga sinxronlashga urinadi
    if (window.PM_DB && typeof window.PM_DB.saveTopicProgress === 'function') {
      try { window.PM_DB.saveTopicProgress(progress); } catch (e) {}
    }
  }

  /* ==================== 5. 70% QULF MANTIG'I ==================== */
  function getSortedTopics() {
    return topicsList.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function isTopicUnlocked(index, list) {
    if (isTestMode() || hasRolePermission('manage_topics')) return true;
    if (index === 0) return true;
    const arr = list || getSortedTopics();
    const prev = arr[index - 1];
    if (!prev) return true;
    const req = prev.passScore || 70;
    return (progress.passedTopics[prev.id] || 0) >= req;
  }

  function isTopicPassed(topic) {
    const req = topic.passScore || 70;
    return (progress.passedTopics[topic.id] || 0) >= req;
  }

  /* ==================== 6. MAVZULAR RO'YXATI (#view-topics) ==================== */
  function renderTopicsView() {
    const root = document.getElementById('view-topics');
    if (!root) return;

    const u = getUser();
    const sorted = getSortedTopics();
    const total = sorted.length;
    const passedCount = sorted.filter(t => isTopicPassed(t)).length;
    const pct = total ? Math.round((passedCount / total) * 100) : 0;
    const canManage = hasRolePermission('manage_topics');

    const filtered = sorted.filter((t, idx) => {
      if (activeFilter === 'open') return isTopicUnlocked(idx, sorted) && !isTopicPassed(t);
      if (activeFilter === 'done') return isTopicPassed(t);
      return true;
    });

    let cardsHtml = '';
    if (!filtered.length) {
      cardsHtml = `
        <div class="pmt-box" style="text-align:center; padding:28px 16px;">
          <div style="font-size:38px; margin-bottom:8px;">📚</div>
          <b style="font-size:15px; display:block; margin-bottom:4px;">Bu filtrda mavzular topilmadi</b>
          <span style="font-size:12px; color:var(--muted, #64748B);">Barcha mavzularni ko‘rish uchun «Barchasi» tugmasini bosing.</span>
        </div>
      `;
    } else {
      filtered.forEach(t => {
        const realIdx = sorted.findIndex(x => x.id === t.id);
        const unlocked = isTopicUnlocked(realIdx, sorted);
        const passed = isTopicPassed(t);
        const best = progress.passedTopics[t.id] || 0;
        const theoryOk = progress.theoryDone.includes(t.id);
        const testReady = unlocked && (theoryOk || isTestMode() || canManage);

        const groupSupCount = (t.teacherSupplements || []).filter(s =>
          !s.group || String(s.group) === String(u.group)
        ).length;
        const casesCount = (t.cases || []).length;

        const statusBadge = !unlocked
          ? '<span class="pmt-status lock">🔒 70% qulf</span>'
          : passed
            ? `<span class="pmt-status done">✓ ${best}%</span>`
            : '<span class="pmt-status open">Ochiq</span>';

        cardsHtml += `
          <div class="pmt-card ${!unlocked ? 'locked' : ''} ${passed ? 'passed' : ''}" data-topic-id="${t.id}">
            <div class="pmt-card-top">
              <div class="pmt-icon" style="background:${t.color || 'rgba(37,99,235,0.12)'};">${t.icon || '📘'}</div>
              <div class="pmt-meta">
                <h4>${t.order}-mavzu. ${escapeHtml(t.title)}</h4>
                <p>${escapeHtml(t.subtitle || '')}</p>
              </div>
              ${statusBadge}
            </div>

            <div class="pmt-tags">
              ${t.isDemo ? '<span class="pmt-tag demo">✨ Mukammal DEMO</span>' : ''}
              <span class="pmt-tag">🏥 ${casesCount} ta masala</span>
              <span class="pmt-tag">📝 Mustaqil ish</span>
              ${groupSupCount > 0 ? `<span class="pmt-tag teacher">👨‍⚕️ Ustoz qo‘shimchasi (${groupSupCount})</span>` : ''}
            </div>

            <div class="pmt-steps">
              <div class="pmt-step ${!unlocked ? 'locked' : (theoryOk ? 'done' : 'ready')}" data-action="theory" data-id="${t.id}">
                📖 Nazariya ${theoryOk ? '✓' : ''}
              </div>
              <div class="pmt-step ${!unlocked ? 'locked' : 'ready'}" data-action="cases" data-id="${t.id}">
                🏥 Masalalar
              </div>
              <div class="pmt-step ${!testReady ? 'locked' : (passed ? 'done' : 'ready')}" data-action="quiz" data-id="${t.id}">
                ✅ Test ${passed ? best + '%' : '(' + (t.passScore || 70) + '%+)'}
              </div>
            </div>
          </div>
        `;
      });
    }

    root.innerHTML = `
      <div class="pmt-wrap">
        <div class="pmt-hero">
          <div class="pmt-hero-top">
            <div>
              <div class="pmt-hero-kicker">${escapeHtml(u.faculty)} • ${escapeHtml(u.course)}-kurs • ${escapeHtml(u.group)}-guruh</div>
              <div class="pmt-hero-title">Patologik anatomiya mavzulari</div>
            </div>
            <div class="pmt-hero-pct">${pct}%</div>
          </div>
          <div class="pmt-bar-track"><div class="pmt-bar-fill" style="width:${pct}%;"></div></div>
          <div class="pmt-hero-meta">
            <span class="pmt-pill">📚 ${passedCount} / ${total} o‘zlashtirildi</span>
            <span class="pmt-pill">🔓 Keyingi mavzu: 70%+ test</span>
            <span class="pmt-pill">${isProUser() ? '👑 PRO faol' : '⚡ Oddiy rejim'}</span>
          </div>
        </div>

        <div class="pmt-toolbar">
          <div class="pmt-filter-row">
            <button class="pmt-chip ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">Barchasi (${total})</button>
            <button class="pmt-chip ${activeFilter === 'open' ? 'active' : ''}" data-filter="open">Jarayonda</button>
            <button class="pmt-chip ${activeFilter === 'done' ? 'active' : ''}" data-filter="done">O‘tilgan (${passedCount})</button>
            <button class="pmt-chip" id="pmt-open-errors-btn">🎯 Xatolar ombori</button>
          </div>
          ${canManage ? '<button class="pmt-admin-btn" id="pmt-add-topic-btn">➕ Mavzu qo‘shish</button>' : ''}
        </div>

        <div id="pmt-cards-list">${cardsHtml}</div>
      </div>
    `;

    // Bind filter chips
    root.querySelectorAll('.pmt-chip[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter');
        renderTopicsView();
      });
    });

    const errBtn = root.querySelector('#pmt-open-errors-btn');
    if (errBtn) {
      errBtn.addEventListener('click', () => {
        emit('pm:openModule', { module: 'mistakes' });
        notify('🎯 Xatolar ombori (4-bosqich moduli) ochilmoqda...');
      });
    }

    const addBtn = root.querySelector('#pmt-add-topic-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        if (typeof extensions.openAdminCreator === 'function') {
          extensions.openAdminCreator();
        } else {
          notify('🛠️ Admin mavzu konstruktori (3.3-qism) ulanganda ochiladi.');
        }
      });
    }

    // Bind cards & quick step clicks
    root.querySelectorAll('.pmt-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const topicId = card.getAttribute('data-topic-id');
        const idx = sorted.findIndex(x => x.id === topicId);
        if (!isTopicUnlocked(idx, sorted)) {
          const prev = sorted[idx - 1];
          notify(`🔒 Avval ${prev ? prev.order + '-mavzu' : 'oldingi mavzu'} testidan kamida ${prev?.passScore || 70}% natija oling!`);
          return;
        }
        const stepEl = e.target.closest('.pmt-step');
        const action = stepEl ? stepEl.getAttribute('data-action') : 'theory';
        if (action === 'quiz') {
          handleStartQuiz(topicId);
        } else if (action === 'cases') {
          openTopicOverlay(topicId, 'cases');
        } else {
          openTopicOverlay(topicId, 'theory');
        }
      });
    });
  }

  /* ==================== 7. MAVZU ICHKI OYNASI (#pm-overlays-root) ==================== */
  function openTopicOverlay(topicId, subTab) {
    const topic = topicsList.find(t => t.id === topicId);
    if (!topic) return;

    currentTopicId = topicId;
    currentSubTab = subTab || 'theory';
    currentTheoryMode = 'full';

    renderTopicOverlay();
  }

  function closeTopicOverlay() {
    const ov = document.getElementById('pmt-topic-overlay');
    if (ov) ov.remove();
    currentTopicId = null;
    lockFloatingAI(false);
    renderTopicsView();
  }

  function renderTopicOverlay() {
    const topic = topicsList.find(t => t.id === currentTopicId);
    if (!topic) return;

    const overlayRoot = document.getElementById('pm-overlays-root') || document.body;
    let ov = document.getElementById('pmt-topic-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pmt-topic-overlay';
      ov.className = 'pmt-overlay';
      overlayRoot.appendChild(ov);
    }

    ov.innerHTML = `
      <div class="pmt-ov-head">
        <button class="pmt-chip" id="pmt-ov-back">← Orqaga</button>
        <div class="pmt-ov-title">
          <b>${topic.order}-mavzu: ${escapeHtml(topic.title)}</b>
          <span>${escapeHtml(topic.faculty || 'Umumiy')} • ${topic.passScore || 70}% o‘tish chegarasi</span>
        </div>
        <span class="pmt-chip" style="border-color:transparent; background:${isProUser() ? 'rgba(245,158,11,0.16)' : 'var(--card-soft,#F8FAFC)'}; color:${isProUser() ? '#D97706' : 'var(--muted,#64748B)'};">
          ${isProUser() ? '👑 PRO' : '⚡ ODDIY'}
        </span>
      </div>

      <div class="pmt-ov-tabs">
        <button class="pmt-ov-tab ${currentSubTab === 'theory' ? 'active' : ''}" data-sub="theory">📖 Nazariya</button>
        <button class="pmt-ov-tab ${currentSubTab === 'independent' ? 'active' : ''}" data-sub="independent">📝 Mustaqil ish</button>
        <button class="pmt-ov-tab ${currentSubTab === 'cases' ? 'active' : ''}" data-sub="cases">🏥 Masalalar (${(topic.cases || []).length})</button>
        <button class="pmt-ov-tab ${currentSubTab === 'media' ? 'active' : ''}" data-sub="media">🧊 3D & Video</button>
      </div>

      <div class="pmt-ov-body" id="pmt-ov-body"></div>
    `;

    ov.querySelector('#pmt-ov-back').addEventListener('click', closeTopicOverlay);
    ov.querySelectorAll('.pmt-ov-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        currentSubTab = btn.getAttribute('data-sub');
        renderTopicOverlay();
      });
    });

    const body = ov.querySelector('#pmt-ov-body');
    if (currentSubTab === 'theory') renderTheoryTab(topic, body);
    else if (currentSubTab === 'independent') renderIndependentTab(topic, body);
    else if (currentSubTab === 'cases') renderCasesTab(topic, body);
    else renderMediaTab(topic, body);
  }

  /* ----- SUBTAB 1: NAZARIYA + USTOZ QO'SHIMCHASI ----- */
  function renderTheoryTab(topic, body) {
    const pro = isProUser();
    if (!pro && currentTheoryMode === 'pro') currentTheoryMode = 'full';

    const u = getUser();
    const canAddSup = hasRolePermission('add_group_supplement');
    const theoryOk = progress.theoryDone.includes(topic.id);

    const groupSupplements = (topic.teacherSupplements || []).filter(s =>
      !s.group || String(s.group) === String(u.group) || canAddSup
    );

    const supHtml = groupSupplements.length
      ? groupSupplements.map(s => `
          <div class="pmt-sup-item">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
              <b style="font-size:13px;">${escapeHtml(s.title)}</b>
              <span style="font-size:10.5px; color:var(--muted,#64748B); font-weight:700;">${escapeHtml(s.group ? s.group + '-guruh' : 'Barcha guruh')}</span>
            </div>
            <div style="font-size:12.5px; line-height:1.5; margin-bottom:6px;">${s.body}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:11px; color:var(--muted,#64748B);">
              <span>👨‍⚕️ ${escapeHtml(s.teacherName || 'O‘qituvchi')} • ${escapeHtml(s.date || '')}</span>
              ${s.attachmentLabel ? `<span style="color:var(--primary,#2563EB); font-weight:800;">${escapeHtml(s.attachmentLabel)}</span>` : ''}
            </div>
          </div>
        `).join('')
      : `<div style="font-size:12.5px; color:var(--muted,#64748B);">Guruhingiz (${escapeHtml(u.group)}-guruh) uchun o‘qituvchi hali qo‘shimcha material yuklamagan.</div>`;

    body.innerHTML = `
      <div class="pmt-mode-switch">
        <button class="pmt-mode-btn ${currentTheoryMode === 'full' ? 'active' : ''}" id="pmt-mode-full">
          📖 To‘liq ma’ruza
        </button>
        <button class="pmt-mode-btn pro ${currentTheoryMode === 'pro' ? 'active' : ''}" id="pmt-mode-pro">
          ${pro ? '👑 Qisqa konspekt' : '🔒 Qisqa konspekt (PRO)'}
        </button>
      </div>

      <div class="pmt-box">
        ${currentTheoryMode === 'pro' ? (topic.proSummaryHtml || '') : (topic.fullLectureHtml || '')}
      </div>

      <div class="pmt-teacher-box">
        <div class="pmt-teacher-head">
          <span class="pmt-teacher-badge">👨‍⚕️ Ustoz qo‘shimchasi</span>
          ${canAddSup ? '<button class="pmt-chip" id="pmt-add-sup-btn">+ Qo‘shish</button>' : ''}
        </div>
        ${supHtml}
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        ${!theoryOk
          ? `<button class="pmt-btn-emerald" id="pmt-mark-theory">✓ Nazariyani o‘qib tugatdim → Testni ochish</button>`
          : `<div class="pmt-box" style="text-align:center; padding:12px; border-color:rgba(16,185,129,0.45); color:#059669; font-weight:800; margin-bottom:0;">
               ✓ Nazariya o‘zlashtirilgan — Mavzu testi ochiq!
             </div>
             <button class="pmt-btn-primary" id="pmt-go-quiz">✅ Mavzu testini boshlash (${topic.questionsCount || 6} savol) →</button>`
        }
        ${(isTestMode() || hasRolePermission('manage_topics'))
          ? `<button class="pmt-btn-outline" id="pmt-sim-pass">🧪 [Admin/Test] 85% bilan o‘tdi deb belgilash (Keyingi mavzuni ochish)</button>`
          : ''
        }
      </div>
    `;

    body.querySelector('#pmt-mode-full').addEventListener('click', () => {
      currentTheoryMode = 'full';
      renderTheoryTab(topic, body);
    });

    body.querySelector('#pmt-mode-pro').addEventListener('click', () => {
      if (!pro) {
        notify('👑 «Qisqa konspekt» PRO rejimda ochiladi. Profil → PRO orqali faollashtiring.');
        return;
      }
      currentTheoryMode = 'pro';
      renderTheoryTab(topic, body);
    });

    const supBtn = body.querySelector('#pmt-add-sup-btn');
    if (supBtn) {
      supBtn.addEventListener('click', () => {
        if (typeof extensions.openTeacherSupplementModal === 'function') {
          extensions.openTeacherSupplementModal(topic.id);
        } else {
          notify('👨‍⚕️ Ustoz qo‘shimchasi oynasi (3.3-qism) ulanganda ochiladi.');
        }
      });
    }

    const markBtn = body.querySelector('#pmt-mark-theory');
    if (markBtn) {
      markBtn.addEventListener('click', () => {
        markTheoryDone(topic.id);
        renderTheoryTab(topic, body);
        notify('✅ Nazariya tugatildi! Endi mavzu testini topshirishingiz mumkin.');
      });
    }

    const quizBtn = body.querySelector('#pmt-go-quiz');
    if (quizBtn) {
      quizBtn.addEventListener('click', () => handleStartQuiz(topic.id));
    }

    const simBtn = body.querySelector('#pmt-sim-pass');
    if (simBtn) {
      simBtn.addEventListener('click', () => {
        recordTestScore(topic.id, 85);
        notify(`🧪 ${topic.order}-mavzu 85% bilan topshirildi! Keyingi mavzu qulfi ochildi.`);
        renderTheoryTab(topic, body);
      });
    }
  }

  /* ----- SUBTAB 2: MUSTAQIL ISH BO'LIMI ----- */
  function renderIndependentTab(topic, body) {
    const ind = topic.independentStudy || { title: 'Mustaqil ish', deadline: 'Belgilanmagan', maxPoints: 10, tasks: [] };
    const tasks = ind.tasks || [];
    const doneCnt = tasks.filter(tk => !!progress.indChecked[topic.id + ':' + tk.id]).length;
    const pct = tasks.length ? Math.round((doneCnt / tasks.length) * 100) : 0;

    let tasksHtml = tasks.length
      ? tasks.map((tk, i) => {
          const key = topic.id + ':' + tk.id;
          const isDone = !!progress.indChecked[key];
          return `
            <div class="pmt-check-item ${isDone ? 'done' : ''}" data-key="${key}">
              <div class="pmt-check-box">${isDone ? '✓' : ''}</div>
              <div style="font-size:13px; line-height:1.45;">
                <b>${i + 1}-topshiriq:</b> ${escapeHtml(tk.text)}
              </div>
            </div>
          `;
        }).join('')
      : `<div style="font-size:13px; color:var(--muted,#64748B);">Ushbu mavzu uchun mustaqil ish topshiriqlari hali kiritilmagan.</div>`;

    body.innerHTML = `
      <div class="pmt-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <h4 style="margin:0;">📝 ${escapeHtml(ind.title)}</h4>
          <span class="pmt-status open">${doneCnt}/${tasks.length} (${pct}%)</span>
        </div>
        <div style="font-size:12px; color:var(--muted,#64748B); margin-bottom:12px;">
          ⏰ Muddat: <b>${escapeHtml(ind.deadline || 'Keyingi darsgacha')}</b> • 🏆 Maksimal ball: <b>${ind.maxPoints || 10}</b>
        </div>
        ${tasksHtml}
      </div>
    `;

    body.querySelectorAll('.pmt-check-item').forEach(el => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-key');
        progress.indChecked[key] = !progress.indChecked[key];
        saveProgressLocal();
        renderIndependentTab(topic, body);
      });
    });
  }

  /* ----- SUBTAB 3: VAZIYATLI MASALALAR (3.2 ULANGANDA TO'LIQ INTERAKTIV) ----- */
  function renderCasesTab(topic, body) {
    if (typeof extensions.renderCasesTab === 'function') {
      extensions.renderCasesTab(topic, body);
      return;
    }

    const cases = topic.cases || [];
    if (!cases.length) {
      body.innerHTML = `
        <div class="pmt-box" style="text-align:center; padding:26px 16px;">
          <div style="font-size:38px; margin-bottom:8px;">🏥</div>
          <b>Bu mavzuda hali vaziyatli masalalar yo‘q</b>
          <p style="font-size:12.5px; color:var(--muted,#64748B); margin-top:4px;">Admin panelidan yoki AI avto-to‘ldirish orqali qo‘shish mumkin.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="pmt-box" style="border-color:rgba(37,99,235,0.3); background:rgba(37,99,235,0.06);">
        <b>🔒 Imtihon/Masala qoidasi:</b> Vaziyatli masalani yechish vaqtida suzuvchi <b>PathoAI</b> avtomatik qulflanadi va yechib bo‘lgach tahlil uchun qayta ochiladi.
      </div>
      ${cases.map(c => `
        <div class="pmt-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <b style="font-size:14px;">${escapeHtml(c.title)}</b>
            ${c.proOnly ? '<span class="pmt-pro-badge" style="margin:0;">👑 PRO</span>' : '<span class="pmt-status open">⚡ Oddiy</span>'}
          </div>
          <p style="font-size:12px; color:var(--muted,#64748B); margin-bottom:8px;">👤 ${escapeHtml(c.patient)} • Daraja: ${escapeHtml(c.difficulty || 'O‘rta')}</p>
          <p style="font-size:13px; margin-bottom:12px;">${escapeHtml(c.scenario)}</p>
          <button class="pmt-btn-primary" onclick="window.PM_TOPICS._notifyCasesPending()">
            🏥 Masalani yechish (3.2-qismda ishga tushadi) →
          </button>
        </div>
      `).join('')}
    `;
  }

  /* ----- SUBTAB 4: 3D VA VIDEO KO'PRIGI ----- */
  function renderMediaTab(topic, body) {
    body.innerHTML = `
      <div class="pmt-box">
        <h4>🧊 Mavzuga biriktirilgan 3D maket</h4>
        <p style="font-size:12.5px; color:var(--muted,#64748B); margin-bottom:12px;">
          ${topic.linked3DModelId
            ? `Ushbu mavzuga <b>${escapeHtml(topic.linked3DModelId)}</b> 3D patologik modeli biriktirilgan.`
            : 'Hali 3D model biriktirilmagan (Admin panelidan .glb yuklash yoki yaratish mumkin).'}
        </p>
        <button class="pmt-btn-primary" id="pmt-open-3d">🧊 3D Atlasda ochish →</button>
      </div>

      <div class="pmt-box">
        <h4>🎬 Video ma’ruza & PathoShorts</h4>
        <p style="font-size:12.5px; color:var(--muted,#64748B); margin-bottom:12px;">
          ${escapeHtml(topic.linkedVideoTitle || 'Video darslar 7-bosqichda ulanadi.')}
        </p>
        <button class="pmt-btn-outline" id="pmt-open-video">▶️ Video bo‘limiga o‘tish</button>
      </div>
    `;

    body.querySelector('#pmt-open-3d').addEventListener('click', () => {
      closeTopicOverlay();
      emit('pm:openModule', { module: 'atlas', modelId: topic.linked3DModelId, topicId: topic.id });
    });

    body.querySelector('#pmt-open-video').addEventListener('click', () => {
      closeTopicOverlay();
      emit('pm:openModule', { module: 'video', topicId: topic.id });
    });
  }

  /* ==================== 8. TEST VA AI QULFLASH YORDAMCHILARI ==================== */
  function handleStartQuiz(topicId) {
    const topic = topicsList.find(t => t.id === topicId);
    if (!topic) return;

    if (!progress.theoryDone.includes(topicId) && !isTestMode() && !hasRolePermission('manage_topics')) {
      notify('📖 Avval nazariyani o‘qib tugating, so‘ng mavzu testi ochiladi!');
      openTopicOverlay(topicId, 'theory');
      return;
    }

    emit('pm:openModule', { module: 'quiz', topicId: topicId });
    notify(`✅ ${topic.order}-mavzu testi ishga tushirilmoqda (4-bosqich: 04-quiz-errors.js)...`);
  }

  function markTheoryDone(topicId) {
    if (!progress.theoryDone.includes(topicId)) {
      progress.theoryDone.push(topicId);
      saveProgressLocal();
    }
  }

  function recordTestScore(topicId, pct) {
    const num = Math.max(0, Math.min(100, Number(pct) || 0));
    const prev = progress.passedTopics[topicId] || 0;
    if (num > prev) {
      progress.passedTopics[topicId] = num;
      saveProgressLocal();
    }
    renderTopicsView();
  }

  /**
   * Imtihon va Vaziyatli masalalar vaqtida suzuvchi PathoAI tugmasini qulflash/ochish
   */
  function lockFloatingAI(locked, reason) {
    const s = getState();
    s.aiLocked = !!locked;
    s.aiLockReason = locked ? (reason || 'Vaziyatli masala vaqtida AI o‘chirilgan') : '';

    const selectors = ['#pm-floating-orb', '.floating-orb', '[data-pm-ai-orb]'];
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.style.opacity = locked ? '0.25' : '';
        el.style.pointerEvents = locked ? 'none' : '';
        el.setAttribute('data-ai-locked', locked ? '1' : '0');
      });
    });
    emit('pm:aiLockChanged', { locked: !!locked, reason: s.aiLockReason });
  }

  /* ==================== 9. PUBLIC API (window.PM_TOPICS) ==================== */
  const PM_TOPICS = {
    version: '3.1.0',

    init: function () {
      injectStyles();
      loadLocalData();
      renderTopicsView();
    },

    render: renderTopicsView,
    openTopic: openTopicOverlay,
    closeTopic: closeTopicOverlay,

    getTopics: function () { return getSortedTopics(); },
    getTopicById: function (id) { return topicsList.find(t => t.id === id) || null; },

    saveTopics: function (newList) {
      if (Array.isArray(newList)) {
        topicsList = newList;
        saveTopicsLocal();
        renderTopicsView();
      }
    },

    addTopic: function (topicObj) {
      if (!topicObj || !topicObj.title) return null;
      const newTopic = Object.assign({
        id: 't_' + Date.now(),
        order: topicsList.length + 1,
        isDemo: false,
        faculty: getUser().faculty || 'Stomatologiya',
        course: getUser().course || '2',
        semester: '3',
        icon: '📘',
        color: 'rgba(37, 99, 235, 0.13)',
        subtitle: '',
        status: 'published',
        passScore: 70,
        fullLectureHtml: '',
        proSummaryHtml: '',
        teacherSupplements: [],
        independentStudy: { title: 'Mustaqil ish', deadline: 'Keyingi darsgacha', maxPoints: 10, tasks: [] },
        cases: [],
        questionsCount: 6
      }, topicObj);
      topicsList.push(newTopic);
      saveTopicsLocal();
      renderTopicsView();
      return newTopic;
    },

    updateTopic: function (id, patch) {
      const idx = topicsList.findIndex(t => t.id === id);
      if (idx === -1) return null;
      topicsList[idx] = Object.assign({}, topicsList[idx], patch);
      saveTopicsLocal();
      renderTopicsView();
      if (currentTopicId === id) renderTopicOverlay();
      return topicsList[idx];
    },

    addTeacherSupplement: function (topicId, supplement) {
      const t = topicsList.find(x => x.id === topicId);
      if (!t) return false;
      if (!Array.isArray(t.teacherSupplements)) t.teacherSupplements = [];
      t.teacherSupplements.unshift(Object.assign({
        id: 'sup_' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        teacherName: getUser().fullName || getUser().nick
      }, supplement));
      saveTopicsLocal();
      if (currentTopicId === topicId) renderTopicOverlay();
      renderTopicsView();
      return true;
    },

    getProgress: function () { return progress; },
    saveProgress: saveProgressLocal,
    isTopicUnlocked: isTopicUnlocked,
    markTheoryDone: markTheoryDone,
    recordTestScore: recordTestScore,
    lockFloatingAI: lockFloatingAI,

    registerExtension: function (name, fn) {
      extensions[name] = fn;
    },

    _notifyCasesPending: function () {
      notify('🏥 Vaziyatli masalalarni interaktiv yechish (AI qulflash bilan) 3.2-qismda qo‘shiladi.');
    }
  };

  window.PM_TOPICS = PM_TOPICS;

  /* ==================== 10. HODISALARGA OBUNA ==================== */
  window.addEventListener('pm:ready', function () {
    PM_TOPICS.init();
  });

  window.addEventListener('pm:tabChanged', function (e) {
    if (e && e.detail && e.detail.tab === 'topics') {
      PM_TOPICS.render();
    }
  });

  window.addEventListener('pm:openModule', function (e) {
    const d = (e && e.detail) || {};
    if (d.module === 'topics') {
      if (d.topicId) {
        PM_TOPICS.openTopic(d.topicId, d.subTab || 'theory');
      } else {
        PM_TOPICS.render();
      }
    }
  });

  if (document.readyState !== 'loading') {
    PM_TOPICS.init();
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      PM_TOPICS.init();
    });
  }
})(window, document);
