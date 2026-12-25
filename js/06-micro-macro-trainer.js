/* ============================================================================
 * PathoMaster v3.0 — 6.4-qism: Makropreparat Tavsiflash Trenajyori (6 qadam)
 * Fayl: js/06-micro-macro-trainer.js
 * Ulanishi: window.PM_MICRO_LAB.registerModule('macro_trainer', ...)
 * Vazifasi:
 *  - Og'zaki imtihon uchun 6 qadamli makropreparat tavsiflash algoritmi:
 *      1) A'zo  -> 2) O'lcham/shakl -> 3) Yuza ->
 *      4) Rang/konsistensiya -> 5) Kesma -> 6) Tashxis va asorat
 *  - Oxirida talabaga tayyor og'zaki javob shabloni chiqadi (nusxa olish bilan).
 *  - Telefon va planshetda (Redmi Pad 2) qulay, yorug'/tungi mavzuga mos.
 * ============================================================================ */

(function () {
  'use strict';

  /* -------------------- 1. MAKROPREPARATLAR BAZASI (4 TA KLASSIK NAMUNA) -------------------- */
  const CASES = [
    {
      id: 'mc_tiger_heart',
      short: '1. Yo‘lbars yuragi',
      title: 'Yurak — Parenximatoz yog‘li distrofiya («Yo‘lbars yuragi»)',
      icon: '🫀',
      color: '#B91C1C',
      steps: [
        {
          label: '1. A’zo',
          options: ['Yurak (miokard va endokard)', 'Jigar bo‘lakchasi', 'Buyrak kesmasi'],
          ans: 0
        },
        {
          label: '2. O‘lcham va shakl',
          options: ['Bo‘shliqlari kengaygan, biroz kattalashgan', 'Keskin kichraygan va buralgan', 'Ponasimon shaklda deformatsiyalangan'],
          ans: 0
        },
        {
          label: '3. Yuza (Epikard / Endokard)',
          options: ['Endokard ostida sariq-oq chiziqlar ko‘rinadi', 'Epikard tuksimon fibrin bilan qoplangan', 'Yuzasi yirik tugunlar bilan qoplangan'],
          ans: 0
        },
        {
          label: '4. Rang va konsistensiya',
          options: ['Sariq-jigarrang chiziqli, bo‘sh (flabby) konsistensiya', 'To‘q yashil, toshdek qattiq', 'Oqish-kulrang, zich elastik'],
          ans: 0
        },
        {
          label: '5. Kesma yuzasi',
          options: ['Sorg‘ichsimon mushaklarda sariq chiziqli manzara (yog‘li yaltirash)', 'Markazda tvorogsimon oq massalar', 'Ponasimon qizil gemorragik o‘choq'],
          ans: 0
        },
        {
          label: '6. Patologik tashxis va asorat',
          options: [
            'Miokardning parenximatoz yog‘li distrofiyasi; asorati — o‘tkir yurak yetishmovchiligi',
            'Krupoz fibrinoz perikardit; asorati — yurak tamponadasi',
            'Koagulyatsion nekroz (infarkt); asorati — yurak yorilishi'
          ],
          ans: 0
        }
      ],
      template: 'Bu yurak makropreparati. Bo‘shliqlari biroz kengaygan, o‘lchami kattalashgan. Endokard ostida, ayniqsa sorg‘ichsimon mushaklarda sariq-oq chiziqlar yaqqol ko‘rinib, «yo‘lbars yuragi» manzarasini beradi. Konsistensiyasi bo‘shashgan, kesmada yog‘li yaltirash bor. Tashxis: miokardning parenximatoz yog‘li distrofiyasi (ko‘pincha og‘ir gipoksiya, anemiya yoki infeksion intoksikatsiyada). Asorati: yurak qisqaruvchanligi pasayishi va o‘tkir yurak yetishmovchiligi.'
    },
    {
      id: 'mc_fatty_liver',
      short: '2. G‘oz jigari',
      title: 'Jigar — Yog‘li distrofiya (Steatoz / «G‘oz jigari»)',
      icon: '🫁',
      color: '#D97706',
      steps: [
        {
          label: '1. A’zo',
          options: ['Jigar', 'Taloq', 'O‘pka'],
          ans: 0
        },
        {
          label: '2. O‘lcham va shakl',
          options: ['Keskin kattalashgan, chetlari to‘mtoqlashgan', 'Kichraygan, chetlari o‘tkir', 'O‘zgarmagan, yuzasi tekis'],
          ans: 0
        },
        {
          label: '3. Yuza va kapsula',
          options: ['Silliq, kapsulasi tarang tortilgan', 'G‘adir-budur, mayda tugunli (sirroz)', 'Yiringli parda bilan qoplangan'],
          ans: 0
        },
        {
          label: '4. Rang va konsistensiya',
          options: ['Sariq-och jigarrang, xamirsimon yumshoq', 'To‘q binafsha, juda zich', 'Qora-qo‘ng‘ir, mo‘rt'],
          ans: 0
        },
        {
          label: '5. Kesma yuzasi',
          options: ['Bir jinsli sariq, kesgan pichoqda yog‘ izi qoladi', 'Sariq-qizil nuqtali («muskat jigari»)', 'Bo‘shliqli abssess o‘choqlari'],
          ans: 0
        },
        {
          label: '6. Patologik tashxis va asorat',
          options: [
            'Jigar yog‘li distrofiyasi (steatoz); asorati — steatogepatit va sirrozga o‘tish',
            'Surunkali venoz dimlanish; asorati — muskat sirrozi',
            'Jigar amiloidozi; asorati — jigar yetishmovchiligi'
          ],
          ans: 0
        }
      ],
      template: 'Bu jigar makropreparati. A’zo keskin kattalashgan, chetlari to‘mtoqlashgan, kapsulasi silliq va tarang. Rangi sariq-och jigarrang, konsistensiyasi xamirsimon yumshoq («g‘oz jigari»). Kesma yuzasi bir jinsli sariq, pichoqda yog‘ izi qoladi. Tashxis: jigarning diffuz yog‘li distrofiyasi (steatoz). Asorati: gepatotsitlar nobud bo‘lib, steatogepatit va jigar sirroziga o‘tishi mumkin.'
    },
    {
      id: 'mc_hairy_heart',
      short: '3. Tukli yurak',
      title: 'Yurak — Krupoz fibrinoz perikardit («Tukli yurak»)',
      icon: '❤️‍🩹',
      color: '#6D28D9',
      steps: [
        {
          label: '1. A’zo',
          options: ['Yurak (epikard qavati)', 'O‘pka (plevra)', 'Buyrak (kapsula)'],
          ans: 0
        },
        {
          label: '2. O‘lcham va shakl',
          options: ['O‘lchami normal yoki biroz kattalashgan', 'Keskin kichraygan', 'Ponasimon shaklda'],
          ans: 0
        },
        {
          label: '3. Yuza (Epikard)',
          options: ['Kulrang-oqish tuksimon fibrin iplari bilan qoplangan', 'Silliq va yaltiroq', 'Sariq yog‘li pilakchalar bor'],
          ans: 0
        },
        {
          label: '4. Rang va konsistensiya',
          options: ['Xira kulrang-sarg‘ish, parda yumshoq va oson ko‘chadi', 'Qizil-qo‘ng‘ir, toshdek qattiq', 'Qora-yashil, chirigan'],
          ans: 0
        },
        {
          label: '5. Kesma / Parda osti',
          options: ['Fibrin pardasi ostida miokard saqlangan, giperemiyalangan', 'Parda chuqur o‘sib kirgan, ko‘chirilsa qonaydi', 'Chuqur yiringli bo‘shliq bor'],
          ans: 0
        },
        {
          label: '6. Patologik tashxis va asorat',
          options: [
            'Fibrinoz (krupoz) perikardit; asorati — bitishmalar va «sovutli yurak»',
            'Yiringli perikardit; asorati — sepsis',
            'Miokard infarkti; asorati — kardiogen shok'
          ],
          ans: 0
        }
      ],
      template: 'Bu yurak makropreparati. O‘lchami normal yoki biroz kattalashgan. Epikard yuzasi kulrang-oqish, tuksimon fibrin iplari bilan qoplangan («tukli yurak» — cor villosum). Parda yuzaki joylashgan va oson ko‘chadi, ostida qon bilan to‘la tomirlar ko‘rinadi. Tashxis: krupoz fibrinoz perikardit (masalan, uremiya, revmatizm yoki sil oqibatida). Asorati: fibrinning organizatsiyasi natijasida perikard bitishmalari va «sovutli yurak» rivojlanishi.'
    },
    {
      id: 'mc_infarct_kidney',
      short: '4. Buyrak infarkti',
      title: 'Buyrak — Oq (ishemik) gemorragik hoshiyali infarkt',
      icon: '🫘',
      color: '#059669',
      steps: [
        {
          label: '1. A’zo',
          options: ['Buyrak (kesmada)', 'Yurak', 'Bosh miya'],
          ans: 0
        },
        {
          label: '2. O‘lcham va shakl',
          options: ['O‘choq uchburchak (ponasimon) shaklda, asosi kapsulaga qaratilgan', 'Dumaloq, kapsulasi qalin', 'Diffuz kattalashgan'],
          ans: 0
        },
        {
          label: '3. Yuza',
          options: ['Infarkt sohasida biroz botiq yoki bo‘rtgan xira o‘choq', 'Yiringli pufakchalar bilan to‘la', 'Silliq, o‘zgarishsiz'],
          ans: 0
        },
        {
          label: '4. Rang va konsistensiya',
          options: ['Markazda sariq-oqish va zich; atrofida qizil hoshiya', 'Suyuqlik bilan to‘lgan yumshoq kista', 'To‘q ko‘k, mo‘rt'],
          ans: 0
        },
        {
          label: '5. Kesma yuzasi',
          options: ['Po‘stloq qavatida quruq koagulyatsion nekroz, cheti gemorragik hoshiyali', 'Markazda erib ketgan bo‘shliq', 'Diffuz qon quyilishi'],
          ans: 0
        },
        {
          label: '6. Patologik tashxis va asorat',
          options: [
            'Buyrakning gemorragik hoshiyali oq infarkti; asorati — chandiq va buyrak burishishi',
            'Buyrak abssessi; asorati — perinefrit',
            'Buyrak amiloidozi; asorati — nefrotik sindrom'
          ],
          ans: 0
        }
      ],
      template: 'Bu buyrak kesmasi makropreparati. Po‘stloq qavatida uchburchak (ponasimon) shakldagi o‘choq ko‘rinadi — uning asosi kapsulaga, uchi esa darvozaga qaratilgan. O‘choq sariq-oqish, quruq va zich (koagulyatsion nekroz), atrofini to‘q qizil gemorragik demarkatsiya hoshiyasi o‘rab turibdi. Tashxis: buyrakning gemorragik hoshiyali oq (ishemik) infarkti. Asorati: o‘choqning organizatsiyasi natijasida botiq chandiq hosil bo‘lishi.'
    }
  ];

  /* -------------------- 2. HOLAT (STATE) -------------------- */
  const state = {
    caseIdx: 0,
    answers: {} // { caseId: { stepIdx: chosenIdx } }
  };

  /* -------------------- 3. CSS USLUBLAR -------------------- */
  function injectStyles() {
    if (document.getElementById('pm-mc-css')) return;
    const style = document.createElement('style');
    style.id = 'pm-mc-css';
    style.textContent = `
      .pm-mc-hero {
        background: var(--card, #fff); border: 1px solid var(--border, #E2E8F0);
        border-radius: 20px; padding: 13px 14px; margin-bottom: 12px;
        display: flex; align-items: center; gap: 12px;
      }
      .pm-mc-ico {
        width: 48px; height: 48px; border-radius: 14px; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
        font-size: 24px; color: #fff;
      }
      .pm-mc-step {
        background: var(--card, #fff); border: 1px solid var(--border, #E2E8F0);
        border-radius: 16px; padding: 11px 12px; margin-bottom: 9px;
      }
      .pm-mc-step-title {
        font-size: 12px; font-weight: 900; color: var(--primary, #2563EB);
        margin-bottom: 7px; display: flex; justify-content: space-between;
      }
      .pm-mc-opt {
        display: block; width: 100%; text-align: left;
        padding: 9px 11px; margin-bottom: 6px; border-radius: 11px;
        border: 1.5px solid var(--border, #E2E8F0);
        background: var(--card-soft, #F8FAFC); color: var(--text, #0F172A);
        font-size: 12px; font-weight: 700; cursor: pointer; line-height: 1.35;
      }
      .pm-mc-opt:last-child { margin-bottom: 0; }
      .pm-mc-opt.ok {
        border-color: var(--emerald, #10B981);
        background: rgba(16,185,129,0.13); color: var(--text, #0F172A);
      }
      .pm-mc-opt.bad {
        border-color: var(--danger, #EF4444);
        background: rgba(239,68,68,0.11); color: var(--text, #0F172A);
      }
      .pm-mc-tpl {
        background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(37,99,235,0.1));
        border: 1.5px solid rgba(16,185,129,0.45);
        border-radius: 18px; padding: 13px 14px; margin-top: 12px;
      }
      .pm-mc-tpl h4 { margin: 0 0 6px; font-size: 13.5px; color: var(--emerald, #10B981); }
      .pm-mc-tpl p { margin: 0 0 10px; font-size: 12.5px; line-height: 1.55; color: var(--text, #0F172A); }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- 4. RENDER -------------------- */
  function render(container) {
    injectStyles();
    const esc = window.PM_MICRO_LAB ? window.PM_MICRO_LAB.escHtml : function (s) { return String(s || ''); };
    const cur = CASES[state.caseIdx] || CASES[0];
    const ansMap = state.answers[cur.id] || {};

    let correctCount = 0;
    let answeredCount = 0;
    cur.steps.forEach(function (st, i) {
      if (ansMap[i] !== undefined) {
        answeredCount++;
        if (ansMap[i] === st.ans) correctCount++;
      }
    });

    const chips = CASES.map(function (c, i) {
      const done = state.answers[c.id] && Object.keys(state.answers[c.id]).length === c.steps.length;
      return `<button class="pm-ms-chip ${i === state.caseIdx ? 'active' : ''}" onclick="PM_MICRO_MACRO.selectCase(${i})">${esc(c.short)}${done ? ' ✓' : ''}</button>`;
    }).join('');

    const stepsHtml = cur.steps.map(function (st, sIdx) {
      const chosen = ansMap[sIdx];
      const status = chosen === undefined ? '' : (chosen === st.ans ? '✅' : '❌');
      const optsHtml = st.options.map(function (opt, oIdx) {
        let cls = 'pm-mc-opt';
        if (chosen !== undefined) {
          if (oIdx === st.ans) cls += ' ok';
          else if (oIdx === chosen) cls += ' bad';
        }
        return `<button class="${cls}" onclick="PM_MICRO_MACRO.pick(${sIdx}, ${oIdx})">${esc(opt)}</button>`;
      }).join('');

      return `
        <div class="pm-mc-step">
          <div class="pm-mc-step-title">
            <span>${esc(st.label)}</span>
            <span>${status}</span>
          </div>
          ${optsHtml}
        </div>
      `;
    }).join('');

    const tplHtml = answeredCount === cur.steps.length ? `
      <div class="pm-mc-tpl">
        <h4>🎓 Tayyor og‘zaki imtihon javob shabloni (${correctCount}/${cur.steps.length})</h4>
        <p id="pm-mc-tpl-text">${esc(cur.template)}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button class="pm-ms-btn" onclick="PM_MICRO_MACRO.copyTemplate()">📋 Nusxa olish</button>
          <button class="pm-ms-btn active" onclick="PM_MICRO_MACRO.resetCase()">↺ Qayta ishlash</button>
        </div>
      </div>
    ` : `
      <div class="pm-ms-info" style="text-align:center;">
        <p>📋 Barcha <b>6 qadamni</b> belgilang — oxirida og‘zaki imtihon uchun <b>tayyor javob shabloni</b> ochiladi (${answeredCount}/6).</p>
      </div>
    `;

    container.innerHTML = `
      <div class="pm-ms-chips">${chips}</div>
      <div class="pm-mc-hero">
        <div class="pm-mc-ico" style="background:${cur.color};">${cur.icon}</div>
        <div>
          <b style="font-size:13.5px; color:var(--text,#0F172A);">${esc(cur.title)}</b>
          <div style="font-size:11.5px; color:var(--muted,#64748B); margin-top:2px;">6 qadamli imtihon algoritmi • ${correctCount}/6 to‘g‘ri</div>
        </div>
      </div>
      ${stepsHtml}
      ${tplHtml}
    `;
  }

  /* -------------------- 5. HARAKATLAR -------------------- */
  function selectCase(idx) {
    state.caseIdx = idx;
    const c = document.getElementById('pm-ml-stage-container');
    if (c) render(c);
  }

  function pick(stepIdx, optIdx) {
    const cur = CASES[state.caseIdx];
    if (!cur) return;
    if (!state.answers[cur.id]) state.answers[cur.id] = {};
    state.answers[cur.id][stepIdx] = optIdx;
    const c = document.getElementById('pm-ml-stage-container');
    if (c) render(c);
  }

  function resetCase() {
    const cur = CASES[state.caseIdx];
    if (!cur) return;
    state.answers[cur.id] = {};
    const c = document.getElementById('pm-ml-stage-container');
    if (c) render(c);
  }

  function copyTemplate() {
    const cur = CASES[state.caseIdx];
    if (!cur) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cur.template).then(function () {
        if (window.PM_MICRO_LAB) window.PM_MICRO_LAB.notify('📋 Javob shabloni nusxalandi!');
      });
    } else if (window.PM_MICRO_LAB) {
      window.PM_MICRO_LAB.notify('📋 Matnni belgilab nusxa olishingiz mumkin.');
    }
  }

  /* -------------------- 6. RO'YXATDAN O'TKAZISH -------------------- */
  window.PM_MICRO_MACRO = {
    render: render,
    selectCase: selectCase,
    pick: pick,
    resetCase: resetCase,
    copyTemplate: copyTemplate
  };

  function register() {
    if (window.PM_MICRO_LAB && typeof window.PM_MICRO_LAB.registerModule === 'function') {
      window.PM_MICRO_LAB.registerModule('macro_trainer', { render: render });
    }
  }

  register();
  document.addEventListener('pm:ready', register);
})();
