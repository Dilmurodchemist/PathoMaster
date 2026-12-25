/* ==========================================================================
   PathoMaster v3.0 — 9-bosqich (9.2-qism): Telegram Uslubidagi Chat UI & Xonalar
   Fayl: js/09-chat-rooms.js
   Bog'liqlik: styles/chat-ai.css, js/09-chat-data.js (window.PM_CHAT_AI)
   Mas'uliyat:
     - #view-chat ro'yxati (Qadalgan, Guruh, Umumiy, DM, DM so'rovlar, qidiruv)
     - Chat xonasi overlay (#pm-overlays-root): xabarlar, ichki qidiruv, teglar
     - Reaksiyalar (Oddiy: 1, PRO/Xodim: 3), o'chirish va moderatsiya modali
     - Shaxsiy (DM) foydalanuvchi qidiruvi va so'rov yuborish
   ========================================================================== */

(function () {
  "use strict";

  const PM = window.PM_CHAT_AI;
  if (!PM || !PM.utils) {
    console.error("[PM_CHAT_AI] Avval js/09-chat-data.js yuklanishi kerak!");
    return;
  }

  const U = PM.utils;

  /* -------------------- DOM KONTEYNERLARINI YARATISH -------------------- */
  function ensureOverlayAndModals() {
    const overlaysRoot = document.getElementById("pm-overlays-root") || document.body;
    const modalsRoot = document.getElementById("pm-modals-root") || document.body;

    if (!document.getElementById("pm9-room-overlay")) {
      const ov = document.createElement("div");
      ov.id = "pm9-room-overlay";
      ov.className = "pm9-room-overlay";
      ov.innerHTML =
        '<div class="pm9-room-head">' +
          '<button type="button" class="pm9-icon-btn" id="pm9-room-back" title="Orqaga">←</button>' +
          '<div class="pm9-room-title-wrap">' +
            '<div class="pm9-room-title" id="pm9-room-title">Chat</div>' +
            '<div class="pm9-room-sub" id="pm9-room-sub">Onlayn</div>' +
          '</div>' +
          '<div class="pm9-header-actions">' +
            '<button type="button" class="pm9-icon-btn" id="pm9-room-search-btn" title="Xabar qidirish">🔍</button>' +
            '<button type="button" class="pm9-icon-btn" id="pm9-room-extra-btn" style="display:none;" title="Boshqaruv">⚙️</button>' +
          '</div>' +
        '</div>' +
        '<div class="pm9-room-search-bar" id="pm9-room-search-bar">' +
          '<input type="text" class="pm9-search-input" id="pm9-room-search-inp" placeholder="Ushbu chat ichida qidirish..." style="min-height:38px; padding:8px 12px;">' +
          '<button type="button" class="pm9-pill-btn" id="pm9-room-search-close">Yopish</button>' +
        '</div>' +
        '<div class="pm9-messages" id="pm9-messages-box"></div>' +
        '<div class="pm9-quick-strip" id="pm9-quick-strip" style="display:none;"></div>' +
        '<div id="pm9-composer-wrap"></div>';
      overlaysRoot.appendChild(ov);

      document.getElementById("pm9-room-back").addEventListener("click", function () {
        PM.closeRoom();
      });
      document.getElementById("pm9-room-search-btn").addEventListener("click", function () {
        PM.toggleRoomSearch();
      });
      document.getElementById("pm9-room-search-close").addEventListener("click", function () {
        PM.toggleRoomSearch(false);
      });
      document.getElementById("pm9-room-search-inp").addEventListener("input", function (e) {
        PM.runtime.roomSearchQuery = (e.target.value || "").trim().toLowerCase();
        PM.renderRoomMessages();
      });
    }

    if (!document.getElementById("pm9-dm-modal")) {
      const dmMod = document.createElement("div");
      dmMod.id = "pm9-dm-modal";
      dmMod.className = "pm9-modal";
      dmMod.innerHTML =
        '<div class="pm9-modal-box">' +
          '<div class="pm9-modal-head">' +
            '<h3>✉️ Shaxsiy chat (DM) boshlash</h3>' +
            '<button type="button" class="pm9-icon-btn" data-close="pm9-dm-modal">✕</button>' +
          '</div>' +
          '<div class="pm9-field">' +
            '<label>Nikneym, guruh yoki ustoz ismini qidiring</label>' +
            '<input type="text" id="pm9-dm-search-inp" placeholder="Masalan: Karimov, Aziza, 210...">' +
          '</div>' +
          '<div id="pm9-dm-dir-list" style="display:flex; flex-direction:column; gap:8px;"></div>' +
        '</div>';
      modalsRoot.appendChild(dmMod);

      dmMod.addEventListener("click", function (e) {
        if (e.target === dmMod) dmMod.classList.remove("open");
      });
      dmMod.querySelector('[data-close="pm9-dm-modal"]').addEventListener("click", function () {
        dmMod.classList.remove("open");
      });
      document.getElementById("pm9-dm-search-inp").addEventListener("input", function () {
        renderDmDirectory();
      });
    }

    if (!document.getElementById("pm9-mod-modal")) {
      const modEl = document.createElement("div");
      modEl.id = "pm9-mod-modal";
      modEl.className = "pm9-modal";
      modEl.innerHTML =
        '<div class="pm9-modal-box">' +
          '<div class="pm9-modal-head">' +
            '<h3>🛡️ Chat Moderatsiya Paneli</h3>' +
            '<button type="button" class="pm9-icon-btn" data-close="pm9-mod-modal">✕</button>' +
          '</div>' +
          '<div id="pm9-mod-body"></div>' +
        '</div>';
      modalsRoot.appendChild(modEl);

      modEl.addEventListener("click", function (e) {
        if (e.target === modEl) modEl.classList.remove("open");
      });
      modEl.querySelector('[data-close="pm9-mod-modal"]').addEventListener("click", function () {
        modEl.classList.remove("open");
      });
    }
  }

  /* ==================== 1. ASOSIY CHAT RO'YXATI (#view-chat) ==================== */
  PM.renderChatView = function () {
    const container = document.getElementById("view-chat");
    if (!container) return;

    const u = U.getCurrentUser();
    const rxLim = U.getReactionLimit(u);
    const modAllowed = U.canModerate(u);
    const q = PM.runtime.searchQuery || "";
    const filter = PM.runtime.activeFilter || "all";

    let shell = container.querySelector(".pm9-chat-shell");
    if (!shell) {
      container.innerHTML = '<div class="pm9-chat-shell" id="pm9-chat-shell"></div>';
      shell = container.querySelector(".pm9-chat-shell");
    }

    const rooms = PM.getRoomList();
    const totalUnread = PM.getTotalUnread();
    const dmReqs = PM.store.dmRequests || [];

    const filteredRooms = rooms.filter(function (r) {
      if (filter === "unread") {
        if (!(PM.store.unread[r.id] > 0)) return false;
      } else if (filter === "community") {
        if (r.section !== "community" && r.section !== "pinned") return false;
      } else if (filter === "dm") {
        if (r.section !== "dm") return false;
      }

      if (!q) return true;
      const ql = q.toLowerCase();
      if ((r.name + " " + r.sub).toLowerCase().includes(ql)) return true;
      const msgs = PM.store.messages[r.id] || [];
      return msgs.some(function (m) {
        return U.stripHtml(m.text).toLowerCase().includes(ql) ||
          String(m.sender || "").toLowerCase().includes(ql);
      });
    });

    const pinned = filteredRooms.filter(function (r) { return r.section === "pinned"; });
    const community = filteredRooms.filter(function (r) { return r.section === "community"; });
    const dms = filteredRooms.filter(function (r) { return r.section === "dm"; });

    function roomCardHtml(r) {
      const msgs = PM.store.messages[r.id] || [];
      const last = msgs[msgs.length - 1];
      const prev = last ? U.stripHtml(last.text) : r.sub;
      const time = last ? last.time : "";
      const unread = PM.store.unread[r.id] || 0;
      const isLockedAi = r.id === "ai" && PM.runtime.examLocked;

      return (
        '<div class="pm9-chat-card ' +
        (r.pinned ? "pinned " : "") +
        (isLockedAi ? "locked" : "") +
        '" data-room-id="' + U.escapeHtml(r.id) + '">' +
          '<div class="pm9-ava" style="background:' + r.bg + ';">' +
            '<span>' + r.icon + '</span>' +
            (r.pinned ? '<span class="pm9-ava-pin">📌</span>' : "") +
            (r.type === "dm" ? '<span class="pm9-ava-online"></span>' : "") +
          '</div>' +
          '<div class="pm9-chat-meta">' +
            '<div class="pm9-chat-top">' +
              '<span class="pm9-chat-name">' +
                U.escapeHtml(r.name) +
                (isLockedAi ? ' <span style="font-size:11px; color:var(--pm9-danger);">🔒</span>' : "") +
              '</span>' +
              '<span class="pm9-chat-time">' + U.escapeHtml(time) + '</span>' +
            '</div>' +
            '<div class="pm9-chat-bot">' +
              '<span class="pm9-chat-prev">' + U.escapeHtml(prev) + '</span>' +
              (unread > 0 ? '<span class="pm9-unread-badge">' + unread + '</span>' : "") +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    let bannersHtml = "";
    if (PM.runtime.examLocked) {
      bannersHtml +=
        '<div class="pm9-banner warning">' +
          '<span>🔒 <b>Imtihon / vaziyatli masala rejimi faol:</b> PathoAI vaqtincha qulflangan.</span>' +
        '</div>';
    }
    if (PM.isUserBlocked(u.id)) {
      bannersHtml +=
        '<div class="pm9-banner danger">' +
          '<span>🚫 Sizning chatda yozish huquqingiz moderator tomonidan cheklangan.</span>' +
        '</div>';
    }

    let dmReqHtml = "";
    if (dmReqs.length > 0 && (filter === "all" || filter === "dm" || filter === "unread")) {
      dmReqHtml =
        '<div class="pm9-sec-label"><span>📩 Shaxsiy chat so‘rovlari (' + dmReqs.length + ')</span></div>' +
        dmReqs.map(function (req) {
          return (
            '<div class="pm9-dm-req-card">' +
              '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
                '<div>' +
                  '<b style="font-size:13.5px;">' + U.escapeHtml(req.fromNick) + '</b>' +
                  '<div style="font-size:11px; color:var(--pm9-muted); font-weight:700;">' + U.escapeHtml(req.fromMeta || "") + '</div>' +
                '</div>' +
                '<span style="font-size:11px; color:var(--pm9-muted); font-weight:700;">' + U.escapeHtml(req.time || "") + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px; line-height:1.45;">«' + U.escapeHtml(req.note || "") + '»</div>' +
              '<div class="pm9-dm-req-actions">' +
                '<button type="button" class="pm9-pill-btn primary" data-dm-accept="' + U.escapeHtml(req.id) + '">✓ Qabul qilish</button>' +
                '<button type="button" class="pm9-pill-btn danger" data-dm-reject="' + U.escapeHtml(req.id) + '">✕ Rad etish</button>' +
              '</div>' +
            '</div>'
          );
        }).join("");
    }

    /* Qidiruvda foydalanuvchi katalogi natijalari */
    let dirSearchHtml = "";
    if (q.length >= 2) {
      const ql = q.toLowerCase();
      const hits = (PM.store.directory || []).filter(function (p) {
        return p.id !== u.id &&
          (p.nick + " " + p.faculty + " " + p.group).toLowerCase().includes(ql);
      });
      if (hits.length) {
        dirSearchHtml =
          '<div class="pm9-sec-label"><span>👤 Topilgan foydalanuvchilar (' + hits.length + ')</span></div>' +
          hits.map(function (p) {
            return (
              '<div class="pm9-chat-card" data-start-dm="' + U.escapeHtml(p.id) + '">' +
                '<div class="pm9-ava" style="width:42px; height:42px; border-radius:14px; font-size:17px; background:' +
                (p.role === "teacher" ? "linear-gradient(135deg,#1d4ed8,#7c3aed)" : "linear-gradient(135deg,#0ea5e9,#10b981)") + ';">' +
                  U.escapeHtml(p.nick.charAt(0).toUpperCase()) +
                '</div>' +
                '<div class="pm9-chat-meta">' +
                  '<div class="pm9-chat-name">' + U.escapeHtml(p.nick) +
                    (p.role === "teacher" ? ' <span class="pm9-role-badge">Ustoz</span>' : "") +
                  '</div>' +
                  '<div class="pm9-chat-prev">' + U.escapeHtml(p.faculty + " • " + p.group + "-guruh") + '</div>' +
                '</div>' +
                '<span class="pm9-pill-btn primary" style="min-height:32px; padding:4px 10px;">Yozish ›</span>' +
              '</div>'
            );
          }).join("");
      }
    }

    let listHtml = "";
    if (pinned.length) {
      listHtml += '<div class="pm9-sec-label"><span>📌 Qadalgan</span></div>' + pinned.map(roomCardHtml).join("");
    }
    if (community.length) {
      listHtml += '<div class="pm9-sec-label"><span>👥 Guruh va Umumiy</span></div>' + community.map(roomCardHtml).join("");
    }
    if (dms.length) {
      listHtml += '<div class="pm9-sec-label"><span>✉️ Shaxsiy chatlar (DM)</span></div>' + dms.map(roomCardHtml).join("");
    }
    if (!listHtml && !dirSearchHtml && !dmReqHtml) {
      listHtml =
        '<div class="pm9-empty">' +
          '🔍 <b>Hech narsa topilmadi</b><br>Boshqa kalit so‘z kiriting yoki yuqoridan «+ Shaxsiy» orqali yangi suhbat boshlang.' +
        '</div>';
    }

    shell.innerHTML =
      '<div class="pm9-header">' +
        '<div class="pm9-header-left">' +
          '<h2 class="pm9-title">💬 Chatlar</h2>' +
          '<span class="pm9-pill-btn ' + (u.isPro ? "pro-badge" : "") + '" style="min-height:28px; padding:3px 10px; font-size:11px; cursor:default;">' +
            (u.isPro ? "👑 PRO" : "⚡ Oddiy") +
          '</span>' +
        '</div>' +
        '<div class="pm9-header-actions">' +
          (modAllowed ? '<button type="button" class="pm9-icon-btn" id="pm9-open-mod-btn" title="Moderatsiya">🛡️</button>' : "") +
          '<button type="button" class="pm9-pill-btn primary" id="pm9-new-dm-btn">+ Shaxsiy</button>' +
        '</div>' +
      '</div>' +

      '<div class="pm9-sync-strip">' +
        '<span class="pm9-sync-dot ' + (PM.runtime.cloudOnline ? "online" : "") + '">' +
          (PM.runtime.cloudOnline ? "Supabase real-vaqt ulangan" : "Oflayn / lokal zaxira faol") +
        '</span>' +
        '<span>Reaksiya limiti: <b>' + rxLim + ' ta</b></span>' +
      '</div>' +

      bannersHtml +

      '<div class="pm9-search-wrap">' +
        '<span class="pm9-search-ico">🔍</span>' +
        '<input type="text" class="pm9-search-input" id="pm9-list-search" placeholder="Chat, xabar yoki nikneym qidirish..." value="' + U.escapeHtml(q) + '">' +
        '<button type="button" class="pm9-search-clear ' + (q ? "show" : "") + '" id="pm9-list-search-clr">✕</button>' +
      '</div>' +

      '<div class="pm9-filter-row">' +
        '<button type="button" class="pm9-chip ' + (filter === "all" ? "active" : "") + '" data-filter="all">Barchasi</button>' +
        '<button type="button" class="pm9-chip ' + (filter === "unread" ? "active" : "") + '" data-filter="unread">O‘qilmagan (' + totalUnread + ')</button>' +
        '<button type="button" class="pm9-chip ' + (filter === "community" ? "active" : "") + '" data-filter="community">Guruh & Umumiy</button>' +
        '<button type="button" class="pm9-chip ' + (filter === "dm" ? "active" : "") + '" data-filter="dm">Shaxsiy (' + dms.length + ')</button>' +
      '</div>' +

      dmReqHtml +
      dirSearchHtml +
      listHtml;

    bindChatViewEvents(shell);
  };

  function bindChatViewEvents(shell) {
    const searchInp = shell.querySelector("#pm9-list-search");
    const clearBtn = shell.querySelector("#pm9-list-search-clr");

    if (searchInp) {
      searchInp.addEventListener("input", function (e) {
        PM.runtime.searchQuery = e.target.value || "";
        const pos = e.target.selectionStart;
        PM.renderChatView();
        const nextInp = document.getElementById("pm9-list-search");
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch (err) {}
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        PM.runtime.searchQuery = "";
        PM.renderChatView();
      });
    }

    shell.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        PM.runtime.activeFilter = btn.getAttribute("data-filter");
        PM.renderChatView();
      });
    });

    shell.querySelectorAll("[data-room-id]").forEach(function (card) {
      card.addEventListener("click", function () {
        PM.openRoom(card.getAttribute("data-room-id"));
      });
    });

    shell.querySelectorAll("[data-dm-accept]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const rid = PM.respondDmRequest(btn.getAttribute("data-dm-accept"), true);
        PM.renderChatView();
        if (rid) PM.openRoom(rid);
      });
    });

    shell.querySelectorAll("[data-dm-reject]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        PM.respondDmRequest(btn.getAttribute("data-dm-reject"), false);
        PM.renderChatView();
      });
    });

    shell.querySelectorAll("[data-start-dm]").forEach(function (el) {
      el.addEventListener("click", function () {
        const pid = el.getAttribute("data-start-dm");
        const peer = (PM.store.directory || []).find(function (x) { return x.id === pid; });
        if (peer) {
          const rid = PM.openOrCreateDM(peer);
          PM.runtime.searchQuery = "";
          PM.renderChatView();
          if (rid) PM.openRoom(rid);
        }
      });
    });

    const newDmBtn = shell.querySelector("#pm9-new-dm-btn");
    if (newDmBtn) {
      newDmBtn.addEventListener("click", function () {
        openDmDirectoryModal();
      });
    }

    const modBtn = shell.querySelector("#pm9-open-mod-btn");
    if (modBtn) {
      modBtn.addEventListener("click", function () {
        PM.openModerationModal();
      });
    }
  }

  /* ==================== 2. CHAT XONASINI OCHISH VA RENDER ==================== */
  PM.openRoom = function (roomId) {
    ensureOverlayAndModals();

    if (roomId === "ai" && PM.runtime.examLocked) {
      U.toast("🔒 Imtihon / vaziyatli masala vaqtida PathoAI o‘chirilgan!");
      return;
    }

    const room = PM.getRoomById(roomId);
    if (!room) return;

    PM.runtime.activeRoomId = roomId;
    PM.runtime.roomSearchQuery = "";
    PM.runtime.openRxMsgId = null;
    PM.markRoomRead(roomId);

    const ov = document.getElementById("pm9-room-overlay");
    document.getElementById("pm9-room-title").textContent = room.icon + " " + room.name;
    document.getElementById("pm9-room-sub").textContent = room.sub;

    const searchBar = document.getElementById("pm9-room-search-bar");
    const searchInp = document.getElementById("pm9-room-search-inp");
    if (searchBar) searchBar.classList.remove("open");
    if (searchInp) searchInp.value = "";

    /* O'ng yuqori tugma: AI xonasida — AI proxy sozlamalari (admin), boshqalarda — Moderatsiya */
    const extraBtn = document.getElementById("pm9-room-extra-btn");
    if (extraBtn) {
      const u = U.getCurrentUser();
      if (roomId === "ai" && (u.isAdmin || u.isStaff) && typeof PM.openAiSettingsModal === "function") {
        extraBtn.style.display = "inline-flex";
        extraBtn.textContent = "⚙️";
        extraBtn.title = "AI API / Worker sozlamasi";
        extraBtn.onclick = function () { PM.openAiSettingsModal(); };
      } else if (roomId !== "ai" && U.canModerate(u)) {
        extraBtn.style.display = "inline-flex";
        extraBtn.textContent = "🛡️";
        extraBtn.title = "Moderatsiya";
        extraBtn.onclick = function () { PM.openModerationModal(); };
      } else {
        extraBtn.style.display = "none";
      }
    }

    PM.renderRoomMessages();
    PM.renderRoomQuickStrip();
    PM.renderRoomComposer();

    ov.classList.add("open");
    if (typeof PM.updateOrbVisibility === "function") PM.updateOrbVisibility();
    PM.renderChatView();
  };

  PM.closeRoom = function () {
    const ov = document.getElementById("pm9-room-overlay");
    if (ov) ov.classList.remove("open");
    PM.runtime.activeRoomId = null;
    PM.runtime.openRxMsgId = null;
    if (typeof PM.updateOrbVisibility === "function") PM.updateOrbVisibility();
    PM.renderChatView();
  };

  PM.toggleRoomSearch = function (forceState) {
    const bar = document.getElementById("pm9-room-search-bar");
    const inp = document.getElementById("pm9-room-search-inp");
    if (!bar) return;
    const willOpen = typeof forceState === "boolean" ? forceState : !bar.classList.contains("open");
    bar.classList.toggle("open", willOpen);
    if (willOpen && inp) {
      inp.focus();
    } else {
      if (inp) inp.value = "";
      PM.runtime.roomSearchQuery = "";
      PM.renderRoomMessages();
    }
  };

  PM.renderRoomMessages = function () {
    const box = document.getElementById("pm9-messages-box");
    const roomId = PM.runtime.activeRoomId;
    if (!box || !roomId) return;

    const u = U.getCurrentUser();
    const modAllowed = U.canModerate(u);
    const q = PM.runtime.roomSearchQuery || "";
    const allMsgs = PM.store.messages[roomId] || [];

    const list = allMsgs.filter(function (m) {
      if (!q) return true;
      return (
        U.stripHtml(m.text).toLowerCase().includes(q) ||
        String(m.sender || "").toLowerCase().includes(q) ||
        String(m.tag || "").toLowerCase().includes(q)
      );
    });

    if (!list.length) {
      box.innerHTML = '<div class="pm9-empty">💬 Hozircha mos xabarlar topilmadi.</div>';
      return;
    }

    const canReact = roomId !== "ai";

    box.innerHTML = list.map(function (m) {
      const isMe = m.role === "me" || String(m.senderId) === String(u.id);
      const isTeacher = m.role === "teacher";
      const isAdmin = m.role === "admin" || m.role === "super_admin";
      const isChannel = m.role === "channel";
      const isAi = m.role === "ai";

      const rowCls =
        "pm9-msg-row " +
        (isMe ? "me " : "") +
        (isTeacher || isAdmin ? "teacher " : "") +
        (isChannel ? "channel " : "") +
        (isAi ? "ai" : "");

      const canDelete = (isMe || modAllowed) && roomId !== "ai";
      const canModSender = modAllowed && !isMe && !isAi && !isChannel && m.senderId && m.senderId !== "system";

      let roleBadge = "";
      if (isTeacher) roleBadge = '<span class="pm9-role-badge">👨‍⚕️ Ustoz</span>';
      else if (isAdmin) roleBadge = '<span class="pm9-role-badge admin">🛡️ Admin</span>';
      else if (m.isPro) roleBadge = '<span class="pm9-role-badge pro">👑 PRO</span>';

      let rxHtml = "";
      if (canReact) {
        const rxMap = PM.store.reactions[m.id] || {};
        const chips = Object.keys(rxMap)
          .filter(function (em) { return rxMap[em] && rxMap[em].count > 0; })
          .map(function (em) {
            const item = rxMap[em];
            return (
              '<button type="button" class="pm9-rx-btn ' + (item.mine ? "mine" : "") +
              '" data-rx-msg="' + U.escapeHtml(m.id) + '" data-rx-em="' + em + '">' +
              em + ' <span>' + item.count + '</span></button>'
            );
          })
          .join("");

        rxHtml =
          '<div class="pm9-reactions">' +
            chips +
            '<button type="button" class="pm9-rx-add" data-rx-open="' + U.escapeHtml(m.id) + '" title="Reaksiya qo‘shish">+😀</button>' +
          '</div>';

        if (PM.runtime.openRxMsgId === m.id) {
          rxHtml +=
            '<div class="pm9-rx-tray">' +
              PM.REACTION_PALETTE.map(function (em) {
                const picked = rxMap[em] && rxMap[em].mine;
                return (
                  '<button type="button" class="pm9-rx-pick ' + (picked ? "mine" : "") +
                  '" data-rx-msg="' + U.escapeHtml(m.id) + '" data-rx-em="' + em + '">' + em + '</button>'
                );
              }).join("") +
            '</div>';
        }
      }

      return (
        '<div class="' + rowCls + '">' +
          (!isMe
            ? '<div class="pm9-msg-sender">' + U.escapeHtml(m.sender) + " " + roleBadge + '</div>'
            : "") +
          '<div class="pm9-bubble">' +
            (m.tag ? '<span class="pm9-tag-pill">' + U.escapeHtml(m.tag) + '</span><br>' : "") +
            m.text +
            rxHtml +
          '</div>' +
          '<div class="pm9-msg-foot">' +
            '<span>' + U.escapeHtml(m.time || "") + '</span>' +
            (canDelete
              ? '<button type="button" class="pm9-msg-act del" data-del-msg="' + U.escapeHtml(m.id) + '" title="Xabarni o‘chirish">🗑️</button>'
              : "") +
            (canModSender
              ? '<button type="button" class="pm9-msg-act" data-mod-uid="' + U.escapeHtml(m.senderId) + '" data-mod-nick="' + U.escapeHtml(m.sender) + '" title="Foydalanuvchini moderatsiya qilish">🛡️</button>'
              : "") +
          '</div>' +
        '</div>'
      );
    }).join("");

    /* Hodisalarni ulash */
    box.querySelectorAll("[data-rx-msg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        PM.toggleReaction(btn.getAttribute("data-rx-msg"), btn.getAttribute("data-rx-em"));
        PM.renderRoomMessages();
      });
    });

    box.querySelectorAll("[data-rx-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mid = btn.getAttribute("data-rx-open");
        PM.runtime.openRxMsgId = PM.runtime.openRxMsgId === mid ? null : mid;
        PM.renderRoomMessages();
      });
    });

    box.querySelectorAll("[data-del-msg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        PM.deleteMessage(roomId, btn.getAttribute("data-del-msg"));
        PM.renderRoomMessages();
      });
    });

    box.querySelectorAll("[data-mod-uid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        PM.openModerationModal({
          id: btn.getAttribute("data-mod-uid"),
          nick: btn.getAttribute("data-mod-nick")
        });
      });
    });

    box.scrollTop = box.scrollHeight;
  };

  /* ==================== 3. TEZKOR CHIPS VA COMPOSER ==================== */
  PM.renderRoomQuickStrip = function () {
    const strip = document.getElementById("pm9-quick-strip");
    const roomId = PM.runtime.activeRoomId;
    if (!strip || !roomId) return;

    if (roomId === "global") {
      strip.style.display = "flex";
      strip.innerHTML = PM.GLOBAL_TAGS.map(function (tag) {
        return (
          '<button type="button" class="pm9-chip ' +
          (PM.runtime.activeGlobalTag === tag ? "active" : "") +
          '" data-gtag="' + U.escapeHtml(tag) + '">' + U.escapeHtml(tag) + '</button>'
        );
      }).join("");
      strip.querySelectorAll("[data-gtag]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          PM.runtime.activeGlobalTag = btn.getAttribute("data-gtag");
          PM.renderRoomQuickStrip();
          PM.renderRoomComposer();
        });
      });
      return;
    }

    if (roomId === "ai") {
      const prompts =
        typeof PM.getAiQuickPrompts === "function"
          ? PM.getAiQuickPrompts()
          : [
              "📘 Virxov triadasi nima?",
              "📘 Sudan III va Kongo qizil farqi",
              "📘 Nekroz yadro bosqichlari"
            ];
      strip.style.display = "flex";
      strip.innerHTML = prompts
        .map(function (p) {
          return '<button type="button" class="pm9-chip" data-ai-prompt="' + U.escapeHtml(p) + '">' + U.escapeHtml(p) + '</button>';
        })
        .join("");
      strip.querySelectorAll("[data-ai-prompt]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const inp = document.getElementById("pm9-msg-inp");
          if (inp) inp.value = btn.getAttribute("data-ai-prompt");
          PM.sendActiveRoomMessage();
        });
      });
      return;
    }

    strip.style.display = "none";
    strip.innerHTML = "";
  };

  PM.renderRoomComposer = function () {
    const wrap = document.getElementById("pm9-composer-wrap");
    const roomId = PM.runtime.activeRoomId;
    if (!wrap || !roomId) return;

    const room = PM.getRoomById(roomId);
    const u = U.getCurrentUser();

    if (room && room.readOnly) {
      wrap.innerHTML =
        '<div class="pm9-readonly-bar">📢 Kafedra rasmiy kanali — talabalar uchun faqat o‘qish va reaksiya bosish rejimi</div>';
      return;
    }

    if (roomId === "ai" && PM.runtime.examLocked) {
      wrap.innerHTML =
        '<div class="pm9-readonly-bar" style="color:var(--pm9-danger);">🔒 Imtihon / vaziyatli masala vaqtida PathoAI vaqtincha o‘chirilgan</div>';
      return;
    }

    let ph = "Xabar yozing...";
    if (roomId === "ai") {
      ph = u.isPro
        ? "Klinik masala yoki chuqur savol yozing (PRO)..."
        : "Darslik va mavzular bo‘yicha savol yozing...";
    } else if (roomId === "channel") {
      ph = "📢 Rasmiy kanalga yangi e’lon joylash...";
    } else if (roomId === "global") {
      ph = PM.runtime.activeGlobalTag + " tegi bilan xabar yozing...";
    } else if (room && room.type === "group") {
      ph = u.group + "-guruhga xabar yozing...";
    }

    wrap.innerHTML =
      '<div class="pm9-composer">' +
        '<input type="text" id="pm9-msg-inp" placeholder="' + U.escapeHtml(ph) + '" autocomplete="off">' +
        '<button type="button" class="pm9-send-btn" id="pm9-send-btn" title="Yuborish">➤</button>' +
      '</div>';

    const inp = document.getElementById("pm9-msg-inp");
    const sendBtn = document.getElementById("pm9-send-btn");
    sendBtn.addEventListener("click", function () {
      PM.sendActiveRoomMessage();
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        PM.sendActiveRoomMessage();
      }
    });
  };

  PM.sendActiveRoomMessage = async function () {
    const roomId = PM.runtime.activeRoomId;
    const inp = document.getElementById("pm9-msg-inp");
    if (!roomId || !inp) return;

    const raw = (inp.value || "").trim();
    if (!raw) return;

    const spamCheck = PM.checkAntiSpam(roomId);
    if (!spamCheck.ok) {
      U.toast(spamCheck.reason);
      return;
    }

    const u = U.getCurrentUser();
    inp.value = "";

    const msgPayload = {
      senderId: u.id,
      sender: roomId === "channel" ? (u.nick + " (Rasmiy)") : u.nick,
      role: roomId === "channel" ? "channel" : "me",
      isPro: u.isPro,
      text: U.escapeHtml(raw)
    };

    if (roomId === "global" && PM.runtime.activeGlobalTag !== "#Umumiy") {
      msgPayload.tag = PM.runtime.activeGlobalTag;
    }

    PM.addMessage(roomId, msgPayload);
    PM.renderRoomMessages();

    if (roomId === "ai") {
      if (typeof PM.handleAiPrompt === "function") {
        await PM.handleAiPrompt(raw);
      } else {
        PM.addMessage("ai", {
          senderId: "patho_ai",
          sender: "PathoAI",
          role: "ai",
          text: "🤖 PathoAI dvigateli (9.3-qism — js/09-chat-ai.js) yuklangach to‘liq javob beradi."
        });
        PM.renderRoomMessages();
      }
    }
  };

  /* ==================== 4. DM KATALOGI VA MODERATSIYA MODALLARI ==================== */
  function openDmDirectoryModal() {
    ensureOverlayAndModals();
    const inp = document.getElementById("pm9-dm-search-inp");
    if (inp) inp.value = "";
    renderDmDirectory();
    document.getElementById("pm9-dm-modal").classList.add("open");
  }

  function renderDmDirectory() {
    const listEl = document.getElementById("pm9-dm-dir-list");
    if (!listEl) return;
    const u = U.getCurrentUser();
    const q = (document.getElementById("pm9-dm-search-inp")?.value || "").trim().toLowerCase();

    const people = (PM.store.directory || []).filter(function (p) {
      if (p.id === u.id) return false;
      if (!q) return true;
      return (p.nick + " " + p.faculty + " " + p.group + " " + p.role).toLowerCase().includes(q);
    });

    if (!people.length) {
      listEl.innerHTML = '<div class="pm9-empty">Foydalanuvchi topilmadi.</div>';
      return;
    }

    listEl.innerHTML = people.map(function (p) {
      return (
        '<div class="pm9-chat-card" data-pick-dm="' + U.escapeHtml(p.id) + '" style="box-shadow:none;">' +
          '<div class="pm9-ava" style="width:42px; height:42px; border-radius:14px; font-size:17px; background:' +
          (p.role === "teacher" ? "linear-gradient(135deg,#1d4ed8,#7c3aed)" : "linear-gradient(135deg,#0ea5e9,#10b981)") + ';">' +
            U.escapeHtml(p.nick.charAt(0).toUpperCase()) +
          '</div>' +
          '<div class="pm9-chat-meta">' +
            '<div class="pm9-chat-name">' + U.escapeHtml(p.nick) +
              (p.role === "teacher" ? ' <span class="pm9-role-badge">Ustoz</span>' : "") +
              (p.isPro ? ' <span class="pm9-role-badge pro">PRO</span>' : "") +
            '</div>' +
            '<div class="pm9-chat-prev">' + U.escapeHtml(p.faculty + " • " + p.group + "-guruh") + '</div>' +
          '</div>' +
          '<span class="pm9-pill-btn primary" style="min-height:32px; padding:4px 10px;">Ochish</span>' +
        '</div>'
      );
    }).join("");

    listEl.querySelectorAll("[data-pick-dm]").forEach(function (card) {
      card.addEventListener("click", function () {
        const pid = card.getAttribute("data-pick-dm");
        const peer = people.find(function (x) { return x.id === pid; });
        if (!peer) return;
        document.getElementById("pm9-dm-modal").classList.remove("open");
        const rid = PM.openOrCreateDM(peer);
        PM.renderChatView();
        if (rid) PM.openRoom(rid);
      });
    });
  }

  PM.openModerationModal = function (targetUser) {
    if (!U.canModerate()) {
      U.toast("🔒 Moderatsiya faqat o‘qituvchi va adminlar uchun.");
      return;
    }
    ensureOverlayAndModals();
    const body = document.getElementById("pm9-mod-body");
    const blocked = PM.store.moderation.blockedUsers || [];
    const muted = PM.store.moderation.mutedUsers || {};

    let targetHtml = "";
    if (targetUser && targetUser.id) {
      const isBlk = PM.isUserBlocked(targetUser.id);
      targetHtml =
        '<div style="background:var(--pm9-card-soft); border:1.5px solid var(--pm9-border); border-radius:18px; padding:13px; margin-bottom:14px;">' +
          '<div style="font-size:13.5px; font-weight:900; margin-bottom:8px;">👤 Tanlangan: ' + U.escapeHtml(targetUser.nick) + '</div>' +
          '<div style="display:flex; flex-wrap:wrap; gap:8px;">' +
            '<button type="button" class="pm9-pill-btn" id="pm9-mod-mute10">⏳ 10 daq mute</button>' +
            '<button type="button" class="pm9-pill-btn" id="pm9-mod-mute60">⏳ 1 soat mute</button>' +
            '<button type="button" class="pm9-pill-btn danger" id="pm9-mod-toggle-blk">' + (isBlk ? "✅ Blokdan chiqarish" : "🚫 Chatda bloklash") + '</button>' +
          '</div>' +
        '</div>';
    }

    const blockedHtml = blocked.length
      ? blocked.map(function (uidStr) {
          const found = (PM.store.directory || []).find(function (d) { return d.id === uidStr; });
          const label = found ? found.nick : uidStr;
          return (
            '<div style="display:flex; justify-content:space-between; align-items:center; padding:9px 11px; border-radius:12px; background:var(--pm9-card-soft); margin-bottom:6px;">' +
              '<b style="font-size:13px;">🚫 ' + U.escapeHtml(label) + '</b>' +
              '<button type="button" class="pm9-pill-btn" data-unblock="' + U.escapeHtml(uidStr) + '" style="min-height:30px; padding:4px 10px;">Ochish</button>' +
            '</div>'
          );
        }).join("")
      : '<div style="font-size:12.5px; color:var(--pm9-muted); margin-bottom:12px;">Bloklangan foydalanuvchilar yo‘q.</div>';

    const activeMuted = Object.keys(muted).filter(function (k) { return muted[k] > Date.now(); });
    const mutedHtml = activeMuted.length
      ? activeMuted.map(function (uidStr) {
          const minsLeft = Math.ceil((muted[uidStr] - Date.now()) / 60000);
          return (
            '<div style="display:flex; justify-content:space-between; align-items:center; padding:9px 11px; border-radius:12px; background:var(--pm9-card-soft); margin-bottom:6px;">' +
              '<b style="font-size:13px;">⏳ ' + U.escapeHtml(uidStr) + ' (' + minsLeft + ' daq)</b>' +
              '<button type="button" class="pm9-pill-btn" data-unmute="' + U.escapeHtml(uidStr) + '" style="min-height:30px; padding:4px 10px;">Bekor qilish</button>' +
            '</div>'
          );
        }).join("")
      : '<div style="font-size:12.5px; color:var(--pm9-muted);">Vaqtinchalik cheklangan (mute) foydalanuvchilar yo‘q.</div>';

    body.innerHTML =
      targetHtml +
      '<div class="pm9-sec-label" style="margin-bottom:6px;"><span>Bloklangan foydalanuvchilar</span></div>' +
      blockedHtml +
      '<div class="pm9-sec-label" style="margin-top:12px; margin-bottom:6px;"><span>Vaqtinchalik cheklov (Mute)</span></div>' +
      mutedHtml;

    if (targetUser && targetUser.id) {
      document.getElementById("pm9-mod-mute10").addEventListener("click", function () {
        PM.muteUser(targetUser.id, 10, targetUser.nick);
        PM.openModerationModal(targetUser);
      });
      document.getElementById("pm9-mod-mute60").addEventListener("click", function () {
        PM.muteUser(targetUser.id, 60, targetUser.nick);
        PM.openModerationModal(targetUser);
      });
      document.getElementById("pm9-mod-toggle-blk").addEventListener("click", function () {
        PM.toggleBlockUser(targetUser.id, targetUser.nick);
        PM.openModerationModal(targetUser);
      });
    }

    body.querySelectorAll("[data-unblock]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        PM.toggleBlockUser(btn.getAttribute("data-unblock"));
        PM.openModerationModal();
      });
    });

    body.querySelectorAll("[data-unmute]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        delete PM.store.moderation.mutedUsers[btn.getAttribute("data-unmute")];
        PM.saveStore();
        U.toast("✅ Cheklov bekor qilindi");
        PM.openModerationModal();
      });
    });

    document.getElementById("pm9-mod-modal").classList.add("open");
  };

  /* ==================== 5. HODISALARGA ULANISH ==================== */
  PM.initRoomsUI = function () {
    ensureOverlayAndModals();
    PM.renderChatView();
    PM.syncUnreadBadges();
  };

  window.addEventListener("pm:tabChanged", function (e) {
    const tab = e && e.detail && (e.detail.tab || e.detail.view || e.detail);
    if (tab === "chat" || tab === "view-chat") {
      PM.renderChatView();
    }
  });

  window.addEventListener("pm:openModule", function (e) {
    const mod = e && e.detail && (e.detail.module || e.detail.id || e.detail);
    if (mod === "chat") {
      PM.renderChatView();
    } else if (mod === "ai" || mod === "patho-ai") {
      PM.openRoom("ai");
    }
  });

  window.addEventListener("pm:ready", function () {
    PM.initRoomsUI();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      PM.initRoomsUI();
    });
  } else {
    PM.initRoomsUI();
  }
})();
