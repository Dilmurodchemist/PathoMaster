/**
 * PathoMaster v3.0 — 7.2: PathoShorts (Instagram Reels uslubi) + AI Reels Ruletka
 * Fayl: js/07-video-shorts.js
 * Kengaytiradi: window.PM_VIDEO_LIB
 *
 * Imkoniyatlar:
 *  1. PathoShorts (Ustozlar yuklagan 30–90s tezkor videolar):
 *     - Instagram Reels / YouTube Shorts uslubidagi vertikal scroll-snap lenta
 *     - Double-tap yurak animatsiyasi, layk, saqlash (bookmark), "Mavzuga o'tish" tugmasi
 *     - Mavzu va "Saqlanganlar" filtri, Oddiy / PRO ajratish
 *     - Admin / O'qituvchi CRUD (qo'shish, tahrirlash, o'chirish)
 *  2. AI Reels Ruletka (Ustoz shorts'laridan aniq ajratilgan rejim):
 *     - Majburiy ogohlantirish: "Faqat qo'shimcha ma'lumot, asosiy manba sifatida tavsiya etilmaydi"
 *     - Admin boshqaradigan sessiya taymeri (sukut bo'yicha 10 daqiqa) + vaqt tugaganda darsga qaytarish
 *     - Mavzuga moslab AI tanlagan YouTube videolarini tasodifiy (ruletka) chiqarish
 *     - Istasa ustoz yuklagan shorts'larni aralashtirish (aniq "AI YouTube" vs "Ustoz videosi" belgisi bilan)
 *     - Admin paneli orqali taymer, ruxsatlar va AI YouTube bazasini boshqarish
 */

