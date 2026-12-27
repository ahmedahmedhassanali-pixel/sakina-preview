/* سَكينة للأذان — المعاينة التفاعلية */
(function () {
  'use strict';

  /* ---------- المدن وطرق الحساب ---------- */
  var CITIES = [
    { id: 'cairo', name: 'القاهرة، مصر', lat: 30.0444, lng: 31.2357 },
    { id: 'giza', name: 'الجيزة، مصر', lat: 30.0131, lng: 31.2089 },
    { id: 'alexandria', name: 'الإسكندرية، مصر', lat: 31.2001, lng: 29.9187 },
    { id: 'tanta', name: 'طنطا، مصر', lat: 30.7865, lng: 31.0004 },
    { id: 'mansoura', name: 'المنصورة، مصر', lat: 31.0409, lng: 31.3785 },
    { id: 'assiut', name: 'أسيوط، مصر', lat: 27.1809, lng: 31.1837 },
    { id: 'aswan', name: 'أسوان، مصر', lat: 24.0889, lng: 32.8998 },
    { id: 'makkah', name: 'مكة المكرمة، السعودية', lat: 21.4225, lng: 39.8262 },
    { id: 'madinah', name: 'المدينة المنورة، السعودية', lat: 24.4672, lng: 39.6111 },
    { id: 'riyadh', name: 'الرياض، السعودية', lat: 24.7136, lng: 46.6753 },
    { id: 'jeddah', name: 'جدة، السعودية', lat: 21.4858, lng: 39.1925 },
    { id: 'amman', name: 'عمّان، الأردن', lat: 31.9539, lng: 35.9106 },
    { id: 'dubai', name: 'دبي، الإمارات', lat: 25.2048, lng: 55.2708 },
    { id: 'kuwait', name: 'الكويت، الكويت', lat: 29.3759, lng: 47.9774 },
    { id: 'doha', name: 'الدوحة، قطر', lat: 25.2854, lng: 51.531 },
    { id: 'beirut', name: 'بيروت، لبنان', lat: 33.8938, lng: 35.5018 },
    { id: 'baghdad', name: 'بغداد، العراق', lat: 33.3152, lng: 44.3661 },
    { id: 'khartoum', name: 'الخرطوم، السودان', lat: 15.5007, lng: 32.5599 },
    { id: 'casablanca', name: 'الدار البيضاء، المغرب', lat: 33.5731, lng: -7.5898 },
    { id: 'tunis', name: 'تونس، تونس', lat: 36.8065, lng: 10.1815 },
    { id: 'istanbul', name: 'إسطنبول، تركيا', lat: 41.0082, lng: 28.9784 },
    { id: 'london', name: 'لندن، بريطانيا', lat: 51.5072, lng: -0.1276 }
  ];

  var METHODS = {
    EGYPT: { label: 'الهيئة المصرية العامة للمساحة', key: 'Egyptian' },
    UMM_AL_QURA: { label: 'أم القرى (مكة المكرمة)', key: 'UmmAlQura' },
    MWL: { label: 'رابطة العالم الإسلامي', key: 'MuslimWorldLeague' },
    KARACHI: { label: 'جامعة العلوم الإسلامية بكراتشي', key: 'Karachi' },
    ISNA: { label: 'الجمعية الإسلامية لأمريكا الشمالية', key: 'NorthAmerica' }
  };

  var PRAYERS = [
    { key: 'fajr', name: 'الفجر' },
    { key: 'dhuhr', name: 'الظهر' },
    { key: 'asr', name: 'العصر' },
    { key: 'maghrib', name: 'المغرب' },
    { key: 'isha', name: 'العشاء' }
  ];

  var SILENT_MODES = [
    { id: 'dnd', label: 'عدم الإزعاج (DND)', desc: 'كتم الإشعارات والأصوات مع إبقاء المنبهات' },
    { id: 'full', label: 'كتم كامل للصوت', desc: 'صوت الوسائط والرنين معاً إلى أن ينتهي الوقت' },
    { id: 'vibrate', label: 'اهتزاز فقط', desc: 'إيقاف الرنين وإبقاء الاهتزاز' }
  ];

  var ADHANS = [
    { id: 'a1', src: './adhan/adhan1.mp3', name: 'الشيخ صباح فخري', license: '', dur: '1:26' },
    { id: 'a2', src: './adhan/adhan2.mp3', name: 'الشيخ عاقب عزيز', license: '', dur: '2:38' },
    { id: 'a3', src: './adhan/adhan3.mp3', name: 'أذان ٣', license: 'ملكية عامة', dur: '2:34' },
    { id: 'a4', src: './adhan/adhan4.mp3', name: 'أذان ٤', license: 'ملكية عامة', dur: '0:42' }
  ];

  var LS_KEY = 'sakina.preview.v1';

  var FALLBACK_TIMES = { fajr: [5, 12], dhuhr: [11, 55], asr: [14, 52], maghrib: [17, 18], isha: [18, 36] };

  /* ---------- الحالة ---------- */
  var state = {
    preAlert: 15,
    silentDur: 20,
    fridayDur: 45,
    autoRestore: true,
    city: 'cairo',
    method: 'EGYPT',
    asr: 'STANDARD',
    silentMode: 'dnd',
    takbeerCount: 4,
    fastSim: true,
    soundOn: true,
    adhan: 'a1',
    customName: '',
    perPrayer: {}
  };
  PRAYERS.forEach(function (p) {
    state.perPrayer[p.key] = {
      preAlert: true, takbeer: true, autoSilent: true,
      useCustom: false, customDur: 20, offset: 0
    };
  });

  var sim = { stage: 'idle', timer: null, tick: null, remaining: 0, total: 0, takbeerLeft: 0 };
  var logEntries = [];
  var modalPrayer = null;
  var modalDraft = null;

  /* ---------- أدوات مساعدة ---------- */
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function two(n) { return pad(n); }
  function city() {
    for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === state.city) return CITIES[i];
    return CITIES[0];
  }
  function methodLabel() { return METHODS[state.method].label; }
  function clock(d) { return two(d.getHours()) + ':' + two(d.getMinutes()); }
  function durLabel(n) {
    n = parseInt(n, 10);
    if (n === 1) return 'دقيقة واحدة';
    if (n === 2) return 'دقيقتان';
    if (n >= 3 && n <= 10) return n + ' دقائق';
    return n + ' دقيقة';
  }
  function hms(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return two(h) + ':' + two(m) + ':' + two(sec);
  }
  function ms(ms) { // mm:ss
    var s = Math.max(0, Math.round(ms / 1000));
    return two(Math.floor(s / 60)) + ':' + two(s % 60);
  }
  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function isFriday(d) { return d.getDay() === 5; }
  function dateLabel(d) {
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ---------- حفظ الإعدادات ---------- */
  function saveState() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        preAlert: state.preAlert, silentDur: state.silentDur, fridayDur: state.fridayDur,
        autoRestore: state.autoRestore, city: state.city, method: state.method, asr: state.asr,
        silentMode: state.silentMode, takbeerCount: state.takbeerCount, soundOn: state.soundOn,
        adhan: state.adhan, customName: state.customName, perPrayer: state.perPrayer
      }));
    } catch (e) { }
  }

  function loadState() {
    var saved;
    try { saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { saved = null; }
    if (!saved) return;
    var numeric = ['preAlert', 'silentDur', 'fridayDur', 'takbeerCount'];
    numeric.forEach(function (k) {
      var v = parseInt(saved[k], 10);
      if (!isNaN(v) && v > 0) state[k] = v;
    });
    if (typeof saved.autoRestore === 'boolean') state.autoRestore = saved.autoRestore;
    if (typeof saved.soundOn === 'boolean') state.soundOn = saved.soundOn;
    if (saved.city) {
      for (var i = 0; i < CITIES.length; i++) if (CITIES[i].id === saved.city) state.city = saved.city;
    }
    if (saved.method && METHODS[saved.method]) state.method = saved.method;
    if (saved.asr === 'HANAFI' || saved.asr === 'STANDARD') state.asr = saved.asr;
    if (saved.silentMode) {
      for (var m = 0; m < SILENT_MODES.length; m++) if (SILENT_MODES[m].id === saved.silentMode) state.silentMode = saved.silentMode;
    }
    if (saved.adhan === 'custom') { state.adhan = 'custom'; state.customName = saved.customName || ''; }
    else if (saved.adhan) { for (var a = 0; a < ADHANS.length; a++) if (ADHANS[a].id === saved.adhan) state.adhan = saved.adhan; }
    if (saved.perPrayer) {
      PRAYERS.forEach(function (p) {
        var v = saved.perPrayer[p.key];
        if (!v) return;
        var cfg = state.perPrayer[p.key];
        ['preAlert', 'takbeer', 'autoSilent', 'useCustom'].forEach(function (k) { if (typeof v[k] === 'boolean') cfg[k] = v[k]; });
        var cd = parseInt(v.customDur, 10); if (!isNaN(cd) && cd > 0) cfg.customDur = cd;
        var off = parseInt(v.offset, 10); if (!isNaN(off)) cfg.offset = off;
      });
    }
  }

  /* ---------- حساب المواقيت ---------- */
  function computeDay(date) {
    var c = city();
    var out = {};
    var lib = (typeof window !== 'undefined') ? window.adhan : null;
    if (lib && lib.PrayerTimes) {
      try {
        var params = lib.CalculationMethod[METHODS[state.method].key]();
        params.madhab = (state.asr === 'HANAFI') ? lib.Madhab.Hanafi : lib.Madhab.Shafi;
        var pt = new lib.PrayerTimes(new lib.Coordinates(c.lat, c.lng), date, params);
        out.fajr = pt.fajr; out.dhuhr = pt.dhuhr; out.asr = pt.asr;
        out.maghrib = pt.maghrib; out.isha = pt.isha; out.sunrise = pt.sunrise;
        out.real = true;
      } catch (e) { out = null; }
    }
    if (!out || !out.fajr) {
      out = { real: false };
      PRAYERS.forEach(function (p) {
        var t = FALLBACK_TIMES[p.key];
        var d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), t[0], t[1], 0, 0);
        out[p.key] = d;
      });
    }
    // التعديل اليدوي لكل صلاة
    PRAYERS.forEach(function (p) {
      var off = state.perPrayer[p.key].offset || 0;
      if (off) out[p.key] = new Date(out[p.key].getTime() + off * 60000);
    });
    return out;
  }

  function nextPrayerInfo(now) {
    var today = computeDay(now);
    var i, p, t;
    for (i = 0; i < PRAYERS.length; i++) {
      p = PRAYERS[i];
      t = today[p.key];
      if (t.getTime() > now.getTime()) return { key: p.key, name: p.name, at: t, day: today };
    }
    var tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var nt = computeDay(tomorrow);
    return { key: 'fajr', name: 'الفجر', at: nt.fajr, day: nt };
  }

  function silentDurationFor(prayerKey, when) {
    if (prayerKey === 'dhuhr' && isFriday(when)) return state.fridayDur;
    var cfg = state.perPrayer[prayerKey];
    if (cfg && cfg.useCustom) return cfg.customDur;
    return state.silentDur;
  }

  /* ---------- السجل ---------- */
  function addLog(text, kind) {
    var now = new Date();
    logEntries.unshift({ t: clock(now) + ':' + two(now.getSeconds()), text: text, kind: kind || 'info' });
    renderLog();
  }
  function renderLog() {
    var list = $('activityLogList');
    var badge = $('logCountBadge');
    if (badge) badge.textContent = '(' + logEntries.length + ')';
    if (!logEntries.length) {
      list.innerHTML = '<p class="text-xs text-[var(--muted-foreground)] py-4 text-center">لا توجد أحداث بعد — اضغط «ابدأ المحاكاة الكاملة» لتجربة الدورة الآن.</p>';
      return;
    }
    var colors = { info: 'var(--muted-foreground)', ok: 'var(--success)', warn: 'var(--gold)', bad: 'var(--danger)' };
    list.innerHTML = logEntries.map(function (e) {
      return '<div class="flex items-start gap-2 rounded-xl border border-[var(--border)] px-3 py-2">' +
        '<span class="mt-1.5 w-2 h-2 rounded-full shrink-0" style="background:' + (colors[e.kind] || colors.info) + '"></span>' +
        '<div class="min-w-0 flex-1"><div class="text-xs leading-5">' + e.text + '</div>' +
        '<div class="text-[10px] text-[var(--muted-foreground)] tabular">' + e.t + '</div></div></div>';
    }).join('');
  }

  /* ---------- بناء عناصر الإعدادات ---------- */
  function buildStatic() {
    var sel = $('citySelect');
    sel.innerHTML = CITIES.map(function (c) {
      return '<option value="' + c.id + '">' + c.name + '</option>';
    }).join('');
    sel.value = state.city;
    sel.addEventListener('change', function () {
      state.city = sel.value;
      renderAll();
      addLog('تغيير المدينة إلى ' + city().name, 'info');
    });

    $('methodSelect').addEventListener('change', function () {
      state.method = $('methodSelect').value;
      renderAll();
      addLog('طريقة الحساب: ' + methodLabel(), 'info');
    });

    Array.prototype.forEach.call(document.querySelectorAll('.asr-btn'), function (b) {
      b.addEventListener('click', function () {
        state.asr = b.getAttribute('data-asr');
        renderAll();
        addLog('مذهب العصر: ' + (state.asr === 'HANAFI' ? 'حنفي' : 'شافعي / مالكي / حنبلي'), 'info');
      });
    });

    var radios = $('silentModeRadios');
    radios.innerHTML = SILENT_MODES.map(function (m, i) {
      return '<label class="flex items-start gap-2 rounded-xl border border-[var(--border)] p-2.5 cursor-pointer">' +
        '<input type="radio" name="silentMode" value="' + m.id + '" class="mt-0.5 accent-[var(--primary)]"' + (i === 0 ? ' checked' : '') + ' />' +
        '<span class="min-w-0"><span class="block text-xs font-semibold">' + m.label + '</span>' +
        '<span class="block text-[11px] text-[var(--muted-foreground)]">' + m.desc + '</span></span></label>';
    }).join('');
    Array.prototype.forEach.call(radios.querySelectorAll('input'), function (r) {
      r.addEventListener('change', function () {
        state.silentMode = r.value;
        addLog('نوع الصامت: ' + silentModeLabel(), 'info');
      });
    });

    chips('preAlertChips', [5, 10, 15, 20, 30], function (v) { state.preAlert = v; renderAll(); });
    chips('globalSilentChips', [10, 15, 20, 25, 30, 45], function (v) { state.silentDur = v; renderAll(); });

    bindRange('preAlertRange', function (v) { state.preAlert = v; }, function (v) { return durLabel(v); }, 'preAlertValue');
    bindRange('globalSilentRange', function (v) { state.silentDur = v; }, function (v) { return durLabel(v); }, 'globalSilentValue');
    bindRange('fridaySilentRange', function (v) { state.fridayDur = v; }, function (v) { return durLabel(v); }, 'fridaySilentValue');
    bindRange('takbeerCount', function (v) { state.takbeerCount = v; }, function (v) { return v + ' مرات'; }, 'takbeerCountVal');

    $('autoRestoreToggle').addEventListener('change', function () {
      state.autoRestore = $('autoRestoreToggle').checked;
      addLog(state.autoRestore ? 'إعادة الرنين تلقائياً: مفعّلة' : 'إعادة الرنين تلقائياً: موقوفة', 'info');
    });

    $('fastSimToggle').addEventListener('change', function () {
      state.fastSim = $('fastSimToggle').checked;
      addLog(state.fastSim ? 'تسريع الوقت: مفعّل (1 ثانية = 1 دقيقة)' : 'تسريع الوقت: موقوف', 'info');
    });

    $('soundToggleBtn').addEventListener('click', function () {
      state.soundOn = !state.soundOn;
      $('soundIcon').textContent = state.soundOn ? '🔊' : '🔇';
      $('soundLabel').textContent = state.soundOn ? 'الصوت مفعّل' : 'الصوت مكتوم';
      addLog(state.soundOn ? 'تفعيل الصوت' : 'كتم الصوت', 'info');
      saveState();
    });

    $('pickAdhanBtn').addEventListener('click', function () { $('adhanFile').click(); });
    $('adhanFile').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      if (customUrl) { try { URL.revokeObjectURL(customUrl); } catch (e) { } }
      customUrl = URL.createObjectURL(f);
      state.adhan = 'custom';
      state.customName = f.name;
      addLog('تم اختيار ملف أذان من الموبايل: ' + f.name, 'ok');
      renderAdhanList();
      saveState();
    });

    $('gpsBtn').addEventListener('click', function () {
      var st = $('gpsStatus');
      if (!navigator.geolocation) {
        st.textContent = 'المتصفح لا يدعم تحديد الموقع. اختر المدينة يدوياً.';
        return;
      }
      st.textContent = 'جارٍ تحديد موقعك…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var best = null, bestD = 1e9;
        CITIES.forEach(function (c) {
          var dLat = (c.lat - pos.coords.latitude) * 111;
          var dLng = (c.lng - pos.coords.longitude) * 111 * Math.cos(pos.coords.latitude * Math.PI / 180);
          var d = Math.sqrt(dLat * dLat + dLng * dLng);
          if (d < bestD) { bestD = d; best = c; }
        });
        if (best) {
          state.city = best.id;
          $('citySelect').value = best.id;
          st.textContent = 'تم تحديد أقرب مدينة: ' + best.name + ' (على بعد ~' + Math.round(bestD) + ' كم)';
          renderAll();
          addLog('تحديد الموقع عبر GPS → ' + best.name, 'ok');
        }
      }, function () {
        st.textContent = 'تعذّر الوصول للموقع. اختر المدينة يدوياً.';
        addLog('تعذّر تحديد الموقع عبر GPS', 'bad');
      }, { timeout: 10000, maximumAge: 60000 });
    });

    $('clearLogBtn').addEventListener('click', function () {
      logEntries = [];
      renderLog();
    });

    // التابات
    Array.prototype.forEach.call(document.querySelectorAll('.tab-btn'), function (btn) {
      btn.addEventListener('click', function () { showTab(btn.getAttribute('data-tab')); });
    });

    // المودال
    $('modalCloseBtn').addEventListener('click', closeModal);
    $('modalCancelBtn').addEventListener('click', closeModal);
    $('modalSaveBtn').addEventListener('click', saveModal);
    $('modalUseCustom').addEventListener('change', function () {
      $('modalCustomWrap').classList.toggle('hidden', !this.checked);
    });
    $('modalCustomRange').addEventListener('input', function () {
      $('modalCustomVal').textContent = durLabel(this.value);
    });
    $('modalOffsetRange').addEventListener('input', function () {
      var v = parseInt(this.value, 10);
      $('modalOffsetVal').textContent = (v > 0 ? '+' : '') + v;
    });

    // أزرار المحاكاة
    $('startFullSimBtn').addEventListener('click', startFullSim);
    $('skipToTakbeerBtn').addEventListener('click', function () { playTakbeerStage(false); });
    $('triggerSilentNowBtn').addEventListener('click', function () { startSilentStage(); });
    $('resetSimBtn').addEventListener('click', function () {
      stopSim();
      addLog('إيقاف / إعادة ضبط المحاكاة', 'warn');
    });
  }

  function silentModeLabel() {
    for (var i = 0; i < SILENT_MODES.length; i++) if (SILENT_MODES[i].id === state.silentMode) return SILENT_MODES[i].label;
    return '';
  }

  function chips(containerId, values, onPick) {
    var box = $(containerId);
    box.innerHTML = values.map(function (v) {
      return '<button type="button" data-v="' + v + '" class="px-2.5 py-1 rounded-full border border-[var(--border)] text-[11px] font-semibold">' + v + ' د</button>';
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { onPick(parseInt(b.getAttribute('data-v'), 10)); });
    });
  }

  function bindRange(id, apply, label, labelId) {
    var el = $(id);
    el.addEventListener('input', function () {
      var v = parseInt(el.value, 10);
      apply(v);
      $(labelId).textContent = label(v);
      syncRange();
      renderAll();
    });
  }

  function syncRange() {
    $('preAlertRange').value = state.preAlert;
    $('preAlertValue').textContent = durLabel(state.preAlert);
    $('globalSilentRange').value = state.silentDur;
    $('globalSilentValue').textContent = durLabel(state.silentDur);
    $('fridaySilentRange').value = state.fridayDur;
    $('fridaySilentValue').textContent = durLabel(state.fridayDur);
    $('takbeerCount').value = state.takbeerCount;
    $('takbeerCountVal').textContent = state.takbeerCount + ' مرات';
    $('methodSelect').value = state.method;
    $('citySelect').value = state.city;
    Array.prototype.forEach.call(document.querySelectorAll('.asr-btn'), function (b) {
      var on = b.getAttribute('data-asr') === state.asr;
      b.style.background = on ? 'var(--primary)' : 'var(--background)';
      b.style.color = on ? 'var(--primary-foreground)' : 'var(--foreground)';
      b.style.borderColor = on ? 'var(--primary)' : 'var(--border)';
    });
    Array.prototype.forEach.call(document.querySelectorAll('#silentModeRadios input'), function (r) {
      r.checked = (r.value === state.silentMode);
    });
    Array.prototype.forEach.call($('preAlertChips').querySelectorAll('button'), function (b) {
      var on = parseInt(b.getAttribute('data-v'), 10) === state.preAlert;
      b.style.background = on ? 'var(--primary)' : 'transparent';
      b.style.color = on ? 'var(--primary-foreground)' : 'var(--foreground)';
    });
    Array.prototype.forEach.call($('globalSilentChips').querySelectorAll('button'), function (b) {
      var on = parseInt(b.getAttribute('data-v'), 10) === state.silentDur;
      b.style.background = on ? 'var(--primary)' : 'transparent';
      b.style.color = on ? 'var(--primary-foreground)' : 'var(--foreground)';
    });
    $('fastSimToggle').checked = state.fastSim;
    $('autoRestoreToggle').checked = state.autoRestore;
    $('soundIcon').textContent = state.soundOn ? '🔊' : '🔇';
    $('soundLabel').textContent = state.soundOn ? 'الصوت مفعّل' : 'الصوت مكتوم';
  }

  /* ---------- الرسم ---------- */
  function renderAll() {
    syncRange();
    $('headerSubtitle').textContent = city().name + ' • ' + methodLabel();
    $('stagePreLabel').textContent = 'قبل ' + durLabel(state.preAlert);
    $('stageTakLabel').textContent = 'وقت الأذان (' + state.takbeerCount + '×)';
    $('stageSilentLabel').textContent = 'لمدة ' + state.silentDur + ' د (قابلة للتحديث)';
    $('nextPreAlertHint').textContent = 'التنبيه المسبق قبل ' + durLabel(state.preAlert);
    $('nextSilentHint').textContent = 'مدة الصامت: ' + durLabel(state.silentDur);
    $('fridayBadge').classList.toggle('hidden', !isFriday(new Date()));
    renderPrayers();
    renderNext();
    renderBanner();
    renderAdhanList();
    saveState();
  }

  function renderPrayers() {
    var now = new Date();
    var times = computeDay(now);
    var list = $('prayersList');
    list.innerHTML = PRAYERS.map(function (p) {
      var cfg = state.perPrayer[p.key];
      var t = times[p.key];
      var chipsHtml = '';
      if (cfg.preAlert) chipsHtml += chip('تنبيه ' + state.preAlert + 'د', 'var(--primary)');
      if (cfg.takbeer) chipsHtml += chip('تكبيرات ' + state.takbeerCount + '×', 'var(--gold)');
      if (cfg.autoSilent) chipsHtml += chip('صامت ' + silentDurationFor(p.key, now) + 'د', 'var(--muted-foreground)');
      if (cfg.offset) chipsHtml += chip((cfg.offset > 0 ? '+' : '') + cfg.offset + ' د', 'var(--danger)');
      var passed = t.getTime() <= now.getTime();
      return '<button type="button" data-prayer="' + p.key + '" class="w-full text-right flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-3 py-2.5 hover:opacity-90 transition' + (passed ? ' opacity-55' : '') + '">' +
        '<span class="min-w-0"><span class="block text-sm font-semibold">' + p.name + (p.key === 'dhuhr' && isFriday(now) ? ' <span class="text-[10px] font-semibold" style="color:var(--gold)">(الجمعة)</span>' : '') + '</span>' +
        '<span class="flex flex-wrap gap-1 mt-1">' + chipsHtml + '</span></span>' +
        '<span class="text-base font-bold tabular shrink-0">' + clock(t) + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('button[data-prayer]'), function (b) {
      b.addEventListener('click', function () { openModal(b.getAttribute('data-prayer')); });
    });
  }

  function chip(text, color) {
    return '<span class="text-[10px] px-1.5 py-0.5 rounded-full border" style="border-color:var(--border);color:' + color + '">' + text + '</span>';
  }

  function renderNext() {
    var now = new Date();
    var nx = nextPrayerInfo(now);
    var isJumuah = isFriday(now) && nx.key === 'dhuhr';
    $('nextPrayerName').textContent = nx.name + (isJumuah ? ' — الجمعة' : '');
    $('nextPrayerClock').textContent = clock(nx.at);
    $('todayDateLabel').textContent = dateLabel(now);
    $('nextPrayerCountdown').textContent = hms(nx.at.getTime() - now.getTime());
    $('nextSilentHint').textContent = 'مدة الصامت: ' + durLabel(silentDurationFor(nx.key, now));
  }

  /* ---------- صوت الأذان ---------- */
  var adhanAudio = null;
  var customUrl = '';
  var playingId = null;

  function adhanById(id) {
    for (var i = 0; i < ADHANS.length; i++) if (ADHANS[i].id === id) return ADHANS[i];
    return null;
  }

  function adhanSrc(id) {
    if (id === 'custom') return customUrl;
    var a = adhanById(id);
    return a ? a.src : '';
  }

  function adhanName(id) {
    if (id === 'custom') return state.customName || 'ملف من الموبايل';
    var a = adhanById(id);
    return a ? a.name : '';
  }

  function adhanRow(id, name, meta, selected) {
    var playLabel = (playingId === id) ? '⏸' : '▶';
    return '<div data-adhan="' + id + '" class="flex items-center gap-2 rounded-xl border px-2.5 py-2 cursor-pointer ' +
      (selected ? 'border-[var(--primary)]' : 'border-[var(--border)]') + '">' +
      '<button type="button" data-play="' + id + '" class="w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center text-sm shrink-0">' + playLabel + '</button>' +
      '<div class="min-w-0 flex-1"><div class="text-sm font-semibold truncate">' + name + '</div>' +
      '<div class="text-[10px] text-[var(--muted-foreground)] truncate">' + meta + '</div></div>' +
      (selected ? '<span class="text-base font-bold shrink-0" style="color:var(--primary)">✓</span>' : '') +
      '</div>';
  }

  function renderAdhanList() {
    var box = $('adhanList');
    if (!box) return;
    var rows = ADHANS.map(function (a) {
      return adhanRow(a.id, a.name, (a.license ? a.license + ' · ' : '') + a.dur, a.id === state.adhan);
    }).join('');
    var customMeta = customUrl
      ? (state.customName || 'ملف من الموبايل') + ' · محمّل'
      : (state.customName ? state.customName + ' — اختاره تاني' : 'mp3 من الموبايل');
    rows += adhanRow('custom', 'ملف من الموبايل', customMeta, state.adhan === 'custom');
    box.innerHTML = rows;
    Array.prototype.forEach.call(box.querySelectorAll('[data-play]'), function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        playAdhanPreview(b.getAttribute('data-play'));
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-adhan]'), function (row) {
      row.addEventListener('click', function () { pickAdhan(row.getAttribute('data-adhan')); });
    });
  }

  function pickAdhan(id) {
    if (id === 'custom' && !customUrl) { $('adhanFile').click(); return; }
    state.adhan = id;
    addLog('تم اختيار صوت الأذان: ' + adhanName(id), 'ok');
    renderAdhanList();
    saveState();
  }

  function playAdhanPreview(id) {
    var src = adhanSrc(id);
    if (!src) { $('adhanFile').click(); return; }
    if (!adhanAudio) {
      adhanAudio = new Audio();
      adhanAudio.addEventListener('ended', function () { playingId = null; renderAdhanList(); });
    }
    if (playingId === id) {
      adhanAudio.pause();
      try { adhanAudio.currentTime = 0; } catch (e) { }
      playingId = null;
      renderAdhanList();
      return;
    }
    try {
      adhanAudio.pause();
      adhanAudio.src = src;
      playingId = id;
      var pr = adhanAudio.play();
      if (pr && pr.catch) pr.catch(function () { playingId = null; renderAdhanList(); });
      addLog('تجربة سماع الأذان: ' + adhanName(id), 'info');
    } catch (e) { playingId = null; }
    renderAdhanList();
  }

  function stopAdhanPreview() {
    if (adhanAudio && playingId) {
      try { adhanAudio.pause(); adhanAudio.currentTime = 0; } catch (e) { }
      playingId = null;
    }
  }

  /* ---------- المودال ---------- */
  function openModal(prayerKey) {
    modalPrayer = prayerKey;
    var cfg = state.perPrayer[prayerKey];
    modalDraft = {
      preAlert: cfg.preAlert, takbeer: cfg.takbeer, autoSilent: cfg.autoSilent,
      useCustom: cfg.useCustom, customDur: cfg.customDur, offset: cfg.offset
    };
    var name = 'إعدادات الصلاة';
    PRAYERS.forEach(function (p) { if (p.key === prayerKey) name = 'إعدادات صلاة ' + p.name; });
    $('modalTitle').textContent = name;
    $('modalPreAlert').checked = cfg.preAlert;
    $('modalTakbeer').checked = cfg.takbeer;
    $('modalAutoSilent').checked = cfg.autoSilent;
    $('modalUseCustom').checked = cfg.useCustom;
    $('modalCustomWrap').classList.toggle('hidden', !cfg.useCustom);
    $('modalCustomRange').value = cfg.customDur;
    $('modalCustomVal').textContent = durLabel(cfg.customDur);
    $('modalOffsetRange').value = cfg.offset;
    $('modalOffsetVal').textContent = (cfg.offset > 0 ? '+' : '') + cfg.offset;
    $('prayerModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('prayerModal').classList.add('hidden');
    document.body.style.overflow = '';
    modalPrayer = null;
    modalDraft = null;
  }

  function saveModal() {
    if (!modalPrayer) return;
    var cfg = state.perPrayer[modalPrayer];
    cfg.preAlert = $('modalPreAlert').checked;
    cfg.takbeer = $('modalTakbeer').checked;
    cfg.autoSilent = $('modalAutoSilent').checked;
    cfg.useCustom = $('modalUseCustom').checked;
    cfg.customDur = parseInt($('modalCustomRange').value, 10);
    cfg.offset = parseInt($('modalOffsetRange').value, 10);
    var name = '';
    PRAYERS.forEach(function (p) { if (p.key === modalPrayer) name = p.name; });
    addLog('حفظ إعدادات صلاة ' + name + ' (تعديل الوقت ' + (cfg.offset > 0 ? '+' : '') + cfg.offset + ' د)', 'ok');
    closeModal();
    renderAll();
  }

  /* ---------- التابات ---------- */
  function showTab(name) {
    if (name !== 'settings') stopAdhanPreview();
    ['home', 'settings', 'log'].forEach(function (t) {
      var sec = $('tab-' + t);
      if (sec) sec.classList.toggle('hidden', t !== name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tab-btn'), function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-tab') === name ? 'true' : 'false');
    });
    if (name === 'log') renderLog();
  }

  /* ---------- الصوت ---------- */
  var audioCtx = null;
  function ensureAudio() {
    if (audioCtx) return audioCtx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { try { audioCtx = new AC(); } catch (e) { audioCtx = null; } }
    return audioCtx;
  }
  function chime(freq, startDelay, dur, vol) {
    var ctx = ensureAudio();
    if (!ctx || !state.soundOn) return;
    if (ctx.state === 'suspended') ctx.resume();
    var t0 = ctx.currentTime + (startDelay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.16, t0 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + (dur || 1.1));
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + (dur || 1.1) + 0.05);
  }
  function preAlertSound() {
    if (!state.soundOn) return;
    chime(880, 0, 0.9, 0.13);
    chime(1174, 0.35, 1.0, 0.11);
  }
  function speakTakbeer() {
    if (!state.soundOn) return;
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance('الله أكبر');
        u.lang = 'ar-SA';
        u.rate = 0.85;
        u.pitch = 0.95;
        u.volume = 1;
        window.speechSynthesis.speak(u);
        return;
      } catch (e) { /* fallback below */ }
    }
    chime(523, 0, 1.0, 0.14);
    chime(659, 0.12, 1.0, 0.10);
  }
  function stopSound() {
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    stopAdhanPreview();
  }

  /* ---------- محاكاة الدورة ---------- */
  function clearTimers() {
    if (sim.timer) { clearInterval(sim.timer); sim.timer = null; }
    if (sim.tick) { clearTimeout(sim.tick); sim.tick = null; }
  }
  function stopSim() {
    clearTimers();
    stopSound();
    sim.stage = 'idle';
    sim.remaining = 0;
    sim.total = 0;
    renderBanner();
    renderDeviceBadge();
  }

  function startFullSim() {
    stopSim();
    var now = new Date();
    var nx = nextPrayerInfo(now);
    sim.stage = 'prealert';
    sim.total = 6;
    sim.remaining = 6;
    addLog('بدأت المحاكاة الكاملة لصلاة ' + nx.name, 'ok');
    addLog('تنبيه مسبق: باقي ' + durLabel(state.preAlert) + ' على أذان ' + nx.name, 'warn');
    preAlertSound();
    renderBanner();
    sim.timer = setInterval(function () {
      sim.remaining -= 1;
      if (sim.remaining <= 0) {
        clearTimers();
        playTakbeerStage(true);
        return;
      }
      renderBanner();
    }, 1000);
  }

  function playTakbeerStage(continueToSilent) {
    stopSim();
    var now = new Date();
    var nx = nextPrayerInfo(now);
    var count = state.takbeerCount;
    sim.stage = 'takbeer';
    sim.total = count;
    sim.remaining = count;
    sim.takbeerLeft = count;
    sim.continueToSilent = !!continueToSilent;
    addLog('وقت الأذان — نطق التكبيرات (' + count + '×)', 'ok');
    speakTakbeer();
    renderBanner();
    renderDeviceBadge();
    sim.timer = setInterval(function () {
      sim.takbeerLeft -= 1;
      sim.remaining = sim.takbeerLeft;
      if (sim.takbeerLeft <= 0) {
        clearTimers();
        if (sim.continueToSilent) startSilentStage();
        else { stopSim(); addLog('انتهت التكبيرات', 'info'); }
        return;
      }
      speakTakbeer();
      renderBanner();
    }, 2200);
  }

  function startSilentStage() {
    clearTimers();
    stopSound();
    var now = new Date();
    var nx = nextPrayerInfo(now);
    var minutes = silentDurationFor(nx.key, now);
    var fast = state.fastSim;
    var totalSec = fast ? minutes : minutes * 60;
    sim.stage = 'silent';
    sim.total = totalSec;
    sim.remaining = totalSec;
    addLog('تفعيل الوضع الصامت (' + silentModeLabel() + ') لمدة ' + durLabel(minutes) + (fast ? ' — تسريع: 1 ثانية = 1 دقيقة' : ''), 'warn');
    renderBanner();
    renderDeviceBadge();
    var last = Date.now();
    sim.timer = setInterval(function () {
      var t = Date.now();
      var dt = (t - last) / 1000;
      last = t;
      sim.remaining -= dt;
      if (sim.remaining <= 0) {
        clearTimers();
        sim.remaining = 0;
        if (state.autoRestore) {
          sim.stage = 'restored';
          sim.total = 4;
          sim.remaining = 4;
          addLog('إعادة الرنين تلقائياً — عاد الهاتف لوضعه السابق', 'ok');
          renderBanner();
          renderDeviceBadge();
          sim.timer = setInterval(function () {
            sim.remaining -= 1;
            if (sim.remaining <= 0) { stopSim(); }
            else renderBanner();
          }, 1000);
        } else {
          addLog('انتهت مدة الصامت — إعادة الرنين التلقائي موقوفة، الهاتف ما زال صامتاً', 'bad');
          sim.stage = 'silent_hold';
          renderBanner();
          renderDeviceBadge();
        }
        return;
      }
      renderBanner();
    }, 200);
  }

  /* ---------- البانر الحي ---------- */
  function renderBanner() {
    var b = $('liveBanner');
    if (sim.stage === 'idle') { b.classList.add('hidden'); b.innerHTML = ''; return; }
    b.classList.remove('hidden');
    var now = new Date();
    var nx = nextPrayerInfo(now);
    var html = '';
    if (sim.stage === 'prealert') {
      html = '<div class="flex items-start gap-3">' +
        '<div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 pulse-ring" style="background:rgba(184,138,68,0.16);color:var(--gold)">⏰</div>' +
        '<div class="min-w-0 flex-1"><div class="text-sm font-bold">تنبيه مسبق — صلاة ' + nx.name + '</div>' +
        '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">باقي ' + durLabel(state.preAlert) + ' على الأذان، الهاتف في وضعه الطبيعي.</div></div>' +
        '<div class="text-sm font-bold tabular shrink-0" style="color:var(--gold)">' + ms(sim.remaining * 1000) + '</div></div>';
    } else if (sim.stage === 'takbeer') {
      html = '<div class="flex items-start gap-3">' +
        '<div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:rgba(14,107,88,0.14);color:var(--primary)">' +
        '<div class="flex items-end gap-0.5 h-5">' +
        '<span class="wave-bar w-1 rounded-sm" style="background:var(--primary);height:100%;animation-delay:0s"></span>' +
        '<span class="wave-bar w-1 rounded-sm" style="background:var(--primary);height:100%;animation-delay:.15s"></span>' +
        '<span class="wave-bar w-1 rounded-sm" style="background:var(--primary);height:100%;animation-delay:.3s"></span>' +
        '<span class="wave-bar w-1 rounded-sm" style="background:var(--primary);height:100%;animation-delay:.45s"></span>' +
        '</div></div>' +
        '<div class="min-w-0 flex-1"><div class="text-sm font-bold">وقت الأذان — نطق التكبيرات</div>' +
        '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">' + (state.soundOn ? 'يتم نطق «الله أكبر» بصوت مسموع' : 'الصوت مكتوم — التكبيرات بالعرض فقط') + '</div></div>' +
        '<div class="text-sm font-bold shrink-0" style="color:var(--primary)">' + sim.takbeerLeft + ' من ' + state.takbeerCount + '</div></div>';
    } else if (sim.stage === 'silent' || sim.stage === 'silent_hold') {
      var pct = sim.total ? Math.max(0, Math.min(100, (1 - sim.remaining / sim.total) * 100)) : 100;
      html = '<div class="space-y-2">' +
        '<div class="flex items-start gap-3">' +
        '<div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style="background:rgba(18,33,29,0.10);color:var(--foreground)">🔇</div>' +
        '<div class="min-w-0 flex-1"><div class="text-sm font-bold">الوضع الصامت مفعّل</div>' +
        '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">' + silentModeLabel() + ' — ' + (sim.stage === 'silent_hold' ? 'انتهت المدة وإعادة الرنين موقوفة' : 'سيُعاد الرنين تلقائياً بعد انتهاء المدة') + '</div></div>' +
        '<div class="text-sm font-bold tabular shrink-0">' + ms(sim.remaining * 1000) + '</div></div>' +
        '<div class="h-1.5 rounded-full overflow-hidden" style="background:var(--border)"><div style="width:' + pct + '%;height:100%;background:var(--primary);transition:width .2s linear"></div></div>' +
        '<div class="flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">' +
        '<span>' + (state.fastSim ? 'تسريع: 1 ثانية = 1 دقيقة' : 'الوقت الحقيقي') + '</span>' +
        '<span>' + (state.autoRestore ? 'إعادة الرنين تلقائياً: مفعّلة' : 'إعادة الرنين: موقوفة') + '</span></div></div>';
    } else if (sim.stage === 'restored') {
      html = '<div class="flex items-start gap-3">' +
        '<div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style="background:rgba(14,107,88,0.14);color:var(--primary)">🔔</div>' +
        '<div class="min-w-0 flex-1"><div class="text-sm font-bold">تمت إعادة الرنين تلقائياً</div>' +
        '<div class="text-xs text-[var(--muted-foreground)] mt-0.5">عاد الهاتف إلى وضعه السابق قبل الصامت.</div></div>' +
        '<div class="text-sm font-bold tabular shrink-0" style="color:var(--primary)">✓</div></div>';
    }
    b.innerHTML = html;
  }

  function renderDeviceBadge() {
    var silent = (sim.stage === 'silent' || sim.stage === 'silent_hold');
    $('deviceStateText').textContent = silent ? 'الوضع الصامت' : 'وضع الرنين العادي';
    $('deviceStateDot').style.background = silent ? 'var(--gold)' : 'var(--success)';
    $('deviceStateBadge').style.background = silent ? 'rgba(184,138,68,0.14)' : 'rgba(14,107,88,0.12)';
  }

  /* ---------- الإقلاع ---------- */
  function init() {
    loadState();
    buildStatic();
    renderAll();
    renderDeviceBadge();
    renderLog();
    setInterval(function () {
      renderNext();
      if (sim.stage === 'idle') renderPrayers();
    }, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
