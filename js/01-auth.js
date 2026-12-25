/* ==========================================================================
   PathoMaster v3.0 — Core App Shell, Auth & Session Manager
   Fayl: js/01-auth.js
   ========================================================================== */

window.PM_STATE = {
  user: null,          // { id, fullName, nick, role, facId, facName, course, groupNum, isPro, xp, streak, avatarData }
  theme: "light",      // 'light' | 'dark' | 'sepia'
  lang: "uz",          // 'uz' | 'ru' | 'en'
  activeTab: "home",
  examModeActive: false
};

/* ==================== ASOSIY ILOVA YADROSI (PM_APP) ==================== */
window.PM_APP = {
  init() {
    PM_DB.init();
    this.applyBranding();
    this.loadTheme();

    const savedUser = PM_DB.loadLocal("user", null);
    if (savedUser) {
      window.PM_STATE.user = savedUser;
    }

    PM_AUTH.populateFaculties();
    PM_AUTH.startSplash();
  },

  applyBranding() {
    const b = window.PM_BRAND;
    document.title = `${b.appName} — ${b.departmentName}`;
    const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };

    setHtml("splash-logo-slot", window.getBrandLogoHTML(96));
    setHtml("auth-logo-slot", window.getBrandLogoHTML(46));
    setTxt("splash-brand-name", b.appName);
    setTxt("splash-brand-tagline", b.tagline);
    setTxt("splash-uni-name", b.universityName);
    setTxt("splash-dept-name", b.departmentName);
  },

  loadTheme() {
    const saved = PM_DB.loadLocal("theme", "light");
    window.PM_STATE.theme = saved;
    document.body.classList.remove("dark", "sepia");
    if (saved === "dark") document.body.classList.add("dark");
    if (saved === "sepia") document.body.classList.add("sepia");
  },

  cycleTheme() {
    const order = ["light", "dark", "sepia"];
    const next = order[(order.indexOf(window.PM_STATE.theme) + 1) % order.length];
    window.PM_STATE.theme = next;
    PM_DB.saveLocal("theme", next);
    this.loadTheme();
    const names = { light: "☀️ Yorug‘ rejim", dark: "🌙 Tungi rejim", sepia: "📖 O‘qish rejimi (Sepia)" };
    this.toast(names[next]);
  },

  toast(msg) {
    const el = document.getElementById("pm-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2800);
  },

  switchTab(tabId) {
    window.PM_STATE.activeTab = tabId;
    document.querySelectorAll(".nav-item").forEach(n => {
      n.classList.toggle("active", n.dataset.tab === tabId);
    });
    document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById("view-" + tabId);
    if (target) target.classList.add("active");

    window.dispatchEvent(new CustomEvent("pm:tabChanged", { detail: { tab: tabId } }));
  },

  setExamMode(active) {
    window.PM_STATE.examModeActive = !!active;
    const orb = document.getElementById("floating-orb");
    if (orb) orb.classList.toggle("hidden-in-exam", !!active);
  },

  onOrbClick() {
    if (window.PM_STATE.examModeActive) {
      return this.toast("🔒 Imtihon rejimida AI va Dam olish yopiq!");
    }
    if (typeof window.openOrbMenuV3 === "function") {
      window.openOrbMenuV3();
    } else {
      this.toast("✨ AI va Dam olish menyusi 8–9 bosqichlarda ulanadi!");
    }
  },

  renderDefaultPlaceholders() {
    const u = window.PM_STATE.user;
    if (!u) return;
    const roleLabel = window.PM_ROLE_LABELS[u.role] || "Foydalanuvchi";
    const home = document.getElementById("view-home");
    if (home && !home.dataset.renderedByStage2) {
      home.innerHTML = `
        <div class="top-bar">
          <div class="top-group">
            ${window.getBrandLogoHTML(34)}
            <b style="font-size:16px;">${window.PM_BRAND.appName}</b>
          </div>
          <div class="top-group">
            <span class="mode-badge ${u.isPro ? 'pro' : 'free'}">${u.isPro ? '👑 PRO' : '⚡ ODDIY'}</span>
            <button class="icon-btn" onclick="PM_APP.cycleTheme()" title="Mavzu">🌓</button>
          </div>
        </div>
        <div class="card">
          <h3 style="font-size:17px; font-weight:900; margin-bottom:4px;">Xush kelibsiz, ${u.nick}!</h3>
          <p style="font-size:12.5px; color:var(--muted); margin-bottom:12px;">
            Lavozim: <b>${roleLabel}</b> • ${u.facName || 'Kafedra'} ${u.course ? '• ' + u.course + '-kurs • ' + u.groupNum + '-guruh' : ''}
          </p>
          <div style="font-size:12px; padding:10px 12px; border-radius:14px; background:var(--emerald-soft); color:var(--emerald); font-weight:800; margin-bottom:12px;">
            ✅ 1-bosqich (Asosiy karkas, Rollar, Dizayn va Kirish) muvaffaqiyatli ishlayapti!
          </div>
          <button class="btn-outline" style="color:var(--danger); border-color:var(--danger-soft);" onclick="PM_AUTH.logout()">🚪 Hisobdan chiqish</button>
        </div>
      `;
    }
  }
};

