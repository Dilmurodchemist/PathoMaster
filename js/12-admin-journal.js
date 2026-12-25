/* ==========================================================================
   PathoMaster v3.0 — Phase 10.4: Teacher Journal (NB & Grades), Group Extras,
                                   Supervisor Moderation, Group Requests &
                                   Core Content (Oddiy/PRO) Bridge
   File path: js/12-admin-journal.js
   Depends on: js/12-admin-core.js (window.PM_ADMIN)
   Integrates with: PM_PROFILE, PM_TOPICS, PM_QUIZ, PM_ATLAS_3D, PM_MICRO_LAB,
                    PM_VIDEO_LIB, PM_HOME, PM_CHAT_AI, PM_STATE, PM_AUTH, PM_DB
   ========================================================================== */
(function (global) {
  'use strict';

  if (!global.PM_ADMIN) {
    console.error('[PM_ADMIN 10.4] PM_ADMIN core topilmadi! Avval js/12-admin-core.js ni ulang.');
    return;
  }

  const A = global.PM_ADMIN;
  const ui = A.ui;
  const esc = ui.escapeHtml;

  /* ==================== LOCAL UI STATE ==================== */
  let journalSubTab = 'grades'; // 'grades' | 'extras' | 'requests' | 'moderation'
  let contentSubTab = 'hub';    // 'hub' | 'news' | 'approvals'
  let studentSearch = '';
  let groupFilter = 'all';
  let extraGroupFilter = 'all';
  let extraTypeFilter = 'all';
  let reqFilter = 'pending';
  let modSearch = '';
  let extraAttachment = { name: '', data: '' };

  /* ==================== ENSURE EXTENDED STORE FIELDS ==================== */
  function ensureJournalStore(store) {
    let dirty = false;
    const now = new Date().toISOString();

    if (!Array.isArray(store.teacherExtras)) {
      store.teacherExtras = [];
      dirty = true;
    }
    if (!Array.isArray(store.groupRequests)) {
      store.groupRequests = [];
      dirty = true;
    }
    if (!Array.isArray(store.chatReports)) {
      store.chatReports = [
        {
          id: 'crep_demo_1',
          universityId: store.activeUniversityId || 'uni_samdtu',
          room: 'Umumiy talabalar muhokamasi',
          messageId: 'gl_demo_spam',
          senderId: 'stu_jasur',
          senderNick: 'Stom_Jasur',
          text: 'Kimda tayyor test javoblari bor, pulga olaman...',
          reason: 'Imtihon qoidalarini buzuvchi xabar',
          status: 'open',
          createdAt: now
        }
      ];
      dirty = true;
    }
    if (!Array.isArray(store.newsItems)) {
      store.newsItems = [
        {
          id: 'news_1',
          universityId: store.activeUniversityId || 'uni_samdtu',
          tag: '📢 KAFEDRA E’LONI',
          title: '1-Oraliq nazorat jadvali tasdiqlandi',
          desc: '2-kurs talabalari uchun 1–5 mavzular bo‘yicha oraliq nazorat testlari kelasi hafta boshlanadi.',
          gradient: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #06B6D4 100%)',
          tier: 'all',
          published: true,
          createdAt: now
        },
        {
          id: 'news_2',
          universityId: store.activeUniversityId || 'uni_samdtu',
          tag: '🔬 3D ATLAS',
          title: 'Sog‘lom vs Patologiya 3D taqqoslash ochildi',
          desc: 'Endi jigar steatozi va miokard infarktini 3D kesmada yonma-yon solishtirishingiz mumkin.',
          gradient: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 60%, #EC4899 100%)',
          tier: 'pro',
          published: true,
          createdAt: now
        }
      ];
      dirty = true;
    }
    if (!Array.isArray(store.contentQueue)) {
      store.contentQueue = [
        {
          id: 'cq_1',
          universityId: store.activeUniversityId || 'uni_samdtu',
          module: 'topics',
          title: '2-mavzu: Nekroz va Apoptoz (Kengaytirilgan konspekt)',
          tier: 'pro',
          author: 'Yordamchi Kontent Admin',
          status: 'pending', // 'draft' | 'pending' | 'published'
          createdAt: now
        },
        {
          id: 'cq_2',
          universityId: store.activeUniversityId || 'uni_samdtu',
          module: 'atlas3d',
          title: '3D Model: O‘pka sil granulemasi (.glb)',
          tier: 'free',
          author: 'Boshqaruvchi Kontent Admin',
          status: 'published',
          createdAt: now
        }
      ];
      dirty = true;
    }
    if (dirty) A.saveStore(false);
    return store;
  }

  /* ==================== HELPERS ==================== */
  function canSeeAllGroups(actor) {
    if (!actor) return false;
    return actor.role === 'super_admin' ||
           actor.role === 'enhanced_admin' ||
           actor.role === 'dept_head' ||
           actor.role === 'supervisor_admin' ||
           A.hasPerm('monitor_all_journals', actor) ||
           (Array.isArray(actor.assignedGroups) && actor.assignedGroups.includes('*'));
  }

  function getAllowedGroups(store, actor) {
    const uniStudents = (store.students || []).filter(s =>
      !s.universityId || s.universityId === store.activeUniversityId
    );
    const allGroups = Array.from(new Set(uniStudents.map(s => String(s.groupNum || '')).filter(Boolean))).sort();

    if (canSeeAllGroups(actor)) {
      return allGroups;
    }
    const assigned = (actor.assignedGroups || []).map(g => String(g).trim()).filter(Boolean);
    return assigned.length ? assigned : [];
  }

  function getScopedStudents(store, actor) {
    const uniId = store.activeUniversityId;
    const all = (store.students || []).filter(s => !s.universityId || s.universityId === uniId);
    if (canSeeAllGroups(actor)) return all;
    const assigned = (actor.assignedGroups || []).map(g => String(g).trim());
    return all.filter(s => assigned.includes(String(s.groupNum || '').trim()));
  }

  function getGradingForStudent(student) {
    if (typeof A.getFacultyGrading === 'function') {
      return A.getFacultyGrading(student.facultyId || student.facultyName, student.semester || 1);
    }
    return {
      facultyName: student.facultyName || 'Stomatologiya',
      nbLimit: 6,
      passScore: 60,
      semester: 1,
      components: [
        { id: 'c_cur', name: 'Joriy nazorat', weight: 70, color: '#10B981' },
        { id: 'c_fin', name: 'Yakuniy nazorat', weight: 30, color: '#F59E0B' }
      ]
    };
  }

  function calcStudentWeightedTotal(student) {
    const rule = getGradingForStudent(student);
    const grades = student.grades || {};
    let total = 0;
    (rule.components || []).forEach(c => {
      const val = Number(grades[c.id] != null ? grades[c.id] : 0);
      total += (val * Number(c.weight || 0)) / 100;
    });
    return { total: +total.toFixed(1), rule };
  }

  function getTopicTitleOptions() {
    if (global.PM_TOPICS && typeof global.PM_TOPICS.getTopics === 'function') {
      try {
        const list = global.PM_TOPICS.getTopics();
        if (Array.isArray(list) && list.length) {
          return list.map((t, i) => t.title || `${i + 1}-mavzu`);
        }
      } catch (e) {}
    }
    return [
      '1-mavzu: Distrofiya',
      '2-mavzu: Nekroz va Apoptoz',
      '3-mavzu: Yallig‘lanish',
      '4-mavzu: Tromboz va Emboliya',
      '5-mavzu: O‘smalar',
      'Umumiy fan / Mustaqil ish'
    ];
  }

  function syncStudentUpdatesToApp(student) {
    const appUser = (global.PM_STATE && global.PM_STATE.user) ||
                    (global.PM_AUTH && typeof global.PM_AUTH.getUser === 'function' && global.PM_AUTH.getUser()) ||
                    null;
    if (appUser && student && (
      appUser.id === student.id ||
      (appUser.nick && student.nick && appUser.nick.toLowerCase() === student.nick.toLowerCase())
    )) {
      appUser.course = student.course;
      appUser.groupNum = student.groupNum;
      appUser.group = student.groupNum;
      appUser.nbCount = student.nbCount;
      appUser.grades = Object.assign({}, student.grades || {});
      appUser.mutedChat = !!student.mutedChat;
      appUser.blocked = !!student.blocked;
      if (global.PM_AUTH && typeof global.PM_AUTH.saveUser === 'function') {
        try { global.PM_AUTH.saveUser(appUser); } catch (e) {}
      }
      A.emitEvent('pm:userChanged', { user: appUser });
    }
    A.emitEvent('pm:gradesUpdated', { student });
    A.emitEvent('pm:attendanceUpdated', { student });
    if (global.PM_PROFILE && typeof global.PM_PROFILE.refresh === 'function') {
      try { global.PM_PROFILE.refresh(); } catch (e) {}
    }
  }

  function syncNewsToHome(store) {
    const items = (store.newsItems || []).filter(n =>
      n.published && (!n.universityId || n.universityId === store.activeUniversityId)
    );
    if (global.PM_HOME && typeof global.PM_HOME.setNews === 'function') {
      try { global.PM_HOME.setNews(items); } catch (e) {}
    }
    A.emitEvent('pm:newsChanged', { news: items });
  }

  /* ==================== SECTION 1: JOURNAL, EXTRAS, GROUP REQUESTS & MODERATION ==================== */
  A.registerSection({
    id: 'journal',
    order: 30,
    group: 'O‘quv jarayoni',
    icon: '📒',
    label: 'Jurnal va Nazorat',
    perms: ['manage_own_groups', 'monitor_all_journals', 'approve_group_requests', 'moderate_chat'],
    badge: function (store, actor) {
      ensureJournalStore(store);
      let cnt = 0;
      if (A.hasPerm('approve_group_requests', actor)) {
        cnt += (store.groupRequests || []).filter(r => r.status === 'pending').length;
      }
      if (A.hasPerm('moderate_chat', actor)) {
        cnt += (store.chatReports || []).filter(r => r.status === 'open').length;
      }
      return cnt;
    },
    render: function (host, store, actor) {
      ensureJournalStore(store);

      const canJournal = A.hasPerm('manage_own_groups', actor) || A.hasPerm('monitor_all_journals', actor);
      const canExtras = A.hasPerm('manage_own_groups', actor) || A.hasPerm('monitor_all_journals', actor) || A.hasPerm('manage_core_content', actor);
      const canGroupReq = A.hasPerm('approve_group_requests', actor);
      const canMod = A.hasPerm('moderate_chat', actor);

      const pendGrp = (store.groupRequests || []).filter(r => r.status === 'pending').length;
      const openRep = (store.chatReports || []).filter(r => r.status === 'open').length;

      const tabs = [];
      if (canJournal) tabs.push({ id: 'grades', label: '📒 Davomat (NB) va Baholar' });
      if (canExtras) tabs.push({ id: 'extras', label: '📎 Qo‘shimcha material / Mustaqil ish' });
      if (canGroupReq) tabs.push({ id: 'requests', label: `📩 Guruh so‘rovlari${pendGrp ? ` (${pendGrp})` : ''}` });
      if (canMod) tabs.push({ id: 'moderation', label: `🛡️ Chat moderatsiyasi${openRep ? ` (${openRep})` : ''}` });

      if (!tabs.some(t => t.id === journalSubTab)) {
        journalSubTab = tabs[0] ? tabs[0].id : 'grades';
      }

      const tabBar = `
        <div class="pma-toolbar" style="margin-bottom:14px;">
          ${tabs.map(t => `
            <button type="button" class="pma-btn ${journalSubTab === t.id ? 'primary' : 'ghost'}"
                    onclick="PM_ADMIN.journal.setSubTab('${t.id}')">${t.label}</button>
          `).join('')}
        </div>
      `;

      let body = '';
      if (journalSubTab === 'extras' && canExtras) body = renderExtrasTab(store, actor);
      else if (journalSubTab === 'requests' && canGroupReq) body = renderGroupRequestsTab(store, actor);
      else if (journalSubTab === 'moderation' && canMod) body = renderModerationTab(store, actor);
      else body = renderGradesTab(store, actor);

      host.innerHTML = tabBar + body;
    }
  });

  /* ----- SUBTAB 1: ATTENDANCE (NB) & DYNAMIC GRADES JOURNAL ----- */
  function renderGradesTab(store, actor) {
    const allowedGroups = getAllowedGroups(store, actor);
    const scopedStudents = getScopedStudents(store, actor);
    const q = studentSearch.trim().toLowerCase();

    const filtered = scopedStudents.filter(s => {
      const grpOk = groupFilter === 'all' || String(s.groupNum) === String(groupFilter);
      const qOk = !q || (s.fullName + ' ' + s.nick + ' ' + s.groupNum + ' ' + (s.facultyName || '')).toLowerCase().includes(q);
      return grpOk && qOk;
    });

    const isLimitedTeacher = !canSeeAllGroups(actor);
    const scopeNotice = isLimitedTeacher
      ? `<div class="pma-list-item" style="margin-bottom:12px; border-color:rgba(37,99,235,0.35);">
           <div class="pma-list-meta">
             <b>👨‍⚕️ O‘qituvchi jurnali — Biriktirilgan guruhlar: ${esc(allowedGroups.join(', ') || 'Yo‘q')}</b>
             <small>Siz faqat o‘zingizga biriktirilgan guruh talabalari uchun davomat (NB), baho va qo‘shimcha material kirita olasiz.</small>
           </div>
         </div>`
      : '';

    const groupOpts = `<option value="all">Barcha guruhlar (${scopedStudents.length})</option>` +
      allowedGroups.map(g => `<option value="${esc(g)}" ${String(groupFilter) === String(g) ? 'selected' : ''}>${esc(g)}-guruh</option>`).join('');

    const rows = filtered.map(s => {
      const { total, rule } = calcStudentWeightedTotal(s);
      const nb = Number(s.nbCount || 0);
      const nbLimit = Number(rule.nbLimit || 6);
      const nbCls = nb >= nbLimit ? 'rejected' : (nb >= Math.ceil(nbLimit / 2) ? 'pending' : 'approved');
      const scoreCls = total >= 86 ? 'approved' : (total >= (rule.passScore || 60) ? 'info' : 'rejected');

      const compSummary = (rule.components || []).map(c => {
        const val = (s.grades && s.grades[c.id] != null) ? s.grades[c.id] : 0;
        return `<span style="margin-right:8px;">${esc(c.name)} (${c.weight}%): <b>${val}</b></span>`;
      }).join('');

      return `
        <tr>
          <td>
            <b>${esc(s.fullName)}</b>
            <div style="font-size:11px; color:var(--pma-muted);">@${esc(s.nick)} • ${esc(s.facultyName || rule.facultyName)} • ${esc(s.course)}-kurs, ${esc(s.groupNum)}-guruh</div>
          </td>
          <td>
            <div class="pma-actions">
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.stepNb('${s.id}', -1)" title="NB kamaytirish">−</button>
              <span class="pma-status ${nbCls}">${nb} / ${nbLimit} NB</span>
              <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.stepNb('${s.id}', 1)" title="NB qo‘shish">+NB</button>
            </div>
          </td>
          <td>
            <div style="font-size:11.5px; line-height:1.45;">${compSummary}</div>
          </td>
          <td>
            <span class="pma-status ${scoreCls}">${total} ball</span>
          </td>
          <td>
            <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.journal.openGradeModal('${s.id}')">✏️ Baholash</button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>📒 Elektron Jurnal — Davomat (NB) va Baholar</h3>
            <div class="pma-card-sub">Har bir talabaning yakuniy bali uning fakulteti uchun belgilangan dinamik foizlarga (70/30, 50/20/30...) qarab hisoblanadi.</div>
          </div>
          ${canSeeAllGroups(actor)
            ? `<button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.journal.openAddStudentModal()">➕ Talaba qo‘shish</button>`
            : ''}
        </div>
        ${scopeNotice}
        <div class="pma-toolbar">
          <input type="text" class="pma-input" placeholder="Talaba F.I.Sh, nikneym yoki guruh..." value="${esc(studentSearch)}"
                 oninput="PM_ADMIN.journal.onStudentSearch(this.value)">
          <select class="pma-select" style="width:auto; min-width:165px;" onchange="PM_ADMIN.journal.onGroupFilter(this.value)">
            ${groupOpts}
          </select>
        </div>

        <div class="pma-table-wrap">
          <table class="pma-table">
            <thead>
              <tr>
                <th>Talaba (Asl ism)</th>
                <th>Davomat (NB)</th>
                <th>Komponent baholari</th>
                <th>Yakuniy</th>
                <th>Amal</th>
              </tr>
            </thead>
            <tbody>
              ${rows || `<tr><td colspan="5" style="text-align:center; padding:22px; color:var(--pma-muted);">Biriktirilgan guruhlarda talaba topilmadi.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ----- SUBTAB 2: TEACHER EXTRAS & INDEPENDENT WORK (GROUP-SCOPED) ----- */
  function renderExtrasTab(store, actor) {
    const allowedGroups = getAllowedGroups(store, actor);
    const seeAll = canSeeAllGroups(actor);
    const list = (store.teacherExtras || []).filter(item => {
      if (item.universityId && item.universityId !== store.activeUniversityId) return false;
      if (!seeAll && !allowedGroups.includes(String(item.groupNum))) return false;
      if (extraGroupFilter !== 'all' && String(item.groupNum) !== String(extraGroupFilter)) return false;
      if (extraTypeFilter !== 'all' && item.type !== extraTypeFilter) return false;
      return true;
    });

    const typeLabels = {
      qoshimcha: { lbl: '📚 Qo‘shimcha material', cls: 'info' },
      mustaqil_ish: { lbl: '📝 Mustaqil ish', cls: 'pending' },
      slayd_jadval: { lbl: '📊 Slayd / Jadval', cls: 'approved' },
      topshiriq: { lbl: '🎯 Uyga vazifa', cls: 'pro' }
    };

    const cards = list.map(item => {
      const tMeta = typeLabels[item.type] || typeLabels.qoshimcha;
      const canDel = seeAll || item.teacherId === actor.id;
      return `
        <div class="pma-list-item">
          <div class="pma-list-meta">
            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:4px;">
              <span class="pma-status ${tMeta.cls}">${tMeta.lbl}</span>
              <span class="pma-status info">${esc(item.groupNum)}-guruh</span>
              <small style="margin:0;">${esc(item.topicTitle || 'Umumiy')}</small>
            </div>
            <b>${esc(item.title)}</b>
            <small>${esc(item.content)}</small>
            <small style="margin-top:4px;">👨‍⚕️ ${esc(item.teacherName)} • ${ui.formatDate(item.createdAt)}${item.fileName ? ' • 📎 ' + esc(item.fileName) : ''}</small>
          </div>
          <div class="pma-actions">
            ${item.fileData ? `<button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.downloadExtraFile('${item.id}')">📥 Fayl</button>` : ''}
            ${canDel ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.deleteExtra('${item.id}')">🗑️</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const grpOpts = `<option value="all">Barcha ruxsatli guruhlar</option>` +
      allowedGroups.map(g => `<option value="${esc(g)}" ${String(extraGroupFilter) === String(g) ? 'selected' : ''}>${esc(g)}-guruh</option>`).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>📎 Guruhlar uchun Qo‘shimcha Material va Mustaqil ish</h3>
            <div class="pma-card-sub">Asosiy darslik hamma uchun bir xil ko‘rinadi; bu yerda yuklangan materiallar faqat tanlangan guruh talabalariga «👨‍⚕️ Ustoz qo‘shimchasi» sifatida ko‘rinadi.</div>
          </div>
          <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.openExtraModal()">➕ Material / Mustaqil ish qo‘shish</button>
        </div>

        <div class="pma-toolbar">
          <select class="pma-select" style="width:auto; min-width:165px;" onchange="PM_ADMIN.journal.onExtraGroupFilter(this.value)">${grpOpts}</select>
          <select class="pma-select" style="width:auto; min-width:170px;" onchange="PM_ADMIN.journal.onExtraTypeFilter(this.value)">
            <option value="all" ${extraTypeFilter === 'all' ? 'selected' : ''}>Barcha turlar</option>
            <option value="qoshimcha" ${extraTypeFilter === 'qoshimcha' ? 'selected' : ''}>📚 Qo‘shimcha material</option>
            <option value="mustaqil_ish" ${extraTypeFilter === 'mustaqil_ish' ? 'selected' : ''}>📝 Mustaqil ish</option>
            <option value="slayd_jadval" ${extraTypeFilter === 'slayd_jadval' ? 'selected' : ''}>📊 Slayd / Jadval</option>
            <option value="topshiriq" ${extraTypeFilter === 'topshiriq' ? 'selected' : ''}>🎯 Uyga vazifa</option>
          </select>
        </div>

        ${cards || `<div class="pma-empty">Tanlangan guruh uchun qo‘shimcha materiallar hali yuklanmagan.</div>`}
      </div>
    `;
  }

  /* ----- SUBTAB 3: COURSE / GROUP CHANGE REQUESTS (SUPERVISOR ADMIN) ----- */
  function renderGroupRequestsTab(store) {
    const all = (store.groupRequests || []).slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const filtered = all.filter(r => reqFilter === 'all' || r.status === reqFilter);

    const cntP = all.filter(r => r.status === 'pending').length;
    const cntA = all.filter(r => r.status === 'approved').length;
    const cntR = all.filter(r => r.status === 'rejected').length;

    const listHtml = filtered.map(r => `
      <div class="pma-list-item" style="border-color:${r.status === 'pending' ? 'rgba(245,158,11,0.45)' : 'var(--pma-border)'};">
        <div class="pma-list-meta">
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:3px;">
            <b>${esc(r.studentName)} (@${esc(r.studentNick)})</b>
            <span class="pma-status ${r.status === 'approved' ? 'approved' : (r.status === 'rejected' ? 'rejected' : 'pending')}">
              ${r.status === 'approved' ? '✓ Tasdiqlangan' : (r.status === 'rejected' ? '✕ Rad etilgan' : '⏳ Kutilmoqda')}
            </span>
          </div>
          <small>
            🔄 <b>${esc(r.fromCourse)}-kurs, ${esc(r.fromGroup)}-guruh</b> → <b style="color:var(--pma-primary);">${esc(r.toCourse)}-kurs, ${esc(r.toGroup)}-guruh</b>
          </small>
          <small>💬 Izoh: ${esc(r.reason || '—')} • ${ui.formatDate(r.createdAt)}</small>
        </div>
        <div class="pma-actions">
          ${r.status === 'pending' ? `
            <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.rejectGroupReq('${r.id}')">✕ Rad etish</button>
            <button type="button" class="pma-btn sm success" onclick="PM_ADMIN.journal.approveGroupReq('${r.id}')">✓ Tasdiqlash</button>
          ` : `<small style="color:var(--pma-muted);">${esc(r.reviewedBy || '')}</small>`}
        </div>
      </div>
    `).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>📩 Kurs va Guruh O‘zgartirish So‘rovlari</h3>
            <div class="pma-card-sub">Nazoratchi Admin va yuqori adminlar tasdiqlashi bilan talabaning guruhi hamda guruh chati avtomatik yangilanadi.</div>
          </div>
        </div>
        <div class="pma-toolbar">
          <button type="button" class="pma-btn sm ${reqFilter === 'pending' ? 'gold' : 'ghost'}" onclick="PM_ADMIN.journal.setReqFilter('pending')">⏳ Kutilmoqda (${cntP})</button>
          <button type="button" class="pma-btn sm ${reqFilter === 'approved' ? 'success' : 'ghost'}" onclick="PM_ADMIN.journal.setReqFilter('approved')">✓ Tasdiqlangan (${cntA})</button>
          <button type="button" class="pma-btn sm ${reqFilter === 'rejected' ? 'danger' : 'ghost'}" onclick="PM_ADMIN.journal.setReqFilter('rejected')">✕ Rad etilgan (${cntR})</button>
          <button type="button" class="pma-btn sm ${reqFilter === 'all' ? 'primary' : 'ghost'}" onclick="PM_ADMIN.journal.setReqFilter('all')">Barchasi (${all.length})</button>
        </div>
        ${listHtml || `<div class="pma-empty">So‘rovlar mavjud emas.</div>`}
      </div>
    `;
  }

  /* ----- SUBTAB 4: CHAT MODERATION (SUPERVISOR & ENHANCED ADMIN) ----- */
  function renderModerationTab(store) {
    const reports = (store.chatReports || []).filter(r => r.status === 'open');
    const q = modSearch.trim().toLowerCase();
    const students = (store.students || []).filter(s =>
      !q || (s.fullName + ' ' + s.nick + ' ' + s.groupNum).toLowerCase().includes(q)
    );

    const reportsHtml = reports.map(r => `
      <div class="pma-list-item" style="border-color:rgba(239,68,68,0.4);">
        <div class="pma-list-meta">
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span class="pma-status rejected">🚩 Shikoyat</span>
            <b>@${esc(r.senderNick)}</b>
            <small style="margin:0;">• ${esc(r.room)}</small>
          </div>
          <small style="color:var(--pma-text); margin-top:4px;">«${esc(r.text)}»</small>
          <small>Sabab: ${esc(r.reason)} • ${ui.formatDate(r.createdAt)}</small>
        </div>
        <div class="pma-actions">
          <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.handleReport('${r.id}', 'delete_mute')">🗑️ O‘chir + Mute</button>
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.handleReport('${r.id}', 'dismiss')">Yopish</button>
        </div>
      </div>
    `).join('');

    const stuRows = students.map(s => `
      <tr>
        <td>
          <b>${esc(s.fullName)}</b>
          <div style="font-size:11px; color:var(--pma-muted);">@${esc(s.nick)} • ${esc(s.groupNum)}-guruh</div>
        </td>
        <td>
          ${s.blocked
            ? `<span class="pma-status blocked">🚫 Bloklangan</span>`
            : (s.mutedChat ? `<span class="pma-status pending">🔇 Chat yopiq</span>` : `<span class="pma-status active">✓ Faol</span>`)}
        </td>
        <td>
          <div class="pma-actions">
            <button type="button" class="pma-btn sm ${s.mutedChat ? 'success' : 'ghost'}" onclick="PM_ADMIN.journal.toggleStudentMute('${s.id}')">
              ${s.mutedChat ? '🔊 Chatni ochish' : '🔇 Mute'}
            </button>
            <button type="button" class="pma-btn sm ${s.blocked ? 'primary' : 'danger'}" onclick="PM_ADMIN.journal.toggleStudentBlock('${s.id}')">
              ${s.blocked ? '🔓 Blokdan ochish' : '🚫 Bloklash'}
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    return `
      <div class="pma-grid-2">
        <div class="pma-card">
          <div class="pma-card-head">
            <h4>🚩 Chat shikoyatlari va moderatsiya (${reports.length})</h4>
          </div>
          ${reportsHtml || `<div class="pma-empty">✅ Hozircha ko‘rib chiqiladigan chat shikoyatlari yo‘q.</div>`}
        </div>

        <div class="pma-card">
          <div class="pma-card-head">
            <h4>📢 Kafedra rasmiy kanaliga e’lon yuborish</h4>
          </div>
          <div class="pma-field">
            <label>E’lon matni</label>
            <textarea id="pma-ch-broadcast" class="pma-textarea" placeholder="Masalan: Ertaga soat 14:00 da 304-xonada qayta topshirish bo‘ladi..."></textarea>
          </div>
          <button type="button" class="pma-btn primary block" onclick="PM_ADMIN.journal.broadcastToChannel()">📤 Rasmiy kanalga joylash</button>
        </div>
      </div>

      <div class="pma-card">
        <div class="pma-card-head">
          <h4>👥 Foydalanuvchilar chat nazorati</h4>
        </div>
        <div class="pma-toolbar">
          <input type="text" class="pma-input" placeholder="Nikneym, ism yoki guruh bo‘yicha qidirish..." value="${esc(modSearch)}"
                 oninput="PM_ADMIN.journal.onModSearch(this.value)">
        </div>
        <div class="pma-table-wrap">
          <table class="pma-table">
            <thead>
              <tr><th>Talaba</th><th>Chat holati</th><th>Moderatsiya</th></tr>
            </thead>
            <tbody>${stuRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ==================== SECTION 2: CORE CONTENT (ODDIY / PRO) & NEWS HUB ==================== */
  A.registerSection({
    id: 'content_hub',
    order: 25,
    group: 'Kontent va Darslar',
    icon: '📚',
    label: 'Kontent (Oddiy/PRO)',
    perms: ['manage_core_content'],
    badge: function (store) {
      ensureJournalStore(store);
      return (store.contentQueue || []).filter(c => c.status === 'pending').length;
    },
    render: function (host, store) {
      ensureJournalStore(store);
      const pendCnt = (store.contentQueue || []).filter(c => c.status === 'pending').length;

      const tabsHtml = `
        <div class="pma-toolbar" style="margin-bottom:14px;">
          <button type="button" class="pma-btn ${contentSubTab === 'hub' ? 'primary' : 'ghost'}" onclick="PM_ADMIN.journal.setContentTab('hub')">🧩 Modullar & Oddiy/PRO</button>
          <button type="button" class="pma-btn ${contentSubTab === 'news' ? 'primary' : 'ghost'}" onclick="PM_ADMIN.journal.setContentTab('news')">📢 Kafedra yangiliklari (${(store.newsItems || []).length})</button>
          <button type="button" class="pma-btn ${contentSubTab === 'approvals' ? 'primary' : 'ghost'}" onclick="PM_ADMIN.journal.setContentTab('approvals')">✅ Tasdiqlash navbati${pendCnt ? ` (${pendCnt})` : ''}</button>
        </div>
      `;

      let body = '';
      if (contentSubTab === 'news') body = renderNewsManagerTab(store);
      else if (contentSubTab === 'approvals') body = renderApprovalsTab(store);
      else body = renderContentHubTab();

      host.innerHTML = tabsHtml + body;
    }
  });

  function renderContentHubTab() {
    const modules = [
      { id: 'topics', ico: '📚', bg: 'rgba(37,99,235,0.14)', title: 'Mavzular & Smart Copy', desc: 'Yangi mavzu, rasm, jadval, vaziyatli masala, AI avto-to‘ldirish va Oddiy/PRO ajratish.', ready: !!global.PM_TOPICS },
      { id: 'quiz', ico: '📝', bg: 'rgba(239,68,68,0.13)', title: 'Test banki & Imtihon', desc: 'Savollar banki, Word/JSON import, 70%/80%+ qoidalari va imtihon AI qulfi.', ready: !!global.PM_QUIZ },
      { id: 'atlas3d', ico: '🧊', bg: 'rgba(124,58,237,0.14)', title: '3D Atlas & 3D Tana', desc: 'Oddiy (1–5) va PRO (.glb) 3D maketlar, Sog‘lom vs Patologiya 3D taqqoslash.', ready: !!global.PM_ATLAS_3D },
      { id: 'microscope', ico: '🔬', bg: 'rgba(6,182,212,0.15)', title: 'Mikropreparat & Bo‘yoqlar', desc: 'Mikropreparat rasmlari, AI tahlil, zoom/animatsiya effekti va bo‘yoq laboratoriyasi.', ready: !!global.PM_MICRO_LAB },
      { id: 'library', ico: '🎬', bg: 'rgba(16,185,129,0.14)', title: 'Video, PathoShorts & Kutubxona', desc: 'Video darslar, qisqa PathoShorts va kafedra PDF kutubxonasi (cheksiz).', ready: !!global.PM_VIDEO_LIB }
    ];

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>📚 Asosiy Kontent Boshqaruvi (Oddiy / PRO)</h3>
            <div class="pma-card-sub">Kuchaytirilgan Admin va ruxsatli adminlar barcha o‘quv modullarini shu yerdan to‘g‘ridan-to‘g‘ri boshqaradi.</div>
          </div>
          <button type="button" class="pma-btn sm gold" onclick="PM_ADMIN.journal.openAddQueueItemModal()">➕ Yangi kontent qoralamasi</button>
        </div>

        <div class="pma-grid-3">
          ${modules.map(m => `
            <div class="pma-card" style="margin:0; background:var(--pma-soft);">
              <div class="pma-kpi-top" style="margin-bottom:8px;">
                <div class="pma-kpi-ico" style="background:${m.bg};">${m.ico}</div>
                <span class="pma-status ${m.ready ? 'approved' : 'info'}">${m.ready ? 'Ulangan' : 'Tayyor'}</span>
              </div>
              <h4 style="font-size:14px; font-weight:900; margin-bottom:4px;">${esc(m.title)}</h4>
              <p style="font-size:11.5px; color:var(--pma-muted); line-height:1.45; margin-bottom:12px;">${esc(m.desc)}</p>
              <button type="button" class="pma-btn sm primary block" onclick="PM_ADMIN.journal.launchModuleAdmin('${m.id}')">⚙️ Muharrirni ochish →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderNewsManagerTab(store) {
    const items = (store.newsItems || []).filter(n => !n.universityId || n.universityId === store.activeUniversityId);
    const listHtml = items.map(n => `
      <div class="pma-list-item">
        <div style="width:14px; height:48px; border-radius:8px; background:${esc(n.gradient || '#2563EB')}; flex-shrink:0;"></div>
        <div class="pma-list-meta">
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:2px;">
            <span class="pma-status info">${esc(n.tag)}</span>
            <span class="pma-status ${n.tier === 'pro' ? 'pro' : 'approved'}">${n.tier === 'pro' ? '👑 PRO' : '⚡ Barchaga'}</span>
            <span class="pma-status ${n.published ? 'active' : 'pending'}">${n.published ? 'E’lon qilingan' : 'Yashirin'}</span>
          </div>
          <b>${esc(n.title)}</b>
          <small>${esc(n.desc)}</small>
        </div>
        <div class="pma-actions">
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.openNewsModal('${n.id}')">✏️</button>
          <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.deleteNews('${n.id}')">🗑️</button>
        </div>
      </div>
    `).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>📢 Kafedra Yangiliklari Slayderi</h3>
            <div class="pma-card-sub">Bosh sahifadagi slayder (PM_HOME) va rasmiy kanal bilan sinxron ishlaydi.</div>
          </div>
          <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.openNewsModal()">➕ Yangilik qo‘shish</button>
        </div>
        ${listHtml || `<div class="pma-empty">Yangiliklar qo‘shilmagan.</div>`}
      </div>
    `;
  }

  function renderApprovalsTab(store) {
    const items = store.contentQueue || [];
    const statusMap = {
      draft: { lbl: '📝 Qoralama', cls: 'info' },
      pending: { lbl: '⏳ Tasdiq kutilmoqda', cls: 'pending' },
      published: { lbl: '✅ E’lon qilindi', cls: 'approved' }
    };

    const listHtml = items.map(c => {
      const sm = statusMap[c.status] || statusMap.draft;
      return `
        <div class="pma-list-item">
          <div class="pma-list-meta">
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:3px;">
              <span class="pma-status ${sm.cls}">${sm.lbl}</span>
              <span class="pma-status ${c.tier === 'pro' ? 'pro' : 'info'}">${c.tier === 'pro' ? '👑 PRO' : '⚡ Oddiy'}</span>
              <small style="margin:0;">${esc(c.module.toUpperCase())}</small>
            </div>
            <b>${esc(c.title)}</b>
            <small>Muallif: ${esc(c.author)} • ${ui.formatDate(c.createdAt)}</small>
          </div>
          <div class="pma-actions">
            <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.toggleQueueTier('${c.id}')" title="Oddiy / PRO almashtirish">
              ${c.tier === 'pro' ? '→ Oddiy' : '→ PRO'}
            </button>
            <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.journal.cloneQueueItem('${c.id}')" title="Nusxasini qo‘shish">📋 Nusxa</button>
            ${c.status !== 'published'
              ? `<button type="button" class="pma-btn sm success" onclick="PM_ADMIN.journal.publishQueueItem('${c.id}')">✓ Tasdiqlash</button>`
              : `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.journal.unpublishQueueItem('${c.id}')">Yashirish</button>`}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>✅ Kontent Tasdiqlash va Oddiy/PRO Nusxalash</h3>
            <div class="pma-card-sub">Qoralama → Tasdiq kutilmoqda → E’lon qilindi tartibida kontent nazorati.</div>
          </div>
          <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.journal.openAddQueueItemModal()">➕ Qoralama qo‘shish</button>
        </div>
        ${listHtml || `<div class="pma-empty">Navbat bo‘sh.</div>`}
      </div>
    `;
  }

  /* ==================== ACTIONS & MODALS ==================== */
  function stepNb(studentId, delta) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    s.nbCount = Math.max(0, Number(s.nbCount || 0) + delta);
    A.logAudit('Davomat (NB) yangilandi', `${s.fullName}: ${s.nbCount} NB`);
    A.saveStore();
    syncStudentUpdatesToApp(s);
    A.render();
  }

  function openGradeModal(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    const rule = getGradingForStudent(s);
    const grades = s.grades || {};

    const compFields = (rule.components || []).map(c => `
      <div class="pma-field">
        <label>${esc(c.name)} <span style="color:var(--pma-primary);">(${c.weight}%)</span></label>
        <input type="number" class="pma-input pma-grade-comp-inp" data-comp-id="${esc(c.id)}" min="0" max="100"
               value="${Number(grades[c.id] != null ? grades[c.id] : 0)}">
      </div>
    `).join('');

    ui.openModal(`✏️ Baholash — ${esc(s.fullName)}`, `
      <div class="pma-list-item" style="margin-bottom:12px;">
        <small>🎓 ${esc(rule.facultyName)} • ${esc(s.course)}-kurs, ${esc(s.groupNum)}-guruh • Limit: ${rule.nbLimit} NB</small>
      </div>
      <div class="pma-grid-2">
        ${compFields}
      </div>
      <div class="pma-field">
        <label>Jami NB (qoldirilgan dars soati)</label>
        <input type="number" id="pma-gr-nb" class="pma-input" min="0" max="40" value="${Number(s.nbCount || 0)}">
      </div>
      <div class="pma-field">
        <label>Ustoz izohi (ixtiyoriy)</label>
        <input type="text" id="pma-gr-note" class="pma-input" value="${esc(s.lastGradeNote || '')}" placeholder="Masalan: 4-mavzudan amaliy javob a’lo">
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.saveGradeModal('${s.id}')">💾 Saqlash</button>
      </div>
    `);
  }

  function saveGradeModal(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    if (!s.grades) s.grades = {};

    document.querySelectorAll('.pma-grade-comp-inp').forEach(inp => {
      const cid = inp.getAttribute('data-comp-id');
      const val = Math.max(0, Math.min(100, Number(inp.value) || 0));
      if (cid) s.grades[cid] = val;
    });
    s.nbCount = Math.max(0, parseInt(document.getElementById('pma-gr-nb').value, 10) || 0);
    s.lastGradeNote = (document.getElementById('pma-gr-note').value || '').trim();

    const { total } = calcStudentWeightedTotal(s);
    A.logAudit('Talaba bahosi yangilandi', `${s.fullName}: ${total} ball, ${s.nbCount} NB`);
    A.saveStore();
    syncStudentUpdatesToApp(s);
    ui.closeModal();
    A.render();
    ui.toast(`✅ Saqlandi! Yangi yakuniy natija: ${total} ball`);
  }

  function openAddStudentModal() {
    const store = A.getStore();
    const facs = (store.faculties || []).filter(f => f.universityId === store.activeUniversityId);
    ui.openModal('➕ Yangi talaba qo‘shish', `
      <div class="pma-field">
        <label>To‘liq Ism-Familiya</label>
        <input type="text" id="pma-ns-full" class="pma-input" placeholder="Masalan: Rahimov Sardor">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Nikneym / Login</label>
          <input type="text" id="pma-ns-nick" class="pma-input" placeholder="Dr_Sardor">
        </div>
        <div class="pma-field">
          <label>Parol</label>
          <input type="text" id="pma-ns-pass" class="pma-input" value="student123">
        </div>
      </div>
      <div class="pma-grid-3">
        <div class="pma-field">
          <label>Fakultet</label>
          <select id="pma-ns-fac" class="pma-select">
            ${facs.map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}
          </select>
        </div>
        <div class="pma-field">
          <label>Kurs</label>
          <input type="number" id="pma-ns-course" class="pma-input" min="1" max="6" value="2">
        </div>
        <div class="pma-field">
          <label>Guruh</label>
          <input type="text" id="pma-ns-grp" class="pma-input" value="210">
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.saveNewStudent()">💾 Qo‘shish</button>
      </div>
    `);
  }

  function saveNewStudent() {
    const fullName = (document.getElementById('pma-ns-full').value || '').trim();
    const nick = (document.getElementById('pma-ns-nick').value || '').trim().replace(/\s+/g, '');
    const password = (document.getElementById('pma-ns-pass').value || '').trim() || 'student123';
    const facId = document.getElementById('pma-ns-fac').value;
    const course = String(document.getElementById('pma-ns-course').value || '2');
    const groupNum = (document.getElementById('pma-ns-grp').value || '').trim();

    if (!fullName || !nick || !groupNum) return ui.toast('⚠️ Ism, nikneym va guruh raqamini kiriting!');

    const store = A.getStore();
    const fac = (store.faculties || []).find(f => f.id === facId);
    store.students.push({
      id: 'stu_' + Date.now().toString(36),
      universityId: store.activeUniversityId,
      fullName, nick, login: nick, password,
      facultyId: fac ? fac.id : '',
      facultyName: fac ? fac.name : 'Stomatologiya',
      course, groupNum,
      isPro: false, proUntil: null,
      nbCount: 0, grades: { c_cur: 0, c_mid: 0, c_fin: 0 },
      xp: 0, mutedChat: false, blocked: false
    });
    A.logAudit('Yangi talaba qo‘shildi', `${fullName} (${groupNum}-guruh)`);
    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('✅ Talaba jurnalga qo‘shildi!');
  }

  /* --- Teacher Extra Modal --- */
  function openExtraModal() {
    const store = A.getStore();
    const actor = A.getCurrentActor();
    const groups = getAllowedGroups(store, actor);
    const topics = getTopicTitleOptions();
    extraAttachment = { name: '', data: '' };

    ui.openModal('📎 Qo‘shimcha material / Mustaqil ish', `
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Qaysi guruhga?</label>
          <select id="pma-ex-grp" class="pma-select">
            ${(groups.length ? groups : ['210']).map(g => `<option value="${esc(g)}">${esc(g)}-guruh</option>`).join('')}
          </select>
        </div>
        <div class="pma-field">
          <label>Material turi</label>
          <select id="pma-ex-type" class="pma-select">
            <option value="qoshimcha">📚 Qo‘shimcha material</option>
            <option value="mustaqil_ish">📝 Mustaqil ish</option>
            <option value="slayd_jadval">📊 Slayd / Jadval</option>
            <option value="topshiriq">🎯 Uyga vazifa</option>
          </select>
        </div>
      </div>
      <div class="pma-field">
        <label>Bog‘lanadigan mavzu</label>
        <select id="pma-ex-topic" class="pma-select">
          ${topics.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
        </select>
      </div>
      <div class="pma-field">
        <label>Sarlavha</label>
        <input type="text" id="pma-ex-title" class="pma-input" placeholder="Masalan: Amaliy dars uchun preparat jadvali">
      </div>
      <div class="pma-field">
        <label>Matn / Topshiriq tavsifi</label>
        <textarea id="pma-ex-content" class="pma-textarea" placeholder="Talabalar uchun batafsil ko‘rsatma..."></textarea>
      </div>
      <div class="pma-field">
        <label>Fayl biriktirish (ixtiyoriy, maks. 2.5 MB)</label>
        <input type="file" class="pma-input" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*" onchange="PM_ADMIN.journal.onExtraFilePicked(event)">
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.saveExtra()">📤 Guruhga yuklash</button>
      </div>
    `);
  }

  function onExtraFilePicked(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 2.5 * 1024 * 1024) {
      ui.toast('⚠️ Fayl hajmi 2.5 MB dan oshmasligi kerak!');
      e.target.value = '';
      return;
    }
    const r = new FileReader();
    r.onload = () => { extraAttachment = { name: f.name, data: r.result }; };
    r.readAsDataURL(f);
  }

  function saveExtra() {
    const groupNum = document.getElementById('pma-ex-grp').value;
    const type = document.getElementById('pma-ex-type').value;
    const topicTitle = document.getElementById('pma-ex-topic').value;
    const title = (document.getElementById('pma-ex-title').value || '').trim();
    const content = (document.getElementById('pma-ex-content').value || '').trim();

    if (!title || !content) return ui.toast('⚠️ Sarlavha va matnni kiriting!');

    const store = A.getStore();
    const actor = A.getCurrentActor();
    A.createSnapshot(`Guruhga material yuklandi (${groupNum})`);

    const entry = {
      id: 'tex_' + Date.now().toString(36),
      universityId: store.activeUniversityId,
      teacherId: actor.id,
      teacherName: actor.fullName,
      groupNum,
      topicTitle,
      type,
      title,
      content,
      fileName: extraAttachment.name || '',
      fileData: extraAttachment.data || '',
      createdAt: new Date().toISOString()
    };

    store.teacherExtras.unshift(entry);
    A.logAudit('Guruhga qo‘shimcha material yuklandi', `${groupNum}-guruh: ${title}`);
    A.saveStore();
    A.emitEvent('pm:teacherExtrasChanged', { groupNum, item: entry });
    ui.closeModal();
    A.render();
    ui.toast(`✅ ${groupNum}-guruhga muvaffaqiyatli yuklandi!`);
  }

  function deleteExtra(id) {
    const store = A.getStore();
    A.createSnapshot('Qo‘shimcha material o‘chirildi');
    store.teacherExtras = (store.teacherExtras || []).filter(x => x.id !== id);
    A.saveStore();
    A.emitEvent('pm:teacherExtrasChanged', {});
    A.render();
    ui.toast('🗑️ Material o‘chirildi');
  }

  function downloadExtraFile(id) {
    const item = (A.getStore().teacherExtras || []).find(x => x.id === id);
    if (!item || !item.fileData) return;
    const link = document.createElement('a');
    link.href = item.fileData;
    link.download = item.fileName || 'material';
    link.click();
  }

  /* --- Group Request Approvals --- */
  function approveGroupReq(reqId) {
    const store = A.getStore();
    const actor = A.getCurrentActor();
    const req = (store.groupRequests || []).find(r => r.id === reqId);
    if (!req) return;
    A.createSnapshot(`Guruh so‘rovi tasdiqlandi: @${req.studentNick}`);
    req.status = 'approved';
    req.reviewedBy = actor.fullName;

    const stu = (store.students || []).find(s =>
      s.id === req.studentId ||
      (s.nick && req.studentNick && s.nick.toLowerCase() === req.studentNick.toLowerCase())
    );
    if (stu) {
      stu.course = String(req.toCourse);
      stu.groupNum = String(req.toGroup);
      syncStudentUpdatesToApp(stu);
    }
    A.logAudit('Kurs/guruh so‘rovi tasdiqlandi', `@${req.studentNick} → ${req.toCourse}-kurs, ${req.toGroup}-guruh`);
    A.saveStore();
    A.render();
    ui.toast(`✅ @${req.studentNick} ${req.toGroup}-guruhga o‘tkazildi!`);
  }

  function rejectGroupReq(reqId) {
    const store = A.getStore();
    const actor = A.getCurrentActor();
    const req = (store.groupRequests || []).find(r => r.id === reqId);
    if (!req) return;
    req.status = 'rejected';
    req.reviewedBy = actor.fullName;
    A.logAudit('Kurs/guruh so‘rovi rad etildi', `@${req.studentNick}`);
    A.saveStore();
    A.render();
    ui.toast('📩 So‘rov rad etildi');
  }

  function submitGroupChangeRequest(payload) {
    const store = ensureJournalStore(A.getStore());
    const req = Object.assign({
      id: 'greq_' + Date.now().toString(36),
      universityId: store.activeUniversityId,
      status: 'pending',
      createdAt: new Date().toISOString()
    }, payload || {});
    store.groupRequests.unshift(req);
    A.saveStore();
    return req;
  }

  /* --- Chat Moderation Actions --- */
  function handleReport(repId, action) {
    const store = A.getStore();
    const rep = (store.chatReports || []).find(r => r.id === repId);
    if (!rep) return;
    rep.status = 'resolved';
    if (action === 'delete_mute') {
      const stu = (store.students || []).find(s => s.id === rep.senderId || s.nick === rep.senderNick);
      if (stu) {
        stu.mutedChat = true;
        syncStudentUpdatesToApp(stu);
      }
      if (global.PM_CHAT_AI && typeof global.PM_CHAT_AI.deleteMessage === 'function') {
        try { global.PM_CHAT_AI.deleteMessage(rep.messageId); } catch (e) {}
      }
      A.logAudit('Chat moderatsiya: xabar o‘chirildi va mute qilindi', `@${rep.senderNick}`);
      ui.toast(`🛡️ Xabar o‘chirildi va @${rep.senderNick} chatda cheklandi`);
    } else {
      ui.toast('✓ Shikoyat yopildi');
    }
    A.saveStore();
    A.render();
  }

  function toggleStudentMute(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    s.mutedChat = !s.mutedChat;
    A.logAudit(s.mutedChat ? 'Talaba chatda cheklandi (Mute)' : 'Talaba chat cheklovi ochildi', `@${s.nick}`);
    A.saveStore();
    syncStudentUpdatesToApp(s);
    A.render();
  }

  function toggleStudentBlock(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    s.blocked = !s.blocked;
    A.logAudit(s.blocked ? 'Talaba hisobi bloklandi' : 'Talaba hisobi blokdan chiqarildi', `@${s.nick}`);
    A.saveStore();
    syncStudentUpdatesToApp(s);
    A.render();
  }

  function broadcastToChannel() {
    const ta = document.getElementById('pma-ch-broadcast');
    const text = (ta && ta.value || '').trim();
    if (!text) return ui.toast('⚠️ E’lon matnini kiriting!');
    const actor = A.getCurrentActor();
    if (global.PM_CHAT_AI && typeof global.PM_CHAT_AI.postAnnouncement === 'function') {
      try { global.PM_CHAT_AI.postAnnouncement(text, actor.fullName); } catch (e) {}
    }
    A.emitEvent('pm:chatAnnouncement', { text, author: actor.fullName, at: new Date().toISOString() });
    A.logAudit('Rasmiy kanalga e’lon joylandi', text.slice(0, 60));
    if (ta) ta.value = '';
    ui.toast('📢 E’lon Kafedra rasmiy kanaliga yuborildi!');
  }

  /* --- Content Hub & News Actions --- */
  function launchModuleAdmin(modId) {
    A.close();
    const moduleMap = {
      topics:     { obj: global.PM_TOPICS,    fn: 'openAdminEditor', tab: 'topics' },
      quiz:       { obj: global.PM_QUIZ,      fn: 'openBankAdmin',   tab: 'topics' },
      atlas3d:    { obj: global.PM_ATLAS_3D,  fn: 'openAdminModal',  tab: 'atlas' },
      microscope: { obj: global.PM_MICRO_LAB, fn: 'openAdminModal',  tab: 'atlas' },
      library:    { obj: global.PM_VIDEO_LIB, fn: 'openAdminUpload', tab: 'atlas' }
    };
    const m = moduleMap[modId];
    if (m && m.obj && typeof m.obj[m.fn] === 'function') {
      m.obj[m.fn]();
      return;
    }
    A.emitEvent('pm:openModule', { module: modId, adminMode: true });
    ui.toast(`⚙️ ${modId.toUpperCase()} boshqaruv oynasi ochildi`);
  }

  function openNewsModal(newsId) {
    const store = A.getStore();
    const n = newsId ? (store.newsItems || []).find(x => x.id === newsId) : null;
    ui.openModal(n ? '✏️ Yangilikni tahrirlash' : '📢 Yangi kafedra yangiligi', `
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Teg</label>
          <input type="text" id="pma-nw-tag" class="pma-input" value="${esc(n ? n.tag : '📢 KAFEDRA E’LONI')}">
        </div>
        <div class="pma-field">
          <label>Auditoriya</label>
          <select id="pma-nw-tier" class="pma-select">
            <option value="all" ${!n || n.tier !== 'pro' ? 'selected' : ''}>⚡ Barcha talabalarga</option>
            <option value="pro" ${n && n.tier === 'pro' ? 'selected' : ''}>👑 PRO yangilik</option>
          </select>
        </div>
      </div>
      <div class="pma-field">
        <label>Sarlavha</label>
        <input type="text" id="pma-nw-title" class="pma-input" value="${esc(n ? n.title : '')}" placeholder="Masalan: Amaliy imtihon sanasi belgilandi">
      </div>
      <div class="pma-field">
        <label>Qisqa matn</label>
        <textarea id="pma-nw-desc" class="pma-textarea">${esc(n ? n.desc : '')}</textarea>
      </div>
      <div class="pma-field">
        <label>Karta rangi</label>
        <select id="pma-nw-grad" class="pma-select">
          <option value="linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #06B6D4 100%)">🔵 Ko‘k (Kafedra)</option>
          <option value="linear-gradient(135deg, #4C1D95 0%, #7C3AED 60%, #EC4899 100%)">🟣 Binafsha (3D / PRO)</option>
          <option value="linear-gradient(135deg, #065F46 0%, #059669 60%, #10B981 100%)">🟢 Yashil (Kutubxona)</option>
          <option value="linear-gradient(135deg, #9A3412 0%, #EA580C 60%, #F59E0B 100%)">🟠 Oltin (Imtihon)</option>
        </select>
      </div>
      <label class="pma-perm-item" style="margin-bottom:12px;">
        <span style="font-size:12.5px; font-weight:700;">📢 Rasmiy chat kanaliga ham nusxa yuborilsin</span>
        <input type="checkbox" id="pma-nw-cross" ${!n ? 'checked' : ''}>
      </label>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.saveNews('${n ? n.id : ''}')">💾 E’lon qilish</button>
      </div>
    `);
  }

  function saveNews(newsId) {
    const tag = (document.getElementById('pma-nw-tag').value || '').trim() || '📢 E’LON';
    const tier = document.getElementById('pma-nw-tier').value;
    const title = (document.getElementById('pma-nw-title').value || '').trim();
    const desc = (document.getElementById('pma-nw-desc').value || '').trim();
    const gradient = document.getElementById('pma-nw-grad').value;
    const crossPost = document.getElementById('pma-nw-cross').checked;

    if (!title || !desc) return ui.toast('⚠️ Sarlavha va matnni kiriting!');

    const store = A.getStore();
    if (newsId) {
      const n = store.newsItems.find(x => x.id === newsId);
      if (n) Object.assign(n, { tag, tier, title, desc, gradient, published: true });
    } else {
      store.newsItems.unshift({
        id: 'news_' + Date.now().toString(36),
        universityId: store.activeUniversityId,
        tag, tier, title, desc, gradient,
        published: true,
        createdAt: new Date().toISOString()
      });
    }
    if (crossPost) {
      A.emitEvent('pm:chatAnnouncement', { text: `${tag} — ${title}\n${desc}`, author: A.getCurrentActor().fullName });
    }
    A.logAudit('Kafedra yangiligi joylandi', title);
    A.saveStore();
    syncNewsToHome(store);
    ui.closeModal();
    A.render();
    ui.toast('📢 Yangilik bosh sahifaga joylandi!');
  }

  function deleteNews(newsId) {
    const store = A.getStore();
    store.newsItems = (store.newsItems || []).filter(n => n.id !== newsId);
    A.saveStore();
    syncNewsToHome(store);
    A.render();
    ui.toast('🗑️ Yangilik o‘chirildi');
  }

  function openAddQueueItemModal() {
    ui.openModal('📝 Kontent qoralamasi qo‘shish', `
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Bo‘lim</label>
          <select id="pma-cq-mod" class="pma-select">
            <option value="topics">📚 Mavzu</option>
            <option value="quiz">📝 Test banki</option>
            <option value="atlas3d">🧊 3D Model</option>
            <option value="microscope">🔬 Mikropreparat</option>
            <option value="library">🎬 Video / Kitob</option>
          </select>
        </div>
        <div class="pma-field">
          <label>Versiya</label>
          <select id="pma-cq-tier" class="pma-select">
            <option value="free">⚡ Oddiy (Bepul)</option>
            <option value="pro">👑 PRO</option>
          </select>
        </div>
      </div>
      <div class="pma-field">
        <label>Kontent nomi</label>
        <input type="text" id="pma-cq-title" class="pma-input" placeholder="Masalan: 3-mavzu: Yallig‘lanish — Qisqa konspekt">
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.journal.saveQueueItem()">Saqlash</button>
      </div>
    `);
  }

  function saveQueueItem() {
    const module = document.getElementById('pma-cq-mod').value;
    const tier = document.getElementById('pma-cq-tier').value;
    const title = (document.getElementById('pma-cq-title').value || '').trim();
    if (!title) return ui.toast('⚠️ Kontent nomini kiriting!');

    const store = A.getStore();
    store.contentQueue.unshift({
      id: 'cq_' + Date.now().toString(36),
      universityId: store.activeUniversityId,
      module, tier, title,
      author: A.getCurrentActor().fullName,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    A.logAudit('Yangi kontent tasdiqlashga yuborildi', title);
    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('✅ Tasdiqlash navbatiga qo‘shildi!');
  }

  function publishQueueItem(id) {
    const store = A.getStore();
    const item = (store.contentQueue || []).find(x => x.id === id);
    if (!item) return;
    item.status = 'published';
    A.logAudit('Kontent e’lon qilindi', item.title);
    A.saveStore();
    A.render();
    ui.toast('✅ Kontent muvaffaqiyatli e’lon qilindi!');
  }

  function unpublishQueueItem(id) {
    const store = A.getStore();
    const item = (store.contentQueue || []).find(x => x.id === id);
    if (!item) return;
    item.status = 'draft';
    A.saveStore();
    A.render();
    ui.toast('📝 Qoralamaga qaytarildi');
  }

  function toggleQueueTier(id) {
    const store = A.getStore();
    const item = (store.contentQueue || []).find(x => x.id === id);
    if (!item) return;
    item.tier = item.tier === 'pro' ? 'free' : 'pro';
    A.saveStore();
    A.render();
    ui.toast(`🔄 Versiya: ${item.tier === 'pro' ? '👑 PRO' : '⚡ Oddiy'}`);
  }

  function cloneQueueItem(id) {
    const store = A.getStore();
    const item = (store.contentQueue || []).find(x => x.id === id);
    if (!item) return;
    const copy = Object.assign({}, item, {
      id: 'cq_' + Date.now().toString(36),
      tier: item.tier === 'pro' ? 'free' : 'pro',
      title: item.title + (item.tier === 'pro' ? ' (Oddiy nusxa)' : ' (PRO nusxa)'),
      status: 'draft',
      createdAt: new Date().toISOString()
    });
    store.contentQueue.unshift(copy);
    A.saveStore();
    A.render();
    ui.toast('📋 Nusxa yaratildi (Oddiy ↔ PRO)');
  }

  /* ==================== PUBLIC HELPER FOR PM_TOPICS ==================== */
  function getGroupExtras(groupNum, topicTitle) {
    const store = ensureJournalStore(A.getStore());
    return (store.teacherExtras || []).filter(item => {
      const grpOk = !groupNum || String(item.groupNum) === String(groupNum);
      const topOk = !topicTitle || !item.topicTitle ||
                    item.topicTitle.toLowerCase().includes(String(topicTitle).toLowerCase());
      return grpOk && topOk;
    });
  }

  /* ==================== EXPORTS ==================== */
  A.getGroupExtras = getGroupExtras;
  A.submitGroupChangeRequest = submitGroupChangeRequest;

  A.journal = {
    setSubTab: (t) => { journalSubTab = t; A.render(); },
    setContentTab: (t) => { contentSubTab = t; A.render(); },
    onStudentSearch: (v) => { studentSearch = v; A.render(); },
    onGroupFilter: (v) => { groupFilter = v; A.render(); },
    onExtraGroupFilter: (v) => { extraGroupFilter = v; A.render(); },
    onExtraTypeFilter: (v) => { extraTypeFilter = v; A.render(); },
    setReqFilter: (f) => { reqFilter = f; A.render(); },
    onModSearch: (v) => { modSearch = v; A.render(); },

    stepNb,
    openGradeModal,
    saveGradeModal,
    openAddStudentModal,
    saveNewStudent,

    openExtraModal,
    onExtraFilePicked,
    saveExtra,
    deleteExtra,
    downloadExtraFile,

    approveGroupReq,
    rejectGroupReq,
    submitGroupChangeRequest,

    handleReport,
    toggleStudentMute,
    toggleStudentBlock,
    broadcastToChannel,

    launchModuleAdmin,
    openNewsModal,
    saveNews,
    deleteNews,
    openAddQueueItemModal,
    saveQueueItem,
    publishQueueItem,
    unpublishQueueItem,
    toggleQueueTier,
    cloneQueueItem,
    getGroupExtras
  };

  setTimeout(() => syncNewsToHome(ensureJournalStore(A.getStore())), 180);
})(window);
