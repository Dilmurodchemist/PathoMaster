/* ==========================================================================
   PathoMaster v3.0 — Supabase Client, Offline Sync & Auto-Backup Core
   Fayl: config/supabase-client.js
   ========================================================================== */

window.PM_DB = {
  client: null,
  online: false,

  init() {
    const cfg = window.PM_CONFIG.supabase;
    const savedUrl = localStorage.getItem(window.PM_CONFIG.storagePrefix + "sb_url") || cfg.url;
    const savedKey = localStorage.getItem(window.PM_CONFIG.storagePrefix + "sb_key") || cfg.anonKey;

    if (typeof window.supabase !== "undefined" && savedUrl && savedKey) {
      try {
        this.client = window.supabase.createClient(savedUrl, savedKey);
        this.online = true;
        console.log("[PathoMaster] Supabase ulandi:", savedUrl);
      } catch (err) {
        console.warn("[PathoMaster] Supabase ulanish xatosi, oflayn rejim faol:", err);
        this.online = false;
      }
    } else {
      this.online = false;
    }
    return this.online;
  },

  saveLocal(key, value) {
    localStorage.setItem(window.PM_CONFIG.storagePrefix + key, JSON.stringify(value));
  },

  loadLocal(key, fallback = null) {
    try {
      const raw = localStorage.getItem(window.PM_CONFIG.storagePrefix + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },

  createBackupSnapshot(actorName, actionLabel, payload) {
    const list = this.loadLocal("backups", []);
    const snap = {
      id: "bk_" + Date.now(),
      time: new Date().toLocaleString("uz-UZ"),
      actor: actorName || "Tizim",
      action: actionLabel || "Saqlash",
      data: payload
    };
    list.unshift(snap);
    if (list.length > 25) list.length = 25;
    this.saveLocal("backups", list);
    return snap;
  }
};
