/* ==========================================================================
   PathoMaster v3.0 — Global App Configuration & Dynamic Branding
   Fayl: config/app-config.js
   ========================================================================== */

window.PM_CONFIG = {
  version: "3.0.0",
  storagePrefix: "pm_v3_",

  // Supabase ulanishi (keyinchalik ommaga chiqarishda almashtiriladi)
  supabase: {
    url: "https://osxvrjwvgmpejbuyieeb.supabase.co",
    anonKey: "sb_publishable_NIGVH0Ly_pFMmhn6_8wqLw_OcY1JPrz"
  },

  // Gemini AI ulanishi (keyinchalik admin paneldan ham kiritish mumkin)
  ai: {
    geminiApiKey: "",
    model: "gemini-2.5-flash"
  },

  // Standart universitet ma'lumotlari (Admin paneldan o'zgartiriladi)
  defaultBrand: {
    universityId: "samdtu_patho",
    appName: "PathoMaster",
    tagline: "Patologik anatomiya raqamli ta’lim ekotizimi",
    universityName: "Samarqand davlat tibbiyot universiteti",
    departmentName: "Patologik anatomiya kafedrasi",
    primaryColor: "#2563EB",
    accentColor: "#7C3AED",
    customLogoUrl: "",
    defaultLogoSvg: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="pm-logo-svg" style="width:100%;height:100%;">
        <defs>
          <linearGradient id="pmGradMain" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#38BDF8"/>
            <stop offset="50%" stop-color="#2563EB"/>
            <stop offset="100%" stop-color="#7C3AED"/>
          </linearGradient>
          <linearGradient id="pmGradGlow" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#C4B5FD" stop-opacity="0.85"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#pmGradMain)"/>
        <rect x="7" y="7" width="50" height="50" rx="15" stroke="white" stroke-opacity="0.22" stroke-width="1.5"/>
        <circle cx="32" cy="29" r="13" stroke="url(#pmGradGlow)" stroke-width="2.8"/>
        <circle cx="32" cy="29" r="5" fill="#FFFFFF"/>
        <circle cx="34.5" cy="26.5" r="1.6" fill="#38BDF8"/>
        <path d="M41.5 19.5L47.5 13.5" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
        <path d="M19 46C23.5 41.5 40.5 41.5 45 46" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <circle cx="19" cy="46" r="2.2" fill="#38BDF8"/>
        <circle cx="45" cy="46" r="2.2" fill="#A78BFA"/>
      </svg>
    `
  },

  limits: {
    free: {
      personalLibraryFiles: 2,
      personalLibraryMB: 150,
      chatReactionsPerMsg: 1,
      dailyGameXpCap: 60
    },
    pro: {
      personalLibraryFiles: 10,
      personalLibraryMB: 1000,
      chatReactionsPerMsg: 3,
      dailyGameXpCap: 60
    }
  }
};

window.PM_BRAND = (function loadBrand() {
  const key = window.PM_CONFIG.storagePrefix + "brand";
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return Object.assign({}, window.PM_CONFIG.defaultBrand, saved || {});
  } catch (e) {
    return Object.assign({}, window.PM_CONFIG.defaultBrand);
  }
})();

window.getBrandLogoHTML = function (sizePx = 44) {
  const b = window.PM_BRAND;
  if (b.customLogoUrl) {
    return `<img src="${b.customLogoUrl}" alt="${b.appName}" style="width:${sizePx}px;height:${sizePx}px;border-radius:14px;object-fit:cover;">`;
  }
  return `<div style="width:${sizePx}px;height:${sizePx}px;display:inline-flex;align-items:center;justify-content:center;">${b.defaultLogoSvg}</div>`;
};
