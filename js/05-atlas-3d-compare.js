/* ==========================================================================
   PathoMaster v3.0 — 5-Bosqich (5.4): 3D «Sog'lom vs Patologiya» Solishtirish
   Fayl: js/05-atlas-3d-compare.js
   Bog'lanish: window.PM_ATLAS_3D.registerModule('compare', ...)
   Imkoniyatlar:
     - Yonma-yon 2 ta 3D sahna (Chap: Sog'lom / Norma, O'ng: Patologiya)
     - Sinxron 360° aylantirish va zoom (biri aylantirilsa, ikkinchisi ham aylanadi)
     - 5 ta kasallik juftligi (Oddiy + PRO ajratilgan)
     - Farqlar jadvali (Makroskopik, Mikroskopik, Klinik belgi)
     - Admin: «Qayta yaratish», Oddiy/PRO darajasini o'zgartirish,
       chap (Sog'lom) va o'ng (Patologiya) uchun alohida .GLB/.GLTF yuklash
   ========================================================================== */
(function (global) {
  "use strict";

  const BASE_PAIRS = [
    {
      id: "liver_steatosis",
      icon: "🟤",
      title: "Jigar: Norma vs Steatoz",
      tier: "free",
      normalLabel: "Sog‘lom jigar",
      pathoLabel: "Yog‘li distrofiya («G‘oz jigari»)",
      diffs: [
        { k: "Rang va yuza", n: "To‘q qizil-qo‘ng‘ir, silliq, elastik", p: "Sarg‘ish-och, yumshoq, kesmada yog‘li yaltiraydi" },
        { k: "Hajmi", n: "Me’yorda (1.4–1.6 kg)", p: "Keskin kattalashgan, qirralari to‘mtoqlashgan" },
        { k: "Mikroskopiya", n: "Gepatotsitlar toza, sinusoidlar keng", p: "Sitoplazmada yirik yog‘ tomchilari (Sudan III +)" }
      ]
    },
    {
      id: "heart_infarction",
      icon: "❤️",
      title: "Yurak: Norma vs Infarkt",
      tier: "free",
      normalLabel: "Sog‘lom miokard",
      pathoLabel: "O‘tkir miokard infarkti",
      diffs: [
        { k: "Mushak rangi", n: "Bir tekis qizil-qo‘ng‘ir, zich", p: "Sarg‘ish-kulrang nekroz + qizil gemorragik hoshiya" },
        { k: "Koronar arteriya", n: "Bo‘shlig‘i ochiq, qon oqimi erkin", p: "Aterotrombotik tiqilish (okklyuziya)" },
        { k: "Mikroskopiya", n: "Yadrolari saqlangan kardiomiotsitlar", p: "Kariolizis, koagulyatsion nekroz, neytrofillar" }
      ]
    },
    {
      id: "artery_thrombosis",
      icon: "🩸",
      title: "Arteriya: Norma vs Tromboz",
      tier: "pro",
      normalLabel: "Sog‘lom arteriya",
      pathoLabel: "Ateroskleroz + Tromb",
      diffs: [
        { k: "Intima yuzasi", n: "Silliq, butun endoteliy", p: "Sariq xolesterin pilakchasi va yoriq" },
        { k: "Bo‘shliq (lumen)", n: "To‘liq ochiq, laminar oqim", p: "Tromb bilan 60–100% toraygan, turbulent oqim" },
        { k: "Asorat xavfi", n: "Yo‘q", p: "Tromboemboliya (TELA) va a’zo infarkti" }
      ]
    },
    {
      id: "lung_granuloma",
      icon: "🫁",
      title: "O‘pka: Norma vs Sil granulemasi",
      tier: "pro",
      normalLabel: "Sog‘lom o‘pka",
      pathoLabel: "Sil granulemasi (Kazeoz)",
      diffs: [
        { k: "To‘qima", n: "Havodor, pushti, yumshoq", p: "Zich tugunchalar, markazi tvorogsimon (kazeoz)" },
        { k: "Hujayralar", n: "Alveolotsitlar, yupqa to‘siqlar", p: "Epitelioid va Pirogov-Langxans gigant hujayralari" },
        { k: "Klinik", n: "Erkin gaz almashinuvi", p: "Surunkali yo‘tal, gemoptizis, kaverna xavfi" }
      ]
    },
    {
      id: "epi_carcinoma",
      icon: "🧬",
      title: "Epiteliy: Norma vs Karsinoma",
      tier: "pro",
      normalLabel: "Normal epiteliy",
      pathoLabel: "Infiltrativ karsinoma",
      diffs: [
        { k: "Bazal membrana", n: "Butun, aniq chegara", p: "Yorilgan, stromaga infiltrativ o‘sib kirgan" },
        { k: "Hujayralar", n: "Bir xil shakl va tartibli qavat", p: "Polimorfizm, giperxrom yadro, patologik mitoz" },
        { k: "Metastaz", n: "Bo‘lmaydi", p: "Limfogen va gematogen metastaz beradi" }
      ]
    }
  ];

  let api = null;
  let rootEl = null;
  let vpNorm = null;
  let vpPatho = null;
  let syncOrbit = true;
  let syncingLock = false;
  let sessionPairGlb = {}; // { [pairId]: { norm: File, patho: File } }

  function getPairTier(p) {
    const ov = (api.state.compareOverrides && api.state.compareOverrides[p.id]) || {};
    return ov.tier || p.tier;
  }

  function canAccessPair(p) {
    return getPairTier(p) !== "pro" || api.isPro() || api.isAdmin();
  }

  function findPair(id) {
    return BASE_PAIRS.find((p) => p.id === id) || BASE_PAIRS[0];
  }

  function mount(container, pmApi) {
    api = pmApi;
    rootEl = container;
    if (!api.state.compareOverrides) api.state.compareOverrides = {};

    let cur = findPair(api.state.comparePairId);
    if (!canAccessPair(cur)) {
      cur = BASE_PAIRS.find((p) => canAccessPair(p)) || BASE_PAIRS[0];
      api.state.comparePairId = cur.id;
    }

    const admin = api.isAdmin();
    const curTier = getPairTier(cur);

    container.innerHTML = `
      <div class="pma-grid-models" id="pma-c-list">
        ${BASE_PAIRS.map((p) => {
          const tier = getPairTier(p);
          const locked = !canAccessPair(p);
          const act = p.id === cur.id;
          return `
            <button type="button" class="pma-model-btn ${act ? "active" : ""} ${locked ? "locked" : ""}" data-cid="${p.id}">
              <span class="pma-tier-tag ${tier === "free" ? "free" : ""}">${tier === "pro" ? (locked ? "🔒 PRO" : "👑 PRO") : "ODDIY"}</span>
              <div style="font-size:20px;margin:4px 0 3px;">${p.icon}</div>
              <div style="font-size:11px;font-weight:800;line-height:1.25;">${api.escapeHtml(p.title)}</div>
            </button>`;
        }).join("")}
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
        <div class="pma-stage" style="height:265px;margin-bottom:0;">
          <div id="pma-c-norm" style="width:100%;height:100%;"></div>
          <div class="pma-hud-top">
            <span class="pma-hud-chip" style="background:rgba(16,185,129,.82);">✅ ${api.escapeHtml(cur.normalLabel)}</span>
          </div>
          <div class="pma-hud-bot">
            <span class="pma-hud-chip">NORMA (3D)</span>
          </div>
        </div>

        <div class="pma-stage" style="height:265px;margin-bottom:0;">
          <div id="pma-c-patho" style="width:100%;height:100%;"></div>
          <div class="pma-hud-top">
            <span class="pma-hud-chip" style="background:rgba(239,68,68,.84);">⚠️ ${api.escapeHtml(cur.pathoLabel)}</span>
          </div>
          <div class="pma-hud-bot">
            <span class="pma-hud-chip">PATOLOGIYA (3D)</span>
          </div>
        </div>
      </div>

      <div class="pma-toolbar">
        <button type="button" class="pma-tool ${syncOrbit ? "active" : ""}" id="pma-c-sync"><span>🔗</span><span>Sinxron</span></button>
        <button type="button" class="pma-tool ${api.state.xray ? "active" : ""}" id="pma-c-xray"><span>🩻</span><span>X-Ray</span></button>
        <button type="button" class="pma-tool ${api.state.autoRotate ? "active" : ""}" id="pma-c-rot"><span>🔄</span><span>Aylanish</span></button>
        <button type="button" class="pma-tool" id="pma-c-regen"><span>✨</span><span>Qayta yarat</span></button>
      </div>

      <div class="pma-card">
        <b style="font-size:13.5px;display:block;margin-bottom:8px;">📊 Asosiy morfologik farqlar</b>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr style="border-bottom:1.5px solid var(--border,#E2E8F0);text-align:left;">
                <th style="padding:7px 6px;color:var(--muted,#64748B);">Mezon</th>
                <th style="padding:7px 6px;color:#059669;">✅ Sog‘lom</th>
                <th style="padding:7px 6px;color:#DC2626;">⚠️ Patologiya</th>
              </tr>
            </thead>
            <tbody>
              ${cur.diffs.map((d) => `
                <tr style="border-bottom:1px solid var(--border,#E2E8F0);">
                  <td style="padding:7px 6px;font-weight:800;">${api.escapeHtml(d.k)}</td>
                  <td style="padding:7px 6px;">${api.escapeHtml(d.n)}</td>
                  <td style="padding:7px 6px;">${api.escapeHtml(d.p)}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${admin ? `
      <div class="pma-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <b style="font-size:13.5px;">🛡️ Admin: 3D Solishtirish Boshqaruvi</b>
          <span class="pma-pill adm" style="font-size:10px;">Oddiy / PRO</span>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <input type="file" id="pma-c-up-norm" accept=".glb,.gltf" style="display:none;">
          <input type="file" id="pma-c-up-patho" accept=".glb,.gltf" style="display:none;">
          <button type="button" class="pma-btn-primary" id="pma-c-btn-norm">📦 Sog‘lom .GLB</button>
          <button type="button" class="pma-btn-primary" id="pma-c-btn-patho" style="background:linear-gradient(135deg,#DC2626,#EA580C);">📦 Patologiya .GLB</button>
          <select id="pma-c-tier-sel" style="padding:9px 10px;border-radius:12px;border:1.5px solid var(--border,#E2E8F0);background:var(--card-soft,#F8FAFC);color:var(--text,#0F172A);font-size:12px;font-weight:700;">
            <option value="free" ${curTier === "free" ? "selected" : ""}>⚡ Oddiy</option>
            <option value="pro" ${curTier === "pro" ? "selected" : ""}>👑 PRO</option>
          </select>
          <button type="button" class="pma-btn-outline" id="pma-c-tier-save">Saqlash</button>
        </div>
      </div>` : ""}
    `;

    bindEvents(container, cur);
    initDualViewports(container, cur);
  }

  function bindEvents(container, cur) {
    container.querySelectorAll("[data-cid]").forEach((btn) => {
      btn.onclick = () => {
        const p = findPair(btn.dataset.cid);
        if (!canAccessPair(p)) return api.toast("👑 Bu 3D solishtirish PRO rejimda ochiladi!");
        api.state.comparePairId = p.id;
        api.saveState();
        mount(container, api);
      };
    });

    container.querySelector("#pma-c-sync").onclick = (e) => {
      syncOrbit = !syncOrbit;
      e.currentTarget.classList.toggle("active", syncOrbit);
      api.toast(syncOrbit ? "🔗 Sinxron aylantirish YOQILDI" : "🔓 Mustaqil aylantirish");
    };
    container.querySelector("#pma-c-xray").onclick = (e) => {
      api.state.xray = !api.state.xray;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.xray);
      if (vpNorm) vpNorm.applyXRay(api.state.xray);
      if (vpPatho) vpPatho.applyXRay(api.state.xray);
    };
    container.querySelector("#pma-c-rot").onclick = (e) => {
      api.state.autoRotate = !api.state.autoRotate;
      api.saveState();
      e.currentTarget.classList.toggle("active", api.state.autoRotate);
      if (vpNorm) vpNorm.autoRotate = api.state.autoRotate;
      if (vpPatho) vpPatho.autoRotate = api.state.autoRotate;
    };
    container.querySelector("#pma-c-regen").onclick = () => {
      delete sessionPairGlb[cur.id];
      buildPairMeshes(cur.id);
      if (vpNorm) vpNorm.reset();
      if (vpPatho) vpPatho.reset();
      api.toast("✨ 3D solishtirish juftligi qayta yaratildi!");
    };

    const upNorm = container.querySelector("#pma-c-up-norm");
    const upPatho = container.querySelector("#pma-c-up-patho");
    const bNorm = container.querySelector("#pma-c-btn-norm");
    const bPatho = container.querySelector("#pma-c-btn-patho");
    if (bNorm && upNorm) {
      bNorm.onclick = () => upNorm.click();
      upNorm.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f || !vpNorm) return;
        sessionPairGlb[cur.id] = Object.assign({}, sessionPairGlb[cur.id], { norm: f });
        vpNorm.loadGLBFile(f, (obj) => { vpNorm.clear(); vpNorm.root.add(obj); vpNorm.applyXRay(api.state.xray); api.toast("✅ Sog‘lom 3D (.GLB) yuklandi!"); });
        e.target.value = "";
      };
    }
    if (bPatho && upPatho) {
      bPatho.onclick = () => upPatho.click();
      upPatho.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f || !vpPatho) return;
        sessionPairGlb[cur.id] = Object.assign({}, sessionPairGlb[cur.id], { patho: f });
        vpPatho.loadGLBFile(f, (obj) => { vpPatho.clear(); vpPatho.root.add(obj); vpPatho.applyXRay(api.state.xray); api.toast("✅ Patologiya 3D (.GLB) yuklandi!"); });
        e.target.value = "";
      };
    }

    const tierSave = container.querySelector("#pma-c-tier-save");
    if (tierSave) {
      tierSave.onclick = () => {
        const tier = container.querySelector("#pma-c-tier-sel").value;
        api.state.compareOverrides[cur.id] = Object.assign({}, api.state.compareOverrides[cur.id], { tier });
        api.saveState();
        api.toast(tier === "pro" ? "👑 PRO darajaga o‘tkazildi" : "⚡ Oddiy darajaga o‘tkazildi");
        mount(container, api);
      };
    }
  }

  function mirrorOrbit(src, dst) {
    if (!syncOrbit || syncingLock || !dst) return;
    syncingLock = true;
    dst.orbit.theta = src.theta;
    dst.orbit.phi = src.phi;
    dst.orbit.radius = src.radius;
    dst.updateCamera();
    syncingLock = false;
  }

  function initDualViewports(container, cur) {
    unmount();
    vpNorm = new api.OrbitViewport(container.querySelector("#pma-c-norm"), null, {
      radius: 5.2, theta: 0.45, phi: 1.2, autoRotate: api.state.autoRotate, showPins: false,
      onOrbitChange: (o) => mirrorOrbit(o, vpPatho)
    });
    vpPatho = new api.OrbitViewport(container.querySelector("#pma-c-patho"), null, {
      radius: 5.2, theta: 0.45, phi: 1.2, autoRotate: api.state.autoRotate, showPins: false,
      onOrbitChange: (o) => mirrorOrbit(o, vpNorm)
    });

    if (!vpNorm.init() || !vpPatho.init()) return;

    buildPairMeshes(cur.id);

    const saved = sessionPairGlb[cur.id];
    if (saved && saved.norm) vpNorm.loadGLBFile(saved.norm, (obj) => { vpNorm.clear(); vpNorm.root.add(obj); });
    if (saved && saved.patho) vpPatho.loadGLBFile(saved.patho, (obj) => { vpPatho.clear(); vpPatho.root.add(obj); });

    vpNorm.applyXRay(api.state.xray);
    vpPatho.applyXRay(api.state.xray);
    vpNorm.start();
    vpPatho.start();
  }

  function buildPairMeshes(pairId) {
    if (!vpNorm || !vpPatho) return;
    vpNorm.clear();
    vpPatho.clear();
    const T = global.THREE, mk = api.makeMat;

    if (pairId === "liver_steatosis") {
      // Sog'lom jigar: to'q qo'ng'ir, ixcham
      const n = new T.Mesh(new T.SphereGeometry(1.3, 24, 18), mk(0x7C2D12, { isOuter: true }));
      n.scale.set(1.35, 0.72, 0.85); vpNorm.root.add(n);
      // Steatoz: kattalashgan, sariq + yog' tomchilari
      const p = new T.Mesh(new T.SphereGeometry(1.55, 24, 18), mk(0xEAB308, { isOuter: true }));
      p.scale.set(1.38, 0.82, 0.92); vpPatho.root.add(p);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const d = new T.Mesh(new T.SphereGeometry(0.18, 10, 10), mk(0xFEF08A));
        d.position.set(Math.cos(a) * 1.15, Math.sin(a) * 0.65, 0.92); vpPatho.root.add(d);
      }
    } else if (pairId === "heart_infarction") {
      const n = new T.Mesh(new T.BoxGeometry(2.6, 1.7, 1.2), mk(0x9F1239, { isOuter: true }));
      vpNorm.root.add(n);
      const p = new T.Mesh(new T.BoxGeometry(2.6, 1.7, 1.2), mk(0x9F1239, { isOuter: true }));
      vpPatho.root.add(p);
      const hem = new T.Mesh(new T.SphereGeometry(0.85, 20, 16), mk(0xDC2626)); hem.position.set(0.1, 0, 0.45); vpPatho.root.add(hem);
      const nec = new T.Mesh(new T.SphereGeometry(0.62, 20, 16), mk(0xEAB308)); nec.position.set(0.1, 0, 0.56); vpPatho.root.add(nec);
    } else if (pairId === "artery_thrombosis") {
      const mkTube = (root, withClot) => {
        const g = new T.CylinderGeometry(1.15, 1.15, 3.6, 28, 1, true, Math.PI * 0.35, Math.PI * 1.3);
        g.rotateZ(Math.PI / 2);
        root.add(new T.Mesh(g, mk(0xDC2626, { isOuter: true })));
        if (withClot) {
          const pl = new T.Mesh(new T.SphereGeometry(0.75, 18, 14), mk(0xFACC15));
          pl.scale.set(1.2, 0.5, 0.75); pl.position.set(0, -0.7, 0); root.add(pl);
          const cl = new T.Mesh(new T.DodecahedronGeometry(0.62, 1), mk(0x7F1D1D));
          cl.position.set(0.1, -0.05, 0.1); root.add(cl);
        }
      };
      mkTube(vpNorm.root, false);
      mkTube(vpPatho.root, true);
    } else if (pairId === "lung_granuloma") {
      const n = new T.Mesh(new T.SphereGeometry(1.3, 22, 16), mk(0xF9A8D4, { isOuter: true }));
      n.scale.set(0.95, 1.3, 0.9); vpNorm.root.add(n);
      const p = new T.Mesh(new T.SphereGeometry(1.3, 22, 16), mk(0x94A3B8, { isOuter: true, transparent: true, opacity: 0.72 }));
      p.scale.set(0.95, 1.3, 0.9); vpPatho.root.add(p);
      const cas = new T.Mesh(new T.DodecahedronGeometry(0.65, 1), mk(0xFEF08A));
      vpPatho.root.add(cas);
    } else {
      // Epiteliy vs Karsinoma
      const baseN = new T.Mesh(new T.BoxGeometry(2.6, 0.9, 1.2), mk(0xFBCFE8, { isOuter: true })); baseN.position.y = -0.5; vpNorm.root.add(baseN);
      const bmN = new T.Mesh(new T.BoxGeometry(2.65, 0.12, 1.25), mk(0x4F46E5)); vpNorm.root.add(bmN);
      const topN = new T.Mesh(new T.BoxGeometry(2.6, 0.6, 1.2), mk(0x38BDF8)); topN.position.y = 0.4; vpNorm.root.add(topN);

      const baseP = baseN.clone(); vpPatho.root.add(baseP);
      const bmL = new T.Mesh(new T.BoxGeometry(0.9, 0.12, 1.25), mk(0x4F46E5)); bmL.position.set(-0.88, 0, 0); vpPatho.root.add(bmL);
      const bmR = bmL.clone(); bmR.position.x = 0.88; vpPatho.root.add(bmR);
      for (let i = 0; i < 8; i++) {
        const c = new T.Mesh(new T.DodecahedronGeometry(0.3, 1), mk(0x7E22CE));
        c.position.set(-0.8 + (i % 4) * 0.52, 0.45 - Math.floor(i / 4) * 0.85, 0.15);
        vpPatho.root.add(c);
      }
    }
  }

  function unmount() {
    if (vpNorm) { vpNorm.destroy(); vpNorm = null; }
    if (vpPatho) { vpPatho.destroy(); vpPatho = null; }
  }

  if (global.PM_ATLAS_3D && typeof global.PM_ATLAS_3D.registerModule === "function") {
    global.PM_ATLAS_3D.registerModule("compare", { mount, unmount });
  }
})(window);
