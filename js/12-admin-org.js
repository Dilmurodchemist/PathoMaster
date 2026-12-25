/* ==========================================================================
   PathoMaster v3.0 — Phase 10.2: Universities, RBAC Staff, Permissions Matrix,
                                   Faculties & Dynamic Grading Rules
   File path: js/12-admin-org.js
   Depends on: js/12-admin-core.js (window.PM_ADMIN)
   Integrates with: PM_PROFILE, PM_CONFIG, PM_ROLES, PM_BRAND, PM_DB
   ========================================================================== */
(function (global) {
  'use strict';

  if (!global.PM_ADMIN) {
    console.error('[PM_ADMIN 10.2] PM_ADMIN core topilmadi! Avval js/12-admin-core.js ni ulang.');
    return;
  }

  const A = global.PM_ADMIN;
  const ui = A.ui;
  const esc = ui.escapeHtml;

  /* ==================== LOCAL UI STATE ==================== */
  let orgSubTab = 'universities'; // 'universities' | 'staff' | 'perms'
  let staffSearch = '';
  let staffRoleFilter = 'all';
  let selectedPermStaffId = null;
  let activeFacultyId = null;
  let editingSemState = null; // temporary state for semester component modal

  const GRADING_PRESETS = [
    {
      label: '70 / 30 (Stomatologiya)',
      components: [
        { id: 'c_cur', name: 'Joriy nazorat', weight: 70, color: '#10B981' },
        { id: 'c_fin', name: 'Yakuniy nazorat', weight: 30, color: '#F59E0B' }
      ]
    },
    {
      label: '50 / 20 / 30 (Joriy + Oraliq + Yakuniy)',
      components: [
        { id: 'c_cur', name: 'Joriy + Amaliy', weight: 50, color: '#10B981' },
        { id: 'c_mid', name: 'Oraliq nazorat', weight: 20, color: '#3B82F6' },
        { id: 'c_fin', name: 'Yakuniy imtihon', weight: 30, color: '#F59E0B' }
      ]
    },
    {
      label: '40 / 20 / 40 (Davolash ishi)',
      components: [
        { id: 'c_cur', name: 'Joriy baholar', weight: 40, color: '#10B981' },
        { id: 'c_mid', name: 'Oraliq nazorat', weight: 20, color: '#3B82F6' },
        { id: 'c_fin', name: 'Yakuniy nazorat', weight: 40, color: '#F59E0B' }
      ]
    }
  ];

  /* ==================== HELPERS & RBAC RULES ==================== */
  function getCreatableRoles(actor) {
    if (!actor) return [];
    if (actor.role === 'super_admin') {
      return ['super_admin', 'enhanced_admin', 'dept_head', 'supervisor_admin', 'teacher'];
    }
    if (actor.role === 'enhanced_admin' || A.hasPerm('grant_helper_perms', actor)) {
      return ['enhanced_admin', 'supervisor_admin', 'teacher'];
    }
    if (actor.role === 'dept_head' || A.hasPerm('manage_teachers', actor)) {
      return ['teacher'];
    }
    return [];
  }

  function canManageStaffMember(actor, target) {
    if (!actor || !target) return false;
    if (actor.role === 'super_admin') return true;
    if (target.role === 'super_admin') return false;
    if (actor.role === 'enhanced_admin') {
      return target.role !== 'dept_head';
    }
    if (actor.role === 'dept_head') {
      return target.role === 'teacher' && target.universityId === actor.universityId;
    }
    return false;
  }

  function getScopedUniversities(store, actor) {
    const all = store.universities || [];
    if (actor.role === 'super_admin') return all;
    return all.filter(u => u.id === actor.universityId || u.id === store.activeUniversityId);
  }

  function getScopedStaff(store, actor) {
    const all = store.staff || [];
    if (actor.role === 'super_admin') return all;
    return all.filter(s => s.universityId === actor.universityId || s.universityId === store.activeUniversityId);
  }

  function getScopedFaculties(store, actor) {
    const uniId = store.activeUniversityId;
    return (store.faculties || []).filter(f => f.universityId === uniId);
  }

  function syncFacultiesToProfile() {
    const store = A.getStore();
    const uniId = store.activeUniversityId;
    const facs = (store.faculties || []).filter(f => f.universityId === uniId);

    if (global.PM_CONFIG) {
      global.PM_CONFIG.faculties = facs.map(f => ({
        id: f.id,
        name: f.name,
        nbLimit: f.nbLimit,
        passScore: f.passScore,
        semesters: f.semesters
      }));
    }
    if (global.PM_PROFILE) {
      if (typeof global.PM_PROFILE.setGradingRules === 'function') {
        global.PM_PROFILE.setGradingRules(facs);
      }
      if (typeof global.PM_PROFILE.refresh === 'function') {
        try { global.PM_PROFILE.refresh(); } catch (e) {}
      }
    }
    A.emitEvent('pm:facultiesChanged', { universityId: uniId, faculties: facs });
    A.emitEvent('pm:gradingRulesChanged', { universityId: uniId, faculties: facs });
  }

  function getFacultyGrading(facultyIdOrName, semesterNum) {
    const store = A.getStore();
    const facs = store.faculties || [];
    const target = facs.find(f =>
      f.id === facultyIdOrName ||
      (f.name && facultyIdOrName && f.name.toLowerCase() === String(facultyIdOrName).toLowerCase())
    ) || facs[0];

    if (!target) {
      return {
        facultyName: 'Umumiy',
        nbLimit: 6,
        passScore: 60,
        semester: 1,
        components: GRADING_PRESETS[0].components
      };
    }
    const sem = (target.semesters || []).find(s => Number(s.semester) === Number(semesterNum)) ||
                (target.semesters && target.semesters[0]) ||
                { semester: 1, label: '1-semestr', components: GRADING_PRESETS[0].components };

    return {
      facultyId: target.id,
      facultyName: target.name,
      nbLimit: target.nbLimit || 6,
      passScore: target.passScore || 60,
      semester: sem.semester,
      semesterLabel: sem.label,
      components: sem.components || []
    };
  }

  /* ==================== SECTION 1: UNIVERSITIES, STAFF & PERMISSIONS ==================== */
  A.registerSection({
    id: 'org',
    order: 10,
    group: 'Tashkilot va Xodimlar',
    icon: '🏛️',
    label: 'Univerlar va Xodimlar',
    perms: ['manage_universities', 'appoint_dept_leaders', 'manage_teachers', 'grant_helper_perms'],
    render: function (host, store, actor) {
      const canUnis = A.hasPerm('manage_universities', actor) || A.hasPerm('appoint_dept_leaders', actor);
      const canStaff = A.hasPerm('manage_teachers', actor) || A.hasPerm('appoint_dept_leaders', actor) || A.hasPerm('grant_helper_perms', actor);
      const canPerms = A.hasPerm('grant_helper_perms', actor) || actor.role === 'super_admin';

      const tabs = [];
      if (canUnis) tabs.push({ id: 'universities', label: '🏛️ Universitetlar' });
      if (canStaff) tabs.push({ id: 'staff', label: '👥 Xodim va O‘qituvchilar' });
      if (canPerms) tabs.push({ id: 'perms', label: '🔑 Huquqlar matritsasi' });

      if (!tabs.some(t => t.id === orgSubTab)) {
        orgSubTab = tabs[0] ? tabs[0].id : 'staff';
      }

      const tabBarHtml = `
        <div class="pma-toolbar" style="margin-bottom:14px;">
          ${tabs.map(t => `
            <button type="button" class="pma-btn ${orgSubTab === t.id ? 'primary' : 'ghost'}"
                    onclick="PM_ADMIN.org.setSubTab('${t.id}')">${t.label}</button>
          `).join('')}
        </div>
      `;

      let bodyHtml = '';
      if (orgSubTab === 'universities' && canUnis) {
        bodyHtml = renderUniversitiesTab(store, actor);
      } else if (orgSubTab === 'perms' && canPerms) {
        bodyHtml = renderPermissionsTab(store, actor);
      } else {
        bodyHtml = renderStaffTab(store, actor);
      }

      host.innerHTML = tabBarHtml + bodyHtml;
    }
  });

  function renderUniversitiesTab(store, actor) {
    const unis = getScopedUniversities(store, actor);
    const staffList = store.staff || [];
    const findStaffName = (id) => {
      const s = staffList.find(x => x.id === id);
      return s ? `${s.fullName} (@${s.login})` : 'Tayinlanmagan';
    };

    const cards = unis.map(u => {
      const isCurrent = u.id === store.activeUniversityId;
      const facCount = (store.faculties || []).filter(f => f.universityId === u.id).length;
      const stfCount = (store.staff || []).filter(s => s.universityId === u.id).length;
      const stuCount = (store.students || []).filter(s => s.universityId === u.id).length;

      return `
        <div class="pma-card" style="border-color:${isCurrent ? 'var(--pma-primary)' : 'var(--pma-border)'};">
          <div class="pma-card-head">
            <div>
              <h4>
                <span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${esc(u.primaryColor || '#2563EB')};"></span>
                ${esc(u.shortName)} — ${esc(u.name)}
              </h4>
              <div class="pma-card-sub">${esc(u.department)} • ${esc(u.city || 'O‘zbekiston')}</div>
            </div>
            <div class="pma-actions">
              ${isCurrent
                ? `<span class="pma-status active">✓ Faol univer</span>`
                : `<button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.org.switchUniversity('${u.id}')">Tanlash</button>`}
              <span class="pma-status ${u.active !== false ? 'info' : 'blocked'}">${u.active !== false ? 'Faol' : 'To‘xtatilgan'}</span>
            </div>
          </div>

          <div class="pma-grid-3" style="margin-bottom:12px;">
            <div class="pma-list-item" style="margin:0;">
              <div class="pma-list-meta">
                <small>🏛️ Kafedra mudiri</small>
                <b>${esc(findStaffName(u.deptHeadId))}</b>
              </div>
            </div>
            <div class="pma-list-item" style="margin:0;">
              <div class="pma-list-meta">
                <small>🛡️ Nazoratchi admin</small>
                <b>${esc(findStaffName(u.supervisorId))}</b>
              </div>
            </div>
            <div class="pma-list-item" style="margin:0;">
              <div class="pma-list-meta">
                <small>📊 Statistika</small>
                <b>${facCount} fakultet • ${stfCount} xodim • ${stuCount} talaba</b>
              </div>
            </div>
          </div>

          <div class="pma-actions">
            <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.org.openUniversityModal('${u.id}')">✏️ Tahrirlash</button>
            <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.org.openAppointModal('${u.id}')">👤 Mudir / Nazoratchi tayinlash</button>
            ${actor.role === 'super_admin' && unis.length > 1
              ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.org.toggleUniversityStatus('${u.id}')">${u.active !== false ? '⏸️ To‘xtatish' : '▶️ Faollashtirish'}</button>`
              : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head" style="margin-bottom:0;">
          <div>
            <h3>🏛️ Universitetlar boshqaruvi (Multi-University)</h3>
            <div class="pma-card-sub">Super Admin yangi universitet qo‘shadi, har biriga Kafedra mudiri va Nazoratchi admin tayinlaydi.</div>
          </div>
          ${A.hasPerm('manage_universities', actor)
            ? `<button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.openUniversityModal()">➕ Yangi universitet</button>`
            : ''}
        </div>
      </div>
      ${cards || `<div class="pma-empty">Universitetlar ro‘yxati bo‘sh.</div>`}
    `;
  }

  function renderStaffTab(store, actor) {
    const scoped = getScopedStaff(store, actor);
    const q = staffSearch.trim().toLowerCase();
    const filtered = scoped.filter(s => {
      const roleOk = staffRoleFilter === 'all' || s.role === staffRoleFilter;
      const qOk = !q || (s.fullName + ' ' + s.login + ' ' + (s.assignedGroups || []).join(' ')).toLowerCase().includes(q);
      return roleOk && qOk;
    });

    const creatable = getCreatableRoles(actor);
    const roleFilterOpts = ['all', 'super_admin', 'enhanced_admin', 'dept_head', 'supervisor_admin', 'teacher']
      .map(r => `<option value="${r}" ${staffRoleFilter === r ? 'selected' : ''}>${r === 'all' ? 'Barcha lavozimlar' : A.ROLES_META[r].label}</option>`)
      .join('');

    const uniNameMap = {};
    (store.universities || []).forEach(u => { uniNameMap[u.id] = u.shortName; });

    const rows = filtered.map(s => {
      const canEdit = canManageStaffMember(actor, s);
      const canPerms = (A.hasPerm('grant_helper_perms', actor) || actor.role === 'super_admin') && s.role !== 'super_admin';
      const groupsTxt = (s.assignedGroups && s.assignedGroups.length)
        ? (s.assignedGroups.includes('*') ? 'Barcha guruhlar' : s.assignedGroups.join(', ') + '-guruh')
        : 'Biriktirilmagan';
      const customCount = Object.keys(s.customPerms || {}).length;

      return `
        <tr>
          <td>
            <b>${esc(s.fullName)}</b>
            <div style="font-size:11px; color:var(--pma-muted);">@${esc(s.login)} • ${esc(uniNameMap[s.universityId] || 'Univer')}</div>
          </td>
          <td>${ui.roleBadge(s.role)}</td>
          <td>
            <span style="font-weight:700;">${esc(groupsTxt)}</span>
            ${customCount > 0 ? `<div style="font-size:10.5px; color:var(--pma-primary); font-weight:800;">+${customCount} maxsus huquq</div>` : ''}
          </td>
          <td>
            <span class="pma-status ${s.active !== false ? 'active' : 'blocked'}">
              ${s.active !== false ? 'Faol' : 'Bloklangan'}
            </span>
          </td>
          <td>
            <div class="pma-actions">
              ${canEdit ? `<button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.org.openStaffModal('${s.id}')">✏️ Tahrir</button>` : ''}
              ${canPerms ? `<button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.org.jumpToPerms('${s.id}')">🔑 Huquq</button>` : ''}
              ${canEdit && s.id !== actor.id
                ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.org.toggleStaffActive('${s.id}')">${s.active !== false ? 'Blok' : 'Ochish'}</button>`
                : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const hintBanner = actor.role === 'dept_head'
      ? `<div class="pma-list-item" style="margin-bottom:12px; border-color:rgba(16,185,129,0.4);">
           <div class="pma-list-meta">
             <b>🏛️ Kafedra mudiri vakolati</b>
             <small>Siz o‘z kafedrangizga yangi o‘qituvchilar qo‘shishingiz va guruhlarga biriktirishingiz mumkin. Admin huquqlari va PRO to‘lovlarni Kuchaytirilgan Admin boshqaradi.</small>
           </div>
         </div>`
      : '';

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>👥 Xodimlar, Adminlar va O‘qituvchilar (${filtered.length})</h3>
            <div class="pma-card-sub">Lavozimlar iyerarxiyasi bo‘yicha xodim qo‘shish va guruhlarga biriktirish.</div>
          </div>
          ${creatable.length
            ? `<button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.openStaffModal()">➕ ${actor.role === 'dept_head' ? 'O‘qituvchi qo‘shish' : 'Xodim qo‘shish'}</button>`
            : ''}
        </div>
        ${hintBanner}
        <div class="pma-toolbar">
          <input type="text" class="pma-input" placeholder="Ism, login yoki guruh raqami..." value="${esc(staffSearch)}"
                 oninput="PM_ADMIN.org.onStaffSearch(this.value)">
          <select class="pma-select" style="width:auto; min-width:170px;" onchange="PM_ADMIN.org.onStaffRoleFilter(this.value)">
            ${roleFilterOpts}
          </select>
        </div>

        <div class="pma-table-wrap">
          <table class="pma-table">
            <thead>
              <tr>
                <th>F.I.Sh / Login</th>
                <th>Lavozim</th>
                <th>Biriktirilgan guruhlar</th>
                <th>Holat</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              ${rows || `<tr><td colspan="5" style="text-align:center; padding:22px; color:var(--pma-muted);">Mos xodim topilmadi.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderPermissionsTab(store, actor) {
    const candidates = getScopedStaff(store, actor).filter(s => s.role !== 'super_admin');
    if (!candidates.length) {
      return `<div class="pma-card"><div class="pma-empty">Huquqlarni sozlash uchun xodimlar mavjud emas.</div></div>`;
    }
    if (!selectedPermStaffId || !candidates.some(c => c.id === selectedPermStaffId)) {
      selectedPermStaffId = candidates[0].id;
    }
    const target = candidates.find(c => c.id === selectedPermStaffId);
    const defaultPerms = A.DEFAULT_ROLE_PERMS[target.role] || [];
    const customPerms = target.customPerms || {};

    const selectorHtml = candidates.map(c => `
      <option value="${c.id}" ${c.id === target.id ? 'selected' : ''}>
        ${esc(c.fullName)} — ${A.ROLES_META[c.role].label} (@${esc(c.login)})
      </option>
    `).join('');

    const matrixHtml = A.PERMISSIONS_CATALOG.map(p => {
      // Super admin exclusive permissions cannot be handed out by non-super-admins
      const superOnly = (p.key === 'manage_universities' || p.key === 'appoint_dept_leaders') && actor.role !== 'super_admin';
      // Hard rule: Dept Head has no relation to PRO payments
      const blockedForDeptHead = target.role === 'dept_head' && p.key === 'manage_pro_payments';
      const disabled = superOnly || blockedForDeptHead;

      const isDefault = defaultPerms.includes(p.key);
      const effective = blockedForDeptHead
        ? false
        : (typeof customPerms[p.key] === 'boolean' ? customPerms[p.key] : isDefault);
      const isCustom = typeof customPerms[p.key] === 'boolean' && customPerms[p.key] !== isDefault;

      let note = isCustom ? 'Maxsus o‘zgartirilgan' : (isDefault ? 'Lavozim standarti' : 'O‘chiq');
      if (blockedForDeptHead) note = '🔒 Kafedra mudiriga ruxsat etilmaydi (PRO to‘lov)';
      else if (superOnly) note = '🔒 Faqat Super Admin berishi mumkin';

      return `
        <label class="pma-perm-item" style="opacity:${disabled ? '0.6' : '1'}; border-color:${isCustom ? 'var(--pma-primary)' : 'var(--pma-border)'};">
          <div>
            <b style="font-size:12.5px; display:block;">${esc(p.label)}</b>
            <small style="font-size:11px; color:${isCustom ? 'var(--pma-primary)' : 'var(--pma-muted)'};">${note}</small>
          </div>
          <input type="checkbox" ${effective ? 'checked' : ''} ${disabled ? 'disabled' : ''}
                 onchange="PM_ADMIN.org.toggleStaffPerm('${target.id}', '${p.key}', this.checked)">
        </label>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>🔑 Yordamchi Adminlar va Xodimlar Huquq Matritsasi</h3>
            <div class="pma-card-sub">Har bir xodim uchun alohida ruxsatnomalarni yoqing yoki o‘chiring (masalan, PRO to‘lov tasdiqlash huquqini yordamchi adminga berish).</div>
          </div>
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.org.resetStaffPerms('${target.id}')">↺ Standartga qaytarish</button>
        </div>

        <div class="pma-field">
          <label>Xodimni tanlang ${ui.roleBadge(target.role)}</label>
          <select class="pma-select" onchange="PM_ADMIN.org.selectPermStaff(this.value)">
            ${selectorHtml}
          </select>
        </div>

        <div class="pma-perm-grid">${matrixHtml}</div>
      </div>
    `;
  }

  /* ==================== SECTION 2: FACULTIES & DYNAMIC GRADING RULES ==================== */
  A.registerSection({
    id: 'faculties',
    order: 15,
    group: 'Tashkilot va Xodimlar',
    icon: '🎓',
    label: 'Fakultet va Baholash',
    perms: ['manage_faculties', 'manage_universities', 'monitor_all_journals'],
    render: function (host, store, actor) {
      const canEdit = A.hasPerm('manage_faculties', actor) || actor.role === 'super_admin';
      const uni = A.getActiveUniversity();
      const facs = getScopedFaculties(store, actor);

      if (!activeFacultyId || !facs.some(f => f.id === activeFacultyId)) {
        activeFacultyId = facs[0] ? facs[0].id : null;
      }

      const facChips = facs.map(f => `
        <button type="button" class="pma-btn ${f.id === activeFacultyId ? 'primary' : 'ghost'}"
                onclick="PM_ADMIN.org.selectFaculty('${f.id}')">
          🎓 ${esc(f.name)} (${(f.semesters || []).length} sem.)
        </button>
      `).join('');

      const activeFac = facs.find(f => f.id === activeFacultyId);

      let detailHtml = `<div class="pma-empty">Hali fakultet qo‘shilmagan. «Yangi fakultet» tugmasini bosing.</div>`;
      if (activeFac) {
        const semsHtml = (activeFac.semesters || []).map((sem, idx) => {
          const comps = sem.components || [];
          const totalW = comps.reduce((acc, c) => acc + Number(c.weight || 0), 0);
          const barSegs = comps.map(c =>
            `<div class="pma-weight-seg" style="width:${Math.min(100, Number(c.weight || 0))}%; background:${esc(c.color || '#2563EB')};" title="${esc(c.name)}: ${c.weight}%"></div>`
          ).join('');

          // Live preview assuming 85 on every component
          const sampleFormula = comps.map(c => `${c.weight}% × ${esc(c.name)}`).join(' + ');

          return `
            <div class="pma-list-item" style="flex-direction:column; align-items:stretch;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <div>
                  <b>📅 ${esc(sem.label || (sem.semester + '-semestr'))}</b>
                  <small>Formula: ${sampleFormula || 'Belgilanmagan'}</small>
                </div>
                <div class="pma-actions">
                  <span class="pma-status ${totalW === 100 ? 'approved' : 'rejected'}">Jami: ${totalW}%</span>
                  ${canEdit ? `<button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.org.openSemesterModal('${activeFac.id}', ${idx})">✏️ Foizlarni sozlash</button>` : ''}
                  ${canEdit && (activeFac.semesters || []).length > 1
                    ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.org.deleteSemester('${activeFac.id}', ${idx})">🗑️</button>`
                    : ''}
                </div>
              </div>
              <div class="pma-weight-bar">${barSegs}</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:4px;">
                ${comps.map(c => `
                  <span class="pma-status info" style="background:var(--pma-card); border:1px solid var(--pma-border); color:var(--pma-text);">
                    <i style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${esc(c.color || '#2563EB')};"></i>
                    ${esc(c.name)}: <b>${c.weight}%</b>
                  </span>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');

        detailHtml = `
          <div class="pma-card">
            <div class="pma-card-head">
              <div>
                <h3>🎓 ${esc(activeFac.name)}</h3>
                <div class="pma-card-sub">
                  NB limiti: <b>${activeFac.nbLimit || 6} soat</b> • O‘tish bali: <b>${activeFac.passScore || 60} ball</b> • Talabaning «O‘zini nazorat oynasi» shu qoidalardan avtomatik o‘qiydi.
                </div>
              </div>
              ${canEdit ? `
                <div class="pma-actions">
                  <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.org.openFacultyModal('${activeFac.id}')">✏️ Fakultet sozlamasi</button>
                  <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.org.openSemesterModal('${activeFac.id}', -1)">➕ Semestr qo‘shish</button>
                  ${facs.length > 1 ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.org.deleteFaculty('${activeFac.id}')">🗑️</button>` : ''}
                </div>
              ` : ''}
            </div>

            ${semsHtml || `<div class="pma-empty">Semestr qoidalari qo‘shilmagan.</div>`}

            <div class="pma-list-item" style="margin-top:12px; border-color:rgba(37,99,235,0.35);">
              <div class="pma-list-meta">
                <b>🔄 PM_PROFILE (Talaba kalkulyatori) bilan aloqa</b>
                <small>Har bir o‘zgarish saqlanganda talabalar profilidagi dinamik baholash oynasi (70/30, 50/20/30 va h.k.) darhol yangilanadi.</small>
              </div>
              <button type="button" class="pma-btn sm success" onclick="PM_ADMIN.org.forceSyncGrading()">⚡ Sinxronlash</button>
            </div>
          </div>
        `;
      }

      host.innerHTML = `
        <div class="pma-card">
          <div class="pma-card-head">
            <div>
              <h3>🎓 Fakultetlar va Dinamik Baholash Qoidalari</h3>
              <div class="pma-card-sub">${esc(uni ? uni.name : '')} — har bir fakultet va semestr uchun alohida foiz taqsimoti.</div>
            </div>
            ${canEdit ? `<button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.openFacultyModal()">➕ Yangi fakultet</button>` : ''}
          </div>
          <div class="pma-toolbar" style="margin-bottom:0;">
            ${facChips || '<span style="font-size:12px; color:var(--pma-muted);">Fakultetlar yo‘q</span>'}
          </div>
        </div>
        ${detailHtml}
      `;
    }
  });

  /* ==================== MODALS & CRUD ACTIONS ==================== */

  /* --- 1. University Modal --- */
  function openUniversityModal(uniId) {
    const store = A.getStore();
    const u = uniId ? (store.universities || []).find(x => x.id === uniId) : null;
    ui.openModal(u ? '✏️ Universitetni tahrirlash' : '🏛️ Yangi universitet qo‘shish', `
      <div class="pma-field">
        <label>Universitet to‘liq nomi</label>
        <input type="text" id="pma-u-name" class="pma-input" value="${esc(u ? u.name : '')}" placeholder="Masalan: Toshkent tibbiyot akademiyasi">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Qisqa nomi</label>
          <input type="text" id="pma-u-short" class="pma-input" value="${esc(u ? u.shortName : '')}" placeholder="TTA / SamDTU">
        </div>
        <div class="pma-field">
          <label>Shahar</label>
          <input type="text" id="pma-u-city" class="pma-input" value="${esc(u ? u.city : '')}" placeholder="Samarqand">
        </div>
      </div>
      <div class="pma-field">
        <label>Kafedra nomi</label>
        <input type="text" id="pma-u-dept" class="pma-input" value="${esc(u ? u.department : 'Patologik anatomiya kafedrasi')}">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Asosiy rang</label>
          <input type="color" id="pma-u-col1" class="pma-input" style="height:42px; padding:4px;" value="${esc(u ? (u.primaryColor || '#2563EB') : '#2563EB')}">
        </div>
        <div class="pma-field">
          <label>Aksent rang</label>
          <input type="color" id="pma-u-col2" class="pma-input" style="height:42px; padding:4px;" value="${esc(u ? (u.accentColor || '#7C3AED') : '#7C3AED')}">
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor qilish</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.saveUniversity('${u ? u.id : ''}')">💾 Saqlash</button>
      </div>
    `);
  }

  function saveUniversity(uniId) {
    const name = (document.getElementById('pma-u-name').value || '').trim();
    const shortName = (document.getElementById('pma-u-short').value || '').trim();
    const city = (document.getElementById('pma-u-city').value || '').trim();
    const dept = (document.getElementById('pma-u-dept').value || '').trim() || 'Patologik anatomiya kafedrasi';
    const c1 = document.getElementById('pma-u-col1').value || '#2563EB';
    const c2 = document.getElementById('pma-u-col2').value || '#7C3AED';

    if (!name || !shortName) return ui.toast('⚠️ Universitet nomi va qisqa nomini kiriting!');

    const store = A.getStore();
    A.createSnapshot(uniId ? `Universitet tahrirlandi: ${shortName}` : `Yangi universitet: ${shortName}`);

    if (uniId) {
      const u = store.universities.find(x => x.id === uniId);
      if (u) {
        u.name = name; u.shortName = shortName; u.city = city;
        u.department = dept; u.primaryColor = c1; u.accentColor = c2;
      }
      A.logAudit('Universitet yangilandi', `${shortName} — ${name}`);
    } else {
      const newId = 'uni_' + Date.now().toString(36);
      store.universities.push({
        id: newId, name, shortName, department: dept, city,
        primaryColor: c1, accentColor: c2, logoSvg: '', logoUrl: '',
        deptHeadId: '', supervisorId: '', active: true,
        createdAt: new Date().toISOString()
      });
      // Seed default 70/30 faculty for new university
      store.faculties.push({
        id: 'fac_' + Date.now().toString(36),
        universityId: newId,
        name: 'Davolash ishi',
        nbLimit: 6,
        passScore: 60,
        semesters: [{
          semester: 1,
          label: '1-semestr',
          components: JSON.parse(JSON.stringify(GRADING_PRESETS[0].components))
        }]
      });
      A.logAudit('Yangi universitet qo‘shildi', `${shortName} — ${name}`);
    }

    A.saveStore();
    A.broadcastBrandAndConfig();
    ui.closeModal();
    A.render();
    ui.toast('✅ Universitet ma’lumotlari saqlandi!');
  }

  function switchUniversity(uniId) {
    const store = A.getStore();
    if (!store.universities.some(u => u.id === uniId)) return;
    store.activeUniversityId = uniId;
    activeFacultyId = null;
    A.saveStore();
    A.broadcastBrandAndConfig();
    syncFacultiesToProfile();
    A.render();
    const u = A.getActiveUniversity();
    ui.toast(`🏛️ Faol universitet: ${u ? u.shortName : ''}`);
  }

  function toggleUniversityStatus(uniId) {
    const store = A.getStore();
    const u = store.universities.find(x => x.id === uniId);
    if (!u) return;
    u.active = u.active === false ? true : false;
    A.logAudit(u.active ? 'Universitet faollashtirildi' : 'Universitet to‘xtatildi', u.shortName);
    A.saveStore();
    A.render();
  }

  /* --- 2. Appoint Dept Head & Supervisor Modal --- */
  function openAppointModal(uniId) {
    const store = A.getStore();
    const u = store.universities.find(x => x.id === uniId);
    if (!u) return;
    const staffOpts = (selectedId) => {
      return `<option value="">— Tayinlanmagan —</option>` +
        (store.staff || []).filter(s => s.role !== 'super_admin').map(s =>
          `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${esc(s.fullName)} (${A.ROLES_META[s.role].short} • @${esc(s.login)})</option>`
        ).join('');
    };

    ui.openModal(`👤 Rahbarlarni tayinlash — ${esc(u.shortName)}`, `
      <div class="pma-field">
        <label>🏛️ Kafedra mudiri</label>
        <select id="pma-app-mudir" class="pma-select">${staffOpts(u.deptHeadId)}</select>
      </div>
      <div class="pma-field">
        <label>🛡️ Nazoratchi admin</label>
        <select id="pma-app-nazorat" class="pma-select">${staffOpts(u.supervisorId)}</select>
      </div>
      <div class="pma-list-item" style="margin-bottom:12px;">
        <small>Tanlangan xodimlarning lavozimi va universitet biriktiruvi avtomatik yangilanadi.</small>
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.saveAppoint('${u.id}')">✓ Tayinlash</button>
      </div>
    `);
  }

  function saveAppoint(uniId) {
    const store = A.getStore();
    const u = store.universities.find(x => x.id === uniId);
    if (!u) return;
    const mudirId = document.getElementById('pma-app-mudir').value;
    const nazoratId = document.getElementById('pma-app-nazorat').value;
    if (mudirId && nazoratId && mudirId === nazoratId) {
      return ui.toast('⚠️ Kafedra mudiri va Nazoratchi admin bitta odam bo‘lmasligi tavsiya etiladi!');
    }
    A.createSnapshot(`Rahbarlar tayinlandi: ${u.shortName}`);
    u.deptHeadId = mudirId;
    u.supervisorId = nazoratId;
    const m = store.staff.find(s => s.id === mudirId);
    if (m) { m.role = 'dept_head'; m.universityId = uniId; }
    const n = store.staff.find(s => s.id === nazoratId);
    if (n) { n.role = 'supervisor_admin'; n.universityId = uniId; }

    A.logAudit('Kafedra rahbarlari tayinlandi', u.shortName);
    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('✅ Kafedra mudiri va Nazoratchi admin tayinlandi!');
  }

  /* --- 3. Staff Add/Edit Modal --- */
  function openStaffModal(staffId) {
    const store = A.getStore();
    const actor = A.getCurrentActor();
    const s = staffId ? store.staff.find(x => x.id === staffId) : null;
    const roles = getCreatableRoles(actor);
    if (s && !roles.includes(s.role)) roles.unshift(s.role);

    const unis = getScopedUniversities(store, actor);

    ui.openModal(s ? '✏️ Xodimni tahrirlash' : '➕ Yangi xodim / o‘qituvchi', `
      <div class="pma-field">
        <label>To‘liq Ism-Familiya</label>
        <input type="text" id="pma-s-name" class="pma-input" value="${esc(s ? s.fullName : '')}" placeholder="Masalan: Ass. D. Olimov">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Login</label>
          <input type="text" id="pma-s-login" class="pma-input" value="${esc(s ? s.login : '')}" placeholder="ustoz_olimov">
        </div>
        <div class="pma-field">
          <label>Parol</label>
          <input type="text" id="pma-s-pass" class="pma-input" value="${esc(s ? s.password : 'pm@' + Math.floor(1000 + Math.random() * 8999))}">
        </div>
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Lavozim</label>
          <select id="pma-s-role" class="pma-select">
            ${roles.map(r => `<option value="${r}" ${s && s.role === r ? 'selected' : ''}>${A.ROLES_META[r].icon} ${A.ROLES_META[r].label}</option>`).join('')}
          </select>
        </div>
        <div class="pma-field">
          <label>Universitet</label>
          <select id="pma-s-uni" class="pma-select">
            ${unis.map(u => `<option value="${u.id}" ${(s ? s.universityId : store.activeUniversityId) === u.id ? 'selected' : ''}>${esc(u.shortName)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="pma-field">
        <label>Biriktirilgan guruhlar <span style="font-weight:600;">(vergul bilan: 210, 211 yoki * — barchasi)</span></label>
        <input type="text" id="pma-s-groups" class="pma-input" value="${esc(s ? (s.assignedGroups || []).join(', ') : '210')}" placeholder="210, 211">
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.saveStaff('${s ? s.id : ''}')">💾 Saqlash</button>
      </div>
    `);
  }

  function saveStaff(staffId) {
    const fullName = (document.getElementById('pma-s-name').value || '').trim();
    const login = (document.getElementById('pma-s-login').value || '').trim().replace(/\s+/g, '');
    const password = (document.getElementById('pma-s-pass').value || '').trim();
    const role = document.getElementById('pma-s-role').value;
    const universityId = document.getElementById('pma-s-uni').value;
    const groupsRaw = (document.getElementById('pma-s-groups').value || '').trim();
    const assignedGroups = groupsRaw
      ? groupsRaw.split(',').map(x => x.trim()).filter(Boolean)
      : (role === 'teacher' ? [] : ['*']);

    if (!fullName || !login || !password) {
      return ui.toast('⚠️ Ism, login va parolni to‘liq kiriting!');
    }

    const store = A.getStore();
    const dup = store.staff.find(x => x.login.toLowerCase() === login.toLowerCase() && x.id !== staffId);
    if (dup) return ui.toast('⚠️ Bu login allaqachon band!');

    A.createSnapshot(staffId ? `Xodim tahrirlandi: ${fullName}` : `Yangi xodim: ${fullName}`);

    if (staffId) {
      const s = store.staff.find(x => x.id === staffId);
      if (s) {
        s.fullName = fullName; s.login = login; s.password = password;
        s.role = role; s.universityId = universityId; s.assignedGroups = assignedGroups;
      }
      A.logAudit('Xodim ma’lumoti yangilandi', `${fullName} (${A.ROLES_META[role].short})`);
    } else {
      store.staff.push({
        id: 'stf_' + Date.now().toString(36),
        universityId, fullName, login, password, role,
        assignedGroups, customPerms: {}, active: true,
        createdAt: new Date().toISOString()
      });
      A.logAudit('Yangi xodim qo‘shildi', `${fullName} (${A.ROLES_META[role].short})`);
    }

    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('✅ Xodim saqlandi!');
  }

  function toggleStaffActive(staffId) {
    const store = A.getStore();
    const s = store.staff.find(x => x.id === staffId);
    if (!s) return;
    s.active = s.active === false ? true : false;
    A.logAudit(s.active ? 'Xodim faollashtirildi' : 'Xodim bloklandi', s.fullName);
    A.saveStore();
    A.render();
  }

  function toggleStaffPerm(staffId, permKey, checked) {
    const store = A.getStore();
    const s = store.staff.find(x => x.id === staffId);
    if (!s) return;
    if (s.role === 'dept_head' && permKey === 'manage_pro_payments') {
      return ui.toast('🔒 Kafedra mudiriga PRO to‘lov huquqi berilmaydi!');
    }
    if (!s.customPerms) s.customPerms = {};
    s.customPerms[permKey] = !!checked;
    A.logAudit('Xodim huquqi o‘zgartirildi', `${s.fullName}: ${permKey} = ${checked ? 'YOQ' : 'O‘CH'}`);
    A.saveStore();
    A.render();
    ui.toast('🔑 Ruxsatnoma yangilandi');
  }

  function resetStaffPerms(staffId) {
    const store = A.getStore();
    const s = store.staff.find(x => x.id === staffId);
    if (!s) return;
    s.customPerms = {};
    A.logAudit('Xodim huquqlari standartga qaytarildi', s.fullName);
    A.saveStore();
    A.render();
    ui.toast('↺ Lavozimning standart huquqlari tiklandi');
  }

  /* --- 4. Faculty & Semester Grading Modals --- */
  function openFacultyModal(facId) {
    const store = A.getStore();
    const f = facId ? store.faculties.find(x => x.id === facId) : null;
    ui.openModal(f ? '✏️ Fakultetni tahrirlash' : '🎓 Yangi fakultet qo‘shish', `
      <div class="pma-field">
        <label>Fakultet nomi</label>
        <input type="text" id="pma-f-name" class="pma-input" value="${esc(f ? f.name : '')}" placeholder="Masalan: Farmatsiya yoki Tibbiy profilaktika">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Semestr NB limiti (soat)</label>
          <input type="number" id="pma-f-nb" class="pma-input" min="1" max="30" value="${f ? (f.nbLimit || 6) : 6}">
        </div>
        <div class="pma-field">
          <label>Minimal o‘tish bali</label>
          <input type="number" id="pma-f-pass" class="pma-input" min="30" max="90" value="${f ? (f.passScore || 60) : 60}">
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.saveFaculty('${f ? f.id : ''}')">💾 Saqlash</button>
      </div>
    `);
  }

  function saveFaculty(facId) {
    const name = (document.getElementById('pma-f-name').value || '').trim();
    const nbLimit = parseInt(document.getElementById('pma-f-nb').value, 10) || 6;
    const passScore = parseInt(document.getElementById('pma-f-pass').value, 10) || 60;
    if (!name) return ui.toast('⚠️ Fakultet nomini kiriting!');

    const store = A.getStore();
    A.createSnapshot(facId ? `Fakultet tahrirlandi: ${name}` : `Yangi fakultet: ${name}`);

    if (facId) {
      const f = store.faculties.find(x => x.id === facId);
      if (f) { f.name = name; f.nbLimit = nbLimit; f.passScore = passScore; }
      A.logAudit('Fakultet yangilandi', name);
    } else {
      const newId = 'fac_' + Date.now().toString(36);
      store.faculties.push({
        id: newId,
        universityId: store.activeUniversityId,
        name,
        nbLimit,
        passScore,
        semesters: [{
          semester: 1,
          label: '1-semestr',
          components: JSON.parse(JSON.stringify(GRADING_PRESETS[0].components))
        }]
      });
      activeFacultyId = newId;
      A.logAudit('Yangi fakultet qo‘shildi', name);
    }

    A.saveStore();
    syncFacultiesToProfile();
    ui.closeModal();
    A.render();
    ui.toast('✅ Fakultet saqlandi!');
  }

  function deleteFaculty(facId) {
    const store = A.getStore();
    const f = store.faculties.find(x => x.id === facId);
    if (!f) return;
    A.createSnapshot(`Fakultet o‘chirildi: ${f.name}`);
    store.faculties = store.faculties.filter(x => x.id !== facId);
    activeFacultyId = null;
    A.logAudit('Fakultet o‘chirildi', f.name);
    A.saveStore();
    syncFacultiesToProfile();
    A.render();
    ui.toast('🗑️ Fakultet o‘chirildi');
  }

  function openSemesterModal(facId, semIdx) {
    const store = A.getStore();
    const f = store.faculties.find(x => x.id === facId);
    if (!f) return;
    const existing = semIdx >= 0 ? f.semesters[semIdx] : null;
    editingSemState = {
      facId,
      semIdx,
      semester: existing ? existing.semester : (f.semesters.length + 1),
      label: existing ? existing.label : `${f.semesters.length + 1}-semestr`,
      components: existing
        ? JSON.parse(JSON.stringify(existing.components))
        : JSON.parse(JSON.stringify(GRADING_PRESETS[0].components))
    };
    renderSemesterModal();
  }

  function renderSemesterModal() {
    const st = editingSemState;
    if (!st) return;
    const totalW = st.components.reduce((a, c) => a + Number(c.weight || 0), 0);

    const presetsHtml = GRADING_PRESETS.map((p, idx) =>
      `<button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.org.applyGradingPreset(${idx})">${esc(p.label)}</button>`
    ).join('');

    const rowsHtml = st.components.map((c, idx) => `
      <div class="pma-list-item" style="padding:9px 10px;">
        <input type="color" value="${esc(c.color || '#2563EB')}" style="width:32px; height:32px; border:none; background:none; cursor:pointer;"
               onchange="PM_ADMIN.org.updateComp(${idx}, 'color', this.value)">
        <input type="text" class="pma-input" style="flex:2; min-width:130px;" value="${esc(c.name)}" placeholder="Nazorat nomi"
               oninput="PM_ADMIN.org.updateComp(${idx}, 'name', this.value)">
        <input type="number" class="pma-input" style="width:78px;" min="1" max="100" value="${Number(c.weight || 0)}"
               oninput="PM_ADMIN.org.updateComp(${idx}, 'weight', Number(this.value))">
        <span style="font-weight:900; font-size:12px;">%</span>
        ${st.components.length > 1
          ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.org.removeComp(${idx})">✕</button>`
          : ''}
      </div>
    `).join('');

    ui.openModal('📊 Dinamik baholash foizlarini sozlash', `
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Semestr raqami</label>
          <input type="number" class="pma-input" min="1" max="12" value="${st.semester}"
                 oninput="PM_ADMIN.org.updateSemMeta('semester', Number(this.value))">
        </div>
        <div class="pma-field">
          <label>Semestr nomi</label>
          <input type="text" class="pma-input" value="${esc(st.label)}"
                 oninput="PM_ADMIN.org.updateSemMeta('label', this.value)">
        </div>
      </div>

      <div class="pma-field">
        <label>Tezkor andozalar</label>
        <div class="pma-actions">${presetsHtml}</div>
      </div>

      <div class="pma-field">
        <label>
          <span>Baholash komponentlari</span>
          <span id="pma-sem-total" class="pma-status ${totalW === 100 ? 'approved' : 'rejected'}">Jami: ${totalW}%</span>
        </label>
        ${rowsHtml}
        <button type="button" class="pma-btn sm ghost block" style="margin-top:8px;" onclick="PM_ADMIN.org.addComp()">➕ Yangi qism qo‘shish (masalan: Mustaqil ish)</button>
      </div>

      <div class="pma-actions" style="justify-content:flex-end; margin-top:14px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.org.saveSemester()">💾 Qoidani saqlash</button>
      </div>
    `);
  }

  function saveSemester() {
    const st = editingSemState;
    if (!st) return;
    const totalW = st.components.reduce((a, c) => a + Number(c.weight || 0), 0);
    if (totalW !== 100) {
      return ui.toast(`⚠️ Barcha foizlar yig‘indisi aynan 100% bo‘lishi kerak! Hozir: ${totalW}%`);
    }
    const store = A.getStore();
    const f = store.faculties.find(x => x.id === st.facId);
    if (!f) return;

    A.createSnapshot(`Baholash qoidasi yangilandi: ${f.name} (${st.label})`);
    const clean = {
      semester: st.semester || 1,
      label: (st.label || `${st.semester}-semestr`).trim(),
      components: st.components.map((c, i) => ({
        id: c.id || ('c_' + Date.now().toString(36) + '_' + i),
        name: (c.name || `Qism ${i + 1}`).trim(),
        weight: Number(c.weight || 0),
        color: c.color || '#2563EB'
      }))
    };

    if (st.semIdx >= 0) f.semesters[st.semIdx] = clean;
    else f.semesters.push(clean);

    A.logAudit('Dinamik baholash foizlari saqlandi', `${f.name} — ${clean.label}`);
    A.saveStore();
    syncFacultiesToProfile();
    editingSemState = null;
    ui.closeModal();
    A.render();
    ui.toast('✅ Baholash qoidalari saqlandi va PM_PROFILE ga ulandi!');
  }

  function deleteSemester(facId, semIdx) {
    const store = A.getStore();
    const f = store.faculties.find(x => x.id === facId);
    if (!f || !f.semesters || f.semesters.length <= 1) return;
    A.createSnapshot(`Semestr o‘chirildi: ${f.name}`);
    f.semesters.splice(semIdx, 1);
    A.saveStore();
    syncFacultiesToProfile();
    A.render();
    ui.toast('🗑️ Semestr o‘chirildi');
  }

  /* ==================== PUBLIC NAMESPACE ON PM_ADMIN.org ==================== */
  A.org = {
    setSubTab: (t) => { orgSubTab = t; A.render(); },
    onStaffSearch: (v) => { staffSearch = v; A.render(); },
    onStaffRoleFilter: (v) => { staffRoleFilter = v; A.render(); },
    selectPermStaff: (id) => { selectedPermStaffId = id; A.render(); },
    jumpToPerms: (id) => { selectedPermStaffId = id; orgSubTab = 'perms'; A.render(); },
    selectFaculty: (id) => { activeFacultyId = id; A.render(); },

    openUniversityModal,
    saveUniversity,
    switchUniversity,
    toggleUniversityStatus,
    openAppointModal,
    saveAppoint,

    openStaffModal,
    saveStaff,
    toggleStaffActive,
    toggleStaffPerm,
    resetStaffPerms,

    openFacultyModal,
    saveFaculty,
    deleteFaculty,
    openSemesterModal,
    saveSemester,
    deleteSemester,
    updateSemMeta: (k, v) => { if (editingSemState) editingSemState[k] = v; },
    updateComp: (idx, k, v) => {
      if (!editingSemState || !editingSemState.components[idx]) return;
      editingSemState.components[idx][k] = v;
      if (k === 'weight') {
        const tot = editingSemState.components.reduce((a, c) => a + Number(c.weight || 0), 0);
        const badge = document.getElementById('pma-sem-total');
        if (badge) {
          badge.textContent = `Jami: ${tot}%`;
          badge.className = `pma-status ${tot === 100 ? 'approved' : 'rejected'}`;
        }
      }
    },
    addComp: () => {
      if (!editingSemState) return;
      const palette = ['#06B6D4', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
      editingSemState.components.push({
        id: 'c_' + Date.now().toString(36),
        name: 'Mustaqil ish',
        weight: 10,
        color: palette[editingSemState.components.length % palette.length]
      });
      renderSemesterModal();
    },
    removeComp: (idx) => {
      if (!editingSemState || editingSemState.components.length <= 1) return;
      editingSemState.components.splice(idx, 1);
      renderSemesterModal();
    },
    applyGradingPreset: (idx) => {
      if (!editingSemState || !GRADING_PRESETS[idx]) return;
      editingSemState.components = JSON.parse(JSON.stringify(GRADING_PRESETS[idx].components));
      renderSemesterModal();
    },
    forceSyncGrading: () => {
      syncFacultiesToProfile();
      ui.toast('⚡ Fakultet va baholash foizlari PM_PROFILE bilan sinxronlandi!');
    },
    getFacultyGrading
  };

  // Expose helper directly on PM_ADMIN for PM_PROFILE easy lookup
  A.getFacultyGrading = getFacultyGrading;

  // Initial sync on load
  setTimeout(syncFacultiesToProfile, 150);
})(window);