/* ==================== KIRISH / RO'YXATDAN O'TISH (PM_AUTH) ==================== */
window.PM_AUTH = {
  isStaffMode: false,
  splashTimer: null,

  // Demo xodimlar ro'yxati (10-bosqichda Kuchaytirilgan Admin paneldan boshqariladi)
  demoStaff: {
    super:   { fullName: "Super Admin",           role: "super_admin" },
    mudir:   { fullName: "Prof. Kafedra Mudiri",  role: "dept_head" },
    nazorat: { fullName: "Nazoratchi Admin",      role: "monitor_admin" },
    admin:   { fullName: "Kuchaytirilgan Admin",  role: "enhanced_admin" },
    ustoz:   { fullName: "Dots. A. Karimov",      role: "teacher" }
  },

  startSplash() {
    this.splashTimer = setTimeout(() => this.skipSplash(), 1500);
  },

  skipSplash() {
    clearTimeout(this.splashTimer);
    const sp = document.getElementById("splash-screen");
    if (sp) sp.classList.add("hide");
    if (window.PM_STATE.user) {
      this.enterMainApp();
    } else {
      document.getElementById("auth-screen").classList.add("active");
    }
  },

  replaySplash() {
    document.getElementById("auth-screen").classList.remove("active");
    const sp = document.getElementById("splash-screen");
    if (sp) sp.classList.remove("hide");
    this.startSplash();
  },

  populateFaculties() {
    const sel = document.getElementById("reg-fac");
    if (!sel) return;
    const list = window.getFaculties();
    sel.innerHTML = list.map(f => `<option value="${f.id}">${f.name}</option>`).join("");
  },

  switchMode(mode) {
    document.getElementById("tab-login").classList.toggle("active", mode === "login");
    document.getElementById("tab-reg").classList.toggle("active", mode === "reg");
    document.getElementById("form-login").style.display = mode === "login" ? "block" : "none";
    document.getElementById("form-reg").style.display = mode === "reg" ? "block" : "none";
  },

  toggleStaffMode() {
    this.isStaffMode = !this.isStaffMode;
    this.switchMode("login");
    document.getElementById("auth-seg-tabs").style.display = this.isStaffMode ? "none" : "grid";
    document.getElementById("staff-login-hint").style.display = this.isStaffMode ? "block" : "none";
    document.getElementById("auth-heading").textContent = this.isStaffMode ? "Xodimlar kirishi" : "Tizimga kirish";
    document.getElementById("staff-toggle-btn").textContent = this.isStaffMode ? "Talaba kirishiga qaytish" : "Xodim sifatida kirish";
  },

  submit(type) {
    if (type === "reg") {
      const fullName = document.getElementById("reg-fullname").value.trim();
      const nick = document.getElementById("reg-nick").value.trim();
      const facId = document.getElementById("reg-fac").value;
      const course = document.getElementById("reg-course").value;
      const groupNum = document.getElementById("reg-group").value.trim();
      const pass = document.getElementById("reg-pass").value.trim();

      if (!fullName || !nick || !groupNum) {
        return PM_APP.toast("⚠️ Ism-familiya, nikneym va guruh raqamini kiriting!");
      }
      if (pass.length < 4) {
        return PM_APP.toast("⚠️ Parol kamida 4 ta belgidan iborat bo‘lsin!");
      }

      const facObj = window.getFaculties().find(f => f.id === facId) || { id: facId, name: "Stomatologiya" };
      const user = {
        id: "u_" + Date.now().toString(36),
        fullName,
        nick,
        role: window.PM_ROLES.STUDENT,
        facId: facObj.id,
        facName: facObj.name,
        course,
        groupNum,
        isPro: false,
        xp: 0,
        streak: 1,
        avatarData: ""
      };
      this.saveAndEnter(user);
      PM_APP.toast("✅ Ro‘yxatdan o‘tish muvaffaqiyatli!");
    } else {
      const login = document.getElementById("log-nick").value.trim();
      const pass = document.getElementById("log-pass").value.trim();
      if (!login || !pass) return PM_APP.toast("⚠️ Login va parolni kiriting!");

      if (this.isStaffMode) {
        const staff = this.demoStaff[login.toLowerCase()];
        if (!staff || pass !== "samdtu2026") {
          return PM_APP.toast("❌ Xodim logini yoki paroli noto‘g‘ri!");
        }
        const user = {
          id: "st_" + login.toLowerCase(),
          fullName: staff.fullName,
          nick: staff.fullName,
          role: staff.role,
          facId: "all",
          facName: window.PM_BRAND.departmentName,
          isPro: true,
          xp: 0,
          streak: 1,
          avatarData: ""
        };
        this.saveAndEnter(user);
        PM_APP.toast(`🛡️ ${window.PM_ROLE_LABELS[staff.role]} sifatida kirildi!`);
      } else {
        const user = {
          id: "u_" + Date.now().toString(36),
          fullName: login,
          nick: login,
          role: window.PM_ROLES.STUDENT,
          facId: "stom",
          facName: "Stomatologiya",
          course: "2",
          groupNum: "210",
          isPro: false,
          xp: 0,
          streak: 1,
          avatarData: ""
        };
        this.saveAndEnter(user);
        PM_APP.toast("✅ Tizimga kirildi!");
      }
    }
  },

  saveAndEnter(user) {
    window.PM_STATE.user = user;
    PM_DB.saveLocal("user", user);
    this.enterMainApp();
  },

  enterMainApp() {
    document.getElementById("auth-screen").classList.remove("active");
    document.getElementById("main-app").classList.add("active");
    PM_APP.renderDefaultPlaceholders();
    window.dispatchEvent(new CustomEvent("pm:ready", { detail: window.PM_STATE }));
  },

  logout() {
    localStorage.removeItem(window.PM_CONFIG.storagePrefix + "user");
    window.PM_STATE.user = null;
    document.getElementById("main-app").classList.remove("active");
    document.getElementById("auth-screen").classList.add("active");
    PM_APP.toast("🚪 Hisobdan chiqildi");
  }
};

window.addEventListener("DOMContentLoaded", () => PM_APP.init());
