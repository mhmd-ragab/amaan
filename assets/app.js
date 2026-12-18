/* ===== Amaan site ===== */
(function () {
  'use strict';

  var REPO = 'mhmd-ragab/amaan';
  var BRANCH = 'main';
  var WA_NUMBER = '201120020888';
  var WA_MESSAGE = 'أنا مهتم بالكاميرات';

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
    var title = document.getElementById('heroTitle');
    if (title && site.heroTitle) title.textContent = site.heroTitle;
    var lead = document.getElementById('heroLead');
    if (lead && site.heroLead) lead.textContent = site.heroLead;
    var address = document.getElementById('cAddress');
    if (address && site.address) address.textContent = site.address;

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
    return isFinite(n) && n > 0 ? n : 0;
  }

  function fmt(n) {
    var currency = (prices && prices.currency) || 'ج.م';
    return n.toLocaleString('en-US') + ' ' + currency;
  }

  function selectedText(select) {
    return select && select.options[select.selectedIndex] ? select.options[select.selectedIndex].text : '';
  }

  function calc() {
    if (!form) return;
    var cameras = parseInt(form.cameras.value, 10) || 0;
    var recorderType = form.recorderType.value;
    var channels = form.channels.value;
    var onRecorder = parseInt(form.camerasOnRecorder.value, 10) || 0;
    var meters = parseInt(form.cableMeters.value, 10) || 0;
    var disk = form.disk.value;

    var lines = [];
    var total = 0;

    function add(label, amount) {
      if (amount > 0) {
        lines.push({ label: label, amount: amount });
        total += amount;
      }
    }

    if (prices) {
      var perCamera = num(prices.pricePerCamera);
      if (cameras && perCamera) add('كاميرات (' + cameras + ' × ' + fmt(perCamera) + ')', cameras * perCamera);

      var recorders = prices.recorders || {};
      var recorderPrice = recorders[recorderType] ? num(recorders[recorderType][channels]) : 0;
      if (recorderPrice) add('مسجل ' + recorderType + ' — ' + selectedText(form.channels), recorderPrice);

      var perMeter = num(prices.cablePerMeter);
      if (meters && perMeter) add('كابل ووصلات (' + meters + ' متر)', meters * perMeter);

      var perConnector = num(prices.connectorsPerCamera);
      if (cameras && perConnector) add('وصلات (' + cameras + ' كاميرا)', cameras * perConnector);

      var disks = prices.disks || {};
      var diskPrice = num(disks[disk]);
      if (diskPrice) add('هارد ' + selectedText(form.disk), diskPrice);

      var perInstall = num(prices.installationPerCamera);
      if (cameras && perInstall) add('تركيب وضبط (' + cameras + ' كاميرا)', cameras * perInstall);
    }

    var linesEl = document.getElementById('calcLines');
    if (linesEl) {
      linesEl.innerHTML = lines.length
        ? lines.map(function (line) {
            return '<li><span>' + esc(line.label) + '</span><b>' + esc(fmt(line.amount)) + '</b></li>';
          }).join('')
        : '<li class="calc-empty">الأسعار التفصيلية لسه بتتحدّث — ابعتلنا الاختيارات على واتساب ونرد عليك بالسعر.</li>';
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
        'الهارد: ' + selectedText(form.disk)
      ];
      if (total > 0) msg.push('التقدير المبدئي: ' + fmt(total));
      send.href = waLink(msg.join('\n'));
    }
  }

  if (form) {
    form.addEventListener('change', calc);
    form.addEventListener('input', calc);
    calc();
    getJSON('data/prices.json').then(function (data) {
      prices = data;
      calc();
    }).catch(function () { /* keep the safe default */ });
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
