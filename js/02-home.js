/**
 * PathoMaster v3.0 — 2.1-bosqich: Bosh sahifa (Home) moduli
 * Fayl manzili (GitHub): js/02-home.js
 * Bog'liqliklar: PM_CONFIG, PM_BRAND, PM_ROLES, PM_DB, PM_STATE, PM_APP, PM_AUTH
 * Konteyner: #view-home | Modallar: #pm-modals-root
 * Hodisalar: pm:ready, pm:tabChanged
 */

(function (global) {
  "use strict";

  const NEWS_FALLBACK = [
    {
      id: "n1",
      tag: "📢 KAFEDRA E’LONI",
      title: "Patologik anatomiya fanidan yangi semestr boshlandi",
      desc: "Barcha mavzular, vaziyatli masalalar va 3D maketlar bosqichma-bosqich kafedra adminlari tomonidan yuklab boriladi.",
      fullText:
        "Hurmatli talabalar! Yangi o‘quv semestrida PathoMaster v3.0 platformasi orqali nazariy ma’ruzalar, 3D preparatlar, virtual mikroskop va testlardan foydalanishingiz mumkin. Har bir mavzuni 70%+ natija bilan topshirish keyingi bosqichni ochadi.",
      date: "Bugun",
      bg: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #06B6D4 100%)"
    },
    {
      id: "n2",
      tag: "🔬 3D ATLAS & MIKROSKOP",
      title: "Sog‘lom va Patologik 3D solishtirish tizimi",
      desc: "Endi sog‘lom a’zo va patologik o‘zgarishni yonma-yon 3D holatda aylantirib tahlil qilishingiz mumkin.",
      fullText:
        "Kafedra o‘qituvchilari va kontent adminlari tomonidan yuklangan 3D maketlar hamda mikropreparatlar orqali morfologik farqlarni vizual tarzda o‘rganing.",
      date: "Kecha",
      bg: "linear-gradient(135deg, #4C1D95 0%, #7C3AED 58%, #EC4899 100%)"
    },
    {
      id: "n3",
      tag: "📊 DINAMIK BAHOLASH",
      title: "Fakultetingizga mos baholash nazorati",
      desc: "Joriy, oraliq va yakuniy nazorat foizlari fakultet hamda semestr qoidalariga qarab avtomatik hisoblanadi.",
      fullText:
        "Profil bo‘limidagi «Baholar va Nazorat» oynasida o‘z fakultetingiz va semestringiz uchun belgilangan rasmiy mezonlar asosida reyting prognozini kuzatib boring.",
      date: "Kafedra",
      bg: "linear-gradient(135deg, #065F46 0%, #059669 58%, #10B981 100%)"
    }
  ];

  const DEMO_RANKING = [
    { nick: "PathoQueen", xp: 980, badge: "Ekspert", course: "2", group: "210" },
    { nick: "Med_Samarkand", xp: 840, badge: "Bilimdon", course: "2", group: "212" },
    { nick: "HistologyPro", xp: 765, badge: "Faol", course: "2", group: "210" },
    { nick: "Dr_Aziza", xp: 690, badge: "Izlanuvchi", course: "3", group: "305" }
  ];

  const homeState = {
    news: NEWS_FALLBACK.slice(),
    newsIdx: 0,
    newsTimer: null,
    rankFilter: "all", // 'all' | 'course' | 'group'
    rankList: [],
    initialized: false
  };

  /* ==================== YORDAMCHI FUNKSIYALAR ==================== */

  function getUser() {
    const st = global.PM_STATE || {};
    const u = st.user || st.profile || st || {};
    return {
      fullName: u.fullName || u.full_name || "Talaba",
      nick: u.nick || u.nickname || "Dr_Talaba",
      faculty: u.faculty || u.fac || "Stomatologiya",
      course: String(u.course || "2"),
      group: String(u.group || u.groupNum || u.group_num || "210"),
      xp: typeof u.xp === "number" ? u.xp : 120,
      streak: typeof u.streak === "number" ? u.streak : 5,
      isPro: Boolean(u.isPro || u.is_pro),
      role: u.role || "student",
      avatar: u.avatar || u.avatarData || "",
      nbCount: typeof u.nbCount === "number" ? u.nbCount : 0,
      nbLimit: typeof u.nbLimit === "number" ? u.nbLimit : 6,
      mistakesCount: Array.isArray(u.mistakes) ? u.mistakes.length : (u.mistakesCount || 0)
    };
  }

  function isStaffUser(user) {
    if (global.PM_ROLES && typeof global.PM_ROLES.isStaff === "function") {
      return global.PM_ROLES.isStaff(user.role);
    }
    return ["super_admin", "dept_head", "supervisor_admin", "enhanced_admin", "teacher"].includes(user.role);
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

  function navigateTab(tabName) {
    if (global.PM_APP && typeof global.PM_APP.switchTab === "function") {
      global.PM_APP.switchTab(tabName);
    } else {
      document.dispatchEvent(new CustomEvent("pm:tabChanged", { detail: { tab: tabName } }));
    }
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function injectHomeStyles() {
    if (document.getElementById("pm-home-styles")) return;
    const style = document.createElement("style");
    style.id = "pm-home-styles";
    style.textContent = `
      .pm-home-top { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:14px; }
      .pm-home-left, .pm-home-right { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .pm-h-pill { display:inline-flex; align-items:center; gap:5px; padding:6px 11px; border-radius:99px; font-size:11.5px; font-weight:800; background:var(--card, #fff); border:1px solid var(--border, #e2e8f0); color:var(--text, #0f172a); cursor:pointer; }
      .pm-h-pill.pro { background:linear-gradient(135deg,#F59E0B,#D97706); color:#fff; border-color:transparent; box-shadow:0 4px 12px rgba(245,158,11,0.3); }
      .pm-h-pill.admin { background:linear-gradient(135deg,#1E3A8A,#7C3AED); color:#fff; border-color:transparent; }
      .pm-h-card { background:var(--card, #fff); border:1px solid var(--border, #e2e8f0); border-radius:24px; padding:16px; margin-bottom:14px; box-shadow:var(--shadow, 0 10px 28px rgba(15,23,42,0.05)); }
      .pm-h-user-row { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; }
      .pm-h-user-id { display:flex; align-items:center; gap:11px; min-width:0; }
      .pm-h-ava { width:46px; height:46px; border-radius:16px; background:linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED)); color:#fff; font-weight:900; font-size:18px; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; }
      .pm-h-ava img { width:100%; height:100%; object-fit:cover; }
      .pm-h-user-id h3 { font-size:16px; font-weight:800; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .pm-h-user-id span { font-size:11.5px; color:var(--muted, #64748B); font-weight:600; display:block; margin-top:2px; }
      .pm-h-week { display:grid; grid-template-columns:repeat(7,1fr); gap:6px; text-align:center; background:var(--card-soft, #f8fafc); padding:10px 8px; border-radius:18px; border:1px solid var(--border, #e2e8f0); cursor:pointer; }
      .pm-h-day { display:flex; flex-direction:column; align-items:center; gap:4px; }
      .pm-h-dot { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:11.5px; font-weight:800; border:2px solid var(--border, #e2e8f0); color:var(--muted, #64748B); }
      .pm-h-dot.done { background:rgba(16,185,129,0.15); border-color:#10B981; color:#10B981; }
      .pm-h-dot.today { background:linear-gradient(135deg,#2563EB,#7C3AED); border-color:transparent; color:#fff; }
      .pm-h-dot.gift { background:rgba(245,158,11,0.15); border-color:#F59E0B; color:#F59E0B; }
      .pm-h-day-lbl { font-size:10.5px; font-weight:700; color:var(--muted, #64748B); }
      .pm-h-banner { margin-top:10px; padding:9px 12px; border-radius:13px; background:rgba(37,99,235,0.08); color:var(--primary, #2563EB); font-size:12px; font-weight:700; display:flex; justify-content:space-between; align-items:center; cursor:pointer; }
      .pm-h-duo { display:grid; grid-template-columns:1fr 1fr; gap:11px; margin-bottom:16px; }
      .pm-h-mode { background:var(--card, #fff); border:1px solid var(--border, #e2e8f0); border-radius:22px; padding:14px; cursor:pointer; position:relative; box-shadow:var(--shadow, 0 8px 22px rgba(15,23,42,0.04)); transition:transform .15s; }
      .pm-h-mode:active { transform:scale(0.98); }
      .pm-h-mode.pro { background:linear-gradient(145deg, var(--card, #fff), rgba(245,158,11,0.1)); border-color:rgba(245,158,11,0.38); }
      .pm-h-mode h4 { font-size:14px; font-weight:800; margin:8px 0 3px; }
      .pm-h-mode p { font-size:11.5px; color:var(--muted, #64748B); margin:0; line-height:1.35; }
      .pm-h-sec { display:flex; justify-content:space-between; align-items:center; margin:0 2px 10px; }
      .pm-h-sec h3 { font-size:15.5px; font-weight:800; margin:0; }
      .pm-h-sec span { font-size:12px; font-weight:700; color:var(--primary, #2563EB); cursor:pointer; }
      .pm-h-news { border-radius:24px; padding:18px; color:#fff; position:relative; overflow:hidden; margin-bottom:16px; box-shadow:0 12px 26px rgba(37,99,235,0.22); transition:background .35s ease; }
      .pm-h-news-tag { display:inline-block; padding:4px 10px; border-radius:99px; background:rgba(255,255,255,0.2); font-size:10.5px; font-weight:800; margin-bottom:8px; }
      .pm-h-news h4 { font-size:16.5px; font-weight:800; margin:0 0 6px; line-height:1.3; }
      .pm-h-news p { font-size:12.5px; opacity:0.93; line-height:1.45; margin:0 0 12px; }
      .pm-h-news-ctrl { display:flex; justify-content:space-between; align-items:center; }
      .pm-h-dots { display:flex; gap:5px; }
      .pm-h-ndot { width:7px; height:7px; border-radius:99px; background:rgba(255,255,255,0.42); cursor:pointer; transition:width .2s; }
      .pm-h-ndot.active { width:22px; background:#fff; }
      .pm-h-news-btn { background:#fff; color:#1E3A8A; border:none; padding:6px 12px; border-radius:11px; font-size:11.5px; font-weight:800; cursor:pointer; }
      .pm-h-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:16px; }
      .pm-h-qitem { background:var(--card, #fff); border:1px solid var(--border, #e2e8f0); border-radius:20px; padding:13px 8px; text-align:center; cursor:pointer; position:relative; box-shadow:var(--shadow, 0 8px 20px rgba(15,23,42,0.04)); transition:transform .15s; }
      .pm-h-qitem:active { transform:scale(0.96); }
      .pm-h-qico { width:44px; height:44px; border-radius:15px; margin:0 auto 8px; display:flex; align-items:center; justify-content:center; font-size:21px; }
      .pm-h-qitem span.lbl { font-size:11.8px; font-weight:800; display:block; line-height:1.25; }
      .pm-h-qbadge { position:absolute; top:7px; right:7px; min-width:19px; height:19px; padding:0 5px; border-radius:99px; background:#EF4444; color:#fff; font-size:10px; font-weight:900; display:inline-flex; align-items:center; justify-content:center; }
      .pm-h-rtabs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; background:var(--card-soft, #f8fafc); padding:4px; border-radius:13px; margin-bottom:11px; }
      .pm-h-rtab { text-align:center; padding:7px 4px; font-size:11.5px; font-weight:800; border-radius:10px; cursor:pointer; color:var(--muted, #64748B); }
      .pm-h-rtab.active { background:var(--card, #fff); color:var(--primary, #2563EB); box-shadow:0 2px 6px rgba(0,0,0,0.06); }
      .pm-h-rrow { display:flex; align-items:center; justify-content:space-between; padding:9px 11px; border-radius:14px; margin-bottom:6px; background:var(--card-soft, #f8fafc); font-size:13px; }
      .pm-h-rrow.me { border:1.5px solid var(--primary, #2563EB); background:rgba(37,99,235,0.08); }
      .pm-h-rbadge { font-size:10px; padding:2px 7px; border-radius:7px; font-weight:800; background:rgba(124,58,237,0.14); color:var(--accent, #7C3AED); margin-left:6px; }
    `;
    document.head.appendChild(style);
  }

  /* ==================== SUPABASE MA'LUMOTLARINI YUKLASH ==================== */

  async function fetchCloudNews() {
    try {
      if (!global.PM_DB || !global.PM_DB.client) return;
      const { data, error } = await global.PM_DB.client
        .from("news")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(6);
      if (!error && Array.isArray(data) && data.length > 0) {
        homeState.news = data.map(function (row, idx) {
          return {
            id: row.id || "db_" + idx,
            tag: row.tag || "📢 KAFEDRA E’LONI",
            title: row.title || "Yangilik",
            desc: row.short_desc || row.desc || "",
            fullText: row.full_text || row.desc || "",
            date: row.created_at ? new Date(row.created_at).toLocaleDateString("uz-UZ") : "Bugun",
            bg: row.gradient || NEWS_FALLBACK[idx % NEWS_FALLBACK.length].bg
          };
        });
        homeState.newsIdx = 0;
        renderNewsCardOnly();
      }
    } catch (e) {
      // Oflayn yoki jadval hali yaratilmagan — demo yangiliklar qoladi
    }
  }

  async function fetchCloudRanking() {
    const user = getUser();
    let list = DEMO_RANKING.slice();
    try {
      if (global.PM_DB && global.PM_DB.client) {
        let q = global.PM_DB.client
          .from("profiles")
          .select("nickname, xp, course, group_num")
          .order("xp", { ascending: false })
          .limit(20);
        if (homeState.rankFilter === "course") q = q.eq("course", user.course);
        if (homeState.rankFilter === "group") q = q.eq("group_num", user.group);
        const { data, error } = await q;
        if (!error && Array.isArray(data) && data.length > 0) {
          list = data.map(function (r) {
            return {
              nick: r.nickname || "Talaba",
              xp: r.xp || 0,
              badge: (r.xp || 0) >= 800 ? "Ekspert" : ((r.xp || 0) >= 400 ? "Bilimdon" : "Talaba"),
              course: String(r.course || ""),
              group: String(r.group_num || "")
            };
          });
        }
      }
    } catch (e) {
      // Zaxira lokal ro'yxat ishlaydi
    }

    if (homeState.rankFilter === "course") {
      list = list.filter(function (x) { return x.course === user.course; });
    } else if (homeState.rankFilter === "group") {
      list = list.filter(function (x) { return x.group === user.group; });
    }

    if (!list.some(function (x) { return x.nick === user.nick; })) {
      list.push({ nick: user.nick, xp: user.xp, badge: "Siz", isMe: true });
    }
    list.sort(function (a, b) { return b.xp - a.xp; });
    homeState.rankList = list.slice(0, 6);
    renderRankingRowsOnly();
  }

  /* ==================== RENDERING ==================== */

  function render() {
    const root = document.getElementById("view-home");
    if (!root) return;
    injectHomeStyles();

    const user = getUser();
    const staff = isStaffUser(user);
    const avaHtml = user.avatar
      ? `<img src="${escapeHtml(user.avatar)}" alt="Avatar">`
      : escapeHtml(user.nick.charAt(0).toUpperCase());

    const days = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
    const todayIdx = (new Date().getDay() + 6) % 7; // 0=Du .. 6=Ya
    const weekHtml = days.map(function (d, i) {
      let cls = "pm-h-dot";
      let sym = d;
      if (i < todayIdx) { cls += " done"; sym = "✓"; }
      else if (i === todayIdx) { cls += " today"; sym = "★"; }
      else if (i === 6) { cls += " gift"; sym = "🎁"; }
      return `<div class="pm-h-day"><div class="${cls}">${sym}</div><span class="pm-h-day-lbl">${d}</span></div>`;
    }).join("");

    root.innerHTML = `
      <div class="pm-home-top">
        <div class="pm-home-left">
          <button class="pm-h-pill ${user.isPro ? "pro" : ""}" onclick="PM_HOME.handleProClick()">
            ${user.isPro ? "👑 PRO" : "⚡ ODDIY"}
          </button>
          ${staff ? `<button class="pm-h-pill admin" onclick="PM_HOME.openAdmin()">🛡️ Boshqaruv</button>` : ""}
        </div>
        <div class="pm-home-right">
          <div class="pm-h-pill" title="Kunlik seriya">🔥 ${user.streak}</div>
          <div class="pm-h-pill" style="color:var(--primary,#2563EB);" title="Jami XP">💎 ${user.xp} XP</div>
          <button class="pm-h-pill" onclick="PM_HOME.goTab('profile')" title="Sozlamalar">⚙️</button>
        </div>
      </div>

      <!-- SALOMLASHUV VA STREAK -->
      <div class="pm-h-card">
        <div class="pm-h-user-row">
          <div class="pm-h-user-id">
            <div class="pm-h-ava">${avaHtml}</div>
            <div>
              <h3>Salom, ${escapeHtml(user.nick)}!</h3>
              <span>${escapeHtml(user.faculty)} • ${escapeHtml(user.course)}-kurs • ${escapeHtml(user.group)}-guruh</span>
            </div>
          </div>
          <button class="pm-h-pill" style="color:var(--primary,#2563EB);" onclick="PM_HOME.openCalendar()">📅 Kalendar</button>
        </div>

        <div class="pm-h-week" onclick="PM_HOME.openCalendar()" title="Davomat va dars jadvalini ko‘rish">
          ${weekHtml}
        </div>

        <div class="pm-h-banner" onclick="PM_HOME.openGrades()">
          <span>📊 Davomat: ${user.nbCount} / ${user.nbLimit} NB • Dinamik baholar</span>
          <span>Ko‘rish →</span>
        </div>
      </div>

      <!-- ODDIY VS PRO TEZKOR KARTALAR -->
      <div class="pm-h-duo">
        <div class="pm-h-mode" onclick="PM_HOME.goTab('topics')">
          <div style="font-size:22px;">📘</div>
          <h4>Mavzular</h4>
          <p>Darslar, vaziyatli masalalar va testlar</p>
        </div>
        <div class="pm-h-mode pro" onclick="PM_HOME.handleProClick()">
          <div style="font-size:22px;">👑</div>
          <h4>PathoMaster PRO</h4>
          <p>${user.isPro ? "Barcha PRO qulayliklar faol" : "Konspekt, 3D va kengaytirilgan AI"}</p>
        </div>
      </div>

      <!-- KAFEDRA YANGILIKLARI SLAYDERI -->
      <div class="pm-h-sec">
        <h3>Kafedra yangiliklari</h3>
        <span onclick="PM_HOME.nextNews()">Keyingi ›</span>
      </div>
      <div class="pm-h-news" id="pm-home-news-box"></div>

      <!-- TEZKOR BO'LIMLAR -->
      <div class="pm-h-sec">
        <h3>Tezkor bo‘limlar</h3>
        <span>6 ta bo‘lim</span>
      </div>
      <div class="pm-h-grid">
        <div class="pm-h-qitem" onclick="PM_HOME.goTab('topics')">
          <div class="pm-h-qico" style="background:rgba(37,99,235,0.12);">📚</div>
          <span class="lbl">Mavzular</span>
        </div>
        <div class="pm-h-qitem" onclick="PM_HOME.goTab('atlas')">
          <div class="pm-h-qico" style="background:rgba(6,182,212,0.14);">🔬</div>
          <span class="lbl">3D & Mikroskop</span>
        </div>
        <div class="pm-h-qitem" onclick="PM_HOME.openModule('terminology')">
          <div class="pm-h-qico" style="background:rgba(124,58,237,0.12);">🧬</div>
          <span class="lbl">Terminologiya</span>
        </div>
        <div class="pm-h-qitem" onclick="PM_HOME.openModule('library')">
          <div class="pm-h-qico" style="background:rgba(16,185,129,0.14);">📖</div>
          <span class="lbl">Kutubxona</span>
        </div>
        <div class="pm-h-qitem" onclick="PM_HOME.openModule('mistakes')">
          ${user.mistakesCount > 0 ? `<span class="pm-h-qbadge">${user.mistakesCount}</span>` : ""}
          <div class="pm-h-qico" style="background:rgba(239,68,68,0.12);">🎯</div>
          <span class="lbl">Xatolar ombori</span>
        </div>
        <div class="pm-h-qitem" onclick="PM_HOME.openGrades()">
          <div class="pm-h-qico" style="background:rgba(245,158,11,0.15);">📊</div>
          <span class="lbl">Baholar nazorati</span>
        </div>
      </div>

      <!-- TALABALAR REYTINGI -->
      <div class="pm-h-sec">
        <h3>Talabalar reytingi</h3>
        <span>TOP</span>
      </div>
      <div class="pm-h-card" style="margin-bottom:0;">
        <div class="pm-h-rtabs">
          <div class="pm-h-rtab ${homeState.rankFilter === "all" ? "active" : ""}" onclick="PM_HOME.switchRank('all')">Umumiy</div>
          <div class="pm-h-rtab ${homeState.rankFilter === "course" ? "active" : ""}" onclick="PM_HOME.switchRank('course')">${escapeHtml(user.course)}-kurs</div>
          <div class="pm-h-rtab ${homeState.rankFilter === "group" ? "active" : ""}" onclick="PM_HOME.switchRank('group')">${escapeHtml(user.group)}-guruh</div>
        </div>
        <div id="pm-home-rank-list"></div>
      </div>
    `;

    renderNewsCardOnly();
    renderRankingRowsOnly();
    startNewsAutoSlide();
  }

  function renderNewsCardOnly() {
    const box = document.getElementById("pm-home-news-box");
    if (!box || !homeState.news.length) return;
    const item = homeState.news[homeState.newsIdx % homeState.news.length];
    box.style.background = item.bg;

    const dotsHtml = homeState.news.map(function (_, i) {
      return `<div class="pm-h-ndot ${i === homeState.newsIdx ? "active" : ""}" onclick="PM_HOME.setNews(${i})"></div>`;
    }).join("");

    box.innerHTML = `
      <div class="pm-h-news-tag">${escapeHtml(item.tag)}</div>
      <h4>${escapeHtml(item.title)}</h4>
      <p>${escapeHtml(item.desc)}</p>
      <div class="pm-h-news-ctrl">
        <div class="pm-h-dots">${dotsHtml}</div>
        <button class="pm-h-news-btn" onclick="PM_HOME.openNewsDetail(${homeState.newsIdx})">Batafsil</button>
      </div>
    `;
  }

  function renderRankingRowsOnly() {
    const wrap = document.getElementById("pm-home-rank-list");
    if (!wrap) return;
    const user = getUser();
    const list = homeState.rankList.length ? homeState.rankList : DEMO_RANKING;

    wrap.innerHTML = list.map(function (row, idx) {
      const isMe = row.isMe || row.nick === user.nick;
      const medal = idx === 0 ? "🥇" : (idx === 1 ? "🥈" : (idx === 2 ? "🥉" : String(idx + 1)));
      return `
        <div class="pm-h-rrow ${isMe ? "me" : ""}">
          <div>
            <b style="display:inline-block; width:24px;">${medal}</b>
            <b>${escapeHtml(row.nick)}</b>
            <span class="pm-h-rbadge">${escapeHtml(isMe ? "Siz" : row.badge)}</span>
          </div>
          <b style="color:${isMe ? "var(--primary,#2563EB)" : "inherit"};">${row.xp} XP</b>
        </div>
      `;
    }).join("");
  }

  function startNewsAutoSlide() {
    if (homeState.newsTimer) clearInterval(homeState.newsTimer);
    homeState.newsTimer = setInterval(function () {
      const view = document.getElementById("view-home");
      if (view && view.classList.contains("active")) {
        homeState.newsIdx = (homeState.newsIdx + 1) % homeState.news.length;
        renderNewsCardOnly();
      }
    }, 6500);
  }

  /* ==================== INTERAKTIV AMALLAR ==================== */

  function setNews(idx) {
    homeState.newsIdx = idx % homeState.news.length;
    renderNewsCardOnly();
  }

  function nextNews() {
    homeState.newsIdx = (homeState.newsIdx + 1) % homeState.news.length;
    renderNewsCardOnly();
  }

  function openNewsDetail(idx) {
    const item = homeState.news[idx];
    if (!item) return;
    const root = document.getElementById("pm-modals-root") || document.body;
    const existing = document.getElementById("pm-news-detail-modal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "pm-news-detail-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:900;background:rgba(15,23,42,0.58);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;";
    modal.onclick = function () { modal.remove(); };
    modal.innerHTML = `
      <div onclick="event.stopPropagation()" style="width:100%;max-width:520px;background:var(--card,#fff);color:var(--text,#0f172a);border-radius:26px 26px 0 0;padding:20px;box-shadow:0 -12px 32px rgba(0,0,0,0.2);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-size:11.5px;font-weight:800;color:var(--primary,#2563EB);">${escapeHtml(item.tag)} • ${escapeHtml(item.date)}</span>
          <button onclick="document.getElementById('pm-news-detail-modal').remove()" style="border:none;background:var(--card-soft,#f1f5f9);width:30px;height:30px;border-radius:50%;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <h3 style="font-size:17px;font-weight:900;margin:0 0 10px;">${escapeHtml(item.title)}</h3>
        <p style="font-size:13.5px;line-height:1.55;color:var(--muted,#475569);margin:0 0 16px;">${escapeHtml(item.fullText || item.desc)}</p>
        <button onclick="document.getElementById('pm-news-detail-modal').remove()" style="width:100%;padding:12px;border:none;border-radius:14px;background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED));color:#fff;font-weight:800;cursor:pointer;">Tushunarli</button>
      </div>
    `;
    root.appendChild(modal);
  }

  function switchRank(type) {
    homeState.rankFilter = type;
    render();
    fetchCloudRanking();
  }

  function handleProClick() {
    if (global.PM_PROFILE && typeof global.PM_PROFILE.openProModal === "function") {
      global.PM_PROFILE.openProModal();
    } else {
      navigateTab("profile");
      toast("👑 PRO obuna bo‘limi 2.2-qismda (Profil) to‘liq ochiladi");
    }
  }

  function openCalendar() {
    if (global.PM_PROFILE && typeof global.PM_PROFILE.openCalendarModal === "function") {
      global.PM_PROFILE.openCalendarModal();
    } else {
      navigateTab("profile");
      toast("📅 Kalendar va NB nazorati 2.2-qismda ulanadi");
    }
  }

  function openGrades() {
    if (global.PM_PROFILE && typeof global.PM_PROFILE.openGradesModal === "function") {
      global.PM_PROFILE.openGradesModal();
    } else {
      navigateTab("profile");
      toast("📊 Dinamik baholar nazorati 2.2-qismda ulanadi");
    }
  }

  function openAdmin() {
    document.dispatchEvent(new CustomEvent("pm:openAdmin"));
    toast("🛡️ Admin paneliga o‘tilmoqda...");
  }

  function openModule(moduleName) {
    document.dispatchEvent(new CustomEvent("pm:openModule", { detail: { module: moduleName } }));
    if (moduleName === "mistakes") navigateTab("topics");
    else if (moduleName === "terminology" || moduleName === "library") navigateTab("atlas");
  }

  /* ==================== ISHGA TUSHIRISH ==================== */

  function init() {
    if (homeState.initialized) {
      render();
      return;
    }
    homeState.initialized = true;
    render();
    fetchCloudNews();
    fetchCloudRanking();
  }

  document.addEventListener("pm:ready", init);
  document.addEventListener("pm:tabChanged", function (e) {
    if (e && e.detail && e.detail.tab === "home") {
      render();
    }
  });

  // Agar pm:ready allaqachon o'tib ketgan bo'lsa
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(function () {
      if (!homeState.initialized && document.getElementById("view-home")) {
        init();
      }
    }, 150);
  }

  global.PM_HOME = {
    init: init,
    render: render,
    refresh: function () { render(); fetchCloudNews(); fetchCloudRanking(); },
    setNews: setNews,
    nextNews: nextNews,
    openNewsDetail: openNewsDetail,
    switchRank: switchRank,
    handleProClick: handleProClick,
    openCalendar: openCalendar,
    openGrades: openGrades,
    openAdmin: openAdmin,
    openModule: openModule,
    goTab: navigateTab
  };
})(window);
