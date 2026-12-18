/* ===== Amaan site ===== */
(function () {
  'use strict';

  var REPO = 'mhmd-ragab/amaan';
  var BRANCH = 'main';
  var WA_NUMBER = '201120020888';
  var WA_MESSAGE = 'أنا مهتم بالكاميرات';
  var WA_FOOTER = 'الأسعار تقريبية ومش نهائية، وبتتغير حسب سعر السوق وقت التركيب.';
  var leadEndpoint = '';
  var leadAccessKey = '';
  var leadSubject = 'ليد جديد من موقع أمان';

  function waLink(text, number) {
    return 'https://wa.me/' + (number || WA_NUMBER) + '?text=' + encodeURIComponent(text || WA_MESSAGE);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getJSON(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error(path + ': ' + res.status);
      return res.json();
    });
  }

  /* ---------- navigation ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    mainNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- reveal on scroll ---------- */
  var observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  }
  function watchReveal() {
    if (!observer) return;
    var targets = document.querySelectorAll(
      '.section-head, .card, .shot, .product, .band-item, .contact-info, .contact-map, .calc-form, .calc-result, .brand-list'
    );
    Array.prototype.forEach.call(targets, function (el) {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        observer.observe(el);
      }
    });
    /* safety net: never leave content hidden */
    window.setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.reveal:not(.in)'), function (el) {
        el.classList.add('in');
      });
    }, 2500);
  }
  watchReveal();

  /* ---------- icons ---------- */
  var ICONS = {
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm15 3 5-3v10l-5-3v-4zM5 11h5v2H5v-2z"/></svg>',
    fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2s6 4.5 6 10a6 6 0 0 1-12 0C6 6.5 12 2 12 2zm0 6a2.5 2.5 0 0 0-2.5 2.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5A2.5 2.5 0 0 0 12 8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm0 4.2 4 1.5V11c0 3.2-1.8 6.2-4 7.3-2.2-1.1-4-4.1-4-7.3V7.7l4-1.5z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg>'
  };
  function icon(name) {
    return ICONS[name] || ICONS.camera;
  }

  /* ---------- renderers ---------- */
  function renderServices(items) {
    var grid = document.getElementById('servicesGrid');
    if (!grid || !Array.isArray(items) || !items.length) return;
    grid.innerHTML = items.map(function (item) {
      return '<article class="card">' +
        '<div class="icon-box">' + icon(item.icon) + '</div>' +
        '<h3>' + esc(item.title) + '</h3>' +
        '<p>' + esc(item.text) + '</p>' +
        '</article>';
    }).join('');
  }

  function renderGallery(items) {
    var grid = document.getElementById('galleryGrid');
    if (!grid || !Array.isArray(items) || !items.length) return;
    grid.innerHTML = items.map(function (item) {
      return '<figure class="shot">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.alt || item.caption || '') + '" loading="lazy" />' +
        '<figcaption>' + esc(item.caption || '') + '</figcaption>' +
        '</figure>';
    }).join('');
  }

  function renderProducts(items) {
    var grid = document.getElementById('productsGrid');
    if (!grid || !Array.isArray(items) || !items.length) return;
    grid.innerHTML = items.map(function (item) {
      return '<article class="product">' +
        '<div class="product-media"><img src="' + esc(item.image) + '" alt="' + esc(item.alt || item.title || '') + '" loading="lazy" /></div>' +
        '<div class="product-body">' +
          (item.brand ? '<span class="tag">' + esc(item.brand) + '</span>' : '') +
          '<h3>' + esc(item.title) + '</h3>' +
          '<p>' + esc(item.text) + '</p>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  function renderBrands(items) {
    var list = document.getElementById('brandList');
    if (!list || !Array.isArray(items) || !items.length) return;
    list.innerHTML = items.map(function (name) {
      return '<li>' + esc(name) + '</li>';
    }).join('');
  }

  function renderSite(site) {
    if (!site) return;
    if (site.leadEndpoint) leadEndpoint = site.leadEndpoint;
    if (site.leadAccessKey) leadAccessKey = site.leadAccessKey;
    if (site.leadSubject) leadSubject = site.leadSubject;
    var title = document.getElementById('heroTitle');
    if (title && site.heroTitle) title.textContent = site.heroTitle;
    var lead = document.getElementById('heroLead');
    if (lead && site.heroLead) lead.textContent = site.heroLead;
    var address = document.getElementById('cAddress');
    if (address && site.address) address.textContent = site.address;
    var hoursEl = document.getElementById('cHours');
    if (hoursEl && site.hours) hoursEl.textContent = site.hours;

    var phones = Array.isArray(site.phones) ? site.phones : [];
    if (phones.length) {
      var cPhones = document.getElementById('cPhones');
      if (cPhones) {
        cPhones.innerHTML = phones.map(function (p) {
          return '<a href="tel:' + esc(p.tel) + '" dir="ltr">' + esc(p.label) + '</a>';
        }).join('');
      }
      var fPhones = document.getElementById('fPhones');
      if (fPhones) {
        fPhones.innerHTML = phones.map(function (p) {
          return '<li><a href="tel:' + esc(p.tel) + '" dir="ltr">' + esc(p.label) + '</a></li>';
        }).join('');
      }
      var headerPhone = document.getElementById('headerPhone');
      if (headerPhone && phones[0]) {
        headerPhone.href = 'tel:' + phones[0].tel;
        var label = headerPhone.querySelector('span');
        if (label) label.textContent = phones[0].label;
      }
    }
    if (site.whatsapp) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href^="https://wa.me/"]'), function (a) {
        a.href = waLink(site.whatsappMessage || WA_MESSAGE, site.whatsapp);
      });
    }
  }

  /* ---------- calculator ---------- */
  var form = document.getElementById('calcForm');
  var prices = null;

  function num(value) {
    var n = typeof value === 'number' ? value : parseFloat(value);
    return isFinite(n) ? n : 0;
  }

  function fmt(n) {
    var currency = (prices && prices.currency) || 'ج.م';
    return Math.round(n).toLocaleString('en-US') + ' ' + currency;
  }

  function selectedText(select) {
    return select && select.options[select.selectedIndex] ? select.options[select.selectedIndex].text : '';
  }

  /* hide options that have no price in the config */
  function pruneSelect(select, priceOf, keepZero) {
    if (!select) return;
    Array.prototype.forEach.call(select.options, function (opt) {
      var hide = priceOf(opt.value) <= 0 && !(keepZero && opt.value === '0');
      opt.hidden = hide;
      opt.disabled = hide;
    });
    var current = select.options[select.selectedIndex];
    if (current && current.hidden) {
      var firstVisible = Array.prototype.filter.call(select.options, function (o) { return !o.hidden; })[0];
      if (firstVisible) select.value = firstVisible.value;
    }
  }

  function applyPriceOptions() {
    if (!prices) return;
    pruneSelect(form.disk, function (value) {
      return num((prices.disks || {})[value]);
    }, true);
    pruneSelect(form.screenSize, function (value) {
      return num((prices.screens || {})[value]);
    }, false);
  }

  function calc() {
    if (!form) return;

    var cameras = parseInt(form.cameras.value, 10) || 0;
    var recorderType = form.recorderType.value;
    var channels = form.channels.value;
    var onRecorder = parseInt(form.camerasOnRecorder.value, 10) || 0;
    var meters = parseInt(form.cableMeters.value, 10) || 0;
    var disk = form.disk.value;
    var hasScreen = form.hasScreen ? form.hasScreen.value : 'no';
    var screenSize = form.screenSize ? form.screenSize.value : '17';

    var lines = [];
    var total = 0;

    if (prices) {
      /* package price: 4-camera package, plus the per-camera step beyond it */
      var pkgTable = prices.packages || {};
      var step = num(prices.perExtraCamera);
      var base;
      if (pkgTable[String(cameras)] !== undefined) {
        /* سعر باكدج جاهز لعدد الكاميرات ده */
        base = num(pkgTable[String(cameras)]);
      } else {
        /* أي عدد تاني: باكدج 4 + فرق الكاميرات */
        base = num(pkgTable['4']) + (cameras - 4) * step;
        if (base < 0) base = 0;
      }

      var installPer = num(prices.installationPerCamera);
      var cablePerM = num(prices.cablePerMeter);
      var connPer = num(prices.connectorsPerCamera);
      var installation = cameras * installPer;
      var cabling = meters * cablePerM + cameras * connPer;
      var inclusive = prices.installationAndCableIncludedInPackage !== false;

      if (form.cableMeters) {
        var cableRow = form.cableMeters.closest('.field');
        if (cableRow) cableRow.hidden = inclusive;
      }

      if (inclusive) {
        var equipment = base - installation - cabling;
        if (equipment < 0) equipment = 0;
        lines.push({ label: 'أجهزة (كاميرات + مسجل) — ' + cameras + ' كاميرا', amount: equipment });
        if (installation > 0) lines.push({ label: 'مصنعية تركيب (تقديري، داخل الباكدج)', amount: installation });
        if (cabling > 0) lines.push({ label: 'كابل ووصلات (تقديري، داخل الباكدج)', amount: cabling });
        total = base;
      } else {
        lines.push({ label: 'باكدج الأجهزة — ' + cameras + ' كاميرا', amount: base });
        if (installation > 0) lines.push({ label: 'مصنعية تركيب (تقديري)', amount: installation });
        if (cabling > 0) lines.push({ label: 'كابل ووصلات (تقديري)', amount: cabling });
        total = base + installation + cabling;
      }

      var diskTable = prices.disks || {};
      var includedDisk = prices.diskIncludedSize || '500GB';
      var diskPrice = num(diskTable[disk]);
      if (disk && disk === includedDisk) {
        /* الهارد الافتراضي داخل سعر الباكدج */
      } else {
        var diskDeduction = num(prices.diskIncludedDeduction);
        var diskAdd = diskPrice - diskDeduction;
        if (diskAdd !== 0) {
          lines.push({ label: 'هارد ' + selectedText(form.disk) + (diskDeduction > 0 ? ' (بدل الهارد الداخل)' : ''), amount: diskAdd });
          total += diskAdd;
        }
      }

      var screenIncluded = num(prices.screenIncludedPrice);
      var screenPrice = num((prices.screens || {})[screenSize]);
      if (hasScreen === 'yes') {
        if (screenIncluded > 0) {
          lines.push({ label: 'خصم شاشة (عندك شاشة)', amount: -screenIncluded });
          total -= screenIncluded;
        }
      } else if (screenPrice > 0) {
        var diff = screenPrice - screenIncluded;
        if (diff !== 0) {
          lines.push({
            label: 'شاشة ' + selectedText(form.screenSize) + (screenIncluded > 0 ? ' (بدل الشاشة الداخلة)' : ''),
            amount: diff
          });
          total += diff;
        }
      }
    }

    var linesEl = document.getElementById('calcLines');
    if (linesEl) {
      linesEl.innerHTML = lines.length
        ? lines.map(function (line) {
            var negative = line.amount < 0;
            return '<li><span>' + esc(line.label) + '</span><b' + (negative ? ' class="is-negative"' : '') + '>' +
              esc((negative ? '− ' : '') + fmt(Math.abs(line.amount))) + '</b></li>';
          }).join('')
        : '<li class="calc-empty">اختار المكونات وهنحسبلك التقدير.</li>';
    }

    var totalEl = document.getElementById('calcTotal');
    if (totalEl) totalEl.textContent = total > 0 ? fmt(total) : '—';

    var warn = document.getElementById('calcWarn');
    if (warn) {
      if (onRecorder > parseInt(channels, 10)) {
        warn.hidden = false;
        warn.textContent = 'عدد الكاميرات على المسجل أكبر من عدد قنواته — هتحتاج مسجل بقنوات أكتر.';
      } else {
        warn.hidden = true;
      }
    }

    if (form.screenSize) {
      var screenRow = form.screenSize.closest('.field');
      if (screenRow) screenRow.hidden = hasScreen === 'yes';
    }

    var updated = document.getElementById('calcUpdated');
    if (updated && prices && prices.updated) {
      updated.textContent = 'آخر تحديث للأسعار: ' + prices.updated + '.';
    }

    var send = document.getElementById('calcSend');
    if (send) {
      var msg = [
        WA_MESSAGE,
        'عدد الكاميرات: ' + cameras,
        'نوع المسجل: ' + recorderType,
        'قنوات المسجل: ' + channels,
        'كاميرات على المسجل: ' + onRecorder,
        'طول الكابل والوصلات: ' + meters + ' متر',
        'الهارد: ' + selectedText(form.disk),
        'الشاشة: ' + (hasScreen === 'yes' ? 'عندي شاشة' : 'محتاج شاشة ' + selectedText(form.screenSize))
      ];
      if (total > 0) msg.push('التقدير المبدئي: ' + fmt(total));
      msg.push(WA_FOOTER);
      send.href = waLink(msg.join('\n'));
    }
  }

  /* pick the closest matching option: exact first, then the next size up */
  function pickOption(select, n) {
    if (!select) return null;
    var opts = Array.prototype.filter.call(select.options, function (o) { return !o.disabled; });
    var exact = null, bigger = null, last = null;
    opts.forEach(function (o) {
      var v = parseInt(o.value, 10);
      if (!isFinite(v)) return;
      last = o;
      if (v === n && !exact) exact = o;
      if (v > n && !bigger) bigger = o;
    });
    return exact || bigger || last;
  }

  if (form && form.cameras) {
    form.cameras.addEventListener('change', function () {
      var n = parseInt(form.cameras.value, 10) || 0;
      var channels = pickOption(form.channels, n);
      if (channels) form.channels.value = channels.value;
      var onRecorder = pickOption(form.camerasOnRecorder, n);
      if (onRecorder) form.camerasOnRecorder.value = onRecorder.value;
      calc();
    });
  }

  if (form) {
    form.addEventListener('change', calc);
    form.addEventListener('input', calc);
    calc();
    getJSON('data/prices.json').then(function (data) {
      prices = data;
      applyPriceOptions();
      calc();
    }).catch(function () { /* keep the safe default */ });
  }

  /* ---------- lead form ---------- */
  var leadForm = document.getElementById('leadForm');
  if (leadForm) {
    var leadMsg = document.getElementById('leadMsg');
    var leadSubmit = document.getElementById('leadSubmit');
    var leadName = document.getElementById('leadName');
    var leadPhone = document.getElementById('leadPhone');
    var leadArea = document.getElementById('leadArea');
    var leadNeed = document.getElementById('leadNeed');
    var leadNote = document.getElementById('leadNote');

    var showLeadMsg = function (text, ok) {
      if (!leadMsg) return;
      leadMsg.textContent = text;
      leadMsg.className = 'lead-msg ' + (ok ? 'ok' : 'err');
      leadMsg.hidden = false;
    };

    var leadWhatsApp = function (data) {
      var lines = [
        'طلب معاينة من الموقع',
        'الاسم: ' + data.name,
        'الموبايل: ' + data.phone,
        'المنطقة: ' + data.area,
        'محتاج: ' + data.need
      ];
      if (data.note) lines.push('ملاحظات: ' + data.note);
      return waLink(lines.join('\n'));
    };

    leadForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = (leadName.value || '').trim();
      var phone = (leadPhone.value || '').trim();
      var digits = phone.replace(/[^\d]/g, '');
      if (digits.indexOf('20') === 0) digits = '0' + digits.slice(2);

      if (name.length < 2) {
        showLeadMsg('اكتب اسمك الأول.', false);
        leadName.focus();
        return;
      }
      if (!/^01[0125]\d{8}$/.test(digits)) {
        showLeadMsg('رقم الموبايل مش مظبوط — اكتبه زي 01xxxxxxxxx.', false);
        leadPhone.focus();
        return;
      }

      var data = {
        name: name,
        phone: digits,
        area: leadArea.value,
        need: leadNeed.value,
        note: (leadNote.value || '').trim(),
        page: window.location.href,
        ts: new Date().toISOString()
      };

      if (!leadEndpoint) {
        window.open(leadWhatsApp(data), '_blank', 'noopener');
        showLeadMsg('فتحنا واتساب وعليها بياناتك — ابعت الرسالة وهنرد عليك.', true);
        return;
      }

      if (leadSubmit) {
        leadSubmit.disabled = true;
        leadSubmit.textContent = 'بنبعت...';
      }
      var payload = {
        access_key: leadAccessKey,
        subject: leadSubject,
        from_name: 'موقع أمان — فرع العياط',
        name: data.name,
        phone: data.phone,
        area: data.area,
        need: data.need,
        note: data.note,
        page: data.page,
        time: data.ts,
        botcheck: false
      };

      fetch(leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return {}; });
      }).then(function (out) {
        if (!out || out.success !== true) throw new Error('send failed');
        leadForm.reset();
        showLeadMsg('وصلنا طلبك، هنكلمك في أقرب وقت.', true);
      }).catch(function () {
        window.open(leadWhatsApp(data), '_blank', 'noopener');
        showLeadMsg('حصلت مشكلة في الإرسال، فتحنا واتساب بدلًا منها — ابعت الرسالة.', false);
      }).then(function () {
        if (leadSubmit) {
          leadSubmit.disabled = false;
          leadSubmit.textContent = 'ابعت الطلب';
        }
      });
    });
  }

  /* ---------- content from GitHub-managed files ---------- */
  getJSON('data/site.json').then(renderSite).catch(function () {});
  getJSON('data/services.json').then(renderServices).catch(function () {});
  getJSON('data/gallery.json').then(renderGallery).catch(function () {});
  getJSON('data/products.json').then(renderProducts).catch(function () {});
  getJSON('data/brands.json').then(renderBrands).catch(function () {});

  /* ---------- edit links (open the site with ?admin=1) ---------- */
  function editLinks() {
    if (!/[?&]admin=1/.test(window.location.search)) return;
    var sections = [
      ['services', 'data/services.json', 'الخدمات'],
      ['work', 'data/gallery.json', 'الصور'],
      ['calculator', 'data/prices.json', 'الأسعار'],
      ['products', 'data/products.json', 'الأجهزة'],
      ['brands', 'data/brands.json', 'الماركات'],
      ['contact', 'data/site.json', 'بيانات التواصل']
    ];
    sections.forEach(function (item) {
      var section = document.getElementById(item[0]);
      if (!section) return;
      var host = section.querySelector('.section-head') || section;
      var link = document.createElement('a');
      link.className = 'edit-link';
      link.href = 'https://github.com/' + REPO + '/edit/' + BRANCH + '/' + item[1];
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = '✎ تعديل ' + item[2];
      host.appendChild(link);
    });
  }
  editLinks();

  /* ---------- header shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.style.boxShadow = window.scrollY > 8 ? '0 10px 30px -22px rgba(9,30,66,.7)' : 'none';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
