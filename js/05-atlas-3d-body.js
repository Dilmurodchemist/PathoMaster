/* ==========================================================================
   PathoMaster v3.0 — 5-Bosqich (5.1): 3D Atlas & Tana Anatomiyasi Asosiy Dvigateli
   Fayl: js/05-atlas-3d-body.js
   Global: window.PM_ATLAS_3D
   Bog'liqliklar: PM_CONFIG, PM_ROLES, PM_DB, PM_STATE, PM_APP (ixtiyoriy/safe)
                  Three.js + GLTFLoader (CDN)
   ========================================================================== */
(function (global) {
  "use strict";

  const STORAGE_KEY = "pm_v3_atlas3d_state";

  /* ---------------- 1. XAVFSIZ YORDAMCHILAR ---------------- */
  const has = (fn) => typeof fn === "function";
  const isPro = () => {
    try {
      if (global.PM_STATE && typeof global.PM_STATE.isPro === "boolean") return global.PM_STATE.isPro;
      if (global.PM_AUTH && has(global.PM_AUTH.isPro)) return !!global.PM_AUTH.isPro();
    } catch (e) {}
    return false;
  };
  const isAdmin = () => {
    try {
      if (global.PM_ROLES && has(global.PM_ROLES.can)) {
        return !!(
          global.PM_ROLES.can("content.upload") ||
          global.PM_ROLES.can("atlas.manage") ||
          global.PM_ROLES.can("admin.access")
        );
      }
      const role = global.PM_STATE && global.PM_STATE.user ? global.PM_STATE.user.role : "";
      return ["super_admin", "dept_head", "supervisor_admin", "content_admin", "enhanced_admin"].includes(role);
    } catch (e) {}
    return false;
  };
  const toast = (msg) => {
    if (global.PM_APP && has(global.PM_APP.toast)) return global.PM_APP.toast(msg);
    let el = document.getElementById("pm-atlas-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "pm-atlas-toast";
      el.style.cssText =
        "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:9999;" +
        "background:#0F172A;color:#fff;padding:10px 16px;border-radius:14px;" +
        "font-size:12.5px;font-weight:700;box-shadow:0 10px 26px rgba(0,0,0,.3);" +
        "max-width:90vw;text-align:center;transition:opacity .2s;";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = "0"; }, 2800);
  };
  const escapeHtml = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  /* ---------------- 2. HOLAT VA SAQLASH ---------------- */
  const defaultState = {
    activeSubTab: "models", // 'models' | 'body' | 'compare'
    activeModelId: "thrombosis",
    xray: false,
    autoRotate: true,
    showCallouts: true,
    thrombusLevel: 55,
    embolActive: true,
    customModels: [],   // { id, title, topicId, tier: 'free'|'pro', fileName, callouts: [] }
    bodyLayers: { skin: true, muscle: true, skeleton: true, organs: true },
    bodyOrgans: {},     // { organKey: { enabled, customFileName, label } }
    comparePairId: "liver_steatosis"
  };

  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, defaultState, parsed, {
          bodyLayers: Object.assign({}, defaultState.bodyLayers, parsed.bodyLayers || {})
        });
      }
    } catch (e) {}
    return Object.assign({}, defaultState);
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    try {
      if (global.PM_DB && has(global.PM_DB.saveSetting)) {
        global.PM_DB.saveSetting("atlas3d_meta", {
          activeModelId: state.activeModelId,
          activeSubTab: state.activeSubTab,
          customModelsCount: state.customModels.length
        });
      }
    } catch (e) {}
  }

  /* ---------------- 3. CSS STILLAR (YORUG'/TUNGI MAVZU MOS) ---------------- */
  function injectStyles() {
    if (document.getElementById("pm-atlas3d-styles")) return;
    const style = document.createElement("style");
    style.id = "pm-atlas3d-styles";
    style.textContent = `
      .pma-wrap{padding:14px 16px 110px;color:var(--text,#0F172A);font-family:inherit;}
      .pma-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;}
      .pma-title{font-size:19px;font-weight:900;letter-spacing:-.3px;margin:0;}
      .pma-sub{font-size:12px;color:var(--muted,#64748B);margin:2px 0 0;}
      .pma-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
      .pma-pill{padding:5px 10px;border-radius:99px;font-size:11px;font-weight:800;border:1px solid var(--border,#E2E8F0);background:var(--card,#FFFFFF);color:var(--text,#0F172A);cursor:pointer;}
      .pma-pill.pro{background:linear-gradient(135deg,#F59E0B,#D97706);color:#fff;border-color:transparent;}
      .pma-pill.adm{background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED));color:#fff;border-color:transparent;}

      .pma-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--card,#FFFFFF);border:1px solid var(--border,#E2E8F0);border-radius:18px;padding:5px;margin-bottom:14px;box-shadow:var(--shadow,0 8px 24px rgba(15,23,42,.06));}
      .pma-tab{border:none;background:transparent;color:var(--muted,#64748B);padding:10px 6px;border-radius:13px;font-size:12px;font-weight:800;cursor:pointer;transition:.2s;display:flex;align-items:center;justify-content:center;gap:4px;}
      .pma-tab.active{background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED));color:#fff;box-shadow:0 6px 14px var(--primary-glow,rgba(37,99,235,.25));}

      .pma-stage{position:relative;width:100%;height:330px;border-radius:24px;overflow:hidden;border:1.5px solid var(--border,#E2E8F0);background:radial-gradient(circle at 50% 35%,#1E293B 0%,#090D16 100%);touch-action:none;user-select:none;margin-bottom:12px;box-shadow:var(--shadow,0 12px 32px rgba(15,23,42,.08));}
      @media(min-width:768px){.pma-stage{height:390px;}}
      .pma-stage canvas{display:block;width:100%;height:100%;}

      .pma-hud-top,.pma-hud-bot{position:absolute;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;gap:6px;pointer-events:none;z-index:6;}
      .pma-hud-top{top:10px;}
      .pma-hud-bot{bottom:10px;}
      .pma-hud-chip{background:rgba(15,23,42,.74);backdrop-filter:blur(8px);color:#F8FAFC;border:1px solid rgba(255,255,255,.16);padding:5px 10px;border-radius:99px;font-size:11px;font-weight:800;pointer-events:auto;}
      .pma-hud-btns{display:flex;gap:5px;pointer-events:auto;}
      .pma-mini{width:34px;height:34px;border-radius:11px;border:1px solid rgba(255,255,255,.22);background:rgba(15,23,42,.78);color:#fff;font-size:15px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;}
      .pma-mini:active{transform:scale(.94);}

      .pma-pins{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5;}
      .pma-pin{position:absolute;transform:translate(-50%,-50%);width:25px;height:25px;border-radius:50%;border:2px solid #fff;background:rgba(37,99,235,.92);color:#fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;box-shadow:0 4px 12px rgba(37,99,235,.55);transition:transform .15s,background .2s;}
      .pma-pin.active{background:#F59E0B;transform:translate(-50%,-50%) scale(1.2);}

      .pma-toolbar{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:12px;}
      .pma-tool{background:var(--card,#FFFFFF);border:1.5px solid var(--border,#E2E8F0);border-radius:14px;padding:9px 4px;font-size:11px;font-weight:800;color:var(--text,#0F172A);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;transition:.15s;}
      .pma-tool.active{border-color:var(--cyan,#06B6D4);background:rgba(6,182,212,.14);color:var(--primary,#2563EB);}

      .pma-card{background:var(--card,#FFFFFF);border:1px solid var(--border,#E2E8F0);border-radius:20px;padding:14px;margin-bottom:12px;box-shadow:var(--shadow,0 8px 24px rgba(15,23,42,.05));}
      .pma-callout-card{border-left:4px solid var(--primary,#2563EB);}
      .pma-callout-card h4{font-size:14px;font-weight:900;color:var(--primary,#2563EB);margin:0 0 4px;}
      .pma-callout-card p{font-size:12.5px;line-height:1.5;color:var(--text,#0F172A);margin:0;}

      .pma-placeholder{padding:28px 18px;text-align:center;}
      .pma-placeholder h4{font-size:15px;font-weight:900;margin:8px 0 4px;}
      .pma-placeholder p{font-size:12.5px;color:var(--muted,#64748B);margin:0;}

      /* Overlay rejimi */
      .pma-overlay{position:fixed;inset:0;z-index:1200;background:var(--bg,#F1F5F9);display:none;flex-direction:column;overflow:hidden;}
      .pma-overlay.open{display:flex;}
      .pma-ov-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:var(--card,#FFFFFF);border-bottom:1px solid var(--border,#E2E8F0);}
      .pma-ov-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;}
      .pma-back-btn{border:1px solid var(--border,#E2E8F0);background:var(--card-soft,#F8FAFC);color:var(--text,#0F172A);border-radius:12px;padding:7px 12px;font-size:12px;font-weight:800;cursor:pointer;}
      .pma-btn-primary{border:none;border-radius:14px;padding:10px 14px;background:linear-gradient(135deg,var(--primary,#2563EB),var(--accent,#7C3AED));color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;}
      .pma-btn-outline{border:1.5px solid var(--border,#E2E8F0);border-radius:14px;padding:9px 12px;background:var(--card,#FFFFFF);color:var(--text,#0F172A);font-size:12px;font-weight:800;cursor:pointer;}
      .pma-grid-models{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-bottom:12px;}
      .pma-model-btn{background:var(--card,#FFFFFF);border:1.5px solid var(--border,#E2E8F0);border-radius:16px;padding:10px 8px;text-align:center;cursor:pointer;position:relative;color:var(--text,#0F172A);}
      .pma-model-btn.active{border-color:var(--primary,#2563EB);background:rgba(37,99,235,.09);}
      .pma-model-btn.locked{opacity:.82;border-color:rgba(245,158,11,.45);}
      .pma-tier-tag{position:absolute;top:5px;right:5px;font-size:9px;font-weight:900;padding:2px 6px;border-radius:6px;background:linear-gradient(135deg,#F59E0B,#D97706);color:#fff;}
      .pma-tier-tag.free{background:rgba(16,185,129,.18);color:#059669;}
    `;
    document.head.appendChild(style);
  }

  /* ---------------- 4. THREE.JS SAHNA VA SENSORLI ORBIT DVIGATELI ---------------- */
  class OrbitViewport {
    constructor(canvasWrap, pinsLayer, opts = {}) {
      this.wrap = canvasWrap;
      this.pinsLayer = pinsLayer;
      this.opts = opts;
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.root = null;
      this.animId = null;
      this.onFrame = null;
      this.callouts = [];
      this.activeCallout = 0;
      this.showPins = opts.showPins !== false;
      this.autoRotate = opts.autoRotate !== false;
      this.xray = !!opts.xray;
      this.orbit = {
        theta: opts.theta != null ? opts.theta : 0.55,
        phi: opts.phi != null ? opts.phi : 1.18,
        radius: opts.radius != null ? opts.radius : 6.0,
        targetY: opts.targetY || 0,
        dragging: false,
        lastX: 0,
        lastY: 0,
        pinchDist: 0
      };
      this._onResize = () => this.resize();
      this._ready = false;
    }

    init() {
      if (this._ready) return true;
      if (typeof global.THREE === "undefined") {
        this.wrap.innerHTML =
          '<div style="padding:36px 18px;text-align:center;color:#CBD5E1;font-size:13px;line-height:1.5;">' +
          '⚠️ <b>Three.js</b> kutubxonasi yuklanmadi.<br>Internet aloqasini yoki CDN ulanishini tekshiring.' +
          '</div>';
        return false;
      }
      const THREE = global.THREE;
      this.scene = new THREE.Scene();
      const w = this.wrap.clientWidth || 420;
      const h = this.wrap.clientHeight || 330;
      this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
      this.updateCamera();

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.wrap.innerHTML = "";
      this.wrap.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.AmbientLight(0xffffff, 0.72));
      const d1 = new THREE.DirectionalLight(0xffffff, 0.96);
      d1.position.set(5, 8, 6);
      this.scene.add(d1);
      const d2 = new THREE.DirectionalLight(0x38bdf8, 0.45);
      d2.position.set(-5, -3, -4);
      this.scene.add(d2);

      this.root = new THREE.Group();
      this.scene.add(this.root);

      this._bindControls(this.renderer.domElement);
      global.addEventListener("resize", this._onResize);
      this._ready = true;
      return true;
    }

    _bindControls(dom) {
      dom.addEventListener("pointerdown", (e) => {
        if (e.isPrimary === false) return;
        this.orbit.dragging = true;
        this.orbit.lastX = e.clientX;
        this.orbit.lastY = e.clientY;
        try { dom.setPointerCapture(e.pointerId); } catch (err) {}
      });
      dom.addEventListener("pointermove", (e) => {
        if (!this.orbit.dragging) return;
        const dx = e.clientX - this.orbit.lastX;
        const dy = e.clientY - this.orbit.lastY;
        this.orbit.lastX = e.clientX;
        this.orbit.lastY = e.clientY;
        this.orbit.theta -= dx * 0.009;
        this.orbit.phi = Math.max(0.22, Math.min(Math.PI - 0.22, this.orbit.phi - dy * 0.009));
        this.updateCamera();
        if (has(this.opts.onOrbitChange)) this.opts.onOrbitChange(this.orbit);
      });
      const stopDrag = () => { this.orbit.dragging = false; };
      dom.addEventListener("pointerup", stopDrag);
      dom.addEventListener("pointercancel", stopDrag);

      dom.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.orbit.radius = Math.max(2.2, Math.min(13, this.orbit.radius + e.deltaY * 0.004));
        this.updateCamera();
        if (has(this.opts.onOrbitChange)) this.opts.onOrbitChange(this.orbit);
      }, { passive: false });

      dom.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          this.orbit.dragging = false;
          this.orbit.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      }, { passive: true });
      dom.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2 && this.orbit.pinchDist > 0) {
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const delta = this.orbit.pinchDist - dist;
          this.orbit.pinchDist = dist;
          this.orbit.radius = Math.max(2.2, Math.min(13, this.orbit.radius + delta * 0.016));
          this.updateCamera();
          if (has(this.opts.onOrbitChange)) this.opts.onOrbitChange(this.orbit);
        }
      }, { passive: true });
    }

    updateCamera() {
      if (!this.camera) return;
      const r = this.orbit.radius;
      const sp = Math.sin(this.orbit.phi);
      this.camera.position.set(
        r * sp * Math.sin(this.orbit.theta),
        r * Math.cos(this.orbit.phi) + this.orbit.targetY,
        r * sp * Math.cos(this.orbit.theta)
      );
      this.camera.lookAt(0, this.orbit.targetY, 0);
    }

    zoom(delta) {
      this.orbit.radius = Math.max(2.2, Math.min(13, this.orbit.radius + delta));
      this.updateCamera();
    }

    reset() {
      this.orbit.theta = this.opts.theta != null ? this.opts.theta : 0.55;
      this.orbit.phi = this.opts.phi != null ? this.opts.phi : 1.18;
      this.orbit.radius = this.opts.radius != null ? this.opts.radius : 6.0;
      this.orbit.targetY = this.opts.targetY || 0;
      if (this.root) this.root.rotation.set(0, 0, 0);
      this.updateCamera();
    }

    clear() {
      if (!this.root) return;
      while (this.root.children.length > 0) this.root.remove(this.root.children[0]);
    }

    resize() {
      if (!this._ready || !this.renderer || !this.camera) return;
      const w = this.wrap.clientWidth;
      const h = this.wrap.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    applyXRay(enabled) {
      this.xray = !!enabled;
      if (!this.root) return;
      this.root.traverse((obj) => {
        if (obj.isMesh && obj.material && obj.material.userData && obj.material.userData.origColor !== undefined) {
          const m = obj.material;
          if (this.xray) {
            m.transparent = true;
            m.opacity = m.userData.isOuter ? 0.16 : 0.72;
            m.wireframe = !!m.userData.isOuter;
            m.color.setHex(m.userData.isOuter ? 0x38bdf8 : m.userData.origColor);
          } else {
            m.transparent = !!m.userData.origTransparent;
            m.opacity = m.userData.origOpacity != null ? m.userData.origOpacity : 1;
            m.wireframe = false;
            m.color.setHex(m.userData.origColor);
          }
          m.needsUpdate = true;
        }
      });
    }

    setCallouts(list, onSelect) {
      this.callouts = Array.isArray(list) ? list : [];
      this.activeCallout = 0;
      this._onCalloutSelect = onSelect;
      if (!this.pinsLayer) return;
      this.pinsLayer.innerHTML = "";
      this.callouts.forEach((c, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pma-pin" + (idx === 0 ? " active" : "");
        b.textContent = String(idx + 1);
        b.dataset.idx = String(idx);
        b.onclick = (e) => {
          e.stopPropagation();
          this.selectCallout(idx);
        };
        this.pinsLayer.appendChild(b);
      });
      this.pinsLayer.style.display = this.showPins ? "block" : "none";
      if (this.callouts.length && has(onSelect)) onSelect(this.callouts[0], 0);
    }

    selectCallout(idx) {
      this.activeCallout = idx;
      if (this.pinsLayer) {
        this.pinsLayer.querySelectorAll(".pma-pin").forEach((el, i) => {
          el.classList.toggle("active", i === idx);
        });
      }
      if (has(this._onCalloutSelect) && this.callouts[idx]) {
        this._onCalloutSelect(this.callouts[idx], idx);
      }
    }

    setShowPins(show) {
      this.showPins = !!show;
      if (this.pinsLayer) this.pinsLayer.style.display = this.showPins ? "block" : "none";
    }

    _updatePins() {
      if (!this.showPins || !this.pinsLayer || !this.camera || !this.root || !this.renderer) return;
      const THREE = global.THREE;
      const w = this.renderer.domElement.clientWidth;
      const h = this.renderer.domElement.clientHeight;
      this.callouts.forEach((c, idx) => {
        const el = this.pinsLayer.children[idx];
        if (!el || !c.pos) return;
        const v = new THREE.Vector3(c.pos[0], c.pos[1], c.pos[2]);
        v.applyMatrix4(this.root.matrixWorld);
        v.project(this.camera);
        if (v.z > 1) {
          el.style.display = "none";
        } else {
          el.style.display = "flex";
          el.style.left = ((v.x * 0.5 + 0.5) * w) + "px";
          el.style.top = ((-v.y * 0.5 + 0.5) * h) + "px";
        }
      });
    }

    loadGLBFile(file, onDone, onError) {
      if (!this.init()) return;
      const THREE = global.THREE;
      if (!THREE.GLTFLoader) {
        const msg = "GLTFLoader yuklanmadi (CDN tekshiring).";
        toast("⚠️ " + msg);
        if (has(onError)) onError(new Error(msg));
        return;
      }
      const url = URL.createObjectURL(file);
      const loader = new THREE.GLTFLoader();
      toast("📦 3D model yuklanmoqda...");
      loader.load(
        url,
        (gltf) => {
          const obj = gltf.scene;
          const box = new THREE.Box3().setFromObject(obj);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 3.2 / maxDim;
          obj.scale.setScalar(scale);
          obj.position.sub(center.multiplyScalar(scale));
          obj.traverse((c) => {
            if (c.isMesh && c.material) {
              c.material.userData = {
                origColor: c.material.color ? c.material.color.getHex() : 0xffffff,
                origOpacity: c.material.opacity != null ? c.material.opacity : 1,
                origTransparent: !!c.material.transparent,
                isOuter: false
              };
            }
          });
          URL.revokeObjectURL(url);
          if (has(onDone)) onDone(obj, gltf);
        },
        undefined,
        (err) => {
          URL.revokeObjectURL(url);
          toast("❌ .glb/.gltf faylini o‘qishda xatolik");
          if (has(onError)) onError(err);
        }
      );
    }

    start() {
      if (!this._ready || this.animId) return;
      const clock = new global.THREE.Clock();
      const tick = () => {
        this.animId = requestAnimationFrame(tick);
        const t = clock.getElapsedTime();
        if (this.autoRotate && !this.orbit.dragging && this.root) {
          this.root.rotation.y += 0.0055;
        }
        if (has(this.onFrame)) this.onFrame(t, this);
        if (this.renderer && this.scene && this.camera) {
          this.root.updateMatrixWorld();
          this.renderer.render(this.scene, this.camera);
          this._updatePins();
        }
      };
      tick();
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
    }

    destroy() {
      this.stop();
      global.removeEventListener("resize", this._onResize);
      this._ready = false;
    }
  }

  function makeMat(color, opts) {
    const THREE = global.THREE;
    const o = Object.assign({ color, shininess: 48, side: THREE.DoubleSide }, opts || {});
    const isOuter = !!o.isOuter;
    delete o.isOuter;
    const m = new THREE.MeshPhongMaterial(o);
    m.userData = {
      origColor: color,
      origOpacity: o.opacity !== undefined ? o.opacity : 1,
      origTransparent: !!o.transparent,
      isOuter
    };
    return m;
  }

  /* ---------------- 5. SHELL RENDER (#view-atlas VA OVERLAY) ---------------- */
  let currentContainer = null;
  let overlayEl = null;
  let modules = {
    models: null,   // 5.2 ulanadi
    body: null,     // 5.3 ulanadi
    compare: null   // 5.4 ulanadi
  };

  function buildShellHTML(isOverlay) {
    const pro = isPro();
    const adm = isAdmin();
    return `
      <div class="pma-wrap">
        ${isOverlay ? "" : `
        <div class="pma-head">
          <div>
            <h2 class="pma-title">🧊 3D Atlas & Anatomiya</h2>
            <p class="pma-sub">360° maketlar, tana qavatlari va sog‘lom/patologiya solishtirish</p>
          </div>
          <div class="pma-badges">
            <span class="pma-pill ${pro ? "pro" : ""}" id="pma-tier-pill">${pro ? "👑 PRO" : "⚡ ODDIY"}</span>
            ${adm ? '<span class="pma-pill adm">🛡️ Admin</span>' : ""}
          </div>
        </div>`}

        <div class="pma-tabs" role="tablist">
          <button type="button" class="pma-tab ${state.activeSubTab === "models" ? "active" : ""}" data-tab="models">🧊 Maketlar</button>
          <button type="button" class="pma-tab ${state.activeSubTab === "body" ? "active" : ""}" data-tab="body">🧍 3D Tana</button>
          <button type="button" class="pma-tab ${state.activeSubTab === "compare" ? "active" : ""}" data-tab="compare">⚖️ Solishtirish</button>
        </div>

        <div id="pma-panel-models" style="display:${state.activeSubTab === "models" ? "block" : "none"};"></div>
        <div id="pma-panel-body" style="display:${state.activeSubTab === "body" ? "block" : "none"};"></div>
        <div id="pma-panel-compare" style="display:${state.activeSubTab === "compare" ? "block" : "none"};"></div>
      </div>
    `;
  }

  function renderInto(container, isOverlay) {
    if (!container) return;
    injectStyles();
    currentContainer = container;
    container.innerHTML = buildShellHTML(isOverlay);

    container.querySelectorAll(".pma-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchSubTab(btn.dataset.tab));
    });

    renderActivePanel();
  }

  function renderActivePanel() {
    if (!currentContainer) return;
    stopAllInactive();
    const tab = state.activeSubTab;
    const target = currentContainer.querySelector(`#pma-panel-${tab}`);
    if (!target) return;

    if (tab === "models") {
      if (modules.models && has(modules.models.mount)) {
        modules.models.mount(target, API);
      } else {
        target.innerHTML = `
          <div class="pma-card pma-placeholder">
            <div style="font-size:38px;">🧊</div>
            <h4>3D Maketlar moduli (5.2)</h4>
            <p>Ushbu bo‘lim <code>js/05-atlas-3d-models.js</code> fayli ulangach faollashadi.</p>
          </div>`;
      }
    } else if (tab === "body") {
      if (modules.body && has(modules.body.mount)) {
        modules.body.mount(target, API);
      } else {
        target.innerHTML = `
          <div class="pma-card pma-placeholder">
            <div style="font-size:38px;">🧍</div>
            <h4>3D Tana Anatomiyasi moduli (5.3)</h4>
            <p>Ushbu bo‘lim <code>js/05-atlas-3d-anatomy.js</code> fayli ulangach faollashadi.</p>
          </div>`;
      }
    } else if (tab === "compare") {
      if (modules.compare && has(modules.compare.mount)) {
        modules.compare.mount(target, API);
      } else {
        target.innerHTML = `
          <div class="pma-card pma-placeholder">
            <div style="font-size:38px;">⚖️</div>
            <h4>3D «Sog‘lom vs Patologiya» moduli (5.4)</h4>
            <p>Ushbu bo‘lim <code>js/05-atlas-3d-compare.js</code> fayli ulangach faollashadi.</p>
          </div>`;
      }
    }
  }

  function stopAllInactive() {
    ["models", "body", "compare"].forEach((k) => {
      if (k !== state.activeSubTab && modules[k] && has(modules[k].unmount)) {
        modules[k].unmount();
      }
    });
  }

  function switchSubTab(tab) {
    if (!["models", "body", "compare"].includes(tab)) return;
    state.activeSubTab = tab;
    saveState();
    if (!currentContainer) return;
    currentContainer.querySelectorAll(".pma-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    ["models", "body", "compare"].forEach((k) => {
      const p = currentContainer.querySelector(`#pma-panel-${k}`);
      if (p) p.style.display = k === tab ? "block" : "none";
    });
    renderActivePanel();
  }

  /* ---------------- 6. OVERLAY BOSHQARUVI ---------------- */
  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const root = document.getElementById("pm-overlays-root") || document.body;
    overlayEl = document.createElement("div");
    overlayEl.id = "pm-atlas3d-overlay";
    overlayEl.className = "pma-overlay";
    overlayEl.innerHTML = `
      <div class="pma-ov-head">
        <button type="button" class="pma-back-btn" id="pma-ov-close">← Orqaga</button>
        <b style="font-size:14.5px;">🧊 3D Atlas & Anatomiya</b>
        <span class="pma-pill ${isPro() ? "pro" : ""}">${isPro() ? "👑 PRO" : "⚡ ODDIY"}</span>
      </div>
      <div class="pma-ov-body" id="pma-ov-body"></div>
    `;
    root.appendChild(overlayEl);
    overlayEl.querySelector("#pma-ov-close").addEventListener("click", closeOverlay);
    return overlayEl;
  }

  function openOverlay(subTab, opts) {
    injectStyles();
    if (subTab && ["models", "body", "compare"].includes(subTab)) {
      state.activeSubTab = subTab;
      if (opts && opts.modelId) state.activeModelId = opts.modelId;
      saveState();
    }
    const ov = ensureOverlay();
    ov.classList.add("open");
    renderInto(ov.querySelector("#pma-ov-body"), true);
  }

  function closeOverlay() {
    if (!overlayEl) return;
    stopAllInactive();
    ["models", "body", "compare"].forEach((k) => {
      if (modules[k] && has(modules[k].unmount)) modules[k].unmount();
    });
    overlayEl.classList.remove("open");
    const viewAtlas = document.getElementById("view-atlas");
    if (viewAtlas && viewAtlas.classList.contains("active")) {
      renderInto(viewAtlas, false);
    }
  }

  /* ---------------- 7. OMMAVIY API VA HODISALAR ---------------- */
  const API = {
    version: "3.0.0-5.1",
    state,
    saveState,
    isPro,
    isAdmin,
    toast,
    escapeHtml,
    OrbitViewport,
    makeMat,
    registerModule(name, mod) {
      if (["models", "body", "compare"].includes(name)) {
        modules[name] = mod;
        if (currentContainer && state.activeSubTab === name) renderActivePanel();
      }
    },
    mount(container) {
      renderInto(container || document.getElementById("view-atlas"), false);
    },
    switchSubTab,
    openOverlay,
    closeOverlay,
    openModel(modelId) {
      if (modelId) state.activeModelId = modelId;
      state.activeSubTab = "models";
      saveState();
      const viewAtlas = document.getElementById("view-atlas");
      if (viewAtlas && viewAtlas.classList.contains("active")) renderInto(viewAtlas, false);
      else openOverlay("models", { modelId });
    },
    refresh() {
      if (currentContainer) renderActivePanel();
    }
  };

  global.PM_ATLAS_3D = API;

  function boot() {
    injectStyles();
    const viewAtlas = document.getElementById("view-atlas");
    if (viewAtlas && viewAtlas.classList.contains("active")) {
      renderInto(viewAtlas, false);
    }
  }

  document.addEventListener("pm:ready", boot);
  document.addEventListener("pm:tabChanged", (e) => {
    const tab = e && e.detail ? (e.detail.tab || e.detail.name || e.detail) : "";
    if (tab === "atlas") {
      renderInto(document.getElementById("view-atlas"), false);
    } else {
      ["models", "body", "compare"].forEach((k) => {
        if (modules[k] && has(modules[k].unmount)) modules[k].unmount();
      });
    }
  });
  document.addEventListener("pm:openModule", (e) => {
    const d = (e && e.detail) || {};
    if (d.module === "atlas" || d.module === "3d") {
      openOverlay("models", { modelId: d.modelId, topicId: d.topicId });
    } else if (d.module === "body3d") {
      openOverlay("body", { topicId: d.topicId });
    } else if (d.module === "compare3d") {
      openOverlay("compare", { topicId: d.topicId });
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
