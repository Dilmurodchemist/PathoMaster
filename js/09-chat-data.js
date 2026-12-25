/* ==========================================================================
   PathoMaster v3.0 — 9-bosqich (9.1-qism): Chat & PathoAI Ma'lumotlar Yadrosi
   Fayl: js/09-chat-data.js
   Mas'uliyat:
     - window.PM_CHAT_AI umumiy konteyneri va holati (state)
     - Foydalanuvchi, rol, PRO va reaksiya limiti yordamchilari
     - Supabase (PM_DB) real-vaqtda ulanish + oflayn localStorage zaxira
     - Xonalar (PathoAI, Kafedra kanali, Guruh chati, Umumiy muhokama, DM)
     - Reaksiya, o'chirish, DM so'rovlari va moderatsiya (blok/mute/spam)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "pm_v3_chat_ai_store";
  const AI_CFG_KEY = "pm_v3_ai_proxy_cfg";

  const REACTION_PALETTE = ["👍", "❤️", "🔥", "👏", "🎓", "💡", "😮", "💯"];
  const GLOBAL_TAGS = [
    "#Umumiy",
    "#Distrofiya",
    "#Nekroz",
    "#Yallig‘lanish",
    "#Tromboz",
    "#O‘smalar",
    "#Mikropreparat",
    "#Imtihon"
  ];

  /* -------------------- YORDAMCHI FUNKSIYALAR -------------------- */
  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function stripHtml(html) {
    const div = document.createElement("div");
    div.innerHTML = html || "";
    return (div.textContent || div.innerText || "").trim();
  }

  function nowTime() {
    const d = new Date();
    return (
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0")
    );
  }

  function uid(prefix) {
    return (
      (prefix || "m") +
      "_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function toast(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === "function") {
      window.PM_APP.toast(msg);
      return;
    }
    if (typeof window.showToast === "function") {
      window.showToast(msg);
      return;
    }
    let el = document.getElementById("pm9-fallback-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "pm9-fallback-toast";
      el.style.cssText =
        "position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:9999;" +
        "background:#0f172a;color:#fff;padding:10px 16px;border-radius:14px;" +
        "font-size:12.5px;font-weight:800;box-shadow:0 10px 26px rgba(0,0,0,0.35);" +
        "max-width:90%;text-align:center;";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.style.display = "none";
    }, 2800);
  }

  /* -------------------- FOYDALANUVCHI VA ROL ANIQLASH -------------------- */
  function getCurrentUser() {
    const st = window.PM_STATE || {};
    const u = st.user || st.currentUser || st.profile || st || {};
    const role = String(u.role || st.role || (u.isStaff ? "teacher" : "student")).toLowerCase();
    const isPro = Boolean(
      u.isPro ||
        u.is_pro ||
        u.plan === "pro" ||
        st.isPro ||
        st.plan === "pro"
    );
    const staffRoles = [
      "super_admin",
      "dept_head",
      "kafedra_mudiri",
      "supervisor_admin",
      "nazoratchi_admin",
      "enhanced_admin",
      "content_admin",
      "admin",
      "teacher",
      "staff"
    ];
    const isStaff = Boolean(u.isStaff || st.isStaff || staffRoles.includes(role));
    const isAdmin = Boolean(
      role.includes("admin") ||
        role === "super_admin" ||
        role === "dept_head" ||
        role === "kafedra_mudiri"
    );

    return {
      id: String(u.id || u.userId || st.userId || "pm_local_student"),
      nick: String(u.nick || u.nickname || u.username || "Talaba"),
      fullName: String(u.fullName || u.full_name || u.nick || "Talaba"),
      faculty: String(u.faculty || u.fac || "Stomatologiya"),
      course: String(u.course || "2"),
      group: String(u.group || u.groupNum || u.group_num || "210"),
      universityId: String(
        u.universityId ||
          (window.PM_CONFIG && window.PM_CONFIG.universityId) ||
          "samdtu"
      ),
      role: role,
      isPro: isPro,
      isStaff: isStaff,
      isAdmin: isAdmin
    };
  }

  function getGroupRoomId(user) {
    const u = user || getCurrentUser();
    const facSlug = u.faculty
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    return "group_" + (facSlug || "fac") + "_" + u.course + "_" + u.group;
  }

  function getReactionLimit(user) {
    const u = user || getCurrentUser();
    return u.isPro || u.isStaff ? 3 : 1;
  }

  function canPostOfficialChannel(user) {
    const u = user || getCurrentUser();
    if (window.PM_ROLES && typeof window.PM_ROLES.can === "function") {
      if (
        window.PM_ROLES.can(u.role, "publish_news") ||
        window.PM_ROLES.can(u.role, "manage_content") ||
        window.PM_ROLES.can(u.role, "moderate_chat")
      ) {
        return true;
      }
    }
    return u.isStaff || u.isAdmin;
  }

  function canModerate(user) {
    const u = user || getCurrentUser();
    if (window.PM_ROLES && typeof window.PM_ROLES.can === "function") {
      if (window.PM_ROLES.can(u.role, "moderate_chat")) return true;
    }
    return u.isStaff || u.isAdmin;
  }

  /* -------------------- BOSHLANG'ICH DEMO MA'LUMOTLAR -------------------- */
  function buildDefaultStore() {
    const u = getCurrentUser();
    const grpId = getGroupRoomId(u);
    const brandUni =
      (window.PM_BRAND && window.PM_BRAND.universityName) ||
      (window.PM_CONFIG && window.PM_CONFIG.universityName) ||
      "SamDTU";
    const brandDept =
      (window.PM_BRAND && window.PM_BRAND.departmentName) ||
      (window.PM_CONFIG && window.PM_CONFIG.departmentName) ||
      "Patologik anatomiya kafedrasi";

    return {
      version: 3,
      unread: {
        ai: 1,
        channel: 2,
        [grpId]: 2,
        global: 2
      },
      reactions: {
        ch_m1: { "👍": { count: 38, mine: false }, "🔥": { count: 16, mine: false } },
        ch_m2: { "👍": { count: 29, mine: false }, "🎓": { count: 14, mine: false } }
      },
      messages: {
        ai: [
          {
            id: "ai_welcome_1",
            roomId: "ai",
            senderId: "patho_ai",
            sender: "PathoAI Yordamchi",
            role: "ai",
            text:
              "<div class='pm9-ai-card-head'><span>🤖 PathoAI v3.0</span><span>Tayyor</span></div>" +
              "Assalomu alaykum, <b>" +
              escapeHtml(u.nick) +
              "</b>! Patologik anatomiya bo‘yicha istalgan savolingizni bering.<br>" +
              "<ul class='pm9-ai-list'>" +
              "<li><b>⚡ Oddiy rejim:</b> Darslik va mavzular doirasida lo‘nda javoblar.</li>" +
              "<li><b>👑 PRO rejim:</b> Chuqur klinik tahlil, patogenez, makro/mikro farqlar va vaziyatli masala yechimi.</li>" +
              "</ul>",
            time: "09:00",
            ts: Date.now() - 3600000
          }
        ],
        channel: [
          {
            id: "ch_m1",
            roomId: "channel",
            senderId: "dept_official",
            sender: brandUni + " • " + brandDept,
            role: "channel",
            text:
              "📢 <b>Yangi o‘quv moduli va 3D Atlas faollashtirildi!</b><br>" +
              "Barcha fakultet talabalari uchun demo mavzu, 3D «Sog‘lom vs Patologiya» solishtiruvchisi va Virtual Mikroskop ochildi. Imtihon oldidan <b>Xatolar ombori</b>ni 80%+ bilan tozalashni unutmang.",
            time: "Kecha",
            ts: Date.now() - 7200000
          },
          {
            id: "ch_m2",
            roomId: "channel",
            senderId: "dept_official",
            sender: brandUni + " • " + brandDept,
            role: "channel",
            text:
              "🗓️ <b>NB (qoldirilgan dars)larni topshirish tartibi:</b><br>" +
              "Haftaning Seshanba va Payshanba kunlari 14:30–16:30 da navbatchi ustozlar qabul qiladi. O‘z davomatingiz va baholash foizlarini <b>Profil → Nazorat</b> oynasidan kuzatib boring.",
            time: "08:30",
            ts: Date.now() - 2400000
          }
        ],
        [grpId]: [
          {
            id: "grp_m1",
            roomId: grpId,
            senderId: "teacher_karimov",
            sender: "Dots. A. Karimov",
            role: "teacher",
            text:
              "Assalomu alaykum, <b>" +
              escapeHtml(u.group) +
              "-guruh</b>! Ertaga amaliy mashg‘ulotda <b>Tromboz va Emboliya</b> hamda <b>Infarkt</b> makropreparatlari so‘raladi. Virxov triadasini va Zahn chiziqlarini albatta takrorlang.",
            time: "09:15",
            ts: Date.now() - 1800000
          },
          {
            id: "grp_m2",
            roomId: grpId,
            senderId: "st_aziza",
            sender: "Med_Aziza",
            role: "student",
            text:
              "Xo‘p bo‘ladi ustoz! 3D Atlasda tromb o‘sishi va embol harakatini ko‘rib chiqdik, juda tushunarli ekan 🙌",
            time: "09:24",
            ts: Date.now() - 1200000
          }
        ],
        global: [
          {
            id: "glb_m1",
            roomId: "global",
            senderId: "st_queen",
            sender: "PathoQueen",
            role: "student",
            isPro: true,
            tag: "#Distrofiya",
            text:
              "Imtihon uchun oson qoida: <b>Sudan III</b> = neytral yog‘lar (to‘q sariq-qizil), <b>Kongo qizil</b> = amiloid (qutblangan nurda olma-yashil tovlanish)!",
            time: "08:50",
            ts: Date.now() - 2100000
          },
          {
            id: "glb_m2",
            roomId: "global",
            senderId: "st_sardor",
            sender: "Dr_Sardor",
            role: "student",
            tag: "#Nekroz",
            text:
              "Yadro o‘zgarishlarini «Pi-Re-Li» deb eslab qoling: <b>Kariopiknoz → Karioreksis → Kariolizis</b>. Apoptozda esa yallig‘lanish bo‘lmaydi!",
            time: "09:40",
            ts: Date.now() - 900000
          }
        ]
      },
      /* Shaxsiy (DM) kontaktlar, so'rovlar va moderatsiya ro'yxati */
      directory: [
        { id: "teacher_karimov", nick: "Dots. A. Karimov", role: "teacher", faculty: u.faculty, course: "-", group: u.group, online: true },
        { id: "st_aziza", nick: "Med_Aziza", role: "student", faculty: u.faculty, course: u.course, group: u.group, online: true },
        { id: "st_queen", nick: "PathoQueen", role: "student", isPro: true, faculty: "Davolash ishi", course: "3", group: "304", online: true },
        { id: "st_sardor", nick: "Dr_Sardor", role: "student", faculty: "Pediatriya", course: "2", group: "205", online: false },
        { id: "st_jasur", nick: "Stom_Jasur", role: "student", faculty: u.faculty, course: u.course, group: u.group, online: false }
      ],
      dmRooms: {},     // { dm_xxx: { id, peerId, peerNick, peerRole, accepted: true/false } }
      dmRequests: [
        {
          id: "req_demo_1",
          fromId: "st_jasur",
          fromNick: "Stom_Jasur",
          fromMeta: u.faculty + " • " + u.group + "-guruh",
          note: "Salom! 4-mavzu mikropreparat konspekti bo‘yicha savolim bor edi.",
          time: "09:50"
        }
      ],
      moderation: {
        blockedUsers: [],   // [userId] — umuman yozishdan bloklanganlar
        mutedUsers: {},     // { userId: untilTimestamp }
        spamWarnings: {}    // { userId: count }
      }
    };
  }

  /* -------------------- SAQLASH VA YUKLASH -------------------- */
  function loadStore() {
    const def = buildDefaultStore();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      const merged = Object.assign({}, def, parsed);
      merged.messages = Object.assign({}, def.messages, parsed.messages || {});
      merged.unread = Object.assign({}, def.unread, parsed.unread || {});
      merged.reactions = Object.assign({}, def.reactions, parsed.reactions || {});
      merged.dmRooms = Object.assign({}, parsed.dmRooms || {});
      merged.dmRequests = Array.isArray(parsed.dmRequests) ? parsed.dmRequests : def.dmRequests;
      merged.directory = Array.isArray(parsed.directory) && parsed.directory.length ? parsed.directory : def.directory;
      merged.moderation = Object.assign({}, def.moderation, parsed.moderation || {});
      return merged;
    } catch (e) {
      return def;
    }
  }

  function loadAiConfig() {
    const defaults = {
      workerUrl: (window.PM_CONFIG && window.PM_CONFIG.aiProxyUrl) || "",
      geminiApiKey: (window.PM_CONFIG && window.PM_CONFIG.geminiApiKey) || "",
      model: (window.PM_CONFIG && window.PM_CONFIG.geminiModel) || "gemini-2.5-flash"
    };
    try {
      const raw = localStorage.getItem(AI_CFG_KEY);
      return raw ? Object.assign({}, defaults, JSON.parse(raw)) : defaults;
    } catch (e) {
      return defaults;
    }
  }

  /* ==================== PM_CHAT_AI GLOBAL OBYEKTI ==================== */
  const PM_CHAT_AI = window.PM_CHAT_AI || {};

  PM_CHAT_AI.version = "3.0-stage9";
  PM_CHAT_AI.REACTION_PALETTE = REACTION_PALETTE;
  PM_CHAT_AI.GLOBAL_TAGS = GLOBAL_TAGS;
  PM_CHAT_AI.store = loadStore();
  PM_CHAT_AI.aiConfig = loadAiConfig();

  PM_CHAT_AI.runtime = {
    activeRoomId: null,
    activeFilter: "all",
    activeGlobalTag: "#Umumiy",
    openRxMsgId: null,
    searchQuery: "",
    roomSearchQuery: "",
    examLocked: false,
    examReason: "",
    lastExamResult: null,
    cloudOnline: false,
    realtimeChannel: null,
    aiBusy: false,
    initialized: false
  };

  /* Yordamchilarni eksport qilish */
  PM_CHAT_AI.utils = {
    escapeHtml: escapeHtml,
    stripHtml: stripHtml,
    nowTime: nowTime,
    uid: uid,
    toast: toast,
    getCurrentUser: getCurrentUser,
    getGroupRoomId: getGroupRoomId,
    getReactionLimit: getReactionLimit,
    canPostOfficialChannel: canPostOfficialChannel,
    canModerate: canModerate
  };

  PM_CHAT_AI.saveStore = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(PM_CHAT_AI.store));
    } catch (e) {
      /* storage quota fallback */
    }
    PM_CHAT_AI.syncUnreadBadges();
  };

  PM_CHAT_AI.saveAiConfig = function (patch) {
    PM_CHAT_AI.aiConfig = Object.assign({}, PM_CHAT_AI.aiConfig, patch || {});
    try {
      localStorage.setItem(AI_CFG_KEY, JSON.stringify(PM_CHAT_AI.aiConfig));
    } catch (e) {}
  };

  /* -------------------- XONALAR RO'YXATI METADATASI -------------------- */
  PM_CHAT_AI.getRoomList = function () {
    const u = getCurrentUser();
    const grpId = getGroupRoomId(u);

    if (!PM_CHAT_AI.store.messages[grpId]) {
      PM_CHAT_AI.store.messages[grpId] = [
        {
          id: uid("grp"),
          roomId: grpId,
          senderId: "system",
          sender: "Guruh tizimi",
          role: "teacher",
          text:
            "🩺 <b>" +
            escapeHtml(u.faculty) +
            " • " +
            escapeHtml(u.course) +
            "-kurs • " +
            escapeHtml(u.group) +
            "-guruh</b> chati tayyor!",
          time: nowTime(),
          ts: Date.now()
        }
      ];
    }

    const baseRooms = [
      {
        id: "ai",
        section: "pinned",
        type: "ai",
        pinned: true,
        icon: "🤖",
        bg: "linear-gradient(135deg, #2563eb, #7c3aed)",
        name: "PathoAI Yordamchi",
        sub: PM_CHAT_AI.runtime.examLocked
          ? "🔒 Imtihon vaqtida vaqtincha yopiq"
          : u.isPro
          ? "👑 PRO: Chuqur klinik tahlil & vaziyatli masala"
          : "⚡ Oddiy: Darslik va mavzular doirasida",
        readOnly: false
      },
      {
        id: "channel",
        section: "pinned",
        type: "channel",
        pinned: true,
        icon: "📢",
        bg: "linear-gradient(135deg, #059669, #06b6d4)",
        name: "Kafedra rasmiy kanali",
        sub: canPostOfficialChannel(u)
          ? "Rasmiy e’lonlar • Xodim sifatida post joylash ochiq"
          : "Rasmiy e’lonlar • Faqat o‘qish va reaksiya",
        readOnly: !canPostOfficialChannel(u)
      },
      {
        id: grpId,
        section: "community",
        type: "group",
        pinned: false,
        icon: "🩺",
        bg: "linear-gradient(135deg, #ea580c, #f59e0b)",
        name: u.group + "-guruh chati",
        sub: u.faculty + " • " + u.course + "-kurs • Ustoz va guruhdoshlar",
        readOnly: false
      },
      {
        id: "global",
        section: "community",
        type: "global",
        pinned: false,
        icon: "🌐",
        bg: "linear-gradient(135deg, #4f46e5, #ec4899)",
        name: "Umumiy talabalar muhokamasi",
        sub: "Barcha kurslar • Mavzu teglari (#Distrofiya, #Nekroz...)",
        readOnly: false
      }
    ];

    const dmList = Object.values(PM_CHAT_AI.store.dmRooms || {}).map(function (dm) {
      return {
        id: dm.id,
        section: "dm",
        type: "dm",
        pinned: false,
        icon: (dm.peerNick || "T").charAt(0).toUpperCase(),
        bg:
          dm.peerRole === "teacher"
            ? "linear-gradient(135deg, #1d4ed8, #7c3aed)"
            : "linear-gradient(135deg, #0ea5e9, #10b981)",
        name: dm.peerNick || "Foydalanuvchi",
        sub:
          dm.peerRole === "teacher"
            ? "👨‍⚕️ Kafedra o‘qituvchisi • Shaxsiy chat"
            : "Shaxsiy yozishma (DM)",
        peerId: dm.peerId,
        peerRole: dm.peerRole,
        readOnly: false
      };
    });

    return baseRooms.concat(dmList);
  };

  PM_CHAT_AI.getRoomById = function (roomId) {
    return PM_CHAT_AI.getRoomList().find(function (r) {
      return r.id === roomId;
    });
  };

  /* -------------------- O'QILMAGAN XABARLAR HISOBLAGICHI -------------------- */
  PM_CHAT_AI.getTotalUnread = function () {
    const unread = PM_CHAT_AI.store.unread || {};
    let total = 0;
    Object.keys(unread).forEach(function (k) {
      total += Number(unread[k]) || 0;
    });
    total += (PM_CHAT_AI.store.dmRequests || []).length;
    return total;
  };

  PM_CHAT_AI.syncUnreadBadges = function () {
    const total = PM_CHAT_AI.getTotalUnread();
    const label = total > 99 ? "99+" : String(total);
    ["nav-chat-badge", "pm-chat-badge", "pm9-orb-unread"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = label;
        el.classList.toggle("show", total > 0);
        if (el.dataset && el.dataset.autoHide === "true") {
          el.style.display = total > 0 ? "inline-flex" : "none";
        }
      }
    });
    const navBtn = document.querySelector('[data-tab="chat"] .badge, [data-view="chat"] .badge');
    if (navBtn) {
      navBtn.textContent = label;
      navBtn.style.display = total > 0 ? "inline-flex" : "none";
    }
  };

  PM_CHAT_AI.markRoomRead = function (roomId) {
    if (PM_CHAT_AI.store.unread && PM_CHAT_AI.store.unread[roomId]) {
      PM_CHAT_AI.store.unread[roomId] = 0;
      PM_CHAT_AI.saveStore();
    }
  };

  /* -------------------- MODERATSIYA & SPAM NAZORATI -------------------- */
  PM_CHAT_AI.isUserBlocked = function (userId) {
    const mod = PM_CHAT_AI.store.moderation || {};
    return Array.isArray(mod.blockedUsers) && mod.blockedUsers.includes(String(userId));
  };

  PM_CHAT_AI.getMuteRemainingSec = function (userId) {
    const mod = PM_CHAT_AI.store.moderation || {};
    const until = (mod.mutedUsers && mod.mutedUsers[String(userId)]) || 0;
    const diff = Math.ceil((until - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  };

  PM_CHAT_AI.checkAntiSpam = function (roomId) {
    const u = getCurrentUser();
    if (u.isStaff || roomId === "ai") return { ok: true };
    if (PM_CHAT_AI.isUserBlocked(u.id)) {
      return { ok: false, reason: "🚫 Sizning chatda yozish huquqingiz moderator tomonidan cheklangan." };
    }
    const muteSec = PM_CHAT_AI.getMuteRemainingSec(u.id);
    if (muteSec > 0) {
      return {
        ok: false,
        reason: "⏳ Vaqtinchalik cheklov (mute): yana " + muteSec + " soniyadan so‘ng yozishingiz mumkin."
      };
    }
    const list = PM_CHAT_AI.store.messages[roomId] || [];
    const now = Date.now();
    const recentMine = list.filter(function (m) {
      return m.senderId === u.id && now - (m.ts || 0) < 10000;
    });
    if (recentMine.length >= 4) {
      PM_CHAT_AI.store.moderation.mutedUsers[u.id] = now + 30000;
      PM_CHAT_AI.saveStore();
      return {
        ok: false,
        reason: "🛡️ Anti-spam: juda tez ketma-ket xabar yuborildi. 30 soniya kuting."
      };
    }
    return { ok: true };
  };

  PM_CHAT_AI.toggleBlockUser = function (userId, nick) {
    if (!canModerate()) {
      toast("🔒 Moderatsiya huquqi faqat o‘qituvchi va adminlarda mavjud.");
      return false;
    }
    const idStr = String(userId);
    const arr = PM_CHAT_AI.store.moderation.blockedUsers;
    const idx = arr.indexOf(idStr);
    if (idx >= 0) {
      arr.splice(idx, 1);
      toast("✅ " + (nick || "Foydalanuvchi") + " blokdan chiqarildi");
    } else {
      arr.push(idStr);
      toast("🚫 " + (nick || "Foydalanuvchi") + " chatda bloklandi");
    }
    PM_CHAT_AI.saveStore();
    return true;
  };

  PM_CHAT_AI.muteUser = function (userId, minutes, nick) {
    if (!canModerate()) {
      toast("🔒 Moderatsiya huquqi faqat o‘qituvchi va adminlarda mavjud.");
      return false;
    }
    const mins = Math.max(1, Number(minutes) || 10);
    PM_CHAT_AI.store.moderation.mutedUsers[String(userId)] = Date.now() + mins * 60000;
    PM_CHAT_AI.saveStore();
    toast("⏳ " + (nick || "Foydalanuvchi") + " " + mins + " daqiqaga cheklandi");
    return true;
  };

  /* -------------------- XABAR QO'SHISH, O'CHIRISH, REAKSIYA -------------------- */
  PM_CHAT_AI.addMessage = function (roomId, msgObj, options) {
    const opts = options || {};
    if (!PM_CHAT_AI.store.messages[roomId]) {
      PM_CHAT_AI.store.messages[roomId] = [];
    }
    const list = PM_CHAT_AI.store.messages[roomId];
    if (msgObj.id && list.some(function (x) { return x.id === msgObj.id; })) {
      return msgObj;
    }
    const normalized = Object.assign(
      {
        id: uid("msg"),
        roomId: roomId,
        senderId: "system",
        sender: "Tizim",
        role: "student",
        text: "",
        time: nowTime(),
        ts: Date.now()
      },
      msgObj
    );
    list.push(normalized);

    if (PM_CHAT_AI.runtime.activeRoomId !== roomId && !opts.silentUnread) {
      PM_CHAT_AI.store.unread[roomId] = (PM_CHAT_AI.store.unread[roomId] || 0) + 1;
    }
    PM_CHAT_AI.saveStore();

    if (!opts.skipCloud && roomId !== "ai") {
      PM_CHAT_AI.cloud.pushMessage(roomId, normalized);
    }
    return normalized;
  };

  PM_CHAT_AI.deleteMessage = function (roomId, msgId) {
    const u = getCurrentUser();
    const list = PM_CHAT_AI.store.messages[roomId] || [];
    const target = list.find(function (m) { return m.id === msgId; });
    if (!target) return false;

    const isOwner = target.senderId === u.id || target.role === "me";
    if (!isOwner && !canModerate(u)) {
      toast("⚠️ Faqat o‘zingiz yozgan xabarni o‘chira olasiz!");
      return false;
    }

    PM_CHAT_AI.store.messages[roomId] = list.filter(function (m) { return m.id !== msgId; });
    delete PM_CHAT_AI.store.reactions[msgId];
    PM_CHAT_AI.saveStore();
    if (roomId !== "ai") {
      PM_CHAT_AI.cloud.deleteMessage(msgId);
    }
    toast("🗑️ Xabar o‘chirildi");
    return true;
  };

  PM_CHAT_AI.toggleReaction = function (msgId, emoji) {
    const u = getCurrentUser();
    const limit = getReactionLimit(u);
    if (!PM_CHAT_AI.store.reactions[msgId]) {
      PM_CHAT_AI.store.reactions[msgId] = {};
    }
    const map = PM_CHAT_AI.store.reactions[msgId];
    if (!map[emoji]) {
      map[emoji] = { count: 0, mine: false };
    }

    if (map[emoji].mine) {
      map[emoji].mine = false;
      map[emoji].count = Math.max(0, (map[emoji].count || 1) - 1);
      if (map[emoji].count === 0) delete map[emoji];
    } else {
      const myTotal = Object.values(map).filter(function (v) { return v && v.mine; }).length;
      if (myTotal >= limit) {
        toast(
          limit === 1
            ? "⚡ Oddiy rejimda bitta xabarga maks. 1 ta reaksiya! PRO va xodimlarda 3 tagacha."
            : "⚠️ Bitta xabarga maksimal 3 ta reaksiya bosish mumkin!"
        );
        return false;
      }
      map[emoji].mine = true;
      map[emoji].count = (map[emoji].count || 0) + 1;
    }

    PM_CHAT_AI.runtime.openRxMsgId = null;
    PM_CHAT_AI.saveStore();
    PM_CHAT_AI.cloud.syncReaction(msgId, map);
    return true;
  };

  /* -------------------- DM (SHAXSIY CHAT) SO'ROVLARI -------------------- */
  PM_CHAT_AI.openOrCreateDM = function (peer) {
    if (!peer || !peer.id) return null;
    const u = getCurrentUser();
    const ids = [String(u.id), String(peer.id)].sort();
    const roomId = "dm_" + ids[0] + "_" + ids[1];

    if (!PM_CHAT_AI.store.dmRooms[roomId]) {
      PM_CHAT_AI.store.dmRooms[roomId] = {
        id: roomId,
        peerId: String(peer.id),
        peerNick: peer.nick || "Foydalanuvchi",
        peerRole: peer.role || "student",
        accepted: true
      };
    }
    if (!PM_CHAT_AI.store.messages[roomId]) {
      PM_CHAT_AI.store.messages[roomId] = [
        {
          id: uid("dm"),
          roomId: roomId,
          senderId: String(peer.id),
          sender: peer.nick || "Foydalanuvchi",
          role: peer.role === "teacher" ? "teacher" : "student",
          text: "👋 Shaxsiy chat ochildi. Savolingizni yozishingiz mumkin.",
          time: nowTime(),
          ts: Date.now()
        }
      ];
    }
    PM_CHAT_AI.saveStore();
    return roomId;
  };

  PM_CHAT_AI.respondDmRequest = function (reqId, accept) {
    const reqs = PM_CHAT_AI.store.dmRequests || [];
    const req = reqs.find(function (r) { return r.id === reqId; });
    if (!req) return null;

    PM_CHAT_AI.store.dmRequests = reqs.filter(function (r) { return r.id !== reqId; });
    let openedRoomId = null;
    if (accept) {
      openedRoomId = PM_CHAT_AI.openOrCreateDM({
        id: req.fromId,
        nick: req.fromNick,
        role: "student"
      });
      PM_CHAT_AI.addMessage(
        openedRoomId,
        {
          senderId: req.fromId,
          sender: req.fromNick,
          role: "student",
          text: escapeHtml(req.note || "Salom!"),
          time: req.time || nowTime()
        },
        { silentUnread: true }
      );
      toast("✅ " + req.fromNick + " bilan shaxsiy chat ochildi");
    } else {
      toast("❌ So‘rov rad etildi");
    }
    PM_CHAT_AI.saveStore();
    return openedRoomId;
  };

  /* -------------------- SUPABASE (PM_DB) REAL-VAQT QATLAMI -------------------- */
  function getSupabaseClient() {
    const db = window.PM_DB;
    if (!db) return null;
    if (db.client && typeof db.client.from === "function") return db.client;
    if (typeof db.getClient === "function") {
      const c = db.getClient();
      if (c && typeof c.from === "function") return c;
    }
    if (typeof db.from === "function") return db;
    return null;
  }

  PM_CHAT_AI.cloud = {
    connect: async function () {
      const sb = getSupabaseClient();
      if (!sb) {
        PM_CHAT_AI.runtime.cloudOnline = false;
        return false;
      }
      try {
        const u = getCurrentUser();
        const grpId = getGroupRoomId(u);
        const roomIds = ["channel", "global", grpId];

        const res = await sb
          .from("chat_messages")
          .select("*")
          .in("room_id", roomIds)
          .order("created_at", { ascending: true })
          .limit(120);

        if (res && !res.error && Array.isArray(res.data)) {
          PM_CHAT_AI.runtime.cloudOnline = true;
          res.data.forEach(function (row) {
            const roomId = row.room_id;
            const d = row.created_at ? new Date(row.created_at) : new Date();
            const tStr =
              String(d.getHours()).padStart(2, "0") +
              ":" +
              String(d.getMinutes()).padStart(2, "0");
            const isMe = String(row.sender_id) === String(u.id);
            PM_CHAT_AI.addMessage(
              roomId,
              {
                id: String(row.id),
                roomId: roomId,
                senderId: String(row.sender_id || ""),
                sender: row.sender_nick || "Foydalanuvchi",
                role: isMe ? "me" : row.sender_role || "student",
                tag: row.tag || "",
                text: row.content || "",
                time: tStr,
                ts: d.getTime()
              },
              { skipCloud: true, silentUnread: true }
            );
            if (row.reactions && typeof row.reactions === "object") {
              PM_CHAT_AI.store.reactions[String(row.id)] = row.reactions;
            }
          });
          PM_CHAT_AI.saveStore();
          PM_CHAT_AI.cloud.subscribeRealtime(sb);
          return true;
        }
      } catch (e) {
        /* Fallback to localStorage seamlessly */
      }
      PM_CHAT_AI.runtime.cloudOnline = false;
      return false;
    },

    subscribeRealtime: function (sb) {
      if (!sb || typeof sb.channel !== "function") return;
      if (PM_CHAT_AI.runtime.realtimeChannel) return;
      try {
        const u = getCurrentUser();
        const ch = sb
          .channel("pm_v3_chat_realtime")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "chat_messages" },
            function (payload) {
              const row = payload && payload.new;
              if (!row) return;
              const isMe = String(row.sender_id) === String(u.id);
              PM_CHAT_AI.addMessage(
                row.room_id,
                {
                  id: String(row.id),
                  roomId: row.room_id,
                  senderId: String(row.sender_id || ""),
                  sender: row.sender_nick || "Foydalanuvchi",
                  role: isMe ? "me" : row.sender_role || "student",
                  tag: row.tag || "",
                  text: row.content || "",
                  time: nowTime(),
                  ts: Date.now()
                },
                { skipCloud: true }
              );
              if (typeof PM_CHAT_AI.renderChatView === "function") PM_CHAT_AI.renderChatView();
              if (
                PM_CHAT_AI.runtime.activeRoomId === row.room_id &&
                typeof PM_CHAT_AI.renderRoomMessages === "function"
              ) {
                PM_CHAT_AI.renderRoomMessages();
              }
            }
          )
          .on(
            "postgres_changes",
            { event: "DELETE", schema: "public", table: "chat_messages" },
            function (payload) {
              const oldRow = payload && payload.old;
              if (!oldRow || !oldRow.id) return;
              Object.keys(PM_CHAT_AI.store.messages).forEach(function (rid) {
                PM_CHAT_AI.store.messages[rid] = (PM_CHAT_AI.store.messages[rid] || []).filter(
                  function (m) { return m.id !== String(oldRow.id); }
                );
              });
              PM_CHAT_AI.saveStore();
              if (typeof PM_CHAT_AI.renderRoomMessages === "function") {
                PM_CHAT_AI.renderRoomMessages();
              }
            }
          )
          .subscribe();
        PM_CHAT_AI.runtime.realtimeChannel = ch;
      } catch (e) {}
    },

    pushMessage: async function (roomId, msg) {
      const sb = getSupabaseClient();
      if (!sb || !PM_CHAT_AI.runtime.cloudOnline) return false;
      try {
        const u = getCurrentUser();
        await sb.from("chat_messages").insert({
          id: msg.id,
          university_id: u.universityId,
          room_id: roomId,
          sender_id: u.id,
          sender_nick: msg.sender,
          sender_role: u.isStaff ? "teacher" : msg.role === "channel" ? "channel" : "student",
          tag: msg.tag || null,
          content: msg.text,
          reactions: {}
        });
        return true;
      } catch (e) {
        return false;
      }
    },

    deleteMessage: async function (msgId) {
      const sb = getSupabaseClient();
      if (!sb || !PM_CHAT_AI.runtime.cloudOnline) return false;
      try {
        await sb.from("chat_messages").delete().eq("id", msgId);
        return true;
      } catch (e) {
        return false;
      }
    },

    syncReaction: async function (msgId, rxMap) {
      const sb = getSupabaseClient();
      if (!sb || !PM_CHAT_AI.runtime.cloudOnline) return false;
      try {
        await sb.from("chat_messages").update({ reactions: rxMap }).eq("id", msgId);
        return true;
      } catch (e) {
        return false;
      }
    }
  };

  window.PM_CHAT_AI = PM_CHAT_AI;
})();
