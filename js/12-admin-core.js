/* ==========================================================================
   PathoMaster v3.0 — Phase 10.1: Admin Core, 5-Tier RBAC, Data Layer & Shell
   File path: js/12-admin-core.js
   Exposes: window.PM_ADMIN
   Integrates with: PM_CONFIG, PM_BRAND, PM_ROLES, PM_DB, PM_STATE, PM_APP,
                    PM_AUTH, PM_PROFILE, PM_TOPICS, PM_QUIZ, PM_ATLAS_3D,
                    PM_MICRO_LAB, PM_VIDEO_LIB, PM_RELAX, PM_CHAT_AI
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'pm_v3_admin_store_v1';
  const SNAPSHOT_LIMIT = 25;

  /* ==================== 1. 5-TIER RBAC DEFINITIONS ==================== */
  const ROLES_META = {
    super_admin: {
      id: 'super_admin',
      label: 'Super Admin',
      short: 'Super Admin',
      icon: '👑',
      level: 5,
      desc: 'Barcha universitetlar, global nazorat, Kafedra mudiri va Nazoratchi admin tayinlash.'
    },
    enhanced_admin: {
      id: 'enhanced_admin',
      label: 'Kuchaytirilgan Admin',
      short: 'Kuchayt. Admin',
      icon: '⚡',
      level: 4,
      desc: 'Asosiy kontent (Oddiy/PRO), PRO to‘lov tasdiqlash, login/parol, Dam olish paneli, zaxira va yordamchi admin huquqlari.'
    },
    dept_head: {
      id: 'dept_head',
      label: 'Kafedra Mudiri',
      short: 'Kafedra Mudiri',
      icon: '🏛️',
      level: 3,
      desc: 'O‘z kafedrasida o‘qituvchilarni qo‘shish va nazorat qilish (PRO to‘lovlarga aloqasi yo‘q).'
    },
    supervisor_admin: {
      id: 'supervisor_admin',
      label: 'Nazoratchi Admin',
      short: 'Nazoratchi',
      icon: '🛡️',
      level: 3,
      desc: 'Davomat (NB), baholar nazorati, chat moderatsiyasi, kurs/guruh o‘zgartirish so‘rovlarini tasdiqlash.'
    },
    teacher: {
      id: 'teacher',
      label: 'Oddiy O‘qituvchi',
      short: 'O‘qituvchi',
      icon: '👨‍⚕️',
      level: 2,
      desc: 'Faqat o‘ziga biriktirilgan guruhlar jurnali (NB, baho), qo‘shimcha material va mustaqil ish.'
    },
    student: {
      id: 'student',
      label: 'Talaba',
      short: 'Talaba',
      icon: '🎓',
      level: 1,
      desc: 'O‘quvchi hisobi.'
    }
  };

  /* Granular permissions — dynamically customizable per staff member */
  const PERMISSIONS_CATALOG = [
    { key: 'manage_universities',   label: 'Universitetlar qo‘shish va tahrirlash' },
    { key: 'appoint_dept_leaders',  label: 'Kafedra mudiri va Nazoratchi admin tayinlash' },
    { key: 'manage_teachers',       label: 'O‘qituvchilarni qo‘shish va guruhga biriktirish' },
    { key: 'grant_helper_perms',    label: 'Yordamchi adminlarga huquq berish/o‘zgartirish' },
    { key: 'manage_core_content',   label: 'Asosiy kontent (Mavzu, 3D, Video, Test — Oddiy/PRO)' },
    { key: 'manage_pro_payments',   label: 'Cabani uslubida PRO to‘lovlarni tasdiqlash' },
    { key: 'manage_faculties',      label: 'Fakultetlar va dinamik baholash foizlari (70/30...)' },
    { key: 'monitor_all_journals',  label: 'Barcha guruhlar davomat (NB) va baholar nazorati' },
    { key: 'manage_own_groups',     label: 'Biriktirilgan guruhlar jurnali va qo‘shimcha material' },
    { key: 'approve_group_requests',label: 'Kurs / guruh o‘zgartirish so‘rovlarini tasdiqlash' },
    { key: 'moderate_chat',         label: 'Chat moderatsiyasi (xabar o‘chirish, bloklash)' },
    { key: 'manage_credentials',    label: 'Xodim va talaba login/parollarini nazorat qilish' },
    { key: 'manage_branding',       label: 'Universitet nomi, logo va ranglarni almashtirish' },
    { key: 'manage_relax_panel',    label: 'Dam olish paneli (fon, musiqa, taymer, matn) tahriri' },
    { key: 'manage_backups',        label: 'Zaxira nusxa (Snapshot Backup / Restore)' }
  ];

  const DEFAULT_ROLE_PERMS = {
    super_admin: PERMISSIONS_CATALOG.map(p => p.key),
    enhanced_admin: [
      'manage_teachers',
      'grant_helper_perms',
      'manage_core_content',
      'manage_pro_payments',
      'manage_faculties',
      'monitor_all_journals',
      'approve_group_requests',
      'moderate_chat',
      'manage_credentials',
      'manage_branding',
      'manage_relax_panel',
      'manage_backups'
    ],
    dept_head: [
      'manage_teachers',
      'monitor_all_journals'
      // Explicitly NO manage_pro_payments, NO manage_credentials, NO grant_helper_perms
    ],
    supervisor_admin: [
      'monitor_all_journals',
      'approve_group_requests',
      'moderate_chat'
    ],
    teacher: [
      'manage_own_groups'
    ],
    student: []
  };

  /* ==================== 2. DEFAULT SEED DATA (OFFLINE + SUPABASE READY) ==================== */
  function buildDefaultStore() {
    const now = new Date().toISOString();
    return {
      activeUniversityId: 'uni_samdtu',
      universities: [
        {
          id: 'uni_samdtu',
          name: 'Samarqand davlat tibbiyot universiteti',
          shortName: 'SamDTU',
          department: 'Patologik anatomiya kafedrasi',
          city: 'Samarqand',
          primaryColor: '#2563EB',
          accentColor: '#7C3AED',
          logoSvg: '',
          logoUrl: '',
          deptHeadId: 'stf_mudir',
          supervisorId: 'stf_nazorat',
          active: true,
          createdAt: now
        }
      ],
      faculties: [
        {
          id: 'fac_stom',
          universityId: 'uni_samdtu',
          name: 'Stomatologiya',
          nbLimit: 6,
          passScore: 60,
          semesters: [
            {
              semester: 1,
              label: '1-semestr (Umumiy patologiya)',
              components: [
                { id: 'c_cur', name: 'Joriy nazorat', weight: 70, color: '#10B981' },
                { id: 'c_fin', name: 'Yakuniy nazorat', weight: 30, color: '#F59E0B' }
              ]
            },
            {
              semester: 2,
              label: '2-semestr (Xususiy patologiya)',
              components: [
                { id: 'c_cur', name: 'Joriy + Amaliy', weight: 50, color: '#10B981' },
                { id: 'c_mid', name: 'Oraliq nazorat', weight: 20, color: '#3B82F6' },
                { id: 'c_fin', name: 'Yakuniy imtihon', weight: 30, color: '#F59E0B' }
              ]
            }
          ]
        },
        {
          id: 'fac_dav',
          universityId: 'uni_samdtu',
          name: 'Davolash ishi',
          nbLimit: 6,
          passScore: 60,
          semesters: [
            {
              semester: 1,
              label: '1-semestr',
              components: [
                { id: 'c_cur', name: 'Joriy baholar', weight: 40, color: '#10B981' },
                { id: 'c_mid', name: 'Oraliq nazorat', weight: 20, color: '#3B82F6' },
                { id: 'c_fin', name: 'Yakuniy nazorat', weight: 40, color: '#F59E0B' }
              ]
            }
          ]
        },
        {
          id: 'fac_ped',
          universityId: 'uni_samdtu',
          name: 'Pediatriya',
          nbLimit: 6,
          passScore: 60,
          semesters: [
            {
              semester: 1,
              label: '1-semestr',
              components: [
                { id: 'c_cur', name: 'Joriy nazorat', weight: 70, color: '#10B981' },
                { id: 'c_fin', name: 'Yakuniy nazorat', weight: 30, color: '#F59E0B' }
              ]
            }
          ]
        }
      ],
      staff: [
        {
          id: 'stf_super',
          universityId: 'uni_samdtu',
          fullName: 'Dilmurod Xamroqulov',
          login: 'superadmin',
          password: 'pm@super2026',
          role: 'super_admin',
          assignedGroups: ['*'],
          customPerms: {},
          active: true,
          createdAt: now
        },
        {
          id: 'stf_enhanced',
          universityId: 'uni_samdtu',
          fullName: 'Boshqaruvchi Kontent Admin',
          login: 'admin_pro',
          password: 'pm@admin2026',
          role: 'enhanced_admin',
          assignedGroups: ['*'],
          customPerms: {},
          active: true,
          createdAt: now
        },
        {
          id: 'stf_mudir',
          universityId: 'uni_samdtu',
          fullName: 'Prof. S. Rustamov',
          login: 'mudir_samdtu',
          password: 'pm@mudir2026',
          role: 'dept_head',
          assignedGroups: ['*'],
          customPerms: {},
          active: true,
          createdAt: now
        },
        {
          id: 'stf_nazorat',
          universityId: 'uni_samdtu',
          fullName: 'Dots. M. Qodirova',
          login: 'nazorat_samdtu',
          password: 'pm@nazorat2026',
          role: 'supervisor_admin',
          assignedGroups: ['*'],
          customPerms: {},
          active: true,
          createdAt: now
        },
        {
          id: 'stf_teacher1',
          universityId: 'uni_samdtu',
          fullName: 'Ass. A. Karimov',
          login: 'ustoz_karimov',
          password: 'pm@ustoz2026',
          role: 'teacher',
          assignedGroups: ['210', '211'],
          customPerms: {},
          active: true,
          createdAt: now
        }
      ],
      students: [
        {
          id: 'stu_dilmurod',
          universityId: 'uni_samdtu',
          fullName: 'Xamroqulov Dilmurod Mardonqul o‘g‘li',
          nick: 'Dr_Dilmurod',
          login: 'Dr_Dilmurod',
          password: 'student123',
          facultyId: 'fac_stom',
          facultyName: 'Stomatologiya',
          course: '2',
          groupNum: '210',
          isPro: false,
          proUntil: null,
          nbCount: 0,
          grades: { c_cur: 86, c_mid: 84, c_fin: 82 },
          xp: 145,
          mutedChat: false,
          blocked: false
        },
        {
          id: 'stu_aziza',
          universityId: 'uni_samdtu',
          fullName: 'Karimova Aziza Shavkat qizi',
          nick: 'Med_Aziza',
          login: 'Med_Aziza',
          password: 'student123',
          facultyId: 'fac_stom',
          facultyName: 'Stomatologiya',
          course: '2',
          groupNum: '210',
          isPro: true,
          proUntil: '2027-06-01',
          nbCount: 1,
          grades: { c_cur: 91, c_mid: 89, c_fin: 88 },
          xp: 410,
          mutedChat: false,
          blocked: false
        },
        {
          id: 'stu_jasur',
          universityId: 'uni_samdtu',
          fullName: 'Tursunov Jasur Alisher o‘g‘li',
          nick: 'Stom_Jasur',
          login: 'Stom_Jasur',
          password: 'student123',
          facultyId: 'fac_stom',
          facultyName: 'Stomatologiya',
          course: '2',
          groupNum: '211',
          isPro: false,
          proUntil: null,
          nbCount: 2,
          grades: { c_cur: 74, c_mid: 70, c_fin: 72 },
          xp: 215,
          mutedChat: false,
          blocked: false
        }
      ],
      paymentConfig: {
        cardNumber: '9860 1201 4488 7721',
        cardHolder: 'PATHOMASTER EDU',
        bankName: 'Humo / Uzcard',
        qrHint: 'To‘lov izohiga nikneymingizni yozing',
        plans: [
          { id: 'pro_1m', label: '1 oylik PRO', price: '19 000 so‘m', days: 30 },
          { id: 'pro_3m', label: '3 oylik PRO', price: '49 000 so‘m', days: 90 },
          { id: 'pro_sem', label: 'Semestr PRO (6 oy)', price: '85 000 so‘m', days: 180 }
        ]
      },
      proRequests: [
        {
          id: 'pay_demo_1',
          universityId: 'uni_samdtu',
          studentId: 'stu_jasur',
          studentName: 'Tursunov Jasur Alisher o‘g‘li',
          studentNick: 'Stom_Jasur',
          groupNum: '211',
          planId: 'pro_1m',
          planLabel: '1 oylik PRO',
          amount: '19 000 so‘m',
          note: 'Click orqali o‘tkazdim, chek biriktirildi.',
          receiptName: 'click_chek_211.png',
          receiptData: '',
          status: 'pending',
          rejectReason: '',
          reviewedBy: '',
          createdAt: now
        }
      ],
      groupRequests: [
        {
          id: 'greq_demo_1',
          universityId: 'uni_samdtu',
          studentId: 'stu_jasur',
          studentName: 'Tursunov Jasur',
          studentNick: 'Stom_Jasur',
          fromCourse: '2',
          fromGroup: '211',
          toCourse: '2',
          toGroup: '210',
          reason: 'Dekanat buyrug‘i bilan 210-guruhga o‘tdim.',
          status: 'pending',
          createdAt: now
        }
      ],
      teacherExtras: [
        {
          id: 'tex_1',
          universityId: 'uni_samdtu',
          teacherId: 'stf_teacher1',
          teacherName: 'Ass. A. Karimov',
          groupNum: '210',
          topicTitle: '1-mavzu: Distrofiya',
          type: 'mustaqil_ish',
          title: 'Sudan III va Kongo qizil taqqoslama jadvali',
          content: 'Keyingi amaliy mashg‘ulotgacha 6 ta bo‘yoq bo‘yicha jadvalni daftarga chizib keling.',
          fileName: 'boyoqlar_jadval.pdf',
          createdAt: now
        }
      ],
      relaxConfig: {
        breathingPatterns: [
          { id: 'br_444', name: '4-4-4 Kvadrat nafas', inhale: 4, hold: 4, exhale: 4, tip: 'Nafas oling, 4 soniya ushlab turing va sekin chiqaring.' },
          { id: 'br_478', name: '4-7-8 Chuqur tinchlanish', inhale: 4, hold: 7, exhale: 8, tip: 'Imtihondan oldingi hayajonni tushirish uchun ideal.' }
        ],
        backgrounds: [
          { id: 'bg_forest', name: 'Sokin o‘rmon', css: 'linear-gradient(160deg, #064E3B 0%, #0F766E 50%, #042F2E 100%)', imgUrl: '' },
          { id: 'bg_ocean', name: 'Tungi dengiz', css: 'linear-gradient(160deg, #0C4A6E 0%, #1E3A8A 55%, #0F172A 100%)', imgUrl: '' },
          { id: 'bg_aurora', name: 'Shimoliy yog‘du', css: 'linear-gradient(160deg, #312E81 0%, #6D28D9 55%, #0F172A 100%)', imgUrl: '' }
        ],
        sounds: [
          { id: 'snd_rain', name: 'Mayin yomg‘ir', url: '', durationMin: 5, active: true },
          { id: 'snd_piano', name: 'Sokin fortepiano', url: '', durationMin: 10, active: true },
          { id: 'snd_wave', name: 'Dengiz shovqini', url: '', durationMin: 5, active: true }
        ],
        timers: [1, 2, 5, 10],
        showTipsDefault: true
      },
      snapshots: [],
      auditLogs: [
        {
          id: 'log_init',
          at: now,
          actor: 'Tizim',
          role: 'super_admin',
          action: 'PathoMaster v3.0 Admin tizimi ishga tushirildi'
        }
      ]
    };
  }

  /* ==================== 3. INTERNAL STATE & SECTION REGISTRY ==================== */
  let store = null;
  let sections = [];
  let activeSectionId = 'overview';
  let isOpen = false;
  let previewRole = null; // Allows Super Admin / Dev testing across all 5 roles
  let overlayEl = null;
  let modalEl = null;
  let toastEl = null;

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = buildDefaultStore();
        store = Object.assign(def, parsed);
        if (!Array.isArray(store.snapshots)) store.snapshots = [];
        if (!Array.isArray(store.auditLogs)) store.auditLogs = [];
        if (!store.paymentConfig) store.paymentConfig = def.paymentConfig;
        if (!store.relaxConfig) store.relaxConfig = def.relaxConfig;
        return store;
      }
    } catch (e) {
      console.warn('[PM_ADMIN] localStorage parse fallback:', e);
    }
    store = buildDefaultStore();
    saveStore(false);
    return store;
  }

  function saveStore(syncCloud = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {
      console.warn('[PM_ADMIN] localStorage quota warning:', e);
    }
    if (syncCloud) {
      syncToSupabase();
    }
  }

  async function syncToSupabase() {
    try {
      if (global.PM_DB && typeof global.PM_DB.saveAdminState === 'function') {
        await global.PM_DB.saveAdminState(store);
      } else if (global.PM_DB && global.PM_DB.client) {
        const uniId = store.activeUniversityId || 'uni_samdtu';
        await global.PM_DB.client
          .from('admin_settings')
          .upsert({ id: uniId, payload: store, updated_at: new Date().toISOString() })
          .select();
      }
    } catch (e) {
      // Silent fallback to localStorage
    }
  }

  async function pullFromSupabase() {
    try {
      if (global.PM_DB && typeof global.PM_DB.loadAdminState === 'function') {
        const remote = await global.PM_DB.loadAdminState();
        if (remote && typeof remote === 'object') {
          store = Object.assign(buildDefaultStore(), remote);
          saveStore(false);
          if (isOpen) renderAll();
        }
      }
    } catch (e) {
      // Offline mode continues smoothly
    }
  }

  /* ==================== 4. USER & PERMISSION RESOLUTION ==================== */
  function getCurrentActor() {
    const appUser = (global.PM_STATE && global.PM_STATE.user) ||
                    (global.PM_AUTH && typeof global.PM_AUTH.getUser === 'function' && global.PM_AUTH.getUser()) ||
                    null;

    // Resolve role from preview switcher or appUser
    let role = previewRole ||
      (appUser && (appUser.role || (appUser.isStaff ? 'enhanced_admin' : 'student'))) ||
      'super_admin';

    if (!ROLES_META[role]) role = 'student';

    const staffMatch = (store.staff || []).find(s =>
      (appUser && s.login && appUser.login && s.login.toLowerCase() === appUser.login.toLowerCase()) ||
      s.role === role
    );

    return {
      id: (appUser && appUser.id) || (staffMatch && staffMatch.id) || 'stf_active',
      fullName: (appUser && (appUser.fullName || appUser.name)) || (staffMatch && staffMatch.fullName) || 'Xodim',
      nick: (appUser && appUser.nick) || (staffMatch && staffMatch.login) || 'Admin',
      role: role,
      universityId: (appUser && appUser.universityId) || (staffMatch && staffMatch.universityId) || store.activeUniversityId,
      assignedGroups: (appUser && appUser.assignedGroups) || (staffMatch && staffMatch.assignedGroups) || ['210'],
      customPerms: (staffMatch && staffMatch.customPerms) || {}
    };
  }

  function hasPerm(permKey, actorOverride) {
    const actor = actorOverride || getCurrentActor();
    if (!actor || actor.role === 'student') return false;
    if (actor.role === 'super_admin') return true;
    // Dept head is strictly blocked from PRO payments unless super_admin explicitly overrides
    if (actor.role === 'dept_head' && permKey === 'manage_pro_payments') return false;

    if (actor.customPerms && typeof actor.customPerms[permKey] === 'boolean') {
      return actor.customPerms[permKey];
    }
    const base = DEFAULT_ROLE_PERMS[actor.role] || [];
    return base.includes(permKey);
  }

  function isStaffUser() {
    const actor = getCurrentActor();
    return actor && actor.role !== 'student';
  }

  /* ==================== 5. SNAPSHOTS & AUDIT LOGGING ==================== */
  function logAudit(action, details) {
    const actor = getCurrentActor();
    store.auditLogs.unshift({
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      at: new Date().toISOString(),
      actor: actor.fullName,
      role: actor.role,
      action: action,
      details: details || ''
    });
    if (store.auditLogs.length > 80) store.auditLogs.length = 80;
    saveStore();
  }

  function createSnapshot(reason) {
    const actor = getCurrentActor();
    const copy = JSON.parse(JSON.stringify({
      universities: store.universities,
      faculties: store.faculties,
      staff: store.staff,
      students: store.students,
      paymentConfig: store.paymentConfig,
      teacherExtras: store.teacherExtras,
      relaxConfig: store.relaxConfig
    }));
    store.snapshots.unshift({
      id: 'snap_' + Date.now(),
      at: new Date().toISOString(),
      by: actor.fullName,
      role: actor.role,
      reason: reason || 'Avtomatik zaxira',
      data: copy
    });
    if (store.snapshots.length > SNAPSHOT_LIMIT) {
      store.snapshots.length = SNAPSHOT_LIMIT;
    }
    saveStore();
  }

  function restoreSnapshot(snapId) {
    const snap = (store.snapshots || []).find(s => s.id === snapId);
    if (!snap || !snap.data) return false;
    createSnapshot('Tiklashdan oldingi avtomatik zaxira');
    Object.assign(store, JSON.parse(JSON.stringify(snap.data)));
    logAudit('Zaxira nusxa tiklandi', snap.reason);
    saveStore();
    broadcastBrandAndConfig();
    if (isOpen) renderAll();
    return true;
  }

  /* ==================== 6. EVENT BUS & APP SYNC ==================== */
  function emitEvent(name, detail) {
    try {
      global.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
      document.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
    } catch (e) {}
  }

  function broadcastBrandAndConfig() {
    const uni = getActiveUniversity();
    if (!uni) return;
    if (global.PM_BRAND) {
      global.PM_BRAND.universityName = uni.name;
      global.PM_BRAND.shortName = uni.shortName;
      global.PM_BRAND.department = uni.department;
      global.PM_BRAND.primaryColor = uni.primaryColor;
      global.PM_BRAND.accentColor = uni.accentColor;
      if (uni.logoUrl) global.PM_BRAND.logoUrl = uni.logoUrl;
      if (uni.logoSvg) global.PM_BRAND.logoSvg = uni.logoSvg;
      if (typeof global.PM_BRAND.apply === 'function') global.PM_BRAND.apply();
    }
    if (uni.primaryColor) {
      document.documentElement.style.setProperty('--primary', uni.primaryColor);
      document.documentElement.style.setProperty('--pm-primary', uni.primaryColor);
    }
    if (uni.accentColor) {
      document.documentElement.style.setProperty('--accent', uni.accentColor);
      document.documentElement.style.setProperty('--pm-accent', uni.accentColor);
    }
    emitEvent('pm:brandChanged', { university: uni });
  }

  function getActiveUniversity() {
    return (store.universities || []).find(u => u.id === store.activeUniversityId) || store.universities[0];
  }

  /* ==================== 7. UI UTILITIES (SHARED BY 10.2–10.5) ==================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${dd}.${mm}.${d.getFullYear()} ${hh}:${mi}`;
    } catch (e) {
      return String(iso);
    }
  }

  function toast(msg) {
    if (global.PM_APP && typeof global.PM_APP.toast === 'function') {
      global.PM_APP.toast(msg);
      return;
    }
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pma-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.style.display = 'block';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.display = 'none'; }, 3100);
  }

  function openModal(title, bodyHtml) {
    ensureModalRoot();
    modalEl.innerHTML = `
      <div class="pma-modal" onclick="event.stopPropagation()">
        <div class="pma-modal-head">
          <h3>${title}</h3>
          <button class="pma-close-btn" type="button" onclick="PM_ADMIN.ui.closeModal()">✕</button>
        </div>
        <div class="pma-modal-body">${bodyHtml}</div>
      </div>
    `;
    modalEl.classList.add('open');
  }

  function closeModal() {
    if (modalEl) modalEl.classList.remove('open');
  }

  function roleBadge(roleId) {
    const r = ROLES_META[roleId] || ROLES_META.student;
    return `<span class="pma-role-pill pma-role-${r.id}">${r.icon} ${escapeHtml(r.label)}</span>`;
  }

  /* ==================== 8. DOM SHELL & SECTION REGISTRY ==================== */
  function ensureOverlayRoot() {
    if (overlayEl) return overlayEl;
    const host = document.getElementById('pm-overlays-root') || document.body;
    overlayEl = document.createElement('div');
    overlayEl.id = 'pm-admin-overlay';
    overlayEl.className = 'pma-overlay';
    host.appendChild(overlayEl);
    return overlayEl;
  }

  function ensureModalRoot() {
    if (modalEl) return modalEl;
    const host = document.getElementById('pm-modals-root') || document.body;
    modalEl = document.createElement('div');
    modalEl.id = 'pm-admin-modal-root';
    modalEl.className = 'pma-modal-backdrop';
    modalEl.addEventListener('click', closeModal);
    host.appendChild(modalEl);
    return modalEl;
  }

  function registerSection(def) {
    if (!def || !def.id) return;
    const idx = sections.findIndex(s => s.id === def.id);
    if (idx >= 0) sections[idx] = def;
    else sections.push(def);
    sections.sort((a, b) => (a.order || 50) - (b.order || 50));
    if (isOpen) renderAll();
  }

  function getVisibleSections() {
    const actor = getCurrentActor();
    return sections.filter(s => {
      if (typeof s.canAccess === 'function') return s.canAccess(actor, hasPerm);
      if (Array.isArray(s.perms) && s.perms.length) {
        return s.perms.some(p => hasPerm(p, actor));
      }
      return true;
    });
  }

  function open(sectionId) {
    ensureOverlayRoot();
    const visible = getVisibleSections();
    if (sectionId && visible.some(s => s.id === sectionId)) {
      activeSectionId = sectionId;
    } else if (!visible.some(s => s.id === activeSectionId)) {
      activeSectionId = (visible[0] && visible[0].id) || 'overview';
    }
    isOpen = true;
    overlayEl.classList.add('open');
    renderAll();
  }

  function close() {
    isOpen = false;
    if (overlayEl) overlayEl.classList.remove('open');
    closeModal();
  }

  function switchSection(sectionId) {
    activeSectionId = sectionId;
    renderAll();
  }

  function setPreviewRole(roleId) {
    if (!ROLES_META[roleId]) return;
    previewRole = roleId;
    const visible = getVisibleSections();
    if (!visible.some(s => s.id === activeSectionId)) {
      activeSectionId = (visible[0] && visible[0].id) || 'overview';
    }
    toast(`🎭 Ko‘rish rejimi: ${ROLES_META[roleId].label}`);
    renderAll();
  }

  function renderAll() {
    if (!overlayEl) return;
    const actor = getCurrentActor();
    const uni = getActiveUniversity();
    const visible = getVisibleSections();
    const curSec = visible.find(s => s.id === activeSectionId) || visible[0];
    if (curSec) activeSectionId = curSec.id;

    // Group nav items cleanly for desktop sidebar
    let lastGroup = '';
    const navHtml = visible.map(sec => {
      let grpHeader = '';
      if (sec.group && sec.group !== lastGroup) {
        lastGroup = sec.group;
        grpHeader = `<div class="pma-nav-group-label">${escapeHtml(sec.group)}</div>`;
      }
      const badgeVal = typeof sec.badge === 'function' ? sec.badge(store, actor) : 0;
      const badgeHtml = badgeVal > 0 ? `<span class="pma-nav-badge">${badgeVal}</span>` : '';
      return `
        ${grpHeader}
        <button type="button" class="pma-nav-btn ${sec.id === activeSectionId ? 'active' : ''}"
                onclick="PM_ADMIN.switchSection('${sec.id}')">
          <span class="pma-nav-ico">${sec.icon || '⚙️'}</span>
          <span>${escapeHtml(sec.label)}</span>
          ${badgeHtml}
        </button>
      `;
    }).join('');

    overlayEl.innerHTML = `
      <header class="pma-header">
        <div class="pma-header-left">
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.close()">← Ilovaga</button>
          <div class="pma-header-title">
            <h2>🛡️ PathoMaster Admin Kabineti</h2>
            <span>${escapeHtml(uni ? `${uni.shortName} • ${uni.department}` : 'Platforma boshqaruvi')}</span>
          </div>
        </div>
        <div class="pma-header-right">
          ${roleBadge(actor.role)}
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.toggleTheme()" title="Yorug‘/Tungi mavzu">🌓</button>
        </div>
      </header>
      <div class="pma-body">
        <aside class="pma-nav">${navHtml}</aside>
        <main class="pma-main">
          <div class="pma-container" id="pma-section-host"></div>
        </main>
      </div>
    `;

    const host = overlayEl.querySelector('#pma-section-host');
    if (curSec && typeof curSec.render === 'function') {
      try {
        curSec.render(host, store, actor);
      } catch (err) {
        host.innerHTML = `<div class="pma-card"><b>Xatolik:</b> ${escapeHtml(err.message)}</div>`;
      }
    }
  }

  function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }

  /* ==================== 9. BUILT-IN OVERVIEW SECTION (10.1) ==================== */
  registerSection({
    id: 'overview',
    order: 1,
    group: 'Asosiy',
    icon: '📊',
    label: 'Boshqaruv markazi',
    render: function (host, data, actor) {
      const roleMeta = ROLES_META[actor.role] || ROLES_META.teacher;
      const pendingPay = (data.proRequests || []).filter(r => r.status === 'pending').length;
      const pendingGrp = (data.groupRequests || []).filter(r => r.status === 'pending').length;
      const uniCount = (data.universities || []).length;
      const staffCount = (data.staff || []).length;
      const studentCount = (data.students || []).length;
      const snapCount = (data.snapshots || []).length;

      const roleSwitcherHtml = ['super_admin', 'enhanced_admin', 'dept_head', 'supervisor_admin', 'teacher'].map(rid => `
        <button type="button" class="pma-role-sw-btn ${actor.role === rid ? 'active' : ''}"
                onclick="PM_ADMIN.setPreviewRole('${rid}')">
          ${ROLES_META[rid].icon} ${ROLES_META[rid].short}
        </button>
      `).join('');

      const kpis = [];
      if (hasPerm('manage_universities', actor)) {
        kpis.push({ ico: '🏛️', bg: 'rgba(37,99,235,0.14)', val: uniCount, lbl: 'Universitetlar', target: 'org' });
      }
      if (hasPerm('manage_teachers', actor) || hasPerm('grant_helper_perms', actor)) {
        kpis.push({ ico: '👥', bg: 'rgba(124,58,237,0.14)', val: staffCount, lbl: 'Xodim va Adminlar', target: 'org' });
      }
      kpis.push({ ico: '🎓', bg: 'rgba(6,182,212,0.15)', val: studentCount, lbl: 'Talabalar', target: 'journal' });
      if (hasPerm('manage_pro_payments', actor)) {
        kpis.push({ ico: '💳', bg: 'rgba(245,158,11,0.16)', val: pendingPay, lbl: 'Kutilayotgan PRO to‘lov', target: 'pro_payments' });
      }
      if (hasPerm('approve_group_requests', actor)) {
        kpis.push({ ico: '📩', bg: 'rgba(239,68,68,0.14)', val: pendingGrp, lbl: 'Guruh so‘rovlari', target: 'journal' });
      }
      if (hasPerm('manage_backups', actor)) {
        kpis.push({ ico: '💾', bg: 'rgba(16,185,129,0.14)', val: snapCount, lbl: 'Zaxira nusxalar', target: 'system' });
      }

      const activePermsList = PERMISSIONS_CATALOG.filter(p => hasPerm(p.key, actor));

      host.innerHTML = `
        <div class="pma-hero">
          <div>
            <div style="font-size:11px; font-weight:800; opacity:0.85; margin-bottom:4px;">
              ${roleMeta.icon} FAOL LAVOZIM: ${escapeHtml(roleMeta.label.toUpperCase())}
            </div>
            <h3>Xush kelibsiz, ${escapeHtml(actor.fullName)}!</h3>
            <p>${escapeHtml(roleMeta.desc)}</p>
          </div>
          <div>
            <div style="font-size:10.5px; font-weight:800; opacity:0.82; margin-bottom:6px;">
              🎭 5 pog‘onali RBAC tezkor tekshiruv:
            </div>
            <div class="pma-role-switcher">${roleSwitcherHtml}</div>
          </div>
        </div>

        <div class="pma-kpi-grid">
          ${kpis.map(k => `
            <div class="pma-kpi" onclick="PM_ADMIN.openOrWarn('${k.target}')">
              <div class="pma-kpi-top">
                <div class="pma-kpi-ico" style="background:${k.bg};">${k.ico}</div>
                <span style="font-size:12px; color:var(--pma-muted); font-weight:800;">Ochish ›</span>
              </div>
              <div class="pma-kpi-val">${k.val}</div>
              <div class="pma-kpi-lbl">${escapeHtml(k.lbl)}</div>
            </div>
          `).join('')}
        </div>

        <div class="pma-grid-2">
          <div class="pma-card">
            <div class="pma-card-head">
              <h4>🔑 Sizning amaldagi huquqlaringiz (${activePermsList.length})</h4>
            </div>
            ${activePermsList.length
              ? activePermsList.map(p => `
                <div class="pma-list-item" style="padding:8px 11px;">
                  <span style="font-size:12.5px; font-weight:700;">✅ ${escapeHtml(p.label)}</span>
                </div>
              `).join('')
              : `<div class="pma-empty">Sizda faqat o‘qish huquqi mavjud.</div>`
            }
          </div>

          <div class="pma-card">
            <div class="pma-card-head">
              <h4>📜 Oxirgi harakatlar (Audit)</h4>
              ${hasPerm('manage_backups', actor)
                ? `<button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.createSnapshot('Qo‘lda olingan zaxira'); PM_ADMIN.ui.toast('💾 Zaxira nusxa yaratildi!'); PM_ADMIN.render();">💾 Snapshot</button>`
                : ''}
            </div>
            ${(data.auditLogs || []).slice(0, 7).map(log => `
              <div class="pma-list-item" style="padding:9px 11px;">
                <div class="pma-list-meta">
                  <b>${escapeHtml(log.action)}</b>
                  <small>${escapeHtml(log.actor)} • ${formatDate(log.at)}${log.details ? ' — ' + escapeHtml(log.details) : ''}</small>
                </div>
              </div>
            `).join('') || `<div class="pma-empty">Harakatlar tarixi bo‘sh.</div>`}
          </div>
        </div>
      `;
    }
  });

  function openOrWarn(targetId) {
    const visible = getVisibleSections();
    if (visible.some(s => s.id === targetId)) {
      switchSection(targetId);
    } else {
      toast('ℹ️ Ushbu modul 10.2–10.5 fayllari ulangach faollashadi yoki sizda ruxsat yo‘q.');
    }
  }

  /* ==================== 10. PROFILE ENTRY INJECTION & EVENT HOOKS ==================== */
  function injectProfileAdminCard() {
    const profView = document.getElementById('view-profile');
    if (!profView) return;
    const old = profView.querySelector('#pma-profile-entry');
    if (old) old.remove();

    const actor = getCurrentActor();
    const card = document.createElement('div');
    card.id = 'pma-profile-entry';
    card.className = 'pma-entry-card';

    if (actor.role !== 'student') {
      const r = ROLES_META[actor.role];
      card.innerHTML = `
        <div>
          <h4>🛡️ Admin Kabinetini ochish</h4>
          <p>${escapeHtml(r.icon + ' ' + r.label)} — boshqaruv, jurnal va sozlamalar</p>
        </div>
        <span class="pma-btn sm" style="background:#fff; color:#0F172A; border:none;">Ochish ›</span>
      `;
      card.onclick = () => open('overview');
    } else {
      card.style.background = 'linear-gradient(135deg, #D97706 0%, #F59E0B 100%)';
      card.innerHTML = `
        <div>
          <h4>👑 PathoMaster PRO ga o‘tish</h4>
          <p>To‘lov qilish va chek yuborish (Cabani uslubida)</p>
        </div>
        <span class="pma-btn sm" style="background:#fff; color:#92400E; border:none;">Ariza ›</span>
      `;
      card.onclick = () => {
        if (typeof global.PM_ADMIN.openStudentProModal === 'function') {
          global.PM_ADMIN.openStudentProModal();
        } else {
          toast('👑 PRO to‘lov oynasi 10.3-qismda ulanadi.');
        }
      };
    }
    profView.prepend(card);
  }

  function bindGlobalEvents() {
    const onOpenModule = function (e) {
      const d = (e && e.detail) || {};
      if (d.module === 'admin' || d.module === 'admin-panel') {
        open(d.tab || 'overview');
      } else if (d.module === 'pro-payment' && typeof global.PM_ADMIN.openStudentProModal === 'function') {
        global.PM_ADMIN.openStudentProModal();
      }
    };
    global.addEventListener('pm:openModule', onOpenModule);
    document.addEventListener('pm:openModule', onOpenModule);

    const onReady = function () {
      broadcastBrandAndConfig();
      injectProfileAdminCard();
      pullFromSupabase();
    };
    global.addEventListener('pm:ready', onReady);
    document.addEventListener('pm:ready', onReady);
    global.addEventListener('pm:userChanged', injectProfileAdminCard);
    global.addEventListener('pm:tabChanged', function (e) {
      if (e && e.detail && e.detail.tab === 'profile') injectProfileAdminCard();
    });
  }

  /* ==================== 11. PUBLIC API ==================== */
  loadStore();

  const PM_ADMIN = {
    version: '3.0.10',
    ROLES_META: ROLES_META,
    PERMISSIONS_CATALOG: PERMISSIONS_CATALOG,
    DEFAULT_ROLE_PERMS: DEFAULT_ROLE_PERMS,

    getStore: () => store,
    saveStore: saveStore,
    getActiveUniversity: getActiveUniversity,
    getCurrentActor: getCurrentActor,
    hasPerm: hasPerm,
    isStaffUser: isStaffUser,
    setPreviewRole: setPreviewRole,

    registerSection: registerSection,
    open: open,
    close: close,
    switchSection: switchSection,
    openOrWarn: openOrWarn,
    render: renderAll,
    toggleTheme: toggleTheme,

    logAudit: logAudit,
    createSnapshot: createSnapshot,
    restoreSnapshot: restoreSnapshot,
    broadcastBrandAndConfig: broadcastBrandAndConfig,
    emitEvent: emitEvent,
    injectProfileAdminCard: injectProfileAdminCard,

    ui: {
      escapeHtml: escapeHtml,
      formatDate: formatDate,
      toast: toast,
      openModal: openModal,
      closeModal: closeModal,
      roleBadge: roleBadge
    }
  };

  global.PM_ADMIN = PM_ADMIN;
  bindGlobalEvents();

  if (document.readyState !== 'loading') {
    setTimeout(injectProfileAdminCard, 120);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(injectProfileAdminCard, 120));
  }
})(window);
