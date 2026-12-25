/* ==========================================================================
   PathoMaster v3.0 — 5-Bosqich (5.2): 3D Maketlar Generatori & GLB Boshqaruvi
   Fayl: js/05-atlas-3d-models.js
   Bog'lanish: window.PM_ATLAS_3D.registerModule('models', ...)
   ========================================================================== */
(function (global) {
  "use strict";

  const BASE_MODELS = [
    {
      id: "thrombosis",
      topicId: "t4",
      icon: "🩸",
      title: "Tromboz & Ateroskleroz",
      tier: "free",
      hasThrombusControls: true,
      callouts: [
        { pos: [0, 1.38, 0], title: "1. Qon tomir devori (3 qavat)", desc: "Adventitsiya, silliq mushak (media) va ichki endoteliy (intima). Endoteliy shikastlanishi Virxov triadasining birinchi omilidir." },
        { pos: [-0.25, -0.8, 0.2], title: "2. Aterosklerotik pilakcha", desc: "Intima ostida lipidlar, ko‘piksimon makrofaglar va fibroz qopqoq to‘planib, arteriya bo‘shlig‘ini toraytiradi." },
        { pos: [-0.1, -0.05, 0.35], title: "3. Devoroldi / okklyuzion tromb", desc: "Pilakcha yorilganda trombotsitlar va fibrin to‘ri to‘planib qon oqimini to‘sadi. Pastdagi slayder bilan o‘sishini boshqaring." },
        { pos: [1.3, 0.3, 0.15], title: "4. Embol va Eritrotsitlar", desc: "Trombdan uzilgan bo‘lak (embol) qon oqimi bilan ko‘chib, distal arteriyalarni (yurak, miya, o‘pka) tiqib qo‘yadi." }
      ]
    },
    {
      id: "steatosis",
      topicId: "t1",
      icon: "🫀",
      title: "Jigar yog‘li distrofiyasi",
      tier: "free",
      callouts: [
        { pos: [0, 0.05, 0.45], title: "1. Markaziy vena", desc: "Jigar bo‘lakchasi markazidagi vena. Steatoz og‘irlashganda sinusoidlar siqilib qon aylanishi sekinlashadi." },
        { pos: [-0.8, 0.55, 0.45], title: "2. Gepatotsitlardagi yog‘ tomchilari", desc: "Sariq sferalar neytral yog‘lar (triglitseridlar) to‘planishini ko‘rsatadi. Sudan III da to‘q sariq-qizil bo‘yaladi." },
        { pos: [1.15, 0.72, 0.35], title: "3. Portal triada", desc: "Jigar arteriyasi, darvoza venasi shoxi va o‘t yo‘lidan tashkil topgan chekka tuzilma." },
        { pos: [0, -1.25, 0.25], title: "4. Kapsula va parenxima", desc: "«G‘oz jigari» — kattalashgan, yumshoq, sariq tusli va kesmada yog‘li yaltiraydigan a’zo." }
      ]
    },
    {
      id: "infarction",
      topicId: "t2",
      icon: "❤️‍🩹",
      title: "Miokard infarkti",
      tier: "pro",
      callouts: [
        { pos: [0.1, 1.25, 0.28], title: "1. Koronar arteriya trombozi", desc: "Koronar arteriyaning aterotrombotik tiqilishi o‘tkir miokard ishemiyasini boshlab beradi." },
        { pos: [0.15, 0.08, 0.72], title: "2. Koagulyatsion nekroz o‘chog‘i", desc: "Sarg‘ish-kulrang, quruq o‘lik miokard zonasi (kariolizis va kardiomiotsitlar parchalanishi)." },
        { pos: [0.92, 0.05, 0.55], title: "3. Gemorragik hoshiya", desc: "Nekroz o‘chog‘ini o‘rab turuvchi qizil yallig‘lanish va qon quyilish chizig‘i (neytrofil demarkatsiya)." },
        { pos: [-1.15, -0.75, 0.35], title: "4. Sog‘lom miokard va endokard", desc: "Qon bilan ta’minlanayotgan tirik qizil-qo‘ng‘ir yurak mushagi va ichki endokard qavati." }
      ]
    },
    {
      id: "granuloma",
      topicId: "t3",
      icon: "🫁",
      title: "Sil granulemasi",
      tier: "pro",
      callouts: [
        { pos: [0, 0.12, 0.55], title: "1. Kazeoz nekroz markazi", desc: "Sil granulemasining eng xos belgisi — oq-sarg‘ish, uvalanuvchan tvorogsimon nekroz massasi." },
        { pos: [0.92, 0.45, 0.5], title: "2. Pirogov-Langxans hujayralari", desc: "Yadrolari hujayra chetida taqa shaklida joylashgan yirik ko‘p yadroli gigant makrofaglar." },
        { pos: [-0.95, -0.15, 0.55], title: "3. Epitelioid hujayralar halqasi", desc: "Kazeoz markazni o‘rab turuvchi cho‘ziq faollashgan makrofaglar qavati." },
        { pos: [0.15, -1.35, 0.5], title: "4. Limfotsitar val va kapsula", desc: "T-limfotsitlar to‘plami va surunkali bosqichdagi fibroz biriktiruvchi to‘qima kapsulasi." }
      ]
    },
    {
      id: "tumor",
      topicId: "t5",
      icon: "🧬",
      title: "O‘sma infiltratsiyasi",
      tier: "pro",
      callouts: [
        { pos: [0, 0.72, 0.55], title: "1. Atipik o‘sma hujayralari", desc: "Polimorf, giperxrom yadroli nazoratsiz ko‘payuvchi hujayralar (hujayra atipizmi)." },
        { pos: [-0.15, 0.1, 0.6], title: "2. Bazal membrana yorilishi", desc: "Carcinoma in situ bosqichidan invaziv rakka o‘tish — bazal membranani yorib stromaga o‘sib kirish." },
        { pos: [0.45, -0.7, 0.55], title: "3. Infiltrativ o‘sma tizmalari", desc: "Atrof to‘qimalarni yemirib, chegarasiz o‘sib kiruvchi xavfli hujayra guruhlari." },
        { pos: [-0.9, -0.85, 0.35], title: "4. Neoangiogenez (yangi tomirlar)", desc: "O‘sma oziqlanishi va gematogen metastazlanishi uchun hosil qilgan yangi qon tomirlar." }
      ]
    }
  ];

  let api = null;
  let rootEl = null;
  let viewport = null;
  let dynRefs = {};
  let customObjectUrlCache = {}; // in-session loaded File objects for GLB preview
  let selectedGlbFile = null;

  function getAllModels() {
    const customs = (api && Array.isArray(api.state.customModels)) ? api.state.customModels : [];
    return BASE_MODELS.map((b) => {
      const override = customs.find((c) => c.id === b.id);
      return override ? Object.assign({}, b, override, { isOverridden: true }) : b;
    }).concat(customs.filter((c) => !BASE_MODELS.some((b) => b.id === c.id)));
  }

  function findModel(id) {
    const list = getAllModels();
    return list.find((m) => m.id === id) || list[0];
  }

  function canAccessModel(m) {
    if (!m || m.tier !== "pro") return true;
    return api.isPro() || api.isAdmin();
  }

  /* ---------------- 1. UI RENDER ---------------- */
  function mount(container, pmApi) {
    api = pmApi;
    rootEl = container;
    const models = getAllModels();
    let cur = findModel(api.state.activeModelId);
    if (!canAccessModel(cur)) {
      cur = models.find((m) => m.tier === "free") || models[0];
      api.state.activeModelId = cur.id;
    }

    const admin = api.isAdmin();
    const pro = api.isPro();

    container.innerHTML = `
      <div class="pma-grid-models" id="pma-m-grid">
        ${models.map((m) => {
          const locked = !canAccessModel(m);
          const isAct = m.id === cur.id;
          return `
            <button type="button" class="pma-model-btn ${isAct ? "active" : ""} ${locked ? "locked" : ""}" data-mid="${api.escapeHtml(m.id)}">
              <span class="pma-tier-tag ${m.tier === "free" ? "free" : ""}">${m.tier === "pro" ? (locked ? "🔒 PRO" : "👑 PRO") : "ODDIY"}</span>
              <div style="font-size:22px;margin:4px 0 3px;">${m.icon || "🧊"}</div>
              <div style="font-size:11.5px;font-weight:800;line-height:1.25;">${api.escapeHtml(m.title)}</div>
              ${m.customFileName ? `<div style="font-size:9.5px;color:var(--primary,#2563EB);margin-top:2px;">📦 GLB</div>` : ""}
            </button>`;
        }).join("")}
      </div>

      <div class="pma-stage" id="pma-m-stage">
        <div id="pma-m-canvas" style="width:100%;height:100%;"></div>
        <div class="pma-pins" id="pma-m-pins"></div>

        <div class="pma-hud-top">
          <span class="pma-hud-chip" id="pma-m-badge">${cur.icon || "🧊"} ${api.escapeHtml(cur.title)}</span>
          <span class="pma-hud-chip">360° • Pinch-zoom</span>
        </div>

        <div class="pma-hud-bot">
          <span class="pma-hud-chip" id="pma-m-hint">Nuqtalarga bosing (1–${(cur.callouts || []).length || 1})</span>
          <div class="pma-hud-btns">
            <button type="button" class="pma-mini" id="pma-m-zin" title="Yaqinlashtirish">+</button>
            <button type="button" class="pma-mini" id="pma-m-zout" title="Uzoqlashtirish">−</button>
            <button type="button" class="pma-mini" id="pma-m-reset" title="Markazlash">↺</button>
          </div>
        </div>
      </div>

      <div class="pma-toolbar">
        <button type="button" class="pma-tool ${api.state.xray ? "active" : ""}" id="pma-t-xray"><span>🩻</span><span>X-Ray</span></button>
        <button type="button" class="pma-tool ${api.state.autoRotate ? "active" : ""}" id="pma-t-rot"><span>🔄</span><span>Aylanish</span></button>
        <button type="button" class="pma-tool ${api.state.showCallouts ? "active" : ""}" id="pma-t-pins"><span>📍</span><span>Nuqtalar</span></button>
        <button type="button" class="pma-tool" id="pma-t-regen"><span>✨</span><span>Qayta yarat</span></button>
      </div>

      <div class="pma-card" id="pma-thromb-box" style="display:${cur.hasThrombusControls && !cur.customFileName ? "block" : "none"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <b style="font-size:12.5px;">🩸 Tromb o‘sish darajasi: <span id="pma-thromb-pct" style="color:#EF4444;">${api.state.thrombusLevel}%</span></b>
          <button type="button" class="pma-btn-outline" id="pma-embol-btn" style="padding:5px 10px;font-size:11px;">
            ${api.state.embolActive ? "🚀 Embol: YOQ" : "⏸️ Embol: TO‘XTADI"}
          </button>
        </div>
        <input type="range" id="pma-thromb-slider" min="10" max="100" value="${api.state.thrombusLevel}" style="width:100%;accent-color:#EF4444;">
        <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--muted,#64748B);margin-top:3px;">
          <span>Boshlang‘ich pilakcha</span><span>Devoroldi tromb</span><span>To‘liq okklyuziya</span>
        </div>
      </div>

      <div class="pma-card pma-callout-card" id="pma-m-callout">
        <h4 id="pma-co-title">📍 Anatomik-patologik nuqta</h4>
        <p id="pma-co-desc">Model ustidagi raqamli nuqtalardan birini bosing.</p>
      </div>

      ${(pro || admin) ? `
      <div class="pma-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <b style="font-size:13.5px;">${admin ? "🛡️ Admin: .GLB/.GLTF Yuklash va Almashtirish" : "👑 PRO: Shaxsiy .GLB/.GLTF ochish"}</b>
          ${admin ? `<span class="pma-pill adm" style="font-size:10px;">Oddiy / PRO</span>` : ""}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="file" id="pma-glb-file" accept=".glb,.gltf" style="display:none;">
          <button type="button" class="pma-btn-primary" id="pma-glb-pick">📦 .GLB/.GLTF tanlash</button>
          ${admin ? `
            <select id="pma-glb-tier" style="padding:9px 10px;border-radius:12px;border:1.5px solid var(--border,#E2E8F0);background:var(--card-soft,#F8FAFC);color:var(--text,#0F172A);font-size:12px;font-weight:700;">
              <option value="free" ${cur.tier === "free" ? "selected" : ""}>⚡ Oddiy (Bepul)</option>
              <option value="pro" ${cur.tier === "pro" ? "selected" : ""}>👑 PRO</option>
            </select>
            <button type="button" class="pma-btn-outline" id="pma-tier-save">Darajani saqlash</button>
            <button type="button" class="pma-btn-outline" id="pma-add-custom" style="margin-left:auto;">➕ Yangi model qo‘shish</button>
          ` : ""}
        </div>
        <div id="pma-glb-meta" style="font-size:11.5px;color:var(--muted,#64748B);margin-top:8px;">
          ${cur.customFileName ? `Faol yuklangan fayl: <b>${api.escapeHtml(cur.customFileName)}</b>` : "Hozir sayt ichidagi protsedural 3D model ko‘rsatilmoqda."}
        </div>
      </div>` : ""}
    `;

    bindEvents(container, cur);
    initViewport(container, cur);
  }

  function bindEvents(container, cur) {
    container.querySelectorAll(".pma-model-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = findModel(btn.dataset.mid);
        if (!canAccessModel(m)) {
          api.toast("👑 Bu 3D maket PRO rejimda ochiladi!");
          return;
        }
        api.state.activeModelId = m.id;
        api.saveState();
        mount(container, api);
      });
    });

    container.querySelector("#pma-m-zin").onclick = () => viewport && viewport.zoom(-0.75);
    container.querySelector("#pma-m-zout").onclick = () => viewport && viewport.zoom(0.75);
    container.querySelector("#pma-m-reset").onclick = () => viewport && viewport.reset();

    container.querySelector("#pma-t-xray").onclick = (e) => {
      api.state.xray = !api.state.xray;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.xray);
      if (viewport) viewport.applyXRay(api.state.xray);
    };
    container.querySelector("#pma-t-rot").onclick = (e) => {
      api.state.autoRotate = !api.state.autoRotate;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.autoRotate);
      if (viewport) viewport.autoRotate = api.state.autoRotate;
    };
    container.querySelector("#pma-t-pins").onclick = (e) => {
      api.state.showCallouts = !api.state.showCallouts;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.showCallouts);
      if (viewport) viewport.setShowPins(api.state.showCallouts);
    };
    container.querySelector("#pma-t-regen").onclick = () => {
      // "Qayta yaratish": protsedural modelni yangidan qurish (custom GLB ni olib tashlash yoki yangilash)
      if (cur.customFileName && api.isAdmin()) {
        api.state.customModels = api.state.customModels.filter((c) => c.id !== cur.id);
        delete customObjectUrlCache[cur.id];
        api.saveState();
        api.toast("✨ Model protsedural 3D ko‘rinishga qayta yaratildi!");
        mount(container, api);
      } else {
        buildCurrentModel(cur);
        if (viewport) viewport.reset();
        api.toast("✨ 3D maket qayta yaratildi!");
      }
    };

    const slider = container.querySelector("#pma-thromb-slider");
    if (slider) {
      slider.addEventListener("input", (e) => {
        const val = parseInt(e.target.value, 10) || 55;
        api.state.thrombusLevel = val;
        const pctEl = container.querySelector("#pma-thromb-pct");
        if (pctEl) pctEl.textContent = val + "%";
        applyThrombusScale(val / 100);
      });
      slider.addEventListener("change", () => api.saveState());
    }

    const embolBtn = container.querySelector("#pma-embol-btn");
    if (embolBtn) {
      embolBtn.onclick = () => {
        api.state.embolActive = !api.state.embolActive;
        api.saveState();
        embolBtn.textContent = api.state.embolActive ? "🚀 Embol: YOQ" : "⏸️ Embol: TO‘XTADI";
      };
    }

    const glbInput = container.querySelector("#pma-glb-file");
    const glbPick = container.querySelector("#pma-glb-pick");
    if (glbPick && glbInput) {
      glbPick.onclick = () => glbInput.click();
      glbInput.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        selectedGlbFile = file;
        loadAndAttachGlb(file, cur, container);
        e.target.value = "";
      };
    }

    const tierSave = container.querySelector("#pma-tier-save");
    if (tierSave) {
      tierSave.onclick = () => {
        const tier = container.querySelector("#pma-glb-tier").value;
        upsertCustomMeta(cur.id, { id: cur.id, title: cur.title, icon: cur.icon, topicId: cur.topicId, tier });
        api.saveState();
        api.toast(tier === "pro" ? "👑 Model PRO darajaga o‘tkazildi" : "⚡ Model Oddiy (bepul) darajaga o‘tkazildi");
        mount(container, api);
      };
    }

    const addCustom = container.querySelector("#pma-add-custom");
    if (addCustom) {
      addCustom.onclick = () => {
        const name = (global.prompt("Yangi 3D model nomini kiriting:") || "").trim();
        if (!name) return;
        const tier = container.querySelector("#pma-glb-tier").value || "pro";
        const newId = "cm_" + Date.now();
        api.state.customModels.push({
          id: newId,
          title: name,
          icon: "📦",
          topicId: "custom",
          tier,
          customFileName: "",
          callouts: [{ pos: [0, 0.8, 0], title: "1. " + name, desc: "Admin qo‘shgan 3D maket. .GLB/.GLTF faylini yuklang yoki «Qayta yarat» orqali yangilang." }]
        });
        api.state.activeModelId = newId;
        api.saveState();
        api.toast("✅ Yangi 3D model uyasi qo‘shildi! Endi .GLB yuklang.");
        mount(container, api);
      };
    }
  }

  function upsertCustomMeta(id, patch) {
    const idx = api.state.customModels.findIndex((c) => c.id === id);
    if (idx >= 0) api.state.customModels[idx] = Object.assign({}, api.state.customModels[idx], patch);
    else api.state.customModels.push(Object.assign({}, patch));
  }

  function loadAndAttachGlb(file, cur, container) {
    if (!viewport) return;
    viewport.loadGLBFile(file, (obj) => {
      viewport.clear();
      dynRefs = {};
      viewport.root.add(obj);
      viewport.applyXRay(api.state.xray);
      viewport.reset();
      customObjectUrlCache[cur.id] = file;
      const tierEl = container.querySelector("#pma-glb-tier");
      const tier = tierEl ? tierEl.value : cur.tier;
      const callouts = cur.callouts && cur.callouts.length
        ? cur.callouts
        : [{ pos: [0, 0.8, 0], title: "1. " + file.name, desc: "Yuklangan tashqi 3D model. X-Ray, 360° va zoom faol." }];
      upsertCustomMeta(cur.id, { id: cur.id, title: cur.title, icon: cur.icon, topicId: cur.topicId, tier, customFileName: file.name, callouts });
      api.saveState();
      setCalloutsUI(callouts);
      const meta = container.querySelector("#pma-glb-meta");
      if (meta) meta.innerHTML = `Faol yuklangan fayl: <b>${api.escapeHtml(file.name)}</b>`;
      const tb = container.querySelector("#pma-thromb-box");
      if (tb) tb.style.display = "none";
      api.toast("✅ .GLB model yuklandi va biriktirildi!");
    });
  }

  /* ---------------- 2. VIEWPORT & PROSEDURAL MODELLAR ---------------- */
  function initViewport(container, cur) {
    unmount();
    const wrap = container.querySelector("#pma-m-canvas");
    const pins = container.querySelector("#pma-m-pins");
    viewport = new api.OrbitViewport(wrap, pins, {
      radius: 6.2,
      theta: 0.52,
      phi: 1.18,
      autoRotate: api.state.autoRotate,
      showPins: api.state.showCallouts,
      xray: api.state.xray
    });
    if (!viewport.init()) return;

    viewport.onFrame = (t) => {
      if (dynRefs.rbcs) {
        const slowdown = Math.max(0.22, 1.15 - (api.state.thrombusLevel / 100) * 0.9);
        dynRefs.rbcs.forEach((m, i) => {
          m.position.x += m.userData.speed * slowdown;
          m.rotation.x += 0.02;
          m.position.y = m.userData.baseY + Math.sin(t * 2.4 + i) * 0.04;
          if (m.position.x > 2.2) m.position.x = -2.2;
        });
      }
      if (dynRefs.embol && api.state.embolActive) {
        dynRefs.embol.position.x += 0.022;
        dynRefs.embol.position.y = 0.36 + Math.sin(t * 4) * 0.08;
        dynRefs.embol.rotation.y += 0.05;
        if (dynRefs.embol.position.x > 2.25) dynRefs.embol.position.x = 0.25;
      }
      if (dynRefs.pulseMesh) {
        const s = 1 + Math.sin(t * 2.8) * 0.035;
        dynRefs.pulseMesh.scale.setScalar(s);
      }
    };

    if (customObjectUrlCache[cur.id]) {
      loadAndAttachGlb(customObjectUrlCache[cur.id], cur, container);
    } else {
      buildCurrentModel(cur);
    }
    viewport.start();
  }

  function setCalloutsUI(list) {
    if (!viewport) return;
    viewport.setCallouts(list || [], (c) => {
      const tEl = rootEl && rootEl.querySelector("#pma-co-title");
      const dEl = rootEl && rootEl.querySelector("#pma-co-desc");
      if (tEl) tEl.textContent = "📍 " + c.title;
      if (dEl) dEl.textContent = c.desc;
    });
  }

  function buildCurrentModel(cur) {
    if (!viewport || !viewport._ready) return;
    viewport.clear();
    dynRefs = {};
    const id = cur.id;
    if (id === "thrombosis") buildThrombosis();
    else if (id === "steatosis") buildSteatosis();
    else if (id === "infarction") buildInfarction();
    else if (id === "granuloma") buildGranuloma();
    else if (id === "tumor") buildTumor();
    else buildGenericCustomPlaceholder();

    viewport.applyXRay(api.state.xray);
    setCalloutsUI(cur.callouts || []);
  }

  function applyThrombusScale(level) {
    if (!dynRefs.thrombGroup) return;
    const sc = 0.28 + level * 1.05;
    dynRefs.thrombGroup.scale.set(0.75 + level * 0.45, sc, 0.75 + level * 0.35);
  }

  function buildThrombosis() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    const len = 4.6, ts = Math.PI * 0.35, tl = Math.PI * 1.3;
    const addCyl = (r, color, isOuter) => {
      const g = new T.CylinderGeometry(r, r, len, 36, 1, true, ts, tl);
      g.rotateZ(Math.PI / 2);
      root.add(new T.Mesh(g, mk(color, { isOuter })));
    };
    addCyl(1.38, 0xDC8A8A, true);
    addCyl(1.24, 0xB91C1C, true);
    addCyl(1.10, 0xF87171, false);
    [-len / 2, len / 2].forEach((x) => {
      const rg = new T.RingGeometry(1.10, 1.38, 36, 1, ts, tl);
      rg.rotateY(Math.PI / 2);
      const rm = new T.Mesh(rg, mk(0x991B1B, { isOuter: true }));
      rm.position.x = x;
      root.add(rm);
    });
    const pg = new T.SphereGeometry(0.95, 24, 18); pg.scale(1.35, 0.55, 0.82);
    const pm = new T.Mesh(pg, mk(0xFACC15, { shininess: 70 }));
    pm.position.set(-0.25, -0.82, -0.05); root.add(pm);
    const cg = new T.SphereGeometry(0.88, 20, 14); cg.scale(1.25, 0.22, 0.76);
    const cm = new T.Mesh(cg, mk(0xFEF08A, { transparent: true, opacity: 0.78 }));
    cm.position.set(-0.25, -0.45, -0.02); root.add(cm);

    const tg = new T.Group(); tg.position.set(-0.1, -0.42, 0.05);
    const clotG = new T.DodecahedronGeometry(0.68, 2); clotG.scale(1.25, 0.92, 0.85);
    const clot = new T.Mesh(clotG, mk(0x7F1D1D)); clot.position.y = 0.42; tg.add(clot);
    const fibG = new T.IcosahedronGeometry(0.73, 1); fibG.scale(1.25, 0.95, 0.88);
    const fib = new T.Mesh(fibG, new T.MeshBasicMaterial({ color: 0xFDE68A, wireframe: true, transparent: true, opacity: 0.55 }));
    fib.position.y = 0.42; tg.add(fib);
    root.add(tg); dynRefs.thrombGroup = tg;
    applyThrombusScale(api.state.thrombusLevel / 100);

    const rbcs = [], rg = new T.CylinderGeometry(0.14, 0.14, 0.05, 16), rm = mk(0xEF4444, { shininess: 65 });
    for (let i = 0; i < 20; i++) {
      const m = new T.Mesh(rg, rm);
      const y = 0.15 + Math.random() * 0.72;
      m.position.set(-2.1 + Math.random() * 4.2, y, (Math.random() - 0.5) * 1.1);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      m.userData.speed = 0.014 + Math.random() * 0.012;
      m.userData.baseY = y;
      root.add(m); rbcs.push(m);
    }
    dynRefs.rbcs = rbcs;
    const emb = new T.Mesh(new T.DodecahedronGeometry(0.24, 1), mk(0x991B1B, { emissive: 0x450A0A }));
    emb.position.set(0.6, 0.35, 0.15); root.add(emb); dynRefs.embol = emb;
  }

  function buildSteatosis() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    const lob = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, 1.0, 6), mk(0xD97706, { isOuter: true }));
    lob.rotation.x = Math.PI / 2;
    root.add(lob);
    const cv = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 1.08, 20), mk(0x1D4ED8));
    cv.rotation.x = Math.PI / 2; root.add(cv);
    const dropG = new T.SphereGeometry(0.2, 14, 12);
    const dropM = mk(0xFDE047, { shininess: 85 });
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const r = 0.55 + (i % 3) * 0.32;
      const d = new T.Mesh(dropG, dropM);
      d.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.42 + (i % 2) * 0.08);
      d.scale.setScalar(0.65 + (i % 4) * 0.24);
      root.add(d);
    }
    const triad = new T.Group(); triad.position.set(1.22, 0.72, 0.36);
    triad.add(new T.Mesh(new T.SphereGeometry(0.16, 12, 12), mk(0xDC2626)));
    const pv = new T.Mesh(new T.SphereGeometry(0.2, 12, 12), mk(0x2563EB)); pv.position.set(0.24, -0.06, 0); triad.add(pv);
    const bd = new T.Mesh(new T.SphereGeometry(0.12, 12, 12), mk(0x10B981)); bd.position.set(0.1, 0.22, 0); triad.add(bd);
    root.add(triad);
    dynRefs.pulseMesh = cv;
  }

  function buildInfarction() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    root.add(new T.Mesh(new T.BoxGeometry(3.2, 2.0, 1.5), mk(0x9F1239, { isOuter: true })));
    const epi = new T.Mesh(new T.BoxGeometry(3.26, 0.18, 1.56), mk(0xFDE047, { isOuter: true })); epi.position.y = 1.06; root.add(epi);
    const endo = new T.Mesh(new T.BoxGeometry(3.24, 0.16, 1.54), mk(0xFDA4AF)); endo.position.y = -1.04; root.add(endo);
    const hemG = new T.SphereGeometry(0.95, 24, 18); hemG.scale(1.15, 0.85, 0.6);
    const hem = new T.Mesh(hemG, mk(0xDC2626, { emissive: 0x450A0A })); hem.position.set(0.15, 0.05, 0.45); root.add(hem);
    const necG = new T.SphereGeometry(0.72, 24, 18); necG.scale(1.1, 0.82, 0.65);
    const nec = new T.Mesh(necG, mk(0xEAB308, { shininess: 20 })); nec.position.set(0.15, 0.05, 0.56); root.add(nec);
    const artG = new T.CylinderGeometry(0.14, 0.12, 3.1, 18); artG.rotateZ(Math.PI / 2);
    const art = new T.Mesh(artG, mk(0xEF4444)); art.position.set(0, 1.24, 0.25); root.add(art);
    const clotG = new T.SphereGeometry(0.2, 16, 14); clotG.scale(1.4, 0.9, 0.9);
    const clot = new T.Mesh(clotG, mk(0x450A0A, { emissive: 0x7F1D1D })); clot.position.set(0.1, 1.24, 0.25); root.add(clot);
    dynRefs.pulseMesh = clot;
  }

  function buildGranuloma() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    const cap = new T.Mesh(new T.SphereGeometry(1.72, 32, 24, 0, Math.PI * 1.35), mk(0x94A3B8, { isOuter: true, transparent: true, opacity: 0.7 }));
    cap.rotation.y = -0.5; root.add(cap);
    const lymG = new T.SphereGeometry(0.11, 10, 10), lymM = mk(0x3B82F6);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, e = Math.sin(i * 1.7) * 0.75, r = 1.36 + (i % 3) * 0.07;
      const m = new T.Mesh(lymG, lymM); m.position.set(Math.cos(a) * r, e, Math.sin(a) * r * 0.65); root.add(m);
    }
    const epiG = new T.SphereGeometry(0.22, 12, 10); epiG.scale(1.4, 0.75, 0.8);
    const epiM = mk(0xC084FC);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const m = new T.Mesh(epiG, epiM); m.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.82, 0.25 + Math.sin(a * 2) * 0.2); m.rotation.z = a; root.add(m);
    }
    [[0.92, 0.45, 0.48], [-0.88, 0.52, 0.42], [0.65, -0.78, 0.45]].forEach((p) => {
      const g = new T.Group();
      g.add(new T.Mesh(new T.SphereGeometry(0.32, 16, 14), mk(0xF472B6)));
      const ng = new T.SphereGeometry(0.055, 8, 8), nm = mk(0x1E1B4B);
      for (let n = 0; n < 7; n++) {
        const a = -0.3 + (n / 6) * Math.PI * 1.15;
        const nuc = new T.Mesh(ng, nm); nuc.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.22); g.add(nuc);
      }
      g.position.set(p[0], p[1], p[2]); root.add(g);
    });
    const cas = new T.Mesh(new T.DodecahedronGeometry(0.72, 2), mk(0xFEF08A, { shininess: 15 }));
    root.add(cas); dynRefs.pulseMesh = cas;
  }

  function buildTumor() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    // Stroma base
    const stroma = new T.Mesh(new T.BoxGeometry(3.4, 1.5, 1.6), mk(0xFBCFE8, { isOuter: true }));
    stroma.position.y = -0.82; root.add(stroma);
    // Basal membrane (broken in center)
    const bmL = new T.Mesh(new T.BoxGeometry(1.15, 0.12, 1.66), mk(0x4F46E5)); bmL.position.set(-1.12, 0.0, 0); root.add(bmL);
    const bmR = new T.Mesh(new T.BoxGeometry(1.15, 0.12, 1.66), mk(0x4F46E5)); bmR.position.set(1.12, 0.0, 0); root.add(bmR);
    // Epithelial mass + invasive cords
    const tMat = mk(0x7E22CE, { shininess: 60 });
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.28 + (i % 3) * 0.08, 1), tMat);
      m.position.set(-1.1 + (i % 5) * 0.55, 0.35 + Math.floor(i / 5) * 0.34, (Math.sin(i) * 0.35));
      root.add(m);
    }
    const cords = [[0, -0.35, 0.3], [-0.25, -0.78, 0.4], [0.3, -0.72, 0.35], [0.1, -1.15, 0.25]];
    cords.forEach((p, idx) => {
      const c = new T.Mesh(new T.DodecahedronGeometry(0.32 - idx * 0.03, 1), mk(0x581C87));
      c.position.set(p[0], p[1], p[2]); root.add(c);
    });
    // Neoangiogenesis vessels
    const vg = new T.CylinderGeometry(0.07, 0.09, 1.5, 10); vg.rotateZ(0.45);
    const v1 = new T.Mesh(vg, mk(0xEF4444)); v1.position.set(-0.95, -0.9, 0.45); root.add(v1);
    const v2 = new T.Mesh(vg, mk(0xEF4444)); v2.rotation.z = -0.5; v2.position.set(0.95, -0.85, 0.4); root.add(v2);
    dynRefs.pulseMesh = v1;
  }

  function buildGenericCustomPlaceholder() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    const ico = new T.Mesh(new T.IcosahedronGeometry(1.15, 1), mk(0x3B82F6, { transparent: true, opacity: 0.8 }));
    root.add(ico);
    dynRefs.pulseMesh = ico;
  }

  function unmount() {
    if (viewport) {
      viewport.destroy();
      viewport = null;
    }
    dynRefs = {};
  }

  if (global.PM_ATLAS_3D && typeof global.PM_ATLAS_3D.registerModule === "function") {
    global.PM_ATLAS_3D.registerModule("models", { mount, unmount });
  }
})(window);
