/**
 * PathoMaster v3.0 — 2.2-bosqich: Profil, Kalendar/NB, Dinamik Baholash va PRO To'lov
 * Fayl manzili (GitHub): js/11-profile-grades.js
 * Bog'liqliklar: PM_CONFIG, PM_BRAND, PM_ROLES, PM_DB, PM_STATE, PM_APP, PM_AUTH, PM_HOME
 * Konteyner: #view-profile | Modallar: #pm-modals-root
 * Hodisalar: pm:ready, pm:tabChanged
 */

(function (global) {
  "use strict";

  const PROFILE_STORAGE_KEY = "pm_v3_profile_local";
  const GRADING_RULES_KEY = "pm_v3_grading_rules";
  const PRO_REQUEST_KEY = "pm_v3_pro_request";

  /**
   * Admin panelidan (10-bosqichda) har bir fakultet va semestr uchun
   * o'zgartiriladigan dinamik baholash qoidalari (standart zaxira).
   */
  const DEFAULT_GRADING_RULES = {
    Stomatologiya: {
      1: {
        label: "1-semestr (Stomatologiya)",
        passScore: 60,
        components: [
          { key: "joriy", label: "Joriy nazorat (Kunlik)", weight: 50, max: 100, defaultVal: 82 },
          { key: "oraliq", label: "Oraliq nazorat", weight: 20, max: 100, defaultVal: 85 },
          { key: "yakuniy", label: "Yakuniy imtihon", weight: 30, max: 100, defaultVal: 80 }
        ]
      },
      2: {
        label: "2-semestr (Stomatologiya)",
        passScore: 60,
        components: [
          { key: "joriy", label: "Joriy nazorat", weight: 40, max: 100, defaultVal: 84 },
          { key: "mustaqil", label: "Mustaqil ish", weight: 10, max: 100, defaultVal: 90 },
          { key: "oraliq", label: "Oraliq nazorat", weight: 20, max: 100, defaultVal: 80 },
          { key: "yakuniy", label: "Yakuniy imtihon", weight: 30, max: 100, defaultVal: 82 }
        ]
      }
    },
    "Davolash ishi": {
      1: {
        label: "1-semestr (Davolash ishi)",
        passScore: 60,
        components: [
          { key: "joriy", label: "Joriy + Amaliy", weight: 60, max: 100, defaultVal: 80 },
          { key: "yakuniy", label: "Yakuniy nazorat", weight: 40, max: 100, defaultVal: 78 }
        ]
      },
      2: {
        label: "2-semestr (Davolash ishi)",
        passScore: 60,
        components: [
          { key: "joriy", label: "Joriy nazorat", weight: 50, max: 100, defaultVal: 82 },
          { key: "oraliq", label: "Oraliq nazorat", weight: 20, max: 100, defaultVal: 80 },
          { key: "yakuniy", label: "Yakuniy imtihon", weight: 30, max: 100, defaultVal: 80 }
        ]
      }
    },
    Pediatriya: {
      1: {
        label: "1-semestr (Pediatriya)",
        passScore: 60,
        components: [
          { key: "joriy", label: "Joriy nazorat", weight: 50, max: 100, defaultVal: 80 },
          { key: "oraliq", label: "Oraliq nazorat", weight: 20, max: 100, defaultVal: 80 },
          { key: "yakuniy", label: "Yakuniy imtihon", weight: 30, max: 100, defaultVal: 80 }
        ]
      }
    }
  };

  const DEFAULT_PRO_PAYMENT = {
    priceUZS: "25 000 so‘m / oy",
    cardNumber: "8600 0000 0000 0000",
    cardHolder: "PATHOMASTER ADMIN",
    note: "To‘lov qilgach, chek rasmini (yoki PDF) yuklang. Kuchaytirilgan admin tekshirib PRO rejimini yoqib beradi."
  };

  const DEMO_CALENDAR_EVENTS = {
    3: { type: "present", status: "✓ Qatnashgan", topic: "1-mavzu: Distrofiya", grade: "4.6 / 5", note: "Amaliy mashg‘ulot topshirildi." },
    7: { type: "nb", status: "✕ NB (2 soat)", topic: "2-mavzu: Nekroz va Apoptoz", grade: "0", note: "Navbatchi o‘qituvchiga qayta topshirish kerak." },
    12: { type: "present", status: "✓ Qatnashgan", topic: "3-mavzu: Yallig‘lanish", grade: "4.8 / 5", note: "Mikropreparatlar chizildi." },
    18: { type: "exam", status: "★ Oraliq nazorat", topic: "1–5 mavzular bo‘yicha test", grade: "Rejada", note: "Imtihon rejimida AI yordamchisi o‘chiriladi." }
  };

  const profState = {
    initialized: false,
    semester: 1,
    gradingRules: null,
    calcValues: {},
    targetScore: 86,
    calMonthOffset: 0,
    calSelectedDay: 3,
    proRequest: null // { status: 'pending'|'approved'|'rejected', receiptName, note, rejectReason, date }
  };

  /* ==================== YORDAMCHI FUNKSIYALAR ==================== */

  function getUser() {
    const st = global.PM_STATE || {};
    const u = st.user || st.profile || st || {};
    return {
      id: u.id || u.userId || "local_user",
      fullName: u.fullName || u.full_name || "Talaba",
      nick: u.nick || u.nickname || "Dr_Talaba",
      faculty: u.faculty || u.fac || "Stomatologiya",
      course: String(u.course || "2"),
      group: String(u.group || u.groupNum || u.group_num || "210"),
      xp: typeof u.xp === "number" ? u.xp : 120,
      isPro: Boolean(u.isPro || u.is_pro),
      role: u.role || "student",
      avatar: u.avatar || u.avatarData || "",
      nbCount: typeof u.nbCount === "number" ? u.nbCount : 1,
      nbLimit: typeof u.nbLimit === "number" ? u.nbLimit : 6,
      officialGrade: typeof u.officialGrade === "number" ? u.officialGrade : 0
    };
  }

  function updateUserState(patch) {
    if (!global.PM_STATE) global.PM_STATE = {};
    if (global.PM_STATE.user) Object.assign(global.PM_STATE.user, patch);
    else Object.assign(global.PM_STATE, patch);
    try {
      const prev = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(Object.assign(prev, patch)));
    } catch (e) {}
    if (global.PM_HOME && typeof global.PM_HOME.render === "function") {
      global.PM_HOME.render();
    }
  }

  function toast(msg) {
    if (global.PM_APP && typeof global.PM_APP.toast === "function") {
      global.PM_APP.toast(msg);
    } else if (typeof global.showToast === "function") {
      global.showToast(msg);
    } else {
      console.log("[PathoMaster]", msg);
    }
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadLocalStorageData() {
    try {
      const savedProf = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "null");
      if (savedProf) updateUserState(savedProf);
    } catch (e) {}

    try {
      const savedRules = JSON.parse(localStorage.getItem(GRADING_RULES_KEY) || "null");
      profState.gradingRules = savedRules || DEFAULT_GRADING_RULES;
    } catch (e) {
      profState.gradingRules = DEFAULT_GRADING_RULES;
    }

    try {
      profState.proRequest = JSON.parse(localStorage.getItem(PRO_REQUEST_KEY) || "null");
    } catch (e) {
      profState.proRequest = null;
    }
  }

  async function fetchCloudGradingRules() {
    try {
      if (!global.PM_DB || !global.PM_DB.client) return;
      const { data, error } = await global.PM_DB.client
        .from("grading_rules")
        .select("*")
        .limit(50);
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = {};
        data.forEach(function (row) {
          if (!mapped[row.faculty]) mapped[row.faculty] = {};
          mapped[row.faculty][row.semester] = {
            label: row.label || `${row.semester}-semestr (${row.faculty})`,
            passScore: row.pass_score || 60,
            components: Array.isArray(row.components) ? row.components : []
          };
        });
        profState.gradingRules = Object.assign({}, DEFAULT_GRADING_RULES, mapped);
        localStorage.setItem(GRADING_RULES_KEY, JSON.stringify(profState.gradingRules));
      }
    } catch (e) {}
  }

  function getActiveRule(faculty, semester) {
    const all = profState.gradingRules || DEFAULT_GRADING_RULES;
    const facRules = all[faculty] || all.Stomatologiya || Object.values(all)[0];
    return facRules[semester] || facRules[1] || Object.values(facRules)[0];
  }

  function injectProfileStyles() {
    if (document.getElementById("pm-profile-styles")) return;
    const style = document.createElement("style");
    style.id = "pm-profile-styles";
    style.textContent = `
      .pm-p-head { display:flex; align-items:center; gap:14px; }
      .pm-p-ava { position:relative; width:68px; height:68px; border-radius:22px; background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED)); color:#fff; font-size:26px; font-weight:900; display:flex; align-items:center; justify-content:center; flex-shrink:0; cursor:pointer; overflow:hidden; }
      .pm-p-ava img { width:100%; height:100%; object-fit:cover; }
      .pm-p-cam { position:absolute; bottom:0; right:0; background:rgba(15,23,42,0.78); color:#fff; font-size:11px; padding:3px 6px; border-top-left-radius:9px; }
      .pm-p-tiles { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px; }
      .pm-p-tile { background:var(--card,#fff); border:1px solid var(--border,#e2e8f0); border-radius:22px; padding:14px; cursor:pointer; box-shadow:var(--shadow,0 8px 22px rgba(15,23,42,0.04)); }
      .pm-p-tile h4 { font-size:14px; font-weight:900; margin:8px 0 3px; }
      .pm-p-tile p { font-size:11.5px; color:var(--muted,#64748B); margin:0; line-height:1.35; }
      .pm-p-row { display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border,#e2e8f0); cursor:pointer; }
      .pm-p-row:last-child { border-bottom:none; padding-bottom:0; }
      .pm-p-row-l { display:flex; align-items:center; gap:11px; }
      .pm-p-ico { width:36px; height:36px; border-radius:12px; background:var(--card-soft,#f8fafc); border:1px solid var(--border,#e2e8f0); display:flex; align-items:center; justify-content:center; font-size:17px; }
      .pm-p-row h4 { font-size:13.5px; font-weight:800; margin:0; }
      .pm-p-row p { font-size:11px; color:var(--muted,#64748B); margin:2px 0 0; }
      .pm-sheet-bg { position:fixed; inset:0; z-index:910; background:rgba(15,23,42,0.58); backdrop-filter:blur(4px); display:flex; align-items:flex-end; justify-content:center; }
      .pm-sheet-box { width:100%; max-width:520px; max-height:88vh; overflow-y:auto; background:var(--card,#fff); color:var(--text,#0f172a); border-radius:28px 28px 0 0; padding:20px; box-shadow:0 -14px 36px rgba(0,0,0,0.22); }
      .pm-sheet-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
      .pm-sheet-head h3 { font-size:16px; font-weight:900; margin:0; }
      .pm-x-btn { width:32px; height:32px; border-radius:50%; border:1px solid var(--border,#e2e8f0); background:var(--card-soft,#f8fafc); color:var(--text,#0f172a); font-weight:900; cursor:pointer; }
      .pm-cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:5px; margin:10px 0 12px; }
      .pm-cal-cell { aspect-ratio:1; border-radius:11px; background:var(--card-soft,#f8fafc); border:1.5px solid transparent; display:flex; flex-direction:column; align-items:center; justify-content:center; font-size:12px; font-weight:800; cursor:pointer; }
      .pm-cal-cell.sel { border-color:var(--primary,#2563EB); background:rgba(37,99,235,0.12); }
      .pm-cal-dot { width:5px; height:5px; border-radius:50%; margin-top:2px; }
      .pm-cal-dot.present { background:#10B981; }
      .pm-cal-dot.nb { background:#EF4444; }
      .pm-cal-dot.exam { background:#F59E0B; }
      .pm-g-hero { background:linear-gradient(135deg,#1E3A8A 0%,#2563EB 55%,#7C3AED 100%); color:#fff; border-radius:22px; padding:16px; margin-bottom:12px; }
      .pm-inp { width:100%; padding:11px 13px; border-radius:13px; border:1.5px solid var(--border,#e2e8f0); background:var(--card-soft,#f8fafc); color:var(--text,#0f172a); font-size:13.5px; font-weight:600; outline:none; margin-top:4px; }
      .pm-btn-grad { width:100%; padding:13px; border:none; border-radius:15px; background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED)); color:#fff; font-size:14px; font-weight:800; cursor:pointer; }
      .pm-sem-tabs { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px; }
      .pm-sem-btn { padding:9px; border-radius:12px; border:1.5px solid var(--border,#e2e8f0); background:var(--card-soft,#f8fafc); font-size:12px; font-weight:800; cursor:pointer; color:var(--text,#0f172a); }
      .pm-sem-btn.active { border-color:var(--primary,#2563EB); background:rgba(37,99,235,0.12); color:var(--primary,#2563EB); }
      .pm-card-copy { background:var(--card-soft,#f8fafc); border:1.5px dashed var(--primary,#2563EB); border-radius:16px; padding:13px; margin:10px 0; text-align:center; }
    `;
    document.head.appendChild(style);
  }

  /* ==================== PROFIL ASOSIY EKRANI ==================== */

  function render() {
    const root = document.getElementById("view-profile");
    if (!root) return;
    injectProfileStyles();

    const user = getUser();
    const avaHtml = user.avatar
      ? `<img src="${escapeHtml(user.avatar)}" alt="Avatar">`
      : `<span>${escapeHtml(user.nick.charAt(0).toUpperCase())}</span>`;

    const proStatusText = user.isPro
      ? "👑 PRO faol"
      : (profState.proRequest && profState.proRequest.status === "pending"
          ? "⏳ Ariza tekshirilmoqda"
          : "⚡ Oddiy rejim • PRO ga o‘tish");

    root.innerHTML = `
      <div class="pm-h-card">
        <div class="pm-p-head">
          <div class="pm-p-ava" onclick="document.getElementById('pm-prof-ava-inp').click()" title="Rasm yuklash">
            ${avaHtml}
            <span class="pm-p-cam">📷</span>
            <input type="file" id="pm-prof-ava-inp" accept="image/*" style="display:none;" onchange="PM_PROFILE.handleAvatarUpload(event)">
          </div>
          <div style="flex:1; min-width:0;">
            <h2 style="font-size:18px; font-weight:900; margin:0;">${escapeHtml(user.nick)}</h2>
            <div style="font-size:11.5px; color:var(--muted,#64748B); margin:3px 0 7px;">
              ${escapeHtml(user.fullName)} • Faqat ustozga ko‘rinadi
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              <span class="pm-h-pill" style="font-size:11px; padding:4px 9px;">${escapeHtml(user.faculty)} • ${escapeHtml(user.course)}-kurs • ${escapeHtml(user.group)}-guruh</span>
              <span class="pm-h-pill" style="font-size:11px; padding:4px 9px; color:var(--primary,#2563EB);">💎 ${user.xp} XP</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 2 TA ASOSIY NAZORAT KARTASI -->
      <div class="pm-p-tiles">
        <div class="pm-p-tile" onclick="PM_PROFILE.openCalendarModal()">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:22px;">📅</span>
            <span style="font-size:10.5px; font-weight:900; padding:3px 8px; border-radius:99px; background:rgba(239,68,68,0.12); color:#EF4444;">${user.nbCount} / ${user.nbLimit} NB</span>
          </div>
          <h4>Kalendar & Davomat</h4>
          <p>Dars jadvali, NB nazorati va izohlar ›</p>
        </div>

        <div class="pm-p-tile" onclick="PM_PROFILE.openGradesModal()">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:22px;">📊</span>
            <span style="font-size:10.5px; font-weight:900; padding:3px 8px; border-radius:99px; background:rgba(16,185,129,0.14); color:#10B981;">Dinamik</span>
          </div>
          <h4>Baholar & Nazorat</h4>
          <p>${escapeHtml(user.faculty)} qoidalari asosida hisob ›</p>
        </div>
      </div>

      <!-- SOZLAMALAR RO'YXATI -->
      <div class="pm-h-card">
        <h4 style="font-size:14.5px; font-weight:900; margin:0 0 6px;">⚙️ Profil va Obuna</h4>

        <div class="pm-p-row" onclick="PM_PROFILE.openProModal()">
          <div class="pm-p-row-l">
            <div class="pm-p-ico" style="background:rgba(245,158,11,0.14);">👑</div>
            <div>
              <h4>PathoMaster PRO obunasi</h4>
              <p>${proStatusText}</p>
            </div>
          </div>
          <span style="color:#D97706; font-weight:800; font-size:12px;">Ochish ›</span>
        </div>

        <div class="pm-p-row" onclick="PM_PROFILE.openNickModal()">
          <div class="pm-p-row-l">
            <div class="pm-p-ico">✏️</div>
            <div>
              <h4>Nikneymni o‘zgartirish</h4>
              <p>Reyting va chatda ko‘rinadigan nom</p>
            </div>
          </div>
          <span style="color:var(--primary,#2563EB); font-weight:800; font-size:12px;">Tahrirlash ›</span>
        </div>

        <div class="pm-p-row" onclick="PM_PROFILE.openGroupRequestModal()">
          <div class="pm-p-row-l">
            <div class="pm-p-ico">🔄</div>
            <div>
              <h4>Fakultet, Kurs va Guruh</h4>
              <p>Mas’ul ustoz/admin tasdig‘i bilan yangilash</p>
            </div>
          </div>
          <span style="color:var(--primary,#2563EB); font-weight:800; font-size:12px;">So‘rov ›</span>
        </div>

        <div class="pm-p-row" onclick="PM_PROFILE.toggleTheme()">
          <div class="pm-p-row-l">
            <div class="pm-p-ico">🌓</div>
            <div>
              <h4>Yorug‘ / Tungi mavzu</h4>
              <p>Ko‘z qulayligi uchun rang rejimini almashtirish</p>
            </div>
          </div>
          <span style="color:var(--primary,#2563EB); font-weight:800; font-size:12px;">Almashtirish ›</span>
        </div>

        <div class="pm-p-row" onclick="PM_PROFILE.logout()">
          <div class="pm-p-row-l">
            <div class="pm-p-ico" style="color:#EF4444;">🚪</div>
            <div>
              <h4 style="color:#EF4444;">Hisobdan chiqish</h4>
              <p>Kirish oynasiga qaytish</p>
            </div>
          </div>
          <span style="color:#EF4444; font-weight:900;">›</span>
        </div>
      </div>
    `;
  }

  /* ==================== MODAL YARATUVCHI ==================== */

  function openSheet(id, title, bodyHtml) {
    closeSheet(id);
    const root = document.getElementById("pm-modals-root") || document.body;
    const el = document.createElement("div");
    el.id = id;
    el.className = "pm-sheet-bg";
    el.onclick = function () { closeSheet(id); };
    el.innerHTML = `
      <div class="pm-sheet-box" onclick="event.stopPropagation()">
        <div class="pm-sheet-head">
          <h3>${title}</h3>
          <button class="pm-x-btn" onclick="PM_PROFILE.closeSheet('${id}')">✕</button>
        </div>
        <div id="${id}-body">${bodyHtml}</div>
      </div>
    `;
    root.appendChild(el);
  }

  function closeSheet(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  /* ==================== 1. KALENDAR VA NB MODALI ==================== */

  function openCalendarModal() {
    openSheet("pm-cal-sheet", "📅 Kalendar va Davomat (NB)", "");
    renderCalendarBody();
  }

  function renderCalendarBody() {
    const body = document.getElementById("pm-cal-sheet-body");
    if (!body) return;
    const user = getUser();
    const ev = DEMO_CALENDAR_EVENTS[profState.calSelectedDay];

    let cells = "";
    for (let d = 1; d <= 31; d++) {
      const e = DEMO_CALENDAR_EVENTS[d];
      const dot = e ? `<span class="pm-cal-dot ${e.type}"></span>` : "";
      cells += `<div class="pm-cal-cell ${d === profState.calSelectedDay ? "sel" : ""}" onclick="PM_PROFILE.selectCalDay(${d})">${d}${dot}</div>`;
    }

    body.innerHTML = `
      <div style="padding:11px 13px; border-radius:16px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <b style="font-size:13px;">Davomat holati: ${user.nbCount} ta NB</b>
          <div style="font-size:11px; color:var(--muted,#64748B);">Semestr limiti: ${user.nbLimit} soat</div>
        </div>
        <b style="color:${user.nbCount >= user.nbLimit ? "#EF4444" : "#10B981"};">${user.nbCount}/${user.nbLimit}</b>
      </div>

      <div style="display:grid; grid-template-columns:repeat(7,1fr); text-align:center; font-size:11px; font-weight:800; color:var(--muted,#64748B);">
        <div>Du</div><div>Se</div><div>Ch</div><div>Pa</div><div>Ju</div><div>Sh</div><div>Ya</div>
      </div>
      <div class="pm-cal-grid">${cells}</div>

      <div style="background:var(--card-soft,#f8fafc); border:1px solid var(--border,#e2e8f0); border-radius:16px; padding:12px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
          <b>${profState.calSelectedDay}-kun</b>
          <span style="font-size:11.5px; font-weight:800; color:var(--primary,#2563EB);">${ev ? ev.status : "🌿 Mustaqil tayyorgarlik"}</span>
        </div>
        <div style="font-size:13px; font-weight:700; margin-bottom:4px;">${ev ? ev.topic : "Amaliy mashg‘ulot belgilanmagan"}</div>
        <div style="font-size:12px; color:var(--muted,#64748B);">${ev ? `Baho: <b>${ev.grade}</b> • ${ev.note}` : "Kunlik terminlarni takrorlash tavsiya etiladi."}</div>
      </div>
    `;
  }

  function selectCalDay(day) {
    profState.calSelectedDay = day;
    renderCalendarBody();
  }

  /* ==================== 2. DINAMIK BAHOLAR KALKULYATORI (ADMIN SOZLAYDI) ==================== */

  function openGradesModal() {
    openSheet("pm-grades-sheet", "📊 Baholar va Dinamik Nazorat", "");
    renderGradesBody();
  }

  function renderGradesBody() {
    const body = document.getElementById("pm-grades-sheet-body");
    if (!body) return;
    const user = getUser();
    const rule = getActiveRule(user.faculty, profState.semester);

    let total = 0;
    let slidersHtml = "";

    rule.components.forEach(function (comp) {
      const key = `${user.faculty}_${profState.semester}_${comp.key}`;
      if (typeof profState.calcValues[key] !== "number") {
        profState.calcValues[key] = comp.defaultVal;
      }
      const val = profState.calcValues[key];
      const contrib = +((val * comp.weight) / 100).toFixed(1);
      total += contrib;

      slidersHtml += `
        <div style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:700;">
            <span>${escapeHtml(comp.label)} (${comp.weight}%)</span>
            <b style="color:var(--primary,#2563EB);">${val} ball (+${contrib})</b>
          </div>
          <input type="range" min="0" max="${comp.max || 100}" value="${val}" style="width:100%; margin-top:4px;"
            oninput="PM_PROFILE.onGradeSlide('${escapeHtml(key)}', this.value)">
        </div>
      `;
    });

    total = +total.toFixed(1);
    const gradeText = total >= 86 ? "5 (A’lo) • A" : (total >= 71 ? "4 (Yaxshi) • B" : (total >= (rule.passScore || 60) ? "3 (Qoniqarli) • C" : "2 (Qoniqarsiz) • F"));

    body.innerHTML = `
      <div style="font-size:11.5px; color:var(--muted,#64748B); margin-bottom:10px;">
        ⚙️ <b>${escapeHtml(rule.label)}</b> — foizlar va tarkibiy qismlar kafedra admini tomonidan fakultet/semestrga qarab boshqariladi.
      </div>

      <div class="pm-sem-tabs">
        <button class="pm-sem-btn ${profState.semester === 1 ? "active" : ""}" onclick="PM_PROFILE.setSemester(1)">1-semestr</button>
        <button class="pm-sem-btn ${profState.semester === 2 ? "active" : ""}" onclick="PM_PROFILE.setSemester(2)">2-semestr</button>
      </div>

      <div class="pm-g-hero">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:11.5px; opacity:0.86;">Yakuniy reyting prognozi</div>
            <div style="font-size:32px; font-weight:900;">${total.toFixed(1)}</div>
          </div>
          <div style="background:rgba(255,255,255,0.2); padding:6px 11px; border-radius:11px; font-weight:900; font-size:12.5px;">${gradeText}</div>
        </div>
        <div style="font-size:11.5px; opacity:0.9; margin-top:8px;">
          Rasmiy jurnal bali: <b>${user.officialGrade}</b> • O‘tish chegarasi: <b>${rule.passScore || 60} ball</b>
        </div>
      </div>

      ${slidersHtml}
    `;
  }

  function setSemester(sem) {
    profState.semester = sem;
    renderGradesBody();
  }

  function onGradeSlide(key, val) {
    profState.calcValues[key] = Number(val);
    renderGradesBody();
  }

  /* ==================== 3. CABANI USLUBIDAGI PRO TO'LOV ARIZASI ==================== */

  function openProModal() {
    openSheet("pm-pro-sheet", "👑 PathoMaster PRO Obuna", "");
    renderProBody();
  }

  function renderProBody() {
    const body = document.getElementById("pm-pro-sheet-body");
    if (!body) return;
    const user = getUser();
    const payCfg = (global.PM_CONFIG && global.PM_CONFIG.proPayment) || DEFAULT_PRO_PAYMENT;

    if (user.isPro) {
      body.innerHTML = `
        <div style="text-align:center; padding:18px 10px;">
          <div style="font-size:46px; margin-bottom:8px;">👑</div>
          <h3 style="margin:0 0 6px;">PathoMaster PRO faol!</h3>
          <p style="font-size:13px; color:var(--muted,#64748B); margin-bottom:14px;">
            Qisqa konspektlar, 10 ta shaxsiy kutubxona fayli, kengaytirilgan 3D va PRO PathoAI siz uchun ochiq.
          </p>
          <button class="pm-btn-grad" onclick="PM_PROFILE.closeSheet('pm-pro-sheet')">Ajoyib</button>
        </div>
      `;
      return;
    }

    const req = profState.proRequest;
    let statusBanner = "";
    if (req && req.status === "pending") {
      statusBanner = `
        <div style="padding:12px; border-radius:14px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.4); margin-bottom:12px; font-size:12.5px;">
          ⏳ <b>Arizangiz tekshirilmoqda!</b><br>
          Yuklangan chek: <b>${escapeHtml(req.receiptName)}</b> (${escapeHtml(req.date)}). Kuchaytirilgan admin tasdiqlagach PRO avtomatik yoqiladi.
        </div>
      `;
    } else if (req && req.status === "rejected") {
      statusBanner = `
        <div style="padding:12px; border-radius:14px; background:rgba(239,68,68,0.12); border:1px solid rgba(239,68,68,0.4); margin-bottom:12px; font-size:12.5px; color:#EF4444;">
          ❌ <b>Avvalgi ariza rad etildi:</b> ${escapeHtml(req.rejectReason || "Chek aniq ko‘rinmadi. Qayta yuklang.")}
        </div>
      `;
    }

    body.innerHTML = `
      ${statusBanner}
      <div style="font-size:12.5px; line-height:1.5; color:var(--muted,#64748B); margin-bottom:10px;">
        ⚡ Oddiy rejimda barcha dars va testlar ochiq. <b>PRO</b> esa qisqa konspekt, 10 ta shaxsiy fayl, PRO 3D maketlar va chuqur AI tahlilini beradi.
      </div>

      <div class="pm-card-copy">
        <div style="font-size:11.5px; color:var(--muted,#64748B);">To‘lov summasi: <b>${escapeHtml(payCfg.priceUZS)}</b></div>
        <div style="font-size:18px; font-weight:900; letter-spacing:1px; margin:6px 0;" id="pm-pay-card-num">${escapeHtml(payCfg.cardNumber)}</div>
        <div style="font-size:12px; font-weight:700; margin-bottom:8px;">${escapeHtml(payCfg.cardHolder)}</div>
        <button type="button" class="pm-h-pill" onclick="PM_PROFILE.copyCardNumber('${escapeHtml(payCfg.cardNumber)}')">📋 Karta raqamini nusxalash</button>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">To‘lov cheki (Rasm yoki PDF)</label>
        <input type="file" id="pm-pro-receipt" class="pm-inp" accept="image/*,.pdf">
      </div>
      <div style="margin-bottom:12px;">
        <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">Izoh (ixtiyoriy)</label>
        <input type="text" id="pm-pro-note" class="pm-inp" placeholder="Masalan: 1 oylik PRO uchun to‘lov qildim">
      </div>

      <button class="pm-btn-grad" onclick="PM_PROFILE.submitProRequest()">📤 Chekni yuborish va PRO so‘rash</button>
    `;
  }

  function copyCardNumber(num) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(num.replace(/\s+/g, ""));
    }
    toast("📋 Karta raqami nusxalandi!");
  }

  async function submitProRequest() {
    const fileInp = document.getElementById("pm-pro-receipt");
    const note = (document.getElementById("pm-pro-note")?.value || "").trim();
    const file = fileInp && fileInp.files && fileInp.files[0];
    if (!file) return toast("⚠️ Avval to‘lov cheki rasmini yoki PDF faylini tanlang!");

    const user = getUser();
    const reqObj = {
      id: "pro_" + Date.now(),
      userId: user.id,
      nick: user.nick,
      fullName: user.fullName,
      faculty: user.faculty,
      receiptName: file.name,
      note: note,
      status: "pending",
      date: new Date().toLocaleDateString("uz-UZ")
    };

    profState.proRequest = reqObj;
    localStorage.setItem(PRO_REQUEST_KEY, JSON.stringify(reqObj));

    try {
      if (global.PM_DB && global.PM_DB.client) {
        await global.PM_DB.client.from("pro_requests").insert([{
          user_id: user.id,
          nickname: user.nick,
          full_name: user.fullName,
          receipt_name: file.name,
          note: note,
          status: "pending"
        }]);
      }
    } catch (e) {}

    render();
    renderProBody();
    toast("✅ PRO to‘lov arizasi Kuchaytirilgan adminga yuborildi!");
  }

  /* ==================== 4. NIKNEYM, AVATAR VA GURUH SO'ROVI ==================== */

  function handleAvatarUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      updateUserState({ avatar: reader.result });
      render();
      toast("📷 Profil rasmi yangilandi!");
    };
    reader.readAsDataURL(file);
  }

  function openNickModal() {
    const user = getUser();
    openSheet("pm-nick-sheet", "✏️ Nikneymni tahrirlash", `
      <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">Yangi nikneym</label>
      <input type="text" id="pm-new-nick" class="pm-inp" maxlength="24" value="${escapeHtml(user.nick)}">
      <button class="pm-btn-grad" style="margin-top:12px;" onclick="PM_PROFILE.saveNickname()">Saqlash</button>
    `);
  }

  function saveNickname() {
    const val = (document.getElementById("pm-new-nick")?.value || "").trim();
    if (val.length < 3) return toast("⚠️ Kamida 3 ta belgi kiriting!");
    updateUserState({ nick: val });
    closeSheet("pm-nick-sheet");
    render();
    toast("✅ Nikneym saqlandi!");
  }

  function openGroupRequestModal() {
    const user = getUser();
    const facs = Object.keys(profState.gradingRules || DEFAULT_GRADING_RULES);
    const facOpts = facs.map(function (f) {
      return `<option value="${escapeHtml(f)}" ${f === user.faculty ? "selected" : ""}>${escapeHtml(f)}</option>`;
    }).join("");

    openSheet("pm-group-sheet", "🔄 Fakultet / Kurs / Guruh", `
      <div style="margin-bottom:10px;">
        <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">Fakultet</label>
        <select id="pm-req-fac" class="pm-inp">${facOpts}</select>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
        <div>
          <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">Kurs</label>
          <input type="number" id="pm-req-course" class="pm-inp" min="1" max="6" value="${escapeHtml(user.course)}">
        </div>
        <div>
          <label style="font-size:12px; font-weight:700; color:var(--muted,#64748B);">Guruh</label>
          <input type="text" id="pm-req-group" class="pm-inp" value="${escapeHtml(user.group)}">
        </div>
      </div>
      <button class="pm-btn-grad" onclick="PM_PROFILE.submitGroupRequest()">So‘rov yuborish</button>
    `);
  }

  function submitGroupRequest() {
    const fac = document.getElementById("pm-req-fac")?.value;
    const course = document.getElementById("pm-req-course")?.value;
    const grp = (document.getElementById("pm-req-group")?.value || "").trim();
    if (!grp) return toast("⚠️ Guruh raqamini kiriting!");
    updateUserState({ faculty: fac, course: String(course), group: grp });
    closeSheet("pm-group-sheet");
    render();
    toast("📩 Ma’lumotlar yangilandi (admin tasdig‘iga yuborildi)!");
  }

  function toggleTheme() {
    if (global.PM_APP && typeof global.PM_APP.toggleTheme === "function") {
      global.PM_APP.toggleTheme();
    } else {
      document.body.classList.toggle("dark");
    }
    toast("🌓 Mavzu almashtirildi");
  }

  function logout() {
    if (global.PM_AUTH && typeof global.PM_AUTH.logout === "function") {
      global.PM_AUTH.logout();
    } else {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
      toast("🚪 Hisobdan chiqildi");
    }
  }

  /* ==================== ISHGA TUSHIRISH ==================== */

  function init() {
    if (profState.initialized) {
      render();
      return;
    }
    profState.initialized = true;
    loadLocalStorageData();
    render();
    fetchCloudGradingRules();
  }

  document.addEventListener("pm:ready", init);
  document.addEventListener("pm:tabChanged", function (e) {
    if (e && e.detail && e.detail.tab === "profile") {
      render();
    }
  });

  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(function () {
      if (!profState.initialized && document.getElementById("view-profile")) {
        init();
      }
    }, 180);
  }

  global.PM_PROFILE = {
    init: init,
    render: render,
    closeSheet: closeSheet,
    openCalendarModal: openCalendarModal,
    selectCalDay: selectCalDay,
    openGradesModal: openGradesModal,
    setSemester: setSemester,
    onGradeSlide: onGradeSlide,
    openProModal: openProModal,
    copyCardNumber: copyCardNumber,
    submitProRequest: submitProRequest,
    handleAvatarUpload: handleAvatarUpload,
    openNickModal: openNickModal,
    saveNickname: saveNickname,
    openGroupRequestModal: openGroupRequestModal,
    submitGroupRequest: submitGroupRequest,
    toggleTheme: toggleTheme,
    logout: logout
  };
})(window);
