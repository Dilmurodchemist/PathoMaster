/**
 * PathoMaster v3.0 — 7.2: PathoShorts, Saqlanganlar & AI Reels Ruletka (Fixed v3.1)
 * Fayl: js/07-video-shorts.js
 * Kengaytiradi: window.PM_VIDEO_LIB
 */

(function () {
  'use strict';

  const SHORTS_STORAGE_KEY = 'pm_v3_shorts_state_v2';

  const DEFAULT_TEACHER_SHORTS = [
    {
      id: 'sh_t_1',
      topicId: 't1',
      title: 'Yo‘lbars yuragi vs G‘oz jigari — 45 soniyada farqi!',
      caption: "Miokard yog‘li distrofiyasida sariq chiziqlar endokard ostida ko‘rinadi, jigarda esa diffuz sarg‘ayish bo‘ladi. Sudan III bo‘yog‘ini unutmang!",
      sourceType: 'demo',
      url: '',
      duration: '0:45',
      tier: 'free',
      author: 'Dots. A. Karimov',
      likes: 84,
      isTeacher: true,
      accent: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #06B6D4 100%)',
      keyPoints: [
        'Yo‘lbars yuragi — miokardning o‘choqli yog‘li distrofiyasi',
        'G‘oz jigari — gepatotsitlarda diffuz yog‘ to‘planishi',
        'Tasdiqlovchi bo‘yoq: Sudan III (to‘q sariq-qizil)'
      ],
      createdAt: '2026-12-10'
    },
    {
      id: 'sh_t_2',
      topicId: 't2',
      title: 'Kariopiknoz → Karioreksis → Kariolizis (Pi-Re-Li qoidasi)',
      caption: 'Imtihonda eng ko‘p tushadigan yadro o‘zgarishlari ketma-ketligini 1 daqiqada yodlab oling.',
      sourceType: 'demo',
      url: '',
      duration: '0:58',
      tier: 'free',
      author: 'Ass. D. Saidov',
      likes: 112,
      isTeacher: true,
      accent: 'linear-gradient(135deg, #7F1D1D 0%, #DC2626 55%, #F59E0B 100%)',
      keyPoints: [
        '1. Kariopiknoz — yadro burishib kichrayadi',
        '2. Karioreksis — yadro bo‘laklarga parchalanadi',
        '3. Kariolizis — yadro to‘liq erib yo‘qoladi'
      ],
      createdAt: '2026-12-12'
    },
    {
      id: 'sh_t_3',
      topicId: 't4',
      title: 'Trombni o‘limdan keyingi laxtadan 3 belgida ajratish',
      caption: 'Quruq, g‘adir-budur va tomir devoriga yopishgan bo‘lsa — bu hayot davomidagi TROMB. Zahn chiziqlarini mikroskopda ko‘ring.',
      sourceType: 'demo',
      url: '',
      duration: '1:10',
      tier: 'pro',
      author: 'Prof. M. Raximova',
      likes: 96,
      isTeacher: true,
      accent: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 55%, #EC4899 100%)',
      keyPoints: [
        'Tromb: quruq, mo‘rt, g‘adir-budur, devorga yopishgan',
        'Laxta: nam, silliq, elastik, bo‘shliqda erkin yotadi',
        'Mikroskopda trombda Zahn chiziqlari ko‘rinadi'
      ],
      createdAt: '2026-12-14'
    },
    {
      id: 'sh_t_4',
      topicId: 't3',
      title: 'Krupoz vs Difteritik yallig‘lanish — bitta qoida bilan',
      caption: 'Krupoz parda yuzaki va oson ko‘chadi, difteritik esa chuqur birikib, ko‘chirilsa qonaydi.',
      sourceType: 'demo',
      url: '',
      duration: '0:50',
      tier: 'free',
      author: 'Dots. A. Karimov',
      likes: 73,
      isTeacher: true,
      accent: 'linear-gradient(135deg, #065F46 0%, #059669 55%, #10B981 100%)',
      keyPoints: [
        'Krupoz — bir qavatli epiteliy (traxeya, bronx, perikard)',
        'Difteritik — ko‘p qavatli yassi epiteliy (tomoq, ichak)',
        'Difteritik parda ko‘chirilsa chuqur qonaydigan yara qoladi'
      ],
      createdAt: '2026-12-16'
    }
  ];

  const DEFAULT_AI_REELS = [
    {
      id: 'ai_r_1',
      topicId: 't1',
      title: 'Steatoz va Amiloidoz — Tezkor vizual eslatma',
      caption: 'Yog‘li distrofiya (Sudan III) va amiloidoz (Kongo qizil — olma-yashil tovlanish) farqi.',
      sourceType: 'demo',
      url: '',
      duration: '0:55',
      channel: 'PathoMaster AI tanlovi',
      likes: 41,
      isAiCurated: true,
      accent: 'linear-gradient(135deg, #0F172A 0%, #1D4ED8 60%, #7C3AED 100%)',
      keyPoints: [
        'Sudan III → neytral yog‘lar (to‘q sariq-qizil)',
        'Kongo qizil → amiloid (qutblangan nurda olma-yashil)',
        'Admin bu yerga haqiqiy YouTube/MP4 havola ulashi mumkin'
      ]
    },
    {
      id: 'ai_r_2',
      topicId: 't4',
      title: 'Virxov triadasi va TELA patogenezi',
      caption: 'Oyoq chuqur venalaridan uzilgan trombning o‘pka arteriyasiga yetib borish mexanizmi.',
      sourceType: 'demo',
      url: '',
      duration: '0:49',
      channel: 'PathoMaster AI tanlovi',
      likes: 58,
      isAiCurated: true,
      accent: 'linear-gradient(135deg, #1E1B4B 0%, #6D28D9 55%, #DB2777 100%)',
      keyPoints: [
        '1. Endoteliy shikastlanishi',
        '2. Qon oqimining sekinlashishi (staz)',
        '3. Giperkoagulyatsiya → TELA xavfi'
      ]
    }
  ];

  const DEFAULT_ROULETTE_CONFIG = {
    enabled: true,
    durationMin: 10,
    allowMixTeacher: true,
    warningText: '⚠️ Diqqat: AI Reels Ruletka qo‘shimcha ma’lumot va qisqa tanaffus uchun mo‘ljallangan. Asosiy imtihon manbasi sifatida kafedra darsliklaridan foydalaning.'
  };

  /* ==================== STILLAR ==================== */
  function injectShortsStyles() {
    if (document.getElementById('pm-sh-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-sh-styles';
    style.textContent = `
      .pm-sh-root { display:flex; flex-direction:column; height:100%; width:100%; overflow:hidden; background:var(--bg, #0B1120); }
      .pm-sh-topbar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; background:var(--card, #FFFFFF); border-bottom:1px solid var(--border, #E2E8F0); flex-shrink:0; flex-wrap:wrap; }
      .pm-sh-mode-switch { display:inline-flex; background:var(--card-soft, #F1F5F9); border:1px solid var(--border, #E2E8F0); border-radius:12px; padding:3px; gap:3px; flex-wrap:wrap; }
      .pm-sh-mode-btn { border:none; background:transparent; color:var(--muted, #64748B); padding:7px 10px; border-radius:9px; font-size:11.5px; font-weight:800; cursor:pointer; transition:0.18s; white-space:nowrap; }
      .pm-sh-mode-btn.active { background:linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED)); color:#fff; }
      .pm-sh-mode-btn.ai-active { background:linear-gradient(135deg, #EC4899, #8B5CF6); color:#fff; }
      .pm-sh-mode-btn.saved-active { background:linear-gradient(135deg, #F59E0B, #D97706); color:#fff; }
      .pm-sh-subbar { display:flex; align-items:center; gap:6px; padding:7px 12px; background:var(--card, #FFFFFF); border-bottom:1px solid var(--border, #E2E8F0); overflow-x:auto; flex-shrink:0; scrollbar-width:none; }
      .pm-sh-subbar::-webkit-scrollbar { display:none; }
      .pm-sh-warn { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; padding:8px 12px; background:linear-gradient(90deg, rgba(245,158,11,0.16), rgba(239,68,68,0.14)); border-bottom:1.5px solid rgba(245,158,11,0.45); color:var(--text, #0F172A); font-size:11.5px; font-weight:700; line-height:1.4; flex-shrink:0; }
      .pm-sh-timer-pill { display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border-radius:99px; font-size:11.5px; font-weight:900; background:rgba(236,72,153,0.14); color:#EC4899; border:1px solid rgba(236,72,153,0.35); white-space:nowrap; }
      .pm-sh-timer-pill.low { background:rgba(239,68,68,0.18); color:var(--danger, #EF4444); border-color:var(--danger, #EF4444); }
      .pm-sh-stage { position:relative; flex:1; overflow:hidden; background:#070B14; display:flex; justify-content:center; }
      .pm-sh-feed { width:100%; max-width:470px; height:100%; overflow-y:auto; scroll-snap-type:y mandatory; scroll-behavior:smooth; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
      .pm-sh-feed::-webkit-scrollbar { display:none; }
      .pm-sh-slide { position:relative; width:100%; height:100%; min-height:100%; scroll-snap-align:start; scroll-snap-stop:always; background:#0B1120; overflow:hidden; display:flex; align-items:center; justify-content:center; user-select:none; }
      .pm-sh-media-bg { position:absolute; inset:0; background-size:cover; background-position:center; filter:blur(22px) brightness(0.35); transform:scale(1.15); }
      .pm-sh-media-slot { position:relative; z-index:2; width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
      .pm-sh-media-slot iframe, .pm-sh-media-slot video { width:100%; height:100%; border:none; object-fit:cover; background:#000; }
      .pm-sh-poster { position:relative; width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; padding:24px; }
      .pm-sh-poster img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0.8; }
      .pm-sh-demo-card { position:relative; z-index:3; width:100%; max-width:340px; background:rgba(15,23,42,0.58); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.2); border-radius:22px; padding:18px; color:#fff; text-align:left; margin-bottom:44px; }
      .pm-sh-demo-card ul { padding-left:18px; margin:10px 0 0; font-size:13px; line-height:1.55; }
      .pm-sh-demo-card li { margin-bottom:6px; }
      .pm-sh-play-orb { position:relative; z-index:3; width:68px; height:68px; border-radius:50%; background:rgba(255,255,255,0.92); color:#1E3A8A; display:flex; align-items:center; justify-content:center; font-size:24px; box-shadow:0 12px 32px rgba(0,0,0,0.45); }
      .pm-sh-heart-burst { position:absolute; z-index:15; font-size:84px; pointer-events:none; opacity:0; transform:scale(0.3); }
      .pm-sh-heart-burst.pop { animation:pmShHeartPop 0.72s cubic-bezier(0.18,0.89,0.32,1.28) forwards; }
      @keyframes pmShHeartPop { 0% { opacity:0; transform:scale(0.25); } 35% { opacity:1; transform:scale(1.18); } 100% { opacity:0; transform:scale(1.35) translateY(-28px); } }
      .pm-sh-grad-top { position:absolute; top:0; left:0; right:0; height:90px; background:linear-gradient(to bottom, rgba(0,0,0,0.65), transparent); z-index:4; pointer-events:none; }
      .pm-sh-grad-bot { position:absolute; bottom:0; left:0; right:0; height:240px; background:linear-gradient(to top, rgba(0,0,0,0.9) 15%, rgba(0,0,0,0.45) 65%, transparent); z-index:4; pointer-events:none; }
      .pm-sh-top-badges { position:absolute; top:12px; left:12px; right:12px; z-index:6; display:flex; justify-content:space-between; align-items:center; gap:8px; pointer-events:none; }
      .pm-sh-pill { pointer-events:auto; font-size:11px; font-weight:900; padding:5px 10px; border-radius:99px; backdrop-filter:blur(8px); color:#fff; }
      .pm-sh-pill.teacher { background:rgba(37,99,235,0.82); border:1px solid rgba(255,255,255,0.22); }
      .pm-sh-pill.ai { background:linear-gradient(135deg, rgba(236,72,153,0.9), rgba(124,58,237,0.9)); }
      .pm-sh-pill.pro { background:linear-gradient(135deg, #F59E0B, #D97706); }
      .pm-sh-pill.idx { background:rgba(15,23,42,0.72); border:1px solid rgba(255,255,255,0.18); }
      .pm-sh-actions { position:absolute; right:12px; bottom:22px; z-index:7; display:flex; flex-direction:column; align-items:center; gap:12px; }
      .pm-sh-act-btn { display:flex; flex-direction:column; align-items:center; gap:3px; background:none; border:none; color:#fff; cursor:pointer; }
      .pm-sh-act-circle { width:44px; height:44px; border-radius:50%; background:rgba(15,23,42,0.6); backdrop-filter:blur(8px); border:1.5px solid rgba(255,255,255,0.24); display:flex; align-items:center; justify-content:center; font-size:19px; transition:transform 0.14s; }
      .pm-sh-act-btn:active .pm-sh-act-circle { transform:scale(0.88); }
      .pm-sh-act-btn.liked .pm-sh-act-circle { background:rgba(239,68,68,0.88); border-color:#FCA5A5; }
      .pm-sh-act-btn.saved .pm-sh-act-circle { background:rgba(245,158,11,0.9); border-color:#FDE68A; }
      .pm-sh-act-lbl { font-size:10.5px; font-weight:800; text-shadow:0 1px 4px rgba(0,0,0,0.8); }
      .pm-sh-info { position:absolute; left:14px; right:74px; bottom:20px; z-index:6; color:#fff; display:flex; flex-direction:column; gap:5px; }
      .pm-sh-author { font-size:12px; font-weight:900; }
      .pm-sh-title { font-size:15px; font-weight:900; line-height:1.3; text-shadow:0 2px 8px rgba(0,0,0,0.7); }
      .pm-sh-caption { font-size:12px; line-height:1.42; color:rgba(248,250,252,0.9); display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
      .pm-sh-topic-cta { border:none; background:rgba(37,99,235,0.92); color:#fff; padding:7px 12px; border-radius:11px; font-size:11.5px; font-weight:800; cursor:pointer; align-self:flex-start; margin-top:3px; }
      .pm-sh-nav-rail { position:absolute; right:16px; top:50%; transform:translateY(-50%); z-index:8; display:none; flex-direction:column; gap:8px; }
      @media (min-width:680px) { .pm-sh-nav-rail { display:flex; } }
      .pm-sh-nav-btn { width:42px; height:42px; border-radius:50%; border:1px solid rgba(255,255,255,0.25); background:rgba(15,23,42,0.72); color:#fff; font-size:18px; font-weight:900; cursor:pointer; }
      .pm-sh-timeout { position:absolute; inset:0; z-index:25; background:rgba(9,13,22,0.92); backdrop-filter:blur(10px); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:28px 20px; gap:12px; }
    `;
    document.head.appendChild(style);
  }

  function attachShortsModule() {
    const VL = window.PM_VIDEO_LIB;
    if (!VL || VL._shortsAttached) return;
    VL._shortsAttached = true;

    injectShortsStyles();

    const shState = {
      teacherShorts: [],
      aiReels: [],
      likedIds: [],
      savedIds: [],
      rouletteConfig: Object.assign({}, DEFAULT_ROULETTE_CONFIG),
      mode: 'teacher', // 'teacher' | 'ai_roulette' | 'saved'
      topicFilter: 'all',
      mixTeacherInAi: true,
      currentList: [],
      activeIdx: 0,
      playingId: null,
      rouletteLeftSec: 0,
      rouletteTimerId: null,
      rouletteExpired: false,
      editingShortId: null,
      editingShortKind: 'teacher'
    };

    function loadShortsState() {
      try {
        const raw = localStorage.getItem(SHORTS_STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (Array.isArray(p.teacherShorts) && p.teacherShorts.length) shState.teacherShorts = p.teacherShorts;
          if (Array.isArray(p.aiReels) && p.aiReels.length) shState.aiReels = p.aiReels;
          if (Array.isArray(p.likedIds)) shState.likedIds = p.likedIds;
          if (Array.isArray(p.savedIds)) shState.savedIds = p.savedIds;
          if (p.rouletteConfig) shState.rouletteConfig = Object.assign({}, DEFAULT_ROULETTE_CONFIG, p.rouletteConfig);
          if (typeof p.mixTeacherInAi === 'boolean') shState.mixTeacherInAi = p.mixTeacherInAi;
        }
      } catch (e) {}

      if (!shState.teacherShorts.length) shState.teacherShorts = DEFAULT_TEACHER_SHORTS.slice();
      if (!shState.aiReels.length) shState.aiReels = DEFAULT_AI_REELS.slice();
    }

    function saveShortsState() {
      try {
        localStorage.setItem(SHORTS_STORAGE_KEY, JSON.stringify({
          teacherShorts: shState.teacherShorts,
          aiReels: shState.aiReels,
          likedIds: shState.likedIds,
          savedIds: shState.savedIds,
          rouletteConfig: shState.rouletteConfig,
          mixTeacherInAi: shState.mixTeacherInAi
        }));
      } catch (e) {}
    }

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function formatTimer(sec) {
      const s = Math.max(0, Math.floor(sec));
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }

    function clearRouletteTimer() {
      if (shState.rouletteTimerId) {
        clearInterval(shState.rouletteTimerId);
        shState.rouletteTimerId = null;
      }
    }

    function startRouletteTimer(reset) {
      clearRouletteTimer();
      const mins = Number(shState.rouletteConfig.durationMin) || 0;
      if (mins <= 0) { shState.rouletteExpired = false; shState.rouletteLeftSec = 0; return; }
      if (reset || shState.rouletteLeftSec <= 0) {
        shState.rouletteLeftSec = mins * 60;
        shState.rouletteExpired = false;
      }
      shState.rouletteTimerId = setInterval(() => {
        if (VL.state.activeTab !== 'shorts' || shState.mode !== 'ai_roulette') return clearRouletteTimer();
        shState.rouletteLeftSec--;
        const pill = document.getElementById('pm-sh-timer-pill');
        if (pill) {
          pill.textContent = `⏱️ ${formatTimer(shState.rouletteLeftSec)}`;
          pill.classList.toggle('low', shState.rouletteLeftSec <= 60);
        }
        if (shState.rouletteLeftSec <= 0) {
          clearRouletteTimer();
          shState.rouletteExpired = true;
          VL.stopShortsMedia();
          const body = document.getElementById('pm-vl-body');
          if (body) VL.renderShorts(body);
        }
      }, 1000);
    }

    function buildFeedList() {
      if (shState.mode === 'saved') {
        const all = shState.teacherShorts
          .map(t => Object.assign({}, t, { _kind: 'teacher' }))
          .concat(shState.aiReels.map(r => Object.assign({}, r, { _kind: 'ai' })));
        return all.filter(item => {
          const savedOk = shState.savedIds.includes(item.id);
          const tOk = shState.topicFilter === 'all' || item.topicId === shState.topicFilter;
          return savedOk && tOk;
        });
      }

      if (shState.mode === 'teacher') {
        return shState.teacherShorts.filter(item =>
          shState.topicFilter === 'all' || item.topicId === shState.topicFilter
        );
      }

      let pool = shState.aiReels.map(r => Object.assign({}, r, { _kind: 'ai' }));
      if (shState.rouletteConfig.allowMixTeacher && shState.mixTeacherInAi) {
        pool = pool.concat(shState.teacherShorts.map(t => Object.assign({}, t, { _kind: 'teacher' })));
      }
      if (shState.topicFilter !== 'all') pool = pool.filter(x => x.topicId === shState.topicFilter);
      return shuffle(pool);
    }

    loadShortsState();
    VL.shortsState = shState;

    VL.stopShortsMedia = function () {
      clearRouletteTimer();
      shState.playingId = null;
      const feed = document.getElementById('pm-sh-feed');
      if (feed) {
        feed.querySelectorAll('iframe, video').forEach(el => {
          try { if (el.tagName === 'VIDEO') el.pause(); el.remove(); } catch (e) {}
        });
      }
    };

    VL.openAiRoulette = function (opts) {
      const o = opts || {};
      shState.mode = 'ai_roulette';
      if (o.topicId) shState.topicFilter = o.topicId;
      shState.rouletteLeftSec = (typeof o.durationMin === 'number' && o.durationMin > 0
        ? o.durationMin : (Number(shState.rouletteConfig.durationMin) || 10)) * 60;
      shState.rouletteExpired = false;
      VL.open({ module: 'shorts', topicId: shState.topicFilter });
    };

    window.addEventListener('pm:openModule', (e) => {
      const d = (e && e.detail) || {};
      if (d.module === 'ai_roulette') VL.openAiRoulette({ topicId: d.topicId || 'all', durationMin: d.durationMin });
    });

    /* ==================== ASOSIY RENDER ==================== */
    VL.renderShorts = function (container) {
      const admin = VL.canManageVideos();
      const topics = VL.getTopicsList();

      if (shState.mode === 'ai_roulette' && !shState.rouletteConfig.enabled && !admin) {
        shState.mode = 'teacher';
      }

      shState.currentList = buildFeedList();
      shState.activeIdx = 0;
      shState.playingId = null;

      if (shState.mode === 'ai_roulette' && !shState.rouletteExpired) startRouletteTimer(false);
      else clearRouletteTimer();

      const timerMin = Number(shState.rouletteConfig.durationMin) || 0;
      const timerBadgeHtml = (shState.mode === 'ai_roulette' && timerMin > 0)
        ? `<span class="pm-sh-timer-pill ${shState.rouletteLeftSec <= 60 ? 'low' : ''}" id="pm-sh-timer-pill">⏱️ ${formatTimer(shState.rouletteLeftSec || timerMin * 60)}</span>`
        : '';

      const topicChipsHtml = [
        `<button class="pm-vl-chip ${shState.topicFilter === 'all' ? 'active' : ''}" data-shtopic="all">Barchasi</button>`
      ].concat(
        topics.map(t => `<button class="pm-vl-chip ${shState.topicFilter === t.id ? 'active' : ''}" data-shtopic="${VL.esc(t.id)}">${t.num}. ${VL.esc(t.title)}</button>`)
      ).join('');

      const subControlsHtml = shState.mode === 'ai_roulette'
        ? `<button class="pm-vl-chip active" id="pm-sh-spin-btn">🎲 Aralashtirish</button>
           ${shState.rouletteConfig.allowMixTeacher ? `<button class="pm-vl-chip ${shState.mixTeacherInAi ? 'active' : ''}" id="pm-sh-mix-btn">👨‍⚕️ Ustoz: ${shState.mixTeacherInAi ? 'ARALASH' : 'YO‘Q'}</button>` : ''}
           ${topicChipsHtml}`
        : topicChipsHtml;

      const slidesHtml = shState.currentList.length
        ? shState.currentList.map((item, idx) => renderSingleSlideHtml(item, idx, shState.currentList.length, admin)).join('')
        : `
          <div class="pm-sh-slide" style="flex-direction:column;gap:12px;color:#CBD5E1;padding:28px;text-align:center;">
            <div style="font-size:48px;">${shState.mode === 'saved' ? '🔖' : '📱'}</div>
            <h3 style="color:#fff;font-size:17px;">${shState.mode === 'saved' ? 'Saqlangan videolar yo‘q' : 'Qisqa videolar topilmadi'}</h3>
            <p style="font-size:13px;max-width:300px;line-height:1.5;">
              ${shState.mode === 'saved'
                ? 'Istalgan video ustidagi «🔖 Saqlash» tugmasini bossangiz, shu bo‘limda yig‘iladi.'
                : 'Barcha mavzularni tanlang yoki admin panelidan yangi video qo‘shing.'}
            </p>
            <button class="pm-vl-btn primary" id="pm-sh-reset-flt">Barchasini ko‘rish</button>
          </div>
        `;

      const timeoutOverlayHtml = (shState.mode === 'ai_roulette' && shState.rouletteExpired)
        ? `
          <div class="pm-sh-timeout">
            <div style="font-size:52px;">⏱️</div>
            <h3 style="font-size:20px;font-weight:900;">AI Ruletka vaqti tugadi!</h3>
            <p style="font-size:13px;color:#CBD5E1;max-width:320px;line-height:1.5;">
              Belgilangan <b>${timerMin} daqiqalik</b> tanaffus tugadi. Endi asosiy darslarga qaytishingiz mumkin.
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              <button class="pm-vl-btn primary" id="pm-sh-go-teacher">👨‍⚕️ Ustoz Shorts’ga o‘tish</button>
              <button class="pm-vl-btn" style="background:rgba(255,255,255,0.14);color:#fff;" id="pm-sh-restart-r">🔄 +${timerMin} daq</button>
            </div>
          </div>
        `
        : '';

      container.innerHTML = `
        <div class="pm-sh-root">
          <div class="pm-sh-topbar">
            <div class="pm-sh-mode-switch">
              <button class="pm-sh-mode-btn ${shState.mode === 'teacher' ? 'active' : ''}" id="pm-sh-m-teacher">👨‍⚕️ Ustoz</button>
              ${(shState.rouletteConfig.enabled || admin)
                ? `<button class="pm-sh-mode-btn ${shState.mode === 'ai_roulette' ? 'ai-active' : ''}" id="pm-sh-m-ai">🎲 AI Ruletka</button>`
                : ''}
              <button class="pm-sh-mode-btn ${shState.mode === 'saved' ? 'saved-active' : ''}" id="pm-sh-m-saved">🔖 Saqlangan (${shState.savedIds.length})</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              ${timerBadgeHtml}
              ${admin ? `<button class="pm-vl-btn primary" style="padding:6px 10px;font-size:11.5px;" id="pm-sh-add-btn">➕ Short</button>` : ''}
              ${admin ? `<button class="pm-vl-btn" style="padding:6px 9px;font-size:11.5px;" id="pm-sh-cfg-btn" title="Sozlamalar">⚙️</button>` : ''}
            </div>
          </div>

          ${shState.mode === 'ai_roulette' ? `<div class="pm-sh-warn"><span>${VL.esc(shState.rouletteConfig.warningText)}</span></div>` : ''}
          <div class="pm-sh-subbar">${subControlsHtml}</div>

          <div class="pm-sh-stage">
            <div class="pm-sh-feed" id="pm-sh-feed">${slidesHtml}</div>
            ${shState.currentList.length > 1 ? `
              <div class="pm-sh-nav-rail">
                <button class="pm-sh-nav-btn" id="pm-sh-prev">↑</button>
                <button class="pm-sh-nav-btn" id="pm-sh-next">↓</button>
              </div>
            ` : ''}
            ${timeoutOverlayHtml}
          </div>
        </div>
      `;

      bindShortsDomEvents(container);
    };

    function renderSingleSlideHtml(item, idx, total, admin) {
      const isLiked = shState.likedIds.includes(item.id);
      const isSaved = shState.savedIds.includes(item.id);
      const isAiItem = !!item.isAiCurated || item._kind === 'ai';
      const locked = item.tier === 'pro' && !VL.isProUser() && !admin;
      const thumb = item.sourceType === 'youtube' ? VL.getYtThumb(item.url) : '';
      const likesShown = (item.likes || 0) + (isLiked ? 1 : 0);
      const bgStyle = thumb
        ? `background-image:url('${VL.esc(thumb)}')`
        : `background:${item.accent || 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 60%, #4C1D95 100%)'}`;

      const centerSlot = item.sourceType === 'demo'
        ? `
          <div class="pm-sh-poster" data-play-idx="${idx}" style="${bgStyle}">
            <div class="pm-sh-demo-card">
              <div style="font-size:11px;font-weight:800;color:#38BDF8;text-transform:uppercase;letter-spacing:0.5px;">
                ${locked ? '🔒 PRO Qisqa konspekt-rolik' : '📌 Tezkor patologiya kartasi'}
              </div>
              ${locked
                ? `<p style="margin-top:8px;font-size:13px;opacity:0.9;">Ushbu qisqa video PRO obunada ochiladi.</p>`
                : `<ul>${(item.keyPoints || []).map(pt => `<li>${VL.esc(pt)}</li>`).join('')}</ul>`}
            </div>
          </div>
        `
        : `
          <div class="pm-sh-poster" data-play-idx="${idx}">
            ${thumb ? `<img src="${VL.esc(thumb)}" alt="${VL.esc(item.title)}" loading="lazy">` : ''}
            <div class="pm-sh-play-orb">${locked ? '🔒' : '▶'}</div>
            <span style="position:relative;z-index:3;margin-top:10px;font-size:12px;font-weight:800;color:#fff;background:rgba(15,23,42,0.68);padding:4px 10px;border-radius:99px;">
              ${locked ? 'PRO obunada ochiladi' : 'Ijro etish uchun bosing'}
            </span>
          </div>
        `;

      return `
        <div class="pm-sh-slide" data-slide-idx="${idx}" data-item-id="${VL.esc(item.id)}">
          ${thumb ? `<div class="pm-sh-media-bg" style="${bgStyle}"></div>` : ''}
          <div class="pm-sh-grad-top"></div>
          <div class="pm-sh-grad-bot"></div>

          <div class="pm-sh-top-badges">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="pm-sh-pill ${isAiItem ? 'ai' : 'teacher'}">
                ${isAiItem ? '🤖 AI Tanlovi' : '👨‍⚕️ Ustoz Shorts'}
              </span>
              ${item.tier === 'pro' ? '<span class="pm-sh-pill pro">👑 PRO</span>' : ''}
            </div>
            <span class="pm-sh-pill idx">${idx + 1} / ${total} • ⏱️ ${VL.esc(item.duration || '0:50')}</span>
          </div>

          <div class="pm-sh-media-slot" id="pm-sh-slot-${idx}">${centerSlot}</div>
          <div class="pm-sh-heart-burst" id="pm-sh-heart-${idx}">❤️</div>

          <div class="pm-sh-actions">
            <button class="pm-sh-act-btn ${isLiked ? 'liked' : ''}" data-like="${VL.esc(item.id)}" data-idx="${idx}">
              <span class="pm-sh-act-circle">${isLiked ? '❤️' : '🤍'}</span>
              <span class="pm-sh-act-lbl" id="pm-sh-lcnt-${idx}">${likesShown}</span>
            </button>

            <button class="pm-sh-act-btn ${isSaved ? 'saved' : ''}" data-save="${VL.esc(item.id)}" data-idx="${idx}">
              <span class="pm-sh-act-circle">${isSaved ? '🔖' : '📑'}</span>
              <span class="pm-sh-act-lbl">${isSaved ? 'Saqlandi' : 'Saqlash'}</span>
            </button>

            <button class="pm-sh-act-btn" data-share-idx="${idx}">
              <span class="pm-sh-act-circle">💬</span>
              <span class="pm-sh-act-lbl">Ulashish</span>
            </button>

            ${admin ? `
              <button class="pm-sh-act-btn" data-edit-sh="${VL.esc(item.id)}" data-kind="${isAiItem ? 'ai' : 'teacher'}">
                <span class="pm-sh-act-circle" style="width:38px;height:38px;font-size:15px;">✏️</span>
                <span class="pm-sh-act-lbl">Tahrir</span>
              </button>
              <button class="pm-sh-act-btn" data-del-sh="${VL.esc(item.id)}" data-kind="${isAiItem ? 'ai' : 'teacher'}">
                <span class="pm-sh-act-circle" style="width:38px;height:38px;font-size:15px;background:rgba(239,68,68,0.68);">🗑️</span>
                <span class="pm-sh-act-lbl">O‘chir</span>
              </button>
            ` : ''}
          </div>

          <div class="pm-sh-info">
            <div class="pm-sh-author">${isAiItem ? '🤖' : '👨‍⚕️'} ${VL.esc(isAiItem ? (item.channel || 'PathoMaster AI') : (item.author || 'Kafedra o‘qituvchisi'))}</div>
            <div class="pm-sh-title">${VL.esc(item.title)}</div>
            <div class="pm-sh-caption">${VL.esc(item.caption || '')}</div>
            <button class="pm-sh-topic-cta" data-goto-topic="${VL.esc(item.topicId)}">
              📚 ${VL.esc(VL.getTopicLabel(item.topicId))} →
            </button>
          </div>
        </div>
      `;
    }

    function bindShortsDomEvents(container) {
      const setMode = (m) => { shState.mode = m; VL.renderShorts(container); };
      const mT = document.getElementById('pm-sh-m-teacher');
      const mA = document.getElementById('pm-sh-m-ai');
      const mS = document.getElementById('pm-sh-m-saved');
      if (mT) mT.onclick = () => setMode('teacher');
      if (mA) mA.onclick = () => {
        if (shState.rouletteLeftSec <= 0 && !shState.rouletteExpired) {
          shState.rouletteLeftSec = (Number(shState.rouletteConfig.durationMin) || 10) * 60;
        }
        setMode('ai_roulette');
      };
      if (mS) mS.onclick = () => setMode('saved');

      const spinBtn = document.getElementById('pm-sh-spin-btn');
      if (spinBtn) spinBtn.onclick = () => { VL.toast('🎲 Yangi videolar aralashtirildi!'); VL.renderShorts(container); };

      const mixBtn = document.getElementById('pm-sh-mix-btn');
      if (mixBtn) mixBtn.onclick = () => { shState.mixTeacherInAi = !shState.mixTeacherInAi; saveShortsState(); VL.renderShorts(container); };

      container.querySelectorAll('[data-shtopic]').forEach(btn => {
        btn.onclick = () => { shState.topicFilter = btn.getAttribute('data-shtopic'); VL.renderShorts(container); };
      });

      const resetFlt = document.getElementById('pm-sh-reset-flt');
      if (resetFlt) resetFlt.onclick = () => { shState.topicFilter = 'all'; shState.mode = 'teacher'; VL.renderShorts(container); };

      const goT = document.getElementById('pm-sh-go-teacher');
      if (goT) goT.onclick = () => setMode('teacher');
      const restR = document.getElementById('pm-sh-restart-r');
      if (restR) restR.onclick = () => { shState.rouletteExpired = false; startRouletteTimer(true); VL.renderShorts(container); };

      const addBtn = document.getElementById('pm-sh-add-btn');
      if (addBtn) addBtn.onclick = () => openShortForm(null, shState.mode === 'ai_roulette' ? 'ai' : 'teacher');
      const cfgBtn = document.getElementById('pm-sh-cfg-btn');
      if (cfgBtn) cfgBtn.onclick = () => openRouletteConfigModal();

      let lastTapMap = {};
      container.querySelectorAll('[data-play-idx]').forEach(el => {
        el.onclick = () => {
          const idx = Number(el.getAttribute('data-play-idx'));
          const now = Date.now();
          if (now - (lastTapMap[idx] || 0) < 280) {
            lastTapMap[idx] = 0;
            triggerDoubleTapLike(idx);
            return;
          }
          lastTapMap[idx] = now;
          playSlideAt(idx);
        };
      });

      container.querySelectorAll('[data-like]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); toggleLike(btn.getAttribute('data-like'), Number(btn.getAttribute('data-idx'))); };
      });
      container.querySelectorAll('[data-save]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); toggleSave(btn.getAttribute('data-save'), btn, container); };
      });
      container.querySelectorAll('[data-share-idx]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); openShareModal(Number(btn.getAttribute('data-share-idx'))); };
      });
      container.querySelectorAll('[data-goto-topic]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const tid = btn.getAttribute('data-goto-topic');
          VL.close();
          if (window.PM_APP && typeof window.PM_APP.emit === 'function') {
            window.PM_APP.emit('pm:openModule', { module: 'topics', topicId: tid });
          }
        };
      });
      container.querySelectorAll('[data-edit-sh]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); openShortForm(btn.getAttribute('data-edit-sh'), btn.getAttribute('data-kind')); };
      });
      container.querySelectorAll('[data-del-sh]').forEach(btn => {
        btn.onclick = (e) => { e.stopPropagation(); deleteShort(btn.getAttribute('data-del-sh'), btn.getAttribute('data-kind')); };
      });

      const prevBtn = document.getElementById('pm-sh-prev');
      const nextBtn = document.getElementById('pm-sh-next');
      if (prevBtn) prevBtn.onclick = () => scrollFeedBy(-1);
      if (nextBtn) nextBtn.onclick = () => scrollFeedBy(1);

      const feed = document.getElementById('pm-sh-feed');
      if (feed) {
        let deb = null;
        feed.addEventListener('scroll', () => {
          clearTimeout(deb);
          deb = setTimeout(() => {
            const h = feed.clientHeight || 1;
            const nIdx = Math.round(feed.scrollTop / h);
            if (nIdx !== shState.activeIdx) {
              stopSlideMedia(shState.activeIdx);
              shState.activeIdx = nIdx;
            }
          }, 120);
        }, { passive: true });
      }
    }

    /* ==================== CHAT / USTOZGA ULASHISH (SHARE) ==================== */
    function openShareModal(idx) {
      const item = shState.currentList[idx];
      if (!item) return;
      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">💬 Videoni muhokamaga yuborish</h3>
          <button class="pm-vl-btn" id="sh-shr-x">✕</button>
        </div>
        <p style="font-size:12.5px;color:var(--muted);margin-bottom:12px;">
          <b>${VL.esc(item.title)}</b> — qaysi bo‘limga yuborilsin?
        </p>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button class="pm-vl-btn primary" style="padding:12px;" id="sh-shr-group">🩺 Guruh chatiga (Ustoz bilan tahlil)</button>
          <button class="pm-vl-btn emerald" style="padding:12px;" id="sh-shr-global">🌐 Umumiy talabalar muhokamasiga</button>
          <button class="pm-vl-btn" style="padding:12px;" id="sh-shr-ai">🤖 PathoAI ga tahlil uchun yuborish</button>
        </div>
      `;
      document.getElementById('sh-shr-x').onclick = () => VL.closeModal();

      const sendToChat = (targetType) => {
        const msgText = `🎬 <b>PathoShorts ulashildi:</b> ${VL.esc(item.title)}<br>${VL.esc(item.caption || '')}${item.url ? `<br>🔗 ${VL.esc(item.url)}` : ''}`;
        VL.closeModal();
        VL.close();

        if (window.PM_CHAT_AI) {
          if (targetType === 'ai' && typeof window.PM_CHAT_AI.openAI === 'function') {
            window.PM_CHAT_AI.openAI(`Ushbu video mavzusini tahlil qilib ber: ${item.title}. ${item.caption || ''}`);
            return;
          }
          const u = window.PM_CHAT_AI.utils ? window.PM_CHAT_AI.utils.getCurrentUser() : { id: 'me', nick: 'Talaba' };
          const roomId = targetType === 'group' && window.PM_CHAT_AI.utils
            ? window.PM_CHAT_AI.utils.getGroupRoomId(u)
            : 'global';
          window.PM_CHAT_AI.addMessage(roomId, {
            senderId: u.id,
            sender: u.nick,
            role: 'me',
            text: msgText
          });
          if (typeof window.PM_CHAT_AI.openRoom === 'function') {
            window.PM_CHAT_AI.openRoom(roomId);
          }
          VL.toast('✅ Video chatga yuborildi!');
        } else {
          VL.toast('✅ Video havolasi tayyorlandi');
        }
      };

      document.getElementById('sh-shr-group').onclick = () => sendToChat('group');
      document.getElementById('sh-shr-global').onclick = () => sendToChat('global');
      document.getElementById('sh-shr-ai').onclick = () => sendToChat('ai');
      document.getElementById('pm-vl-modal').classList.add('open');
    }

    function scrollFeedBy(delta) {
      const feed = document.getElementById('pm-sh-feed');
      if (!feed || !shState.currentList.length) return;
      const target = Math.max(0, Math.min(shState.currentList.length - 1, shState.activeIdx + delta));
      feed.scrollTo({ top: target * feed.clientHeight, behavior: 'smooth' });
    }

    function stopSlideMedia(idx) {
      const item = shState.currentList[idx];
      const slot = document.getElementById(`pm-sh-slot-${idx}`);
      if (!item || !slot || !slot.querySelector('iframe, video')) return;
      const thumb = item.sourceType === 'youtube' ? VL.getYtThumb(item.url) : '';
      slot.innerHTML = `<div class="pm-sh-poster" data-play-idx="${idx}">${thumb ? `<img src="${VL.esc(thumb)}">` : ''}<div class="pm-sh-play-orb">▶</div></div>`;
      const p = slot.querySelector('.pm-sh-poster');
      if (p) p.onclick = () => playSlideAt(idx);
    }

    function playSlideAt(idx) {
      const item = shState.currentList[idx];
      if (!item) return;
      if (item.tier === 'pro' && !VL.isProUser() && !VL.canManageVideos()) {
        return VL.toast('👑 Bu video PRO obunada ochiladi!');
      }
      if (item.sourceType === 'demo') {
        return VL.toast('ℹ️ Demo karta: Ustoz «➕ Short» orqali haqiqiy YouTube/MP4 yuklashi mumkin');
      }
      shState.currentList.forEach((_, i) => { if (i !== idx) stopSlideMedia(i); });
      const slot = document.getElementById(`pm-sh-slot-${idx}`);
      if (!slot) return;
      shState.activeIdx = idx;
      shState.playingId = item.id;

      if (item.sourceType === 'youtube') {
        const ytId = VL.parseYouTubeId(item.url);
        if (!ytId) return VL.toast('⚠️ YouTube havolasi noto‘g‘ri.');
        slot.innerHTML = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&playsinline=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      } else {
        slot.innerHTML = `<video src="${VL.esc(item.url)}" controls autoplay playsinline loop></video>`;
      }
    }

    function triggerDoubleTapLike(idx) {
      const item = shState.currentList[idx];
      if (!item) return;
      const h = document.getElementById(`pm-sh-heart-${idx}`);
      if (h) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
      if (!shState.likedIds.includes(item.id)) toggleLike(item.id, idx);
    }

    function toggleLike(id, idx) {
      const pos = shState.likedIds.indexOf(id);
      if (pos === -1) shState.likedIds.push(id);
      else shState.likedIds.splice(pos, 1);
      saveShortsState();
      const btn = document.querySelector(`.pm-sh-act-btn[data-like="${id}"]`);
      const item = shState.currentList[idx];
      if (btn && item) {
        const liked = pos === -1;
        btn.classList.toggle('liked', liked);
        btn.querySelector('.pm-sh-act-circle').textContent = liked ? '❤️' : '🤍';
        const cnt = document.getElementById(`pm-sh-lcnt-${idx}`);
        if (cnt) cnt.textContent = (item.likes || 0) + (liked ? 1 : 0);
      }
    }

    function toggleSave(id, btn, container) {
      const pos = shState.savedIds.indexOf(id);
      if (pos === -1) { shState.savedIds.push(id); VL.toast('🔖 Saqlanganlar bo‘limiga qo‘shildi'); }
      else { shState.savedIds.splice(pos, 1); VL.toast('Saqlanganlardan olib tashlandi'); }
      saveShortsState();
      const mS = document.getElementById('pm-sh-m-saved');
      if (mS) mS.textContent = `🔖 Saqlangan (${shState.savedIds.length})`;
      if (shState.mode === 'saved') {
        VL.renderShorts(container);
        return;
      }
      const saved = pos === -1;
      if (btn) {
        btn.classList.toggle('saved', saved);
        btn.querySelector('.pm-sh-act-circle').textContent = saved ? '🔖' : '📑';
        btn.querySelector('.pm-sh-act-lbl').textContent = saved ? 'Saqlandi' : 'Saqlash';
      }
    }

    /* ==================== ADMIN: SHORT QO'SHISH / TAHRIRLASH ==================== */
    function openShortForm(shortId, kind) {
      const isAi = kind === 'ai';
      const arr = isAi ? shState.aiReels : shState.teacherShorts;
      const item = shortId ? arr.find(x => x.id === shortId) : null;
      shState.editingShortId = item ? item.id : null;
      shState.editingShortKind = isAi ? 'ai' : 'teacher';
      const topics = VL.getTopicsList();

      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">${item ? '✏️ Shortni tahrirlash' : '➕ Yangi qisqa video (Short)'}</h3>
          <button class="pm-vl-btn" id="sh-f-x">✕</button>
        </div>
        <div class="pm-vl-field">
          <label>Bo‘lim</label>
          <select id="sh-f-kind" ${item ? 'disabled' : ''}>
            <option value="teacher" ${!isAi ? 'selected' : ''}>👨‍⚕️ Ustoz Shorts</option>
            <option value="ai" ${isAi ? 'selected' : ''}>🤖 AI Reels Ruletka</option>
          </select>
        </div>
        <div class="pm-vl-field">
          <label>Sarlavha</label>
          <input type="text" id="sh-f-title" value="${VL.esc(item ? item.title : '')}" placeholder="Masalan: Amiloidoz — Kongo qizil testi">
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Mavzu</label>
            <select id="sh-f-topic">${topics.map(t => `<option value="${VL.esc(t.id)}" ${item && item.topicId === t.id ? 'selected' : ''}>${t.num}. ${VL.esc(t.title)}</option>`).join('')}</select>
          </div>
          <div class="pm-vl-field">
            <label>Tarif</label>
            <select id="sh-f-tier">
              <option value="free" ${!item || item.tier !== 'pro' ? 'selected' : ''}>⚡ Oddiy</option>
              <option value="pro" ${item && item.tier === 'pro' ? 'selected' : ''}>👑 PRO</option>
            </select>
          </div>
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Manba</label>
            <select id="sh-f-src">
              <option value="youtube" ${!item || item.sourceType === 'youtube' ? 'selected' : ''}>YouTube / Shorts</option>
              <option value="mp4" ${item && item.sourceType === 'mp4' ? 'selected' : ''}>MP4 havola</option>
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Davomiyligi</label>
            <input type="text" id="sh-f-dur" value="${VL.esc(item ? item.duration : '0:45')}">
          </div>
        </div>
        <div class="pm-vl-field">
          <label>Video havolasi (YouTube / MP4)</label>
          <input type="text" id="sh-f-url" value="${VL.esc(item ? item.url : '')}" placeholder="https://www.youtube.com/shorts/...">
        </div>
        <div class="pm-vl-field">
          <label>Qisqa izoh</label>
          <textarea id="sh-f-cap" rows="3">${VL.esc(item ? item.caption : '')}</textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="sh-f-cancel">Bekor</button>
          <button class="pm-vl-btn primary" id="sh-f-save">💾 Saqlash</button>
        </div>
      `;
      document.getElementById('sh-f-x').onclick = () => VL.closeModal();
      document.getElementById('sh-f-cancel').onclick = () => VL.closeModal();
      document.getElementById('sh-f-save').onclick = saveShortForm;
      document.getElementById('pm-vl-modal').classList.add('open');
    }

    function saveShortForm() {
      const kind = document.getElementById('sh-f-kind').value;
      const title = document.getElementById('sh-f-title').value.trim();
      const topicId = document.getElementById('sh-f-topic').value;
      const tier = document.getElementById('sh-f-tier').value;
      const sourceType = document.getElementById('sh-f-src').value;
      const duration = document.getElementById('sh-f-dur').value.trim() || '0:45';
      const url = document.getElementById('sh-f-url').value.trim();
      const caption = document.getElementById('sh-f-cap').value.trim();

      if (!title || !url) return VL.toast('⚠️ Sarlavha va havolani kiriting!');
      if (sourceType === 'youtube' && !VL.parseYouTubeId(url)) return VL.toast('⚠️ To‘g‘ri YouTube havolasini kiriting!');

      const arr = kind === 'ai' ? shState.aiReels : shState.teacherShorts;
      const author = (window.PM_STATE && window.PM_STATE.user && window.PM_STATE.user.fullName) || 'Kafedra o‘qituvchisi';

      if (shState.editingShortId) {
        const idx = arr.findIndex(x => x.id === shState.editingShortId);
        if (idx !== -1) Object.assign(arr[idx], { title, topicId, tier, sourceType, duration, url, caption });
        VL.toast('✅ Short yangilandi!');
      } else {
        arr.unshift({
          id: (kind === 'ai' ? 'ai_r_' : 'sh_t_') + Date.now(),
          topicId, title, caption, sourceType, url, duration, tier, likes: 0,
          isAiCurated: kind === 'ai',
          isTeacher: kind !== 'ai',
          channel: kind === 'ai' ? 'YouTube AI (Admin)' : undefined,
          author: kind !== 'ai' ? author : undefined,
          createdAt: new Date().toISOString().slice(0, 10)
        });
        VL.toast('✅ Yangi short qo‘shildi!');
      }
      saveShortsState();
      VL.closeModal();
      const body = document.getElementById('pm-vl-body');
      if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
    }

    function deleteShort(id, kind) {
      if (kind === 'ai') shState.aiReels = shState.aiReels.filter(x => x.id !== id);
      else shState.teacherShorts = shState.teacherShorts.filter(x => x.id !== id);
      saveShortsState();
      VL.toast('🗑️ Short o‘chirildi');
      const body = document.getElementById('pm-vl-body');
      if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
    }

    function openRouletteConfigModal() {
      const cfg = shState.rouletteConfig;
      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">⚙️ AI Ruletka sozlamalari</h3>
          <button class="pm-vl-btn" id="rcfg-x">✕</button>
        </div>
        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Holati</label>
            <select id="rcfg-en">
              <option value="1" ${cfg.enabled ? 'selected' : ''}>✅ Yoqilgan</option>
              <option value="0" ${!cfg.enabled ? 'selected' : ''}>⛔ O‘chirilgan</option>
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Vaqt limiti (daq)</label>
            <select id="rcfg-min">
              <option value="5" ${cfg.durationMin == 5 ? 'selected' : ''}>5 daqiqa</option>
              <option value="10" ${cfg.durationMin == 10 ? 'selected' : ''}>10 daqiqa</option>
              <option value="15" ${cfg.durationMin == 15 ? 'selected' : ''}>15 daqiqa</option>
              <option value="0" ${cfg.durationMin == 0 ? 'selected' : ''}>Cheksiz</option>
            </select>
          </div>
        </div>
        <div class="pm-vl-field">
          <label>Ogohlantirish matni</label>
          <textarea id="rcfg-warn" rows="3">${VL.esc(cfg.warningText)}</textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="rcfg-cancel">Bekor</button>
          <button class="pm-vl-btn primary" id="rcfg-save">💾 Saqlash</button>
        </div>
      `;
      document.getElementById('rcfg-x').onclick = () => VL.closeModal();
      document.getElementById('rcfg-cancel').onclick = () => VL.closeModal();
      document.getElementById('rcfg-save').onclick = () => {
        shState.rouletteConfig.enabled = document.getElementById('rcfg-en').value === '1';
        shState.rouletteConfig.durationMin = Number(document.getElementById('rcfg-min').value);
        shState.rouletteConfig.warningText = document.getElementById('rcfg-warn').value.trim() || DEFAULT_ROULETTE_CONFIG.warningText;
        shState.rouletteExpired = false;
        shState.rouletteLeftSec = shState.rouletteConfig.durationMin * 60;
        saveShortsState();
        VL.closeModal();
        VL.toast('✅ Sozlamalar saqlandi!');
        const body = document.getElementById('pm-vl-body');
        if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
      };
      document.getElementById('pm-vl-modal').classList.add('open');
    }
  }

  if (window.PM_VIDEO_LIB) attachShortsModule();
  else {
    window.addEventListener('DOMContentLoaded', attachShortsModule);
    window.addEventListener('pm:ready', attachShortsModule);
  }
})();
