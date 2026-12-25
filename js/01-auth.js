/* ==========================================================================
   PathoMaster v3.0 — Core App Shell, Auth & Session Manager (Fixed v3.1)
   Fayl: js/01-auth.js
   ========================================================================== */

window.PM_STATE = {
  user: null,
  theme: "light",
  lang: "uz",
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
      window.PM_STATE.user = this.normalizeUser(savedUser);
      window.PM_STATE.isPro = !!window.PM_STATE.user.isPro;
    }

    PM_AUTH.populateFaculties();
    PM_AUTH.startSplash();
  },

  normalizeUser(u) {
    if (!u) return null;
    return Object.assign({}, u, {
      faculty: u.faculty || u.facName || "Stomatologiya",
      facName: u.facName || u.faculty || "Stomatologiya",
      group: String(u.group || u.groupNum || "210"),
      groupNum: String(u.groupNum || u.group || "210"),
      course: String(u.course || "2"),
      isStaff: u.role && u.role !== "student"
    });
  },

  emit(eventName, detail) {
    const payload = { detail: detail || {} };
    try { window.dispatchEvent(new CustomEvent(eventName, payload)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent(eventName, payload)); } catch (e) {}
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
    document.documentElement.setAttribute("data-theme", saved === "dark" ? "dark" : "light");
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

  toggleTheme() {
    this.cycleTheme();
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

    this.emit("pm:tabChanged", { tab: tabId });
  },

  setExamMode(active) {
    window.PM_STATE.examModeActive = !!active;
    const orb = document.getElementById("floating-orb");
    if (orb) orb.classList.toggle("hidden-in-exam", !!active);
    this.emit("pm:examModeChanged", { active: !!active });
  },

  onOrbClick() {
    if (window.PM_STATE.examModeActive) {
      return this.toast("🔒 Imtihon rejimida AI yopiq! Faqat Dam olish ochiq.");
    }
    const pm9Orb = document.getElementById("pm9-orb-btn");
    if (pm9Orb) {
      pm9Orb.click();
      return;
    }
    if (window.PM_CHAT_AI && typeof window.PM_CHAT_AI.openAI === "function") {
      window.PM_CHAT_AI.openAI();
    } else if (window.PM_RELAX && typeof window.PM_RELAX.open === "function") {
      window.PM_RELAX.open();
    } else {
      this.toast("✨ PathoAI va Dam olish tayyorlanmoqda...");
    }
  }
};

/* ==================== KIRISH / RO'YXATDAN O'TISH (PM_AUTH) ==================== */
window.PM_AUTH = {
  isStaffMode: false,
  splashTimer: null,

  demoStaff: {
    super:   { fullName: "Super Admin",          role: "super_admin" },
    mudir:   { fullName: "Prof. Kafedra Mudiri", role: "dept_head" },
    nazorat: { fullName: "Nazoratchi Admin",     role: "supervisor_admin" },
    admin:   { fullName: "Kuchaytirilgan Admin", role: "enhanced_admin" },
    ustoz:   { fullName: "Dots. A. Karimov",     role: "teacher" }
  },

  getUser() {
    return window.PM_STATE.user;
  },

  saveUser(u) {
    if (!u) return;
    window.PM_STATE.user = PM_APP.normalizeUser(u);
    window.PM_STATE.isPro = !!window.PM_STATE.user.isPro;
    PM_DB.saveLocal("user", window.PM_STATE.user);
  },

  startSplash() {
    this.splashTimer = setTimeout(() => this.skipSplash(), 1200);
  },

  skipSplash() {
    clearTimeout(this.splashTimer);
    const sp = document.getElementById("splash-screen");
    if (sp) sp.classList.add("hide");
    if (window.PM_STATE.user) {
      this.enterMainApp(false);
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
      const user = PM_APP.normalizeUser({
        id: "u_" + Date.now().toString(36),
        fullName,
        nick,
        role: window.PM_ROLES.STUDENT,
        facId: facObj.id,
        facName: facObj.name,
        faculty: facObj.name,
        course,
        groupNum,
        group: groupNum,
        isPro: false,
        xp: 0,
        streak: 1,
        avatarData: ""
      });
      this.saveAndEnter(user, true);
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
        const user = PM_APP.normalizeUser({
          id: "st_" + login.toLowerCase(),
          login: login.toLowerCase(),
          fullName: staff.fullName,
          nick: staff.fullName,
          role: staff.role,
          facId: "all",
          facName: window.PM_BRAND.departmentName,
          faculty: window.PM_BRAND.departmentName,
          isPro: true,
          xp: 0,
          streak: 1,
          avatarData: ""
        });
        this.saveAndEnter(user, true);
        PM_APP.toast(`🛡️ ${window.PM_ROLE_LABELS[staff.role] || staff.role} sifatida kirildi!`);
      } else {
        const user = PM_APP.normalizeUser({
          id: "u_" + Date.now().toString(36),
          fullName: login,
          nick: login,
          role: window.PM_ROLES.STUDENT,
          facId: "stom",
          facName: "Stomatologiya",
          faculty: "Stomatologiya",
          course: "2",
          groupNum: "210",
          group: "210",
          isPro: false,
          xp: 0,
          streak: 1,
          avatarData: ""
        });
        this.saveAndEnter(user, true);
        PM_APP.toast("✅ Tizimga kirildi!");
      }
    }
  },

  saveAndEnter(user, freshLogin) {
    this.saveUser(user);
    this.enterMainApp(freshLogin);
  },

  enterMainApp(freshLogin) {
    document.getElementById("auth-screen").classList.remove("active");
    document.getElementById("main-app").classList.add("active");

    // Eski ikkilangan orb tugmasini yashirish (9.3-dagi yangi orb ishlaydi)
    const oldOrb = document.getElementById("floating-orb");
    if (oldOrb && document.getElementById("pm9-orb-root")) {
      oldOrb.style.display = "none";
    }

    // Barcha modullarga (window + document) ready signalini yuborish
    PM_APP.emit("pm:ready", window.PM_STATE);
    PM_APP.emit("pm:userChanged", { user: window.PM_STATE.user });

    // Home va Profilni kafolatli render qilish
    if (window.PM_HOME && typeof window.PM_HOME.init === "function") window.PM_HOME.init();
    if (window.PM_PROFILE && typeof window.PM_PROFILE.init === "function") window.PM_PROFILE.init();

    // Xodim sifatida kirganda Admin Kabinetini avtomatik ochish
    const u = window.PM_STATE.user;
    if (freshLogin && u && u.role && u.role !== "student" && window.PM_ADMIN && typeof window.PM_ADMIN.open === "function") {
      setTimeout(() => window.PM_ADMIN.open("overview"), 250);
    }
  },

  logout() {
    localStorage.removeItem(window.PM_CONFIG.storagePrefix + "user");
    window.PM_STATE.user = null;
    window.PM_STATE.isPro = false;
    if (window.PM_ADMIN && typeof window.PM_ADMIN.close === "function") window.PM_ADMIN.close();
    document.getElementById("main-app").classList.remove("active");
    document.getElementById("auth-screen").classList.add("active");
    PM_APP.toast("🚪 Hisobdan chiqildi");
  }
};

window.addEventListener("DOMContentLoaded", () => PM_APP.init());
