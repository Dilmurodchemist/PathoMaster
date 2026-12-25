/**
 * PathoMaster v3.0 — 7.1: Video Darslar va Media/Kutubxona Markazi Asosi
 * Fayl: js/07-video-library.js
 * Global obyekt: window.PM_VIDEO_LIB
 *
 * Vazifasi:
 *  - #pm-overlays-root ichida umumiy Media & Kutubxona overlay (Video darslar | PathoShorts | Kutubxona)
 *  - Video darslar moduli: mavzu bo'yicha filtr, qidiruv, YouTube embed / MP4 pleyer
 *  - Admin CRUD: video qo'shish, tahrirlash, o'chirish, Oddiy / PRO ajratish
 *  - 7.2 (PathoShorts + AI Reels Ruletka) va 7.3 (Kutubxona) uchun umumiy API va konteynerlar
 *  - Yorug'/tungi mavzu (CSS variables), telefon va planshet (Redmi Pad 2) sensorli boshqaruv
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'pm_v3_video_lib_v1';

  const DEFAULT_TOPICS = [
    { id: 't1', num: 1, title: 'Distrofiya' },
    { id: 't2', num: 2, title: 'Nekroz va Apoptoz' },
    { id: 't3', num: 3, title: "Yallig'lanish" },
    { id: 't4', num: 4, title: 'Tromboz va Emboliya' },
    { id: 't5', num: 5, title: "O'smalar" }
  ];

  const DEFAULT_VIDEOS = [
    {
      id: 'vid_demo_1',
      topicId: 't1',
      title: "Parenximatoz va mezenximal distrofiyalar — to'liq video ma'ruza",
      desc: "Yog'li distrofiya (yo'lbars yuragi, g'oz jigari), gialinoz va amiloidozning makro- va mikroskopik belgilari.",
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      duration: '18:40',
      tier: 'free',
      author: 'Dots. A. Karimov',
      views: 312,
      createdAt: '2026-12-01'
    },
    {
      id: 'vid_demo_2',
      topicId: 't4',
      title: 'Tromboz, Virxov triadasi va TELA patogenezi (Klinik tahlil)',
      desc: "Hayot davomidagi trombni o'limdan keyingi laxtadan farqlash, Zahn chiziqlari va o'pka arteriyasi tromboemboliyasi.",
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
      duration: '14:25',
      tier: 'pro',
      author: 'Prof. M. Raximova',
      views: 198,
      createdAt: '2026-12-05'
    },
    {
      id: 'vid_demo_3',
      topicId: 't2',
      title: 'Nekroz yadro bosqichlari va Apoptoz farqi (Amaliy ko‘rsatma)',
      desc: 'Kariopiknoz, karioreksis, kariolizis hamda koagulyatsion va kollikvatsion nekroz preparatlari.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
      duration: '11:15',
      tier: 'free',
      author: 'Ass. D. Saidov',
      views: 245,
      createdAt: '2026-12-09'
    }
  ];

  /* ==================== YORDAMCHI FUNKSIYALAR ==================== */
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function parseYouTubeId(url) {
    if (!url) return null;
    const s = String(url).trim();
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
      /^([A-Za-z0-9_-]{11})$/
    ];
    for (let i = 0; i < patterns.length; i++) {
      const m = s.match(patterns[i]);
      if (m && m[1]) return m[1];
    }
    return null;
  }

  function getYtThumb(url) {
    const id = parseYouTubeId(url);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
  }

  function isProUser() {
    const st = window.PM_STATE || {};
    if (st.user && typeof st.user.isPro === 'boolean') return st.user.isPro;
    if (typeof st.isPro === 'boolean') return st.isPro;
    return false;
  }

  function canManageVideos() {
    const st = window.PM_STATE || {};
    const role = (st.user && st.user.role) || st.role || '';
    if (window.PM_ROLES && typeof window.PM_ROLES.hasPermission === 'function') {
      if (
        window.PM_ROLES.hasPermission(role, 'manage_content') ||
        window.PM_ROLES.hasPermission(role, 'upload_videos') ||
        window.PM_ROLES.hasPermission(role, 'manage_all')
      ) {
        return true;
      }
    }
    const adminRoles = ['super_admin', 'enhanced_admin', 'content_admin', 'dept_head', 'supervisor_admin', 'admin', 'teacher'];
    return adminRoles.includes(String(role).toLowerCase()) || !!st.isStaff || !!st.staffUnlocked;
  }

  function getTopicsList() {
    try {
      if (window.PM_TOPICS && typeof window.PM_TOPICS.getTopics === 'function') {
        const list = window.PM_TOPICS.getTopics();
        if (Array.isArray(list) && list.length) {
          return list.map((t, idx) => ({
            id: t.id || 't' + (idx + 1),
            num: t.num || idx + 1,
            title: t.title || t.name || 'Mavzu ' + (idx + 1)
          }));
        }
      }
    } catch (e) {}
    return DEFAULT_TOPICS;
  }

  function getTopicLabel(topicId) {
    const found = getTopicsList().find(t => t.id === topicId);
    return found ? `${found.num}-mavzu: ${found.title}` : 'Umumiy fan';
  }

  function toast(msg) {
    if (window.PM_APP && typeof window.PM_APP.toast === 'function') {
      window.PM_APP.toast(msg);
      return;
    }
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    let el = document.getElementById('pm-vl-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pm-vl-toast';
      el.className = 'pm-vl-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ==================== STILLAR (LIGHT / DARK + TABLET MOSLIK) ==================== */
  function injectStyles() {
    if (document.getElementById('pm-vl-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-vl-styles';
    style.textContent = `
      .pm-vl-overlay {
        position: fixed;
        inset: 0;
        z-index: 900;
        background: var(--bg, #F1F5F9);
        color: var(--text, #0F172A);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .pm-vl-overlay.open { display: flex; }

      .pm-vl-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
      }
      .pm-vl-head-title {
        font-size: 16px;
        font-weight: 900;
        text-align: center;
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pm-vl-btn {
        border: 1px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        border-radius: 12px;
        padding: 8px 12px;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: transform 0.12s ease, opacity 0.15s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .pm-vl-btn:active { transform: scale(0.96); }
      .pm-vl-btn.primary {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        border-color: transparent;
      }
      .pm-vl-btn.emerald {
        background: linear-gradient(135deg, #059669, var(--emerald, #10B981));
        color: #fff;
        border-color: transparent;
      }
      .pm-vl-btn.danger {
        background: rgba(239, 68, 68, 0.12);
        border-color: rgba(239, 68, 68, 0.35);
        color: var(--danger, #EF4444);
      }

      .pm-vl-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        padding: 10px 14px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
      }
      .pm-vl-tab {
        padding: 10px 6px;
        border-radius: 13px;
        text-align: center;
        font-size: 12.5px;
        font-weight: 800;
        color: var(--muted, #64748B);
        background: var(--card-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        cursor: pointer;
        transition: 0.18s;
      }
      .pm-vl-tab.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
        border-color: transparent;
      }

      .pm-vl-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px calc(28px + env(safe-area-inset-bottom, 0px));
        -webkit-overflow-scrolling: touch;
      }
      .pm-vl-body.shorts-mode {
        padding: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .pm-vl-toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
        align-items: center;
      }
      .pm-vl-search {
        flex: 1;
        min-width: 180px;
        padding: 11px 14px;
        border-radius: 14px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 600;
        outline: none;
      }
      .pm-vl-search:focus { border-color: var(--primary, #2563EB); }

      .pm-vl-chips {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 6px;
        margin-bottom: 12px;
        scrollbar-width: none;
      }
      .pm-vl-chips::-webkit-scrollbar { display: none; }
      .pm-vl-chip {
        padding: 7px 12px;
        border-radius: 99px;
        background: var(--card, #FFFFFF);
        border: 1.5px solid var(--border, #E2E8F0);
        color: var(--muted, #64748B);
        font-size: 12px;
        font-weight: 800;
        white-space: nowrap;
        cursor: pointer;
      }
      .pm-vl-chip.active {
        border-color: var(--primary, #2563EB);
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }

      .pm-vl-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }
      @media (min-width: 680px) {
        .pm-vl-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (min-width: 1080px) {
        .pm-vl-grid { grid-template-columns: repeat(3, 1fr); }
      }

      .pm-vl-card {
        background: var(--card, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 20px;
        overflow: hidden;
        box-shadow: var(--shadow, 0 8px 24px rgba(15, 23, 42, 0.06));
        display: flex;
        flex-direction: column;
      }
      .pm-vl-thumb {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: linear-gradient(135deg, #0F172A, #1E3A8A, #4C1D95);
        overflow: hidden;
        cursor: pointer;
      }
      .pm-vl-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .pm-vl-play-badge {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(15, 23, 42, 0.25);
      }
      .pm-vl-play-circle {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.92);
        color: #1E3A8A;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
      }
      .pm-vl-dur {
        position: absolute;
        right: 10px;
        bottom: 10px;
        background: rgba(15, 23, 42, 0.82);
        color: #fff;
        font-size: 11px;
        font-weight: 800;
        padding: 3px 8px;
        border-radius: 8px;
      }
      .pm-vl-tier {
        position: absolute;
        left: 10px;
        top: 10px;
        font-size: 10.5px;
        font-weight: 900;
        padding: 4px 9px;
        border-radius: 99px;
        color: #fff;
      }
      .pm-vl-tier.free { background: rgba(16, 185, 129, 0.92); }
      .pm-vl-tier.pro { background: linear-gradient(135deg, #F59E0B, #D97706); }

      .pm-vl-card-body {
        padding: 13px 14px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex: 1;
      }
      .pm-vl-topic-pill {
        display: inline-block;
        align-self: flex-start;
        font-size: 10.5px;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 8px;
        background: rgba(37, 99, 235, 0.12);
        color: var(--primary, #2563EB);
      }
      .pm-vl-card-title {
        font-size: 14.5px;
        font-weight: 900;
        line-height: 1.35;
      }
      .pm-vl-card-desc {
        font-size: 12px;
        color: var(--muted, #64748B);
        line-height: 1.45;
      }
      .pm-vl-card-foot {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--border, #E2E8F0);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11.5px;
        color: var(--muted, #64748B);
      }

      /* MODAL (PLEYER VA ADMIN FORMA) */
      .pm-vl-modal {
        position: fixed;
        inset: 0;
        z-index: 950;
        background: rgba(9, 13, 22, 0.7);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      .pm-vl-modal.open { display: flex; }
      .pm-vl-modal-box {
        width: 100%;
        max-width: 680px;
        max-height: 90vh;
        overflow-y: auto;
        background: var(--card, #FFFFFF);
        color: var(--text, #0F172A);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 24px;
        padding: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
      }
      .pm-vl-player-wrap {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 16px;
        overflow: hidden;
        background: #000;
        margin: 10px 0 12px;
      }
      .pm-vl-player-wrap iframe,
      .pm-vl-player-wrap video {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
      }

      .pm-vl-field { margin-bottom: 11px; }
      .pm-vl-field label {
        display: block;
        font-size: 12px;
        font-weight: 800;
        color: var(--muted, #64748B);
        margin-bottom: 5px;
      }
      .pm-vl-field input,
      .pm-vl-field select,
      .pm-vl-field textarea {
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC);
        color: var(--text, #0F172A);
        font-size: 13px;
        font-weight: 600;
        outline: none;
      }
      .pm-vl-row-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .pm-vl-toast {
        position: fixed;
        top: 18px;
        left: 50%;
        transform: translateX(-50%) translateY(-16px);
        background: #0F172A;
        color: #fff;
        padding: 10px 16px;
        border-radius: 14px;
        font-size: 12.5px;
        font-weight: 700;
        z-index: 1100;
        opacity: 0;
        pointer-events: none;
        transition: 0.25s;
      }
      .pm-vl-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== ASOSIY OBYEKT ==================== */
  const PM_VIDEO_LIB = {
    state: {
      videos: [],
      activeTab: 'videos', // 'videos' | 'shorts' | 'library'
      topicFilter: 'all',
      tierFilter: 'all',
      searchQuery: '',
      editingVideoId: null
    },

    // Yordamchi API (7.2 va 7.3 modullari foydalanadi)
    esc,
    parseYouTubeId,
    getYtThumb,
    isProUser,
    canManageVideos,
    getTopicsList,
    getTopicLabel,
    toast,

    init() {
      injectStyles();
      this.loadState();
      this.ensureOverlayDom();
      this.bindGlobalEvents();
    },

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.videos) && parsed.videos.length) {
            this.state.videos = parsed.videos;
            return;
          }
        }
      } catch (e) {}
      this.state.videos = DEFAULT_VIDEOS.slice();
    },

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ videos: this.state.videos }));
      } catch (e) {}
    },

    ensureOverlayDom() {
      if (document.getElementById('pm-vl-overlay')) return;
      const root = document.getElementById('pm-overlays-root') || document.body;
      const div = document.createElement('div');
      div.id = 'pm-vl-overlay';
      div.className = 'pm-vl-overlay';
      div.innerHTML = `
        <div class="pm-vl-head">
          <button class="pm-vl-btn" id="pm-vl-back-btn">← Orqaga</button>
          <div class="pm-vl-head-title" id="pm-vl-title">🎬 Video va Kutubxona</div>
          <span class="pm-vl-btn" id="pm-vl-tier-badge" style="pointer-events:none;">⚡ ODDIY</span>
        </div>
        <div class="pm-vl-tabs">
          <button class="pm-vl-tab active" data-tab="videos">🎬 Video darslar</button>
          <button class="pm-vl-tab" data-tab="shorts">📱 PathoShorts</button>
          <button class="pm-vl-tab" data-tab="library">📖 Kutubxona</button>
        </div>
        <div class="pm-vl-body" id="pm-vl-body"></div>
      `;
      root.appendChild(div);

      // Pleyer va Admin modallari
      const modalRoot = document.getElementById('pm-modals-root') || document.body;
      if (!document.getElementById('pm-vl-modal')) {
        const m = document.createElement('div');
        m.id = 'pm-vl-modal';
        m.className = 'pm-vl-modal';
        m.innerHTML = `<div class="pm-vl-modal-box" id="pm-vl-modal-box"></div>`;
        m.addEventListener('click', (e) => {
          if (e.target === m) this.closeModal();
        });
        modalRoot.appendChild(m);
      }

      document.getElementById('pm-vl-back-btn').addEventListener('click', () => this.close());
      div.querySelectorAll('.pm-vl-tab').forEach(btn => {
        btn.addEventListener('click', () => this.switchTab(btn.getAttribute('data-tab')));
      });
    },

    bindGlobalEvents() {
      if (this._bound) return;
      this._bound = true;

      window.addEventListener('pm:openModule', (e) => {
        const d = (e && e.detail) || {};
        if (d.module === 'videos' || d.module === 'shorts' || d.module === 'library') {
          this.open({ module: d.module, topicId: d.topicId || 'all' });
        }
      });
    },

    open(opts) {
      this.ensureOverlayDom();
      const o = opts || {};
      const mod = o.module || 'videos';
      if (o.topicId) this.state.topicFilter = o.topicId;

      const overlay = document.getElementById('pm-vl-overlay');
      overlay.classList.add('open');

      const badge = document.getElementById('pm-vl-tier-badge');
      if (badge) {
        badge.textContent = isProUser() ? '👑 PRO' : '⚡ ODDIY';
      }

      this.switchTab(mod);
    },

    close() {
      this.closeModal();
      if (typeof this.stopShortsMedia === 'function') this.stopShortsMedia();
      const overlay = document.getElementById('pm-vl-overlay');
      if (overlay) overlay.classList.remove('open');
    },

    switchTab(tab) {
      this.state.activeTab = tab;
      if (tab !== 'shorts' && typeof this.stopShortsMedia === 'function') {
        this.stopShortsMedia();
      }
      const overlay = document.getElementById('pm-vl-overlay');
      if (!overlay) return;
      overlay.querySelectorAll('.pm-vl-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
      });

      const body = document.getElementById('pm-vl-body');
      body.classList.toggle('shorts-mode', tab === 'shorts');

      const titleMap = {
        videos: '🎬 Video darslar',
        shorts: '📱 PathoShorts & Ruletka',
        library: '📖 Kutubxona'
      };
      document.getElementById('pm-vl-title').textContent = titleMap[tab] || 'Media';

      if (tab === 'videos') {
        this.renderVideos(body);
      } else if (tab === 'shorts') {
        if (typeof this.renderShorts === 'function') {
          this.renderShorts(body);
        } else {
          body.innerHTML = `<div style="padding:28px;text-align:center;color:var(--muted);">7.2 moduli (07-video-shorts.js) ulanmagan.</div>`;
        }
      } else if (tab === 'library') {
        if (typeof this.renderLibrary === 'function') {
          this.renderLibrary(body);
        } else {
          body.innerHTML = `<div style="padding:28px;text-align:center;color:var(--muted);">7.3 moduli (07-library.js) ulanmagan.</div>`;
        }
      }
    },

    /* ==================== VIDEO DARSLAR RENDERI ==================== */
    renderVideos(container) {
      const topics = getTopicsList();
      const admin = canManageVideos();
      const q = (this.state.searchQuery || '').toLowerCase().trim();

      const filtered = this.state.videos.filter(v => {
        const tOk = this.state.topicFilter === 'all' || v.topicId === this.state.topicFilter;
        const tierOk = this.state.tierFilter === 'all' || v.tier === this.state.tierFilter;
        const qOk = !q || (v.title + ' ' + v.desc + ' ' + v.author).toLowerCase().includes(q);
        return tOk && tierOk && qOk;
      });

      const chipsHtml = [
        `<button class="pm-vl-chip ${this.state.topicFilter === 'all' ? 'active' : ''}" data-topic="all">Barcha mavzular</button>`
      ].concat(
        topics.map(t => `<button class="pm-vl-chip ${this.state.topicFilter === t.id ? 'active' : ''}" data-topic="${esc(t.id)}">${t.num}. ${esc(t.title)}</button>`)
      ).join('');

      const cardsHtml = filtered.length
        ? filtered.map(v => {
            const thumb = v.sourceType === 'youtube' ? getYtThumb(v.url) : '';
            const locked = v.tier === 'pro' && !isProUser() && !admin;
            return `
              <div class="pm-vl-card">
                <div class="pm-vl-thumb" data-play="${esc(v.id)}">
                  ${thumb ? `<img src="${esc(thumb)}" alt="${esc(v.title)}" loading="lazy">` : ''}
                  <span class="pm-vl-tier ${v.tier === 'pro' ? 'pro' : 'free'}">${v.tier === 'pro' ? '👑 PRO' : '⚡ ODDIY'}</span>
                  <span class="pm-vl-dur">${esc(v.duration || 'Video')}</span>
                  <div class="pm-vl-play-badge">
                    <div class="pm-vl-play-circle">${locked ? '🔒' : '▶'}</div>
                  </div>
                </div>
                <div class="pm-vl-card-body">
                  <span class="pm-vl-topic-pill">${esc(getTopicLabel(v.topicId))}</span>
                  <div class="pm-vl-card-title">${esc(v.title)}</div>
                  <div class="pm-vl-card-desc">${esc(v.desc)}</div>
                  <div class="pm-vl-card-foot">
                    <span>👨‍⚕️ ${esc(v.author || 'Kafedra')} • 👁️ ${v.views || 0}</span>
                    <div style="display:flex;gap:6px;">
                      ${admin ? `<button class="pm-vl-btn" style="padding:5px 8px;font-size:11px;" data-edit="${esc(v.id)}">✏️</button>
                                 <button class="pm-vl-btn danger" style="padding:5px 8px;font-size:11px;" data-del="${esc(v.id)}">🗑️</button>` : ''}
                      <button class="pm-vl-btn primary" style="padding:6px 11px;font-size:11.5px;" data-play="${esc(v.id)}">${locked ? '🔒 PRO' : 'Ko‘rish'}</button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')
        : `<div style="text-align:center;padding:36px 16px;color:var(--muted);">🎬 Tanlangan filtr bo‘yicha video dars topilmadi.</div>`;

      container.innerHTML = `
        <div class="pm-vl-toolbar">
          <input type="text" class="pm-vl-search" id="pm-vl-search-inp" placeholder="Video dars qidirish..." value="${esc(this.state.searchQuery)}">
          <select class="pm-vl-btn" id="pm-vl-tier-sel" style="padding:10px 10px;">
            <option value="all" ${this.state.tierFilter === 'all' ? 'selected' : ''}>Barchasi</option>
            <option value="free" ${this.state.tierFilter === 'free' ? 'selected' : ''}>⚡ Oddiy</option>
            <option value="pro" ${this.state.tierFilter === 'pro' ? 'selected' : ''}>👑 PRO</option>
          </select>
          ${admin ? `<button class="pm-vl-btn primary" id="pm-vl-add-btn">➕ Video qo‘shish</button>` : ''}
        </div>
        <div class="pm-vl-chips" id="pm-vl-topic-chips">${chipsHtml}</div>
        <div class="pm-vl-grid">${cardsHtml}</div>
      `;

      // Hodisalar
      const searchInp = document.getElementById('pm-vl-search-inp');
      searchInp.addEventListener('input', (e) => {
        this.state.searchQuery = e.target.value;
        this.renderVideos(container);
      });
      document.getElementById('pm-vl-tier-sel').addEventListener('change', (e) => {
        this.state.tierFilter = e.target.value;
        this.renderVideos(container);
      });
      container.querySelectorAll('#pm-vl-topic-chips .pm-vl-chip').forEach(ch => {
        ch.addEventListener('click', () => {
          this.state.topicFilter = ch.getAttribute('data-topic');
          this.renderVideos(container);
        });
      });
      container.querySelectorAll('[data-play]').forEach(el => {
        el.addEventListener('click', () => this.openVideoPlayer(el.getAttribute('data-play')));
      });
      if (admin) {
        const addBtn = document.getElementById('pm-vl-add-btn');
        if (addBtn) addBtn.addEventListener('click', () => this.openVideoForm(null));
        container.querySelectorAll('[data-edit]').forEach(el => {
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openVideoForm(el.getAttribute('data-edit'));
          });
        });
        container.querySelectorAll('[data-del]').forEach(el => {
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteVideo(el.getAttribute('data-del'));
          });
        });
      }
    },

    /* ==================== VIDEO PLEYER ==================== */
    openVideoPlayer(videoId) {
      const v = this.state.videos.find(x => x.id === videoId);
      if (!v) return;

      if (v.tier === 'pro' && !isProUser() && !canManageVideos()) {
        toast('👑 Bu video dars PRO obunachilar uchun! Profil → PRO bo‘limidan faollashtiring.');
        return;
      }

      v.views = (v.views || 0) + 1;
      this.saveState();

      let mediaHtml = '';
      if (v.sourceType === 'youtube') {
        const ytId = parseYouTubeId(v.url);
        mediaHtml = ytId
          ? `<iframe src="https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
          : `<div style="color:#fff;padding:24px;text-align:center;">YouTube havolasi noto‘g‘ri.</div>`;
      } else {
        mediaHtml = `<video src="${esc(v.url)}" controls playsinline autoplay></video>`;
      }

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <span class="pm-vl-topic-pill">${esc(getTopicLabel(v.topicId))}</span>
          <button class="pm-vl-btn" id="pm-vl-mclose">✕ Yopish</button>
        </div>
        <h3 style="font-size:16px;font-weight:900;line-height:1.35;">${esc(v.title)}</h3>
        <div class="pm-vl-player-wrap">${mediaHtml}</div>
        <p style="font-size:13px;color:var(--muted);line-height:1.5;margin-bottom:14px;">${esc(v.desc)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--muted);">👨‍⚕️ ${esc(v.author || 'Kafedra')} • ⏱️ ${esc(v.duration || '')}</span>
          <button class="pm-vl-btn primary" id="pm-vl-goto-topic">📚 Mavzuga o‘tish →</button>
        </div>
      `;

      document.getElementById('pm-vl-mclose').addEventListener('click', () => this.closeModal());
      document.getElementById('pm-vl-goto-topic').addEventListener('click', () => {
        this.close();
        window.dispatchEvent(new CustomEvent('pm:openModule', { detail: { module: 'topics', topicId: v.topicId } }));
      });
      document.getElementById('pm-vl-modal').classList.add('open');
    },

    /* ==================== ADMIN: VIDEO QO'SHISH / TAHRIRLASH ==================== */
    openVideoForm(videoId) {
      const v = videoId ? this.state.videos.find(x => x.id === videoId) : null;
      this.state.editingVideoId = v ? v.id : null;
      const topics = getTopicsList();

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">${v ? '✏️ Video darsni tahrirlash' : '➕ Yangi video dars'}</h3>
          <button class="pm-vl-btn" id="pm-vl-fclose">✕</button>
        </div>
        <div class="pm-vl-field">
          <label>Video sarlavhasi</label>
          <input type="text" id="vl-f-title" value="${esc(v ? v.title : '')}" placeholder="Masalan: Tromboz va Emboliya — amaliy tahlil">
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Mavzu</label>
            <select id="vl-f-topic">
              ${topics.map(t => `<option value="${esc(t.id)}" ${v && v.topicId === t.id ? 'selected' : ''}>${t.num}. ${esc(t.title)}</option>`).join('')}
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Tarif (Oddiy / PRO)</label>
            <select id="vl-f-tier">
              <option value="free" ${!v || v.tier === 'free' ? 'selected' : ''}>⚡ Oddiy (Bepul)</option>
              <option value="pro" ${v && v.tier === 'pro' ? 'selected' : ''}>👑 PRO</option>
            </select>
          </div>
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Manba turi</label>
            <select id="vl-f-src">
              <option value="youtube" ${!v || v.sourceType === 'youtube' ? 'selected' : ''}>YouTube havola</option>
              <option value="mp4" ${v && v.sourceType === 'mp4' ? 'selected' : ''}>MP4 havola / Fayl</option>
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Davomiyligi</label>
            <input type="text" id="vl-f-dur" value="${esc(v ? v.duration : '12:00')}" placeholder="12:00">
          </div>
        </div>
        <div class="pm-vl-field">
          <label>Video havolasi (YouTube URL yoki MP4 URL)</label>
          <input type="text" id="vl-f-url" value="${esc(v ? v.url : '')}" placeholder="https://www.youtube.com/watch?v=...">
        </div>
        <div class="pm-vl-field">
          <label>Qisqa tavsif</label>
          <textarea id="vl-f-desc" rows="3" placeholder="Video mazmuni...">${esc(v ? v.desc : '')}</textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="pm-vl-fcancel">Bekor qilish</button>
          <button class="pm-vl-btn primary" id="pm-vl-fsave">💾 Saqlash</button>
        </div>
      `;

      document.getElementById('pm-vl-fclose').addEventListener('click', () => this.closeModal());
      document.getElementById('pm-vl-fcancel').addEventListener('click', () => this.closeModal());
      document.getElementById('pm-vl-fsave').addEventListener('click', () => this.saveVideoForm());
      document.getElementById('pm-vl-modal').classList.add('open');
    },

    saveVideoForm() {
      const title = document.getElementById('vl-f-title').value.trim();
      const topicId = document.getElementById('vl-f-topic').value;
      const tier = document.getElementById('vl-f-tier').value;
      const sourceType = document.getElementById('vl-f-src').value;
      const duration = document.getElementById('vl-f-dur').value.trim() || '10:00';
      const url = document.getElementById('vl-f-url').value.trim();
      const desc = document.getElementById('vl-f-desc').value.trim();

      if (!title || !url) {
        toast('⚠️ Sarlavha va video havolasini kiriting!');
        return;
      }
      if (sourceType === 'youtube' && !parseYouTubeId(url)) {
        toast('⚠️ To‘g‘ri YouTube havolasini kiriting!');
        return;
      }

      const author = (window.PM_STATE && window.PM_STATE.user && window.PM_STATE.user.fullName) || 'Kafedra admini';

      if (this.state.editingVideoId) {
        const idx = this.state.videos.findIndex(x => x.id === this.state.editingVideoId);
        if (idx !== -1) {
          Object.assign(this.state.videos[idx], { title, topicId, tier, sourceType, duration, url, desc });
        }
        toast('✅ Video dars yangilandi!');
      } else {
        this.state.videos.unshift({
          id: 'vid_' + Date.now(),
          topicId,
          title,
          desc,
          sourceType,
          url,
          duration,
          tier,
          author,
          views: 0,
          createdAt: new Date().toISOString().slice(0, 10)
        });
        toast('✅ Yangi video dars qo‘shildi!');
      }

      this.saveState();
      this.closeModal();
      const body = document.getElementById('pm-vl-body');
      if (body && this.state.activeTab === 'videos') this.renderVideos(body);
    },

    deleteVideo(videoId) {
      this.state.videos = this.state.videos.filter(x => x.id !== videoId);
      this.saveState();
      toast('🗑️ Video dars o‘chirildi');
      const body = document.getElementById('pm-vl-body');
      if (body && this.state.activeTab === 'videos') this.renderVideos(body);
    },

    closeModal() {
      const m = document.getElementById('pm-vl-modal');
      const box = document.getElementById('pm-vl-modal-box');
      if (m) m.classList.remove('open');
      if (box) box.innerHTML = ''; // Iframe / video ijrosini to'xtatadi
    }
  };

  window.PM_VIDEO_LIB = PM_VIDEO_LIB;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PM_VIDEO_LIB.init());
  } else {
    PM_VIDEO_LIB.init();
  }
  window.addEventListener('pm:ready', () => PM_VIDEO_LIB.init());
})();