(function () {
  'use strict';

  const SHORTS_STORAGE_KEY = 'pm_v3_shorts_state_v1';

  const DEFAULT_TEACHER_SHORTS = [
    {
      id: 'sh_t_1',
      topicId: 't1',
      title: 'Yo‘lbars yuragi vs G‘oz jigari — 45 soniyada farqi!',
      caption: "Miokard yog'li distrofiyasida sariq chiziqlar endokard ostida ko'rinadi, jigarda esa diffuz sarg'ayish bo'ladi. Sudan III bo'yog'ini unutmang!",
      sourceType: 'youtube',
      url: 'https://www.youtube.com/shorts/aqz-KE-bpKQ',
      duration: '0:45',
      tier: 'free',
      author: 'Dots. A. Karimov',
      likes: 84,
      isTeacher: true,
      createdAt: '2026-12-10'
    },
    {
      id: 'sh_t_2',
      topicId: 't2',
      title: 'Kariopiknoz → Karioreksis → Kariolizis (Pi-Re-Li qoidasi)',
      caption: 'Imtihonda eng ko‘p tushadigan yadro o‘zgarishlari ketma-ketligini 1 daqiqada yodlab oling.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/shorts/ScMzIvxBSi4',
      duration: '0:58',
      tier: 'free',
      author: 'Ass. D. Saidov',
      likes: 112,
      isTeacher: true,
      createdAt: '2026-12-12'
    },
    {
      id: 'sh_t_3',
      topicId: 't4',
      title: 'Trombni o‘limdan keyingi laxtadan 3 belgida ajratish',
      caption: 'Quruq, g‘adir-budur va tomir devoriga yopishgan bo‘lsa — bu hayot davomidagi TROMB. Zahn chiziqlarini mikroskopda ko‘ring.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/shorts/LXb3EKWsInQ',
      duration: '1:10',
      tier: 'pro',
      author: 'Prof. M. Raximova',
      likes: 96,
      isTeacher: true,
      createdAt: '2026-12-14'
    },
    {
      id: 'sh_t_4',
      topicId: 't3',
      title: 'Krupoz vs Difteritik yallig‘lanish — bitta rasm bilan',
      caption: 'Krupoz parda yuzaki va oson ko‘chadi, difteritik esa chuqur birikib, ko‘chirilsa qonaydi.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/shorts/M7lc1UVf-VE',
      duration: '0:50',
      tier: 'free',
      author: 'Dots. A. Karimov',
      likes: 73,
      isTeacher: true,
      createdAt: '2026-12-16'
    }
  ];

  const DEFAULT_AI_REELS = [
    {
      id: 'ai_r_1',
      topicId: 't1',
      title: 'Steatosis & Amyloidosis — Quick Pathology Visual',
      caption: 'YouTube ilmiy-ommabop qisqa tahlil: yog‘li distrofiya va Kongo qizil bo‘yog‘i mexanizmi.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
      duration: '0:55',
      channel: 'PathoVisual YT (AI tanlovi)',
      likes: 41,
      isAiCurated: true
    },
    {
      id: 'ai_r_2',
      topicId: 't2',
      title: 'Apoptosis vs Necrosis — 60s Cell Death Animation',
      caption: 'Hujayra o‘limi turlarining vizual 3D animatsiyasi (qo‘shimcha ko‘rgazma sifatida).',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
      duration: '1:02',
      channel: 'MedAnim Shorts (AI tanlovi)',
      likes: 65,
      isAiCurated: true
    },
    {
      id: 'ai_r_3',
      topicId: 't4',
      title: 'Virchow Triad & Pulmonary Embolism Explained Fast',
      caption: 'Tromboemboliya qanday qilib o‘pka arteriyasiga yetib borishi haqida qisqa vizual rolik.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
      duration: '0:49',
      channel: 'ClinicalPath YT (AI tanlovi)',
      likes: 58,
      isAiCurated: true
    },
    {
      id: 'ai_r_4',
      topicId: 't5',
      title: 'Benign vs Malignant Tumors — Pathology Recap',
      caption: 'Ekspansiv va infiltrativ o‘sish, metastazlanish yo‘llari haqida qisqa xulosa.',
      sourceType: 'youtube',
      url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      duration: '1:15',
      channel: 'OncoQuick YT (AI tanlovi)',
      likes: 77,
      isAiCurated: true
    }
  ];

  const DEFAULT_ROULETTE_CONFIG = {
    enabled: true,
    durationMin: 10, // Admin o'zgartira oladi (5, 10, 15, 20, 0=cheksiz)
    allowMixTeacher: true,
    warningText: '⚠️ Diqqat: AI Reels Ruletka YouTube va qo‘shimcha manbalardan tanlangan videolar bo‘lib, faqat qo‘shimcha ma’lumot hamda tanaffus uchun mo‘ljallangan. Asosiy imtihon manbasi sifatida foydalanish tavsiya etilmaydi!'
  };

  /* ==================== STILLAR ==================== */
  function injectShortsStyles() {
    if (document.getElementById('pm-sh-styles')) return;
    const style = document.createElement('style');
    style.id = 'pm-sh-styles';
    style.textContent = `
      .pm-sh-root {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        overflow: hidden;
        background: var(--bg, #0B1120);
      }
      .pm-sh-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        flex-shrink: 0;
        flex-wrap: wrap;
      }
      .pm-sh-mode-switch {
        display: inline-flex;
        background: var(--card-soft, #F1F5F9);
        border: 1px solid var(--border, #E2E8F0);
        border-radius: 12px;
        padding: 3px;
        gap: 3px;
      }
      .pm-sh-mode-btn {
        border: none;
        background: transparent;
        color: var(--muted, #64748B);
        padding: 7px 11px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        transition: 0.18s;
        white-space: nowrap;
      }
      .pm-sh-mode-btn.active {
        background: linear-gradient(135deg, var(--primary, #2563EB), var(--accent, #7C3AED));
        color: #fff;
      }
      .pm-sh-mode-btn.ai-active {
        background: linear-gradient(135deg, #EC4899, #8B5CF6);
        color: #fff;
      }

      .pm-sh-subbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        background: var(--card, #FFFFFF);
        border-bottom: 1px solid var(--border, #E2E8F0);
        overflow-x: auto;
        flex-shrink: 0;
        scrollbar-width: none;
      }
      .pm-sh-subbar::-webkit-scrollbar { display: none; }

      .pm-sh-warn {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        background: linear-gradient(90deg, rgba(245, 158, 11, 0.16), rgba(239, 68, 68, 0.14));
        border-bottom: 1.5px solid rgba(245, 158, 11, 0.45);
        color: var(--text, #0F172A);
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.4;
        flex-shrink: 0;
      }
      .pm-sh-timer-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 99px;
        font-size: 11.5px;
        font-weight: 900;
        background: rgba(236, 72, 153, 0.14);
        color: #EC4899;
        border: 1px solid rgba(236, 72, 153, 0.35);
        white-space: nowrap;
      }
      .pm-sh-timer-pill.low {
        background: rgba(239, 68, 68, 0.18);
        color: var(--danger, #EF4444);
        border-color: var(--danger, #EF4444);
        animation: pmShPulse 1s infinite;
      }
      @keyframes pmShPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      /* VERTIKAL REELS FEED */
      .pm-sh-stage {
        position: relative;
        flex: 1;
        overflow: hidden;
        background: #070B14;
        display: flex;
        justify-content: center;
      }
      .pm-sh-feed {
        width: 100%;
        max-width: 470px;
        height: 100%;
        overflow-y: auto;
        scroll-snap-type: y mandatory;
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }
      .pm-sh-feed::-webkit-scrollbar { display: none; }

      .pm-sh-slide {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 100%;
        scroll-snap-align: start;
        scroll-snap-stop: always;
        background: #0B1120;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        user-select: none;
      }
      @media (min-width: 600px) {
        .pm-sh-slide {
          border-left: 1px solid rgba(255, 255, 255, 0.08);
          border-right: 1px solid rgba(255, 255, 255, 0.08);
        }
      }

      .pm-sh-media-bg {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        filter: blur(22px) brightness(0.35);
        transform: scale(1.15);
      }
      .pm-sh-media-slot {
        position: relative;
        z-index: 2;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pm-sh-media-slot iframe,
      .pm-sh-media-slot video {
        width: 100%;
        height: 100%;
        border: none;
        object-fit: cover;
        background: #000;
      }
      .pm-sh-poster {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .pm-sh-poster img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.78;
      }
      .pm-sh-play-orb {
        position: relative;
        z-index: 3;
        width: 70px;
        height: 70px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.9);
        color: #1E3A8A;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
        transition: transform 0.15s;
      }
      .pm-sh-poster:active .pm-sh-play-orb { transform: scale(0.92); }

      /* INSTAGRAM DOUBLE-TAP YURAK EFFEKTI */
      .pm-sh-heart-burst {
        position: absolute;
        z-index: 15;
        font-size: 86px;
        pointer-events: none;
        opacity: 0;
        transform: scale(0.3);
        filter: drop-shadow(0 8px 24px rgba(239, 68, 68, 0.6));
      }
      .pm-sh-heart-burst.pop {
        animation: pmShHeartPop 0.75s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards;
      }
      @keyframes pmShHeartPop {
        0% { opacity: 0; transform: scale(0.25) rotate(-12deg); }
        35% { opacity: 1; transform: scale(1.18) rotate(6deg); }
        70% { opacity: 0.95; transform: scale(0.96) rotate(0deg); }
        100% { opacity: 0; transform: scale(1.35) translateY(-28px); }
      }

      /* GRADIENT OVERLAY VA MA'LUMOTLAR */
      .pm-sh-grad-top {
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 92px;
        background: linear-gradient(to bottom, rgba(0,0,0,0.68), transparent);
        z-index: 4;
        pointer-events: none;
      }
      .pm-sh-grad-bot {
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 240px;
        background: linear-gradient(to top, rgba(0,0,0,0.9) 15%, rgba(0,0,0,0.45) 65%, transparent);
        z-index: 4;
        pointer-events: none;
      }
      .pm-sh-top-badges {
        position: absolute;
        top: 12px;
        left: 12px;
        right: 12px;
        z-index: 6;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        pointer-events: none;
      }
      .pm-sh-pill {
        pointer-events: auto;
        font-size: 11px;
        font-weight: 900;
        padding: 5px 10px;
        border-radius: 99px;
        backdrop-filter: blur(8px);
        color: #fff;
      }
      .pm-sh-pill.teacher { background: rgba(37, 99, 235, 0.82); border: 1px solid rgba(255,255,255,0.22); }
      .pm-sh-pill.ai { background: linear-gradient(135deg, rgba(236,72,153,0.9), rgba(124,58,237,0.9)); border: 1px solid rgba(255,255,255,0.25); }
      .pm-sh-pill.pro { background: linear-gradient(135deg, #F59E0B, #D97706); }
      .pm-sh-pill.idx { background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(255,255,255,0.18); }

      /* O'NG TOMON INTERAKTIV TUGMALAR (INSTAGRAM USLUBI) */
      .pm-sh-actions {
        position: absolute;
        right: 12px;
        bottom: 24px;
        z-index: 7;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .pm-sh-act-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        background: none;
        border: none;
        color: #fff;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .pm-sh-act-circle {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(8px);
        border: 1.5px solid rgba(255, 255, 255, 0.24);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        transition: transform 0.15s, background 0.18s;
      }
      .pm-sh-act-btn:active .pm-sh-act-circle { transform: scale(0.88); }
      .pm-sh-act-btn.liked .pm-sh-act-circle {
        background: rgba(239, 68, 68, 0.88);
        border-color: #FCA5A5;
      }
      .pm-sh-act-btn.saved .pm-sh-act-circle {
        background: rgba(245, 158, 11, 0.9);
        border-color: #FDE68A;
      }
      .pm-sh-act-lbl {
        font-size: 11px;
        font-weight: 800;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
      }

      /* PASTKI CHAP MA'LUMOTLAR */
      .pm-sh-info {
        position: absolute;
        left: 14px;
        right: 76px;
        bottom: 20px;
        z-index: 6;
        color: #fff;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .pm-sh-author {
        font-size: 12.5px;
        font-weight: 900;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .pm-sh-title {
        font-size: 15px;
        font-weight: 900;
        line-height: 1.3;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.7);
      }
      .pm-sh-caption {
        font-size: 12px;
        line-height: 1.42;
        color: rgba(248, 250, 252, 0.9);
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .pm-sh-topic-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 7px;
        margin-top: 2px;
      }
      .pm-sh-topic-cta {
        border: none;
        background: rgba(37, 99, 235, 0.92);
        color: #fff;
        padding: 7px 12px;
        border-radius: 11px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .pm-sh-topic-cta:active { transform: scale(0.96); }

      /* PLANSHET / KOMPYUTER UCHUN YUQORI-PASTGA NAVIGATSIYA */
      .pm-sh-nav-rail {
        position: absolute;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 8;
        display: none;
        flex-direction: column;
        gap: 8px;
      }
      @media (min-width: 680px) {
        .pm-sh-nav-rail { display: flex; }
      }
      .pm-sh-nav-btn {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(15, 23, 42, 0.72);
        color: #fff;
        font-size: 18px;
        font-weight: 900;
        cursor: pointer;
      }

      /* VAQT TUGAGANDA CHIQADIGAN EKRAN */
      .pm-sh-timeout {
        position: absolute;
        inset: 0;
        z-index: 25;
        background: rgba(9, 13, 22, 0.92);
        backdrop-filter: blur(10px);
        color: #fff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 28px 20px;
        gap: 12px;
      }
    `;
    document.head.appendChild(style);
  }

  /* ==================== MODULE EXTENSION ==================== */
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
      mode: 'teacher', // 'teacher' | 'ai_roulette'
      topicFilter: 'all',
      savedOnly: false,
      mixTeacherInAi: true,
      currentList: [],
      activeIdx: 0,
      playingId: null,
      rouletteLeftSec: 0,
      rouletteTimerId: null,
      rouletteExpired: false,
      editingShortId: null,
      editingShortKind: 'teacher' // 'teacher' | 'ai'
    };

    function loadShortsState() {
      try {
        const raw = localStorage.getItem(SHORTS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.teacherShorts) && parsed.teacherShorts.length) {
            shState.teacherShorts = parsed.teacherShorts;
          }
          if (Array.isArray(parsed.aiReels) && parsed.aiReels.length) {
            shState.aiReels = parsed.aiReels;
          }
          if (Array.isArray(parsed.likedIds)) shState.likedIds = parsed.likedIds;
          if (Array.isArray(parsed.savedIds)) shState.savedIds = parsed.savedIds;
          if (parsed.rouletteConfig) {
            shState.rouletteConfig = Object.assign({}, DEFAULT_ROULETTE_CONFIG, parsed.rouletteConfig);
          }
          if (typeof parsed.mixTeacherInAi === 'boolean') {
            shState.mixTeacherInAi = parsed.mixTeacherInAi;
          }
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
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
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
      if (mins <= 0) {
        shState.rouletteExpired = false;
        shState.rouletteLeftSec = 0;
        return;
      }
      if (reset || shState.rouletteLeftSec <= 0) {
        shState.rouletteLeftSec = mins * 60;
        shState.rouletteExpired = false;
      }
      shState.rouletteTimerId = setInterval(() => {
        if (VL.state.activeTab !== 'shorts' || shState.mode !== 'ai_roulette') {
          clearRouletteTimer();
          return;
        }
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
      if (shState.mode === 'teacher') {
        return shState.teacherShorts.filter(item => {
          const tOk = shState.topicFilter === 'all' || item.topicId === shState.topicFilter;
          const sOk = !shState.savedOnly || shState.savedIds.includes(item.id);
          return tOk && sOk;
        });
      }

      // AI Reels Ruletka rejimi
      let pool = shState.aiReels.map(r => Object.assign({}, r, { _kind: 'ai' }));
      if (shState.rouletteConfig.allowMixTeacher && shState.mixTeacherInAi) {
        const tMapped = shState.teacherShorts.map(t => Object.assign({}, t, { _kind: 'teacher' }));
        pool = pool.concat(tMapped);
      }
      if (shState.topicFilter !== 'all') {
        pool = pool.filter(x => x.topicId === shState.topicFilter);
      }
      return shuffle(pool);
    }

    loadShortsState();

    /* ==================== TASHQI API METODLARI ==================== */
    VL.shortsState = shState;

    VL.stopShortsMedia = function () {
      clearRouletteTimer();
      shState.playingId = null;
      const feed = document.getElementById('pm-sh-feed');
      if (feed) {
        feed.querySelectorAll('iframe, video').forEach(el => {
          try {
            if (el.tagName === 'VIDEO') el.pause();
            el.remove();
          } catch (e) {}
        });
      }
    };

    // Dam olish panelidan yoki boshqa joydan AI Reels Ruletkani bevosita ochish uchun
    VL.openAiRoulette = function (opts) {
      const o = opts || {};
      shState.mode = 'ai_roulette';
      if (o.topicId) shState.topicFilter = o.topicId;
      if (typeof o.durationMin === 'number' && o.durationMin > 0) {
        shState.rouletteLeftSec = o.durationMin * 60;
      } else {
        shState.rouletteLeftSec = (Number(shState.rouletteConfig.durationMin) || 10) * 60;
      }
      shState.rouletteExpired = false;
      VL.open({ module: 'shorts', topicId: shState.topicFilter });
    };

    window.addEventListener('pm:openModule', (e) => {
      const d = (e && e.detail) || {};
      if (d.module === 'ai_roulette') {
        VL.openAiRoulette({ topicId: d.topicId || 'all', durationMin: d.durationMin });
      }
    });

    /* ==================== ASOSIY RENDER ==================== */
    VL.renderShorts = function (container) {
      const admin = VL.canManageVideos();
      const topics = VL.getTopicsList();
      const isAi = shState.mode === 'ai_roulette';

      if (isAi && !shState.rouletteConfig.enabled && !admin) {
        shState.mode = 'teacher';
      }

      shState.currentList = buildFeedList();
      shState.activeIdx = 0;
      shState.playingId = null;

      if (shState.mode === 'ai_roulette' && !shState.rouletteExpired) {
        startRouletteTimer(false);
      } else {
        clearRouletteTimer();
      }

      const timerMin = Number(shState.rouletteConfig.durationMin) || 0;
      const timerBadgeHtml = (shState.mode === 'ai_roulette' && timerMin > 0)
        ? `<span class="pm-sh-timer-pill ${shState.rouletteLeftSec <= 60 ? 'low' : ''}" id="pm-sh-timer-pill">⏱️ ${formatTimer(shState.rouletteLeftSec || timerMin * 60)}</span>`
        : '';

      const topicChipsHtml = [
        `<button class="pm-vl-chip ${shState.topicFilter === 'all' ? 'active' : ''}" data-shtopic="all">Barchasi</button>`
      ].concat(
        topics.map(t => `<button class="pm-vl-chip ${shState.topicFilter === t.id ? 'active' : ''}" data-shtopic="${VL.esc(t.id)}">${t.num}. ${VL.esc(t.title)}</button>`)
      ).join('');

      const subControlsHtml = shState.mode === 'teacher'
        ? `
          <button class="pm-vl-chip ${shState.savedOnly ? 'active' : ''}" id="pm-sh-saved-toggle">🔖 Saqlangan (${shState.savedIds.length})</button>
          ${topicChipsHtml}
        `
        : `
          <button class="pm-vl-chip active" id="pm-sh-spin-btn">🎲 Yangi aralashtirish</button>
          ${shState.rouletteConfig.allowMixTeacher
            ? `<button class="pm-vl-chip ${shState.mixTeacherInAi ? 'active' : ''}" id="pm-sh-mix-btn">👨‍⚕️ Ustoz shorts: ${shState.mixTeacherInAi ? 'ARALASH' : 'YO‘Q'}</button>`
            : ''}
          ${topicChipsHtml}
        `;

      const slidesHtml = shState.currentList.length
        ? shState.currentList.map((item, idx) => renderSingleSlideHtml(item, idx, shState.currentList.length, admin)).join('')
        : `
          <div class="pm-sh-slide" style="flex-direction:column;gap:12px;color:#CBD5E1;padding:28px;text-align:center;">
            <div style="font-size:48px;">${shState.mode === 'teacher' ? '📱' : '🎲'}</div>
            <h3 style="color:#fff;font-size:17px;">Qisqa videolar topilmadi</h3>
            <p style="font-size:13px;max-width:300px;line-height:1.5;">Tanlangan filtr bo‘yicha short yo‘q. Barcha mavzularni tanlang yoki yangi video qo‘shing.</p>
            <button class="pm-vl-btn primary" id="pm-sh-reset-flt">Barchasini ko‘rish</button>
          </div>
        `;

      const timeoutOverlayHtml = (shState.mode === 'ai_roulette' && shState.rouletteExpired)
        ? `
          <div class="pm-sh-timeout">
            <div style="font-size:54px;">⏱️</div>
            <h3 style="font-size:20px;font-weight:900;">AI Ruletka vaqti tugadi!</h3>
            <p style="font-size:13px;color:#CBD5E1;max-width:320px;line-height:1.5;">
              Belgilangan <b>${timerMin} daqiqalik</b> tanaffus tugadi. Chalg‘ib qolmaslik uchun endi asosiy darslarga yoki ustoz videolariga qayting.
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
              <button class="pm-vl-btn primary" id="pm-sh-go-teacher">👨‍⚕️ Ustoz Shorts’ga o‘tish</button>
              <button class="pm-vl-btn" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25);" id="pm-sh-restart-r">🔄 +${timerMin} daq davom etish</button>
            </div>
          </div>
        `
        : '';

      container.innerHTML = `
        <div class="pm-sh-root">
          <div class="pm-sh-topbar">
            <div class="pm-sh-mode-switch">
              <button class="pm-sh-mode-btn ${shState.mode === 'teacher' ? 'active' : ''}" id="pm-sh-m-teacher">👨‍⚕️ Ustoz Shorts</button>
              ${(shState.rouletteConfig.enabled || admin)
                ? `<button class="pm-sh-mode-btn ${shState.mode === 'ai_roulette' ? 'ai-active' : ''}" id="pm-sh-m-ai">🎲 AI Reels Ruletka</button>`
                : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              ${timerBadgeHtml}
              ${admin ? `<button class="pm-vl-btn primary" style="padding:6px 10px;font-size:11.5px;" id="pm-sh-add-btn">➕ Short</button>` : ''}
              ${admin ? `<button class="pm-vl-btn" style="padding:6px 9px;font-size:11.5px;" id="pm-sh-cfg-btn" title="Ruletka sozlamalari">⚙️</button>` : ''}
            </div>
          </div>

          ${shState.mode === 'ai_roulette' ? `
            <div class="pm-sh-warn">
              <span>${VL.esc(shState.rouletteConfig.warningText)}</span>
            </div>
          ` : ''}

          <div class="pm-sh-subbar">${subControlsHtml}</div>

          <div class="pm-sh-stage">
            <div class="pm-sh-feed" id="pm-sh-feed">${slidesHtml}</div>
            ${shState.currentList.length > 1 ? `
              <div class="pm-sh-nav-rail">
                <button class="pm-sh-nav-btn" id="pm-sh-prev" title="Oldingi">↑</button>
                <button class="pm-sh-nav-btn" id="pm-sh-next" title="Keyingi">↓</button>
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

      return `
        <div class="pm-sh-slide" data-slide-idx="${idx}" data-item-id="${VL.esc(item.id)}">
          ${thumb ? `<div class="pm-sh-media-bg" style="background-image:url('${VL.esc(thumb)}')"></div>` : ''}
          <div class="pm-sh-grad-top"></div>
          <div class="pm-sh-grad-bot"></div>

          <div class="pm-sh-top-badges">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="pm-sh-pill ${isAiItem ? 'ai' : 'teacher'}">
                ${isAiItem ? '🤖 AI YouTube (Qo‘shimcha)' : '👨‍⚕️ Ustoz Shorts'}
              </span>
              ${item.tier === 'pro' ? '<span class="pm-sh-pill pro">👑 PRO</span>' : ''}
            </div>
            <span class="pm-sh-pill idx">${idx + 1} / ${total} • ⏱️ ${VL.esc(item.duration || '0:60')}</span>
          </div>

          <div class="pm-sh-media-slot" id="pm-sh-slot-${idx}">
            <div class="pm-sh-poster" data-play-idx="${idx}">
              ${thumb ? `<img src="${VL.esc(thumb)}" alt="${VL.esc(item.title)}" loading="lazy">` : ''}
              <div class="pm-sh-play-orb">${locked ? '🔒' : '▶'}</div>
              <span style="position:relative;z-index:3;margin-top:10px;font-size:12px;font-weight:800;color:#fff;background:rgba(15,23,42,0.65);padding:4px 10px;border-radius:99px;">
                ${locked ? 'PRO obunada ochiladi' : 'Ijro etish uchun bosing'}
              </span>
            </div>
          </div>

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

            ${shState.mode === 'ai_roulette' ? `
              <button class="pm-sh-act-btn" data-next-random="1">
                <span class="pm-sh-act-circle">🎲</span>
                <span class="pm-sh-act-lbl">Keyingi</span>
              </button>
            ` : ''}

            ${admin ? `
              <button class="pm-sh-act-btn" data-edit-sh="${VL.esc(item.id)}" data-kind="${isAiItem ? 'ai' : 'teacher'}">
                <span class="pm-sh-act-circle" style="width:40px;height:40px;font-size:16px;">✏️</span>
                <span class="pm-sh-act-lbl">Tahrir</span>
              </button>
              <button class="pm-sh-act-btn" data-del-sh="${VL.esc(item.id)}" data-kind="${isAiItem ? 'ai' : 'teacher'}">
                <span class="pm-sh-act-circle" style="width:40px;height:40px;font-size:16px;background:rgba(239,68,68,0.65);">🗑️</span>
                <span class="pm-sh-act-lbl">O‘chir</span>
              </button>
            ` : ''}
          </div>

          <div class="pm-sh-info">
            <div class="pm-sh-author">
              <span>${isAiItem ? '🤖' : '👨‍⚕️'} ${VL.esc(isAiItem ? (item.channel || 'YouTube AI') : (item.author || 'Kafedra o‘qituvchisi'))}</span>
            </div>
            <div class="pm-sh-title">${VL.esc(item.title)}</div>
            <div class="pm-sh-caption">${VL.esc(item.caption || '')}</div>
            <div class="pm-sh-topic-row">
              <button class="pm-sh-topic-cta" data-goto-topic="${VL.esc(item.topicId)}">
                📚 ${VL.esc(VL.getTopicLabel(item.topicId))} →
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function bindShortsDomEvents(container) {
      const mTeacher = document.getElementById('pm-sh-m-teacher');
      const mAi = document.getElementById('pm-sh-m-ai');
      if (mTeacher) {
        mTeacher.addEventListener('click', () => {
          shState.mode = 'teacher';
          VL.renderShorts(container);
        });
      }
      if (mAi) {
        mAi.addEventListener('click', () => {
          shState.mode = 'ai_roulette';
          if (shState.rouletteLeftSec <= 0 && !shState.rouletteExpired) {
            shState.rouletteLeftSec = (Number(shState.rouletteConfig.durationMin) || 10) * 60;
          }
          VL.renderShorts(container);
        });
      }

      const savedBtn = document.getElementById('pm-sh-saved-toggle');
      if (savedBtn) {
        savedBtn.addEventListener('click', () => {
          shState.savedOnly = !shState.savedOnly;
          VL.renderShorts(container);
        });
      }

      const spinBtn = document.getElementById('pm-sh-spin-btn');
      if (spinBtn) {
        spinBtn.addEventListener('click', () => {
          VL.toast('🎲 Yangi videolar aralashtirildi!');
          VL.renderShorts(container);
        });
      }

      const mixBtn = document.getElementById('pm-sh-mix-btn');
      if (mixBtn) {
        mixBtn.addEventListener('click', () => {
          shState.mixTeacherInAi = !shState.mixTeacherInAi;
          saveShortsState();
          VL.renderShorts(container);
        });
      }

      container.querySelectorAll('[data-shtopic]').forEach(btn => {
        btn.addEventListener('click', () => {
          shState.topicFilter = btn.getAttribute('data-shtopic');
          VL.renderShorts(container);
        });
      });

      const resetFlt = document.getElementById('pm-sh-reset-flt');
      if (resetFlt) {
        resetFlt.addEventListener('click', () => {
          shState.topicFilter = 'all';
          shState.savedOnly = false;
          VL.renderShorts(container);
        });
      }

      const goTeacher = document.getElementById('pm-sh-go-teacher');
      if (goTeacher) {
        goTeacher.addEventListener('click', () => {
          shState.mode = 'teacher';
          VL.renderShorts(container);
        });
      }
      const restartR = document.getElementById('pm-sh-restart-r');
      if (restartR) {
        restartR.addEventListener('click', () => {
          shState.rouletteExpired = false;
          startRouletteTimer(true);
          VL.renderShorts(container);
        });
      }

      const addBtn = document.getElementById('pm-sh-add-btn');
      if (addBtn) addBtn.addEventListener('click', () => openShortForm(null, shState.mode === 'ai_roulette' ? 'ai' : 'teacher'));
      const cfgBtn = document.getElementById('pm-sh-cfg-btn');
      if (cfgBtn) cfgBtn.addEventListener('click', () => openRouletteConfigModal());

      // Slide play + Double-tap like (Instagram effekti)
      let lastTapMap = {};
      container.querySelectorAll('[data-play-idx]').forEach(el => {
        el.addEventListener('click', () => {
          const idx = Number(el.getAttribute('data-play-idx'));
          const now = Date.now();
          if (now - (lastTapMap[idx] || 0) < 280) {
            // Double tap -> Like + yurak animatsiyasi
            lastTapMap[idx] = 0;
            triggerDoubleTapLike(idx);
            return;
          }
          lastTapMap[idx] = now;
          playSlideAt(idx);
        });
      });

      container.querySelectorAll('[data-like]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleLike(btn.getAttribute('data-like'), Number(btn.getAttribute('data-idx')));
        });
      });

      container.querySelectorAll('[data-save]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleSave(btn.getAttribute('data-save'), btn);
        });
      });

      container.querySelectorAll('[data-goto-topic]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const tid = btn.getAttribute('data-goto-topic');
          VL.close();
          window.dispatchEvent(new CustomEvent('pm:openModule', { detail: { module: 'topics', topicId: tid } }));
        });
      });

      container.querySelectorAll('[data-next-random]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          scrollFeedBy(1);
        });
      });

      container.querySelectorAll('[data-edit-sh]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openShortForm(btn.getAttribute('data-edit-sh'), btn.getAttribute('data-kind'));
        });
      });
      container.querySelectorAll('[data-del-sh]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteShort(btn.getAttribute('data-del-sh'), btn.getAttribute('data-kind'));
        });
      });

      const prevBtn = document.getElementById('pm-sh-prev');
      const nextBtn = document.getElementById('pm-sh-next');
      if (prevBtn) prevBtn.addEventListener('click', () => scrollFeedBy(-1));
      if (nextBtn) nextBtn.addEventListener('click', () => scrollFeedBy(1));

      // Scroll kuzatuvi — boshqa slaydga o'tganda oldingi videoni avtomatik to'xtatish
      const feed = document.getElementById('pm-sh-feed');
      if (feed) {
        let scrollDebounce = null;
        feed.addEventListener('scroll', () => {
          clearTimeout(scrollDebounce);
          scrollDebounce = setTimeout(() => {
            const h = feed.clientHeight || 1;
            const newIdx = Math.round(feed.scrollTop / h);
            if (newIdx !== shState.activeIdx) {
              stopSlideMedia(shState.activeIdx);
              shState.activeIdx = newIdx;
            }
          }, 120);
        }, { passive: true });
      }
    }

    function scrollFeedBy(delta) {
      const feed = document.getElementById('pm-sh-feed');
      if (!feed || !shState.currentList.length) return;
      const target = Math.max(0, Math.min(shState.currentList.length - 1, shState.activeIdx + delta));
      if (target === shState.activeIdx && delta > 0 && shState.mode === 'ai_roulette') {
        // Oxiriga yetganda ruletkani qayta aylantiradi
        const body = document.getElementById('pm-vl-body');
        if (body) VL.renderShorts(body);
        return;
      }
      feed.scrollTo({ top: target * feed.clientHeight, behavior: 'smooth' });
    }

    function stopSlideMedia(idx) {
      const item = shState.currentList[idx];
      const slot = document.getElementById(`pm-sh-slot-${idx}`);
      if (!item || !slot) return;
      if (!slot.querySelector('iframe, video')) return;
      const locked = item.tier === 'pro' && !VL.isProUser() && !VL.canManageVideos();
      const thumb = item.sourceType === 'youtube' ? VL.getYtThumb(item.url) : '';
      slot.innerHTML = `
        <div class="pm-sh-poster" data-play-idx="${idx}">
          ${thumb ? `<img src="${VL.esc(thumb)}" alt="${VL.esc(item.title)}">` : ''}
          <div class="pm-sh-play-orb">${locked ? '🔒' : '▶'}</div>
        </div>
      `;
      const poster = slot.querySelector('.pm-sh-poster');
      if (poster) poster.addEventListener('click', () => playSlideAt(idx));
    }

    function playSlideAt(idx) {
      const item = shState.currentList[idx];
      if (!item) return;
      if (item.tier === 'pro' && !VL.isProUser() && !VL.canManageVideos()) {
        VL.toast('👑 Bu qisqa video PRO obunada ochiladi!');
        return;
      }
      // Avval boshqa faol videolarni to'xtatamiz
      shState.currentList.forEach((_, i) => {
        if (i !== idx) stopSlideMedia(i);
      });

      const slot = document.getElementById(`pm-sh-slot-${idx}`);
      if (!slot) return;
      shState.activeIdx = idx;
      shState.playingId = item.id;

      if (item.sourceType === 'youtube') {
        const ytId = VL.parseYouTubeId(item.url);
        if (!ytId) {
          VL.toast('⚠️ YouTube havolasi noto‘g‘ri.');
          return;
        }
        slot.innerHTML = `
          <iframe
            src="https://www.youtube.com/embed/${ytId}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${ytId}&modestbranding=1"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowfullscreen>
          </iframe>
        `;
      } else {
        slot.innerHTML = `<video src="${VL.esc(item.url)}" controls autoplay playsinline loop></video>`;
      }
    }

    function triggerDoubleTapLike(idx) {
      const item = shState.currentList[idx];
      if (!item) return;
      const heart = document.getElementById(`pm-sh-heart-${idx}`);
      if (heart) {
        heart.classList.remove('pop');
        void heart.offsetWidth;
        heart.classList.add('pop');
      }
      if (!shState.likedIds.includes(item.id)) {
        toggleLike(item.id, idx);
      }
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
        const circle = btn.querySelector('.pm-sh-act-circle');
        if (circle) circle.textContent = liked ? '❤️' : '🤍';
        const cnt = document.getElementById(`pm-sh-lcnt-${idx}`);
        if (cnt) cnt.textContent = (item.likes || 0) + (liked ? 1 : 0);
      }
    }

    function toggleSave(id, btn) {
      const pos = shState.savedIds.indexOf(id);
      if (pos === -1) {
        shState.savedIds.push(id);
        VL.toast('🔖 Saqlanganlarga qo‘shildi');
      } else {
        shState.savedIds.splice(pos, 1);
        VL.toast('Saqlanganlardan olib tashlandi');
      }
      saveShortsState();
      const saved = pos === -1;
      if (btn) {
        btn.classList.toggle('saved', saved);
        const circle = btn.querySelector('.pm-sh-act-circle');
        const lbl = btn.querySelector('.pm-sh-act-lbl');
        if (circle) circle.textContent = saved ? '🔖' : '📑';
        if (lbl) lbl.textContent = saved ? 'Saqlandi' : 'Saqlash';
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
          <label>Qaysi bo‘limga qo‘shilsin?</label>
          <select id="sh-f-kind" ${item ? 'disabled' : ''}>
            <option value="teacher" ${!isAi ? 'selected' : ''}>👨‍⚕️ Ustoz Shorts (Rasmiy o‘quv qisqa videosi)</option>
            <option value="ai" ${isAi ? 'selected' : ''}>🤖 AI Reels Ruletka (YouTube qo‘shimcha rolik)</option>
          </select>
        </div>

        <div class="pm-vl-field">
          <label>Sarlavha</label>
          <input type="text" id="sh-f-title" value="${VL.esc(item ? item.title : '')}" placeholder="Masalan: Amiloidoz — Kongo qizil testi 40 soniyada">
        </div>

        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>Mavzu</label>
            <select id="sh-f-topic">
              ${topics.map(t => `<option value="${VL.esc(t.id)}" ${item && item.topicId === t.id ? 'selected' : ''}>${t.num}. ${VL.esc(t.title)}</option>`).join('')}
            </select>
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
            <label>Davomiyligi (30–90s)</label>
            <input type="text" id="sh-f-dur" value="${VL.esc(item ? item.duration : '0:45')}" placeholder="0:45">
          </div>
        </div>

        <div class="pm-vl-field">
          <label>Video havolasi</label>
          <input type="text" id="sh-f-url" value="${VL.esc(item ? item.url : '')}" placeholder="https://www.youtube.com/shorts/...">
        </div>

        <div class="pm-vl-field">
          <label>Qisqa izoh (caption)</label>
          <textarea id="sh-f-cap" rows="3" placeholder="Asosiy eslab qolish kerak bo‘lgan fikr...">${VL.esc(item ? item.caption : '')}</textarea>
        </div>

        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="sh-f-cancel">Bekor qilish</button>
          <button class="pm-vl-btn primary" id="sh-f-save">💾 Saqlash</button>
        </div>
      `;

      document.getElementById('sh-f-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('sh-f-cancel').addEventListener('click', () => VL.closeModal());
      document.getElementById('sh-f-save').addEventListener('click', saveShortForm);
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

      if (!title || !url) {
        VL.toast('⚠️ Sarlavha va havolani kiriting!');
        return;
      }
      if (sourceType === 'youtube' && !VL.parseYouTubeId(url)) {
        VL.toast('⚠️ To‘g‘ri YouTube / Shorts havolasini kiriting!');
        return;
      }

      const arr = kind === 'ai' ? shState.aiReels : shState.teacherShorts;
      const author = (window.PM_STATE && window.PM_STATE.user && window.PM_STATE.user.fullName) || 'Kafedra o‘qituvchisi';

      if (shState.editingShortId) {
        const idx = arr.findIndex(x => x.id === shState.editingShortId);
        if (idx !== -1) {
          Object.assign(arr[idx], { title, topicId, tier, sourceType, duration, url, caption });
        }
        VL.toast('✅ Short yangilandi!');
      } else {
        const obj = {
          id: (kind === 'ai' ? 'ai_r_' : 'sh_t_') + Date.now(),
          topicId,
          title,
          caption,
          sourceType,
          url,
          duration,
          tier,
          likes: 0,
          createdAt: new Date().toISOString().slice(0, 10)
        };
        if (kind === 'ai') {
          obj.isAiCurated = true;
          obj.channel = 'YouTube AI (Admin qo‘shgan)';
        } else {
          obj.isTeacher = true;
          obj.author = author;
        }
        arr.unshift(obj);
        VL.toast('✅ Yangi short qo‘shildi!');
      }

      saveShortsState();
      VL.closeModal();
      const body = document.getElementById('pm-vl-body');
      if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
    }

    function deleteShort(id, kind) {
      if (kind === 'ai') {
        shState.aiReels = shState.aiReels.filter(x => x.id !== id);
      } else {
        shState.teacherShorts = shState.teacherShorts.filter(x => x.id !== id);
      }
      saveShortsState();
      VL.toast('🗑️ Short o‘chirildi');
      const body = document.getElementById('pm-vl-body');
      if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
    }

    /* ==================== ADMIN: AI RULETKA SOZLAMALARI ==================== */
    function openRouletteConfigModal() {
      const cfg = shState.rouletteConfig;
      const box = document.getElementById('pm-vl-modal-box');
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;font-weight:900;">⚙️ AI Reels Ruletka sozlamalari (Admin)</h3>
          <button class="pm-vl-btn" id="rcfg-x">✕</button>
        </div>

        <div class="pm-vl-row-2">
          <div class="pm-vl-field">
            <label>AI Ruletka holati</label>
            <select id="rcfg-en">
              <option value="1" ${cfg.enabled ? 'selected' : ''}>✅ Yoqilgan</option>
              <option value="0" ${!cfg.enabled ? 'selected' : ''}>⛔ O‘chirilgan</option>
            </select>
          </div>
          <div class="pm-vl-field">
            <label>Sessiya vaqti (daqiqa)</label>
            <select id="rcfg-min">
              <option value="5" ${cfg.durationMin == 5 ? 'selected' : ''}>5 daqiqa</option>
              <option value="10" ${cfg.durationMin == 10 ? 'selected' : ''}>10 daqiqa (Tavsiya)</option>
              <option value="15" ${cfg.durationMin == 15 ? 'selected' : ''}>15 daqiqa</option>
              <option value="20" ${cfg.durationMin == 20 ? 'selected' : ''}>20 daqiqa</option>
              <option value="0" ${cfg.durationMin == 0 ? 'selected' : ''}>Cheksiz (Taymersiz)</option>
            </select>
          </div>
        </div>

        <div class="pm-vl-field">
          <label>Ustoz shorts’larini AI ruletkaga aralashtirish</label>
          <select id="rcfg-mix">
            <option value="1" ${cfg.allowMixTeacher ? 'selected' : ''}>✅ Ruxsat berilsin (yorliq bilan ajralib turadi)</option>
            <option value="0" ${!cfg.allowMixTeacher ? 'selected' : ''}>⛔ Aralashtirilmasin (faqat AI YouTube)</option>
          </select>
        </div>

        <div class="pm-vl-field">
          <label>Ogohlantirish matni</label>
          <textarea id="rcfg-warn" rows="3">${VL.esc(cfg.warningText)}</textarea>
        </div>

        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button class="pm-vl-btn" id="rcfg-cancel">Bekor qilish</button>
          <button class="pm-vl-btn primary" id="rcfg-save">💾 Saqlash</button>
        </div>
      `;

      document.getElementById('rcfg-x').addEventListener('click', () => VL.closeModal());
      document.getElementById('rcfg-cancel').addEventListener('click', () => VL.closeModal());
      document.getElementById('rcfg-save').addEventListener('click', () => {
        shState.rouletteConfig.enabled = document.getElementById('rcfg-en').value === '1';
        shState.rouletteConfig.durationMin = Number(document.getElementById('rcfg-min').value);
        shState.rouletteConfig.allowMixTeacher = document.getElementById('rcfg-mix').value === '1';
        shState.rouletteConfig.warningText = document.getElementById('rcfg-warn').value.trim() || DEFAULT_ROULETTE_CONFIG.warningText;
        shState.rouletteExpired = false;
        shState.rouletteLeftSec = shState.rouletteConfig.durationMin * 60;
        saveShortsState();
        VL.closeModal();
        VL.toast('✅ AI Reels Ruletka sozlamalari saqlandi!');
        const body = document.getElementById('pm-vl-body');
        if (body && VL.state.activeTab === 'shorts') VL.renderShorts(body);
      });
      document.getElementById('pm-vl-modal').classList.add('open');
    }
  }

  if (window.PM_VIDEO_LIB) {
    attachShortsModule();
  } else {
    window.addEventListener('DOMContentLoaded', attachShortsModule);
    window.addEventListener('pm:ready', attachShortsModule);
  }
})();
