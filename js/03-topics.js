/**
 * PathoMaster v3.0 — 3.1-qism: Mavzular, 70% Qulf, Real Mustaqil Ish & DEMO Mavzu (Fixed v3.1)
 * Fayl: js/03-topics.js
 * Global obyekt: window.PM_TOPICS
 */
(function (window, document) {
  'use strict';

  const STORAGE_TOPICS_KEY = 'pm_v3_topics_data';
  const STORAGE_PROG_KEY = 'pm_v3_topics_progress';

  /* ==================== 1. USLUBLAR ==================== */
  function injectStyles() {
    if (document.getElementById('pm-topics-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-topics-styles';
    style.textContent = `
      .pmt-wrap { display:flex; flex-direction:column; gap:14px; padding-bottom:18px; }
      .pmt-hero { background:linear-gradient(135deg, #0F172A 0%, #1E3A8A 58%, #4F46E5 100%); color:#FFFFFF; border-radius:24px; padding:18px; box-shadow:0 14px 32px rgba(37,99,235,0.22); position:relative; overflow:hidden; }
      .pmt-hero-top { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px; }
      .pmt-hero-kicker { font-size:11px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; opacity:0.84; }
      .pmt-hero-title { font-size:18px; font-weight:900; margin-top:3px; line-height:1.25; }
      .pmt-hero-pct { background:rgba(255,255,255,0.16); backdrop-filter:blur(8px); padding:6px 12px; border-radius:99px; font-size:13px; font-weight:900; color:#6EE7B7; flex-shrink:0; }
      .pmt-bar-track { height:8px; border-radius:99px; background:rgba(255,255,255,0.18); overflow:hidden; margin-bottom:12px; }
      .pmt-bar-fill { height:100%; border-radius:99px; background:linear-gradient(90deg, #34D399, #38BDF8); transition:width 0.35s ease; }
      .pmt-hero-meta { display:flex; flex-wrap:wrap; gap:7px; align-items:center; }
      .pmt-pill { font-size:11px; font-weight:700; padding:4px 10px; border-radius:99px; background:rgba(255,255,255,0.14); color:#F8FAFC; }
      .pmt-toolbar { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
      .pmt-filter-row { display:flex; gap:6px; overflow-x:auto; padding-bottom:2px; }
      .pmt-filter-row::-webkit-scrollbar { height:0; }
      .pmt-chip { padding:7px 12px; border-radius:99px; border:1.5px solid var(--border,#E2E8F0); background:var(--card,#FFFFFF); color:var(--muted,#64748B); font-size:12px; font-weight:800; cursor:pointer; white-space:nowrap; }
      .pmt-chip.active { border-color:var(--primary,#2563EB); background:rgba(37,99,235,0.12); color:var(--primary,#2563EB); }
      .pmt-admin-btn { padding:8px 13px; border-radius:13px; border:none; background:linear-gradient(135deg, var(--primary,#2563EB), var(--accent,#7C3AED)); color:#FFFFFF; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; }
      .pmt-card { background:var(--card,#FFFFFF); border:1.5px solid var(--border,#E2E8F0); border-radius:22px; padding:15px; box-shadow:var(--shadow,0 10px 28px rgba(15,23,42,0.05)); cursor:pointer; transition:transform 0.16s, border-color 0.2s; }
      .pmt-card:active { transform:scale(0.988); }
      .pmt-card.locked { opacity:0.72; background:var(--card-soft,#F8FAFC); }
      .pmt-card.passed { border-color:rgba(16,185,129,0.45); }
      .pmt-card-top { display:flex; align-items:flex-start; gap:12px; margin-bottom:12px; }
      .pmt-icon { width:46px; height:46px; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0; }
      .pmt-meta { flex:1; min-width:0; }
      .pmt-meta h4 { font-size:15px; font-weight:900; color:var(--text,#0F172A); line-height:1.3; margin-bottom:3px; }
      .pmt-meta p { font-size:12px; color:var(--muted,#64748B); line-height:1.38; }
      .pmt-status { font-size:10.5px; font-weight:900; padding:4px 10px; border-radius:99px; flex-shrink:0; }
      .pmt-status.open { background:rgba(37,99,235,0.12); color:var(--primary,#2563EB); }
      .pmt-status.done { background:rgba(16,185,129,0.14); color:var(--emerald,#10B981); }
      .pmt-status.lock { background:var(--card-soft,#F8FAFC); color:var(--muted,#64748B); border:1px solid var(--border,#E2E8F0); }
      .pmt-tags { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:11px; }
      .pmt-tag { font-size:10.5px; font-weight:800; padding:3px 8px; border-radius:8px; background:var(--card-soft,#F8FAFC); border:1px solid var(--border,#E2E8F0); color:var(--muted,#64748B); }
      .pmt-tag.demo { background:rgba(245,158,11,0.14); border-color:rgba(245,158,11,0.35); color:#D97706; }
      .pmt-tag.teacher { background:rgba(16,185,129,0.12); border-color:rgba(16,185,129,0.3); color:var(--emerald,#10B981); }
      .pmt-steps { display:grid; grid-template-columns:repeat(3,1fr); gap:7px; }
      .pmt-step { background:var(--card-soft,#F8FAFC); border:1px solid var(--border,#E2E8F0); border-radius:12px; padding:8px 6px; font-size:11px; font-weight:800; text-align:center; color:var(--text,#0F172A); }
      .pmt-step.ready { border-color:rgba(37,99,235,0.35); color:var(--primary,#2563EB); }
      .pmt-step.done { border-color:rgba(16,185,129,0.42); color:var(--emerald,#10B981); background:rgba(16,185,129,0.08); }
      .pmt-step.locked { color:var(--muted,#64748B); opacity:0.72; }
      .pmt-overlay { position:fixed; inset:0; z-index:85; background:var(--bg,#F1F5F9); display:flex; flex-direction:column; }
      .pmt-ov-head { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:14px 16px; background:var(--card,#FFFFFF); border-bottom:1px solid var(--border,#E2E8F0); }
      .pmt-ov-title { flex:1; min-width:0; text-align:center; }
      .pmt-ov-title b { display:block; font-size:14.5px; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pmt-ov-title span { font-size:11px; color:var(--muted,#64748B); font-weight:700; }
      .pmt-ov-tabs { display:flex; gap:6px; overflow-x:auto; padding:10px 14px; background:var(--card,#FFFFFF); border-bottom:1px solid var(--border,#E2E8F0); }
      .pmt-ov-tabs::-webkit-scrollbar { height:0; }
      .pmt-ov-tab { padding:8px 13px; border-radius:12px; border:1.5px solid var(--border,#E2E8F0); background:var(--card-soft,#F8FAFC); color:var(--muted,#64748B); font-size:12px; font-weight:800; white-space:nowrap; cursor:pointer; }
      .pmt-ov-tab.active { background:linear-gradient(135deg, var(--primary,#2563EB), var(--accent,#7C3AED)); color:#FFFFFF; border-color:transparent; }
      .pmt-ov-body { flex:1; overflow-y:auto; padding:16px 16px 36px; max-width:720px; width:100%; margin:0 auto; }
      .pmt-mode-switch { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px; }
      .pmt-mode-btn { padding:11px 10px; border-radius:14px; border:1.5px solid var(--border,#E2E8F0); background:var(--card,#FFFFFF); color:var(--text,#0F172A); font-size:12.5px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; }
      .pmt-mode-btn.active { border-color:var(--primary,#2563EB); background:rgba(37,99,235,0.1); color:var(--primary,#2563EB); }
      .pmt-mode-btn.pro.active { border-color:var(--gold,#F59E0B); background:rgba(245,158,11,0.14); color:#D97706; }
      .pmt-box { background:var(--card,#FFFFFF); border:1px solid var(--border,#E2E8F0); border-radius:22px; padding:16px; margin-bottom:14px; box-shadow:var(--shadow,0 8px 24px rgba(15,23,42,0.04)); font-size:13.5px; line-height:1.62; color:var(--text,#0F172A); }
      .pmt-box h4 { font-size:15px; font-weight:900; color:var(--primary,#2563EB); margin:14px 0 6px; }
      .pmt-box h4:first-child { margin-top:0; }
      .pmt-box ul { padding-left:18px; margin:6px 0 10px; }
      .pmt-box li { margin-bottom:6px; }
      .pmt-table-wrap { overflow-x:auto; margin:12px 0; border-radius:14px; border:1px solid var(--border,#E2E8F0); }
      .pmt-table { width:100%; border-collapse:collapse; font-size:12.5px; }
      .pmt-table th { background:rgba(37,99,235,0.1); color:var(--primary,#2563EB); text-align:left; padding:9px 10px; font-weight:800; border-bottom:1px solid var(--border,#E2E8F0); }
      .pmt-table td { padding:9px 10px; border-bottom:1px solid var(--border,#E2E8F0); vertical-align:top; }
      .pmt-figure { background:var(--card-soft,#F8FAFC); border:1px solid var(--border,#E2E8F0); border-radius:18px; padding:12px; margin:12px 0; text-align:center; }
      .pmt-figure figcaption { font-size:11.5px; font-weight:700; color:var(--muted,#64748B); margin-top:8px; }
      .pmt-teacher-box { background:linear-gradient(145deg, var(--card,#FFFFFF), rgba(16,185,129,0.08)); border:1.5px solid rgba(16,185,129,0.38); border-radius:22px; padding:15px; margin-bottom:14px; }
      .pmt-teacher-head { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; }
      .pmt-teacher-badge { display:inline-flex; align-items:center; gap:5px; background:rgba(16,185,129,0.16); color:#059669; padding:4px 10px; border-radius:99px; font-size:11.5px; font-weight:900; }
      .pmt-sup-item { background:var(--card,#FFFFFF); border:1px solid var(--border,#E2E8F0); border-radius:14px; padding:11px 12px; margin-bottom:8px; }
      .pmt-task-card { background:var(--card-soft,#F8FAFC); border:1.5px solid var(--border,#E2E8F0); border-radius:16px; padding:13px; margin-bottom:10px; }
      .pmt-task-card.submitted { border-color:rgba(16,185,129,0.45); background:rgba(16,185,129,0.06); }
      .pmt-inp { width:100%; padding:10px 12px; border-radius:12px; border:1.5px solid var(--border,#E2E8F0); background:var(--card,#FFFFFF); color:var(--text,#0F172A); font-size:13px; font-family:inherit; margin-top:6px; outline:none; }
      .pmt-inp:focus { border-color:var(--primary,#2563EB); }
      .pmt-btn-primary { width:100%; padding:13px 16px; border-radius:16px; border:none; background:linear-gradient(135deg, var(--primary,#2563EB), var(--accent,#7C3AED)); color:#FFFFFF; font-size:14px; font-weight:800; cursor:pointer; }
      .pmt-btn-emerald { width:100%; padding:13px 16px; border-radius:16px; border:none; background:linear-gradient(135deg, #059669, #10B981); color:#FFFFFF; font-size:14px; font-weight:800; cursor:pointer; }
      .pmt-btn-outline { width:100%; padding:12px 14px; border-radius:14px; border:1.5px solid var(--border,#E2E8F0); background:var(--card,#FFFFFF); color:var(--text,#0F172A); font-size:13px; font-weight:800; cursor:pointer; }
      .pmt-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
      .pmt-pro-badge { display:inline-flex; align-items:center; gap:5px; background:linear-gradient(135deg, #F59E0B, #D97706); color:#FFFFFF; font-size:11px; font-weight:900; padding:4px 10px; border-radius:99px; margin-bottom:10px; }
    `;
    document.head.appendChild(style);
  }

  /* ==================== 2. YORDAMCHILAR ==================== */
  function getState() { return window.PM_STATE || {}; }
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
  function isProUser() { const s = getState(); const u = getUser(); return !!(s.isPro || u.isPro); }
  function isTestMode() { return !!getState().testMode; }
  function hasRolePermission(perm) {
    const role = getUser().role || 'student';
    if (perm === 'manage_topics') {
      return ['super_admin', 'enhanced_admin', 'content_admin', 'supervisor_admin', 'monitor_admin'].includes(role);
    }
    if (perm === 'add_group_supplement') {
      return ['super_admin', 'enhanced_admin', 'dept_head', 'supervisor_admin', 'monitor_admin', 'teacher'].includes(role);
    }
    return false;
  }
  function notify(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') window.PM_APP.toast(msg);
  }
  function emit(name, detail) {
    if (window.PM_APP && typeof window.PM_APP.emit === 'function') window.PM_APP.emit(name, detail);
    else window.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  }
  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  /* ==================== 3. DEMO MAVZU BAZASI ==================== */
  const VIRCHOW_SVG = `
    <svg viewBox="0 0 420 190" style="width:100%; max-width:400px; height:auto; display:block; margin:0 auto;">
      <polygon points="210,36 86,154 334,154" fill="rgba(37,99,235,0.08)" stroke="#2563EB" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="210" cy="116" r="30" fill="#2563EB"/>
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
      color: 'rgba(239,68,68,0.13)',
      title: 'Tromboz va Emboliya',
      subtitle: 'Virxov triadasi, tromb turlari, oqibatlari va emboliya xillari (DEMO)',
      status: 'published',
      passScore: 70,
      linked3DModelId: 'thrombosis',
      linkedVideoTitle: 'Tromboz patogenezi va makropreparat tahlili',
      fullLectureHtml: `
        <h4>1. Tromboz tushunchasi va Virxov triadasi</h4>
        <p><b>Tromboz</b> — tirik organizm qon tomirlari yoki yurak bo‘shliqlarida qonning hayot davomida ivib, tomir devoriga yopishib qolish jarayonidir.</p>
        <figure class="pmt-figure">${VIRCHOW_SVG}<figcaption>1-rasm. Virxov triadasi.</figcaption></figure>
        <h4>2. Tromb va o‘limdan keyingi qon laxtasi farqi</h4>
        <div class="pmt-table-wrap">
          <table class="pmt-table">
            <thead><tr><th>Belgi</th><th>Tromb</th><th>O‘limdan keyingi laxta</th></tr></thead>
            <tbody>
              <tr><td><b>Yuzasi</b></td><td>Quruq, g‘adir-budur, mo‘rt (Zahn chiziqlari)</td><td>Nam, silliq, yaltiroq, elastik</td></tr>
              <tr><td><b>Devorga aloqasi</b></td><td>Mustahkam yopishgan</td><td>Bo‘shliqda erkin yotadi</td></tr>
            </tbody>
          </table>
        </div>
      `,
      proSummaryHtml: `
        <span class="pmt-pro-badge">👑 PRO • IMTIHON SHPALGALKASI</span>
        <h4>⚡ 60 soniyada takrorlash</h4>
        <ul>
          <li><b>Virxov triadasi:</b> Endoteliy shikasti + Oqim sekinlashishi + Giperkoagulyatsiya.</li>
          <li><b>Zahn chiziqlari:</b> Faqat hayot davomidagi aralash trombga xos.</li>
          <li><b>Stomatologiya uchun muhim:</b> Yuqori lab furunkuli → kavernoz sinus trombozi xavfi!</li>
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
          body: 'Ertaga amaliy mashg‘ulotda <b>kavernoz sinus trombozi</b> va <b>TELA</b> mexanizmini alohida so‘rayman.',
          attachmentLabel: '📎 Kavernoz_sinus_sxema.pdf'
        }
      ],
      independentStudy: {
        title: 'Mustaqil ish #1: Tromboz va Emboliya',
        deadline: 'Keyingi amaliy mashg‘ulotgacha',
        maxPoints: 10,
        tasks: [
          { id: 'ind_1', text: 'Virxov triadasining 3 omilini stomatologik amaliyot misolida (tish sug‘urishdan keyingi qon ivishi) yozma izohlang.' },
          { id: 'ind_2', text: 'Tromb va o‘limdan keyingi qon laxtasining kamida 4 ta farqini jadval shaklida tayyorlab, rasm yoki PDF yuklang.' }
        ]
      },
      cases: [
        {
          id: 'case_thromb_1',
          title: 'Klinik holat #1: Operatsiyadan keyingi to‘satdan hansirash',
          patient: '58 yoshli erkak, tizza operatsiyasidan 6 kun o‘tgach',
          difficulty: 'O‘rta',
          proOnly: false,
          scenario: 'Bemor uzoq yotoq rejimidan so‘ng o‘rnidan turganda to‘satdan kuchli hansirash, ko‘krak og‘rig‘i va sianoz kuzatildi.',
          question: 'Eng ehtimoliy patologik jarayonni aniqlang:',
          options: [
            'O‘pka arteriyasi tromboemboliyasi (TELA) — oyoq chuqur venalaridan',
            'Yog‘li emboliya — son suyagidan',
            'Havo emboliyasi — bo‘yin venalaridan',
            'Miokardning yog‘li distrofiyasi'
          ],
          correctIndex: 0,
          analysis: 'Uzoq yotoq rejimi oyoq chuqur venalarida tromb hosil qiladi, turganda uzilib o‘pka arteriyasini tiqadi (TELA).'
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
      color: 'rgba(37,99,235,0.13)',
      title: 'Distrofiyalar (Parenximatoz va Mezenximal)',
      subtitle: '1-mavzu testidan 70%+ olgandan so‘ng ochiladi',
      status: 'published',
      passScore: 70,
      linked3DModelId: 'steatosis',
      linkedVideoTitle: 'Distrofiyalar — video ma’ruza',
      fullLectureHtml: '<h4>Mavzu kontenti</h4><p>Admin panelidan to‘ldiriladi.</p>',
      proSummaryHtml: '<span class="pmt-pro-badge">👑 PRO</span><p>Admin panelidan qo‘shiladi.</p>',
      teacherSupplements: [],
      independentStudy: {
        title: 'Mustaqil ish #2: Distrofiyalar',
        deadline: 'Keyingi darsgacha',
        maxPoints: 10,
        tasks: [{ id: 'ind_d1', text: 'Sudan III va Kongo qizil bo‘yoqlari farqini qisqacha yozib topshiring.' }]
      },
      cases: [],
      questionsCount: 6
    }
  ];

  /* ==================== 4. HOLAT ==================== */
  let topicsList = [];
  let progress = {
    theoryDone: [],
    passedTopics: {},
    indSubmissions: {}, // { 'topicId:taskId': { answerText, fileName, submittedAt, grade, teacherComment } }
    casesSolved: {}
  };
  let activeFilter = 'all';
  let currentTopicId = null;
  let currentSubTab = 'theory';
  let currentTheoryMode = 'full';
  const extensions = {};

  function loadLocalData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_TOPICS_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) topicsList = saved;
    } catch (e) {}
    if (!topicsList.length) {
      topicsList = JSON.parse(JSON.stringify(DEFAULT_TOPICS));
      saveTopicsLocal();
    }
    try {
      const sp = JSON.parse(localStorage.getItem(STORAGE_PROG_KEY) || 'null');
      if (sp) Object.assign(progress, sp);
      if (!progress.indSubmissions) progress.indSubmissions = {};
    } catch (e) {}
  }

  function saveTopicsLocal() {
    try { localStorage.setItem(STORAGE_TOPICS_KEY, JSON.stringify(topicsList)); } catch (e) {}
  }

  function saveProgressLocal() {
    try { localStorage.setItem(STORAGE_PROG_KEY, JSON.stringify(progress)); } catch (e) {}
  }

  function getSortedTopics() { return topicsList.slice().sort((a, b) => (a.order || 0) - (b.order || 0)); }

  function isTopicUnlocked(index, list) {
    if (isTestMode() || hasRolePermission('manage_topics')) return true;
    if (index === 0) return true;
    const arr = list || getSortedTopics();
    const prev = arr[index - 1];
    return !prev || (progress.passedTopics[prev.id] || 0) >= (prev.passScore || 70);
  }

  function isTopicPassed(t) { return (progress.passedTopics[t.id] || 0) >= (t.passScore || 70); }

  /* ==================== 5. MAVZULAR RO'YXATI (#view-topics) ==================== */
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

    const cardsHtml = filtered.map(t => {
      const realIdx = sorted.findIndex(x => x.id === t.id);
      const unlocked = isTopicUnlocked(realIdx, sorted);
      const passed = isTopicPassed(t);
      const best = progress.passedTopics[t.id] || 0;
      const theoryOk = progress.theoryDone.includes(t.id);
      const testReady = unlocked && (theoryOk || isTestMode() || canManage);
      const statusBadge = !unlocked
        ? '<span class="pmt-status lock">🔒 70% qulf</span>'
        : (passed ? `<span class="pmt-status done">✓ ${best}%</span>` : '<span class="pmt-status open">Ochiq</span>');

      return `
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
            ${t.isDemo ? '<span class="pmt-tag demo">✨ DEMO</span>' : ''}
            <span class="pmt-tag">🏥 ${(t.cases || []).length} masala</span>
            <span class="pmt-tag">📝 ${(t.independentStudy?.tasks || []).length} vazifa</span>
          </div>
          <div class="pmt-steps">
            <div class="pmt-step ${!unlocked ? 'locked' : (theoryOk ? 'done' : 'ready')}" data-action="theory">📖 Nazariya ${theoryOk ? '✓' : ''}</div>
            <div class="pmt-step ${!unlocked ? 'locked' : 'ready'}" data-action="cases">🏥 Masalalar</div>
            <div class="pmt-step ${!testReady ? 'locked' : (passed ? 'done' : 'ready')}" data-action="quiz">✅ Test ${passed ? best + '%' : ''}</div>
          </div>
        </div>
      `;
    }).join('');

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

    root.querySelectorAll('.pmt-chip[data-filter]').forEach(b => {
      b.onclick = () => { activeFilter = b.getAttribute('data-filter'); renderTopicsView(); };
    });
    const errBtn = root.querySelector('#pmt-open-errors-btn');
    if (errBtn) errBtn.onclick = () => {
      if (window.PM_QUIZ && typeof window.PM_QUIZ.openMistakes === 'function') window.PM_QUIZ.openMistakes();
      else emit('pm:openModule', { module: 'mistakes' });
    };
    const addBtn = root.querySelector('#pmt-add-topic-btn');
    if (addBtn) addBtn.onclick = () => {
      if (typeof extensions.openAdminCreator === 'function') extensions.openAdminCreator();
      else notify('🛠️ Admin konstruktori yuklanmagan.');
    };

    root.querySelectorAll('.pmt-card').forEach(card => {
      card.onclick = (e) => {
        const tid = card.getAttribute('data-topic-id');
        const idx = sorted.findIndex(x => x.id === tid);
        if (!isTopicUnlocked(idx, sorted)) return notify('🔒 Avval oldingi mavzu testidan 70%+ natija oling!');
        const step = e.target.closest('.pmt-step');
        const act = step ? step.getAttribute('data-action') : 'theory';
        if (act === 'quiz') handleStartQuiz(tid);
        else if (act === 'cases') openTopicOverlay(tid, 'cases');
        else openTopicOverlay(tid, 'theory');
      };
    });
  }

  /* ==================== 6. MAVZU OVERLAY ==================== */
  function openTopicOverlay(topicId, subTab) {
    if (!topicsList.some(t => t.id === topicId)) return;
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

    const root = document.getElementById('pm-overlays-root') || document.body;
    let ov = document.getElementById('pmt-topic-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pmt-topic-overlay';
      ov.className = 'pmt-overlay';
      root.appendChild(ov);
    }

    ov.innerHTML = `
      <div class="pmt-ov-head">
        <button class="pmt-chip" id="pmt-ov-back">← Orqaga</button>
        <div class="pmt-ov-title">
          <b>${topic.order}-mavzu: ${escapeHtml(topic.title)}</b>
          <span>${escapeHtml(topic.faculty || 'Umumiy')} • ${topic.passScore || 70}% o‘tish chegarasi</span>
        </div>
        <span class="pmt-chip">${isProUser() ? '👑 PRO' : '⚡ ODDIY'}</span>
      </div>
      <div class="pmt-ov-tabs">
        <button class="pmt-ov-tab ${currentSubTab === 'theory' ? 'active' : ''}" data-sub="theory">📖 Nazariya</button>
        <button class="pmt-ov-tab ${currentSubTab === 'independent' ? 'active' : ''}" data-sub="independent">📝 Mustaqil ish</button>
        <button class="pmt-ov-tab ${currentSubTab === 'cases' ? 'active' : ''}" data-sub="cases">🏥 Masalalar (${(topic.cases || []).length})</button>
        <button class="pmt-ov-tab ${currentSubTab === 'media' ? 'active' : ''}" data-sub="media">🎬 Video & 3D</button>
      </div>
      <div class="pmt-ov-body" id="pmt-ov-body"></div>
    `;

    ov.querySelector('#pmt-ov-back').onclick = closeTopicOverlay;
    ov.querySelectorAll('.pmt-ov-tab').forEach(b => {
      b.onclick = () => { currentSubTab = b.getAttribute('data-sub'); renderTopicOverlay(); };
    });

    const body = ov.querySelector('#pmt-ov-body');
    if (currentSubTab === 'theory') renderTheoryTab(topic, body);
    else if (currentSubTab === 'independent') renderIndependentTab(topic, body);
    else if (currentSubTab === 'cases') {
      if (typeof extensions.renderCasesTab === 'function') extensions.renderCasesTab(topic, body);
      else body.innerHTML = '<div class="pmt-box">Vaziyatli masalalar moduli ulanmagan.</div>';
    } else renderMediaTab(topic, body);
  }

  /* ----- NAZARIYA ----- */
  function renderTheoryTab(topic, body) {
    const pro = isProUser();
    if (!pro && currentTheoryMode === 'pro') currentTheoryMode = 'full';
    const u = getUser();
    const canAddSup = hasRolePermission('add_group_supplement');
    const theoryOk = progress.theoryDone.includes(topic.id);

    const sups = (topic.teacherSupplements || []).filter(s => !s.group || String(s.group) === String(u.group) || canAddSup);
    const supHtml = sups.length
      ? sups.map(s => `
          <div class="pmt-sup-item">
            <b>${escapeHtml(s.title)}</b>
            <div style="font-size:12.5px;margin:4px 0;">${s.body}</div>
            <div style="font-size:11px;color:var(--muted);">👨‍⚕️ ${escapeHtml(s.teacherName || 'Ustoz')} • ${escapeHtml(s.attachmentLabel || '')}</div>
          </div>
        `).join('')
      : `<div style="font-size:12.5px;color:var(--muted);">Guruhingiz uchun qo‘shimcha material hali yuklanmagan.</div>`;

    body.innerHTML = `
      <div class="pmt-mode-switch">
        <button class="pmt-mode-btn ${currentTheoryMode === 'full' ? 'active' : ''}" id="pmt-mode-full">📖 To‘liq ma’ruza</button>
        <button class="pmt-mode-btn pro ${currentTheoryMode === 'pro' ? 'active' : ''}" id="pmt-mode-pro">${pro ? '👑 Qisqa konspekt' : '🔒 Qisqa konspekt (PRO)'}</button>
      </div>
      <div class="pmt-box">${currentTheoryMode === 'pro' ? (topic.proSummaryHtml || '') : (topic.fullLectureHtml || '')}</div>
      <div class="pmt-teacher-box">
        <div class="pmt-teacher-head">
          <span class="pmt-teacher-badge">👨‍⚕️ Ustoz qo‘shimchasi</span>
          ${canAddSup ? '<button class="pmt-chip" id="pmt-add-sup-btn">+ Qo‘shish</button>' : ''}
        </div>
        ${supHtml}
      </div>
      ${!theoryOk
        ? '<button class="pmt-btn-emerald" id="pmt-mark-theory">✓ Nazariyani o‘qib tugatdim → Testni ochish</button>'
        : `<button class="pmt-btn-primary" id="pmt-go-quiz">✅ Mavzu testini boshlash (${topic.questionsCount || 6} savol) →</button>`}
    `;

    body.querySelector('#pmt-mode-full').onclick = () => { currentTheoryMode = 'full'; renderTheoryTab(topic, body); };
    body.querySelector('#pmt-mode-pro').onclick = () => {
      if (!pro) return notify('👑 Qisqa konspekt PRO rejimda ochiladi!');
      currentTheoryMode = 'pro'; renderTheoryTab(topic, body);
    };
    const supBtn = body.querySelector('#pmt-add-sup-btn');
    if (supBtn) supBtn.onclick = () => {
      if (typeof extensions.openTeacherSupplementModal === 'function') extensions.openTeacherSupplementModal(topic.id);
    };
    const markBtn = body.querySelector('#pmt-mark-theory');
    if (markBtn) markBtn.onclick = () => { markTheoryDone(topic.id); renderTheoryTab(topic, body); notify('✅ Nazariya tugatildi!'); };
    const qBtn = body.querySelector('#pmt-go-quiz');
    if (qBtn) qBtn.onclick = () => handleStartQuiz(topic.id);
  }

  /* ----- REAL MUSTAQIL ISH (USTOZ VAZIFA QO'SHADI / TALABA JAVOB & FAYL TOPSHIRADI) ----- */
  function renderIndependentTab(topic, body) {
    if (!topic.independentStudy) topic.independentStudy = { title: 'Mustaqil ish', deadline: 'Keyingi darsgacha', maxPoints: 10, tasks: [] };
    const ind = topic.independentStudy;
    const tasks = ind.tasks || [];
    const isStaff = hasRolePermission('add_group_supplement');

    const teacherFormHtml = isStaff ? `
      <div class="pmt-teacher-box" style="margin-bottom:14px;">
        <b style="font-size:13px;display:block;margin-bottom:6px;">👨‍⚕️ Ustoz: Yangi mustaqil ish vazifasi qo‘shish</b>
        <textarea id="pmt-new-ind-txt" class="pmt-inp" rows="2" placeholder="Yangi vazifa yoki savol matnini yozing..."></textarea>
        <button class="pmt-btn-emerald" id="pmt-add-ind-btn" style="margin-top:8px;padding:10px;">➕ Vazifa qo‘shish</button>
      </div>
    ` : '';

    const tasksHtml = tasks.length ? tasks.map((tk, i) => {
      const key = `${topic.id}:${tk.id}`;
      const sub = progress.indSubmissions[key];
      const badge = sub
        ? (sub.grade != null ? `<span class="pmt-status done">✅ Baho: ${sub.grade}/${ind.maxPoints || 10}</span>` : `<span class="pmt-status open">⏳ Topshirilgan</span>`)
        : `<span class="pmt-status lock">Topshirilmagan</span>`;

      return `
        <div class="pmt-task-card ${sub ? 'submitted' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <b style="font-size:13.5px;">${i + 1}-vazifa</b>
            <div style="display:flex;align-items:center;gap:6px;">
              ${badge}
              ${isStaff ? `<button class="pmt-chip" style="padding:3px 8px;color:var(--danger);" data-del-ind="${tk.id}">🗑️</button>` : ''}
            </div>
          </div>
          <p style="font-size:13px;line-height:1.45;margin-bottom:10px;">${escapeHtml(tk.text)}</p>

          ${sub ? `
            <div style="background:var(--card);border:1px solid var(--border);border-radius:12px;padding:9px 11px;font-size:12px;margin-bottom:8px;">
              <b>Sizning javobingiz:</b> ${escapeHtml(sub.answerText || '—')}
              ${sub.fileName ? `<div style="color:var(--primary);margin-top:3px;">📎 ${escapeHtml(sub.fileName)}</div>` : ''}
              <div style="font-size:10.5px;color:var(--muted);margin-top:3px;">Yuborildi: ${escapeHtml(sub.submittedAt || '')}</div>
            </div>
          ` : ''}

          <textarea class="pmt-inp" id="pmt-ans-${tk.id}" rows="2" placeholder="Javobingizni yozing...">${escapeHtml(sub ? sub.answerText : '')}</textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <input type="file" id="pmt-file-${tk.id}" accept=".pdf,.doc,.docx,image/*" style="font-size:11.5px;max-width:200px;">
            <button class="pmt-admin-btn" data-submit-ind="${tk.id}">${sub ? '🔄 Yangilash' : '📤 Topshirish'}</button>
          </div>
        </div>
      `;
    }).join('') : `<div style="font-size:13px;color:var(--muted);text-align:center;padding:18px;">Ustoz hali mustaqil ish vazifasi qo‘shmagan.</div>`;

    body.innerHTML = `
      ${teacherFormHtml}
      <div class="pmt-box">
        <h4 style="margin-top:0;">📝 ${escapeHtml(ind.title)}</h4>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px;">
          ⏰ Muddat: <b>${escapeHtml(ind.deadline || 'Keyingi darsgacha')}</b> • 🏆 Maksimal ball: <b>${ind.maxPoints || 10}</b>
        </div>
        ${tasksHtml}
      </div>
    `;

    if (isStaff) {
      const addBtn = body.querySelector('#pmt-add-ind-btn');
      if (addBtn) addBtn.onclick = () => {
        const txt = (body.querySelector('#pmt-new-ind-txt').value || '').trim();
        if (!txt) return notify('⚠️ Vazifa matnini kiriting!');
        ind.tasks.push({ id: 'ind_' + Date.now(), text: txt });
        saveTopicsLocal();
        renderIndependentTab(topic, body);
        notify('✅ Yangi mustaqil ish vazifasi qo‘shildi!');
      };
      body.querySelectorAll('[data-del-ind]').forEach(btn => {
        btn.onclick = () => {
          ind.tasks = ind.tasks.filter(x => x.id !== btn.getAttribute('data-del-ind'));
          saveTopicsLocal();
          renderIndependentTab(topic, body);
          notify('🗑️ Vazifa o‘chirildi');
        };
      });
    }

    body.querySelectorAll('[data-submit-ind]').forEach(btn => {
      btn.onclick = () => {
        const tkId = btn.getAttribute('data-submit-ind');
        const ans = (body.querySelector(`#pmt-ans-${tkId}`)?.value || '').trim();
        const fileInp = body.querySelector(`#pmt-file-${tkId}`);
        const fileName = fileInp && fileInp.files && fileInp.files[0] ? fileInp.files[0].name : '';
        if (!ans && !fileName) return notify('⚠️ Javob yozing yoki fayl biriktiring!');
        const key = `${topic.id}:${tkId}`;
        progress.indSubmissions[key] = {
          answerText: ans,
          fileName: fileName || (progress.indSubmissions[key]?.fileName || ''),
          submittedAt: new Date().toLocaleString('uz-UZ'),
          grade: null
        };
        saveProgressLocal();
        renderIndependentTab(topic, body);
        notify('✅ Mustaqil ish ustozga yuborildi!');
      };
    });
  }

  /* ----- VIDEO & 3D ----- */
  function renderMediaTab(topic, body) {
    body.innerHTML = `
      <div class="pmt-box">
        <h4>🎬 Mavzu bo‘yicha Ustoz Videolari</h4>
        <p style="font-size:12.5px;color:var(--muted);margin-bottom:12px;">${escapeHtml(topic.linkedVideoTitle || 'Ushbu mavzuga biriktirilgan video darslar')}</p>
        <button class="pmt-btn-primary" id="pmt-open-video">▶️ Video darslarni ochish →</button>
      </div>
      <div class="pmt-box">
        <h4>🧊 Mavzuga biriktirilgan 3D maket</h4>
        <p style="font-size:12.5px;color:var(--muted);margin-bottom:12px;">
          ${topic.linked3DModelId ? `Model: <b>${escapeHtml(topic.linked3DModelId)}</b>` : '3D Atlasda ko‘rish'}
        </p>
        <button class="pmt-btn-outline" id="pmt-open-3d">🧊 3D Atlasda ochish →</button>
      </div>
    `;

    body.querySelector('#pmt-open-video').onclick = () => {
      closeTopicOverlay();
      if (window.PM_VIDEO_LIB && typeof window.PM_VIDEO_LIB.open === 'function') {
        window.PM_VIDEO_LIB.open({ module: 'videos', topicId: topic.id });
      } else emit('pm:openModule', { module: 'videos', topicId: topic.id });
    };
    body.querySelector('#pmt-open-3d').onclick = () => {
      closeTopicOverlay();
      if (window.PM_ATLAS_3D && typeof window.PM_ATLAS_3D.openModel === 'function') {
        window.PM_ATLAS_3D.openModel(topic.linked3DModelId || 'thrombosis');
      } else emit('pm:openModule', { module: 'atlas', modelId: topic.linked3DModelId });
    };
  }

  function handleStartQuiz(topicId) {
    if (!progress.theoryDone.includes(topicId) && !isTestMode() && !hasRolePermission('manage_topics')) {
      notify('📖 Avval nazariyani o‘qib tugating, so‘ng test ochiladi!');
      return openTopicOverlay(topicId, 'theory');
    }
    if (window.PM_QUIZ && typeof window.PM_QUIZ.openTopicQuiz === 'function') {
      window.PM_QUIZ.openTopicQuiz(topicId);
    } else emit('pm:openModule', { module: 'quiz', topicId });
  }

  function markTheoryDone(topicId) {
    if (!progress.theoryDone.includes(topicId)) { progress.theoryDone.push(topicId); saveProgressLocal(); }
  }

  function recordTestScore(topicId, pct) {
    const num = Math.max(0, Math.min(100, Number(pct) || 0));
    if (num > (progress.passedTopics[topicId] || 0)) { progress.passedTopics[topicId] = num; saveProgressLocal(); }
    renderTopicsView();
  }

  function lockFloatingAI(locked, reason) {
    const s = getState();
    s.aiLocked = !!locked;
    emit('pm:examModeChanged', { active: !!locked, reason: reason || '' });
  }

  window.PM_TOPICS = {
    version: '3.1.0',
    init() { injectStyles(); loadLocalData(); renderTopicsView(); },
    render: renderTopicsView,
    openTopic: openTopicOverlay,
    closeTopic: closeTopicOverlay,
    getTopics: getSortedTopics,
    getTopicById(id) { return topicsList.find(t => t.id === id) || null; },
    addTopic(obj) {
      if (!obj || !obj.title) return null;
      const n = Object.assign({ id: 't_' + Date.now(), order: topicsList.length + 1, passScore: 70, teacherSupplements: [], independentStudy: { title: 'Mustaqil ish', deadline: 'Keyingi darsgacha', maxPoints: 10, tasks: [] }, cases: [], questionsCount: 6 }, obj);
      topicsList.push(n); saveTopicsLocal(); renderTopicsView(); return n;
    },
    addTeacherSupplement(topicId, sup) {
      const t = topicsList.find(x => x.id === topicId);
      if (!t) return false;
      if (!Array.isArray(t.teacherSupplements)) t.teacherSupplements = [];
      t.teacherSupplements.unshift(Object.assign({ id: 'sup_' + Date.now(), date: new Date().toISOString().slice(0, 10), teacherName: getUser().fullName || getUser().nick }, sup));
      saveTopicsLocal(); if (currentTopicId === topicId) renderTopicOverlay(); return true;
    },
    getProgress: () => progress,
    saveProgress: saveProgressLocal,
    isTopicUnlocked,
    markTheoryDone,
    recordTestScore,
    lockFloatingAI,
    registerExtension(name, fn) { extensions[name] = fn; }
  };

  window.addEventListener('pm:ready', () => window.PM_TOPICS.init());
  window.addEventListener('pm:tabChanged', e => { if (e?.detail?.tab === 'topics') window.PM_TOPICS.render(); });
  window.addEventListener('pm:openModule', e => {
    const d = e?.detail || {};
    if (d.module === 'topics') { d.topicId ? window.PM_TOPICS.openTopic(d.topicId, d.subTab || 'theory') : window.PM_TOPICS.render(); }
  });
  if (document.readyState !== 'loading') window.PM_TOPICS.init();
  else document.addEventListener('DOMContentLoaded', () => window.PM_TOPICS.init());
})(window, document);
