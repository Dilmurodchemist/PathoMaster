/* ==========================================================================
   PathoMaster v3.0 — 5-Bosqich (5.3 Kuchaytirilgan): Mukammal 3D Tana Anatomiyasi
   Fayl: js/05-atlas-3d-anatomy.js
   Bog'lanish: window.PM_ATLAS_3D.registerModule('body', ...)
   Kuchaytirilgan imkoniyatlar:
     - 4 qavat (teri, mushak, skelet, ichki a'zolar) + shaffoflik (opacity) slayderi
     - Tezkor ko'rinish presetlari (To'liq, Ichki a'zolar, Skelet)
     - A'zoni bosganda kamerani o'sha a'zoga silliq fokuslash (focusOrgan)
     - Custom .GLB/.GLTF fayllar qayta renderda saqlanib qoladi (bug tuzatildi)
     - Butun tana .GLB yuklash + ichki mesh nomlaridan AI/avto-tahlil (liver->jigar,
       lung->o'pka, heart->yurak, brain->miya, stomach->me'da, kidney->buyrak)
     - Admin tomonidan a'zolarni alohida yoqib-o'chirish va qayta tiklash
   ========================================================================== */
(function (global) {
  "use strict";

  const LAYERS = [
    { key: "skin",     label: "Teri",          icon: "🧍" },
    { key: "muscle",   label: "Mushak",        icon: "💪" },
    { key: "skeleton", label: "Skelet",        icon: "🦴" },
    { key: "organs",   label: "Ichki a’zolar", icon: "🫀" }
  ];

  const ORGANS = [
    {
      key: "brain",
      label: "Bosh miya",
      icon: "🧠",
      pos: [0, 1.98, 0.04],
      focusY: 1.92,
      focusR: 3.1,
      keywords: ["brain", "cerebr", "encephal", "cortex", "miya", "bosh miya", "головной", "мозг"],
      desc: "Markaziy asab tizimining oliy bo‘limi. Ishemik infarktda kollikvatsion (ho‘l) nekroz rivojlanadi."
    },
    {
      key: "lungs",
      label: "O‘pka (o‘ng/chap)",
      icon: "🫁",
      pos: [0, 0.96, 0.14],
      focusY: 0.95,
      focusR: 3.6,
      keywords: ["lung", "pulmo", "bronch", "alveol", "opka", "o‘pka", "o'pka", "легк"],
      desc: "Gaz almashinuvi a’zosi. Krupoz pnevmoniya, sil granulemasi va TELA ko‘p uchraydigan soha."
    },
    {
      key: "heart",
      label: "Yurak",
      icon: "❤️",
      pos: [-0.07, 0.86, 0.22],
      focusY: 0.86,
      focusR: 3.0,
      keywords: ["heart", "card", "myocard", "coronar", "yurak", "miokard", "сердц"],
      desc: "Qon aylanish tizimining markaziy a’zosi. Miokard infarkti, «yo‘lbars yuragi» va fibrinoz perikardit."
    },
    {
      key: "liver",
      label: "Jigar",
      icon: "🟤",
      pos: [0.18, 0.44, 0.16],
      focusY: 0.44,
      focusR: 3.2,
      keywords: ["liver", "hepat", "jigar", "steatoz", "печен"],
      desc: "Eng yirik bez. Yog‘li distrofiya («g‘oz jigari»), muskat jigari va sirroz asosiy patologiyalaridir."
    },
    {
      key: "stomach",
      label: "Me’da va ichak",
      icon: "🍽️",
      pos: [-0.14, 0.34, 0.18],
      focusY: 0.30,
      focusR: 3.3,
      keywords: ["stomach", "gastr", "intest", "colon", "bowel", "meda", "me'da", "me’da", "oshqozon", "ichak", "желудок"],
      desc: "Hazm tizimi. Gastrit, yara kasalligi, adenokarsinoma va difteritik kolit kuzatiladi."
    },
    {
      key: "kidneys",
      label: "Buyraklar",
      icon: "🫘",
      pos: [0, 0.28, -0.14],
      focusY: 0.28,
      focusR: 3.3,
      keywords: ["kidney", "renal", "nephr", "buyrak", "почк"],
      desc: "Ajratuv a’zosi. Glomerulonefrit, amiloidoz, gialin-tomchili distrofiya va ishemik infarkt."
    }
  ];

  let api = null;
  let rootEl = null;
  let viewport = null;
  let layerGroups = {};
  let organMeshes = {};
  let pulseTargets = [];
  let activeOrganKey = "heart";
  let outerOpacity = 32; // 0..100 (teri/mushak shaffofligi)
  let pendingMatches = [];
  let sessionCustomFiles = {}; // organKey -> { file, meshName }
  let sessionWholeBodyFile = null;

  function ensureOrganConfig(key) {
    if (!api.state.bodyOrgans) api.state.bodyOrgans = {};
    if (!api.state.bodyOrgans[key]) {
      api.state.bodyOrgans[key] = { enabled: true, customFileName: "" };
    }
    return api.state.bodyOrgans[key];
  }

  function detectOrganByName(rawName) {
    const clean = String(rawName || "").toLowerCase().replace(/[_\-\.\(\)\[\]]+/g, " ");
    for (const o of ORGANS) {
      for (const kw of o.keywords) {
        if (clean.includes(kw)) {
          return { organKey: o.key, label: o.label, confidence: clean.trim() === kw ? 98 : 88 };
        }
      }
    }
    return { organKey: "", label: "Aniqlanmadi", confidence: 0 };
  }

  /* ---------------- UI RENDER ---------------- */
  function mount(container, pmApi) {
    api = pmApi;
    rootEl = container;
    const admin = api.isAdmin();
    const layers = api.state.bodyLayers || { skin: true, muscle: true, skeleton: true, organs: true };
    const activeOrgan = ORGANS.find((o) => o.key === activeOrganKey) || ORGANS[2];

    container.innerHTML = `
      <div class="pma-card" style="padding:11px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <span style="font-size:11.5px;font-weight:800;color:var(--muted,#64748B);">Qavatlar (Teri → Mushak → Skelet → A’zolar)</span>
          <div style="display:flex;gap:5px;">
            <button type="button" class="pma-btn-outline" data-preset="all" style="padding:4px 8px;font-size:10.5px;">To‘liq</button>
            <button type="button" class="pma-btn-outline" data-preset="organs" style="padding:4px 8px;font-size:10.5px;">Ichki</button>
            <button type="button" class="pma-btn-outline" data-preset="skeleton" style="padding:4px 8px;font-size:10.5px;">Skelet</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;" id="pma-b-layers">
          ${LAYERS.map((l) => `
            <button type="button" class="pma-tool ${layers[l.key] ? "active" : ""}" data-layer="${l.key}">
              <span>${l.icon}</span>
              <span style="font-size:10.5px;">${l.label}</span>
            </button>
          `).join("")}
        </div>
        <div style="display:flex;align-items:center;gap:10px;font-size:11px;color:var(--muted,#64748B);">
          <span>Teri/mushak shaffofligi:</span>
          <input type="range" id="pma-b-opacity" min="8" max="90" value="${outerOpacity}" style="flex:1;accent-color:var(--primary,#2563EB);">
          <b id="pma-b-op-val" style="min-width:34px;text-align:right;color:var(--text,#0F172A);">${outerOpacity}%</b>
        </div>
      </div>

      <div class="pma-stage" id="pma-b-stage" style="height:385px;">
        <div id="pma-b-canvas" style="width:100%;height:100%;"></div>
        <div class="pma-pins" id="pma-b-pins"></div>

        <div class="pma-hud-top">
          <span class="pma-hud-chip">🧍 3D Tana Anatomiyasi${sessionWholeBodyFile ? " • 📦 GLB" : ""}</span>
          <span class="pma-hud-chip">360° • Pinch-zoom</span>
        </div>

        <div class="pma-hud-bot">
          <span class="pma-hud-chip" id="pma-b-hint">A’zoni bosing — kamera fokuslanadi</span>
          <div class="pma-hud-btns">
            <button type="button" class="pma-mini" id="pma-b-zin" title="Yaqinlashtirish">+</button>
            <button type="button" class="pma-mini" id="pma-b-zout" title="Uzoqlashtirish">−</button>
            <button type="button" class="pma-mini" id="pma-b-reset" title="Markazlash">↺</button>
          </div>
        </div>
      </div>

      <div class="pma-toolbar">
        <button type="button" class="pma-tool ${api.state.xray ? "active" : ""}" id="pma-b-xray"><span>🩻</span><span>X-Ray</span></button>
        <button type="button" class="pma-tool ${api.state.autoRotate ? "active" : ""}" id="pma-b-rot"><span>🔄</span><span>Aylanish</span></button>
        <button type="button" class="pma-tool ${api.state.showCallouts ? "active" : ""}" id="pma-b-pins-btn"><span>📍</span><span>Nuqtalar</span></button>
        <button type="button" class="pma-tool" id="pma-b-peel"><span>🧅</span><span>Ichini och</span></button>
      </div>

      <div class="pma-card pma-callout-card" id="pma-b-info">
        <h4 id="pma-b-co-title">${activeOrgan.icon} ${api.escapeHtml(activeOrgan.label)}</h4>
        <p id="pma-b-co-desc">${api.escapeHtml(activeOrgan.desc)}</p>
      </div>

      <div class="pma-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <b style="font-size:13px;">🫀 A’zolar (fokuslash va boshqarish)</b>
          <span style="font-size:11px;color:var(--muted,#64748B);">${admin ? "Admin yoqish/o‘chirish" : "Fokuslash uchun bosing"}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:7px;" id="pma-b-organ-list">
          ${renderOrganListHTML(admin)}
        </div>
      </div>

      ${admin ? `
      <div class="pma-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <b style="font-size:13.5px;">🛡️ Admin: 3D Tana / A’zo Yuklash (AI Avto-tahlil)</b>
          <span class="pma-pill adm" style="font-size:10px;">Butun / Qism</span>
        </div>
        <p style="font-size:11.5px;color:var(--muted,#64748B);line-height:1.45;margin:0 0 10px;">
          Butun tana yoki alohida a’zo fayllarini (<code>.glb/.gltf</code>) yuklang. Tizim fayl va mesh nomlaridan (<i>liver → jigar</i>, <i>lung → o‘pka</i>, <i>heart → yurak</i>...) a’zoni avtomatik aniqlab biriktirishni taklif qiladi.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="file" id="pma-b-upload" accept=".glb,.gltf" multiple style="display:none;">
          <input type="file" id="pma-b-whole-upload" accept=".glb,.gltf" style="display:none;">
          <button type="button" class="pma-btn-primary" id="pma-b-upload-btn">📦 A’zo(lar) yuklash & AI tahlil</button>
          <button type="button" class="pma-btn-outline" id="pma-b-whole-btn">🧍 Butun tana .GLB</button>
          <button type="button" class="pma-btn-outline" id="pma-b-reset-organs">↺ Standart holat</button>
        </div>
        <div id="pma-b-ai-matches" style="margin-top:10px;">${renderMatchesHTML()}</div>
      </div>` : ""}
    `;

    bindEvents(container);
    initViewport(container);
  }

  function renderOrganListHTML(admin) {
    return ORGANS.map((o) => {
      const cfg = ensureOrganConfig(o.key);
      const isAct = o.key === activeOrganKey;
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:14px;border:1.5px solid ${isAct ? "var(--primary,#2563EB)" : "var(--border,#E2E8F0)"};background:${isAct ? "rgba(37,99,235,.08)" : "var(--card-soft,#F8FAFC)"};cursor:pointer;" data-okey="${o.key}">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            <span>${o.icon}</span>
            <div style="min-width:0;">
              <div style="font-size:11.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${o.label}</div>
              ${cfg.customFileName ? `<div style="font-size:9.5px;color:var(--primary,#2563EB);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📦 ${api.escapeHtml(cfg.customFileName)}</div>` : ""}
            </div>
          </div>
          ${admin ? `<button type="button" class="pma-btn-outline" data-toggle-organ="${o.key}" style="padding:4px 8px;font-size:10px;flex-shrink:0;">${cfg.enabled ? "YOQ" : "O‘CH"}</button>` : ""}
        </div>`;
    }).join("");
  }

  function renderMatchesHTML() {
    if (!pendingMatches.length) return "";
    return `
      <div style="border-top:1px solid var(--border,#E2E8F0);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
        <b style="font-size:12px;">✨ AI / Avto-tahlil takliflari (${pendingMatches.length})</b>
        ${pendingMatches.map((m, idx) => `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border-radius:14px;background:var(--card-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0);">
            <div style="font-size:11.5px;min-width:140px;flex:1;">
              <b>${api.escapeHtml(m.fileName)}</b>
              ${m.meshName ? `<span style="color:var(--muted,#64748B);"> (${api.escapeHtml(m.meshName)})</span>` : ""}
              <div style="font-size:10.5px;color:${m.organKey ? "#059669" : "#D97706"};font-weight:700;">
                ${m.organKey ? `Aniqlangan: ${m.label} (${m.confidence}%)` : "Avto-aniqlanmadi — qo‘lda tanlang"}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <select data-match-sel="${idx}" style="padding:6px 8px;border-radius:10px;border:1px solid var(--border,#E2E8F0);background:var(--card,#fff);color:var(--text,#0F172A);font-size:11.5px;font-weight:700;">
                <option value="">Tanlang...</option>
                ${ORGANS.map((o) => `<option value="${o.key}" ${m.organKey === o.key ? "selected" : ""}>${o.icon} ${o.label}</option>`).join("")}
              </select>
              <button type="button" class="pma-btn-primary" data-match-apply="${idx}" style="padding:6px 10px;font-size:11px;">Biriktirish</button>
            </div>
          </div>
        `).join("")}
      </div>`;
  }

  /* ---------------- HODISALAR ---------------- */
  function bindEvents(container) {
    container.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.onclick = () => {
        const p = btn.dataset.preset;
        if (p === "all") api.state.bodyLayers = { skin: true, muscle: true, skeleton: true, organs: true };
        else if (p === "organs") api.state.bodyLayers = { skin: false, muscle: false, skeleton: false, organs: true };
        else if (p === "skeleton") api.state.bodyLayers = { skin: false, muscle: false, skeleton: true, organs: false };
        api.saveState();
        syncLayerButtons(container);
        applyLayerVisibility();
      };
    });

    container.querySelectorAll("[data-layer]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.layer;
        api.state.bodyLayers[key] = !api.state.bodyLayers[key];
        api.saveState();
        btn.classList.toggle("active", api.state.bodyLayers[key]);
        applyLayerVisibility();
      };
    });

    const opSlider = container.querySelector("#pma-b-opacity");
    if (opSlider) {
      opSlider.oninput = (e) => {
        outerOpacity = parseInt(e.target.value, 10) || 32;
        const vEl = container.querySelector("#pma-b-op-val");
        if (vEl) vEl.textContent = outerOpacity + "%";
        applyOuterOpacity();
      };
    }

    container.querySelector("#pma-b-zin").onclick = () => viewport && viewport.zoom(-0.8);
    container.querySelector("#pma-b-zout").onclick = () => viewport && viewport.zoom(0.8);
    container.querySelector("#pma-b-reset").onclick = () => viewport && viewport.reset();

    container.querySelector("#pma-b-xray").onclick = (e) => {
      api.state.xray = !api.state.xray;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.xray);
      if (viewport) viewport.applyXRay(api.state.xray);
    };
    container.querySelector("#pma-b-rot").onclick = (e) => {
      api.state.autoRotate = !api.state.autoRotate;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.autoRotate);
      if (viewport) viewport.autoRotate = api.state.autoRotate;
    };
    container.querySelector("#pma-b-pins-btn").onclick = (e) => {
      api.state.showCallouts = !api.state.showCallouts;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.showCallouts);
      if (viewport) viewport.setShowPins(api.state.showCallouts);
    };
    container.querySelector("#pma-b-peel").onclick = () => {
      const openInside = api.state.bodyLayers.skin || api.state.bodyLayers.muscle;
      api.state.bodyLayers.skin = !openInside;
      api.state.bodyLayers.muscle = !openInside;
      api.state.bodyLayers.skeleton = true;
      api.state.bodyLayers.organs = true;
      api.saveState();
      syncLayerButtons(container);
      applyLayerVisibility();
      api.toast(openInside ? "🧅 Teri va mushak qavati ochildi" : "🧍 Barcha qavatlar ko‘rsatildi");
    };

    bindOrganListEvents(container);

    const uploadBtn = container.querySelector("#pma-b-upload-btn");
    const uploadInp = container.querySelector("#pma-b-upload");
    if (uploadBtn && uploadInp) {
      uploadBtn.onclick = () => uploadInp.click();
      uploadInp.onchange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length) analyzeUploadedFiles(files, container);
        e.target.value = "";
      };
    }

    const wholeBtn = container.querySelector("#pma-b-whole-btn");
    const wholeInp = container.querySelector("#pma-b-whole-upload");
    if (wholeBtn && wholeInp) {
      wholeBtn.onclick = () => wholeInp.click();
      wholeInp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !viewport) return;
        sessionWholeBodyFile = file;
        loadWholeBodyGLB(file);
        e.target.value = "";
      };
    }

    const resetBtn = container.querySelector("#pma-b-reset-organs");
    if (resetBtn) {
      resetBtn.onclick = () => {
        api.state.bodyOrgans = {};
        sessionCustomFiles = {};
        sessionWholeBodyFile = null;
        pendingMatches = [];
        api.saveState();
        mount(container, api);
        api.toast("↺ 3D tana standart protsedural holatga qaytarildi");
      };
    }

    bindMatchButtons(container);
  }

  function syncLayerButtons(container) {
    container.querySelectorAll("[data-layer]").forEach((b) => {
      b.classList.toggle("active", !!api.state.bodyLayers[b.dataset.layer]);
    });
  }

  function bindOrganListEvents(container) {
    container.querySelectorAll("[data-okey]").forEach((row) => {
      row.onclick = (e) => {
        if (e.target && e.target.dataset && e.target.dataset.toggleOrgan) return;
        const key = row.dataset.okey;
        focusOrgan(key);
        const listEl = container.querySelector("#pma-b-organ-list");
        if (listEl) {
          listEl.innerHTML = renderOrganListHTML(api.isAdmin());
          bindOrganListEvents(container);
        }
      };
    });

    container.querySelectorAll("[data-toggle-organ]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const key = btn.dataset.toggleOrgan;
        const cfg = ensureOrganConfig(key);
        cfg.enabled = !cfg.enabled;
        api.saveState();
        applyLayerVisibility();
        btn.textContent = cfg.enabled ? "YOQ" : "O‘CH";
        api.toast(cfg.enabled ? "✅ A’zo ko‘rsatildi" : "🙈 A’zo yashirildi");
      };
    });
  }

  function focusOrgan(key) {
    activeOrganKey = key;
    const o = ORGANS.find((x) => x.key === key);
    if (!o) return;
    updateOrganInfo(o);
    if (viewport) {
      const idx = ORGANS.findIndex((x) => x.key === key);
      if (idx >= 0) viewport.selectCallout(idx);
      viewport.orbit.targetY = o.focusY;
      viewport.orbit.radius = o.focusR;
      viewport.updateCamera();
    }
  }

  function bindMatchButtons(container) {
    container.querySelectorAll("[data-match-apply]").forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.matchApply, 10);
        const m = pendingMatches[idx];
        const sel = container.querySelector(`[data-match-sel="${idx}"]`);
        const chosenKey = sel ? sel.value : m.organKey;
        if (!chosenKey) return api.toast("⚠️ Avval a’zoni tanlang!");
        attachCustomOrganFile(chosenKey, m.file, m.meshName, container);
        pendingMatches.splice(idx, 1);
        const box = container.querySelector("#pma-b-ai-matches");
        if (box) {
          box.innerHTML = renderMatchesHTML();
          bindMatchButtons(container);
        }
      };
    });
  }

  function analyzeUploadedFiles(files, container) {
    files.forEach((file) => {
      const byFile = detectOrganByName(file.name);
      if (byFile.organKey) {
        pendingMatches.push({ fileName: file.name, meshName: "", organKey: byFile.organKey, label: byFile.label, confidence: byFile.confidence, file });
      } else if (viewport && viewport._ready && global.THREE && global.THREE.GLTFLoader) {
        viewport.loadGLBFile(file, (obj) => {
          let foundAny = false;
          obj.traverse((node) => {
            if (node.name && node.isMesh) {
              const det = detectOrganByName(node.name);
              if (det.organKey) {
                foundAny = true;
                pendingMatches.push({ fileName: file.name, meshName: node.name, organKey: det.organKey, label: det.label, confidence: det.confidence, file });
              }
            }
          });
          if (!foundAny) {
            pendingMatches.push({ fileName: file.name, meshName: "", organKey: "", label: "Aniqlanmadi", confidence: 0, file });
          }
          const box = container.querySelector("#pma-b-ai-matches");
          if (box) { box.innerHTML = renderMatchesHTML(); bindMatchButtons(container); }
        });
      } else {
        pendingMatches.push({ fileName: file.name, meshName: "", organKey: "", label: "Aniqlanmadi", confidence: 0, file });
      }
    });
    const box = container.querySelector("#pma-b-ai-matches");
    if (box) { box.innerHTML = renderMatchesHTML(); bindMatchButtons(container); }
    api.toast("✨ Fayl/mesh nomlari tahlil qilindi — biriktirishni tasdiqlang!");
  }

  function attachCustomOrganFile(organKey, file, meshName, container) {
    const organ = ORGANS.find((o) => o.key === organKey);
    if (!organ || !viewport) return;
    viewport.loadGLBFile(file, (obj) => {
      sessionCustomFiles[organKey] = { file, meshName };
      const cfg = ensureOrganConfig(organKey);
      cfg.customFileName = file.name + (meshName ? " [" + meshName + "]" : "");
      cfg.enabled = true;
      api.saveState();
      placeCustomOrganInScene(organKey, obj);
      applyLayerVisibility();
      // Sahnani qayta yaratmasdan faqat a'zolar ro'yxatini yangilaymiz (bug yo'q)
      const listEl = container.querySelector("#pma-b-organ-list");
      if (listEl) {
        listEl.innerHTML = renderOrganListHTML(api.isAdmin());
        bindOrganListEvents(container);
      }
      api.toast(`✅ «${organ.label}» joyiga ${file.name} biriktirildi!`);
    });
  }

  function placeCustomOrganInScene(organKey, obj) {
    const organ = ORGANS.find((o) => o.key === organKey);
    if (!organ || !layerGroups.organs) return;
    if (organMeshes[organKey]) layerGroups.organs.remove(organMeshes[organKey]);
    const g = new global.THREE.Group();
    obj.scale.multiplyScalar(0.18);
    obj.position.set(organ.pos[0], organ.pos[1], organ.pos[2]);
    g.add(obj);
    organMeshes[organKey] = g;
    layerGroups.organs.add(g);
  }

  function loadWholeBodyGLB(file) {
    if (!viewport) return;
    viewport.loadGLBFile(file, (obj) => {
      viewport.clear();
      viewport.root.add(obj);
      viewport.applyXRay(api.state.xray);
      viewport.reset();
      api.toast("✅ Butun 3D tana (.GLB) yuklandi!");
    });
  }

  function updateOrganInfo(organ) {
    if (!organ || !rootEl) return;
    const t = rootEl.querySelector("#pma-b-co-title");
    const d = rootEl.querySelector("#pma-b-co-desc");
    if (t) t.textContent = organ.icon + " " + organ.label;
    if (d) d.textContent = organ.desc;
  }

  /* ---------------- THREE.JS 3D INSON TANASI ---------------- */
  function initViewport(container) {
    unmount();
    const wrap = container.querySelector("#pma-b-canvas");
    const pins = container.querySelector("#pma-b-pins");
    viewport = new api.OrbitViewport(wrap, pins, {
      radius: 6.8,
      theta: 0.32,
      phi: 1.42,
      targetY: 0.55,
      autoRotate: api.state.autoRotate,
      showPins: api.state.showCallouts,
      xray: api.state.xray
    });
    if (!viewport.init()) return;

    if (sessionWholeBodyFile) {
      loadWholeBodyGLB(sessionWholeBodyFile);
    } else {
      buildHumanBody();
      // Sessiyada yuklangan custom organ GLB larini qayta tiklash
      Object.keys(sessionCustomFiles).forEach((ok) => {
        const entry = sessionCustomFiles[ok];
        if (entry && entry.file) {
          viewport.loadGLBFile(entry.file, (obj) => {
            placeCustomOrganInScene(ok, obj);
            applyLayerVisibility();
          });
        }
      });
      applyOuterOpacity();
      applyLayerVisibility();
    }

    viewport.applyXRay(api.state.xray);
    viewport.setCallouts(
      ORGANS.map((o) => ({ pos: o.pos, title: o.label, desc: o.desc })),
      (c, idx) => {
        const o = ORGANS[idx];
        if (o) { activeOrganKey = o.key; updateOrganInfo(o); }
      }
    );

    viewport.onFrame = (t) => {
      pulseTargets.forEach((p, idx) => {
        const amp = p.userData.amp || 0.04;
        const speed = p.userData.speed || 3.2;
        p.scale.setScalar(1 + Math.sin(t * speed + idx) * amp);
      });
    };
    viewport.start();
  }

  function buildHumanBody() {
    const T = global.THREE, mk = api.makeMat, root = viewport.root;
    layerGroups = { skin: new T.Group(), muscle: new T.Group(), skeleton: new T.Group(), organs: new T.Group() };
    organMeshes = {};
    pulseTargets = [];

    const skinMat = () => mk(0xF1C2A5, { transparent: true, opacity: outerOpacity / 100, isOuter: true, shininess: 20 });
    const sHead = new T.Mesh(new T.SphereGeometry(0.36, 22, 18), skinMat());
    sHead.scale.set(0.9, 1.08, 0.96); sHead.position.y = 1.92; layerGroups.skin.add(sHead);
    const sTorso = new T.Mesh(new T.CylinderGeometry(0.56, 0.44, 1.55, 22), skinMat());
    sTorso.scale.set(1.1, 1, 0.68); sTorso.position.y = 0.72; layerGroups.skin.add(sTorso);
    [-0.74, 0.74].forEach((x) => {
      const arm = new T.Mesh(new T.CylinderGeometry(0.14, 0.11, 1.4, 14), skinMat());
      arm.position.set(x, 0.66, 0); arm.rotation.z = x < 0 ? 0.1 : -0.1; layerGroups.skin.add(arm);
    });
    [-0.24, 0.24].forEach((x) => {
      const leg = new T.Mesh(new T.CylinderGeometry(0.18, 0.13, 1.65, 14), skinMat());
      leg.position.set(x, -0.82, 0); layerGroups.skin.add(leg);
    });

    const musMat = () => mk(0xB91C1C, { transparent: true, opacity: Math.min(0.85, (outerOpacity / 100) + 0.14), isOuter: true, shininess: 35 });
    const pecL = new T.Mesh(new T.SphereGeometry(0.28, 16, 14), musMat());
    pecL.scale.set(1.1, 0.75, 0.45); pecL.position.set(-0.22, 1.04, 0.27); layerGroups.muscle.add(pecL);
    const pecR = pecL.clone(); pecR.position.x = 0.22; layerGroups.muscle.add(pecR);
    const abs = new T.Mesh(new T.BoxGeometry(0.46, 0.72, 0.16), musMat());
    abs.position.set(0, 0.42, 0.25); layerGroups.muscle.add(abs);
    [-0.66, 0.66].forEach((x) => {
      const del = new T.Mesh(new T.SphereGeometry(0.18, 14, 12), musMat());
      del.position.set(x, 1.24, 0); layerGroups.muscle.add(del);
    });

    const boneMat = () => mk(0xE2E8F0, { shininess: 30 });
    const skull = new T.Mesh(new T.SphereGeometry(0.29, 18, 14), boneMat());
    skull.scale.set(0.9, 1.04, 0.96); skull.position.y = 1.94; layerGroups.skeleton.add(skull);
    const spine = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.75, 10), boneMat());
    spine.position.set(0, 0.72, -0.18); layerGroups.skeleton.add(spine);
    for (let i = 0; i < 6; i++) {
      const rib = new T.Mesh(new T.TorusGeometry(0.36 + (i === 2 || i === 3 ? 0.05 : 0), 0.025, 8, 22), boneMat());
      rib.scale.set(1.18, 0.62, 1); rib.rotation.x = Math.PI / 2; rib.position.set(0, 1.22 - i * 0.13, 0);
      layerGroups.skeleton.add(rib);
    }
    const pelvis = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 10, 18), boneMat());
    pelvis.scale.set(1.2, 0.55, 0.8); pelvis.rotation.x = Math.PI / 2; pelvis.position.set(0, -0.02, 0);
    layerGroups.skeleton.add(pelvis);
    [-0.22, 0.22].forEach((x) => {
      const femur = new T.Mesh(new T.CylinderGeometry(0.055, 0.05, 1.4, 10), boneMat());
      femur.position.set(x, -0.78, 0); layerGroups.skeleton.add(femur);
    });

    const gBrain = new T.Group();
    const bL = new T.Mesh(new T.SphereGeometry(0.16, 16, 14), mk(0xF5D0C5));
    bL.scale.set(0.9, 0.95, 1.2); bL.position.set(-0.08, 1.98, 0.02); gBrain.add(bL);
    const bR = bL.clone(); bR.position.x = 0.08; gBrain.add(bR);
    organMeshes.brain = gBrain; layerGroups.organs.add(gBrain);

    const gLungs = new T.Group();
    const lungL = new T.Mesh(new T.SphereGeometry(0.24, 16, 14), mk(0xF9A8D4));
    lungL.scale.set(0.8, 1.38, 0.82); lungL.position.set(-0.22, 0.96, 0.06); gLungs.add(lungL);
    const lungR = lungL.clone(); lungR.position.x = 0.22; gLungs.add(lungR);
    gLungs.userData = { amp: 0.03, speed: 1.5 }; pulseTargets.push(gLungs);
    organMeshes.lungs = gLungs; layerGroups.organs.add(gLungs);

    const gHeart = new T.Group();
    const heart = new T.Mesh(new T.DodecahedronGeometry(0.17, 1), mk(0xDC2626, { emissive: 0x450A0A }));
    heart.position.set(-0.06, 0.86, 0.16); gHeart.add(heart);
    heart.userData = { amp: 0.06, speed: 4.5 }; pulseTargets.push(heart);
    organMeshes.heart = gHeart; layerGroups.organs.add(gHeart);

    const gLiver = new T.Group();
    const liver = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), mk(0x9A3412));
    liver.scale.set(1.35, 0.65, 0.82); liver.position.set(0.15, 0.44, 0.12); gLiver.add(liver);
    organMeshes.liver = gLiver; layerGroups.organs.add(gLiver);

    const gStomach = new T.Group();
    const stom = new T.Mesh(new T.SphereGeometry(0.15, 14, 12), mk(0xF59E0B));
    stom.scale.set(1.1, 0.85, 0.78); stom.position.set(-0.14, 0.36, 0.14); gStomach.add(stom);
    const gut = new T.Mesh(new T.TorusGeometry(0.16, 0.055, 8, 16), mk(0xFBBF24));
    gut.position.set(0, 0.12, 0.14); gStomach.add(gut);
    organMeshes.stomach = gStomach; layerGroups.organs.add(gStomach);

    const gKidneys = new T.Group();
    [-0.18, 0.18].forEach((x) => {
      const k = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), mk(0xB91C1C));
      k.scale.set(0.85, 1.35, 0.7); k.position.set(x, 0.28, -0.1); gKidneys.add(k);
    });
    organMeshes.kidneys = gKidneys; layerGroups.organs.add(gKidneys);

    Object.values(layerGroups).forEach((g) => root.add(g));
  }

  function applyOuterOpacity() {
    if (!layerGroups.skin || !layerGroups.muscle) return;
    const op = outerOpacity / 100;
    layerGroups.skin.traverse((o) => {
      if (o.isMesh && o.material) { o.material.opacity = op; o.material.userData.origOpacity = op; o.material.needsUpdate = true; }
    });
    layerGroups.muscle.traverse((o) => {
      if (o.isMesh && o.material) {
        const mop = Math.min(0.88, op + 0.14);
        o.material.opacity = mop; o.material.userData.origOpacity = mop; o.material.needsUpdate = true;
      }
    });
  }

  function applyLayerVisibility() {
    const layers = api.state.bodyLayers || {};
    Object.keys(layerGroups).forEach((k) => { if (layerGroups[k]) layerGroups[k].visible = layers[k] !== false; });
    Object.keys(organMeshes).forEach((ok) => {
      const cfg = ensureOrganConfig(ok);
      if (organMeshes[ok]) organMeshes[ok].visible = cfg.enabled !== false;
    });
  }

  function unmount() {
    if (viewport) { viewport.destroy(); viewport = null; }
    layerGroups = {};
    organMeshes = {};
    pulseTargets = [];
  }

  if (global.PM_ATLAS_3D && typeof global.PM_ATLAS_3D.registerModule === "function") {
    global.PM_ATLAS_3D.registerModule("body", { mount, unmount });
  }
})(window);
