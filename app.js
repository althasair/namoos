/* منصة نوماس — الواجهة */
(function () {
  'use strict';
  var API = (window.NAMOOS_CONFIG || {}).API_URL || '';
  var app = document.getElementById('app');
  var S = { sec: '', taskCounts: { beh: 0, abs: 0 }, token: '', me: null, boot: null, view: '', focus: '', last: { unread: 0, tasks: 0 }, rec: {}, out: {}, tardy: {}, filter: {}, dashPeriod: '', reportMonth: '' };

  /* ---------------- أدوات ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function ar(d) { if (!d) return ''; var p = d.split('-'); return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1]; }
  function arFull(d) { if (!d) return ''; var x = new Date(d + 'T12:00:00'); return WD[x.getDay()] + ' ' + ar(d); }
  function subj(s) { return String(s || '').replace(/\s*\(.*\)\s*$/, ''); }
  function degCls(d) { return d.indexOf('الأولى') >= 0 ? 'd1' : d.indexOf('الثانية') >= 0 ? 'd2' : d.indexOf('الثالثة') >= 0 ? 'd3' : d.indexOf('الرابعة') >= 0 ? 'd4' : ''; }
  function norm(s) { return String(s || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
  var ICON = {
    bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    out: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#55636A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0E7275" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };
  var PATTERN = '<svg class="pat" aria-hidden="true" width="100%" height="100%"><defs><pattern id="pt" width="124" height="124" patternUnits="userSpaceOnUse"><g fill="none" stroke="#E6E9EC" stroke-width="1.2"><rect x="34" y="34" width="56" height="56"/><rect x="34" y="34" width="56" height="56" transform="rotate(45 62 62)"/><circle cx="62" cy="62" r="14"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#pt)"/></svg>';
  var VERSE = '﴿ وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ ﴾';
  var VERSE2 = '﴿ وَاجْعَل لِّي لِسَانَ صِدْقٍ فِي الْآخِرِينَ ﴾';
  var T1 = 'لأنّ الطِّيب نوماس', T2 = 'حيث يُصان السَّنع، ويُبنى النوماس', T3 = 'أخلاقٌ نعتزّ بها، وأثرٌ نُذكر به';

  /* ---------------- الاتصال بالخادم ---------------- */
  var busy = 0;
  function loading(on) {
    busy += on ? 1 : -1;
    var el = $('#ld');
    if (busy > 0 && !el) { el = document.createElement('div'); el.id = 'ld'; el.className = 'loading'; el.innerHTML = '<div class="spin" role="status" aria-label="جارٍ التحميل"></div>'; document.body.appendChild(el); }
    if (busy <= 0 && el) { busy = 0; el.remove(); }
  }
  function api(action, data, quiet) {
    if (!API) return Promise.reject(new Error('المنصة قيد التهيئة: لم يُضبط رابط الخادم بعد'));
    var body = Object.assign({ action: action, token: S.token }, data || {});
    if (!quiet) loading(true);
    return fetch(API, { method: 'POST', body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!quiet) loading(false);
        if (!res.ok) {
          if (res.error === 'AUTH') { logout(true); throw new Error('انتهت الجلسة، سجّلي الدخول مرة أخرى'); }
          throw new Error(res.error || 'تعذّر تنفيذ الطلب');
        }
        return res;
      }, function (err) {
        if (!quiet) loading(false);
        throw new Error('تعذّر الاتصال بالمنصة — تحققي من الإنترنت');
      });
  }
  if (window.NamoosForms) setTimeout(function () { NamoosForms.init({ S: S, api: api, toast: toast, esc: esc, ar: ar, arFull: arFull, refresh: function () { return refresh(true); } }); }, 0);
  if (window.NamoosSig) setTimeout(function () { NamoosSig.init({ S: S, api: api, toast: toast }); }, 0);
  function toast(msg, kind, ms) {
    var t = $('#toast'); if (t) t.remove();
    t = document.createElement('div'); t.id = 'toast'; t.className = 'toast ' + (kind || ''); t.setAttribute('role', 'status');
    t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, ms || 4200);
  }
  function fail(e) { toast(e.message || String(e), 'bad', 6000); }

  /* ---------------- الصوت والإشعارات ---------------- */
  var actx = null;
  function chime() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime;
      [[880, 0], [1174.7, 0.16], [1568, 0.32]].forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.25, t + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.55);
      });
    } catch (e) { /* الصوت غير متاح */ }
  }
  function sysNotify(title, body) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) { reg.showNotification(title, { body: body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'ar', dir: 'rtl', tag: 'namoos' }); });
      } else { new Notification(title, { body: body, icon: 'icons/icon-192.png' }); }
    } catch (e) { }
  }
  function askNotify() {
    if (!('Notification' in window)) { toast('هذا المتصفح لا يدعم تنبيهات الجهاز، وستصلكِ التنبيهات داخل المنصة وعلى البريد', '', 6000); return; }
    Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'تم تفعيل تنبيهات الجهاز' : 'لم تُفعَّل تنبيهات الجهاز', p === 'granted' ? 'ok' : ''); renderModalNotifyBtn(); });
  }
  var pollTimer = null;
  function startPoll() {
    clearInterval(pollTimer);
    pollTimer = setInterval(poll, 45000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  }
  function poll() {
    if (!S.token) return;
    api('poll', {}, true).then(function (r) {
      var more = r.unread > S.last.unread || r.tasks > S.last.tasks;
      if (more) {
        chime();
        var msg = r.unread > S.last.unread && r.last ? 'رسالة جديدة: ' + r.last.subject : 'وصلتكِ مهمة جديدة في نوماس';
        toast('🔔 ' + msg, 'ok', 7000);
        sysNotify('نوماس', msg);
        refresh(true);
      }
      S.last = { unread: r.unread, tasks: r.tasks };
      if (r.taskCounts) S.taskCounts = r.taskCounts;
      setBadges(r.unread, r.tasks);
    }).catch(function () { });
  }
  function setBadges(unread, tasks) {
    var b = $('#bellBadge'); if (b) { b.textContent = unread; b.classList.toggle('hidden', !unread); }
    var tc = S.taskCounts || { beh: tasks, abs: 0 };
    var sp = srcCounts();
    [['tasks', tc.beh], ['tasksS', sp.s], ['tasksT', sp.t], ['abstasks', tc.abs], ['board', (tc.beh || 0) + (tc.abs || 0)], ['sec-beh', tc.beh], ['sec-abs', tc.abs], ['appr', S.me ? apprPending().length : 0]].forEach(function (p) {
      $$('[data-count="' + p[0] + '"]').forEach(function (el) { el.textContent = p[1]; el.classList.toggle('hidden', !p[1]); });
    });
    $$('[data-count="messages"]').forEach(function (el) { el.textContent = unread; el.classList.toggle('hidden', !unread); });
    try { if (navigator.setAppBadge) navigator.setAppBadge(unread + tasks).catch(function () { }); } catch (e) { }
  }

  /* ---------------- الدخول ---------------- */
  var ROLES = [['teacher', 'معلمة'], ['supervisor', 'مشرفة إدارية'], ['coordinator', 'منسقة'], ['social', 'أخصائية اجتماعية'], ['psych', 'أخصائية نفسية'], ['admin', 'الإدارة'], ['daily', 'حصر الحضور']];
  function renderLogin(msg) {
    var role = store('namoos_role') || 'teacher';
    app.innerHTML =
      '<main class="login">' +
      '<section class="brand">' + PATTERN +
      '<div class="school">مدرسة الشيماء الثانوية للبنات</div>' +
      '<div><h1><img src="icons/logo.png" alt="نوماس"></h1><div class="tag" style="margin-top:14px">' + T1 + '</div>' +
      '<div class="verse" style="margin-top:22px">' + VERSE + '</div><div class="vref">سورة القلم، الآية 4</div></div>' +
      '<div class="foot">منصة متابعة السلوك والانضباط وفق السياسة • العام الدراسي 2026 – 2027</div>' +
      '</section>' +
      '<section class="login-side"><form class="login-card" id="lf" autocomplete="off">' +
      '<div><h2>مرحبًا بكِ</h2><p class="sub">اختاري صفتكِ وأدخلي رقمكِ السري</p></div>' +
      '<div><div class="lbl" id="rl">الصفة</div><div class="pills" role="group" aria-labelledby="rl">' +
      ROLES.map(function (r) { return '<button type="button" class="pill" data-role="' + r[0] + '" aria-pressed="' + (r[0] === role) + '">' + r[1] + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><label class="lbl" for="pin">الرقم السري</label><input id="pin" class="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="current-password" required></div>' +
      '<div class="err" id="lerr">' + esc(msg || '') + '</div>' +
      '<button class="btn wide" type="submit">دخول</button>' +
      '<div class="note">' + ICON.lock + '<span>كل موظفة ترى صفحتها فقط، وبيانات الطالبات محفوظة خارج الموقع.</span></div>' +
      '<a class="guide-link" href="guide/">📘 دليل الاستخدام المصوّر</a>' +
      '</form></section></main>';
    $$('.pill').forEach(function (b) {
      b.onclick = function () { $$('.pill').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); role = b.dataset.role; $('#pin').focus(); };
    });
    $('#lf').onsubmit = function (e) {
      e.preventDefault();
      var pin = $('#pin').value.trim();
      if (!pin) { $('#lerr').textContent = 'أدخلي الرقم السري'; return; }
      api('login', { role: role, pin: pin }).then(function (r) {
        S.token = r.token; store('namoos_token', r.token); store('namoos_role', role);
        start(true);
      }).catch(function (err) { $('#lerr').textContent = err.message; $('#pin').select(); });
    };
    setTimeout(function () { var p = $('#pin'); if (p) p.focus(); }, 50);
  }
  function logout(silent) {
    if (window.NamoosSig) NamoosSig.reset();
    S.token = ''; S.me = null; S.boot = null; store('namoos_token', null); clearInterval(pollTimer);
    renderLogin(silent ? 'انتهت الجلسة، سجّلي الدخول مرة أخرى' : '');
  }

  /* ---------------- التشغيل ---------------- */
  var NAV = {
    teacher: [['record', 'تسجيل مخالفة'], ['mine', 'حالاتي', 'tasks'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    supervisor: [['board', 'تنظيم مهامي', 'board'], ['tasks', 'الوارد: ما سجّلتُه', 'tasksS'], ['tTasks', 'مخالفات المعلمات', 'tasksT'], ['outside', 'مخالفة خارج الصف'], ['tardy', 'التأخير الصباحي'], ['studFile', 'ملف الطالبات'], ['cases', 'كل الحالات'], ['dash', 'لوحة شعبي'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    coordinator: [['board', 'تنظيم مهامي', 'board'], ['report', 'التقرير الشهري'], ['tasks', 'المهام', 'tasks'], ['studFile', 'ملف الطالبات'], ['cases', 'كل الحالات'], ['staff', 'إجراءات المشرفات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    social: [['board', 'تنظيم مهامي', 'board'], ['tasks', 'المهام', 'tasks'], ['cases', 'كل الحالات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    psych: [['board', 'تنظيم مهامي', 'board'], ['tasks', 'المهام', 'tasks'], ['cases', 'كل الحالات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    admin: [['dash', 'لوحة التحكم'], ['report', 'التقرير الشهري'], ['tasks', 'مهام الإدارة', 'tasks'], ['studFile', 'ملف الطالبات'], ['cases', 'كل الحالات'], ['pledges', '📜 التعهدات'], ['outside', 'تسجيل مخالفة'], ['tardy', 'التأخير الصباحي'], ['staff', 'طباعة الإجراءات'], ['messages', 'الرسائل', 'messages']],
    daily: [['dTardy', 'حصيلة التأخير'], ['dAbs', 'حصيلة الغياب'], ['messages', 'الرسائل', 'messages']]
  };
  var NAV_ABS = {
    teacher: [['absRec', 'تسجيل الغياب'], ['absMine', 'غياب سجّلته'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    supervisor: [['board', 'تنظيم مهامي', 'board'], ['absTasks', 'وارد الغياب', 'abstasks'], ['absRec', 'تسجيل الغياب'], ['studFile', 'ملف الطالبات'], ['absLog', 'سجل الغياب'], ['absStud', 'متابعة الطالبات'], ['absDash', 'لوحة الغياب'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    coordinator: [['board', 'تنظيم مهامي', 'board'], ['report', 'التقرير الشهري'], ['absTasks', 'مهام الغياب', 'abstasks'], ['studFile', 'ملف الطالبات'], ['absLog', 'حالات الغياب'], ['absStud', 'متابعة الطالبات'], ['staff', 'إجراءات المشرفات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    social: [['board', 'تنظيم مهامي', 'board'], ['absTasks', 'مهام الغياب', 'abstasks'], ['absLog', 'حالات الغياب'], ['absStud', 'متابعة الطالبات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    psych: [['board', 'تنظيم مهامي', 'board'], ['absTasks', 'مهام الغياب', 'abstasks'], ['absLog', 'حالات الغياب'], ['absStud', 'متابعة الطالبات'], ['myLog', 'طباعة إجراءاتي'], ['messages', 'الرسائل', 'messages']],
    daily: [['dTardy', 'حصيلة التأخير'], ['dAbs', 'حصيلة الغياب'], ['messages', 'الرسائل', 'messages']],
    admin: [['absDash', 'لوحة الغياب'], ['report', 'التقرير الشهري'], ['absTasks', 'مهام الغياب', 'abstasks'], ['studFile', 'ملف الطالبات'], ['absLog', 'سجل الغياب'], ['absStud', 'متابعة الطالبات'], ['absDep', 'المحرومات'], ['staff', 'طباعة الإجراءات'], ['messages', 'الرسائل', 'messages']]
  };
  function hasAbs() { return !!(S.boot && S.boot.abs); }
  function navList() {
    var l = ((S.sec === 'abs' && hasAbs() ? NAV_ABS : NAV)[S.me.role] || []).slice();
    if (S.me.role !== 'teacher' && S.me.role !== 'daily') l.splice(1, 0, ['approvals', 'طلبات الاعتماد', 'appr']);
    if (S.me.role === 'admin') l.push(['store', '🗄 مخزن البيانات'], ['backup', '💾 النسخ الاحتياطية']);
    if (S.me.role !== 'daily') l.push(['mySig', '✍ توقيعي']);
    return l;
  }
  function apprPending() { return ((S.boot && S.boot.approvals) || []).filter(function (a) { return a.status === 'بانتظار الاعتماد' && a.to === S.me.name; }); }
  function setSec(sec, v) {
    S.sec = sec; store('namoos_sec', sec);
    S.view = v || navList()[0][0];
    shell(); setBadges(S.last.unread, S.last.tasks);
  }
  function start(fromLogin) {
    api('bootstrap').then(function (b) {
      S.boot = b; S.me = b.me;
      S.last = { unread: b.unread, tasks: b.tasks.length };
      S.taskCounts = b.taskCounts || { beh: b.tasks.length, abs: 0 };
      if (!S.sec) S.sec = store('namoos_sec') || 'beh';
      if (!S.view || !navList().some(function (n) { return n[0] === S.view; })) S.view = navList()[0][0];
      shell();
      setBadges(b.unread, b.tasks.length);
      if (b.tasks.length || b.unread) showTasksModal();
      absConfirmRemind(b.tasks.length || b.unread || apprPending().length ? 900 : 0);
      if (apprPending().length) setTimeout(showApprModal, b.tasks.length || b.unread ? 400 : 0);
      startPoll();
    }).catch(function (e) { if (S.token) renderLogin(e.message); });
  }
  function refresh(quiet) {
    return api('bootstrap', {}, quiet).then(function (b) { S.boot = b; S.me = b.me; S.last.tasks = b.tasks.length; S.last.unread = b.unread; S.taskCounts = b.taskCounts || S.taskCounts; setBadges(b.unread, b.tasks.length); if (['record', 'outside', 'tardy', 'messages', 'absRec', 'staff', 'studFile'].indexOf(S.view) < 0) view(S.view, true); });
  }

  function shell() {
    var me = S.me;
    app.innerHTML =
      '<header class="top"><div style="display:flex;align-items:center;gap:16px"><span class="logo"><img src="icons/logo-bar.png" alt="نوماس"></span><span class="tv verse">' + VERSE + '</span></div>' +
      '<div class="right"><div class="who"><b>أ. ' + esc(me.name) + '</b><span>' + esc(me.roleLabel) + '</span></div>' +
      '<button class="iconbtn sigbtn" id="sigb" aria-label="توقيعي" title="إضافة توقيعي">✍<span>توقيعي</span></button>' +
      '<button class="iconbtn" id="bell" aria-label="الرسائل">' + ICON.bell + '<span class="badge hidden" id="bellBadge">0</span></button>' +
      '<button class="iconbtn" id="lo" aria-label="تسجيل الخروج">' + ICON.out + '</button></div></header>' +
      '<div class="shell"><nav class="nav" aria-label="أقسام المنصة">' +
      navList().map(function (n) { return '<button data-v="' + n[0] + '"' + (S.view === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + (n[2] ? '<span class="n hidden" data-count="' + n[2] + '">0</span>' : '') + '</button>'; }).join('') +
      '</nav><main class="main" id="main"></main></div>';
    $$('.nav button').forEach(function (b) { b.onclick = function () { S.focus = ''; view(b.dataset.v); }; });
    $('#bell').onclick = function () { view('messages'); };
    $('#sigb').onclick = function () { if (window.NamoosSig) NamoosSig.open(); };
    if (window.NamoosSig && window.MutationObserver) new MutationObserver(function () { NamoosSig.decorate($('#main'), '.report .sig > div, .mylog .mlme'); if ($('#main .report')) NamoosSig.autoMine($('#main'), S.me.name); }).observe($('#main'), { childList: true, subtree: true });
    $('#lo').onclick = function () { if (confirm('تسجيل الخروج من نوماس؟')) logout(); };
    if (window.NamoosSig && me.role !== 'daily') setTimeout(function () { NamoosSig.askOnce(me.name + '|' + me.role); }, 1800);
    view(S.view);
  }

  function view(v, keepScroll) {
    S.view = v;
    $$('.nav button').forEach(function (b) { if (b.dataset.v === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var m = $('#main'); if (!m) return;
    var fn = { record: vRecord, mine: vMine, tasks: function (e) { vTasks(e); }, tTasks: vTTasks, cases: vCases, outside: vOutside, tardy: vTardy, messages: vMessages, dash: vDash, report: vReport,
      absRec: vAbsRec, absMine: vAbsMine, absTasks: vAbsTasks, absLog: vAbsLog, absStud: vAbsStud, absDep: vAbsDep, absDash: vAbsDash, dTardy: vDaily, dAbs: vDaily, myLog: vMyLog, staff: vStaff, studFile: vStudFile, pledges: vPledges, board: vBoard, mySig: vMySig, approvals: vApprovals, backup: vBackup, store: vStore }[v];
    m.innerHTML = secSwitch() + welcome() + '<div id="vw"></div>';
    $$('[data-sec]', m).forEach(function (b) { b.onclick = function () { if (b.dataset.sec !== S.sec) setSec(b.dataset.sec); }; });
    fn($('#vw'));
    if (!keepScroll) window.scrollTo(0, 0);
  }
  function secSwitch() {
    if (!hasAbs()) return '';
    return '<div class="secsw noprint" role="tablist" aria-label="القسم">' + [['beh', 'السلوك والانضباط', 'tasks'], ['abs', 'الحضور والغياب', 'abstasks']].map(function (x) {
      var n = S.taskCounts[x[0]] || 0;
      return '<button role="tab" data-sec="' + x[0] + '" aria-selected="' + (S.sec === x[0]) + '">' + x[1] + '<span class="n' + (n ? '' : ' hidden') + '" data-count="sec-' + x[0] + '">' + n + '</span></button>';
    }).join('') + '</div>';
  }
  function welcome() {
    return '<div class="welcome"><b>مرحبًا أ. ' + esc(S.me.name) + '</b><span class="tg">' + T2 + '</span></div>';
  }

  /* ---------------- توقيعي (كما في سنابل والميزان): كل حساب يضيف توقيعه ويتحكم فيه وحده ---------------- */
  function vMySig(el) {
    el.innerHTML = '<h2>✍ توقيعي</h2><div class="card"><p class="sub">توقيعكِ خاص بكِ: يُحفظ باسمكِ، ويوضع تلقائيًا في خانة توقيعكِ بكل استمارة وتقرير يحمل اسمكِ، ويمكنكِ إزالته من أي ورقة بعلامة ×.</p>' +
      '<div id="msg-cur" class="msig">جارٍ التحميل…</div><div class="row" style="gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn" id="msg-ed" type="button">✍ إضافة / تغيير توقيعي</button></div></div>';
    var show = function () {
      api('mySignature', {}, true).then(function (r) {
        var c = $('#msg-cur'); if (!c) return;
        c.innerHTML = r.data ? '<span>توقيعكِ المحفوظ:</span><img src="' + r.data + '" alt="توقيعي">' : '<span class="muted">لم تضيفي توقيعكِ بعد.</span>';
      }).catch(function (e) { var c = $('#msg-cur'); if (c) c.textContent = e.message; });
    };
    show();
    $('#msg-ed').onclick = function () { if (window.NamoosSig) { NamoosSig.reset(); NamoosSig.open(function () { show(); }); } };
  }

  /* ---------------- طلبات الاعتماد ---------------- */
  function vApprovals(el) {
    var all = (S.boot && S.boot.approvals) || [], me = S.me.name, adm = S.me.role === 'admin';
    var myStage = { supervisor: 'supervisor', coordinator: 'coordinator', social: 'social', psych: 'psych', admin: 'admin' }[S.me.role];
    var reqTxt = function (a) {
      var arr = a.kind === 'abs' ? (S.boot.abs && S.boot.abs.records) : S.boot.cases;
      var o = (arr || []).filter(function (x) { return x.id === a.caseId; })[0];
      var t = o && o.text ? o.text[myStage] : ''; return t ? '<div class="apreq"><b>المطلوب منكِ حسب السياسة:</b> ' + esc(t) + '</div>' : '';
    };
    var dt = function (x) { return esc(String(x || '').replace('T', ' ').slice(0, 16)); };
    var keyRows = function (k) { return all.filter(function (x) { return x.key === k; }); };
    var card = function (a, act) {
      var rem = !act && a.status === 'بانتظار الاعتماد' && (a.by === me || adm) && a.to !== me;
      var kr = keyRows(a.key), wdId = (a.by === me || adm) && kr.some(function (x) { return x.status === 'بانتظار الاعتماد'; }) ? a.id : '';
      var rvId = a.status === 'معتمدة' && a.approver === me && !kr.some(function (x) { return x.at > a.at && x.status === 'معتمدة' && x.id !== a.id; }) ? a.id : '';
      return '<div class="card apr"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start"><div style="min-width:0;flex:1"><b>' + esc(a.student) + '</b> <span class="muted">' + esc(a.section) + '</span> — ' + esc(a.title) +
        '<div class="muted" style="font-size:13px">من أ. ' + esc(a.by) + ' إلى أ. ' + esc(a.to) + ' — ' + dt(a.at) + (a.status === 'معتمدة' ? ' • ✔ اعتُمدت ' + dt(a.approvedAt) : ' • ⏳ لم يتم الإجراء بعد') + '</div>' + (window.NamoosForms && NamoosForms.trail ? NamoosForms.trail(keyRows(a.key)) : '') + (act ? reqTxt(a) : '') + '</div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn' + (act ? '' : ' sec') + '" type="button" data-apr="' + esc(a.id) + '">' + (act ? '✔ فتح والاعتماد بالتوقيع' : '🖨 فتح الاستمارة') + '</button>' +
        '<button class="btn sec" type="button" data-apdl="' + esc(a.id) + '">⬇ تحميل نسخة</button>' +
        (rem ? '<button class="btn sec" type="button" data-rem="' + esc(a.id) + '">🔔 تذكير أ. ' + esc(a.to) + '</button>' : '') +
        (wdId && !act ? '<button class="btn sec" type="button" data-wd="' + esc(wdId) + '">↩ سحب الطلب</button>' : '') +
        (rvId ? '<button class="btn sec" type="button" data-rv="' + esc(rvId) + '">↩ إلغاء اعتمادي</button>' : '') + '</div></div></div>';
    };
    var sec = function (t, l, act, empty) { return '<h3>' + t + ' (' + l.length + ')</h3>' + (l.length ? l.map(function (a) { return card(a, act); }).join('') : '<p class="muted">' + (empty || 'لا يوجد.') + '</p>'); };
    var toMe = all.filter(function (a) { return a.to === me && a.status === 'بانتظار الاعتماد'; });
    var seenK = {};
    var byMe = all.filter(function (a) { if (a.by !== me || seenK[a.key]) return false; seenK[a.key] = 1; return true; });
    var mon = adm ? all.filter(function (a) { return a.status === 'بانتظار الاعتماد' && a.to !== me; }) : [];
    var doneMe = all.filter(function (a) { return a.to === me && a.status === 'معتمدة'; });
    el.innerHTML = '<h2>طلبات الاعتماد</h2><p class="sub">الاستمارات تُرسل للاعتماد داخل المنصة: تفتحينها، تضيفين توقيعكِ، وتنفّذين الإجراء المطلوب منكِ، ثم «✔ اعتماد وتوقيع» فتعود موقّعة لمن أرسلتها.</p>' +
      sec('يرجى اعتمادها منكِ', toMe, true, 'لا توجد طلبات تنتظركِ 🌿') +
      (adm ? sec('متابعة الإدارة: أُرسلت للاعتماد ولم يتم الإجراء بعد', mon, false) : '') +
      sec('ما أرسلتُه للاعتماد', byMe, false) +
      (doneMe.length ? sec('ما اعتمدتُه', doneMe.slice(0, 50), false) : '');
    $$('[data-apr]', el).forEach(function (b) { b.onclick = function () {
      var a = all.filter(function (x) { return x.id === b.dataset.apr; })[0]; if (!a || !window.NamoosForms) return;
      NamoosForms._open(a.form, a.kind, a.caseId, a);
    }; });
    $$('[data-apdl]', el).forEach(function (b) { b.onclick = function () {
      var a = all.filter(function (x) { return x.id === b.dataset.apdl; })[0]; if (a && window.NamoosForms) NamoosForms.download(a.form, a.kind, a.caseId);
    }; });
    [['data-wd', 'withdrawApproval', 'سحب طلب الاعتماد', '↩ سُحب الطلب'], ['data-rv', 'revokeApproval', 'إلغاء اعتمادكِ', '↩ أُلغي اعتمادكِ']].forEach(function (z) {
      $$('[' + z[0] + ']', el).forEach(function (b) { b.onclick = function () {
        if (!confirm(z[2] + '؟')) return; b.disabled = true;
        api(z[1], { id: b.getAttribute(z[0]) }).then(function () { toast(z[3], 'ok'); return refresh(true); }).then(function () { view('approvals'); }).catch(function (e) { b.disabled = false; fail(e); });
      }; });
    });
    $$('[data-rem]', el).forEach(function (b) { b.onclick = function () {
      b.disabled = true; api('remindApproval', { id: b.dataset.rem }).then(function () { toast('🔔 أُرسل التذكير', 'ok'); return refresh(true); }).then(function () { view('approvals'); }).catch(function (e) { b.disabled = false; fail(e); });
    }; });
  }
  /* ---------------- النسخ الاحتياطية (كما في سنابل) ---------------- */
  /* ---------------- مخزن البيانات: الإدارة ترفع سجل القيد وبيانات الموظفات من جهازها ----------------
   * يُقرأ الملف داخل المتصفح ويُرسل مباشرة إلى خادم المدرسة (Apps Script) فيُحفظ في ملف بيانات نوماس — لا يمر بأي طرف آخر. */
  var ST_F = {
    st: [['name', 'اسم الطالبة', /^(اسم|الاسم)$|^اسم الطالب/], ['grade', 'الصف (إن كان منفصلًا عن الشعبة)', /^الصف$|^الصف |المستوى/], ['section', 'الشعبة', /الشعب|الفصل/], ['qid', 'الرقم الشخصي', /الرقم الشخصي|رقم شخصي|الهوية|QID|^الرقم$/i],
      ['nat', 'الجنسية', /الجنسي/], ['guardian', 'اسم ولي الأمر', /^اسم ولي|^ولي ال(أ|ا)مر$/], ['rel', 'صلة القرابة', /القرابة/], ['phone', 'هاتف ولي الأمر', /هاتف ولي|جوال ولي/], ['mother', 'هاتف الأم', /(هاتف|جوال|رقم)\s*(ال)?(أ|ا)م$/], ['father', 'هاتف الأب', /(هاتف|جوال|رقم)\s*(ال)?(أ|ا)ب$/], ['other', 'رقم آخر', /رقم آخر|رقم اخر|الطوارئ/]],
    sf: [['name', 'اسم الموظفة', /الاسم|اسم/], ['role', 'الصفة', /الصفة|الوظيف|المسمى/], ['email', 'البريد الإلكتروني', /البريد|الإيميل|email/i], ['pin', 'الرقم السري (للجديدات فقط، اختياري)', /السري|PIN/i], ['sections', 'الشعب (للمعلمات، اختياري)', /الشعب/]]
  };
  var GRADE_W = { 'العاشر': 10, 'الحادي عشر': 11, 'الثاني عشر': 12 };
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve();
    return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; sc.onload = ok; sc.onerror = function () { no(new Error('تعذّر تحميل قارئ ملفات Excel، تأكدي من الاتصال')); }; document.head.appendChild(sc); });
  }
  function vStore(el) {
    el.innerHTML = '<h2>🗄 مخزن البيانات</h2><p class="sub">ترفع الإدارة من جهازها ملف سجل القيد وبيانات الموظفات، فيُقرأ الملف داخل المتصفح ويُحفظ مباشرة في ملف بيانات نوماس على خادم المدرسة. ' +
      'التحديث بالدمج فقط: تُضاف الجديدات، وتُحدَّث بيانات التواصل للموجودات، ولا يُحذف أي سجل، ولا يُمس الرقم السري لموظفة موجودة.</p>' +
      '<div id="stinfo" class="card muted">جارٍ قراءة المخزن…</div>' +
      ['st', 'sf'].map(function (k) {
        return '<div class="card"><h3 style="margin:0 0 6px">' + (k === 'st' ? '🎓 سجل القيد (الطالبات)' : '👩‍🏫 بيانات الموظفات') + '</h3>' +
          '<p class="sub" style="margin:0 0 10px">' + (k === 'st' ? 'ملف Excel أو CSV فيه صف عناوين، مثل تصدير سجل القيد من النظام. يلزم عمودا الاسم والشعبة، والباقي اختياري.' : 'ملف Excel أو CSV فيه الاسم والصفة على الأقل. الصفات المعتمدة: معلمة، مشرفة إدارية، منسقة شؤون الطالبات، أخصائية اجتماعية، أخصائية نفسية، الإدارة، النائب الإداري، حصر الحضور.') + '</p>' +
          '<label class="btn sec" style="cursor:pointer">📂 اختاري الملف<input type="file" id="f_' + k + '" accept=".xlsx,.xls,.csv" hidden></label> <span class="muted" id="fn_' + k + '"></span>' +
          '<div id="map_' + k + '"></div></div>';
      }).join('');
    api('storeInfo', {}, true).then(function (r) {
      var x = $('#stinfo'); if (x) x.innerHTML = '<b>في المخزن الآن:</b> ' + r.students + ' طالبة في ' + r.sections + ' شعبة (' + r.withQid + ' منهن بالرقم الشخصي) · ' + r.staff + ' موظفة';
    }).catch(function (e) { var x = $('#stinfo'); if (x) x.textContent = e.message; });
    ['st', 'sf'].forEach(function (k) {
      $('#f_' + k).onchange = function () {
        var f = this.files[0]; if (!f) return; $('#fn_' + k).textContent = f.name;
        var box = $('#map_' + k); box.innerHTML = '<p class="muted">جارٍ قراءة الملف…</p>';
        loadXLSX().then(function () { return f.arrayBuffer(); }).then(function (buf) {
          var R = storeRead(k, XLSX.read(buf, { type: 'array' }));
          if (!R.rows.length) { box.innerHTML = '<p class="muted">لم أجد في الملف صف عناوين فيه «الاسم» مع عمود آخر معروف (الشعبة، الصف، الرقم الشخصي…). تأكدي أنه ملف سجل القيد بصيغة Excel.</p>'; return; }
          storeMap(k, box, R.head, R.rows, R.note);
        }).catch(function (e) { box.innerHTML = '<p class="muted">' + esc(e.message) + '</p>'; });
      };
    });
  }
  /* قراءة كل أوراق الملف: صف العناوين = أكثر صف فيه عناوين معروفة، والشعبة من عمودها أو من اسم الورقة أو عنوانها */
  function storeRead(k, wb) {
    var F = ST_F[k], head = [], rows = [], used = 0, secCol = 'الشعبة (من عنوان الورقة)', hasSecCol = false;
    var secOf = function (t) { var m = String(t || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).match(/\b(1[0-2])\s*[-\/\\]\s*(\d{1,2})\b/); return m ? Number(m[1]) + '-' + Number(m[2]) : ''; };
    wb.SheetNames.forEach(function (sn) {
      var ws = wb.Sheets[sn], mr = 0, mc = 0;
      Object.keys(ws).forEach(function (key) { if (key.charAt(0) === '!') return; var c = XLSX.utils.decode_cell(key); if (c.r > mr) mr = c.r; if (c.c > mc) mc = c.c; });
      ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: mr, c: mc } }); /* بعض ملفات الأنظمة تحمل نطاقًا ناقصًا فيُقرأ جزء منها فقط */
      var A = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }), best = -1, bs = 1;
      for (var i = 0; i < Math.min(40, A.length); i++) {
        var sc = 0, hasName = false;
        A[i].forEach(function (c) { c = String(c).trim(); if (!c || c.length > 40) return; if (F[0][2].test(c)) hasName = true; if (F.some(function (f) { return f[2].test(c); })) sc++; });
        if (hasName && sc > bs) { bs = sc; best = i; }
      }
      if (best < 0) return;
      used++;
      var H = A[best].map(function (h) { return String(h).replace(/\s+/g, ' ').trim(); });
      var sec = secOf(sn); for (var j = 0; j < best && !sec; j++) sec = secOf(A[j].join(' '));
      H.forEach(function (h) { if (h && head.indexOf(h) < 0) head.push(h); });
      if (sec && head.indexOf(secCol) < 0) { head.push(secCol); hasSecCol = true; }
      A.slice(best + 1).forEach(function (r) {
        if (!r.some(function (c) { return String(c).trim(); })) return;
        var o = head.map(function () { return ''; });
        H.forEach(function (h, j) { if (h) o[head.indexOf(h)] = r[j]; });
        if (sec) o[head.indexOf(secCol)] = sec;
        rows.push(o);
      });
    });
    rows.forEach(function (r) { while (r.length < head.length) r.push(''); });
    return { head: head, rows: rows, note: used > 1 ? 'قُرئت ' + used + ' أوراق من الملف ودُمجت.' : '' };
  }
  function storeMap(k, box, head, rows, note) {
    var F = ST_F[k], used = {};
    var guess = F.map(function (f) { var j = -1; head.forEach(function (h, i) { if (j < 0 && !used[i] && f[2].test(h)) j = i; }); if (j >= 0) used[j] = 1; return j; });
    if (k === 'st' && guess[2] < 0) { var sc2 = head.indexOf('الشعبة (من عنوان الورقة)'); if (sc2 >= 0) guess[2] = sc2; }
    box.innerHTML = (note ? '<p class="muted" style="margin:10px 0 0">' + esc(note) + '</p>' : '') + '<p style="margin:10px 0 6px">قُرئ <b>' + rows.length + '</b> صفًا. طابقي كل حقل بعمود الملف (اخترتُ المطابقة تلقائيًا، عدّليها عند الحاجة):</p>' +
      '<div class="tw"><table class="t"><tbody>' + F.map(function (f, i) {
        return '<tr><td style="white-space:nowrap">' + esc(f[1]) + '</td><td><select data-fk="' + f[0] + '"><option value="-1">— لا يوجد —</option>' + head.map(function (h, j) { return '<option value="' + j + '"' + (guess[i] === j ? ' selected' : '') + '>' + esc(h || ('عمود ' + (j + 1))) + '</option>'; }).join('') + '</select></td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div id="pv_' + k + '"></div><div class="row" style="gap:10px;margin-top:10px"><button class="btn" id="go_' + k + '" type="button">💾 حفظ في المخزن</button></div><div id="rs_' + k + '"></div>';
    var build = function () {
      var M = {}; $$('[data-fk]', box).forEach(function (sl) { M[sl.dataset.fk] = Number(sl.value); });
      return rows.map(function (r) {
        var o = {}; F.forEach(function (f) { o[f[0]] = M[f[0]] >= 0 ? String(r[M[f[0]]] == null ? '' : r[M[f[0]]]).trim() : ''; });
        if (k === 'st' && o.grade) { var g = GRADE_W[o.grade.replace(/^الصف\s*/, '').trim()] || (o.grade.match(/\d{1,2}/) || [''])[0]; if (g && /^\d{1,2}$/.test(o.section.replace(/\D/g, '')) && !/\d\s*[-\/]\s*\d/.test(o.section)) o.section = g + '-' + o.section.replace(/\D/g, ''); }
        if (k === 'st') { if (o.rel && o.guardian && !/\(/.test(o.guardian)) o.guardian += ' (' + o.rel.replace(/\s+/g, ' ') + ')'; delete o.rel; }
        delete o.grade; return o;
      }).filter(function (o) { return o.name; });
    };
    var preview = function () {
      var L = build(), cols = F.filter(function (f) { return f[0] !== 'grade' && f[0] !== 'rel'; });
      $('#pv_' + k).innerHTML = '<p class="muted" style="margin:10px 0 4px">معاينة أول 5 صفوف من ' + L.length + ':</p><div class="tw"><table class="t"><thead><tr>' + cols.map(function (f) { return '<th>' + esc(f[1].replace(/ \(.*\)/, '')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        L.slice(0, 5).map(function (o) { return '<tr>' + cols.map(function (f) { return '<td style="white-space:nowrap"' + (f[0] === 'section' ? ' dir="ltr"' : '') + '>' + esc(o[f[0]]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    };
    $$('[data-fk]', box).forEach(function (sl) { sl.onchange = preview; }); preview();
    $('#go_' + k).onclick = function () {
      var L = build(), b = this;
      if (k === 'st' && L.some(function (o) { return !o.section; })) { toast('يوجد طالبات بلا شعبة — طابقي عمود الشعبة أولًا'); return; }
      b.disabled = true; b.textContent = 'جارٍ الحفظ…';
      api(k === 'st' ? 'importStudents' : 'importStaff', { rows: L }).then(function (r) {
        b.textContent = '✔ تم الحفظ';
        $('#rs_' + k).innerHTML = '<div class="card" style="margin-top:10px;background:var(--ok-l)"><b>تم الحفظ في المخزن:</b> أُضيفت ' + r.added + '، وحُدّثت ' + r.updated + '، وبدون تغيير ' + r.same + (r.skipped ? '، وتُجوهل ' + r.skipped + ' (ناقص أو مكرر)' : '') + '.' +
          (r.diff && r.diff.length ? '<p style="margin:8px 0 4px"><b>تنبيه:</b> ' + r.diff.length + ' طالبة اختلف اسمها أو شعبتها في الملف عن المخزن. لم يُغيَّر ذلك حفاظًا على ربط حالاتها، وعدّليه يدويًا في المخزن إن كان صحيحًا:</p><ul>' + r.diff.slice(0, 30).map(function (d) { return '<li>' + esc(d.old) + ' ← ' + esc(d.now) + '</li>'; }).join('') + '</ul>' : '') +
          (r.badRole && r.badRole.length ? '<p style="margin:8px 0 4px"><b>صفة غير معتمدة (لم تُغيَّر):</b> ' + esc(r.badRole.join('، ')) + '</p>' : '') +
          (r.newPins && r.newPins.length ? '<p style="margin:8px 0 4px"><b>الأرقام السرية للموظفات الجديدات</b> (تظهر هنا مرة واحدة، انسخيها):</p><div class="tw"><table class="t"><tbody>' + r.newPins.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.role) + '</td><td dir="ltr"><b>' + esc(p.pin) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>';
        api('storeInfo', {}, true).then(function (x) { var t = $('#stinfo'); if (t) t.innerHTML = '<b>في المخزن الآن:</b> ' + x.students + ' طالبة في ' + x.sections + ' شعبة (' + x.withQid + ' منهن بالرقم الشخصي) · ' + x.staff + ' موظفة'; });
      }).catch(function (e) { b.disabled = false; b.textContent = '💾 حفظ في المخزن'; toast(e.message); });
    };
  }
  function vBackup(el) {
    el.innerHTML = '<h2>💾 النسخ الاحتياطية</h2><p class="sub">نسخة كاملة من بيانات نوماس (الشيت بكل أوراقه) تُحفظ في مجلد «نسخ نوماس الاحتياطية» على Google Drive. لا تُحذف أي نسخة، ويمكنكِ فتح أي نسخة واسترجاع ما تحتاجينه منها.</p><div id="bkx" class="card">جارٍ التحميل…</div>';
    var draw = function (r) {
      var x = $('#bkx'); if (!x) return;
      x.innerHTML = '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><button class="btn" id="bknow" type="button">💾 حفظ نسخة الآن</button>' +
        '<label class="mlchk"><input type="checkbox" id="bkauto"' + (r.auto ? ' checked' : '') + '> نسخة تلقائية كل أسبوع (الخميس 2 ظهرًا)</label>' +
        (r.folder ? '<a class="btn sec" href="' + esc(r.folder) + '" target="_blank" rel="noopener">📁 فتح مجلد النسخ</a>' : '') + '</div>' +
        '<h3>آخر النسخ (' + (r.list || []).length + ')</h3>' + ((r.list || []).length ? '<div class="tw"><table class="t"><thead><tr><th>النسخة</th><th>التاريخ</th><th></th></tr></thead><tbody>' + r.list.map(function (b) {
          return '<tr><td>' + esc(b.name) + '</td><td class="nw">' + esc(b.at) + '</td><td><a href="' + esc(b.url) + '" target="_blank" rel="noopener">فتح</a></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">لا توجد نسخ بعد.</p>');
      $('#bknow').onclick = function () { var b = this; b.disabled = true; b.textContent = 'جارٍ الحفظ…'; api('backupNow').then(function (r2) { toast('✔ حُفظت نسخة: ' + r2.made.name, 'ok', 5000); draw(r2); }).catch(function (e) { b.disabled = false; b.textContent = '💾 حفظ نسخة الآن'; fail(e); }); };
      $('#bkauto').onchange = function () { var on = this.checked; api('setAutoBackup', { on: on }).then(function (r2) { toast(on ? '✔ فُعّلت النسخة الأسبوعية التلقائية' : 'أُوقفت النسخة التلقائية', 'ok'); draw(r2); }).catch(fail); };
    };
    api('backups', {}, true).then(draw).catch(function (e) { var x = $('#bkx'); if (x) x.textContent = e.message; });
  }
  /* تذكير المشرفة بالغياب المبدئي (بدون عذر حتى التأكيد): نعم ← تحدد الآن، لا ← تذكير لاحق */
  function absProv() { var A = S.boot && S.boot.abs; return S.me.role === 'supervisor' && A ? (A.records || []).filter(function (a) { return a.provisional; }) : []; }
  var absRemT = null;
  function absConfirmRemind(delay) {
    clearTimeout(absRemT);
    var snooze = 0; try { snooze = +localStorage.getItem('nm_absrem') || 0; } catch (e) {}
    var wait = Math.max(delay || 0, snooze - Date.now());
    absRemT = setTimeout(function () {
      var L = absProv(); if (!L.length || document.getElementById('acm')) return;
      var old = L.filter(function (a) { return a.decLate; }).length;
      var m = document.createElement('div'); m.className = 'modal'; m.id = 'acm';
      m.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="acmh"><h2 id="acmh">🔔 تذكير: غياب لم يُؤكَّد</h2>' +
        '<p>لديكِ <b>' + L.length + '</b> ' + (L.length === 1 ? 'طالبة غيابها مسجّل' : L.length === 2 ? 'طالبتان غيابهما مسجّل' : 'طالبات غيابهن مسجّل') + ' مبدئيًا <b>بدون عذر</b> ولم يُؤكَّد بعد' + (old ? '، منها <b>' + old + '</b> تجاوزت المهلة' : '') + '.</p>' +
        '<p>هل تحتاجين إلى تحديد حالة الغياب (بعذر أو بدون عذر مؤكد)؟</p>' +
        '<div class="row" style="gap:10px"><button class="btn" id="acy" type="button">نعم، أحددها الآن</button><button class="btn sec" id="acn" type="button">لا، ذكّريني لاحقًا</button></div></div>';
      document.body.appendChild(m);
      $('#acy').onclick = function () { m.remove(); var t = document.getElementById('tm'); if (t) t.remove(); setSec('abs', 'absTasks'); };
      $('#acn').onclick = function () { m.remove(); var t = Date.now() + 3 * 3600 * 1000; try { localStorage.setItem('nm_absrem', t); } catch (e) {} absConfirmRemind(3 * 3600 * 1000); };
    }, wait);
  }
  function showApprModal() {
    if (document.getElementById('apm')) return;
    var n = apprPending().length; if (!n) return;
    var m = document.createElement('div'); m.className = 'modal'; m.id = 'apm';
    m.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="apmh"><h2 id="apmh">✍ يرجى الاعتماد</h2><p>لديكِ <b>' + n + '</b> ' + (n === 1 ? 'استمارة مرسلة إليكِ تنتظر' : 'استمارات مرسلة إليكِ تنتظر') + ' اعتمادكِ وتوقيعكِ وتنفيذ الإجراء المطلوب.</p>' +
      '<div class="row" style="gap:10px"><button class="btn" id="apgo" type="button">عرض طلبات الاعتماد</button><button class="btn sec" id="apx" type="button">لاحقًا</button></div></div>';
    document.body.appendChild(m);
    $('#apgo').onclick = function () { m.remove(); var t = document.getElementById('tm'); if (t) t.remove(); view('approvals'); };
    $('#apx').onclick = function () { m.remove(); };
  }

  /* ---------------- نافذة المهام عند الدخول ---------------- */
  function showTasksModal() {
    var b = S.boot, t = b.tasks;
    var m = document.createElement('div'); m.className = 'modal'; m.id = 'tm';
    var goView = S.me.role === 'teacher' ? 'mine' : S.me.role === 'daily' ? 'dTardy' : 'tasks';
    m.innerHTML = '<div class="box" role="dialog" aria-modal="true" aria-labelledby="tmh">' +
      '<h3 id="tmh">مرحبًا أ. ' + esc(S.me.name) + '</h3>' +
      (t.length ? '<p class="sub">لديكِ <b>' + t.length + '</b> ' + (t.length === 1 ? 'مهمة' : 'مهام') + ' بانتظار إجرائكِ' + (t.some(function (x) { return x.late; }) ? '، منها متأخرة ⛔' : '') + ':</p>' +
        '<div class="items">' + t.slice(0, 6).map(function (x) {
          return '<div class="task' + (x.late ? ' late' : '') + '"><div><b>' + esc(x.title) + '</b> <span class="chip ' + (x.sec === 'abs' ? 'ap' : 'tq') + '">' + (x.sec === 'abs' ? 'غياب' : 'سلوك') + '</span><div class="sub">' + esc(x.sub) + '</div></div>' +
            '<button class="btn sm" data-go="' + esc(x.id) + '">انتقلي إليها</button></div>';
        }).join('') + '</div>' +
        (t.length > 6 ? '<p class="sub">و' + (t.length - 6) + ' مهام أخرى في صفحة المهام.</p>' : '') : '') +
      (b.unread ? '<div class="task"><div><b>لديكِ ' + b.unread + ' ' + (b.unread === 1 ? 'رسالة جديدة' : 'رسائل جديدة') + '</b></div><button class="btn sm sec" data-go="__msgs">فتح الرسائل</button></div>' : '') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center"><span id="nbtn"></span>' +
      '<button class="btn" data-go="__all">' + (t.length ? 'ابدئي بالمهام' : 'متابعة') + '</button></div></div>';
    document.body.appendChild(m);
    renderModalNotifyBtn();
    $$('[data-go]', m).forEach(function (btn) {
      btn.onclick = function () {
        var g = btn.dataset.go; m.remove();
        if (g === '__msgs') return view('messages');
        var task = g === '__all' ? t[0] : t.filter(function (x) { return x.id === g; })[0];
        S.focus = task ? task.id : '';
        if (!task) return view(S.view);
        var sec = task.sec === 'abs' ? 'abs' : 'beh';
        var target = sec === 'abs' ? 'absTasks' : goView;
        if (sec !== S.sec) setSec(sec, target); else view(target);
      };
    });
  }
  function renderModalNotifyBtn() {
    var el = $('#nbtn'); if (!el) return;
    if ('Notification' in window && Notification.permission === 'default') {
      el.innerHTML = '<button class="btn sm sec" type="button">🔔 تفعيل تنبيهات الجهاز</button>';
      el.firstChild.onclick = askNotify;
    } else el.innerHTML = '';
  }

  /* ---------------- مكونات مشتركة ---------------- */
  function datesOptions(sel, min) {
    var d = (S.boot.dates || []).slice().reverse().filter(function (x) { return !min || x >= min; });
    if (!sel) sel = d.indexOf(S.boot.today) >= 0 ? S.boot.today : d[0];
    return d.map(function (x) { return '<option value="' + x + '"' + (x === sel ? ' selected' : '') + '>' + arFull(x) + (x === S.boot.today ? ' (اليوم)' : '') + '</option>'; }).join('');
  }
  function searchList(id, placeholder) {
    return '<div class="search"><input class="inp" id="' + id + '" type="search" placeholder="' + placeholder + '" aria-label="' + placeholder + '">' + ICON.search + '</div>';
  }
  function step(n, title, body, state) {
    return '<section class="step card ' + (state || '') + '"><div class="sh"><span class="num">' + n + '</span>' + title + '</div>' + body + '</section>';
  }
  function violationList(listEl, items, selected, q, onPick) {
    var qn = norm(q);
    var groups = {};
    items.filter(function (v) { return !qn || norm(v.label + ' ' + (v.short || '')).indexOf(qn) >= 0; }).forEach(function (v) { (groups[v.degree] = groups[v.degree] || []).push(v); });
    var html = Object.keys(groups).map(function (g) {
      return '<div class="grp">' + esc(g.indexOf('الدرجة') === 0 ? g : 'الدرجة ' + g) + '</div>' + groups[g].map(function (v) {
        var label = v.label.replace(/^\((الأولى|الثانية|الثالثة|الرابعة)\)\s*/, '');
        return '<button type="button" data-v="' + esc(v.label) + '" aria-pressed="' + (v.label === selected) + '"><span>' + esc(label) + '</span>' +
          (v.cat === 2 ? '<span class="chip red">بلاغ فوري</span>' : '') + '</button>';
      }).join('');
    }).join('') || '<div class="empty">لا توجد مخالفة بهذا الاسم — جرّبي كلمة أخرى</div>';
    listEl.innerHTML = html;
    $$('button', listEl).forEach(function (b) { b.onclick = function () { onPick(b.dataset.v); }; });
  }
  // رصيد الطالبة: المتبقي للإنذار ولعدم الأهلية (الغياب)، والمتبقي حتى التأخير السابع (يُصفَّر كل فصل)
  function balChip(sec, name, kind) {
    var B = (S.boot && S.boot.balance || {})[sec + '|' + name]; if (!B) return '';
    if (kind === 'tardy') {
      var c = B.tl <= 0 ? 'bad' : B.tl <= 2 ? 'warn' : '';
      return '<span class="bal ' + c + '">تأخير هذا الفصل ' + B.t + (B.tl > 0 ? ' • متبقٍ ' + B.tl + ' حتى السابع (يُحتسب يوم غياب)' : ' • تجاوزت السابع: كل تأخير يُحتسب يوم غياب') + '</span>';
    }
    var parts = ['بدون عذر ' + B.u];
    if (B.w !== null && B.w !== undefined) parts.push('متبقٍ للإنذار ' + B.w);
    if (B.el !== null && B.el !== undefined) parts.push(B.el < 0 ? 'غير مؤهلة لـ' + B.ex : 'متبقٍ لعدم الأهلية ' + (B.el + 1) + ' (' + B.ex.replace(/^اختبار\s*/, '') + ')');
    var cl = B.el !== null && B.el < 0 ? 'bad' : (B.el !== null && B.el <= 1) || B.w === 1 ? 'warn' : '';
    return '<span class="bal ' + cl + '">' + parts.join(' • ') + '</span>';
  }
  function studentList(listEl, names, selected, q, onPick) {
    var qn = norm(q);
    var f = names.filter(function (n) { return !qn || norm(n).indexOf(qn) >= 0; });
    listEl.innerHTML = f.map(function (n) { return '<button type="button" data-s="' + esc(n) + '" aria-pressed="' + (n === selected) + '"><span>' + esc(n) + '</span></button>'; }).join('') || '<div class="empty">لا توجد طالبة بهذا الاسم</div>';
    $$('button', listEl).forEach(function (b) { b.onclick = function () { onPick(b.dataset.s); }; });
  }
  function listOptions(key, sel) {
    return '<option value="">— اختاري —</option>' + (S.boot.lists[key] || []).map(function (x) { return '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
  }
  function tel(phone) { return phone ? '<a href="tel:' + esc(phone.replace(/\s/g, '')) + '">' + esc(phone) + '</a>' : ''; }
  // أرقام التواصل: رقم الأم أولًا إن كان مسجّلًا ثم رقم الأب ثم الأرقام الأخرى — كل رقم بمسمّاه، والمشرفة تختار
  function telAll(phones, phone) {
    phones = (phones || []).filter(function (p) { return p && p.num; });
    if (!phones.length) return tel(phone || '');
    return phones.map(function (p) { return '<span class="ph"><b>' + esc(p.label) + ':</b> ' + tel(p.num) + '</span>'; }).join(' ');
  }

  /* =====================================================
   *  المعلمة: تسجيل مخالفة صفية — خطوات متتالية
   * ===================================================== */
  function vRecord(el) {
    var b = S.boot, R = S.rec;
    if (R.asg == null && b.assignments.length === 1) R.asg = 0;
    if (!R.date) R.date = (b.dates.indexOf(b.today) >= 0 ? b.today : b.dates[b.dates.length - 1]);
    var a = R.asg != null ? b.assignments[R.asg] : null;
    var s1 = a ? 'done' : '', s2 = a ? 'done' : 'locked', s3 = !a ? 'locked' : (R.student ? 'done' : ''), s4 = !R.student ? 'locked' : (R.violation ? 'done' : '');
    el.innerHTML =
      '<div><h2 class="pt">تسجيل مخالفة صفية</h2><p class="sub">أربع خطوات، وبعدها يظهر لكِ المطلوب منكِ حسب السياسة.</p></div>' +
      step(1, 'المادة والشعبة', '<div class="opts">' + b.assignments.map(function (x, i) {
        return '<button type="button" class="opt" data-a="' + i + '" aria-pressed="' + (R.asg === i) + '">' + esc(subj(x.subject)) + ' • ' + esc(x.section) + '</button>';
      }).join('') + (b.assignments.length ? '' : '<div class="sub">لا توجد مواد مسندة لكِ في الجدول — تواصلي مع الإدارة</div>') + '</div>', s1) +
      step(2, 'التاريخ', '<select class="inp" id="rd" aria-label="التاريخ">' + datesOptions(R.date) + '</select>', s2) +
      step(3, 'الطالبة', searchList('rsq', 'ابحثي باسم الطالبة') + '<div class="list" id="rsl"></div>', s3) +
      step(4, 'المخالفة', searchList('rvq', 'ابحثي عن المخالفة: تأخر، هاتف، كتب…') + '<div class="list" id="rvl"></div>', s4) +
      '<div id="rres"></div>' +
      '<button class="btn wide" id="rsave" ' + (a && R.student && R.violation ? '' : 'disabled') + '>تسجيل المخالفة</button>';
    $$('[data-a]', el).forEach(function (x) { x.onclick = function () { R.asg = Number(x.dataset.a); R.student = ''; vRecord(el); var q = $('#rsq'); if (q) q.focus(); }; });
    $('#rd').onchange = function () { R.date = this.value; };
    if (a) {
      var names = b.students[a.section] || [];
      var drawS = function () { studentList($('#rsl'), names, R.student, $('#rsq').value, function (n) { R.student = n; vRecord(el); var q = $('#rvq'); if (q) q.focus(); }); };
      $('#rsq').oninput = drawS; drawS();
    }
    if (R.student) {
      var drawV = function () { violationList($('#rvl'), b.violations, R.violation, $('#rvq').value, function (v) { R.violation = v; vRecord(el); $('#rsave').focus(); $('#rsave').scrollIntoView({ block: 'center', behavior: 'smooth' }); }); };
      $('#rvq').oninput = drawV; drawV();
    }
    $('#rsave').onclick = function () {
      api('recordTeacher', { subject: a.subject, section: a.section, date: R.date, student: R.student, violation: R.violation }).then(function (r) {
        b.records.unshift(r.record);
        R.student = ''; R.violation = '';
        el.innerHTML = '<div><h2 class="pt">تم تسجيل المخالفة</h2><p class="sub">الخطوة التالية: نفّذي الإجراء ثم وثّقيه هنا.</p></div><div id="rdoc"></div>';
        docTeacher($('#rdoc'), r.record, r.guardian, function () { vRecord(el); });
        el.scrollIntoView({ behavior: 'smooth' });
      }).catch(fail);
    };
  }

  /** توثيق المعلمة لإجرائها، ثم التحويل التلقائي */
  function docTeacher(box, rec, guardian, onNew) {
    var needG = rec.guardianRequired;
    box.innerHTML =
      '<div class="policy"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h3>المطلوب منكِ حسب السياسة</h3>' +
      '<div class="meta" style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip ' + degCls(rec.degree) + '">الدرجة ' + esc(rec.degree) + '</span>' +
      (rec.cat === 1 ? '<span class="chip dark">التنبيه ' + rec.alert + '</span>' : '<span class="chip red">بلاغ فوري</span>') + '</div></div>' +
      '<div class="act">' + esc(rec.action) + '</div>' +
      '<div class="sub">' + esc(rec.student) + ' • ' + esc(rec.section) + ' • ' + esc(subj(rec.subject)) + ' • ' + arFull(rec.date) + '</div>' +
      (needG && guardian ? '<div class="tel">' + ICON.phone + '<span>ولي الأمر: ' + esc(guardian.name) + ' • ' + telAll(guardian.phones, guardian.phone) + '</span></div>' : '') +
      (rec.transferRequired ? '<div class="note" style="background:#fff">بعد التوثيق تُحوَّل الحالة تلقائيًا إلى المشرفة الإدارية، وتصلها رسالة وتنبيه.</div>' : '') +
      '</div>' +
      '<form class="card grid g3" id="tdf" style="margin-top:14px">' +
      '<div class="field"><label class="lbl" for="tdone">هل نفّذتِ الإجراء؟</label><select class="inp" id="tdone"><option value="نعم"' + (rec.done !== 'لا' ? ' selected' : '') + '>نعم، نفّذته</option><option value="لا"' + (rec.done === 'لا' ? ' selected' : '') + '>ليس بعد</option></select></div>' +
      (needG ? '<div class="field"><label class="lbl" for="tct">التواصل مع ولي الأمر</label><select class="inp" id="tct">' + listOptions('التواصل مع ولي الأمر', rec.contact) + '</select></div>' +
        '<div class="field"><label class="lbl" for="tcd">تاريخ التواصل</label><select class="inp" id="tcd">' + datesOptions(rec.contactDate || '', rec.date) + '</select></div>' : '') +
      '<div class="field"><label class="lbl" for="tnt">ملاحظات (اختياري)</label><select class="inp" id="tnt">' + listOptions('ملاحظات المعلمة', rec.notes) + '</select></div>' +
      '<div class="field" style="grid-column:1/-1"><button class="btn wide" type="submit">' + (rec.transferRequired && !rec.transferNo ? 'حفظ التوثيق وتحويل الحالة للمشرفة' : 'حفظ التوثيق') + '</button></div>' +
      '</form>';
    $('#tdf', box).onsubmit = function (e) {
      e.preventDefault();
      var data = { id: rec.id, done: $('#tdone', box).value, notes: $('#tnt', box).value };
      if (needG) {
        data.contact = $('#tct', box).value; data.contactDate = $('#tcd', box).value;
        if (data.done === 'نعم' && !data.contact) { toast('السياسة تطلب التواصل مع ولي الأمر — اختاري طريقة التواصل', 'bad'); return; }
      }
      api('updateTeacher', data).then(function (r) {
        var i = S.boot.records.findIndex(function (x) { return x.id === rec.id; });
        if (i >= 0) S.boot.records[i] = r.record;
        var tr = r.transferred;
        box.innerHTML = '<div class="done-box"><b style="font-size:20px">✔ تم حفظ التوثيق</b>' +
          (tr ? '<span>تم تحويل الحالة رقم ' + esc(tr.transferNo) + ' إلى أ. ' + esc(tr.supervisors.join(' وأ. ')) + '، ووصلتها رسالة وتنبيه داخل المنصة ونسخة على بريدها.</span>' : '') +
          '<span class="tg">' + T1 + '</span></div>' +
          (onNew ? '<button class="btn wide" style="margin-top:14px" id="again">تسجيل مخالفة جديدة</button>' : '');
        if (onNew) $('#again', box).onclick = onNew;
        refresh(true);
      }).catch(fail);
    };
  }

  /* ---------- المعلمة: حالاتي ---------- */
  function vMine(el) {
    var recs = S.boot.records, f = S.filter.mine || 'todo';
    var flt = { todo: function (r) { return r.status.code !== 'done'; }, sent: function (r) { return !!r.transferNo; }, all: function () { return true; } };
    var list = recs.filter(flt[f]);
    el.innerHTML = '<div><h2 class="pt">حالاتي</h2><p class="sub">كل ما سجّلتِه، وما تم فيه بعد التحويل.</p></div>' +
      '<div class="opts">' + [['todo', 'بحاجة لتوثيق'], ['sent', 'المحوّلة للمشرفة'], ['all', 'الكل']].map(function (x) {
        return '<button class="opt" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + ' (' + recs.filter(flt[x[0]]).length + ')</button>';
      }).join('') + '</div>' +
      '<div class="items" id="ml">' + (list.length ? list.map(function (r) {
        var late = r.status.code === 'late';
        return '<article class="item' + (late ? ' late' : '') + (S.focus === r.id ? ' focus' : '') + '" id="it-' + esc(r.id) + '">' +
          '<div class="hd"><div><div class="nm">' + esc(r.student) + ' — ' + esc(r.section) + '</div><div class="row">' + esc(r.violation.replace(/^\(.+?\)\s*/, '')) + ' • ' + esc(subj(r.subject)) + ' • ' + arFull(r.date) + '</div></div>' +
          '<div class="meta"><span class="chip ' + (r.status.code === 'done' ? 'ok' : late ? 'red' : 'ap') + '">' + esc(r.status.text) + '</span>' +
          (r.cat === 1 ? '<span class="chip">التنبيه ' + r.alert + '</span>' : '<span class="chip red">بلاغ</span>') + (r.transferNo ? '<span class="chip tq">' + esc(r.transferNo) + '</span>' : '') + '</div></div>' +
          '<div class="req">' + esc(r.action) + '</div>' +
          (r.after ? '<div class="row">ما تم بعد التحويل: ' + esc(r.after) + '</div>' : '') +
          (r.status.code !== 'done' ? '<button class="btn sm" data-doc="' + esc(r.id) + '">وثّقي الآن</button><div id="dd-' + esc(r.id) + '"></div>' : '') + fixBar('trec', r) +
          '</article>';
      }).join('') : '<div class="empty"><span class="tg">' + T1 + '</span>لا توجد سجلات هنا</div>') + '</div>';
    $$('[data-f]', el).forEach(function (b) { b.onclick = function () { S.filter.mine = b.dataset.f; vMine(el); }; });
    $$('[data-doc]', el).forEach(function (b) {
      b.onclick = function () {
        var r = recs.filter(function (x) { return x.id === b.dataset.doc; })[0];
        b.remove();
        api('guardianFor', { id: r.id }).then(function (g) { docTeacher($('#dd-' + r.id, el), r, g.guardian, null); }).catch(fail);
      };
    });
    if (S.focus) { var fe = document.getElementById('it-' + S.focus); if (fe) { fe.scrollIntoView({ block: 'center' }); var bb = $('[data-doc]', fe); if (bb) bb.click(); } S.focus = ''; }
  }

  /* =====================================================
   *  المهام: المشرفة / المنسقة / الأخصائيتان / الإدارة
   * ===================================================== */
  var STAGE = { supervisor: 'المشرفة', coordinator: 'المنسقة', social: 'الاجتماعية', psych: 'النفسية', admin: 'الإدارة' };
  var CHAIN = ['supervisor', 'coordinator', 'social', 'psych', 'admin'];
  function myStage() { return S.me.role; }
  function stageChips(c) {
    return '<div class="timeline">' + CHAIN.filter(function (s) { return c.stages[s] && c.stages[s].need; }).map(function (s) {
      var st = c.stages[s], d = c.doc[s];
      var cls = st.documented ? 'ok' : st.late ? 'red' : st.open ? 'ap' : '';
      var txt = STAGE[s] + ': ' + (st.documented ? 'نُفّذ ' + ar(d.date) : st.late ? 'متأخر' : st.open ? 'بانتظار' : 'لم يحن دورها');
      return '<span class="chip ' + cls + '">' + txt + '</span>';
    }).join('') + '</div>';
  }
  function caseHead(c) {
    return '<div class="hd"><div><div class="nm">' + esc(c.student) + ' — ' + esc(c.section) + '</div>' +
      '<div class="row">' + esc(c.short) + ' • ' + arFull(c.date) + ' • ' + esc(c.source) + (c.teacher ? ' • المعلمة أ. ' + esc(c.teacher) : '') + '</div></div>' +
      '<div class="meta"><span class="chip ' + degCls(c.degree) + '">' + esc(c.degree) + '</span><span class="chip dark">التكرار ' + c.rep + '</span><span class="chip">' + esc(c.id) + '</span></div></div>';
  }
  function actionList(st) { return { coordinator: 'إجراءات المنسقة', social: 'إجراءات الاجتماعية', psych: 'إجراءات النفسية', admin: 'إجراءات الإدارة' }[st]; }
  function caseForm(c, st) {
    var s = c.stages[st];
    var f = '<form class="cf" data-id="' + esc(c.id) + '">' +
      '<div class="field"><label class="lbl">تاريخ التنفيذ</label><select class="inp" name="date">' + datesOptions(c.doc[st].date || '', c.date) + '</select></div>';
    if (st === 'supervisor') {
      f += c.req.guardian ? '<div class="field"><label class="lbl">التواصل مع ولي الأمر (مطلوب)</label><select class="inp" name="contact">' + listOptions('تواصل المشرفة', c.doc.supervisor.contact) + '</select></div>' : '';
      f += '<div class="field"><label class="lbl">ملاحظات (اختياري)</label><input class="inp" name="notes" value="' + esc(c.doc.supervisor.notes) + '" placeholder="مثل: سُلّم التعهد للمنسقة"></div>';
    } else {
      f += '<div class="field"><label class="lbl">الإجراء المتخذ</label><select class="inp" name="taken">' + listOptions(actionList(st), c.doc[st].action) + '</select></div>';
      f += (st === 'social' || st === 'psych') ?
        '<div class="field" style="grid-column:1/-1"><label class="lbl">ملخص ' + (st === 'social' ? 'دراسة الحالة' : 'التدخل الفردي') + ' (مطلوب — يطّلع عليه من بعدكِ)</label><textarea class="inp" name="notes" rows="3" placeholder="مثل: تمت مقابلة الطالبة وولي أمرها، وتبيّن أن سبب التأخر… وتم الاتفاق على…">' + esc(c.doc[st].notes) + '</textarea></div>' :
        '<div class="field"><label class="lbl">ملاحظات (اختياري)</label><input class="inp" name="notes" value="' + esc(c.doc[st].notes) + '"></div>';
    }
    f += '<div class="field" style="grid-column:1/-1"><button class="btn wide" type="submit">حفظ وتوثيق التنفيذ</button></div></form>';
    return f;
  }
  /* سجل ما تم حسب سياسة إدارة السلوك + الخطوة القادمة */
  var STG = Object.assign({ teacher: 'المعلمة' }, STAGE);
  function histStep(x) {
    var st = x.done && !x.prior ? 'ok' : x.prior ? 'pr' : 'no';
    var mark = { ok: '✔', pr: '!', no: '✖' }[st];
    var stat = st === 'ok' ? 'تم ' + ar(x.date) + (x.who && !/^(نُقلت|سجل سابق)/.test(x.who) ? ' — ' + esc(x.who) : '') + (x.action ? ' • ' + esc(x.action) : '') :
      st === 'pr' ? 'سُجّل «سجل سابق» عند نقل البيانات، ولا يوجد توثيق فعلي لما تم' : 'لم يُنفّذ بعد';
    return '<li class="hs ' + st + '"><i>' + mark + '</i><div><b>' + STG[x.st] + '</b>: ' + stat +
      (x.notes ? '<div class="hn">' + (x.st === 'social' ? 'ملخص دراسة الحالة: ' : x.st === 'psych' ? 'ملخص التدخل: ' : 'ملاحظات: ') + esc(x.notes) + '</div>' : '') +
      (x.text ? '<div class="ht">المطلوب حسب السياسة: ' + esc(x.text) + '</div>' : '') + '</div></li>';
  }
  function histPanel(c, st) {
    var H = c.history || [], cur = c.current || [];
    if (!H.length && !cur.length) return '';
    var all = []; H.forEach(function (h) { h.steps.forEach(function (x) { all.push(x); }); }); cur.forEach(function (x) { all.push(x); });
    var covered = {}; cur.forEach(function (x) { if (x.done && !x.prior) covered[x.st] = x.date; });
    var real = function (x) { return x.done && !x.prior; };
    var ok = all.filter(real).length;
    var gaps = all.filter(function (x) { return !real(x) && x.st !== st && !covered[x.st]; });
    var repHtml = function (h) {
      var allPrior = h.steps.length && h.steps.every(function (x) { return x.prior; });
      if (allPrior) return '<div class="hr"><div class="hh">التكرار ' + h.rep + ' • ' + ar(h.date) + ' • ' + esc(h.id) + '</div><ul><li class="hs pr"><i>!</i><div>سُجّل «سجل سابق» عند نقل البيانات (' + h.steps.map(function (x) { return STG[x.st]; }).join('، ') + ') دون توثيق فعلي' +
        (h.steps.some(function (x) { return covered[x.st]; }) ? '<div class="ht">استُكمل في التكرار الحالي: ' + h.steps.filter(function (x) { return covered[x.st]; }).map(function (x) { return STG[x.st]; }).join('، ') + '</div>' : '') + '</div></li></ul></div>';
      return '<div class="hr"><div class="hh">التكرار ' + h.rep + ' • ' + ar(h.date) + ' • ' + esc(h.id) + '</div><ul>' + h.steps.map(histStep).join('') + '</ul></div>';
    };
    var after = ['supervisor', 'coordinator', 'social', 'psych', 'admin'].filter(function (k, i, a) { return i > a.indexOf(st) && c.req[k]; });
    return '<details class="hist"' + (gaps.length || st === 'admin' ? ' open' : '') + '><summary>📋 ما تم حسب سياسة إدارة السلوك <span class="chip ' + (gaps.length ? 'red' : 'ok') + '">' + (gaps.length ? 'يوجد نقص في التوثيق' : '✔ مكتملة') + '</span></summary>' +
      H.map(repHtml).join('') +
      (cur.length ? '<div class="hr"><div class="hh">التكرار الحالي (' + c.rep + ') — قبل دوركِ</div><ul>' + cur.map(histStep).join('') + '</ul></div>' : '') +
      (gaps.length ? '<div class="hgap">⚠ لا يوجد توثيق فعلي لإجراء ' + gaps.map(function (x) { return STG[x.st]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('، ') + ' في تكرارات سابقة. تأكدي منها قبل التنفيذ.</div>' : '<div class="hok">✔ جميع الإجراءات السابقة مكتملة وموثّقة.</div>') +
      '<div class="hnext"><b>الخطوة القادمة (دوركِ):</b> ' + esc(c.text[st] || '') + '<br><b>بعد توثيقكِ:</b> ' + (after.length ? 'تنتقل الحالة إلى ' + after.map(function (k) { return STAGE[k]; }).join(' ثم ') + '.' : 'تكتمل إجراءات الحالة.') + '</div></details>';
  }
  /* لماذا وصلت المهمة؟ — تمييز ما هو مطلوب منكِ عمّا هو بانتظار غيركِ */
  function whyTask(o, st, isAbs) {
    var me = S.me.name, chain = ['supervisor', 'coordinator', 'social', 'psych', 'admin'];
    var step = isAbs ? 'اليوم ' + o.n + ' بدون عذر' : 'التكرار ' + o.rep;
    var t = (o.text && o.text[st]) || '';
    if (/^استكمال ما لم يُوثَّق/.test(t)) return 'استكمال إجراء: في تكرارات سابقة سُجّلت المخالفة دون توثيق فعلي لإجراء ' + STAGE[st] + '، والسياسة تتطلبه قبل انتقال الحالة للجهة التالية.';
    var prev = null;
    chain.slice(0, chain.indexOf(st)).forEach(function (k) { var x = o.stages && o.stages[k]; if (x && x.need && x.documented) prev = k; });
    if (st === 'supervisor') {
      if (o.by === me) return 'لأنكِ سجّلتِ ' + (isAbs ? 'غياب الطالبة' : /التأخير الصباحي|التأخر عن الطابور/.test(o.violation || '') ? 'تأخر الطالبة' : 'المخالفة') + ' — والتسجيل خطوة أولى فقط؛ السياسة في ' + step + ' تطلب منكِ بعده الإجراء المكتوب أدناه.';
      if (isAbs) return 'سجّلت أ. ' + (o.by || 'المعلمة') + ' غياب الطالبة وتقرر بدون عذر — والسياسة في ' + step + ' تطلب منكِ الإجراء أدناه.';
      return (/^نُقلت/.test(o.by || '') ? 'حالة سابقة من سجل المدرسة' : 'حوّلت أ. ' + (o.by || 'المعلمة') + ' الحالة إليكِ') + ' — والسياسة في ' + step + ' تطلب منكِ الإجراء أدناه.';
    }
    if (prev) { var d = o.doc && o.doc[prev] || {}; return 'وصلتكِ بعد أن وثّقت ' + STAGE[prev] + ' إجراءها' + (d.date ? ' يوم ' + ar(d.date) : '') + ' — والسياسة في ' + step + ' تطلب منكِ الإجراء أدناه.'; }
    return 'السياسة في ' + step + ' تطلب منكِ الإجراء أدناه.';
  }
  function whoAt(o, st) {
    if (st === 'supervisor') return (o.supervisors || []).join('، ');
    if (st === 'social') return o.social || '';
    var u = (S.boot.staff || []).filter(function (x) { return x.role === st; });
    return st === 'admin' ? 'الإدارة' : (u[0] || {}).name || '';
  }
  // حالات تخصّني (سجّلتها أو وثّقت دوري فيها) وهي الآن بانتظار جهة أخرى — للاطلاع فقط
  function waitingOthers(list, isAbs) {
    var st = myStage(), me = S.me.name;
    var rows = list.filter(function (o) {
      if (isAbs && o.kind !== 'U') return false;
      if (!o.next || o.next === st || (o.status && o.status.code === 'done')) return false;
      var mine = o.by === me || (o.stages && o.stages[st] && o.stages[st].documented && !/^سجل سابق/.test((o.doc && o.doc[st] && o.doc[st].notes) || ''));
      return mine;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!rows.length) return '';
    return '<details class="card waitbox"><summary><b>⏳ بانتظار غيركِ — للاطلاع فقط (' + rows.length + ')</b><span class="sub"> حالات سجّلتِها أو أنهيتِ دوركِ فيها، والإجراء الآن على جهة أخرى. ليست مطلوبة منكِ.</span></summary>' +
      '<div class="tw"><table class="t"><thead><tr><th>الطالبة</th><th>الشعبة</th><th>البند</th><th>بانتظار</th><th>آخر موعد</th></tr></thead><tbody>' +
      rows.slice(0, 80).map(function (o) {
        var s = o.stages[o.next] || {};
        return '<tr><td class="nw">' + esc(nm3(o.student)) + '</td><td>' + esc(o.section) + '</td><td>' + esc(isAbs ? 'غياب بدون عذر — اليوم ' + o.n : (o.short || o.violation) + ' — التكرار ' + o.rep) + '</td><td class="nw"><b>' + STAGE[o.next] + '</b>' + (whoAt(o, o.next) ? '<div class="sub">' + esc(whoAt(o, o.next)) + '</div>' : '') + '</td><td class="nw">' + (s.compliance === 5 ? 'لم يحن دورها' : s.late ? '<span class="chip red">متأخر</span>' : s.due ? ar(s.due) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></details>';
  }
  var TASK_INTRO = '<div class="taskintro"><b>ما المهام؟</b> كل مهمة هنا إجراء تطلبه السياسة <u>منكِ أنتِ</u>. تسجيل المخالفة أو الغياب خطوة أولى، وتوثيق ما نفّذتِه (التواصل مع ولي الأمر، التعهد…) خطوة ثانية تظهر هنا. ما ينتظر غيركِ تجدينه في «بانتظار غيركِ» أسفل الصفحة للاطلاع فقط، ولا يُحسب عليكِ.</div>';

  function caseCard(c, withForm) {
    var st = myStage(), s = c.stages[st] || {};
    var txt = c.text[st];
    return '<article class="item' + (s.late ? ' late' : '') + (S.focus === c.id ? ' focus' : '') + '" id="it-' + esc(c.id) + '">' + caseHead(c) +
      (c.teacherDid ? '<div class="row">ما قامت به المعلمة (' + esc(c.teacherAlert) + '): ' + esc(c.teacherDid) + '</div>' : '') +
      (c.guardian && (st !== 'supervisor' || c.req.guardian) ? '<div class="row">' + ICON.phone + ' ولي الأمر: ' + esc(c.guardian.split('☎')[0]) + ' • ' + telAll(c.phones, (c.guardian.split('☎')[1] || '').trim()) + '</div>' : '') +
      (withForm ? '<div class="why">📌 <b>لماذا وصلتكِ؟</b> ' + esc(whyTask(c, st, false)) + '</div>' + histPanel(c, st) : '') +
      (txt ? '<div class="req"><b>المطلوب منكِ حسب السياسة: </b>' + esc(txt) + '</div>' : '') +
      (st === 'supervisor' && c.req.pledge && c.req.coordinator ? '<div class="note">📎 بعد أخذ التعهد الخطي سلّميه للمنسقة، فهي الجهة التالية في هذه الحالة.</div>' : '') +
      stageChips(c) + (window.NamoosForms ? NamoosForms.buttons('case', c) : '') + fixBar('case', c) +
      (withForm ? '<div>' + (s.late ? '<span class="chip red">⛔ متأخر — آخر موعد كان ' + ar(s.due) + '</span>' : '<span class="chip ap">آخر موعد: ' + arFull(s.due) + '</span>') + '</div>' + caseForm(c, st) : '<div class="row">' + esc(c.status.text) + '</div>') +
      '</article>';
  }
  function bindCaseForms(el, after) {
    $$('form.cf', el).forEach(function (f) {
      f.onsubmit = function (e) {
        e.preventDefault();
        var d = { id: f.dataset.id, date: f.date.value, notes: f.notes ? f.notes.value : '' };
        if (f.contact) { d.contact = f.contact.value; if (!d.contact) { toast('السياسة تطلب التواصل مع ولي الأمر — اختاري طريقة التواصل', 'bad'); return; } }
        if (f.taken) { d.taken = f.taken.value; if (!d.taken) { toast('اختاري الإجراء المتخذ', 'bad'); return; } }
        if (f.notes && f.notes.tagName === 'TEXTAREA' && d.notes.trim().length < 15) { toast('اكتبي ملخص دراسة الحالة أو التدخل؛ لتطّلع عليه الجهة التالية', 'bad'); return; }
        api('documentCase', d).then(function (r) {
          var c = r.case;
          var i = S.boot.cases.findIndex(function (x) { return x.id === c.id; });
          if (i >= 0) S.boot.cases[i] = c; else S.boot.cases.push(c);
          var next = c.next ? 'انتقلت الحالة إلى ' + STAGE[c.next] + '، ووصلتها رسالة وتنبيه.' : 'اكتملت إجراءات الحالة. ' + T1 + '.';
          toast('✔ تم التوثيق — ' + next, 'ok', 6000);
          if (after) after(c);
          refresh(true);
        }).catch(fail);
      };
    });
  }
  // مخالفات المعلمات (داخل الصف) منفصلة عن المخالفات التي تسجّلها المشرفة بنفسها (خارج الصف والتأخير)
  function isT(c) { return c && c.source === 'داخل الصف'; }
  function srcCounts() {
    if (!S.boot || !S.boot.cases || !S.me || S.me.role !== 'supervisor') return { s: 0, t: 0 };
    var l = myOpenCases(); return { t: l.filter(isT).length, s: l.filter(function (c) { return !isT(c); }).length };
  }
  function myOpenCases(mode) {
    var st = myStage();
    return S.boot.cases.filter(function (c) { var s = c.stages[st]; return s && s.need && s.open && !s.documented; })
      .filter(function (c) { return !mode || (mode === 't' ? isT(c) : !isT(c)); })
      .sort(function (a, b) { var la = a.stages[st].late ? 0 : 1, lb = b.stages[st].late ? 0 : 1; return la - lb || (a.date < b.date ? -1 : 1); });
  }
  function vTTasks(el) { vTasks(el, 't'); }
  function vTasks(el, mode) {
    var sup = S.me.role === 'supervisor';
    if (sup && !mode) mode = 's';
    var list = myOpenCases(mode);
    var src = (S.boot.cases || []).filter(function (c) { return !mode || (mode === 't' ? isT(c) : !isT(c)); });
    var head = !sup ? '<h2 class="pt">المهام</h2>' : mode === 't'
      ? '<h2 class="pt">مخالفات المعلمات</h2><p class="sub">المخالفات التي سجّلتها المعلمات داخل الصف وحوّلتها إليكِ، مع ما قامت به المعلمة. المخالفات التي تسجّلينها أنتِ بنفسكِ في «الوارد: ما سجّلتُه».</p>'
      : '<h2 class="pt">الوارد: ما سجّلتُه</h2><p class="sub">المخالفات التي سجّلتِها أنتِ بنفسكِ خارج الصف، والتأخير الصباحي. مخالفات المعلمات في «مخالفات المعلمات».</p>';
    el.innerHTML = '<div>' + head + '</div>' + TASK_INTRO +
      '<h3 class="mysec">✋ مطلوب منكِ أنتِ (' + list.length + ')</h3>' +
      '<div class="items">' + (list.length ? list.map(function (c) { return caseCard(c, true); }).join('') :
        '<div class="empty card"><span class="tg">' + T3 + '</span>لا توجد مهام مطلوبة منكِ الآن</div>') + '</div>' + waitingOthers(src, false);
    enhanceNotes(el);
    bindCaseForms(el, function () { S.focus = (myOpenCases(mode)[0] || {}).id || ''; vTasks(el, mode); setBadges(S.last.unread, S.last.tasks); if (S.focus) { var n = document.getElementById('it-' + S.focus); if (n) n.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
    if (S.focus) { var fe = document.getElementById('it-' + S.focus); if (fe) setTimeout(function () { fe.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); }
  }

  /* =====================================================
   *  تنظيم مهامي — كل ما هو مطلوب منكِ مرتبًا بالوقت وملوّنًا بالنوع
   * ===================================================== */
  var TKIND = { tardy: ['التأخير الصباحي', 'k-tardy', '⏰'], abs: ['الغياب', 'k-abs', '📅'], beh: ['المخالفات السلوكية', 'k-beh', '⚠️'], dec: ['قرارات الغياب', 'k-abs', '📝'] };
  function policyItems(t) { return String(t || '').split(/\s*•\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
  // تحويل بند السياسة إلى صيغة «تم …» للقوالب الجاهزة
  function toPast(x) {
    x = x.replace(/^\(فريق إدارة السلوك\)\s*/, '').replace(/الطالب(?=[\s،.)]|$)/g, 'الطالبة').replace(/سلوكه/g, 'سلوكها').replace(/عودته/g, 'عودتها').replace(/غيابه/g, 'غيابها').replace(/حياله/g, 'حيالها');
    var R = [
      [/^التنبيه الشفهي الانفرادي/, 'تم تنبيه الطالبة شفهيًا انفراديًا'], [/^التنبيه الشفهي/, 'تم تنبيه الطالبة شفهيًا'], [/^تنبيه شفهي للطالبة?/, 'تم تنبيه الطالبة شفهيًا'], [/^تنبيه شفهي/, 'تم التنبيه الشفهي'],
      [/^تعهد خطي \((\d)\) للطالبة?/, 'تم أخذ تعهد خطي ($1) على الطالبة'], [/^تعهد خطي \((\d)\) لولي الأمر/, 'تم أخذ تعهد خطي ($1) على ولي الأمر'],
      [/^تعهد الطالبة? خطيا/, 'تم أخذ تعهد خطي على الطالبة'], [/^تعهد ولي الأمر خطيا/, 'تم أخذ تعهد خطي على ولي الأمر'], [/^تعهد ولي الأمر/, 'تم أخذ تعهد على ولي الأمر'], [/^تعهد نهائي للطالبة?/, 'تم أخذ تعهد نهائي على الطالبة'], [/^تعهد لولي الأمر/, 'تم أخذ تعهد على ولي الأمر'],
      [/^الإحالة إلى/, 'تمت الإحالة إلى'], [/^إحالة الطالبة? إلى/, 'تمت إحالة الطالبة إلى'], [/^إحالة الحالة إلى/, 'تمت إحالة الحالة إلى'], [/^إحالة ولي الأمر/, 'تمت إحالة ولي الأمر'],
      [/^دراسة حالة/, 'تمت دراسة حالة'], [/^متابعة/, 'تمت متابعة'], [/^فصل مؤقت للطالبة?/, 'تم فصل الطالبة مؤقتًا'], [/^الاجتماع/, 'تم الاجتماع'], [/^توقيع ولي الأمر/, 'تم توقيع ولي الأمر'],
      [/^تسجيل/, 'تم تسجيل'], [/^تشخيص/, 'تم تشخيص'], [/^بحث/, 'تم بحث'], [/^مناقشة/, 'تمت مناقشة'], [/^تقديم/, 'تم تقديم'], [/^قرار/, 'تم اتخاذ قرار'], [/^إنذار/, 'تم توجيه إنذار'], [/^توثيق/, 'تم توثيق'], [/^تدوين/, 'تم تدوين'], [/^ضبط/, 'تم ضبط'], [/^مصادرة/, 'تمت مصادرة'], [/^اعتذار الطالبة/, 'تم اعتذار الطالبة'], [/^حذف/, 'تم حذف'], [/^إلزام/, 'تم إلزام']
    ];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(x)) return x.replace(R[i][0], R[i][1]);
    if (/^(إشعار|إخطار|استدعاء|طلب)/.test(x)) return 'تم ' + x;
    return 'تم ' + x;
  }
  // قوالب جاهزة + إملاء صوتي لحقل الملاحظات في نماذج التوثيق
  function enhanceNotes(root) {
    $$('form.cf, form.af', root).forEach(function (f) {
      var n = f.querySelector('[name="notes"]'); if (!n || f.querySelector('.ntools')) return;
      var kind = f.classList.contains('cf') ? 'case' : 'abs', o = fxFind(kind, f.dataset.id); if (!o) return;
      var st = myStage(), items = policyItems(o.text && o.text[st]).map(toPast);
      if (n.tagName === 'INPUT') { var ta = document.createElement('textarea'); ta.className = n.className; ta.name = 'notes'; ta.rows = 2; ta.value = n.value; ta.placeholder = n.placeholder || 'اكتبي بكلماتكِ، أو اختاري من القوالب، أو سجّلي بصوتكِ'; n.replaceWith(ta); n = ta; }
      var box = document.createElement('div'); box.className = 'ntools';
      box.innerHTML = (items.length ? '<details class="ntpl"><summary>📋 قوالب جاهزة من السياسة</summary><div class="ntl">' + items.map(function (t, i) { return '<label><input type="checkbox" value="' + i + '"> ' + esc(t) + '</label>'; }).join('') + '<button type="button" class="btn sm" data-tpl-add>إدراج المختار في الملاحظات</button></div></details>' : '') +
        '<button type="button" class="btn sm sec" data-mic>🎤 سجّلي بصوتكِ</button><span class="sub nhint">يمكنكِ التعديل على النص بعد الإدراج أو التسجيل.</span>';
      n.parentNode.appendChild(box);
      var add = box.querySelector('[data-tpl-add]');
      if (add) add.onclick = function () {
        var pick = $$('input[type=checkbox]', box).filter(function (c) { return c.checked; }).map(function (c) { return items[+c.value]; });
        if (!pick.length) { toast('اختاري قالبًا واحدًا على الأقل', 'bad'); return; }
        n.value = (n.value ? n.value.replace(/[\s.،]+$/, '') + '، ' : '') + pick.join('، ') + '.'; n.focus();
        box.querySelector('details').open = false;
      };
      var mic = box.querySelector('[data-mic]');
      mic.onclick = function () {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { toast('التسجيل الصوتي غير مدعوم في هذا المتصفح — استخدمي ميكروفون لوحة المفاتيح 🎙️', 'bad', 7000); n.focus(); return; }
        if (mic._r) { mic._r.stop(); return; }
        var r = new SR(); r.lang = 'ar-SA'; r.continuous = true; r.interimResults = false;
        r.onresult = function (ev) { for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) n.value = (n.value ? n.value.replace(/\s+$/, '') + ' ' : '') + ev.results[i][0].transcript.trim(); };
        r.onend = function () { mic._r = null; mic.textContent = '🎤 سجّلي بصوتكِ'; mic.classList.remove('rec'); };
        r.onerror = function (e) { if (e.error === 'not-allowed') toast('اسمحي للمتصفح باستخدام الميكروفون', 'bad'); };
        mic._r = r; mic.textContent = '⏹ إيقاف التسجيل'; mic.classList.add('rec'); r.start();
      };
    });
  }
  function explainTask(o, isA) {
    var st = myStage(), s = o.stages[st] || {}, items = policyItems(o.text && o.text[st]);
    var step = isA ? 'اليوم ' + o.n + ' من الغياب بدون عذر' : 'التكرار ' + o.rep + ' من «' + (o.short || o.violation) + '»' + (o.degree ? ' (' + o.degree + ')' : '');
    var form = function (t) {
      if (/تعهد خطي \(\d\) للطالب|تعهد الطالب خطيا/.test(t)) return 'اطبعي «تعهد طالب» من الزر الأصفر — معبّأ ببيانات الطالبة، وتوقّعه الطالبة.';
      if (/هاتفي|إشعار ولي الأمر|إخطار ولي الأمر/.test(t)) return 'اتصلي بولي الأمر (الرقم في البطاقة)، ثم اختاري طريقة التواصل عند التوثيق. رسالة نصية جاهزة متاحة من زر «رسالة ولي الأمر».';
      if (/إحالة|الإحالة/.test(t)) return 'لا تحتاجين فعل شيء إضافي: عند حفظ التوثيق تنتقل الحالة تلقائيًا للجهة التالية.';
      if (/استدعاء/.test(t)) return 'حدّدي موعدًا مع ولي الأمر، ووثّقي الاستدعاء.';
      if (/دراسة حالة|التدخل/.test(t)) return 'اكتبي ملخص الدراسة في الملاحظات — يطّلع عليه من بعدكِ.';
      if (/فصل/.test(t)) return 'اطبعي نموذج الفصل من الزر الأصفر بعد إشعار ولي الأمر.';
      return '';
    };
    var after = ['supervisor', 'coordinator', 'social', 'psych', 'admin'].filter(function (k, i, a) { return i > a.indexOf(st) && o.req && o.req[k]; });
    var m = document.createElement('div'); m.id = 'qd-modal';
    m.innerHTML = '<div class="nf-back"></div><div class="sg-dlg" role="dialog" aria-modal="true" aria-label="شرح المهمة"><div class="sg-head"><b>📖 ماذا أفعل؟</b><button class="btn sec" id="ex-x" type="button">إغلاق</button></div>' +
      '<div class="why">' + esc(nm3(o.student)) + ' — ' + esc(o.section) + ' • ' + esc(step) + '</div>' +
      '<p class="sub" style="margin:8px 0">هذا ما تنص عليه سياسة إدارة سلوك الطلبة 2026 لدوركِ في هذه المرحلة — نفّذيه بالترتيب:</p>' +
      '<ol class="exl">' + items.map(function (t) { var h = form(t); return '<li><b>' + esc(t) + '</b>' + (h ? '<div class="sub">' + esc(h) + '</div>' : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="hnext"><b>آخر موعد:</b> ' + (s.due ? arFull(s.due) : '—') + (s.late ? ' <span class="chip red">متأخر</span>' : '') + '<br><b>بعد ما تنفذين:</b> اضغطي «وثّقي» واحفظي. ' + (after.length ? 'تنتقل الحالة إلى ' + after.map(function (k) { return STAGE[k]; }).join(' ثم ') + '.' : 'تكتمل إجراءات الحالة.') + '</div></div>';
    document.body.appendChild(m);
    var close = function () { m.remove(); }; $('#ex-x').onclick = close; $('.nf-back', m).onclick = close;
  }
  function vBoard(el) {
    var st = myStage(), t = S.boot.today || '', F = S.bd || (S.bd = { k: 'all', open: {} });
    var items = [];
    myOpenCases().forEach(function (c) { var tr = /التأخير الصباحي|التأخر عن الطابور/.test(c.violation || ''); items.push({ k: tr ? 'tardy' : 'beh', o: c, isA: false, s: c.stages[st] }); });
    absOpen().forEach(function (a) { items.push({ k: 'abs', o: a, isA: true, s: a.stages[st] }); });
    var A = AB(), und = st === 'supervisor' ? A.records.filter(function (a) { return a.provisional; }) : [];
    var dg = {}; und.forEach(function (a) { var g = a.section + '|' + a.date; (dg[g] = dg[g] || []).push(a); });
    Object.keys(dg).forEach(function (g) { var arr = dg[g]; items.push({ k: 'dec', g: g, arr: arr, s: { due: arr[0].decDue, late: arr.some(function (a) { return a.decLate; }) } }); });
    var cnt = { tardy: 0, abs: 0, beh: 0, dec: 0 }; items.forEach(function (x) { cnt[x.k]++; });
    var vis = items.filter(function (x) { return F.k === 'all' || x.k === F.k || (F.k === 'abs' && x.k === 'dec'); });
    var grp = { late: [], today: [], soon: [] };
    vis.forEach(function (x) { (x.s.late ? grp.late : (!x.s.due || x.s.due <= t) ? grp.today : grp.soon).push(x); });
    Object.keys(grp).forEach(function (k) { grp[k].sort(function (a, b) { return (a.s.due || '') < (b.s.due || '') ? -1 : 1; }); });
    var todayN = grp.late.length + grp.today.length;
    var row = function (x) {
      var K = TKIND[x.k];
      if (x.k === 'dec') return '<div class="bt ' + K[1] + '"><div class="bt1"><b>' + K[2] + ' قرار غياب — الشعبة ' + esc(x.arr[0].section) + '</b><span class="sub">' + arFull(x.arr[0].date) + ' • ' + x.arr.length + ' طالبة</span>' + due(x.s) + '</div><div class="bt2">المطلوب: حدّدي لكل طالبة «بعذر» أو «بدون عذر» وأخطري ولي الأمر.</div><div class="bt3"><button class="btn sm" type="button" data-godec>📝 حدّدي القرارات</button></div></div>';
      var o = x.o, id = (x.isA ? 'a:' : 'c:') + o.id, items2 = policyItems(o.text && o.text[st]);
      var lbl = x.k === 'tardy' ? 'تأخير صباحي — المرة ' + o.rep : x.k === 'abs' ? 'غياب بدون عذر — اليوم ' + o.n : esc(o.short) + ' — التكرار ' + o.rep;
      return '<div class="bt ' + K[1] + '" id="bt-' + esc(o.id) + '"><div class="bt1"><b>' + esc(nm3(o.student)) + '</b><span class="sub">' + esc(o.section) + '</span><span class="kb ' + K[1] + '">' + K[2] + ' ' + lbl + '</span>' + due(x.s) + '</div>' +
        '<div class="bt2"><b>المطلوب منكِ:</b> ' + items2.map(function (z) { return '<span class="pi">' + esc(z) + '</span>'; }).join('') + '</div>' +
        '<div class="bt3">' + (window.NamoosForms ? NamoosForms.chips(x.isA ? 'abs' : 'case', o) : '') + '</div>' +
        '<div class="bt4"><button class="btn sm sec" type="button" data-exp="' + esc(id) + '">📖 اشرحي لي</button><button class="btn sm" type="button" data-doit="' + esc(id) + '">' + (F.open[id] ? '▴ إخفاء' : '✔ وثّقي الإجراء') + '</button></div>' +
        (F.open[id] ? '<div class="btc">' + (x.isA ? absCard(o, true) : caseCard(o, true)) + '</div>' : '') + '</div>';
    };
    function due(s) { return s.late ? '<span class="chip red">⛔ متأخر — كان ' + ar(s.due) + '</span>' : s.due ? (s.due <= t ? '<span class="chip ap">اليوم</span>' : '<span class="chip">حتى ' + ar(s.due) + '</span>') : ''; }
    var sec = function (title, arr, cls) { return arr.length ? '<h3 class="bsec ' + cls + '">' + title + ' (' + arr.length + ')</h3>' + arr.map(row).join('') : ''; };
    var chip = function (k, label, n) { return '<button type="button" class="kf ' + (k === 'all' ? '' : TKIND[k][1]) + '" data-kf="' + k + '" aria-pressed="' + (F.k === k) + '">' + label + ' <b>' + n + '</b></button>'; };
    el.innerHTML = '<div><h2 class="pt">تنظيم مهامي</h2></div>' +
      '<div class="bhero">' + (items.length ? 'أ. ' + esc(nm3(S.me.name)) + '، تحتاجين اليوم إنجاز <b>' + todayN + '</b> ' + (todayN === 1 ? 'مهمة' : 'مهام') + (grp.late.length ? '، منها <b>' + grp.late.length + '</b> متأخرة' : '') + '.' + (items.length > todayN ? ' ولديكِ ' + (items.length - todayN) + ' مهام قادمة.' : '') : 'لا توجد مهام مطلوبة منكِ الآن ✔') +
      '<div class="sub">كل مهمة هنا مطلوبة منكِ أنتِ حسب السياسة. اضغطي «📖 اشرحي لي» لتعرفي ماذا تفعلين، والنموذج <span class="fchip on" style="pointer-events:none">الأصفر</span> مطلوب ومعبّأ، و<span class="fchip off">الرمادي</span> غير مطلوب الآن.</div></div>' +
      '<div class="kfs">' + chip('all', 'الكل', items.length) + chip('tardy', '⏰ التأخير', cnt.tardy) + chip('abs', '📅 الغياب', cnt.abs + cnt.dec) + chip('beh', '⚠️ المخالفات', cnt.beh) + '</div>' +
      sec('⛔ متأخرة — ابدئي بها', grp.late, 'late') + sec('📌 مطلوبة اليوم', grp.today, 'today') + sec('🗓 القادمة', grp.soon, 'soon') +
      (vis.length ? '' : '<div class="empty card"><span class="tg">' + T3 + '</span>لا توجد مهام في هذا التصنيف</div>');
    var find = function (id) { var a = id.slice(0, 2) === 'a:', k = id.slice(2); return { isA: a, o: (a ? AB().records : S.boot.cases).filter(function (x) { return x.id === k; })[0] }; };
    $$('[data-kf]', el).forEach(function (b) { b.onclick = function () { F.k = b.dataset.kf; vBoard(el); }; });
    $$('[data-exp]', el).forEach(function (b) { b.onclick = function () { var r = find(b.dataset.exp); if (r.o) explainTask(r.o, r.isA); }; });
    $$('[data-doit]', el).forEach(function (b) { b.onclick = function () { F.open[b.dataset.doit] = !F.open[b.dataset.doit]; vBoard(el); var n = document.getElementById('bt-' + b.dataset.doit.slice(2)); if (n && F.open[b.dataset.doit]) n.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; });
    $$('[data-godec]', el).forEach(function (b) { b.onclick = function () { setSec('abs', 'absTasks'); }; });
    var re = function () { F.open = {}; vBoard(el); };
    bindCaseForms(el, re); bindAbsForms(el, re);
    enhanceNotes(el);
  }

  /* ---------- ملف الطالبات (المشرفة): حالة كل طالبة ومخالفاتها مع التعديل والإجراء ---------- */
  function gradeLabel(sec) { return { '10': 'العاشر', '11': 'الحادي عشر', '12': 'الثاني عشر' }[String(sec).split('-')[0]] || ''; }
  /* ---------------- 📜 التعهدات (للإدارة فقط): حسب الصف ثم حسب المخالفة — النماذج والكشف والإحصائية ---------------- */
  var PL = { g: 'all' };
  function vPledges(el) {
    if (S.me.role !== 'admin') { el.innerHTML = '<div class="empty card">هذه الصفحة للإدارة فقط.</div>'; return; }
    var NF = window.NamoosForms;
    var all = [];
    ((S.boot && S.boot.cases) || []).forEach(function (c) {
      (NF && NF.pledgeIds ? NF.pledgeIds(c) : []).forEach(function (id) { all.push({ id: id, o: c, g: String(c.section).split('-')[0], v: c.violation || 'مخالفة', t: NF.pledgeTitle(id) }); });
    });
    var GN = [['10', 'العاشر'], ['11', 'الحادي عشر'], ['12', 'الثاني عشر']];
    var cntG = function (g) { return all.filter(function (x) { return x.g === g; }).length; };
    var L = all.filter(function (x) { return PL.g === 'all' || x.g === PL.g; });
    L.sort(function (a, b) { return a.v === b.v ? (a.o.section === b.o.section ? (a.o.date < b.o.date ? -1 : 1) : (a.o.section < b.o.section ? -1 : 1)) : (a.v < b.v ? -1 : 1); });
    var groups = {}, order = [];
    L.forEach(function (x) { if (!groups[x.v]) { groups[x.v] = []; order.push(x.v); } groups[x.v].push(x); });
    order.sort(function (a, b) { return groups[b].length - groups[a].length; });
    var gLabel = PL.g === 'all' ? 'جميع الصفوف' : 'الصف ' + GN.filter(function (x) { return x[0] === PL.g; })[0][1];
    var mx = Math.max.apply(null, order.map(function (v) { return groups[v].length; }).concat([1]));
    var studs = {}; L.forEach(function (x) { studs[x.o.student + '|' + x.o.section] = 1; });
    el.innerHTML = '<h2>📜 التعهدات</h2>' +
      '<div class="card noprint"><p class="sub">هنا تعهدات الطالبات المأخوذة في حالات السلوك، مقسّمة حسب الصف ثم حسب المخالفة. اختاري الصف، ثم نزّلي نماذج التعهد المعبّأة في ملف PDF واحد، أو اطبعي الكشف والإحصائية.</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">' + [['all', 'الكل', all.length]].concat(GN.map(function (x) { return [x[0], x[1], cntG(x[0])]; })).map(function (x) {
        return '<button type="button" class="btn' + (PL.g === x[0] ? '' : ' sec') + '" data-plg="' + x[0] + '">' + x[1] + ' (' + x[2] + ')</button>';
      }).join('') + '</div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn" id="pl-all"' + (L.length ? '' : ' disabled') + '>⬇ تحميل نماذج التعهد (' + esc(gLabel) + ') PDF</button><button type="button" class="btn sec" id="pl-print"' + (L.length ? '' : ' disabled') + '>🖨 طباعة الكشف والإحصائية</button></div>' +
      '<div id="pl-prog" class="sub" style="margin-top:6px"></div></div>' +
      '<article class="report mylog">' +
      '<h1>مدرسة الشيماء الثانوية للبنات</h1><div style="text-align:center;font-weight:700;margin-top:6px">كشف تعهدات الطالبات وإحصائيتها — ' + esc(gLabel) + '</div>' +
      '<div class="mltiles"><div><b>' + L.length + '</b>تعهد</div><div><b>' + Object.keys(studs).length + '</b>طالبة</div><div><b>' + order.length + '</b>نوع مخالفة</div>' +
      (PL.g === 'all' ? GN.map(function (x) { return '<div><b>' + cntG(x[0]) + '</b>' + x[1] + '</div>'; }).join('') : '') + '</div>' +
      (L.length ? '<h3 class="mlgh">الإحصائية حسب المخالفة</h3><div class="tw"><table class="t mlt"><thead><tr><th>المخالفة</th><th style="width:45%">المؤشر</th><th>العدد</th><th>النسبة</th></tr></thead><tbody>' +
        order.map(function (v) { var n = groups[v].length; return '<tr><td>' + esc(v) + '</td><td><div style="width:100%;min-width:120px;background:#EEF1F3;border-radius:6px;height:14px;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact"><i style="-webkit-print-color-adjust:exact;print-color-adjust:exact;display:block;height:100%;width:' + Math.round(100 * n / mx) + '%;background:#1F8A8A;border-radius:6px"></i></div></td><td class="nw"><b>' + n + '</b></td><td class="nw">' + Math.round(100 * n / L.length) + '%</td></tr>'; }).join('') +
        '</tbody></table></div>' +
        order.map(function (v) { var G = groups[v]; return '<h3 class="mlgh">' + esc(v) + ' <span>(' + G.length + ')</span> <button type="button" class="btn sec noprint" style="padding:4px 10px;font-size:12px" data-plv="' + esc(v) + '">⬇ نماذج هذه المخالفة PDF</button></h3>' +
          '<div class="tw"><table class="t mlt"><thead><tr><th>م</th><th>الطالبة</th><th>الشعبة</th><th>نوع التعهد</th><th>المرة</th><th>تاريخ المخالفة</th><th class="noprint">النموذج</th></tr></thead><tbody>' +
          G.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td class="nw">' + esc(nm3(x.o.student)) + '</td><td class="nw">' + esc(x.o.section) + '</td><td>' + esc(x.t) + '</td><td class="nw">' + esc(x.o.rep || '') + '</td><td class="nw">' + ar(x.o.date) + '</td><td class="noprint"><button type="button" class="btn sec" style="padding:3px 9px;font-size:12px" data-nform="' + x.id + '" data-nk="case" data-nid="' + esc(x.o.id) + '">🖨 فتح</button></td></tr>'; }).join('') +
          '</tbody></table></div>'; }).join('')
        : '<div class="empty">لا توجد تعهدات مسجّلة ' + (PL.g === 'all' ? '' : 'في ' + esc(gLabel)) + ' حتى الآن.</div>') +
      '<div class="sig"><div><b>النائبة الإدارية</b>أ. وداد الكربي</div><div><b>نائب المديرة للشؤون الأكاديمية</b>أ. آسيا الذبياني</div><div><b>مديرة المدرسة</b>أ. شيخة الرميحي</div></div>' +
      '</article>';
    $$('[data-plg]', el).forEach(function (b) { b.onclick = function () { PL.g = b.dataset.plg; vPledges(el); }; });
    var busy = false;
    var dl = function (items, name, btn) {
      if (busy || !items.length) return; busy = true; var lbl = btn.textContent; btn.disabled = true;
      var pr = $('#pl-prog');
      NF.bulkPdf(items, name, function (k, n) { if (pr) pr.textContent = 'جارٍ تجهيز النماذج… ' + k + ' من ' + n; })
        .then(function () { toast('⬇ تم تجهيز ملف النماذج', 'ok'); }, function () { toast('تعذّر تجهيز الملف، حاولي مرة أخرى', 'bad'); })
        .then(function () { busy = false; btn.disabled = false; btn.textContent = lbl; if (pr) pr.textContent = ''; });
    };
    var ordered = function () { var out = []; order.forEach(function (v) { out = out.concat(groups[v]); }); return out; };
    var ab = $('#pl-all'); if (ab) ab.onclick = function () { dl(ordered(), 'تعهدات الطالبات — ' + gLabel, ab); };
    $$('[data-plv]', el).forEach(function (b) { b.onclick = function () { dl(groups[b.dataset.plv] || [], 'تعهدات ' + b.dataset.plv + ' — ' + gLabel, b); }; });
    var pb = $('#pl-print'); if (pb) pb.onclick = function () { window.print(); };
  }
  function vStudFile(el) {
    var b = S.boot, st = myStage(), F = S.sf || (S.sf = { tab: 'att', sec: '', q: '', open: {}, one: {} });
    var remote = S.me.role !== 'supervisor';
    if (remote && !F.sum) { el.innerHTML = '<div class="empty card">جارٍ تحميل ملف الطالبات…</div>'; api('studSummary').then(function (r) { F.sum = r; vStudFile(el); }).catch(fail); return; }
    var secs = remote ? F.sum.sections : (b.sections || []);
    var isTardyCase = function (c) { return /التأخير الصباحي|التأخر عن الطابور/.test(c.violation || ''); };
    var absR = (b.abs && b.abs.records) || [];
    var stu = {};
    var key = function (n, sec) { return sec + '|' + n; };
    var add = function (n, sec) { var k = key(n, sec); return stu[k] || (stu[k] = { name: n, sec: sec, U: [], E: [], D: [], T: [], C: [] }); };
    var fill = function (abs, tardy, cases) {
      abs.forEach(function (a) { if (a.kind === 'U') add(a.student, a.section).U.push(a); else if (a.kind === 'E') add(a.student, a.section).E.push(a); else if (a.kind === 'undecided' || a.kind === 'P') add(a.student, a.section).D.push(a); });
      tardy.forEach(function (t) { add(t.student, t.section).T.push(t); });
      cases.forEach(function (c) { if (!isTardyCase(c)) add(c.student, c.section).C.push(c); });
    };
    if (!remote) fill(absR, b.tardy || [], b.cases || []);
    else {
      F.sum.list.forEach(function (x) { var o = add(x.name, x.sec); o.nU = x.U; o.nE = x.E; o.nT = x.T; o.sumC = x.C; });
      Object.keys(F.one).forEach(function (k) { var d = F.one[k]; var o = stu[k]; if (o) { o.U = []; o.E = []; o.D = []; o.T = []; o.C = []; o.loaded = 1; } fill(d.abs, d.tardy, d.cases); });
    }
    var cU = function (x) { return x.loaded || !remote ? x.U.length : x.nU || 0; }, cE = function (x) { return x.loaded || !remote ? x.E.length : x.nE || 0; },
      cT = function (x) { return x.loaded || !remote ? x.T.length : x.nT || 0; }, cC = function (x) { return x.loaded || !remote ? x.C.length : (x.sumC || []).length; };
    var qn = norm(F.q || '');
    var list = Object.keys(stu).map(function (k) { return stu[k]; }).filter(function (x) {
      if (F.sec && x.sec !== F.sec) return false;
      if (qn && norm(x.name).indexOf(qn) < 0) return false;
      return F.tab === 'att' ? (cU(x) + cE(x) + cT(x) + (x.D || []).length) : cC(x);
    }).sort(function (a, b2) {
      var va = F.tab === 'att' ? cU(a) + cT(a) : cC(a), vb = F.tab === 'att' ? cU(b2) + cT(b2) : cC(b2);
      return vb - va || (a.name < b2.name ? -1 : 1);
    });
    var tardyCase = {}; (b.cases || []).forEach(function (c) { if (c.transferNo) tardyCase[c.transferNo] = c; });
    var myTurn = function (o) { var x = o.stages && o.stages[st]; return !!(x && x.need && x.open && !x.documented); };
    var stChip = function (o) {
      if (myTurn(o)) return '<span class="chip red">مطلوب منكِ</span>';
      if (o.status && o.status.code === 'done') return '<span class="chip ok">مكتملة</span>';
      if (o.next) return '<span class="chip ap">بانتظار ' + STAGE[o.next] + '</span>';
      return '';
    };
    var btns = function (kind, o, cardKind, card) {
      var id = esc(o.id);
      return '<span class="sfb">' + fixBar(kind, o).replace('<div class="fx-bar">', '').replace(/<\/div>$/, '') +
        (card ? '<button type="button" class="btn sm sec" data-sfx="' + cardKind + ':' + esc(card.id) + '">📋 الإجراء المتبع</button>' : '') + '</span>';
    };
    var row = function (label, sub, chip, actions, cardHtml, cid) {
      return '<div class="sfr"><div class="sfl"><b>' + label + '</b>' + (sub ? ' <span class="sub">' + sub + '</span>' : '') + ' ' + chip + '</div>' + actions + '</div>' +
        (cid && F.open[cid] ? '<div class="sfcard">' + cardHtml + '</div>' : '');
    };
    // ملف الطالبة الكامل (بروفايل) + تقرير للطباعة
    if (F.prof && stu[F.prof] && (stu[F.prof].loaded || !remote)) return studProfile(el, stu[F.prof], { tardyCase: tardyCase, stChip: stChip, btns: btns, myTurn: myTurn, back: function () { F.prof = ''; vStudFile(el); }, reload: function () { if (!remote) return vStudFile(el); var k = F.prof; F.sum = null; api('studFileOne', { student: stu[k].name, section: stu[k].sec }, true).then(function (r) { F.one[k] = r; vStudFile(el); }).catch(fail); } });
    var body = list.map(function (x) {
      var k = key(x.name, x.sec), op = F.open['S:' + k];
      var det = '';
      var cs = (x.loaded || !remote) ? x.C.map(function (c) { return { k: c.short, n: c.rep }; }) : (x.sumC || []);
      var mx = {}; cs.forEach(function (c) { mx[c.k] = Math.max(mx[c.k] || 0, c.n); });
      var sum = F.tab === 'att' ?
        '<span class="sfn bad">غياب بدون عذر <b>' + cU(x) + '</b></span><span class="sfn">بعذر <b>' + cE(x) + '</b></span><span class="sfn warn">تأخير صباحي <b>' + cT(x) + '</b></span>' :
        Object.keys(mx).slice(0, 4).map(function (v) { return '<span class="sfn">' + esc(v) + ' <b>' + mx[v] + '</b></span>'; }).join('');
      if (op && remote && !x.loaded) { det = '<div class="sub" style="padding:8px">جارٍ التحميل…</div>'; }
      if (op && (x.loaded || !remote)) {
        if (F.tab === 'att') {
          det += (x.U.length ? '<div class="sfh">الغياب بدون عذر</div>' : '') + x.U.slice().sort(function (p, q) { return p.date < q.date ? -1 : 1; }).map(function (a) {
            return row(arFull(a.date), 'اليوم ' + a.n, stChip(a), btns('abs', a, 'abs', a) + quickDec(a), absCard(a, myTurn(a)), 'abs:' + a.id);
          }).join('');
          det += (x.D.length ? '<div class="sfh">غياب بانتظار القرار</div>' : '') + x.D.slice().sort(function (p, q) { return p.date < q.date ? -1 : 1; }).map(function (a) { return row(arFull(a.date), a.kind === 'P' ? 'عذر قيد الاستلام' : 'لم يُحدَّد القرار', '', btns('abs', a) + quickDec(a), '', ''); }).join('');
          det += (x.E.length ? '<div class="sfh">الغياب بعذر</div>' : '') + x.E.slice().sort(function (p, q) { return p.date < q.date ? -1 : 1; }).map(function (a) { return row(arFull(a.date), esc(a.excuse || ''), '', btns('abs', a) + quickDec(a), '', ''); }).join('');
          det += (x.T.length ? '<div class="sfh">التأخير الصباحي</div>' : '') + x.T.slice().sort(function (p, q) { return p.date < q.date ? -1 : 1; }).map(function (t) {
            var c = tardyCase[t.id];
            return row(arFull(t.date), 'المرة ' + t.n, c ? stChip(c) : '', btns('tardy', t, 'case', c), c ? caseCard(c, myTurn(c)) : '', c ? 'case:' + c.id : '');
          }).join('');
        } else {
          det += x.C.slice().sort(function (p, q) { return p.date < q.date ? -1 : 1; }).map(function (c) {
            return row(esc(c.short), arFull(c.date) + ' • التكرار ' + c.rep, stChip(c), btns('case', c, 'case', c), caseCard(c, myTurn(c)), 'case:' + c.id);
          }).join('');
        }
      }
      return '<div class="card sfs"><button type="button" class="sfhd" data-sfs="' + esc(k) + '" aria-expanded="' + !!op + '"><span class="sfnm">' + esc(nm3(x.name)) + '</span><span class="sub">' + esc(gradeLabel(x.sec)) + ' • ' + esc(x.sec) + '</span><span class="sfsum">' + sum + '</span><span class="sfar">' + (op ? '▴' : '▾') + '</span></button>' + (op ? '<div class="sfd"><button type="button" class="btn sm" data-prof="' + esc(k) + '" style="margin:6px 0">👤 ملف الطالبة الكامل وطباعة التقرير</button>' + det + '</div>' : '') + '</div>';
    }).join('');
    el.innerHTML = '<div><h2 class="pt">ملف الطالبات</h2><p class="sub">حالة كل طالبة في شعبكِ: الغياب والتأخير، والمخالفات السلوكية. افتحي اسم الطالبة لترَي كل سجل وبجانبه التعديل والإجراء المتبع.</p></div>' +
      '<div class="opts modesw" style="margin:8px 0"><button type="button" class="opt" data-sft="att" aria-pressed="' + (F.tab === 'att') + '">الغياب والتأخير</button><button type="button" class="opt" data-sft="beh" aria-pressed="' + (F.tab === 'beh') + '">المخالفات السلوكية</button></div>' +
      '<div class="card grid g2"><div class="field"><label class="lbl">الشعبة</label><select class="inp" id="sfsec"><option value="">كل شعبي</option>' + secs.map(function (x) { return '<option' + (F.sec === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="lbl">بحث</label><input class="inp" id="sfq" value="' + esc(F.q) + '" placeholder="اسم الطالبة"></div></div>' +
      '<div class="sub" style="margin:6px 2px">' + list.length + ' طالبة</div>' +
      (body || '<div class="empty card"><span class="tg">' + T3 + '</span>لا توجد سجلات</div>');
    var re = function () { vStudFile(el); };
    var reAfter = function () { if (!remote) return re(); var ks = Object.keys(F.one); F.sum = null; Promise.all(ks.map(function (k) { return loadOne(k); })).then(re).catch(fail); };
    $$('[data-sft]', el).forEach(function (x) { x.onclick = function () { F.tab = x.dataset.sft; re(); }; });
    $('#sfsec').onchange = function () { F.sec = this.value; re(); };
    $('#sfq').oninput = function () { F.q = this.value; clearTimeout(F.t); F.t = setTimeout(function () { re(); var q = $('#sfq'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 350); };
    var merge = function (arr, items) { items.forEach(function (o) { var i = -1; arr.some(function (y, j) { if (y.id === o.id) { i = j; return true; } }); if (i >= 0) arr[i] = o; else arr.push(o); }); };
    var loadOne = function (k) {
      var p = k.split('|'), sec = p.shift(), n = p.join('|');
      return api('studFileOne', { student: n, section: sec }, true).then(function (r) {
        F.one[k] = r;
        b.cases = b.cases || []; merge(b.cases, r.cases); b.tardy = b.tardy || []; merge(b.tardy, r.tardy);
        if (b.abs) { b.abs.records = b.abs.records || []; merge(b.abs.records, r.abs); }
      });
    };
    $$('[data-sfs]', el).forEach(function (x) { x.onclick = function () {
      var k0 = x.dataset.sfs, k = 'S:' + k0; F.open[k] = !F.open[k];
      if (remote && F.open[k] && !F.one[k0]) { re(); loadOne(k0).then(re).catch(fail); } else re();
    }; });
    $$('[data-sfx]', el).forEach(function (x) { x.onclick = function () { var k = x.dataset.sfx; F.open[k] = !F.open[k]; re(); }; });
    $$('[data-prof]', el).forEach(function (x) { x.onclick = function () { F.prof = x.dataset.prof; re(); window.scrollTo(0, 0); }; });
    bindCaseForms(el, reAfter);
    bindAbsForms(el, reAfter);
    if (typeof bindCopy === 'function') bindCopy(el, absR);
  }

  /* ---------- ملف الطالبة الكامل: كل مخالفاتها وتأخيرها وغيابها والإجراءات المتخذة + تقرير للطباعة ---------- */
  function studProfile(el, x, H) {
    var P = S.prof || (S.prof = { to: 'ولي أمر الطالبة', from: '', till: '' });
    var isPrior = function (d) { return /^سجل سابق/.test(d.notes || '') || d.action === 'سجل سابق' || d.who === 'سجل سابق'; };
    var actsOf = function (o) {
      var r = [];
      if (o && o.teacherDid) r.push({ w: 'المعلمة', d: o.date, t: o.teacherDid });
      if (o && o.decision) r.push({ w: 'قرار المشرفة', d: o.decTime ? String(o.decTime).slice(0, 10) : '', t: o.decision + (o.excuse ? ' — ' + o.excuse : '') });
      ['supervisor', 'coordinator', 'social', 'psych', 'admin'].forEach(function (st) {
        var d = o && o.doc && o.doc[st]; if (!d || !d.date || isPrior(d)) return;
        var c = d.contact && d.contact !== 'لم يُسجَّل في Excel' ? 'التواصل مع ولي الأمر: ' + d.contact : '';
        var t = [c, d.action, d.notes].filter(Boolean).join(' • ');
        r.push({ w: STAGE[st], d: d.date, t: t || 'تم', who: d.who && !/^(نُقلت|سجل سابق)/.test(d.who) ? d.who : '' });
      });
      return r;
    };
    var priorOf = function (o) { return !!(o && o.doc && ['supervisor', 'coordinator', 'social', 'psych', 'admin'].some(function (st) { return o.doc[st] && o.doc[st].date && isPrior(o.doc[st]); })); };
    var rows = [];
    x.C.forEach(function (c) { rows.push({ prior: priorOf(c), date: c.date, g: 'مخالفة سلوكية', item: c.violation, rep: 'التكرار ' + c.rep + (c.degree ? ' • ' + c.degree : ''), acts: actsOf(c), st: c.status ? c.status.text : '', card: H.btns('case', c, 'case', c) }); });
    x.T.forEach(function (t) { var c = H.tardyCase[t.id]; rows.push({ prior: priorOf(c), date: t.date, g: 'تأخير صباحي', item: 'التأخير الصباحي', rep: 'المرة ' + t.n, acts: c ? actsOf(c) : [], st: c && c.status ? c.status.text : '', card: H.btns('tardy', t, 'case', c) }); });
    x.U.forEach(function (a) { rows.push({ date: a.date, g: 'غياب بدون عذر', item: 'غياب بدون عذر', rep: 'اليوم ' + a.n, acts: actsOf(a), st: a.status ? a.status.text : '', card: H.btns('abs', a, 'abs', a) + quickDec(a) }); });
    x.E.forEach(function (a) { rows.push({ date: a.date, g: 'غياب بعذر', item: 'غياب بعذر', rep: a.excuse || '', acts: actsOf(a), st: '', card: H.btns('abs', a) + quickDec(a) }); });
    (x.D || []).forEach(function (a) { rows.push({ date: a.date, g: 'غياب بانتظار القرار', item: 'غياب', rep: a.kind === 'P' ? 'عذر قيد الاستلام' : 'لم يُحدَّد القرار', acts: [], st: '', card: H.btns('abs', a) + quickDec(a) }); });
    var inR = function (d) { return (!P.from || d >= P.from) && (!P.till || d <= P.till); };
    rows = rows.filter(function (r) { return inR(r.date); }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var cnt = function (g) { return rows.filter(function (r) { return r.g === g; }).length; };
    var byV = {}; rows.forEach(function (r) { if (r.g === 'مخالفة سلوكية') byV[r.item] = (byV[r.item] || 0) + 1; });
    var nDone = 0; rows.forEach(function (r) { nDone += r.acts.length; });
    var td = S.boot.today || '';
    var period = P.from || P.till ? 'من ' + (P.from ? ar(P.from) + ' ' + P.from.slice(0, 4) : 'بداية العام الدراسي') + ' إلى ' + (P.till ? ar(P.till) + ' ' + P.till.slice(0, 4) : ar(td) + ' ' + td.slice(0, 4)) : 'منذ بداية العام الدراسي حتى ' + ar(td) + ' ' + td.slice(0, 4);
    var vList = Object.keys(byV).map(function (v) { return v + ' (' + byV[v] + ')'; }).join('، ');
    var summary = 'تم خلال الفترة ' + period + ' رصد ' + cnt('غياب بدون عذر') + ' يوم غياب بدون عذر، و' + cnt('غياب بعذر') + ' يوم غياب بعذر، و' + cnt('تأخير صباحي') + ' حالة تأخير صباحي، و' + cnt('مخالفة سلوكية') + ' مخالفة سلوكية' + (vList ? ' تمثلت في: ' + vList : '') +
      '. وتم اتخاذ ' + nDone + ' إجراءً تربويًا وفق سياسة إدارة سلوك الطلبة 2026، والمبيّنة تفاصيلها في الجدول أدناه.';
    var canAdd = S.me.role === 'supervisor' || S.me.role === 'admin';
    var TO = ['ولي أمر الطالبة', 'الأخصائية الاجتماعية', 'الأخصائية النفسية', 'منسقة شؤون الطالبات', 'مديرة المدرسة', 'النائبة الإدارية', 'فريق إدارة سلوك الطلبة'];
    el.innerHTML = '<div class="noprint"><button class="btn sec sm" id="pf-back" type="button">→ رجوع لقائمة الطالبات</button><h2 class="pt" style="margin-top:8px">ملف الطالبة: ' + esc(x.name) + '</h2>' +
      '<p class="sub">كل مخالفاتها وتأخيرها وغيابها، والإجراءات التي تمت مع كل واحدة. يمكنكِ التعديل والحذف من عمود «تعديل»، وطباعة التقرير للجهة التي تختارينها.</p>' +
      '<div class="card mlf"><div class="field"><label class="lbl" for="pf-to">التقرير موجّه إلى</label><select class="inp" id="pf-to">' + TO.map(function (t) { return '<option' + (P.to === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label class="lbl" for="pf-f">من</label><input class="inp" type="date" id="pf-f" value="' + (P.from || '') + '"></div><div class="field"><label class="lbl" for="pf-t">إلى</label><input class="inp" type="date" id="pf-t" value="' + (P.till || '') + '"></div>' +
      '<button class="btn" id="pf-print" type="button">🖨 طباعة التقرير</button>' + (canAdd ? '<button class="btn sec" id="pf-add" type="button">➕ إضافة مخالفة</button>' : '') + '</div></div>' +
      '<article class="report mylog">' +
      '<h1>مدرسة الشيماء الثانوية للبنات</h1><div style="text-align:center;font-weight:700;margin-top:6px">تقرير متابعة الطالبة — السلوك والحضور</div>' +
      '<div class="mlhead"><span><b>الطالبة:</b> ' + esc(x.name) + '</span><span><b>الصف:</b> ' + esc(gradeLabel(x.sec)) + ' (' + esc(x.sec) + ')</span><span><b>إلى:</b> ' + esc(P.to) + '</span><span><b>الفترة:</b> ' + esc(period) + '</span></div>' +
      '<div class="mltiles"><div class="bad"><b>' + cnt('غياب بدون عذر') + '</b>غياب بدون عذر</div><div class="ok"><b>' + cnt('غياب بعذر') + '</b>غياب بعذر</div><div class="late"><b>' + cnt('تأخير صباحي') + '</b>تأخير صباحي</div><div><b>' + cnt('مخالفة سلوكية') + '</b>مخالفة سلوكية</div><div><b>' + nDone + '</b>إجراء متخذ</div></div>' +
      '<p style="text-align:justify">' + esc(summary) + '</p>' +
      (rows.length ? '<div class="tw"><table class="t mlt pft"><thead><tr><th>م</th><th>التاريخ</th><th>النوع</th><th>البند</th><th>الإجراءات المتخذة</th><th>الحالة</th><th class="noprint">تعديل</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          return '<tr><td>' + (i + 1) + '</td><td class="nw">' + ar(r.date) + '</td><td class="nw">' + esc(r.g) + '</td><td>' + esc(r.item) + '<div class="sm">' + esc(r.rep) + '</div></td><td>' +
            (r.acts.length ? r.acts.map(function (a) { return '<div><b>' + esc(a.w) + (a.d ? ' (' + ar(a.d) + ')' : '') + ':</b> ' + esc(a.t) + (a.who ? ' — أ. ' + esc(nm3(a.who)) : '') + '</div>'; }).join('') : '<span class="sm">' + (r.prior ? 'سجل سابق — قبل تفعيل المنصة' : 'لم يُوثَّق إجراء بعد') + '</span>') +
            '</td><td class="sm">' + esc(r.st) + '</td><td class="noprint pfx">' + r.card + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty">لا توجد سجلات في هذه الفترة.</div>') +
      '<div class="mlme"><b>' + esc(S.me.roleLabel) + ':</b> أ. ' + esc(nm3(S.me.name)) + '<span>التوقيع: ..............................</span></div>' +
      '<div class="sig"><div><b>النائبة الإدارية</b>أ. وداد الكربي</div><div><b>نائب المديرة للشؤون الأكاديمية</b>أ. آسيا الذبياني</div><div><b>مديرة المدرسة</b>أ. شيخة الرميحي</div></div>' +
      '</article>';
    var upd = function () { P.to = $('#pf-to').value; P.from = $('#pf-f').value; P.till = $('#pf-t').value; studProfile(el, x, H); };
    ['#pf-to', '#pf-f', '#pf-t'].forEach(function (k) { $(k).onchange = upd; });
    $('#pf-back').onclick = H.back;
    $('#pf-print').onclick = function () { window.print(); };
    var ad = $('#pf-add'); if (ad) ad.onclick = function () { S.out = S.out || {}; S.out.section = x.sec; S.out.student = x.name; S.out.violation = ''; S.out.multi = false; view('outside'); };
    bindCaseForms(el, H.reload); bindAbsForms(el, H.reload);
  }

  /* ---------- طباعة إجراءاتي: كل ما طُلب من الموظفة وما نفّذته ---------- */
  function nm3(n) { var p = String(n || '').trim().split(/\s+/); return p.length > 3 ? p[0] + ' ' + p[1] + ' ' + p[p.length - 1] : p.join(' '); }
  function vMyLog(el) {
    var t = S.boot.today || '';
    var F = S.myLog || (S.myLog = { from: t.slice(0, 7) + '-01', to: t, kind: 'all', prior: false });
    logView(el, S.me, { cases: S.boot.cases || [], abs: S.boot.abs && S.boot.abs.records || [], tardy: S.boot.tardy || [], teacher: S.boot.records || [] }, F,
      '<h2 class="pt">طباعة إجراءاتي</h2><p class="sub">كل الإجراءات المطلوبة منكِ حسب السياسة وما نفّذتِه، لفترة تختارينها.</p>', function () { vMyLog(el); });
  }
  /* تقسيم الإجراءات: الغياب، التأخير الصباحي، الزي المدرسي، المخالفات السلوكية الأخرى — كلٌّ في جدول مستقل */
  function mlGroups(rows) {
    var G = [['abs', 'الغياب'], ['tardy', 'التأخير الصباحي'], ['uni', 'الزي المدرسي'], ['beh', 'المخالفات السلوكية الأخرى']];
    var cat = function (r) { if (r.g === 'غياب') return 'abs'; var w = String(r.what || ''); if (/التأخير الصباحي|التأخر عن الطابور/.test(w)) return 'tardy'; if (/الزي/.test(w)) return 'uni'; return 'beh'; };
    return G.map(function (g) { return { title: g[1], rows: rows.filter(function (r) { return cat(r) === g[0]; }) }; }).filter(function (g) { return g.rows.length; });
  }
  function logView(el, me, src, F, headHtml, rerender) {
    var st = me.role;
    var stat = function (s, d) {
      if (s.documented) return s.compliance === 1 ? ['ok', 'نُفّذ في الوقت'] : ['late', 'نُفّذ متأخرًا'];
      if (s.compliance === 5) return ['wait', 'لم يحن دوري'];
      return s.late ? ['bad', 'متأخر — لم يُنفّذ'] : ['wait', 'بانتظار التنفيذ'];
    };
    var isPrior = function (d) { return /^سجل سابق/.test(d.notes || '') || d.action === 'سجل سابق' || d.who === 'سجل سابق'; };
    var done = function (d) {
      var x = [d.contact, d.action].filter(function (v) { return v && v !== 'سجل سابق'; }).join(' • ');
      return x + (d.notes && !isPrior(d) ? (x ? ' — ' : '') + d.notes : '');
    };
    var inR = function (d) { return d >= F.from && d <= F.to; };
    var rows = [];
    if (F.kind !== 'abs') src.cases.forEach(function (c) {
      var s = c.stages[st]; if (!s || !s.need || !inR(c.date)) return;
      var d = (c.doc || {})[st] || {}; if (!F.prior && s.documented && isPrior(d)) return;
      rows.push({ g: 'سلوك', date: c.date, student: c.student, section: c.section, what: c.short || c.violation, rep: 'التكرار ' + c.rep, req: (c.text || {})[st] || '', did: s.documented ? (isPrior(d) ? '—' : done(d)) : '', on: s.documented && !isPrior(d) ? d.date : '', due: s.due, st: s.documented && isPrior(d) ? ['prior', 'سجل سابق منقول'] : stat(s, d) });
    });
    var ab = src.abs || [];
    if (F.kind !== 'beh') {
      if (st === 'supervisor') ab.forEach(function (a) {
        if (a.decBy !== me.name || !inR(a.date)) return;
        rows.push({ g: 'غياب', date: a.date, student: a.student, section: a.section, what: 'قرار الغياب', req: 'تحديد نوع الغياب', did: (a.decision || '') + (a.excuse ? ' — ' + a.excuse : ''), on: a.decTime ? String(a.decTime).slice(0, 10) : '', due: a.decDue, st: a.decLate ? ['late', 'نُفّذ متأخرًا'] : ['ok', 'نُفّذ في الوقت'] });
      });
      ab.forEach(function (a) {
        var s = a.stages && a.stages[st]; if (!s || !s.need || !inR(a.date)) return;
        var d = (a.doc || {})[st] || {}; if (!F.prior && s.documented && isPrior(d)) return;
        rows.push({ g: 'غياب', date: a.date, student: a.student, section: a.section, what: 'غياب بدون عذر', rep: 'رقم ' + a.n, req: (a.text || {})[st] || '', did: s.documented ? (isPrior(d) ? '—' : done(d)) : '', on: s.documented && !isPrior(d) ? d.date : '', due: s.due, st: s.documented && isPrior(d) ? ['prior', 'سجل سابق منقول'] : stat(s, d) });
      });
    }
    if (st === 'teacher') {
      if (F.kind !== 'abs') (src.teacher || []).forEach(function (r) {
        if (!inR(r.date)) return;
        var did = [r.done === 'نعم' ? 'نُفّذ إجراء المعلمة' : '', r.contact ? 'التواصل مع ولي الأمر: ' + r.contact : '', r.notes].filter(String).join(' — ');
        var stt = r.status && r.status.code === 'done' ? (r.guardianRequired && r.contactDate > r.due ? ['late', 'نُفّذ متأخرًا'] : ['ok', 'نُفّذ في الوقت']) : r.status && r.status.code === 'late' ? ['bad', 'متأخر — لم يُنفّذ'] : ['wait', 'بانتظار التنفيذ'];
        rows.push({ g: 'سلوك', date: r.date, student: r.student, section: r.section, what: r.violation, rep: r.transferNo ? 'تحويل ' + r.transferNo : '', req: r.teacherPolicyText || r.action || '', did: did, on: r.contactDate || (r.done === 'نعم' ? r.date : ''), due: r.due, st: stt });
      });
      if (F.kind !== 'beh') (src.abs || []).forEach(function (a) {
        if (a.by !== me.name || !inR(a.date)) return;
        rows.push({ g: 'غياب', date: a.date, student: a.student, section: a.section, what: 'تسجيل غياب', rep: a.period ? 'الحصة ' + a.period : '', req: 'تسجيل غياب الطالبة', did: 'سُجّل الغياب' + (a.lateArrival === 'نعم' ? ' (حضرت متأخرة)' : ''), on: a.date, due: a.date, st: ['ok', 'نُفّذ في الوقت'] });
      });
    }
    if (F.only) rows = rows.filter(function (r) { return r.st[0] === 'wait' || r.st[0] === 'bad'; });
    var allRows = rows;
    var tard = st === 'supervisor' && F.kind !== 'abs' ? (src.tardy || []).filter(function (x) { return x.by === me.name && inR(x.date); }).length : null;
    rows.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var cnt = function (k) { return allRows.filter(function (r) { return r.st[0] === k; }).length; };
    // الضغط على أي مربع (لم يُنفّذ، قيد الانتظار…) يعرض طالباته فقط مع المطلوب منكِ لكل واحدة
    if (F.stf) rows = rows.filter(function (r) { return F.stf === 'all' || r.st[0] === F.stf; });
    var nDone = cnt('ok') + cnt('late');
    var pct = nDone ? Math.round(100 * cnt('ok') / nDone) : 0;
    var period = F.from === F.to ? arFull(F.from) : 'من ' + ar(F.from) + ' ' + F.from.slice(0, 4) + ' إلى ' + ar(F.to) + ' ' + F.to.slice(0, 4);
    var summary = 'تم خلال الفترة ' + period + ' طلب ' + allRows.length + ' إجراء من ' + me.roleLabel + ' وفق سياسة إدارة السلوك ومتابعة الحضور، نُفّذ منها ' + nDone + ' إجراءً (' + cnt('ok') + ' في الوقت المحدد و' + cnt('late') + ' بعد المهلة)' +
      (cnt('bad') ? '، ولم يُنفّذ ' + cnt('bad') + ' إجراءً تجاوز المهلة' : '') + (cnt('wait') ? '، ويوجد ' + cnt('wait') + ' إجراءً قيد الانتظار' : '') + (cnt('prior') ? '، و' + cnt('prior') + ' سجلًا سابقًا منقولًا دون توثيق فعلي' : '') + '. ' +
      (nDone ? 'وبلغت نسبة الالتزام بالمهلة ' + pct + '%.' : '') + (tard !== null ? ' كما تم تسجيل ' + tard + ' حالة تأخير صباحي.' : '');
    el.innerHTML = '<div class="noprint">' + headHtml +
      '<div class="card mlf"><div class="field"><label class="lbl">من</label><input class="inp" type="date" id="mf" value="' + F.from + '"></div>' +
      '<div class="field"><label class="lbl">إلى</label><input class="inp" type="date" id="mt" value="' + F.to + '"></div>' +
      '<div class="field"><label class="lbl">النوع</label><select class="inp" id="mk">' + [['all', 'السلوك والغياب'], ['beh', 'السلوك والانضباط'], ['abs', 'الحضور والغياب']].map(function (x) { return '<option value="' + x[0] + '"' + (F.kind === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
      '<label class="mlchk"><input type="checkbox" id="mp"' + (F.prior ? ' checked' : '') + '> إظهار السجلات السابقة المنقولة</label>' +
      '<label class="mlchk"><input type="checkbox" id="mo"' + (F.only ? ' checked' : '') + '> الإجراءات المتبقية فقط</label>' +
      '<button class="btn" id="mprint">🖨 طباعة</button></div></div>' +
      '<article class="report mylog">' +
      '<h1>مدرسة الشيماء الثانوية للبنات</h1><div style="text-align:center;font-weight:700;margin-top:6px">سجل الإجراءات المنفّذة وفق سياسة إدارة السلوك ومتابعة الحضور</div>' +
      '<div class="mlhead"><span><b>الاسم:</b> أ. ' + esc(nm3(me.name)) + '</span><span><b>الصفة:</b> ' + esc(me.roleLabel) + '</span><span><b>الفترة:</b> ' + esc(period) + '</span></div>' +
      '<div class="mltiles mlclick">' + [['all', '', allRows.length, 'إجراء مطلوب'], ['ok', 'ok', cnt('ok'), 'في الوقت'], ['late', 'late', cnt('late'), 'بعد المهلة'], ['bad', 'bad', cnt('bad'), 'لم يُنفّذ'], ['wait', '', cnt('wait'), 'قيد الانتظار']].map(function (x) {
        return '<button type="button" class="' + x[1] + ((F.stf || 'all') === x[0] ? ' on' : '') + '" data-stf="' + x[0] + '" title="اضغطي لعرض الطالبات"><b>' + x[2] + '</b>' + x[3] + '</button>';
      }).join('') + (tard !== null ? '<div><b>' + tard + '</b>تأخير صباحي سُجّل</div>' : '') + '</div>' +
      (F.stf && F.stf !== 'all' ? '<div class="noprint mlflt">تعرضين الآن: <b>' + { ok: 'ما نُفّذ في الوقت', late: 'ما نُفّذ بعد المهلة', bad: 'ما لم يُنفّذ', wait: 'ما ينتظر التنفيذ' }[F.stf] + '</b> (' + rows.length + ') — لكل طالبة المطلوب منكِ في عمود «المطلوب حسب السياسة». <button type="button" class="btn sm sec" data-stf="all">عرض الكل</button></div>' : '') +
      '<p>' + esc(summary) + '</p>' +
      (rows.length ? mlGroups(rows).map(function (g) { return '<h3 class="mlgh">' + g.title + ' <span>(' + g.rows.length + ')</span></h3>' +
        '<div class="tw"><table class="t mlt"><thead><tr><th>م</th><th>التاريخ</th><th>الطالبة</th><th>الشعبة</th><th>البند</th><th>المطلوب حسب السياسة</th><th>ما تم تنفيذه</th><th>تاريخ التنفيذ</th><th>الحالة</th></tr></thead><tbody>' +
        g.rows.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td class="nw">' + ar(r.date) + '</td><td class="nw">' + esc(nm3(r.student)) + '</td><td class="nw">' + esc(r.section) + '</td><td>' + esc(r.what) + (r.rep ? '<div class="sm">' + r.rep + '</div>' : '') + '</td><td class="sm">' + esc(r.req) + '</td><td>' + esc(r.did || '—') + '</td><td class="nw">' + (r.on ? ar(r.on) : '—') + '</td><td class="nw"><span class="mls ' + r.st[0] + '">' + r.st[1] + '</span></td></tr>'; }).join('') + '</tbody></table></div>'; }).join('') : '<div class="empty">لا توجد إجراءات مطلوبة في هذه الفترة.</div>') +
      '<div class="mlme"><b>' + esc(me.roleLabel) + ':</b> أ. ' + esc(nm3(me.name)) + '<span>التوقيع: ..............................</span></div>' +
      '<div class="sig"><div><b>النائبة الإدارية</b>أ. وداد الكربي</div><div><b>نائب المديرة للشؤون الأكاديمية</b>أ. آسيا الذبياني</div><div><b>مديرة المدرسة</b>أ. شيخة الرميحي</div></div>' +
      '</article>';
    var upd = function () { F.from = $('#mf').value || F.from; F.to = $('#mt').value || F.to; if (F.to < F.from) F.to = F.from; F.kind = $('#mk').value; F.prior = $('#mp').checked; F.only = $('#mo').checked; rerender(true); };
    ['#mf', '#mt', '#mk', '#mp', '#mo'].forEach(function (k) { $(k).onchange = upd; });
    $$('[data-stf]', el).forEach(function (b) { b.onclick = function () { F.stf = b.dataset.stf === 'all' ? '' : b.dataset.stf; rerender(true); }; });
    $('#mprint').onclick = function () { window.print(); };
  }

  /* ---------- المنسقة: إجراءات المشرفات ---------- */
  function vStaff(el) {
    var t = S.boot.today || '', isAdm = S.me.role === 'admin';
    var F = S.staffF || (S.staffF = { from: t.slice(0, 7) + '-01', to: t, kind: 'all', prior: false, name: '', role: isAdm ? 'supervisor' : 'supervisor' });
    var ROLES = [['supervisor', 'المشرفات'], ['coordinator', 'منسقة شؤون الطالبات'], ['social', 'الأخصائيتان الاجتماعيتان'], ['psych', 'الأخصائية النفسية'], ['teacher', 'المعلمات'], ['admin', 'الإدارة']];
    var head = function () {
      var list = (S.staffList || []).filter(function (u) { return u.role === F.role; });
      return '<h2 class="pt">' + (isAdm ? 'طباعة الإجراءات' : 'إجراءات المشرفات') + '</h2><p class="sub">' + (isAdm ? 'اختاري الفئة ثم الموظفة' : 'اختاري المشرفة') + ' لعرض ما طُلب منها حسب السياسة وما نفّذته وما تبقّى، ثم اطبعيه.</p>' +
        (isAdm ? '<div class="stroles">' + ROLES.map(function (r) { return '<button class="opt" type="button" data-srole="' + r[0] + '" aria-pressed="' + (F.role === r[0]) + '">' + r[1] + '</button>'; }).join('') + '</div>' : '') +
        (F.role === 'teacher' ? '<div class="field" style="max-width:420px"><select class="inp" id="stsel"><option value="">— اختاري المعلمة —</option>' + list.map(function (u) { return '<option' + (F.name === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>'; }).join('') + '</select></div>' :
        '<div class="stgrid">' + list.map(function (u) {
          return '<button class="stcard' + (F.name === u.name ? ' on' : '') + '" data-sn="' + esc(u.name) + '"><span class="av">' + esc(u.name.trim().charAt(0)) + '</span><b>أ. ' + esc(nm3(u.name)) + '</b><small>' + esc((u.sections || []).join('، ') || u.roleLabel) + '</small></button>';
        }).join('') + '</div>');
    };
    var bind = function () {
      $$('[data-sn]', el).forEach(function (b) { b.onclick = function () { F.name = b.dataset.sn; load(); }; });
      $$('[data-srole]', el).forEach(function (b) { b.onclick = function () { F.role = b.dataset.srole; F.name = ''; load(); }; });
      if ($('#stsel')) $('#stsel').onchange = function () { F.name = this.value; load(); };
    };
    var load = function () {
      var ok = (S.staffList || []).some(function (u) { return u.name === F.name && u.role === F.role; });
      if (!ok) { el.innerHTML = '<div class="noprint">' + head() + '</div>'; bind(); return; }
      el.innerHTML = '<div class="noprint">' + head() + '</div><div class="empty card">جارٍ تحميل إجراءات أ. ' + esc(nm3(F.name)) + '…</div>'; bind();
      api('staffLog', { name: F.name, role: F.role, from: F.from, to: F.to }).then(function (r) {
        try { logView(el, r.who, { cases: r.cases || [], abs: r.abs || [], tardy: r.tardy || [], teacher: r.teacher || [] }, F, head(), load); }
        catch (e) { stErr(e); return; }
        bind();
      }).catch(stErr);
    };
    var stErr = function (e) {
      el.innerHTML = '<div class="noprint">' + head() + '</div><div class="empty card">تعذّر فتح الصفحة: ' + esc((e && e.message) || String(e)) + '<br><button class="btn sec" id="st-retry" type="button">إعادة المحاولة</button></div>';
      bind(); var b = $('#st-retry'); if (b) b.onclick = function () { S.staffList = null; vStaff(el); };
    };
    el.innerHTML = '<div class="empty card">جارٍ تحميل قائمة المشرفات…</div>';
    if (S.staffList && S.staffList.length) load();
    else api('staffList').then(function (r) { S.staffList = r.staff || []; load(); }).catch(stErr);
  }

  /* ---------- كل الحالات ---------- */
  function vCases(el) {
    var f = S.filter.cases || 'all', q = S.filter.q || '';
    var all = S.boot.cases.slice().reverse();
    var flt = { all: function () { return true; }, wait: function (c) { return c.status.code === 'wait'; }, late: function (c) { return c.status.code === 'late'; }, done: function (c) { return c.status.code === 'done'; } };
    var sf = S.filter.src || 'all';
    all = all.filter(function (c) { return sf === 'all' || (sf === 't' ? isT(c) : !isT(c)); });
    var list = all.filter(flt[f]).filter(function (c) { return !q || norm(c.student + ' ' + c.section + ' ' + c.short + ' ' + c.id).indexOf(norm(q)) >= 0; });
    el.innerHTML = '<div><h2 class="pt">كل الحالات</h2><p class="sub">متابعة مسار كل حالة عند كل جهة.</p></div>' +
      '<div class="opts">' + [['all', 'كل المصادر'], ['t', 'مخالفات المعلمات'], ['s', 'سجّلتها المشرفة']].map(function (x) {
        return '<button class="opt" data-sf="' + x[0] + '" aria-pressed="' + (sf === x[0]) + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="opts">' + [['all', 'الكل'], ['wait', 'بانتظار'], ['late', 'متأخرة'], ['done', 'مكتملة']].map(function (x) {
        return '<button class="opt" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + ' (' + all.filter(flt[x[0]]).length + ')</button>';
      }).join('') + '</div>' + searchList('cq', 'ابحثي باسم الطالبة أو الشعبة أو رقم الحالة') +
      '<div class="items" id="cl">' + (list.slice(0, 150).map(function (c) { return caseCard(c, false); }).join('') || '<div class="empty">لا توجد حالات</div>') + '</div>';
    var cq = $('#cq'); cq.value = q;
    cq.oninput = function () { S.filter.q = cq.value; var pos = cq.selectionStart; vCases(el); var n = $('#cq'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-f]', el).forEach(function (b) { b.onclick = function () { S.filter.cases = b.dataset.f; vCases(el); }; });
    $$('[data-sf]', el).forEach(function (b) { b.onclick = function () { S.filter.src = b.dataset.sf; vCases(el); }; });
  }

  /* =====================================================
   *  المشرفة: مخالفة خارج الصف
   * ===================================================== */
  function outDays() {
    var b = S.boot, O = S.out, sel = O.dates || {};
    var days = (b.dates || []).filter(function (d) { return d <= b.today; }).slice().reverse().slice(0, 40);
    var months = {}; days.forEach(function (d) { var k = d.slice(0, 7); (months[k] = months[k] || []).push(d); });
    return '<div class="sub">أشّري على كل الأيام التي خالفت فيها الطالبة نفس المخالفة، وتُسجَّل كل واحدة حالة مستقلة بتكرارها.</div>' + Object.keys(months).map(function (m) {
      return '<div class="rr-m"><b>' + MONTHS[Number(m.slice(5, 7)) - 1] + '</b><div class="rr-days">' + months[m].map(function (d) {
        var x = new Date(d + 'T12:00:00');
        return '<button type="button" class="rr-day" data-od="' + d + '" aria-pressed="' + !!sel[d] + '">' + WD[x.getDay()] + ' ' + Number(d.slice(8)) + '</button>';
      }).join('') + '</div></div>';
    }).join('');
  }
  function vOutside(el) {
    var b = S.boot, O = S.out;
    if (!O.date) O.date = b.dates.indexOf(b.today) >= 0 ? b.today : b.dates[b.dates.length - 1];
    if (!O.section && b.sections.length === 1) O.section = b.sections[0];
    el.innerHTML = '<div><h2 class="pt">' + (S.me.role === 'admin' ? 'تسجيل مخالفة' : 'مخالفة خارج الصف') + '</h2><p class="sub">الطابور، الممرات، الحافلة، الهروب… تُسجَّل هنا ويظهر الإجراء حسب السياسة فورًا.</p></div>' +
      step(1, 'الشعبة', '<div class="opts">' + b.sections.map(function (s) { return '<button class="opt" data-s="' + s + '" aria-pressed="' + (O.section === s) + '">' + s + '</button>'; }).join('') + '</div>', O.section ? 'done' : '') +
      '<div class="opts modesw" style="margin:6px 0"><button type="button" class="opt" data-om="0" aria-pressed="' + !O.multi + '">يوم واحد</button><button type="button" class="opt" data-om="1" aria-pressed="' + !!O.multi + '">بأثر رجعي: عدة أيام</button></div>' +
      step(2, O.multi ? 'الأيام (' + Object.keys(O.dates || {}).length + ')' : 'التاريخ', O.multi ? outDays() : '<select class="inp" id="od">' + datesOptions(O.date) + '</select>', O.section ? 'done' : 'locked') +
      step(3, 'الطالبة', searchList('osq', 'ابحثي باسم الطالبة') + '<div class="list" id="osl"></div>', !O.section ? 'locked' : O.student ? 'done' : '') +
      step(4, 'المخالفة حسب السياسة', searchList('ovq', 'ابحثي عن المخالفة: هروب، مظهر، هاتف، حافلة…') + '<div class="list" id="ovl"></div>', !O.student ? 'locked' : O.violation ? 'done' : '') +
      '<button class="btn wide" id="osave" ' + (O.section && O.student && O.violation && (!O.multi || Object.keys(O.dates || {}).length) ? '' : 'disabled') + '>' + (O.multi ? 'تسجيل المخالفة في ' + Object.keys(O.dates || {}).length + ' أيام' : 'تسجيل المخالفة') + '</button><div id="ores"></div>';
    $$('[data-s]', el).forEach(function (x) { x.onclick = function () { O.section = x.dataset.s; O.student = ''; vOutside(el); $('#osq').focus(); }; });
    if ($('#od')) $('#od').onchange = function () { O.date = this.value; };
    $$('[data-om]', el).forEach(function (x) { x.onclick = function () { O.multi = x.dataset.om === '1'; O.dates = {}; vOutside(el); }; });
    $$('[data-od]', el).forEach(function (x) { x.onclick = function () { var d = x.dataset.od; O.dates = O.dates || {}; if (O.dates[d]) delete O.dates[d]; else O.dates[d] = 1; vOutside(el); }; });
    if (O.section) { var ds = function () { studentList($('#osl'), b.students[O.section] || [], O.student, $('#osq').value, function (n) { O.student = n; vOutside(el); $('#ovq').focus(); }); }; $('#osq').oninput = ds; ds(); }
    if (O.student) { var dv = function () { violationList($('#ovl'), (b.violations || []).filter(function (v) { return (v.label || v) !== 'التأخير الصباحي'; }), O.violation, $('#ovq').value, function (v) { O.violation = v; vOutside(el); $('#osave').scrollIntoView({ block: 'center', behavior: 'smooth' }); }); }; $('#ovq').oninput = dv; dv(); }
    $('#osave').onclick = function () {
      if (O.multi) {
        var ds = Object.keys(O.dates || {}).sort(), bt = this, made = [];
        bt.disabled = true; bt.textContent = 'جارٍ الحفظ…';
        ds.reduce(function (p, d) { return p.then(function () { return api('createCase', { section: O.section, date: d, student: O.student, violation: O.violation }).then(function (r) { S.boot.cases.push(r.case); made.push(r.case); }); }); }, Promise.resolve())
          .then(function () {
            O.student = ''; O.violation = ''; O.dates = {};
            el.innerHTML = '<div><h2 class="pt">✔ تم تسجيل ' + made.length + ' مخالفات بأثر رجعي</h2><p class="sub">تبدأ مهلة الإجراءات من اليوم، لا من تاريخ المخالفة.</p></div><div class="items">' + made.map(function (c) { return caseCard(c, false); }).join('') + '</div><button class="btn sec wide" id="onew">تسجيل مخالفة أخرى</button>';
            $('#onew').onclick = function () { vOutside(el); };
            refresh(true);
          }).catch(function (e) { fail(e); refresh(true); vOutside(el); });
        return;
      }
      api('createCase', { section: O.section, date: O.date, student: O.student, violation: O.violation }).then(function (r) {
        var c = r.case; S.boot.cases.push(c);
        O.student = ''; O.violation = '';
        var mine = c.stages[myStage()] && c.stages[myStage()].need && c.stages[myStage()].open;
        el.innerHTML = '<div><h2 class="pt">تم تسجيل الحالة ' + esc(c.id) + '</h2><p class="sub">' + (mine ? 'الخطوة التالية: نفّذي إجراءكِ ثم وثّقيه هنا.' : 'لا يوجد إجراء مطلوب منكِ في هذه الحالة حسب السياسة.') + '</p></div>' +
          '<div class="items">' + caseCard(c, mine) + '</div><button class="btn sec wide" id="onew">تسجيل مخالفة أخرى</button>';
        bindCaseForms(el, function () { vOutside(el); });
        $('#onew').onclick = function () { vOutside(el); };
        refresh(true);
      }).catch(fail);
    };
  }


  /* =====================================================
   *  التعديل والحذف — لكل السجلات
   * ===================================================== */
  function canFix(kind, o) {
    var r = S.me.role, me = S.me.name;
    if (r === 'admin') return true;
    if (kind === 'trec') return r === 'teacher';
    if (r === 'coordinator') return kind === 'case' || kind === 'abs' || kind === 'tardy'; // منسقة شؤون الطالبات: تعديل وحذف أي إجراء
    if (kind === 'case') return o.by === me || (r === 'supervisor' && (S.boot.sections || []).indexOf(o.section) >= 0);
    if (kind === 'abs') return o.by === me || r === 'supervisor';
    if (kind === 'tardy') return true;
    return false;
  }
  function myDocDone(kind, o) { var st = myStage(); return o.doc && o.doc[st] && o.doc[st].date && o.stages && o.stages[st] && o.stages[st].need; }
  function fixBar(kind, o) {
    var core = canFix(kind, o), doc = kind !== 'trec' && myDocDone(kind, o);
    if (!core && !doc) return '';
    return '<div class="fx-bar"><button type="button" class="btn sm sec" data-fx-edit="' + kind + '" data-fx-id="' + esc(o.id) + '">✏️ تعديل</button>' +
      (core ? '<button type="button" class="btn sm sec fx-del" data-fx-del="' + kind + '" data-fx-id="' + esc(o.id) + '">🗑 حذف</button>' : '') + '</div>';
  }
  function fxFind(kind, id) {
    var b = S.boot;
    var arr = kind === 'case' ? b.cases : kind === 'trec' ? b.records : kind === 'tardy' ? b.tardy : (b.abs && b.abs.records);
    return (arr || []).filter(function (x) { return x.id === id; })[0];
  }
  function fxClose() { var m = document.getElementById('fx'); if (m) m.remove(); document.body.classList.remove('nf-open'); }
  function fxDone(msg) { fxClose(); toast(msg || '✔ تم الحفظ', 'ok'); refresh(true); }
  function fxOpen(kind, id) {
    var o = fxFind(kind, id); if (!o) { toast('لم أجد السجل — حدّثي الصفحة', 'bad'); return; }
    var core = canFix(kind, o), st = myStage(), b = S.boot, h = '';
    var title = { case: 'تعديل الحالة ' + o.id, trec: 'تعديل سجل المخالفة', abs: 'تعديل سجل الغياب', tardy: 'تعديل سجل التأخير' }[kind];
    if (core) {
      h += '<form class="card grid g2" id="fx-core"><div class="field"><label class="lbl" for="fx-date">' + (kind === 'abs' ? 'تاريخ الغياب' : kind === 'tardy' ? 'تاريخ التأخير' : 'تاريخ المخالفة') + '</label><select class="inp" id="fx-date">' + datesOptions(o.date) + '</select></div>';
      if (kind === 'case' || kind === 'trec') {
        var cur = kind === 'case' ? o.violation : o.violation;
        h += '<div class="field"><label class="lbl" for="fx-v">المخالفة</label><select class="inp" id="fx-v">' + (b.violations || []).map(function (v) { return '<option' + (v.label === cur ? ' selected' : '') + '>' + esc(v.label) + '</option>'; }).join('') + '</select></div>';
      }
      if (kind === 'abs' && (S.me.role === 'supervisor' || S.me.role === 'admin' || S.me.role === 'coordinator') && o.kind !== 'late') {
        h += '<div class="field"><label class="lbl" for="fx-d">قرار المشرفة</label><select class="inp" id="fx-d"><option value="">— دون تغيير —</option>' + ['بدون عذر', 'بعذر', 'عذر قيد الاستلام'].map(function (d) { return '<option' + (d === o.decision ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label class="lbl" for="fx-e">نوع العذر (عند «بعذر»)</label><select class="inp" id="fx-e"><option value="">—</option>' + (AB().excuses || []).map(function (x) { return '<option' + (x === o.excuse ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>';
      }
      h += '<div class="field" style="grid-column:1/-1"><button class="btn wide" type="submit">حفظ التعديل</button></div></form>';
    }
    var sd = (kind === 'case' || kind === 'abs') && (S.me.role === 'coordinator' || S.me.role === 'admin') && o.doc && o.doc.supervisor && o.doc.supervisor.date ? o.doc.supervisor : null;
    if (sd) {
      var cts = ((AB() && AB().contacts) || ['هاتفيًا', 'رسالة نصية', 'هاتفيًا ورسالة نصية', 'حضر ولي الأمر', 'لم يرد ولي الأمر']).slice();
      if (sd.contact && cts.indexOf(sd.contact) < 0) cts.unshift(sd.contact);
      h += '<form class="card grid g2" id="fx-sup"><h3 style="margin:0;grid-column:1/-1">توثيق المشرفة' + (sd.who ? ' (أ. ' + esc(sd.who) + ')' : '') + '</h3>' +
        '<div class="field"><label class="lbl" for="fx-sd">تاريخ التنفيذ</label><select class="inp" id="fx-sd">' + datesOptions(sd.date) + '</select></div>' +
        '<div class="field"><label class="lbl" for="fx-sc">التواصل مع ولي الأمر</label><select class="inp" id="fx-sc"><option value="">—</option>' + cts.map(function (x) { return '<option' + (x === sd.contact ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field" style="grid-column:1/-1"><label class="lbl" for="fx-sn">الملاحظات</label><textarea class="inp" id="fx-sn" rows="2">' + esc(sd.notes || '') + '</textarea></div>' +
        '<div class="field" style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">حفظ تعديل توثيق المشرفة</button><button class="btn sec fx-del" type="button" id="fx-sclr">🗑 مسح توثيق المشرفة</button></div></form>';
    }
    if (kind === 'case' && myDocDone(kind, o)) h += '<div class="card"><h3 style="margin:0 0 8px">تعديل توثيقي</h3>' + caseForm(o, st) + '</div>';
    if (kind === 'abs' && myDocDone(kind, o)) h += '<div class="card"><h3 style="margin:0 0 8px">تعديل توثيقي</h3>' + absForm(o, st) + '</div>';
    if (kind === 'trec' && o.done) h += '<div class="card"><h3 style="margin:0 0 8px">تعديل توثيقي</h3><div id="fx-tdoc"><button class="btn sm" id="fx-tdocb" type="button">افتحي التوثيق</button></div></div>';
    var m = document.createElement('div'); m.id = 'fx';
    m.innerHTML = '<div class="nf-back"></div><div class="fx-dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="nf-bar"><b>' + esc(title) + ' — ' + esc(o.student) + '</b><button class="btn sec" id="fx-x" type="button">إغلاق</button></div><div class="fx-body">' + h + '</div></div>';
    document.body.appendChild(m); document.body.classList.add('nf-open');
    $('#fx-x').onclick = fxClose; m.querySelector('.nf-back').onclick = fxClose;
    var body = m.querySelector('.fx-body');
    bindCaseForms(body, function () { fxClose(); });
    bindAbsForms(body, function () { fxClose(); });
    var tb = $('#fx-tdocb'); if (tb) tb.onclick = function () { api('guardianFor', { id: o.id }).then(function (g) { docTeacher($('#fx-tdoc'), o, g.guardian, null); }).catch(fail); };
    var sf = $('#fx-sup');
    if (sf) {
      sf.onsubmit = function (e) { e.preventDefault(); api('fixStageDoc', { kind: kind, id: o.id, date: $('#fx-sd').value, contact: $('#fx-sc').value, notes: $('#fx-sn').value }).then(function () { fxDone('✔ تم تعديل توثيق المشرفة'); }).catch(fail); };
      $('#fx-sclr').onclick = function () { if (!confirm('مسح توثيق المشرفة لهذا السجل؟ يعود الإجراء مطلوبًا منها.')) return; api('fixStageDoc', { kind: kind, id: o.id, clear: true }).then(function () { fxDone('✔ تم مسح توثيق المشرفة'); }).catch(fail); };
    }
    var cf = $('#fx-core');
    if (cf) cf.onsubmit = function (e) {
      e.preventDefault();
      var d = { id: o.id }, nd = $('#fx-date').value; if (nd && nd !== o.date) d.date = nd;
      var vv = $('#fx-v'); if (vv && vv.value !== o.violation) d.violation = vv.value;
      var p = Promise.resolve(), any = false;
      if (kind === 'case' && (d.date || d.violation)) { any = true; p = api('editCase', d); }
      if (kind === 'trec' && (d.date || d.violation)) { any = true; p = api('editTeacher', d); }
      if (kind === 'tardy' && d.date) { any = true; p = api('editTardy', d); }
      if (kind === 'abs') {
        if (d.date) { any = true; p = api('editAbsence', d); }
        var dd = $('#fx-d');
        if (dd && dd.value && (dd.value !== o.decision || ($('#fx-e').value || '') !== (o.excuse || ''))) {
          if (dd.value === 'بعذر' && !$('#fx-e').value) { toast('اختاري نوع العذر', 'bad'); return; }
          any = true; p = p.then(function () { return api('decideAbsence', { items: [{ id: o.id, decision: dd.value, excuse: $('#fx-e').value }] }); });
        }
      }
      if (!any) { toast('لم يتغير شيء', 'bad'); return; }
      p.then(function () { fxDone('✔ تم حفظ التعديل — وأُعيد حساب التكرار والإجراءات تلقائيًا'); }).catch(fail);
    };
  }
  function fxDelete(kind, id) {
    var o = fxFind(kind, id); if (!o) return;
    var msg = kind === 'trec' && o.transferNo ? 'حذف هذا السجل؟ سيُحذف معه التحويل ' + o.transferNo + ' والحالة المرتبطة به عند المشرفة.' : 'حذف هذا السجل نهائيًا من الإحصاءات؟';
    if (!confirm(msg)) return;
    var a = { case: 'deleteCase', trec: 'deleteTeacher', abs: 'deleteAbsence', tardy: 'deleteTardy' }[kind];
    api(a, { id: id }).then(function () { fxDone('✔ تم الحذف'); }).catch(fail);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fx-edit],[data-fx-del]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.dataset.fxEdit) fxOpen(t.dataset.fxEdit, t.dataset.fxId); else fxDelete(t.dataset.fxDel, t.dataset.fxId);
  }, true);


  /* =====================================================
   *  الإدخال بأثر رجعي: طالبة واحدة ← عدة أيام (للتأخير والغياب)
   * ===================================================== */
  function modeSwitch(key, cur) {
    return '<div class="opts modesw">' + [['day', 'يوم واحد لعدة طالبات'], ['retro', 'بأثر رجعي: عدة أيام لطالبة']].map(function (m) {
      return '<button type="button" class="opt" data-mode="' + key + ':' + m[0] + '" aria-pressed="' + (cur === m[0]) + '">' + m[1] + '</button>';
    }).join('') + '</div>';
  }
  function vRetro(el, kind) {
    var b = S.boot, isA = kind === 'abs';
    var Rr = (S.retro = S.retro || {})[kind] = (S.retro[kind] || { dates: {} });
    var sections = isA ? AB().sections : b.sections;
    var studentsOf = function (sec) { return (isA ? AB().students : b.students)[sec] || []; };
    if (!Rr.section && sections.length === 1) Rr.section = sections[0];
    var have = {};
    if (Rr.student) {
      (isA ? AB().records : (b.tardy || [])).forEach(function (x) { if (x.student === Rr.student && x.section === Rr.section && !x.lateArrival && x.kind !== 'late') have[x.date] = 1; });
    }
    var days = (b.dates || []).filter(function (d) { return d <= b.today; }).slice().reverse();
    var months = {}; days.forEach(function (d) { var k = d.slice(0, 7); (months[k] = months[k] || []).push(d); });
    var n = Object.keys(Rr.dates).length;
    el.innerHTML = '<div><h2 class="pt">' + (isA ? 'تسجيل الغياب' : 'التأخير الصباحي') + '</h2><p class="sub">بأثر رجعي: اختاري الطالبة، ثم أشّري على كل الأيام التي ' + (isA ? 'غابت' : 'تأخرت') + ' فيها، واحفظي مرة واحدة.</p></div>' +
      modeSwitch(kind, 'retro') +
      '<div class="card grid g2"><div class="field"><label class="lbl" for="rr-s">الشعبة</label><select class="inp" id="rr-s"><option value="">— اختاري —</option>' + sections.map(function (x) { return '<option' + (Rr.section === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      (isA ? '<div class="field"><label class="lbl" for="rr-d">القرار لكل الأيام (اختياري)</label><select class="inp" id="rr-d">' + [['', 'بدون قرار الآن — أقرره لاحقًا'], ['بدون عذر', 'بدون عذر'], ['عذر قيد الاستلام', 'عذر قيد الاستلام']].map(function (o) { return '<option value="' + o[0] + '"' + ((Rr.decision || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' : '<div></div>') + '</div>' +
      (Rr.section ? step(1, 'الطالبة' + (Rr.student ? ': ' + esc(Rr.student) : ''), searchList('rr-q', 'ابحثي باسم الطالبة') + '<div class="list" id="rr-l"></div>', Rr.student ? 'done' : '') : '') +
      (Rr.student ? step(2, 'الأيام (' + n + ')', '<div class="sub">الأيام الرمادية مسجّلة مسبقًا.</div>' + Object.keys(months).map(function (m) {
        return '<div class="rr-m"><b>' + MONTHS[Number(m.slice(5, 7)) - 1] + '</b><div class="rr-days">' + months[m].map(function (d) {
          var x = new Date(d + 'T12:00:00');
          return have[d] ? '<span class="rr-day had">' + WD[x.getDay()] + ' ' + Number(d.slice(8)) + '</span>'
            : '<button type="button" class="rr-day" data-rd="' + d + '" aria-pressed="' + !!Rr.dates[d] + '">' + WD[x.getDay()] + ' ' + Number(d.slice(8)) + '</button>';
        }).join('') + '</div></div>';
      }).join(''), n ? 'done' : '') +
        '<button class="btn wide" id="rr-save" ' + (n ? '' : 'disabled') + '>' + (isA ? 'تسجيل الغياب' : 'تسجيل التأخير') + ' (' + n + ' ' + (n === 1 ? 'يوم' : 'أيام') + ')</button>' : '');
    $$('[data-mode]', el).forEach(bindMode);
    $('#rr-s').onchange = function () { Rr.section = this.value; Rr.student = ''; Rr.dates = {}; vRetro(el, kind); };
    var dd = $('#rr-d'); if (dd) dd.onchange = function () { Rr.decision = this.value; };
    if (Rr.section) {
      var draw = function () {
        var qn = norm($('#rr-q').value);
        $('#rr-l').innerHTML = studentsOf(Rr.section).filter(function (x) { return !qn || norm(x).indexOf(qn) >= 0; }).map(function (x) {
          return '<button type="button" data-rs="' + esc(x) + '" aria-pressed="' + (Rr.student === x) + '"><span>' + esc(x) + balChip(Rr.section, x, isA ? 'abs' : 'tardy') + '</span><span>' + (Rr.student === x ? '✔' : '') + '</span></button>';
        }).join('');
        $$('[data-rs]', $('#rr-l')).forEach(function (x) { x.onclick = function () { Rr.student = x.dataset.rs; Rr.dates = {}; vRetro(el, kind); }; });
      };
      $('#rr-q').oninput = draw; draw();
    }
    $$('[data-rd]', el).forEach(function (x) {
      x.onclick = function () { var d = x.dataset.rd; if (Rr.dates[d]) delete Rr.dates[d]; else Rr.dates[d] = 1; x.setAttribute('aria-pressed', !!Rr.dates[d]); var k = Object.keys(Rr.dates).length; var sv = $('#rr-save'); sv.disabled = !k; sv.textContent = (isA ? 'تسجيل الغياب' : 'تسجيل التأخير') + ' (' + k + ' ' + (k === 1 ? 'يوم' : 'أيام') + ')'; };
    });
    var sv = $('#rr-save');
    if (sv) sv.onclick = function () {
      var ds = Object.keys(Rr.dates).sort(); if (!ds.length || sv.disabled) return;
      sv.disabled = true; sv.textContent = 'جارٍ الحفظ… انتظري لحظة';
      var entries = ds.map(function (d) { return { student: Rr.student, date: d }; });
      var call = isA ? api('recordAbsence', { section: Rr.section, entries: entries, decision: Rr.decision || '' })
        : api('recordTardy', { section: Rr.section, entries: entries });
      call.then(function (r) {
        if (isA) S.boot.abs = Object.assign(S.boot.abs, r.abs); else S.boot.tardy = r.tardy;
        Rr.dates = {};
        toast(savedMsg(r, isA), 'ok', 9000);
        vRetro(el, kind); refresh(true); afterSave(r, isA);
      }).catch(function (e) { sv.disabled = false; fail(e); });
    };
  }
  function savedMsg(r, isA) {
    var m = '✔ حُفظ ' + r.added + ' ' + (isA ? 'غياب' : 'تأخير');
    if (r.skipped && r.skipped.length) m += '\n↺ مسجّل مسبقًا: ' + r.skipped.join('، ');
    var need = (r.cases || []).filter(function (c) { return c.next; });
    if (need.length) m += '\n📌 ' + need.map(function (c) { return c.student.split(' ')[0] + ' — التكرار ' + c.rep + ' (' + ar(c.date) + ')'; }).join(' • ') + '\nالإجراء المطلوب حسب السياسة ظاهر في «الوارد».';
    else if (r.cases && r.cases.length) m += '\nلا يتطلب التكرار الحالي إجراءً حسب السياسة.';
    return m;
  }
  /* بعد الحفظ: ما ترتّب على الإدخال من إجراءات عليكِ — وثّقيها في خطوة واحدة */
  function quickDoc(items, isA) {
    var st = myStage();
    items = items.filter(function (o) { var s = o.stages && o.stages[st]; return s && s.need && s.open && !s.documented; });
    if (!items.length || st !== 'supervisor') return;
    var tt = $('#toast'); if (tt) tt.remove();
    var m = document.createElement('div'); m.id = 'qd-modal';
    var t = S.boot.today;
    var needG = items.some(function (o) { return o.req && o.req.guardian; });
    m.innerHTML = '<div class="nf-back"></div><div class="sg-dlg" role="dialog" aria-modal="true" aria-label="إجراءات مترتبة"><div class="sg-head"><b>✔ تم الحفظ — ترتّب عليه إجراء منكِ (' + items.length + ')</b><button class="btn sec" id="qd-x" type="button">لاحقًا</button></div>' +
      '<p class="sub">السياسة تطلب منكِ بعد التسجيل الإجراء التالي. إن نفّذتِه الآن وثّقيه هنا دفعة واحدة، أو اضغطي «لاحقًا» وستجدينه في ' + (isA ? '«وارد الغياب»' : '«الوارد»') + '.</p>' +
      '<div class="qdl">' + items.map(function (o) { return '<div class="qdr"><b>' + esc(nm3(o.student)) + '</b> <span class="sub">' + esc(o.section) + ' • ' + (isA ? 'اليوم ' + o.n + ' بدون عذر' : 'التكرار ' + o.rep) + '</span><div class="sub">' + esc((o.text && o.text[st]) || '') + '</div></div>'; }).join('') + '</div>' +
      '<div class="grid g2" style="margin-top:10px">' + (needG ? '<div class="field"><label class="lbl">التواصل مع ولي الأمر</label><select class="inp" id="qd-c">' + listOptions('تواصل المشرفة', '') + '</select></div>' : '') +
      '<div class="field"><label class="lbl">ملاحظات (اختياري)</label><input class="inp" id="qd-n" placeholder="مثل: أُخذ التعهد الخطي"></div></div>' +
      '<button class="btn wide" id="qd-ok" type="button" style="margin-top:10px">نفّذتُه — وثّقي الكل بتاريخ اليوم</button></div>';
    document.body.appendChild(m);
    var close = function () { m.remove(); };
    $('#qd-x').onclick = close; $('.nf-back', m).onclick = close;
    $('#qd-ok').onclick = function () {
      var c = $('#qd-c') ? $('#qd-c').value : '', n = $('#qd-n').value, b = this;
      if (needG && !c) { toast('اختاري طريقة التواصل مع ولي الأمر', 'bad'); return; }
      b.disabled = true; b.textContent = 'جارٍ التوثيق…';
      var run = items.reduce(function (p, o) { return p.then(function () { return api(isA ? 'documentAbsence' : 'documentCase', { id: o.id, date: t, contact: c, notes: n }); }); }, Promise.resolve());
      run.then(function () { toast('✔ تم توثيق ' + items.length + ' إجراء'); close(); refresh(true); }).catch(function (e) { b.disabled = false; b.textContent = 'نفّذتُه — وثّقي الكل بتاريخ اليوم'; fail(e); });
    };
  }
  function afterSave(r, isA) {
    var ids = isA ? (r.ids || []) : (r.cases || []).map(function (c) { return c.id; });
    if (!ids.length || S.me.role !== 'supervisor') return;
    setTimeout(function () {
      api('bootstrap', {}, true).then(function (b) {
        var src = isA ? ((b.abs && b.abs.records) || []) : (b.cases || []);
        quickDoc(src.filter(function (o) { return ids.indexOf(o.id) >= 0; }), isA);
      }).catch(function () {});
    }, 300);
  }
  function bindMode(x) {
    x.onclick = function () { var p = x.dataset.mode.split(':'); S.modes = S.modes || {}; S.modes[p[0]] = p[1]; view(S.view, true); };
  }

  /* ---------- التأخير الصباحي ---------- */
  function vTardy(el) {
    if ((S.modes || {}).tardy === 'retro') return vRetro(el, 'tardy');
    var b = S.boot, T = S.tardy;
    if (!T.date) T.date = b.dates.indexOf(b.today) >= 0 ? b.today : b.dates[b.dates.length - 1];
    T.sel = T.sel || {};
    var recent = (b.tardy || []).slice().sort(function (x, y) { return (y.created || '') < (x.created || '') ? -1 : (y.created || '') > (x.created || '') ? 1 : 0; }).slice(0, 40);
    var fresh = T.fresh || {};
    el.innerHTML = '<div><h2 class="pt">التأخير الصباحي</h2><p class="sub">اختاري الشعبة، ثم أشّري على كل المتأخرات دفعة واحدة.</p></div>' + modeSwitch('tardy', 'day') +
      '<div class="card grid g2"><div class="field"><label class="lbl" for="tdd">التاريخ</label><select class="inp" id="tdd">' + datesOptions(T.date) + '</select></div>' +
      '<div class="field"><label class="lbl" for="tds">الشعبة</label><select class="inp" id="tds"><option value="">— اختاري —</option>' + b.sections.map(function (s) { return '<option' + (T.section === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
      (T.section ? searchList('tq', 'ابحثي باسم الطالبة') + '<div class="list" id="tl"></div>' +
        '<button class="btn wide" id="tsave">تسجيل التأخير (' + Object.keys(T.sel).length + ')</button>' : '') +
      '<div class="card"><h3 style="margin:0 0 10px">آخر ما سُجّل</h3><div class="tw"><table class="t"><thead><tr><th>التاريخ</th><th>الطالبة</th><th>الشعبة</th><th>رقم التأخير</th><th></th></tr></thead><tbody>' +
      (recent.map(function (r) { return '<tr' + (fresh[r.id] ? ' style="background:var(--ok-l)"' : '') + '><td>' + (r.date ? arFull(r.date) : 'سجل سابق بلا تاريخ') + '</td><td>' + esc(r.student) + '</td><td>' + esc(r.section) + '</td><td><span class="chip ' + (r.n > 1 ? 'ap' : '') + '">' + r.n + '</span></td><td>' + (r.by === S.me.name || S.me.role === 'admin' ? '<button class="btn sm sec" data-del="' + esc(r.id) + '">حذف</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="5">لا توجد سجلات</td></tr>') +
      '</tbody></table></div></div>';
    $$('[data-mode]', el).forEach(bindMode);
    $('#tdd').onchange = function () { T.date = this.value; };
    $('#tds').onchange = function () { T.section = this.value; T.sel = {}; vTardy(el); };
    if (T.section) {
      var draw = function () {
        var qn = norm($('#tq').value);
        $('#tl').innerHTML = (b.students[T.section] || []).filter(function (n) { return !qn || norm(n).indexOf(qn) >= 0; }).map(function (n) {
          return '<button type="button" data-t="' + esc(n) + '" aria-pressed="' + !!T.sel[n] + '"><span>' + esc(n) + balChip(T.section, n, 'tardy') + '</span><span>' + (T.sel[n] ? '✔' : '') + '</span></button>';
        }).join('');
        $$('[data-t]', $('#tl')).forEach(function (x) { x.onclick = function () { var n = x.dataset.t; if (T.sel[n]) delete T.sel[n]; else T.sel[n] = 1; draw(); $('#tsave').textContent = 'تسجيل التأخير (' + Object.keys(T.sel).length + ')'; }; });
      };
      $('#tq').oninput = draw; draw();
      $('#tsave').onclick = function () {
        var list = Object.keys(T.sel);
        if (!list.length) { toast('أشّري على الطالبات المتأخرات', 'bad'); return; }
        var btn = this; if (btn.disabled) return;
        btn.disabled = true; btn.textContent = 'جارٍ الحفظ… انتظري لحظة';
        api('recordTardy', { section: T.section, date: T.date || $('#tdd').value, students: list }).then(function (r) {
          b.tardy = r.tardy; T.sel = {}; if (r.added) { T.fresh = {}; (r.ids || []).forEach(function (id) { T.fresh[id] = 1; }); }
          toast(savedMsg(r, false), r.added ? 'ok' : 'bad', 9000); vTardy(el); refresh(true); afterSave(r, false);
        }).catch(function (e) { btn.disabled = false; btn.textContent = 'تسجيل التأخير (' + list.length + ')'; fail(e); });
      };
    }
    $$('[data-del]', el).forEach(function (x) {
      x.onclick = function () { if (!confirm('حذف هذا السجل؟')) return; api('deleteTardy', { id: x.dataset.del }).then(function () { b.tardy = b.tardy.filter(function (r) { return r.id !== x.dataset.del; }); vTardy(el); }).catch(fail); };
    });
  }

  /* =====================================================
   *  الرسائل
   * ===================================================== */
  function vMessages(el) {
    el.innerHTML = '<div><h2 class="pt">الرسائل</h2><p class="sub">تصل الرسالة داخل المنصة مع تنبيه صوتي، ونسخة على البريد الرسمي.</p></div><div id="mx"></div>';
    api('messages').then(function (r) {
      var tab = S.filter.msg || 'inbox';
      var staff = S.boot.staff.filter(function (u) { return u.name !== S.me.name; });
      var to = {};
      var box = $('#mx');
      box.innerHTML = '<div class="opts">' + [['inbox', 'الوارد (' + r.inbox.filter(function (m) { return !m.read; }).length + ' جديدة)'], ['new', 'رسالة جديدة'], ['sent', 'المرسلة']].map(function (x) {
        return '<button class="opt" data-t="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '">' + x[1] + '</button>';
      }).join('') + '</div><div id="mb" style="margin-top:12px"></div>';
      $$('[data-t]', box).forEach(function (b) { b.onclick = function () { S.filter.msg = b.dataset.t; vMessages(el); }; });
      var mb = $('#mb');
      if (tab === 'new') {
        mb.innerHTML = '<form class="card grid" id="mf">' +
          '<div class="field"><label class="lbl" for="mto">إلى</label>' + searchList('mto', 'ابحثي بالاسم أو الصفة') + '<div class="recips" id="mrc" style="margin-top:8px"></div><div class="list" id="mtl" style="max-height:220px;margin-top:8px"></div></div>' +
          '<div class="field"><label class="lbl" for="ms">الموضوع</label><input class="inp" id="ms" required></div>' +
          '<div class="field"><label class="lbl" for="mbd">النص</label><textarea class="inp" id="mbd" required></textarea></div>' +
          '<button class="btn wide" type="submit">إرسال</button></form>';
        var drawTo = function () {
          var qn = norm($('#mto').value);
          $('#mtl').innerHTML = staff.filter(function (u) { return !qn || norm(u.name + ' ' + u.roleLabel).indexOf(qn) >= 0; }).slice(0, 60).map(function (u) {
            return '<button type="button" data-n="' + esc(u.name) + '" aria-pressed="' + !!to[u.name] + '"><span>' + esc(u.name) + '</span><span class="chip">' + esc(u.roleLabel) + '</span></button>';
          }).join('');
          $('#mrc').innerHTML = Object.keys(to).map(function (n) { return '<span class="chip tq">' + esc(n) + '</span>'; }).join('');
          $$('[data-n]', $('#mtl')).forEach(function (x) { x.onclick = function () { var n = x.dataset.n; if (to[n]) delete to[n]; else to[n] = 1; drawTo(); }; });
        };
        $('#mto').oninput = drawTo; drawTo();
        $('#mf').onsubmit = function (e) {
          e.preventDefault();
          if (!Object.keys(to).length) { toast('اختاري المرسَل إليها', 'bad'); return; }
          api('sendMessage', { to: Object.keys(to), subject: $('#ms').value, body: $('#mbd').value }).then(function (x) { toast('✔ تم الإرسال إلى ' + x.sent, 'ok'); S.filter.msg = 'sent'; vMessages(el); }).catch(fail);
        };
      } else {
        var list = tab === 'inbox' ? r.inbox : r.sent;
        mb.innerHTML = '<div class="items">' + (list.map(function (m) {
          return '<div class="msg' + (tab === 'inbox' && !m.read ? ' unread' : '') + '" data-m="' + esc(m.id) + '" tabindex="0">' +
            '<div class="hd" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + esc(m.subject) + '</b><span class="sub">' + esc(tab === 'inbox' ? m.from : 'إلى: ' + m.to) + ' • ' + esc(ar(m.time.slice(0, 10))) + ' ' + esc(m.time.slice(11, 16)) + '</span></div>' +
            '<div class="body hidden">' + esc(m.body) + '</div>' +
            (m.caseId && S.me.role !== 'teacher' ? '<button class="btn sm sec hidden" data-case="' + esc(m.caseId) + '">فتح الحالة ' + esc(m.caseId) + '</button>' : '') +
            '</div>';
        }).join('') || '<div class="empty">لا توجد رسائل</div>') + '</div>' +
          (tab === 'inbox' && r.inbox.some(function (m) { return !m.read; }) ? '<button class="btn sec" id="mall" style="margin-top:10px">تحديد الكل كمقروء</button>' : '');
        $$('.msg', mb).forEach(function (x) {
          x.onclick = function (e) {
            if (e.target.dataset.case) {
              S.focus = e.target.dataset.case;
              if (S.focus.indexOf('غ-') === 0) return setSec('abs', absOpen().some(function (a) { return a.id === S.focus; }) ? 'absTasks' : 'absLog');
              return setSec('beh', myOpenCases().some(function (c) { return c.id === S.focus; }) ? 'tasks' : 'cases');
            }
            $$('.body,[data-case]', x).forEach(function (n) { n.classList.toggle('hidden'); });
            if (x.classList.contains('unread')) { x.classList.remove('unread'); api('markRead', { ids: [x.dataset.m] }, true).then(function (q) { S.last.unread = q.unread; setBadges(q.unread, S.last.tasks); }); }
          };
        });
        var ma = $('#mall'); if (ma) ma.onclick = function () { api('markRead', { ids: 'all' }).then(function (q) { S.last.unread = 0; setBadges(0, S.last.tasks); vMessages(el); }); };
      }
    }).catch(fail);
  }

  /* =====================================================
   *  لوحة التحكم
   * ===================================================== */
  var SCHOOL_MONTHS = ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06'];
  function monthLabel(m) { var p = m.split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
  function monthRange(m) { if (!m) return { from: '', to: '' }; return { from: m + '-01', to: m + '-31' }; }
  function bars(list, label) {
    var mx = Math.max.apply(null, list.map(function (x) { return x.n; }).concat([1]));
    return list.map(function (x) { return '<div class="barrow"><span>' + esc(label ? label(x.k) : x.k) + '</span><div class="bar" style="width:' + Math.max(2, Math.round(100 * x.n / mx)) + '%"></div><b>' + x.n + '</b></div>'; }).join('') || '<div class="sub">لا توجد بيانات</div>';
  }
  function vDash(el) {
    var per = S.dashPeriod;
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px"><div><h2 class="pt">' + (S.me.role === 'admin' ? 'لوحة التحكم' : 'لوحة شعبي') + '</h2><p class="sub">مؤشرات السلوك والانضباط والالتزام بتنفيذ الإجراءات.</p></div>' +
      '<select class="inp" id="dp" style="width:auto"><option value="">كل العام الدراسي</option>' + SCHOOL_MONTHS.map(function (m) { return '<option value="' + m + '"' + (per === m ? ' selected' : '') + '>' + monthLabel(m) + '</option>'; }).join('') + '</select></div><div id="dx"></div>';
    $('#dp').onchange = function () { S.dashPeriod = this.value; vDash(el); };
    api('dashboard', monthRange(per)).then(function (d) {
      var t = d.tiles;
      var mx = Math.max.apply(null, d.months.map(function (m) { return Math.max(m.cases, m.classroom, m.tardy); }).concat([1]));
      $('#dx').innerHTML =
        '<div class="grid g4">' +
        [['الطالبات', t.students], ['مرات التأخير الصباحي', t.tardy], ['المتأخرات', t.tardyStudents], ['تكرر تأخرهن', t.tardyRepeat],
          ['المخالفات الرسمية', t.cases], ['مخالفات جسيمة (3 و 4)', t.serious, 1], ['متكررات المخالفة', t.repeatOffenders], ['حالات بانتظار إجراء', t.pending],
          ['حالات متأخرة', t.lateCases, 1], ['مخالفات صفية (معلمات)', t.classroom], ['تحويلات للمشرفات', t.transfers]].map(function (x) {
          return '<div class="tile' + (x[2] && x[1] ? ' warn' : '') + '"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>';
        }).join('') + '</div>' +
        '<div class="card"><h3 style="margin:0 0 6px">التحليل الشهري</h3><div class="sub">الفيروزي: المخالفات الرسمية • المشمشي: التأخير الصباحي</div><div class="cols">' + d.months.map(function (m) {
          return '<div class="c"><div style="display:flex;gap:3px;align-items:flex-end;height:130px;width:100%;justify-content:center"><i style="height:' + Math.round(120 * m.cases / mx) + 'px" title="' + m.cases + '"></i><i class="ap" style="height:' + Math.round(120 * m.tardy / mx) + 'px" title="' + m.tardy + '"></i></div>' + MONTHS[Number(m.m.split('-')[1]) - 1].slice(0, 5) + '</div>';
        }).join('') + '</div></div>' +
        '<div class="grid g2"><div class="card"><h3 style="margin:0 0 10px">حسب الدرجة</h3>' + bars(d.byDegree) + '</div>' +
        '<div class="card"><h3 style="margin:0 0 10px">مقارنة الصفوف</h3><div class="tw"><table class="t"><thead><tr><th>الصف</th><th>الطالبات</th><th>رسمية</th><th>صفية</th><th>تأخير</th></tr></thead><tbody>' +
        d.byGrade.map(function (g) { return '<tr><td>' + { 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' }[g.k] + '</td><td>' + g.students + '</td><td>' + g.cases + '</td><td>' + g.classroom + '</td><td>' + g.tardy + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>' +
        '<div class="grid g2"><div class="card"><h3 style="margin:0 0 10px">أكثر الشعب مخالفات</h3>' + bars(d.topSections) + '</div><div class="card"><h3 style="margin:0 0 10px">أكثر المخالفات تكرارًا</h3>' + bars(d.topViolations) + '</div></div>' +
        '<div class="grid g2"><div class="card"><h3 style="margin:0 0 10px">أكثر الطالبات مخالفات</h3>' + bars(d.topStudents) + '</div><div class="card"><h3 style="margin:0 0 10px">أكثر الطالبات تأخرًا</h3>' + bars(d.topTardy) + '</div></div>' +
        '<div class="card"><h3 style="margin:0 0 10px">الالتزام بتنفيذ الإجراءات بالأسماء</h3><div class="tw"><table class="t"><thead><tr><th>الاسم</th><th>الصفة</th><th>المطلوب</th><th>في الوقت</th><th>متأخر</th><th>لم يُنفّذ</th><th>ضمن المهلة</th><th>نسبة الالتزام</th></tr></thead><tbody>' +
        (d.compliance.map(function (c) { var base = c.req - c.within; return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.role) + '</td><td>' + c.req + '</td><td>' + c.onTime + '</td><td>' + c.late + '</td><td>' + c.notDone + '</td><td>' + c.within + '</td><td><b>' + (base ? Math.round(100 * c.onTime / base) + '%' : '—') + '</b></td></tr>'; }).join('') || '<tr><td colspan="8">لا توجد إجراءات في الفترة</td></tr>') + '</tbody></table></div></div>' +
        (d.late.length ? '<div class="card"><h3 style="margin:0 0 10px">⛔ حالات متأخرة</h3><div class="items">' + d.late.map(function (c) { return '<div class="task late"><div><b>' + esc(c.student) + ' — ' + esc(c.section) + '</b><div class="sub">' + esc(c.short) + ' • ' + esc(c.id) + ' • ' + esc(c.status) + '</div></div></div>'; }).join('') + '</div></div>' : '') +
        (d.critical.length ? '<div class="card"><h3 style="margin:0 0 10px">الحالات الحرجة</h3><div class="items">' + d.critical.map(function (c) { return '<div class="task"><div><b>' + esc(c.student) + ' — ' + esc(c.section) + '</b><div class="sub">' + esc(c.short) + ' • ' + esc(c.degree) + ' • التكرار ' + c.rep + ' • ' + esc(c.status) + '</div></div></div>'; }).join('') + '</div></div>' : '');
    }).catch(fail);
  }

  /* =====================================================
   *  التقرير الشهري
   * ===================================================== */
  function num(n, one, two, few, many) { return n === 0 ? 'لا ' + few : n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many; }
  /* التقرير الشهري ← المخالفات بالأسماء: كل مخالفة باسم الطالبة، وهل عُمل إجراؤها الورقي (الاستمارات المطلوبة: معتمدة / قيد الاعتماد / معبّأة / لم تُعمل) */
  function reportNames(m) {
    var box = $('#rx'); box.innerHTML = '<div class="empty">جارٍ التحميل…</div>';
    var list = (S.boot.cases || []).filter(function (c) { return String(c.date || '').slice(0, 7) === m; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : String(a.student).localeCompare(String(b.student), 'ar'); });
    api('paperStatus', {}, true).then(function (P) {
      var st = function (f) {
        var a = P.appr[f.key], x = P.filled[f.key];
        if (a && a.done && !a.pending) return ['ok', '✔ معتمدة'];
        if (a && a.pending) return ['ap', '⏳ قيد الاعتماد'];
        if (x && x.has) return ['tq', '✎ معبّأة'];
        return ['red', '✖ لم تُعمل'];
      };
      var rows = list.map(function (c) {
        var F = window.NamoosForms ? NamoosForms.required('case', c) : [], S2 = F.map(st);
        var ok = S2.filter(function (x) { return x[0] !== 'red'; }).length;
        var all = !F.length ? 'na' : ok === F.length ? 'yes' : ok ? 'part' : 'no';
        return { c: c, F: F, S: S2, all: all };
      });
      var cnt = function (k) { return rows.filter(function (r) { return r.all === k; }).length; };
      var flt = S.namesFlt || 'all';
      var lab = { yes: ['ok', 'نعم'], part: ['ap', 'جزئي'], no: ['red', 'لا'], na: ['', 'لا تتطلب'] };
      box.innerHTML = '<div class="card"><h3 style="margin:0 0 6px">المخالفات بالأسماء — ' + monthLabel(m) + '</h3>' +
        '<p class="sub" style="margin:0 0 10px">كل مخالفة باسم الطالبة، ومقابلها الاستمارات الورقية المطلوبة لها حسب السياسة، وهل عُملت.</p>' +
        '<div class="noprint" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' +
        [['all', 'الكل (' + rows.length + ')'], ['yes', '✔ يوجد إجراء ورقي (' + cnt('yes') + ')'], ['part', '◐ جزئي (' + cnt('part') + ')'], ['no', '✖ لا يوجد (' + cnt('no') + ')'], ['na', 'لا تتطلب استمارة (' + cnt('na') + ')']].map(function (b) {
          return '<button class="chip' + (flt === b[0] ? ' dark' : '') + '" data-nflt="' + b[0] + '" style="border:none;cursor:pointer">' + b[1] + '</button>'; }).join('') + '</div>' +
        (rows.length ? '<div class="tw"><table class="t"><thead><tr><th>م</th><th>التاريخ</th><th>الطالبة</th><th>الشعبة</th><th>المخالفة</th><th>المرة</th><th>الإجراء الورقي المطلوب</th><th>يوجد إجراء ورقي؟</th></tr></thead><tbody>' +
          rows.filter(function (r) { return flt === 'all' || r.all === flt; }).map(function (r, i) {
            var c = r.c, L = lab[r.all];
            return '<tr><td>' + (i + 1) + '</td><td style="white-space:nowrap">' + esc(String(c.date || '').split('-').reverse().join('/')) + '</td><td style="white-space:nowrap">' + esc(c.student) + '</td><td dir="ltr" style="text-align:right">' + esc(c.section) + '</td><td>' + esc(c.violation) + '</td><td>' + esc(c.rep || '') + '</td><td>' +
              (r.F.length ? r.F.map(function (f, k) { return '<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;margin:2px 0"><span>' + esc(f.title) + '</span><span class="chip ' + r.S[k][0] + '">' + r.S[k][1] + '</span></div>'; }).join('') : '<span class="sub">—</span>') +
              '</td><td><span class="chip ' + L[0] + '">' + L[1] + '</span></td></tr>';
          }).join('') + '</tbody></table></div>' : '<div class="empty">لا توجد مخالفات مسجّلة في هذا الشهر.</div>') + '</div>';
      $$('[data-nflt]').forEach(function (b) { b.onclick = function () { S.namesFlt = b.dataset.nflt; reportNames(m); }; });
    }).catch(function (er) { box.innerHTML = '<div class="empty">' + esc(er && er.message || 'تعذّر التحميل') + '</div>'; });
  }
  function vReport(el) {
    var cur = (S.boot.today || '').slice(0, 7);
    var avail = SCHOOL_MONTHS.filter(function (x) { return x <= cur; });
    if (!avail.length) avail = SCHOOL_MONTHS.slice(0, 1);
    var mode = S.reportMode || 'one';
    var m = S.reportMonth || cur;
    if (avail.indexOf(m) < 0) m = avail[avail.length - 1];
    var sel = (S.reportMonths || avail.slice(-3)).filter(function (x) { return avail.indexOf(x) >= 0; });
    el.innerHTML = '<div class="noprint" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px"><div><h2 class="pt">التقرير الشهري</h2><p class="sub">يُكتب تلقائيًا من بيانات المنصة، وجاهز للطباعة.</p></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="modesw"><button data-rmode="one"' + (mode === 'one' ? ' class="on"' : '') + '>شهر واحد</button><button data-rmode="cmp"' + (mode === 'cmp' ? ' class="on"' : '') + '>مقارنة أشهر</button><button data-rmode="names"' + (mode === 'names' ? ' class="on"' : '') + '>📄 المخالفات بالأسماء</button></div>' +
      (mode !== 'cmp' ? '<select class="inp" id="rm" style="width:auto">' + avail.map(function (x) { return '<option value="' + x + '"' + (x === m ? ' selected' : '') + '>' + monthLabel(x) + '</option>'; }).join('') + '</select>' : '') +
      '<button class="btn" id="rp">طباعة</button></div></div>' +
      (mode === 'cmp' ? '<div class="card noprint rmsel"><div class="sub" style="margin-bottom:8px">اختاري شهرين أو أكثر للمقارنة:</div><div class="rmchips">' + avail.map(function (x) {
        return '<label class="rmchip' + (sel.indexOf(x) >= 0 ? ' on' : '') + '"><input type="checkbox" value="' + x + '"' + (sel.indexOf(x) >= 0 ? ' checked' : '') + '>' + monthLabel(x) + '</label>'; }).join('') +
        '</div><button class="btn" id="rgo" style="margin-top:10px">اعرضي المقارنة</button></div>' : '') +
      '<div id="rx"></div>';
    $$('[data-rmode]').forEach(function (b) { b.onclick = function () { S.reportMode = b.dataset.rmode; vReport(el); }; });
    if ($('#rm')) $('#rm').onchange = function () { S.reportMonth = this.value; vReport(el); };
    $('#rp').onclick = function () { window.print(); };
    if (mode === 'cmp') {
      $$('.rmchip input').forEach(function (c) { c.onchange = function () { c.parentNode.classList.toggle('on', c.checked); }; });
      $('#rgo').onclick = function () {
        var pick = $$('.rmchip input').filter(function (c) { return c.checked; }).map(function (c) { return c.value; }).sort();
        if (pick.length < 2) { toast('اختاري شهرين على الأقل'); return; }
        S.reportMonths = pick; reportCompare(pick);
      };
      if (sel.length >= 2) reportCompare(sel.sort()); else $('#rx').innerHTML = '<div class="empty">اختاري شهرين أو أكثر ثم اضغطي «اعرضي المقارنة».</div>';
      return;
    }
    if (mode === 'names') { reportNames(m); return; }
    var i = SCHOOL_MONTHS.indexOf(m), prev = i > 0 ? SCHOOL_MONTHS[i - 1] : '';
    Promise.all([api('dashboard', monthRange(m)), prev ? api('dashboard', monthRange(prev), true) : Promise.resolve(null),
      api('absDashboard', monthRange(m), true), prev ? api('absDashboard', monthRange(prev), true) : Promise.resolve(null)]).then(function (res) {
      var d = res[0], p = res[1], t = d.tiles, ad = res[2], ap = res[3], at = ad.tiles, apt = ap ? ap.tiles : {};
      d.compliance = d.compliance.concat(ad.compliance.map(function (c) { return Object.assign({}, c, { role: c.role + ' (الغياب)' }); }));
      var cmp = function (a, b) { if (!p) return '—'; return a > b ? '▲ ارتفاع' : a < b ? '▼ انخفاض' : '= ثابت'; };
      var good = d.compliance.filter(function (c) { return c.req - c.within > 0 && c.late + c.notDone === 0; });
      var late = d.compliance.filter(function (c) { return c.late + c.notDone > 0; });
      var gName = function (c) { return c.role === 'الإدارة' ? 'الإدارة' : 'أ. ' + c.name; };
      var absNarr = at.total ? ' وفي جانب الحضور سُجّل ' + num(at.total, 'يوم غياب واحد', 'يوما غياب', 'أيام غياب', 'يوم غياب') + ' بنسبة غياب ' + at.rate + '%، منها ' + at.U + ' بدون عذر و' + at.E + ' بعذر' + (at.P + at.undecided ? ' و' + (at.P + at.undecided) + ' قيد العذر أو القرار' : '') + (at.denied ? '، وبلغ عدد الطالبات غير المؤهلات لدخول الاختبار وفق المادة 3.4.1.3 (' + at.denied + ')' : '') + '.' : ' ولم يُسجَّل غياب خلال الشهر.';
      var narrative = (t.cases + t.classroom + t.tardy === 0) ? 'لم تُسجَّل خلال شهر ' + monthLabel(m) + ' مخالفات أو حالات تأخير.' :
        'خلال شهر ' + monthLabel(m) + ' تم تسجيل ' + num(t.classroom, 'مخالفة صفية واحدة', 'مخالفتين صفيتين', 'مخالفات صفية', 'مخالفة صفية') + ' من المعلمات، وتحويل ' + t.transfers + ' منها إلى المشرفات الإداريات، وتسجيل ' +
        num(t.cases, 'مخالفة سلوكية رسمية واحدة', 'مخالفتين سلوكيتين رسميتين', 'مخالفات سلوكية رسمية', 'مخالفة سلوكية رسمية') + '، و' + num(t.tardy, 'حالة تأخير صباحي واحدة', 'حالتي تأخير صباحي', 'حالات تأخير صباحي', 'حالة تأخير صباحي') + '. ' +
        (d.topViolations.length ? 'وتوزعت المخالفات حسب النوع كالآتي: ' + d.topViolations.map(function (v) { return '«' + v.k + '» (' + v.n + ')'; }).join('، ') + '. ' : '') +
        (late.length ? 'وتم اتخاذ الإجراءات اللازمة وفق السياسة، إلا أنه لوحظ تأخر في تنفيذ الإجراءات أو توثيقها لدى: ' + late.map(function (c) { return gName(c) + ' (' + (c.late ? 'متأخر: ' + c.late : '') + (c.late && c.notDone ? ' • ' : '') + (c.notDone ? 'لم يُنفّذ: ' + c.notDone : '') + ')'; }).join('، ') + '، وذلك وفق المهلة المعتمدة (' + (S.boot.deadlineDays === 2 ? 'يومان دراسيان' : S.boot.deadlineDays + ' أيام دراسية') + ').' : 'وتم اتخاذ الإجراءات اللازمة وفق السياسة في الوقت المحدد، دون رصد أي تأخر.');
      narrative += absNarr;
      var row = function (lab, a, b) { return '<tr><td>' + lab + '</td><td>' + a + '</td><td>' + (p ? b : '—') + '</td><td>' + cmp(a, b) + '</td></tr>'; };
      var pt = p ? p.tiles : {};
      var recs = [];
      recs.push(late.length ? 'متابعة الالتزام بالمهلة المعتمدة لتنفيذ الإجراءات وتوثيقها، ومراجعة الحالات المتأخرة مع المعنيات.' : 'الاستمرار في الالتزام المتميز بتنفيذ الإجراءات وتوثيقها في الوقت المحدد.');
      recs.push(d.topSections.length ? 'تفعيل خطة لتعزيز السلوك الإيجابي في الشعب الأعلى تكرارًا للمخالفات (' + d.topSections.slice(0, 2).map(function (x) { return x.k; }).join('، ') + ') بالتنسيق مع المشرفات والأخصائيتين الاجتماعيتين.' : 'المحافظة على مستوى الانضباط في جميع الشعب.');
      recs.push(d.topViolations.length ? 'تنفيذ برامج توعوية وقائية للحد من مخالفة «' + d.topViolations[0].k + '» بوصفها الأكثر تكرارًا خلال الشهر.' : 'مواصلة البرامج الوقائية للمخالفات الصفية.');
      recs.push(at.U ? 'متابعة الطالبات المتكرر غيابهن بدون عذر' + (ad.topStudents.length ? ' (ومنهن ' + ad.topStudents.slice(0, 2).map(function (x) { return x.k; }).join('، ') + ')' : '') + ' مع أولياء الأمور والأخصائيتين، وإخطار ' + (at.risk ? 'أولياء أمور المعرّضات للحرمان (' + at.risk + ') قبل الاختبار القادم.' : 'أولياء الأمور بحدود الأهلية للاختبارات.') : 'تكريم الطالبات المنتظمات في الحضور وتعزيز الانضباط.');
      recs.push(t.tardyRepeat ? 'متابعة الطالبات المتكرر تأخرهن صباحًا (' + t.tardyRepeat + ') مع أولياء الأمور.' : 'تكريم الطالبات المنضبطات وتعزيز السلوك الإيجابي.');
      $('#rx').innerHTML = '<article class="report">' +
        '<h1>مدرسة الشيماء الثانوية للبنات</h1><div style="text-align:center;font-weight:700;margin-top:6px">التقرير الشهري لمتابعة السلوك والانضباط والحضور والالتزام بتنفيذ الإجراءات — ' + monthLabel(m) + '</div>' +
        '<div class="verse" style="text-align:center;color:var(--tq);font-size:20px;margin-top:8px">' + VERSE2 + '</div>' +
        '<div style="text-align:center;color:var(--mut);font-size:13px">العام الدراسي 2026 – 2027 • ' + T3 + '</div>' +
        '<p style="background:var(--ap-l);padding:14px 16px;border-radius:8px;margin-top:18px">' + esc(narrative) + '</p>' +
        '<h2>أولًا: ملخص الشهر</h2><div class="tw"><table class="t"><thead><tr><th>البند</th><th>الشهر الحالي</th><th>الشهر السابق</th><th>التغيّر</th></tr></thead><tbody>' +
        row('المخالفات الصفية المسجّلة من المعلمات', t.classroom, pt.classroom) + row('التحويلات للمشرفات', t.transfers, pt.transfers) + row('المخالفات السلوكية الرسمية', t.cases, pt.cases) +
        row('مخالفات جسيمة (الدرجتان 3 و4)', t.serious, pt.serious) + row('حالات التأخير الصباحي', t.tardy, pt.tardy) + '</tbody></table></div>' +
        '<h2>ثانيًا: المخالفات الرسمية حسب الدرجة</h2><div class="tw"><table class="t"><thead><tr><th>الدرجة</th><th>العدد</th></tr></thead><tbody>' + d.byDegree.map(function (x) { return '<tr><td>' + x.k + '</td><td>' + x.n + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h2>ثالثًا: المتابعة حسب الصف الدراسي</h2><div class="tw"><table class="t"><thead><tr><th>الصف</th><th>مخالفات صفية</th><th>مخالفات رسمية</th><th>تأخير صباحي</th></tr></thead><tbody>' + d.byGrade.map(function (g) { return '<tr><td>' + { 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' }[g.k] + '</td><td>' + g.classroom + '</td><td>' + g.cases + '</td><td>' + g.tardy + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h2>رابعًا: الشعب والمخالفات الأكثر تكرارًا</h2><div class="grid g2"><div class="tw"><table class="t"><thead><tr><th>الشعبة</th><th>العدد</th></tr></thead><tbody>' + (d.topSections.map(function (x) { return '<tr><td>' + x.k + '</td><td>' + x.n + '</td></tr>'; }).join('') || '<tr><td colspan="2">لا توجد مخالفات مسجلة خلال الشهر</td></tr>') + '</tbody></table></div>' +
        '<div class="tw"><table class="t"><thead><tr><th>المخالفة</th><th>العدد</th></tr></thead><tbody>' + (d.topViolations.map(function (x) { return '<tr><td>' + esc(x.k) + '</td><td>' + x.n + '</td></tr>'; }).join('') || '<tr><td colspan="2">لا توجد مخالفات</td></tr>') + '</tbody></table></div></div>' +
        '<h2>خامسًا: الانضباط في الحضور (الغياب)</h2><div class="tw"><table class="t"><thead><tr><th>البند</th><th>الشهر الحالي</th><th>الشهر السابق</th><th>التغيّر</th></tr></thead><tbody>' +
        row('أيام الغياب المسجّلة', at.total, apt.total) + row('الغياب بدون عذر', at.U, apt.U) + row('الغياب بعذر', at.E, apt.E) + row('قيد العذر أو بانتظار القرار', at.P + at.undecided, (apt.P || 0) + (apt.undecided || 0)) +
        row('نسبة الغياب %', at.rate, apt.rate) + row('غير مؤهلات لدخول الاختبار', at.denied, apt.denied) + '</tbody></table></div>' +
        '<div class="tw" style="margin-top:10px"><table class="t"><thead><tr><th>الصف</th><th>أيام الغياب</th><th>بدون عذر</th><th>نسبة الغياب</th></tr></thead><tbody>' + ad.byGrade.map(function (g) { return '<tr><td>' + { 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' }[g.k] + '</td><td>' + g.total + '</td><td>' + g.U + '</td><td>' + g.rate + '%</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<h2>سادسًا: الالتزام بتنفيذ الإجراءات وتوثيقها حسب الجهة</h2><div class="tw"><table class="t"><thead><tr><th>الاسم</th><th>الصفة</th><th>المطلوب</th><th>في الوقت</th><th>متأخر</th><th>لم يُنفّذ</th><th>ضمن المهلة</th></tr></thead><tbody>' +
        (d.compliance.map(function (c) { return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.role) + '</td><td>' + c.req + '</td><td>' + c.onTime + '</td><td>' + c.late + '</td><td>' + c.notDone + '</td><td>' + c.within + '</td></tr>'; }).join('') || '<tr><td colspan="7">لا توجد إجراءات مطلوبة خلال الشهر</td></tr>') + '</tbody></table></div>' +
        '<h2>سابعًا: الإشادة</h2><p>' + (good.length ? 'أتقدم بخالص الشكر والتقدير إلى: ' + good.map(gName).join('، ') + '؛ لالتزامهن بتنفيذ جميع الإجراءات المطلوبة وتوثيقها في الوقت المحدد.' : 'لم تكتمل خلال الشهر إجراءات منتهية المهلة تسمح بالإشادة بجهة محددة.') + '</p>' +
        '<h2>ثامنًا: الحالات الحرجة</h2><p>' + (d.critical.length ? d.critical.map(function (c) { return c.student + ' (' + c.section + ') — ' + c.short + '، ' + c.degree; }).join('؛ ') + '.' : 'لم تُسجَّل خلال الشهر مخالفات من الدرجة الرابعة أو حالات مرفوعة لإدارة المدرسة.') + '</p>' +
        (ad.denied.length ? '<p>الطالبات غير المؤهلات لدخول الاختبار بسبب الغياب بدون عذر: ' + ad.denied.map(function (o) { return o.student + ' (' + o.section + ') — ' + o.U + ' أيام'; }).join('؛ ') + '.</p>' : '') +
        '<h2>تاسعًا: التوصيات</h2><p><b>وأوصي بما يلي:</b></p><ul style="line-height:2.1">' + recs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="sig"><div><b>النائبة الإدارية</b>أ. وداد الكربي</div><div><b>نائب المديرة للشؤون الأكاديمية</b>أ. آسيا الذبياني</div><div><b>مديرة المدرسة</b>أ. شيخة الرميحي</div></div>' +
        '</article>';
    }).catch(fail);
  }

  /* ---------- مقارنة الأشهر ---------- */
  function reportCompare(ms) {
    var GR = { 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' };
    $('#rx').innerHTML = '<div class="empty">جارٍ تجهيز المقارنة…</div>';
    var calls = [];
    ms.forEach(function (m) { calls.push(api('dashboard', monthRange(m), true)); calls.push(api('absDashboard', monthRange(m), true)); });
    loading(true);
    Promise.all(calls).then(function (res) {
      loading(false);
      var D = ms.map(function (m, k) { return { m: m, b: res[2 * k], a: res[2 * k + 1] }; });
      var short = function (m) { return MONTHS[Number(m.slice(5, 7)) - 1]; };
      var compl = function (x) {
        var list = x.b.compliance.concat(x.a.compliance), base = 0, on = 0;
        list.forEach(function (c) { base += c.req - c.within; on += c.onTime; });
        return base ? Math.round(100 * on / base) : null;
      };
      var IND = [
        ['beh', 'المخالفات الصفية المسجّلة من المعلمات', function (x) { return x.b.tiles.classroom; }],
        ['beh', 'التحويلات للمشرفات', function (x) { return x.b.tiles.transfers; }],
        ['beh', 'المخالفات السلوكية الرسمية', function (x) { return x.b.tiles.cases; }],
        ['beh', 'مخالفات جسيمة (الدرجتان 3 و4)', function (x) { return x.b.tiles.serious; }],
        ['beh', 'حالات التأخير الصباحي', function (x) { return x.b.tiles.tardy; }],
        ['beh', 'الطالبات المتأخرات صباحًا', function (x) { return x.b.tiles.tardyStudents; }],
        ['abs', 'أيام الغياب المسجّلة', function (x) { return x.a.tiles.total; }],
        ['abs', 'الغياب بدون عذر', function (x) { return x.a.tiles.U; }],
        ['abs', 'الغياب بعذر', function (x) { return x.a.tiles.E; }],
        ['abs', 'نسبة الغياب %', function (x) { return x.a.tiles.rate; }, 1],
        ['abs', 'غير مؤهلات لدخول الاختبار', function (x) { return x.a.tiles.denied; }, 1],
        ['cmp', 'نسبة الالتزام بتنفيذ الإجراءات في الوقت %', compl, 1]
      ];
      var trend = function (a, b, good) {
        if (a === null || b === null) return '—';
        if (a === b) return '<span class="tr eq">= ثابت</span>';
        var up = b > a, pct = a ? Math.round(100 * Math.abs(b - a) / a) : null;
        var cls = (up === !!good) ? 'ok' : 'bad';
        return '<span class="tr ' + cls + '">' + (up ? '▲ ارتفاع' : '▼ انخفاض') + (pct !== null ? ' ' + pct + '%' : '') + '</span>';
      };
      var table = function (grp) {
        return '<div class="tw"><table class="t cmpt"><thead><tr><th>البند</th>' + D.map(function (x) { return '<th>' + short(x.m) + '</th>'; }).join('') + (grp === 'cmp' ? '' : '<th>المجموع</th>') + '<th>التغيّر (' + short(ms[0]) + ' ← ' + short(ms[ms.length - 1]) + ')</th></tr></thead><tbody>' +
          IND.filter(function (r) { return r[0] === grp; }).map(function (r) {
            var v = D.map(function (x) { return r[2](x); });
            var nums = v.filter(function (n) { return n !== null; }), mx = Math.max.apply(null, nums.concat([0])), mn = Math.min.apply(null, nums.concat([mx]));
            var good = grp === 'cmp';
            return '<tr><td>' + r[1] + '</td>' + v.map(function (n) {
              var c = n === null || mx === mn ? '' : n === mx ? (good ? ' class="hiok"' : ' class="hibad"') : n === mn ? (good ? ' class="hibad"' : ' class="hiok"') : '';
              return '<td' + c + '>' + (n === null ? '—' : n) + '</td>'; }).join('') +
              (grp === 'cmp' ? '' : '<td><b>' + (r[3] ? '—' : nums.reduce(function (s, n) { return s + n; }, 0)) + '</b></td>') +
              '<td>' + trend(v[0], v[v.length - 1], good) + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      };
      // رسم أعمدة مقارن
      var chart = function (series) {
        var mx = 1; D.forEach(function (x) { series.forEach(function (s) { mx = Math.max(mx, s[2](x) || 0); }); });
        return '<div class="cmpchart">' + D.map(function (x) {
          return '<div class="cg"><div class="cb">' + series.map(function (s, k) { var n = s[2](x) || 0; return '<i class="s' + k + '" style="height:' + Math.max(2, Math.round(120 * n / mx)) + 'px"><em>' + n + '</em></i>'; }).join('') + '</div><span>' + short(x.m) + '</span></div>';
        }).join('') + '</div><div class="cmpleg">' + series.map(function (s, k) { return '<span><i class="s' + k + '"></i>' + s[1] + '</span>'; }).join('') + '</div>';
      };
      var S1 = [IND[2], IND[4], IND[0]], S2 = [IND[7], IND[8]];
      // المخالفات الأكثر تكرارًا عبر الأشهر
      var vk = {};
      D.forEach(function (x, k) { x.b.topViolations.forEach(function (v) { vk[v.k] = vk[v.k] || D.map(function () { return 0; }); vk[v.k][k] = v.n; }); });
      var vlist = Object.keys(vk).map(function (k) { return { k: k, v: vk[k], t: vk[k].reduce(function (s, n) { return s + n; }, 0) }; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 8);
      var sk = {};
      D.forEach(function (x, k) { x.b.topSections.forEach(function (v) { sk[v.k] = sk[v.k] || D.map(function () { return 0; }); sk[v.k][k] = v.n; }); });
      var slist = Object.keys(sk).map(function (k) { return { k: k, v: sk[k], t: sk[k].reduce(function (s, n) { return s + n; }, 0) }; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 8);
      var mtab = function (title, list, esck) {
        return '<div class="tw"><table class="t cmpt"><thead><tr><th>' + title + '</th>' + D.map(function (x) { return '<th>' + short(x.m) + '</th>'; }).join('') + '<th>المجموع</th></tr></thead><tbody>' +
          (list.map(function (r) { return '<tr><td>' + (esck ? esc(r.k) : r.k) + '</td>' + r.v.map(function (n) { return '<td>' + n + '</td>'; }).join('') + '<td><b>' + r.t + '</b></td></tr>'; }).join('') || '<tr><td colspan="' + (D.length + 2) + '">لا توجد بيانات</td></tr>') + '</tbody></table></div>';
      };
      var gtab = '<div class="tw"><table class="t cmpt"><thead><tr><th>الصف</th>' + D.map(function (x) { return '<th>' + short(x.m) + '<div class="sub">مخالفات • تأخير • بدون عذر</div></th>'; }).join('') + '</tr></thead><tbody>' +
        ['10', '11', '12'].map(function (g) {
          return '<tr><td>' + GR[g] + '</td>' + D.map(function (x) {
            var b = x.b.byGrade.filter(function (y) { return String(y.k) === g; })[0] || {}, a = x.a.byGrade.filter(function (y) { return String(y.k) === g; })[0] || {};
            return '<td>' + ((b.cases || 0) + (b.classroom || 0)) + ' • ' + (b.tardy || 0) + ' • ' + (a.U || 0) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      // السرد المقارن
      var phr = function (r, unit) {
        var v = D.map(function (x) { return r[2](x); }), a = v[0], b = v[v.length - 1];
        var mxI = v.indexOf(Math.max.apply(null, v)), mnI = v.indexOf(Math.min.apply(null, v));
        var ch = a === b ? 'دون تغيّر' : (b > a ? 'بارتفاع' : 'بانخفاض') + (a ? ' نسبته ' + Math.round(100 * Math.abs(b - a) / a) + '%' : '');
        return '«' + r[1] + '» من ' + a + unit + ' في ' + short(ms[0]) + ' إلى ' + b + unit + ' في ' + short(ms[ms.length - 1]) + ' ' + ch + (mxI !== mnI ? '، وبلغ أعلاه في ' + short(ms[mxI]) + ' وأدناه في ' + short(ms[mnI]) : '');
      };
      var narr = 'تم إعداد هذه المقارنة للأشهر: ' + ms.map(monthLabel).join('، ') + '. وانتقل مؤشر ' + phr(IND[2], '') + '؛ ومؤشر ' + phr(IND[4], '') + '؛ ومؤشر ' + phr(IND[7], '') + '؛ ومؤشر ' + phr(IND[9], '%') + '.';
      var cA = compl(D[0]), cB = compl(D[D.length - 1]);
      if (cA !== null && cB !== null) narr += ' كما ' + (cB > cA ? 'تحسّنت' : cB < cA ? 'تراجعت' : 'استقرت') + ' نسبة الالتزام بتنفيذ الإجراءات في الوقت المحدد من ' + cA + '% إلى ' + cB + '%.';
      // توصيات مبنية على الاتجاه
      var recs = [], last = D[D.length - 1], first = D[0];
      if (last.b.tiles.cases > first.b.tiles.cases) recs.push('مراجعة أسباب ارتفاع المخالفات السلوكية الرسمية بين ' + short(ms[0]) + ' و' + short(ms[ms.length - 1]) + '، وتفعيل برامج وقائية' + (vlist.length ? ' تستهدف مخالفة «' + vlist[0].k + '» بوصفها الأكثر تكرارًا خلال الفترة' : '') + '.');
      else recs.push('الاستمرار في البرامج الوقائية التي أسهمت في استقرار المخالفات السلوكية أو انخفاضها خلال الفترة.');
      if (last.b.tiles.tardy > first.b.tiles.tardy) recs.push('تكثيف متابعة التأخير الصباحي مع أولياء الأمور، إذ ارتفع من ' + first.b.tiles.tardy + ' إلى ' + last.b.tiles.tardy + ' حالة.');
      if (last.a.tiles.U > first.a.tiles.U) recs.push('متابعة الغياب بدون عذر الذي ارتفع من ' + first.a.tiles.U + ' إلى ' + last.a.tiles.U + ' يومًا، بالتنسيق مع الأخصائيتين الاجتماعيتين وإخطار أولياء الأمور بحدود الأهلية للاختبارات.');
      else recs.push('تعزيز الانضباط في الحضور وتكريم الطالبات المنتظمات، مع استمرار متابعة الغياب بدون عذر.');
      if (slist.length) recs.push('تركيز المتابعة على الشعب الأعلى تكرارًا للمخالفات خلال الفترة (' + slist.slice(0, 2).map(function (x) { return x.k; }).join('، ') + ').');
      if (cA !== null && cB !== null && cB < cA) recs.push('معالجة تراجع الالتزام بالمهلة المعتمدة لتنفيذ الإجراءات وتوثيقها مع الجهات المعنية.');
      $('#rx').innerHTML = '<article class="report">' +
        '<h1>مدرسة الشيماء الثانوية للبنات</h1><div style="text-align:center;font-weight:700;margin-top:6px">تقرير مقارنة الأشهر لمتابعة السلوك والانضباط والحضور — ' + ms.map(short).join('، ') + ' ' + ms[ms.length - 1].slice(0, 4) + '</div>' +
        '<div class="verse" style="text-align:center;color:var(--tq);font-size:20px;margin-top:8px">' + VERSE2 + '</div>' +
        '<div style="text-align:center;color:var(--mut);font-size:13px">العام الدراسي 2026 – 2027 • ' + T3 + '</div>' +
        '<p style="background:var(--ap-l);padding:14px 16px;border-radius:8px;margin-top:18px">' + esc(narr) + '</p>' +
        '<h2>أولًا: مؤشرات السلوك والانضباط</h2>' + table('beh') + chart(S1) +
        '<h2>ثانيًا: مؤشرات الحضور (الغياب)</h2>' + table('abs') + chart(S2) +
        '<h2>ثالثًا: الالتزام بتنفيذ الإجراءات</h2>' + table('cmp') +
        '<h2>رابعًا: المقارنة حسب الصف الدراسي</h2>' + gtab +
        '<h2>خامسًا: المخالفات الأكثر تكرارًا عبر الأشهر</h2>' + mtab('المخالفة', vlist, 1) +
        '<h2>سادسًا: الشعب الأكثر مخالفات عبر الأشهر</h2>' + mtab('الشعبة', slist) +
        '<h2>سابعًا: التوصيات</h2><p><b>وأوصي بما يلي:</b></p><ul style="line-height:2.1">' + recs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="sig"><div><b>النائبة الإدارية</b>أ. وداد الكربي</div><div><b>نائب المديرة للشؤون الأكاديمية</b>أ. آسيا الذبياني</div><div><b>مديرة المدرسة</b>أ. شيخة الرميحي</div></div>' +
        '</article>';
    }).catch(function (e) { loading(false); fail(e); });
  }

  /* =====================================================
   *  الغياب
   * ===================================================== */
  function AB() { return S.boot.abs; }
  var KIND = { U: ['بدون عذر', 'red'], E: ['بعذر', 'ok'], P: ['عذر قيد الاستلام', 'ap'], undecided: ['بانتظار القرار', 'ap'], late: ['حضرت متأخرة', ''], dup: ['مكررة', ''] };
  function absNth(a) {
    var n = AB().records.filter(function (x) { return x.student === a.student && x.section === a.section && x.kind !== 'late' && x.kind !== 'dup' && x.date <= a.date; }).length;
    return n > 1 ? '، وهو الغياب رقم ' + n + ' لها هذا العام الدراسي' : '';
  }
  function smsText(a) {
    var u = a.kind === 'U';
    return 'ولي أمر الطالبة/ ' + a.student + ' المحترم\nالسلام عليكم ورحمة الله وبركاته،\nتشكر إدارة مدرسة الشيماء الثانوية للبنات حرصكم وتعاونكم الدائم، ' +
      (u ? 'ونحيطكم علمًا بغياب ابنتكم يوم ' + arFull(a.date) + ' بدون عذر، وهو اليوم رقم ' + a.n + ' من أيام غيابها بدون عذر' + (a.elig ? '، وبذلك أصبحت ' + a.elig : '') + '، ونأمل تعاونكم في الحرص على انتظامها في الدوام المدرسي.'
        : 'ونحيطكم علمًا بغياب ابنتكم يوم ' + arFull(a.date) + absNth(a) + '، ونرجو تزويد المدرسة بسبب الغياب أو العذر الرسمي خلال ' + (AB().excuseDays === 2 ? 'يومين دراسيين' : AB().excuseDays + ' أيام دراسية') + '.') +
      '\nوتفضلوا بقبول فائق الاحترام والتقدير،\nإدارة مدرسة الشيماء الثانوية للبنات';
  }
  function smsTools(a) {
    var ph = String(a.phone || '').replace(/[^\d+]/g, '');
    return '<div class="smsbox"><div class="sms">' + esc(smsText(a)).replace(/\n/g, '<br>') + '</div><div class="opts">' +
      '<button type="button" class="btn sm sec" data-copy="' + esc(a.id) + '">نسخ الرسالة</button>' +
      (ph ? '<a class="btn sm sec" href="sms:' + esc(ph) + '?&body=' + encodeURIComponent(smsText(a)) + '">إرسال رسالة نصية</a>' +
        '<a class="btn sm sec" target="_blank" rel="noopener" href="https://wa.me/' + esc(ph.replace(/^\+/, '').replace(/^(\d{8})$/, '974$1')) + '?text=' + encodeURIComponent(smsText(a)) + '">واتساب</a>' : '') +
      '</div></div>';
  }
  function bindCopy(el, list) {
    $$('[data-copy]', el).forEach(function (b) {
      b.onclick = function () {
        var a = list.filter(function (x) { return x.id === b.dataset.copy; })[0];
        var txt = smsText(a);
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('✔ نُسخت الرسالة', 'ok'); }, function () {
          var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('✔ نُسخت الرسالة', 'ok'); } catch (e) { } ta.remove();
        });
      };
    });
  }
  function absChip(a) { var k = KIND[a.kind] || ['', '']; return '<span class="chip ' + k[1] + '">' + k[0] + (a.kind === 'U' ? ' • اليوم ' + a.n : '') + '</span>'; }
  function absHead(a) {
    return '<div class="hd"><div><div class="nm">' + esc(a.student) + ' — ' + esc(a.section) + '</div>' +
      '<div class="row">غياب ' + arFull(a.date) + (a.period ? ' • رُصد في الحصة ' + esc(a.period) : '') + (a.by ? ' • سجّلته أ. ' + esc(a.by) : '') + '</div></div>' +
      '<div class="meta">' + absChip(a) + '<span class="chip">' + esc(a.id) + '</span></div></div>';
  }
  function absStageChips(a) { return a.kind === 'U' ? stageChips(a) : ''; }
  // قرار الغياب السريع (المشرفة/الإدارة): بدون عذر أو بعذر — يمكن تغييره في أي وقت
  function quickDec(a) {
    var r = S.me.role;
    if ((r !== 'supervisor' && r !== 'admin' && r !== 'coordinator') || a.kind === 'late' || a.kind === 'dup') return '';
    var cur = a.decision || '';
    return '<div class="qdec noprint" data-qd="' + esc(a.id) + '"><span class="sub">قرار الغياب:</span>' +
      '<button type="button" class="opt" data-qdv="بدون عذر" aria-pressed="' + (cur === 'بدون عذر') + '">بدون عذر</button>' +
      '<button type="button" class="opt" data-qdv="بعذر" aria-pressed="' + (cur === 'بعذر') + '">بعذر</button>' +
      '<select class="inp qde"' + (cur === 'بعذر' ? '' : ' hidden') + ' aria-label="نوع العذر"><option value="">— نوع العذر —</option>' + (AB().excuses || []).map(function (x) { return '<option' + (x === a.excuse ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>';
  }
  function bindQuickDec(root, after) {
    $$('[data-qd]', root).forEach(function (box) {
      var id = box.dataset.qd, sel = box.querySelector('.qde');
      var save = function (d, ex) {
        api('decideAbsence', { items: [{ id: id, decision: d, excuse: ex || '' }] }).then(function (r) {
          S.boot.abs = Object.assign(S.boot.abs, r.abs); toast('✔ تم حفظ القرار: ' + d + (ex ? ' — ' + ex : ''), 'ok');
          if (after) after(); else view(S.view, true); refresh(true);
        }).catch(fail);
      };
      $$('[data-qdv]', box).forEach(function (b) {
        b.onclick = function () {
          if (b.dataset.qdv === 'بدون عذر') return save('بدون عذر');
          sel.hidden = false; sel.focus(); toast('اختاري نوع العذر', 'ok');
        };
      });
      sel.onchange = function () { if (sel.value) save('بعذر', sel.value); };
    });
  }
  function absCard(a, withForm) {
    var st = myStage(), s = (a.stages || {})[st] || {};
    var txt = a.text ? a.text[st] : '';
    var g = a.guardian ? '<div class="row">' + ICON.phone + ' ولي الأمر: ' + esc(a.guardian) + (a.phone ? ' • ' + telAll(a.phones, a.phone) : '') + '</div>' : '';
    return '<article class="item' + (s.late ? ' late' : '') + (S.focus === a.id ? ' focus' : '') + '" id="it-' + esc(a.id) + '">' + absHead(a) +
      (a.flag ? '<div class="note">' + esc(a.flag) + '</div>' : '') +
      (a.decision ? '<div class="row">قرار المشرفة: ' + esc(a.decision) + (a.excuse ? ' — ' + esc(a.excuse) : '') + (a.decBy ? ' • أ. ' + esc(a.decBy) : '') + '</div>' : '') +
      g + (withForm ? '<div class="why">📌 <b>لماذا وصلتكِ؟</b> ' + esc(whyTask(a, st, true)) + '</div>' : '') + (withForm && txt ? '<div class="req"><b>المطلوب منكِ حسب السياسة: </b>' + esc(txt) + '</div>' : '') +
      (a.elig ? '<div class="note" style="background:var(--red-l);color:var(--red)">⛔ ' + esc(a.elig) + '</div>' : '') +
      (withForm && st === 'supervisor' ? '<details><summary class="btn sm sec" style="width:max-content">💬 رسالة ولي الأمر جاهزة</summary>' + smsTools(a) + '</details>' : '') +
      quickDec(a) + absStageChips(a) + (window.NamoosForms ? NamoosForms.buttons('abs', a) : '') + fixBar('abs', a) +
      (withForm ? '<div>' + (s.late ? '<span class="chip red">⛔ متأخر — آخر موعد كان ' + ar(s.due) + '</span>' : '<span class="chip ap">آخر موعد: ' + arFull(s.due) + '</span>') + '</div>' + absForm(a, st)
        : '<div class="row">' + esc(a.status.text) + '</div>') +
      '</article>';
  }
  function absForm(a, st) {
    var s = a.stages[st];
    var f = '<form class="af" data-id="' + esc(a.id) + '"><div class="field"><label class="lbl">تاريخ التنفيذ</label><select class="inp" name="date">' + datesOptions(a.doc[st].date || '', a.date) + '</select></div>';
    if (st === 'supervisor') {
      f += '<div class="field"><label class="lbl">إخطار ولي الأمر (مطلوب)</label><select class="inp" name="contact"><option value="">— اختاري —</option>' + AB().contacts.map(function (x) { return '<option' + (x === a.doc.supervisor.contact ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>';
    } else {
      f += '<div class="field"><label class="lbl">الإجراء المتخذ</label><select class="inp" name="taken">' + listOptions(actionList(st), a.doc[st].action) + '</select></div>';
    }
    f += '<div class="field"><label class="lbl">ملاحظات (اختياري)</label><input class="inp" name="notes" value="' + esc(a.doc[st].notes) + '"></div>' +
      '<div class="field" style="grid-column:1/-1"><button class="btn wide" type="submit">حفظ وتوثيق التنفيذ</button></div></form>';
    return f;
  }
  function bindAbsForms(el, after) {
    bindQuickDec(el, after);
    $$('form.af', el).forEach(function (f) {
      f.onsubmit = function (e) {
        e.preventDefault();
        var d = { id: f.dataset.id, date: f.date.value, notes: f.notes.value };
        if (f.contact) { d.contact = f.contact.value; if (!d.contact) { toast('السياسة تطلب إخطار ولي الأمر — اختاري طريقة التواصل', 'bad'); return; } }
        if (f.taken) { d.taken = f.taken.value; if (!d.taken) { toast('اختاري الإجراء المتخذ', 'bad'); return; } }
        api('documentAbsence', d).then(function (r) {
          S.boot.abs = Object.assign(S.boot.abs, r.abs);
          var a = r.record;
          toast('✔ تم التوثيق — ' + (a.next ? 'انتقلت الحالة إلى ' + STAGE[a.next] + '، ووصلتها رسالة وتنبيه.' : 'اكتملت الإجراءات. ' + T1 + '.'), 'ok', 6000);
          if (after) after(a);
          refresh(true);
        }).catch(fail);
      };
    });
    $$('[data-adel]', el).forEach(function (b) {
      b.onclick = function () { if (!confirm('حذف سجل الغياب نهائيًا من الإحصاءات؟')) return; api('deleteAbsence', { id: b.dataset.adel }).then(function (r) { S.boot.abs = Object.assign(S.boot.abs, r.abs); toast('تم الحذف', 'ok'); view(S.view, true); }).catch(fail); };
    });
  }

  /* ---------- تسجيل الغياب (المعلمة / المشرفة) ---------- */
  function vAbsRec(el) {
    var canRetro = S.me.role === 'supervisor' || S.me.role === 'admin';
    if (canRetro && (S.modes || {}).abs === 'retro') return vRetro(el, 'abs');
    var b = S.boot, A = AB(), R = S.absr = S.absr || {};
    if (!R.date) R.date = b.dates.indexOf(b.today) >= 0 ? b.today : b.dates[b.dates.length - 1];
    if (!R.section && A.sections.length === 1) R.section = A.sections[0];
    if (!R.period) R.period = 'الأولى';
    R.sel = R.sel || {};
    var already = {};
    A.records.concat(A.todayInSections || []).forEach(function (x) { if (x.section === R.section && (x.date || b.today) === R.date && !x.lateArrival && (!already[x.student] || x.kind)) already[x.student] = x; });
    var canDec = S.me.role === 'supervisor' || S.me.role === 'admin' || S.me.role === 'coordinator';
    el.innerHTML = '<div><h2 class="pt">تسجيل الغياب</h2><p class="sub">في منتصف الحصة: اختاري الشعبة، ثم أشّري على الغائبات واضغطي «تسجيل». يصل الغياب للمشرفة فورًا.</p></div>' + (canRetro ? modeSwitch('abs', 'day') : '') +
      step(1, 'الشعبة', '<div class="opts">' + A.sections.map(function (s) { return '<button class="opt" data-s="' + s + '" aria-pressed="' + (R.section === s) + '">' + s + '</button>'; }).join('') +
        (A.sections.length ? '' : '<div class="sub">لا توجد شعب مسندة لكِ في الجدول — تواصلي مع الإدارة</div>') + '</div>', R.section ? 'done' : '') +
      step(2, 'التاريخ والحصة', '<div class="grid g2"><select class="inp" id="ard" aria-label="التاريخ">' + datesOptions(R.date) + '</select>' +
        '<div class="opts">' + ['الأولى', 'الثانية'].map(function (p) { return '<button class="opt" data-p="' + p + '" aria-pressed="' + (R.period === p) + '">الحصة ' + p + '</button>'; }).join('') + '</div></div>', R.section ? 'done' : 'locked') +
      step(3, 'الطالبات الغائبات', R.section ? searchList('arq', 'ابحثي باسم الطالبة') + '<div class="list" id="arl"></div>' : '', R.section ? (Object.keys(R.sel).length ? 'done' : '') : 'locked') +
      '<button class="btn wide" id="arsave" ' + (R.section && Object.keys(R.sel).length ? '' : 'disabled') + '>تسجيل الغياب (' + Object.keys(R.sel).length + ')</button>' +
      '<div id="artoday"></div>';
    $$('[data-mode]', el).forEach(bindMode);
    $$('[data-s]', el).forEach(function (x) { x.onclick = function () { R.section = x.dataset.s; R.sel = {}; vAbsRec(el); }; });
    $$('[data-p]', el).forEach(function (x) { x.onclick = function () { R.period = x.dataset.p; vAbsRec(el); }; });
    $('#ard').onchange = function () { R.date = this.value; R.sel = {}; vAbsRec(el); };
    if (R.section) {
      var draw = function () {
        var qn = norm($('#arq').value);
        $('#arl').innerHTML = (A.students[R.section] || []).filter(function (n) { return !qn || norm(n).indexOf(qn) >= 0; }).map(function (n) {
          var ax = already[n];
          // المشرفة/المنسقة/الإدارة: قرار الغياب (بعذر أو بدون عذر) من هنا مباشرة للطالبة المسجّلة
          if (ax && canDec && ax.id && ax.kind) return '<div class="arrec"><div class="arn"><span>' + esc(n) + '</span>' + absChip(ax) + '</div>' + quickDec(ax) + '</div>';
          if (ax) return '<button type="button" disabled><span>' + esc(n) + '</span><span class="chip">مسجّلة</span></button>';
          return '<button type="button" data-t="' + esc(n) + '" aria-pressed="' + !!R.sel[n] + '"><span>' + esc(n) + balChip(R.section, n, 'abs') + '</span><span>' + (R.sel[n] ? '✔' : '') + '</span></button>';
        }).join('');
        bindQuickDec($('#arl'), function () { vAbsRec(el); });
        $$('[data-t]', $('#arl')).forEach(function (x) { x.onclick = function () { var n = x.dataset.t; if (R.sel[n]) delete R.sel[n]; else R.sel[n] = 1; draw(); var sv = $('#arsave'); sv.textContent = 'تسجيل الغياب (' + Object.keys(R.sel).length + ')'; sv.disabled = !Object.keys(R.sel).length; }; });
      };
      $('#arq').oninput = draw; draw();
    }
    $('#arsave').onclick = function () {
      var list = Object.keys(R.sel);
      api('recordAbsence', { section: R.section, date: R.date, period: R.period, students: list }).then(function (r) {
        S.boot.abs = Object.assign(S.boot.abs, r.abs); R.sel = {};
        el.innerHTML = '<div class="done-box"><b style="font-size:20px">✔ تم تسجيل ' + (r.added === 1 ? 'غياب طالبة واحدة' : r.added === 2 ? 'غياب طالبتين' : 'غياب ' + r.added + ' طالبات') + '</b>' +
          '<span>وصل الغياب إلى المشرفة الإدارية للشعبة ' + esc(R.section) + ' مع رسالة وتنبيه، وهي تحدد القرار وتُخطر ولي الأمر.</span>' +
          (r.skipped.length ? '<span>لم تُكرَّر: ' + esc(r.skipped.join('، ')) + ' (مسجّلة مسبقًا لهذا اليوم)</span>' : '') +
          '<span class="tg">' + T1 + '</span></div><button class="btn wide" style="margin-top:14px" id="aragain">تسجيل غياب شعبة أخرى</button>';
        $('#aragain').onclick = function () { R.section = A.sections.length === 1 ? A.sections[0] : ''; vAbsRec(el); };
        refresh(true);
      }).catch(fail);
    };
    // تأكيد معلمة الحصة الثانية
    if (R.section && R.date === b.today) {
      var td = (A.todayInSections || []).filter(function (x) { return x.section === R.section; });
      if (td.length) {
        $('#artoday').innerHTML = '<div class="card"><h3 style="margin:0 0 6px">غياب اليوم في ' + esc(R.section) + '</h3><p class="sub">لمعلمة الحصة الثانية: إذا حضرت الطالبة متأخرة اضغطي «حضرت متأخرة» فلا يُحتسب غيابًا.</p><div class="items">' +
          td.map(function (x) {
            return '<div class="task"><div><b>' + esc(x.student) + '</b><div class="sub">الحصة ' + esc(x.period) + ' • أ. ' + esc(x.by) + (x.lateArrival ? ' • ⏰ حضرت متأخرة' : '') + '</div></div>' +
              '<button class="btn sm ' + (x.lateArrival ? '' : 'sec') + '" data-la="' + esc(x.id) + '" data-v="' + (x.lateArrival ? '' : '1') + '">' + (x.lateArrival ? 'تراجع: ما زالت غائبة' : 'حضرت متأخرة') + '</button></div>';
          }).join('') + '</div></div>';
        $$('[data-la]', el).forEach(function (x) {
          x.onclick = function () { api('markLateArrival', { id: x.dataset.la, late: !!x.dataset.v }).then(function (r) { S.boot.abs = Object.assign(S.boot.abs, r.abs); toast('✔ تم التحديث', 'ok'); vAbsRec(el); }).catch(fail); };
        });
      }
    }
  }

  /* ---------- المعلمة: غياب سجّلته ---------- */
  function vAbsMine(el) {
    var list = AB().records;
    el.innerHTML = '<div><h2 class="pt">غياب سجّلته</h2><p class="sub">ما سجّلتِه من غياب، وقرار المشرفة فيه.</p></div>' +
      '<div class="items">' + (list.slice(0, 200).map(function (a) {
        return '<article class="item">' + absHead(a) + '<div class="row">' + esc(a.status.text) + '</div>' +
          fixBar('abs', a) + '</article>';
      }).join('') || '<div class="empty card"><span class="tg">' + T1 + '</span>لم تسجّلي غيابًا بعد</div>') + '</div>';
    $$('[data-mdel]', el).forEach(function (b) {
      b.onclick = function () { if (!confirm('حذف هذا السجل؟')) return; api('deleteAbsence', { id: b.dataset.mdel }).then(function (r) { S.boot.abs = Object.assign(S.boot.abs, r.abs); vAbsMine(el); }).catch(fail); };
    });
  }

  /* ---------- مهام الغياب ---------- */
  function absOpen() {
    var st = myStage();
    return AB().records.filter(function (a) { var s = (a.stages || {})[st]; return a.kind === 'U' && s && s.need && s.open && !s.documented; })
      .sort(function (x, y) { var lx = x.stages[st].late ? 0 : 1, ly = y.stages[st].late ? 0 : 1; return lx - ly || (x.date < y.date ? -1 : 1); });
  }
  function vAbsTasks(el) {
    var A = AB(), isSup = S.me.role === 'supervisor';
    var und = isSup ? A.records.filter(function (a) { return a.provisional; }) : [];
    var groups = {};
    und.forEach(function (a) { var g = a.section + '|' + a.date; (groups[g] = groups[g] || []).push(a); });
    var gkeys = Object.keys(groups).sort(function (x, y) { return x.split('|')[1] < y.split('|')[1] ? -1 : 1; });
    var open = absOpen();
    el.innerHTML = '<div><h2 class="pt">' + (isSup ? 'وارد الغياب' : 'مهام الغياب') + '</h2><p class="sub">' + (isSup ? 'أولًا: حددي قرار كل غياب وأخطري ولي الأمر. ثانيًا: نفّذي إجراء السياسة حسب رقم اليوم بدون عذر.' : 'حالات الغياب بدون عذر التي جاء دوركِ فيها حسب السياسة، والمتأخرة أولًا.') + '</p></div>' + TASK_INTRO +
      (gkeys.length ? '<h3 style="margin:4px 0">① تأكيد الغياب (' + und.length + ')</h3><p class="sub" style="margin:0 0 6px">كل غياب يُسجَّل مبدئيًا «بدون عذر» حتى تؤكّديه أو تغيّريه إلى «بعذر». اضغطي «✔ مؤكد» للطالبة التي ثبت غيابها بدون عذر.</p>' + gkeys.map(function (g) {
        var arr = groups[g], late = arr.some(function (a) { return a.decLate; });
        return '<form class="card dec" data-g="' + esc(g) + '" style="gap:10px;display:flex;flex-direction:column' + (late ? ';border-color:#EDB1AC' : '') + '"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center"><b>الشعبة ' + esc(arr[0].section) + ' — ' + arFull(arr[0].date) + '</b>' +
          (late ? '<span class="chip red">⛔ متأخر — آخر موعد ' + ar(arr[0].decDue) + '</span>' : '<span class="chip ap">آخر موعد: ' + arFull(arr[0].decDue) + '</span>') +
          '<button type="button" class="btn sm sec" data-allu="' + esc(g) + '">✔ تأكيد الكل: بدون عذر</button></div>' +
          arr.map(function (a) {
            return '<div class="decrow" data-id="' + esc(a.id) + '"><div><b>' + esc(a.student) + '</b><div class="sub">' + (a.guardian ? esc(a.guardian) + ' • ' : '') + telAll(a.phones, a.phone) + ' • الحصة ' + esc(a.period) + ' • أ. ' + esc(a.by) + '</div></div>' +
              '<select class="inp" name="d"><option value="">— القرار —</option>' + A.decisions.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select>' +
              '<select class="inp hidden" name="e"><option value="">— نوع العذر (المادة 3.4.1.4) —</option>' + A.excuses.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select>' +
              '<button type="button" class="btn sm" data-conf="' + esc(a.id) + '">✔ مؤكد (بدون عذر)</button>' +
              '<details><summary class="sub" style="cursor:pointer;color:var(--tq)">💬 رسالة ولي الأمر جاهزة</summary>' + smsTools(a) + '</details></div>';
          }).join('') + '<button class="btn wide" type="submit">حفظ القرارات</button></form>';
      }).join('') : '') +
      (isSup ? '<h3 style="margin:10px 0 4px">② إجراءات السياسة (' + open.length + ')</h3>' : '') +
      '<div class="items">' + (open.length ? open.map(function (a) { return absCard(a, true); }).join('') :
        (gkeys.length ? '' : '<div class="empty card"><span class="tg">' + T3 + '</span>لا توجد مهام غياب مطلوبة منكِ الآن</div>')) + '</div>' + waitingOthers(A.records || [], true);
    bindCopy(el, A.records);
    $$('.decrow select[name=d]', el).forEach(function (s) { s.onchange = function () { $('select[name=e]', s.parentNode).classList.toggle('hidden', s.value !== 'بعذر'); }; });
    $$('[data-allu]', el).forEach(function (b) { b.onclick = function () { $$('select[name=d]', b.closest('form')).forEach(function (s) { s.value = 'بدون عذر'; s.onchange(); }); b.closest('form').requestSubmit(); }; });
    $$('[data-conf]', el).forEach(function (b) { b.onclick = function () {
      b.disabled = true; api('decideAbsence', { items: [{ id: b.dataset.conf, decision: 'بدون عذر', excuse: '' }] }).then(function (r) {
        S.boot.abs = Object.assign(S.boot.abs, r.abs); toast('✔ تأكّد: غياب بدون عذر', 'ok'); vAbsTasks(el); refresh(true);
      }).catch(function (e) { b.disabled = false; fail(e); });
    }; });
    $$('form.dec', el).forEach(function (f) {
      f.onsubmit = function (e) {
        e.preventDefault();
        var items = [], bad = '';
        $$('.decrow', f).forEach(function (r) {
          var d = $('select[name=d]', r).value, x = $('select[name=e]', r).value;
          if (!d) return;
          if (d === 'بعذر' && !x) bad = 'اختاري نوع العذر لـ ' + $('b', r).textContent;
          items.push({ id: r.dataset.id, decision: d, excuse: x });
        });
        if (bad) { toast(bad, 'bad'); return; }
        if (!items.length) { toast('اختاري القرار لطالبة واحدة على الأقل', 'bad'); return; }
        api('decideAbsence', { items: items }).then(function (r) {
          S.boot.abs = Object.assign(S.boot.abs, r.abs);
          var u = items.filter(function (i) { return i.decision === 'بدون عذر'; }).length;
          toast('✔ حُفظت القرارات' + (u ? ' — ظهر لكِ إجراء السياسة لـ ' + u + ' في القسم الثاني' : ''), 'ok', 6000);
          vAbsTasks(el); refresh(true);
        }).catch(fail);
      };
    });
    bindAbsForms(el, function () { S.focus = (absOpen()[0] || {}).id || ''; vAbsTasks(el); if (S.focus) { var n = document.getElementById('it-' + S.focus); if (n) n.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
    if (S.focus) { var fe = document.getElementById('it-' + S.focus); if (fe) setTimeout(function () { fe.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); }
  }


  /* ---------- حصيلة اليوم (حصر الحضور) ---------- */
  function vDaily(el) {
    var kind = S.view === 'dAbs' ? 'absence' : 'tardy';
    var isA = kind === 'absence';
    var date = S.filter.dday || S.boot.today, g = S.filter.dg || 'all';
    el.innerHTML = '<div><h2 class="pt">' + (isA ? 'حصيلة اليوم من الغياب' : 'حصيلة اليوم من التأخير الصباحي') + '</h2><p class="sub">' +
      (isA ? 'الطالبات المسجّلات غائبات في اليوم المختار، مع عدد أيام غيابهن حتى هذا اليوم.' : 'المتأخرات في اليوم المختار من «التأخير الصباحي» ومن مخالفات التأخر المسجّلة خارج الصف، مع عدد مرات التأخر حتى هذا اليوم.') + '</p></div>' +
      '<div class="card grid g3 noprint"><div class="field"><label class="lbl" for="dd">اليوم</label><select class="inp" id="dd">' + datesOptions(date) + '</select></div>' +
      '<div class="field"><span class="lbl">الصف</span><div class="opts">' + [['all', 'الكل'], ['10', 'العاشر'], ['11', 'الحادي عشر'], ['12', 'الثاني عشر']].map(function (x) { return '<button class="opt" data-g="' + x[0] + '" aria-pressed="' + (g === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><span class="lbl">تصدير</span><div class="opts"><button class="btn sm sec" id="dcopy">نسخ للإكسل</button><button class="btn sm sec" id="dcsv">تنزيل ملف</button><button class="btn sm sec" id="dprint">طباعة</button></div></div></div>' +
      '<div id="dres"><div class="empty">جارٍ التحميل…</div></div>';
    $('#dd').onchange = function () { S.filter.dday = this.value; vDaily(el); };
    $$('[data-g]', el).forEach(function (b) { b.onclick = function () { S.filter.dg = b.dataset.g; vDaily(el); }; });
    var cols = ['م', 'الرقم الشخصي', 'اسم الطالبة', 'الشعبة', 'الصف', isA ? 'تكرار الغياب' : 'تكرار التأخير', 'هاتف ولي الأمر'];
    api('dailyReport', { date: date }, true).then(function (r) {
      var list = r[kind].filter(function (x) { return g === 'all' || x.grade === g; });
      var rows = list.map(function (x, i) { return [i + 1, x.qid, x.student, x.section, x.grade, x.n, x.phone]; });
      var gc = {}; list.forEach(function (x) { gc[x.grade] = (gc[x.grade] || 0) + 1; });
      $('#dres').innerHTML = '<div class="printhead"><b>' + (isA ? 'حصيلة الغياب' : 'حصيلة التأخير الصباحي') + ' — ' + arFull(r.date) + '</b></div>' +
        '<div class="grid g4" style="margin:12px 0"><div class="tile"><b>' + list.length + '</b><span>' + (isA ? 'غائبة' : 'متأخرة') + '</span></div>' +
        ['10', '11', '12'].map(function (k) { return '<div class="tile"><b>' + (gc[k] || 0) + '</b><span>الصف ' + (k === '10' ? 'العاشر' : k === '11' ? 'الحادي عشر' : 'الثاني عشر') + '</span></div>'; }).join('') + '</div>' +
        (rows.length ? '<div class="items dcards">' + list.map(function (x, i) { return '<div class="item"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b>' + (i + 1) + '. ' + esc(x.student) + '</b><span class="chip ' + (x.n >= 3 ? 'red' : 'ap') + '">' + (isA ? 'الغياب: ' : 'التأخير: ') + x.n + '</span></div><div class="sub">الشعبة ' + esc(x.section) + ' • الرقم الشخصي <bdi dir="ltr">' + esc(x.qid || '—') + '</bdi>' + (isA && x.decision ? ' • ' + esc(x.decision) : '') + (!isA && x.src ? ' • ' + esc(x.src) : '') + '</div><div class="row">' + ICON.phone + ' ولي الأمر: ' + telAll(x.phones, x.phone) + '</div></div>'; }).join('') + '</div>' + '<table class="t dtable"><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
          list.map(function (x, i) {
            return '<tr><td>' + (i + 1) + '</td><td dir="ltr" style="text-align:right">' + esc(x.qid || '—') + '</td><td><b>' + esc(x.student) + '</b>' + (isA && x.decision ? '<div class="sub">' + esc(x.decision) + '</div>' : '') + (!isA && x.src ? '<div class="sub">' + esc(x.src) + '</div>' : '') + '</td><td>' + esc(x.section) + '</td><td>' + esc(x.grade) + '</td><td><span class="chip ' + (x.n >= (isA ? 3 : 3) ? 'red' : 'ap') + '">' + x.n + '</span></td><td>' + tel(x.phone) + '</td></tr>';
          }).join('') + '</tbody></table>' : '<div class="empty card"><span class="tg">' + T3 + '</span>' + (isA ? 'لا يوجد غياب مسجّل في هذا اليوم' : 'لا يوجد تأخير مسجّل في هذا اليوم') + (r.last && r.last[kind] && r.last[kind] !== r.date ? '<br><button class="btn sm sec" id="dlast" style="margin-top:10px">اعرضي آخر يوم فيه تسجيل: ' + arFull(r.last[kind]) + '</button>' : '') + '</div>');
      var dl = $('#dlast'); if (dl) dl.onclick = function () { S.filter.dday = r.last[kind]; vDaily(el); };
      var tsv = [cols].concat(rows).map(function (r) { return r.join('\t'); }).join('\n');
      $('#dcopy').onclick = function () {
        (navigator.clipboard ? navigator.clipboard.writeText(tsv) : Promise.reject()).then(function () { toast('✔ نُسخ الجدول — الصقيه في إكسل', 'ok'); }).catch(function () { toast('تعذّر النسخ، استخدمي «تنزيل ملف»', 'bad'); });
      };
      $('#dcsv').onclick = function () {
        var csv = '﻿' + [cols].concat(rows).map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        a.download = (isA ? 'حصيلة الغياب ' : 'حصيلة التأخير ') + r.date + '.csv'; document.body.appendChild(a); a.click(); a.remove();
      };
      $('#dprint').onclick = function () { window.print(); };
    }).catch(fail);
  }

  /* ---------- سجل الغياب ---------- */
  function vAbsLog(el) {
    var f = S.filter.abs || 'all', q = S.filter.aq || '';
    var all = AB().records.filter(function (a) { return a.kind !== 'dup'; });
    var flt = { all: function () { return true; }, undecided: function (a) { return !!a.provisional; }, U: function (a) { return a.kind === 'U'; },
      wait: function (a) { return a.kind === 'U' && a.status.code !== 'done'; }, late: function (a) { return a.status.code === 'late'; }, E: function (a) { return a.kind === 'E'; }, P: function (a) { return a.kind === 'P'; } };
    var tabs = S.me.role === 'supervisor' || S.me.role === 'admin' ? [['all', 'الكل'], ['undecided', 'بانتظار القرار'], ['U', 'بدون عذر'], ['wait', 'إجراءات معلقة'], ['late', 'متأخرة'], ['P', 'قيد العذر'], ['E', 'بعذر']] : [['all', 'الكل'], ['wait', 'معلقة'], ['late', 'متأخرة']];
    var list = all.filter(flt[f]).filter(function (a) { return !q || norm(a.student + ' ' + a.section + ' ' + a.id).indexOf(norm(q)) >= 0; });
    el.innerHTML = '<div><h2 class="pt">' + (S.me.role === 'admin' || S.me.role === 'supervisor' ? 'سجل الغياب' : 'حالات الغياب') + '</h2><p class="sub">كل غياب، وقراره، ومسار إجراءاته عند كل جهة.</p></div>' +
      '<div class="opts">' + tabs.map(function (x) { return '<button class="opt" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + ' (' + all.filter(flt[x[0]]).length + ')</button>'; }).join('') + '</div>' +
      searchList('aq', 'ابحثي باسم الطالبة أو الشعبة') +
      '<div class="items">' + (list.slice(0, 150).map(function (a) { return absCard(a, false); }).join('') || '<div class="empty">لا توجد سجلات</div>') + '</div>';
    var aq = $('#aq'); aq.value = q;
    aq.oninput = function () { S.filter.aq = aq.value; var pos = aq.selectionStart; vAbsLog(el); var n = $('#aq'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-f]', el).forEach(function (b) { b.onclick = function () { S.filter.abs = b.dataset.f; vAbsLog(el); }; });
    bindAbsForms(el);
  }

  /* ---------- متابعة الطالبات والأهلية ---------- */
  function vAbsStud(el, deniedOnly) {
    el.innerHTML = '<div class="noprint" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px"><div><h2 class="pt">' + (deniedOnly ? 'قائمة المحرومات من دخول الاختبارات' : 'متابعة الطالبات') + '</h2><p class="sub">' +
      (deniedOnly ? 'تُبنى تلقائيًا من الغياب بدون عذر مقارنةً بحدود المادة 3.4.1.3 وتواريخ الاختبارات.' : 'غياب كل طالبة وأهليتها للاختبار القادم.') + '</p></div>' + (deniedOnly ? '<button class="btn" id="dprint">طباعة</button>' : '') + '</div><div id="sx"></div>';
    if (deniedOnly) $('#dprint').onclick = function () { window.print(); };
    api('absStudents').then(function (r) {
      var f = S.filter.st || 'all', q = S.filter.sq || '';
      var all = r.students;
      if (deniedOnly) all = all.filter(function (o) { return o.denied.length; });
      var flt = { all: function () { return true; }, risk: function (o) { return o.risk; }, denied: function (o) { return o.denied.length; } };
      var list = (deniedOnly ? all : all.filter(flt[f])).filter(function (o) { return !q || norm(o.student + ' ' + o.section).indexOf(norm(q)) >= 0; });
      var draw = function () {
        $('#sx').innerHTML = (deniedOnly ? '' : '<div class="opts">' + [['all', 'كل من غابت'], ['risk', 'معرّضات للحرمان'], ['denied', 'غير مؤهلات']].map(function (x) { return '<button class="opt" data-f="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + ' (' + all.filter(flt[x[0]]).length + ')</button>'; }).join('') + '</div>') +
          '<div class="noprint">' + searchList('sq', 'ابحثي باسم الطالبة أو الشعبة') + '</div>' +
          '<div class="card"><div class="tw"><table class="t"><thead><tr><th>م</th><th>الطالبة</th><th>الشعبة</th><th>أيام الغياب</th><th>بدون عذر</th><th>بعذر</th><th>قيد القرار/العذر</th><th>آخر غياب</th><th>' + (deniedOnly ? 'قرار عدم الأهلية' : 'الأهلية') + '</th></tr></thead><tbody>' +
          (list.map(function (o, i) {
            var el2 = o.denied.length ? '<span class="chip red">غير مؤهلة: ' + esc(o.denied.join('، ')) + '</span>' : o.next ? '<span class="chip ' + (o.next.left < 0 ? 'red' : o.risk ? 'ap' : 'ok') + '">' + esc(o.next.text) + '</span>' : '—';
            return '<tr><td>' + (i + 1) + '</td><td>' + esc(o.student) + '</td><td>' + esc(o.section) + '</td><td>' + o.total + '</td><td><b>' + o.U + '</b></td><td>' + o.E + '</td><td>' + o.P + '</td><td>' + (o.last ? ar(o.last) : '') + '</td><td>' + el2 + '</td></tr>';
          }).join('') || '<tr><td colspan="9">' + (deniedOnly ? 'لا توجد طالبات غير مؤهلات حتى الآن' : 'لا توجد بيانات') + '</td></tr>') + '</tbody></table></div></div>' +
          '<div class="card"><h3 style="margin:0 0 8px">حدود الأهلية (المادة 3.4.1.3)</h3><div class="tw"><table class="t"><thead><tr><th>الاختبار</th><th>تاريخ البدء</th><th>الحد الأقصى بدون عذر</th><th>الصفوف</th></tr></thead><tbody>' +
          r.exams.map(function (e) { return '<tr><td>' + esc(e.name) + '</td><td>' + arFull(e.date) + '</td><td>' + e.limit + ' أيام</td><td>' + esc(e.grades.join('، ')) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
        var sq = $('#sq'); sq.value = q;
        sq.oninput = function () { S.filter.sq = sq.value; vAbsStud(el, deniedOnly); };
        $$('[data-f]', el).forEach(function (b) { b.onclick = function () { S.filter.st = b.dataset.f; vAbsStud(el, deniedOnly); }; });
      };
      draw();
    }).catch(fail);
  }
  function vAbsDep(el) { vAbsStud(el, true); }

  /* ---------- لوحة الغياب ---------- */
  function vAbsDash(el) {
    var per = S.dashPeriod;
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px"><div><h2 class="pt">لوحة الغياب</h2><p class="sub">مؤشرات الحضور والغياب والأهلية والالتزام بإجراءات سياسة الغياب.</p></div>' +
      '<select class="inp" id="dp" style="width:auto"><option value="">كل العام الدراسي</option>' + SCHOOL_MONTHS.map(function (m) { return '<option value="' + m + '"' + (per === m ? ' selected' : '') + '>' + monthLabel(m) + '</option>'; }).join('') + '</select></div><div id="dx"></div>';
    $('#dp').onchange = function () { S.dashPeriod = this.value; vAbsDash(el); };
    api('absDashboard', monthRange(per)).then(function (d) {
      var t = d.tiles;
      var mx = Math.max.apply(null, d.months.map(function (m) { return m.total; }).concat([1]));
      $('#dx').innerHTML = '<div class="grid g4">' +
        [['أيام الغياب المسجّلة', t.total], ['بدون عذر', t.U, 1], ['بعذر', t.E], ['قيد العذر', t.P], ['بانتظار قرار المشرفة', t.undecided, 1], ['حضرن متأخرات (لم يُحتسب)', t.lateArrivals],
          ['طالبات غِبن', t.absentStudents], ['نسبة الغياب', t.rate + '%'], ['غير مؤهلات للاختبار', t.denied, 1], ['معرّضات للحرمان', t.risk, 1], ['إجراءات معلقة', t.pending], ['إجراءات متأخرة', t.lateActions, 1]].map(function (x) {
          return '<div class="tile' + (x[2] && x[1] ? ' warn' : '') + '"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>';
        }).join('') + '</div>' +
        '<div class="card"><h3 style="margin:0 0 6px">التحليل الشهري</h3><div class="sub">الفيروزي: كل الغياب • المشمشي: بدون عذر</div><div class="cols">' + d.months.map(function (m) {
          return '<div class="c"><div style="display:flex;gap:3px;align-items:flex-end;height:130px;width:100%;justify-content:center"><i style="height:' + Math.round(120 * m.total / mx) + 'px" title="' + m.total + '"></i><i class="ap" style="height:' + Math.round(120 * m.U / mx) + 'px" title="' + m.U + '"></i></div>' + MONTHS[Number(m.m.split('-')[1]) - 1].slice(0, 5) + '</div>';
        }).join('') + '</div></div>' +
        '<div class="grid g2"><div class="card"><h3 style="margin:0 0 10px">مقارنة الصفوف</h3><div class="tw"><table class="t"><thead><tr><th>الصف</th><th>الطالبات</th><th>أيام الغياب</th><th>بدون عذر</th><th>النسبة</th></tr></thead><tbody>' +
        d.byGrade.map(function (g) { return '<tr><td>' + { 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر' }[g.k] + '</td><td>' + g.students + '</td><td>' + g.total + '</td><td>' + g.U + '</td><td>' + g.rate + '%</td></tr>'; }).join('') + '</tbody></table></div></div>' +
        '<div class="card"><h3 style="margin:0 0 10px">أكثر الشعب غيابًا</h3>' + bars(d.topSections) + '</div></div>' +
        '<div class="card"><h3 style="margin:0 0 10px">أكثر الطالبات غيابًا بدون عذر</h3>' + bars(d.topStudents) + '</div>' +
        '<div class="card"><h3 style="margin:0 0 10px">الالتزام بإجراءات سياسة الغياب بالأسماء</h3><div class="tw"><table class="t"><thead><tr><th>الاسم</th><th>الصفة</th><th>المطلوب</th><th>في الوقت</th><th>متأخر</th><th>لم يُنفّذ</th><th>ضمن المهلة</th><th>نسبة الالتزام</th></tr></thead><tbody>' +
        (d.compliance.map(function (c) { var base = c.req - c.within; return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.role) + '</td><td>' + c.req + '</td><td>' + c.onTime + '</td><td>' + c.late + '</td><td>' + c.notDone + '</td><td>' + c.within + '</td><td><b>' + (base ? Math.round(100 * c.onTime / base) + '%' : '—') + '</b></td></tr>'; }).join('') || '<tr><td colspan="8">لا توجد إجراءات في الفترة</td></tr>') + '</tbody></table></div></div>' +
        (d.denied.length ? '<div class="card"><h3 style="margin:0 0 10px">⛔ غير مؤهلات لدخول الاختبار</h3><div class="items">' + d.denied.map(function (o) { return '<div class="task late"><div><b>' + esc(o.student) + ' — ' + esc(o.section) + '</b><div class="sub">بدون عذر: ' + o.U + ' • ' + esc(o.denied.join('، ')) + '</div></div></div>'; }).join('') + '</div></div>' : '') +
        (d.late.length ? '<div class="card"><h3 style="margin:0 0 10px">⛔ إجراءات متأخرة</h3><div class="items">' + d.late.map(function (a) { return '<div class="task late"><div><b>' + esc(a.student) + ' — ' + esc(a.section) + '</b><div class="sub">اليوم ' + a.n + ' بدون عذر • ' + esc(a.id) + ' • ' + esc(a.status) + '</div></div></div>'; }).join('') + '</div></div>' : '');
    }).catch(fail);
  }

  /* ---------------- البدء ---------------- */
  if ('serviceWorker' in navigator) { window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); }); }
  // تنبيه التحديث: الصفحة المفتوحة طوال اليوم لا ترى التعديلات الجديدة — نفحص كل 5 دقائق ونعرض زر «تحديث»
  (function () {
    var cur = 'namoos-v74'; // رقم نسخة الواجهة المفتوحة الآن (يُرفع مع كل تحديث مع رقم sw.js)
    var ver = function () { return fetch('sw.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { var m = t.match(/namoos-v\d+/); return m ? m[0] : ''; }); };
    var show = function () {
      if (document.getElementById('upd-bar')) return;
      var b = document.createElement('div'); b.id = 'upd-bar'; b.className = 'upd-bar noprint'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>🔄 يوجد تحديث جديد للمنصة — يرجى التحديث</span><button type="button">تحديث الآن</button>';
      b.querySelector('button').onclick = function () {
        this.disabled = true; this.textContent = 'جارٍ التحديث…';
        try { sessionStorage.setItem('nm_upd_try', JSON.stringify({ v: newV, t: Date.now() })); } catch (e) {}
        // تحديث فعلي: مسح النسخ المحفوظة وجلب ملفات الواجهة من الخادم مباشرة، ثم إعادة التحميل
        var files = ['./', 'index.html', 'app.js', 'forms.js', 'sig.js', 'style.css', 'sw.js', 'config.js'];
        var clear = window.caches ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve();
        var refetch = Promise.all(files.map(function (u) { return fetch(u, { cache: 'reload' }).catch(function () {}); }));
        var sw = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }).catch(function () {}) : Promise.resolve();
        var go = function () { location.reload(); };
        Promise.all([clear, refetch, sw]).then(go, go);
        setTimeout(go, 6000);
      };
      document.body.appendChild(b);
    };
    var newV = '';
    var check = function () { ver().then(function (v) {
      if (!v || v === cur) { try { sessionStorage.removeItem('nm_upd_try'); } catch (e) {} return; }
      newV = v;
      // منع الدوران: إن حدّثنا للتو لهذه النسخة ولم تصل بعد (تأخر الخادم)، لا نعيد الشريط قبل 10 دقائق
      var tr = null; try { tr = JSON.parse(sessionStorage.getItem('nm_upd_try') || 'null'); } catch (e) {}
      if (tr && tr.v === v && Date.now() - tr.t < 10 * 60 * 1000) return;
      show();
    }).catch(function () {}); };
    check(); setInterval(check, 2 * 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  })();
  S.token = store('namoos_token') || '';
  if (!API) {
    renderLogin('المنصة قيد التهيئة — سيتم تفعيلها قريبًا');
  } else if (S.token) start(false);
  else renderLogin('');
})();
