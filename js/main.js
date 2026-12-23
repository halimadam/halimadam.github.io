/* =====================================================================
   Portfolio engine. You do not need to edit this file.
   Content lives in ../content.js. Design lives in ../css/style.css.
   ===================================================================== */
(function () {
  'use strict';

  var C = window.SITE || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduceMotion = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var pad = function (n) { return n < 10 ? '0' + n : String(n); };

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs) {
    var e = doc.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'html') e.innerHTML = v;
        else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(e, arguments[i]);
    return e;
  }
  function append(parent, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(parent, k); }); return; }
    parent.appendChild(typeof kid === 'object' && kid.nodeType ? kid : doc.createTextNode(String(kid)));
  }
  function has(v) {
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'string') return v.trim() !== '';
    return v !== null && v !== undefined && v !== false;
  }
  function isPh(s) { return typeof s === 'string' && s.trim().indexOf('✎') === 0; }
  /* Text that may be a placeholder (starts with the pencil mark). */
  function T(s) { return isPh(s) ? h('span', { class: 'ph' }, s.trim().replace(/^✎\s+/, '✎ ')) : s; }
  function P(s, cls) { return has(s) ? h('p', { class: cls || null }, T(s)) : null; }
  function paras(v) { return [].concat(v || []).map(function (t) { return P(t); }); }
  function field(label, value) {
    return has(value) ? h('div', { class: 'field' }, h('h4', null, label), h('p', null, T(value))) : null;
  }
  function chips(list, cls) {
    return has(list) ? h('ul', { class: 'chips ' + (cls || '') }, list.map(function (t) { return h('li', null, T(t)); })) : null;
  }
  /* A row of chips that rolls past in an endless loop. The track holds two identical halves and slides by exactly
     one half, so the seam never shows. Each half repeats the list until it is at least as wide as the row. */
  function skillLoop(list) {
    var real = chips(list);
    var track = h('div', { class: 'marquee-track' }, real);
    var box = h('div', { class: 'marquee' }, track);
    var lastW = -1;
    function copy() { var c = real.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('copy'); return c; }
    function fill() {
      var one = real.getBoundingClientRect().width, room = box.clientWidth;
      if (!one || !room) return;
      var reps = Math.max(1, Math.ceil(room / one));
      while (track.children.length > 1) track.removeChild(track.lastChild);
      for (var i = 1; i < reps * 2; i++) track.appendChild(copy());
      track.style.animationDuration = (one * reps / 40).toFixed(1) + 's';      /* 40 pixels a second */
    }
    function refill() { if (box.clientWidth !== lastW) { lastW = box.clientWidth; fill(); } }
    requestAnimationFrame(refill);
    addEventListener('resize', refill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fill);   /* chip widths change once the web font arrives */
    return box;
  }
  function links(list) {
    if (!has(list)) return null;
    return h('p', { class: 'links' }, list.filter(function (l) { return l && has(l.url); }).map(function (l) {
      return h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.label || l.url);
    }));
  }
  function normImgs(list) {
    return (list || []).map(function (im) { return typeof im === 'string' ? { src: im, alt: '', caption: '' } : im; })
      .filter(function (im) { return im && has(im.src); });
  }
  function gallery(list) {
    var items = normImgs(list);
    if (!items.length) return null;
    return h('div', { class: 'gallery' }, items.map(function (im) {
      var img = h('img', { src: im.src, alt: im.alt || im.caption || '', loading: 'lazy' });
      var fig = h('figure', null,
        h('div', { class: 'thumb' }, img),
        has(im.caption) ? h('figcaption', null, im.caption) : null);
      img.addEventListener('error', function () { console.warn('[portfolio] Picture not found:', im.src); fig.remove(); });
      return fig;
    }));
  }
  /* The picture (or the placeholder frame) that sits opposite the text. The first picture in an
     entry's images list fills the frame; the rest go into a small gallery under the text. */
  var IMG_ICON = '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5.5 4 4 2.5-2.5L20 18"/></svg>';
  var CHECK_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.4l3 3 5.4-6"/></svg>';
  function media(list, label, cls) {
    var im = normImgs(list)[0];
    var box = h('div', { class: 'feat-media reveal reveal-media ' + (cls || '') });
    function placeholder() {
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'media-ph', role: 'img', 'aria-label': label, html: IMG_ICON }, h('span', null, label)));
    }
    if (im) {
      var img = h('img', { src: im.src, alt: im.alt || im.caption || '', loading: 'lazy' });
      img.addEventListener('error', function () { console.warn('[portfolio] Picture not found:', im.src); placeholder(); });
      box.appendChild(h('div', { class: 'thumb' }, img));
    } else placeholder();
    var all = normImgs(list);
    if (all.length > 1) {
      box.classList.add('has-collage');
      box.setAttribute('tabindex', '0');                             /* so keyboard users can open the collage too */
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', all.length + ' photos');
      box.appendChild(h('span', { class: 'more-badge', 'aria-hidden': 'true' }, all.length + ' photos'));
      hoverIntent(box, all);
    }
    return box;
  }

  /* The collage only opens on a deliberate hover. The wait starts when the mouse actually moves over the picture,
     so a picture that merely scrolls underneath a resting cursor never opens, and any scroll cancels it. */
  var HOVER_WAIT = 600;
  function hoverIntent(box, all) {
    var timer = 0, lastX = null, lastY = null;
    function cancel() { clearTimeout(timer); timer = 0; hideCollage(); removeEventListener('scroll', cancel); }
    function wait() {
      clearTimeout(timer);
      addEventListener('scroll', cancel, { passive: true });
      timer = setTimeout(function () { showCollage(all); }, HOVER_WAIT);
    }
    box.addEventListener('pointerenter', function (e) { lastX = e.clientX; lastY = e.clientY; });
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;                       /* touch screens use the gallery under the text */
      var moved = e.clientX !== lastX || e.clientY !== lastY;
      lastX = e.clientX; lastY = e.clientY;
      if (moved && !timer) wait();
    });
    box.addEventListener('pointerleave', cancel);
    /* keyboard users: focusing the picture with Tab does the same thing */
    box.addEventListener('focusin', function (e) {
      if (!e.target.matches(':focus-visible') || !window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(timer); timer = setTimeout(function () { showCollage(all); }, HOVER_WAIT);
    });
    box.addEventListener('focusout', cancel);
  }

  /* Hover collage: every photo from an entry fanned out large over a darkened page. It never takes
     the pointer, so moving off the thumbnail always closes it. */
  var collageEl;
  function showCollage(list) {
    if (!collageEl) { collageEl = h('div', { class: 'collage', 'aria-hidden': 'true' }); doc.body.appendChild(collageEl); }
    collageEl.innerHTML = '';
    var grid = h('div', { class: 'collage-grid', 'data-n': Math.min(list.length, 6) });
    list.slice(0, 6).forEach(function (im, i) {
      var p = h('img', { src: im.src, alt: '' });
      p.style.setProperty('--r', ((i % 2 ? 1 : -1) * (0.8 + (i % 3) * 0.5)).toFixed(1) + 'deg');
      grid.appendChild(p);
    });
    collageEl.appendChild(grid);
    void collageEl.offsetWidth;
    collageEl.classList.add('on');
  }
  function hideCollage() { if (collageEl) collageEl.classList.remove('on'); }
  /* on a mouse the collage shows everything, so the small gallery under the text is only for touch screens */
  function rest(list) {
    var g = gallery(normImgs(list).slice(1));
    if (g && normImgs(list).length > 1) g.classList.add('touch-only');
    return g;
  }
  /* One text-and-picture row. Every second row is mirrored. */
  function feat(i, off, textKids, mediaBox) {
    var flip = (i + off) % 2 === 1;
    return h('article', { class: 'feat' + (flip ? ' flip' : '') },
      h('div', { class: 'feat-text reveal' }, h('p', { class: 'feat-no' }, pad(i + 1)), textKids),
      mediaBox);
  }

  /* ---------- section scaffolding ----------
     The portfolio has 7 chapters (the sections the assignment asks for). Each chapter is a two-column
     layout: a rail that stays pinned for as long as you are inside the chapter (big number, the chapter
     name, a small index of what it contains and a progress line) and a body that scrolls past it.
     Extra material (What I know, Get in touch, Away from the keyboard, Projects) is nested inside the
     chapter it belongs to as a sub-block, so nothing is removed. */
  var NAV = [];
  var SUBS = [];   /* every sub-block id and the chapter that owns it, so old links like /#projects still land */
  function block(id, title) {
    var kids = Array.prototype.slice.call(arguments, 2);
    return h('div', { class: 'subsec', id: id, role: 'group', 'aria-labelledby': id + '-h', 'data-label': title },
      h('h3', { class: 'subsec-title', id: id + '-h', tabindex: '-1' }, title),
      kids);
  }
  function section(id, label, title, extra) {
    var kids = Array.prototype.slice.call(arguments, 4);
    var subs = (extra || []).filter(Boolean);
    NAV.push({ id: id, label: label });
    subs.forEach(function (sb) { SUBS.push({ id: sb.id, parent: id }); });
    var n = NAV.length, alt = n % 2 === 0;
    var index = subs.length ? h('ul', { class: 'rail-index' },
      [h('li', null, h('a', { href: '#' + id, 'data-target': id }, label))].concat(subs.map(function (sb) {
        return h('li', null, h('a', { href: '#' + sb.id, 'data-target': sb.id }, sb.getAttribute('data-label')));
      }))) : null;
    return h('section', { id: id, class: 'sec' + (alt ? ' alt' : ''), 'aria-labelledby': id + '-h' },
      h('div', { class: 'wrap' },
        h('div', { class: 'sec-grid' },
          h('div', { class: 'sec-rail' },
            h('span', { class: 'rail-ghost', 'aria-hidden': 'true' }, pad(n)),
            h('div', { class: 'rail-in' },
              h('p', { class: 'rail-no', 'aria-hidden': 'true' }, pad(n), h('span', { class: 'rail-total' })),
              h('h2', { id: id + '-h', tabindex: '-1', class: 'slash' }, title),
              index,
              h('span', { class: 'rail-bar', 'aria-hidden': 'true' }, h('i')))),
          h('div', { class: 'sec-body' }, kids, subs))));
  }

  /* ---------- HERO ---------- */
  /* "Halim Adam" signed on the ball: the Mr Dafoe script font (SIL Open Font Licence) traced and bent round the sphere */
  var SIGNATURE = 'M46.6 53.2 47.2 52.9 47.9 52.6 48.5 52.4 49.1 52.1 49.7 51.9 50.1 51.6 51.9 49.4 53.4 47.7 54.7 46.3 55.9 45.0 57.0 44.0 57.9 43.1 58.7 42.4 59.3 41.9 59.7 41.7 60.2 41.8 58.8 43.9 57.3 45.5 56.1 46.8 55.1 48.0 54.4 48.9 53.8 49.6 53.5 50.0 54.0 50.2 54.6 50.1 55.1 49.9 55.6 50.0 56.2 49.9 56.7 49.9 57.3 49.9 57.8 50.0 58.0 50.5 57.5 50.7 57.0 50.9 56.6 51.1 56.0 51.3 55.4 51.6 54.8 51.8 54.1 52.1 53.4 52.4 52.8 52.6 52.3 52.8 51.9 53.0 51.4 53.2 50.9 53.4 50.5 53.7 49.5 55.3 48.6 56.6 47.9 57.8 47.2 58.9 46.6 59.9 46.1 60.8 45.6 61.7 45.3 62.4 45.0 62.8 44.5 62.6 44.3 62.2 44.2 61.7 44.2 61.1 44.3 60.6 44.5 60.0 44.9 59.3 45.3 58.5 45.8 57.6 46.4 56.5 47.1 55.4 46.7 55.4 46.3 55.6 45.9 55.8 45.5 56.0 45.0 56.2 44.6 56.4 44.2 56.6 43.8 56.8 43.4 57.1 42.4 58.6 41.8 59.8 41.2 60.9 40.6 61.8 40.2 62.5 39.9 63.1 39.7 63.6 39.5 64.1 39.1 64.4 38.6 64.3 38.3 63.9 38.2 63.4 38.3 62.7 38.5 62.2 38.8 61.4 39.2 60.7 39.5 60.0 39.8 59.4 40.2 58.8 39.7 58.6 39.2 58.8 38.7 58.8 38.3 58.7 37.8 58.4 37.4 58.1 37.2 57.6 37.9 57.2 38.6 57.0 39.2 56.8 39.6 56.6 40.2 56.4 40.8 56.1 41.6 55.7 42.1 55.4 42.6 55.1 43.0 54.8 45.1 52.1 46.8 50.1 48.2 48.4 49.4 47.1 50.5 46.0 51.3 45.2 51.8 44.7 52.3 44.5 52.7 44.7 51.3 46.7 50.2 48.1 49.2 49.3 48.4 50.3 47.8 51.1 47.3 51.7 46.9 52.2 46.6 52.5 46.4 52.9ZM56.1 57.8 56.1 57.2 56.2 56.6 56.2 56.2 55.8 56.5 55.5 56.9 55.2 57.4 54.9 57.8 54.5 58.2 54.0 58.7 53.4 59.3 52.8 59.8 52.2 60.3 51.8 60.6 51.3 60.8 50.8 60.7 50.4 60.5 50.1 59.9 50.1 59.5 50.2 59.0 50.5 58.5 50.8 57.8 51.1 57.4 51.3 57.0 51.6 56.6 51.9 56.2 52.2 55.8 52.5 55.4 52.8 54.9 53.2 54.5 53.5 54.1 53.9 53.7 54.3 53.3 54.7 52.9 55.1 52.5 55.5 52.2 55.9 51.8 56.3 51.4 56.8 51.1 57.2 50.7 57.7 50.4 58.1 50.2 58.5 50.0 59.2 49.6 60.0 49.3 60.4 49.4 60.8 49.8 61.2 49.4 61.6 49.5 62.1 49.6 62.3 50.0 62.0 50.4 61.6 50.9 61.3 51.3 61.0 51.8 60.6 52.3 60.3 52.7 60.0 53.1 59.7 53.6 59.3 54.0 59.0 54.5 58.7 55.1 58.4 55.6 59.0 55.5 59.9 54.8 60.8 54.1 61.8 53.2 63.0 52.3 64.2 51.2 65.5 50.0 67.0 48.8 67.3 49.2 67.0 49.6 66.7 50.0 66.3 50.3 65.9 50.7 65.5 51.1 65.1 51.5 64.6 52.0 64.2 52.4 63.7 52.9 63.3 53.3 62.9 53.7 62.4 54.2 61.9 54.7 61.3 55.3 60.8 55.8 60.3 56.2 59.9 56.7 59.2 57.3 58.7 57.7 58.3 58.0 57.7 58.6 57.3 58.9 56.7 59.0 56.3 58.8 56.1 58.3 56.1 57.8ZM53.3 57.6 53.7 57.3 54.2 56.9 54.8 56.2 55.2 55.9 55.6 55.4 56.0 55.0 56.4 54.6 56.8 54.2 57.2 53.8 57.6 53.4 57.9 53.0 58.3 52.6 58.7 52.3 59.0 51.9 59.4 51.5 59.8 51.1 59.3 51.1 58.6 51.5 57.9 52.0 57.5 52.3 57.1 52.7 56.7 53.0 56.4 53.4 56.0 53.8 55.6 54.1 55.3 54.5 55.0 54.9 54.7 55.3 54.4 55.7 54.1 56.0 53.7 56.6 53.4 57.1 53.2 57.6ZM65.6 54.8 66.2 54.5 67.0 54.1 67.5 53.8 68.0 53.4 68.6 53.0 69.3 52.5 69.9 52.0 70.6 51.5 71.2 51.0 71.8 50.5 72.4 50.0 73.0 49.6 73.6 49.1 74.1 48.6 74.7 48.2 75.2 47.7 75.8 47.3 76.3 46.8 76.6 47.2 76.4 47.7 76.0 48.0 75.7 48.3 75.3 48.7 74.9 49.1 74.3 49.6 73.7 50.3 73.3 50.6 73.0 50.9 72.7 51.2 72.3 51.5 71.7 52.2 71.1 52.7 70.3 53.5 69.6 54.1 68.9 54.7 68.3 55.2 67.7 55.7 67.2 56.0 66.7 56.3 66.3 56.6 65.8 56.8 65.3 56.9 64.8 57.0 64.3 57.1 63.8 57.0 63.4 56.7 63.1 56.2 62.9 55.5 62.8 54.7 62.9 54.3 63.0 53.6 63.2 53.1 63.5 52.5 63.8 51.8 64.3 51.0 64.5 50.6 64.8 50.2 65.1 49.8 65.3 49.4 65.7 48.9 66.0 48.5 66.3 48.1 66.6 47.6 67.0 47.2 67.4 46.8 67.8 46.3 68.2 45.9 68.6 45.4 69.1 45.0 69.6 44.5 70.1 44.1 70.6 43.6 71.2 43.2 71.8 42.7 72.4 42.3 73.0 41.9 73.6 41.4 74.2 41.1 74.9 40.7 75.5 40.3 76.2 40.0 76.7 39.8 77.2 39.7 77.6 39.9 78.0 40.2 78.0 40.8 77.7 41.3 77.1 42.1 76.7 42.5 76.3 43.0 75.8 43.6 75.2 44.1 74.7 44.7 74.1 45.2 73.6 45.8 73.0 46.3 72.3 46.9 71.7 47.5 71.1 48.0 70.4 48.6 69.8 49.1 69.2 49.6 68.6 50.1 68.0 50.6 67.4 51.0 66.9 51.5 66.4 51.9 66.1 52.2 65.8 52.6 65.3 53.2 65.1 53.8 65.1 54.3 65.3 54.7ZM67.9 49.3 68.4 49.0 68.8 48.7 69.3 48.2 69.8 47.7 70.5 47.1 71.2 46.4 72.0 45.5 72.8 44.7 73.5 44.0 74.1 43.4 74.5 42.8 74.9 42.4 75.3 41.9 74.9 42.0 74.5 42.3 74.1 42.6 73.7 42.9 73.2 43.3 72.8 43.8 72.3 44.3 71.7 44.8 71.1 45.4 70.6 45.9 70.1 46.5 69.6 47.0 69.2 47.5 68.8 47.9 68.5 48.3 68.2 48.7 67.9 49.1ZM80.4 41.7 80.9 41.8 81.2 42.1 81.2 42.6 80.9 43.0 80.5 43.3 80.2 43.6 79.7 44.0 79.1 44.3 78.6 44.4 78.1 44.4 77.9 43.9 78.1 43.4 78.4 43.0 78.8 42.6 79.3 42.2 79.7 41.9 80.3 41.7ZM74.3 52.0 74.2 52.4 74.4 52.9 74.9 52.7 76.5 51.7 77.8 50.8 79.1 49.9 80.4 49.0 81.6 48.1 82.8 47.2 84.1 46.2 85.3 45.2 85.6 45.6 85.4 46.0 85.0 46.4 84.6 46.8 84.1 47.3 83.6 47.7 83.0 48.3 82.7 48.6 82.4 48.9 82.0 49.2 81.7 49.5 81.0 50.1 80.4 50.7 79.3 51.7 78.6 52.3 77.9 52.8 77.3 53.3 76.7 53.8 76.2 54.1 75.7 54.4 75.3 54.6 74.7 54.8 74.3 54.9 73.6 55.1 73.2 55.1 72.4 54.8 72.0 54.3 71.7 53.5 71.8 52.8 72.0 52.2 72.4 51.4 72.8 50.7 73.2 49.9 73.7 49.2 74.2 48.5 74.7 47.9 75.1 47.4 75.4 47.0 75.9 46.6 76.4 46.4 76.8 46.3 77.4 46.2 78.0 46.2 78.0 46.7 77.6 47.1 77.3 47.5 76.9 48.0 76.5 48.4 76.1 49.0 75.6 49.7 75.2 50.3 74.8 51.0 74.5 51.5 74.3 52.0ZM93.1 49.8 93.5 50.0 94.1 49.8 94.6 49.5 95.1 49.2 95.6 48.9 96.1 48.6 96.6 48.2 97.2 47.7 97.9 47.2 98.3 46.9 98.7 46.6 99.2 46.2 99.6 45.9 100.1 45.5 100.5 45.2 100.9 44.8 101.3 44.5 101.7 44.2 102.1 43.9 102.5 43.7 102.9 43.4 103.2 43.8 102.8 44.4 102.3 44.9 101.8 45.4 101.2 45.9 100.6 46.6 100.2 46.9 99.8 47.3 99.4 47.7 98.8 48.2 98.3 48.6 97.7 49.1 97.0 49.7 96.4 50.2 95.8 50.7 95.2 51.1 94.7 51.4 94.3 51.7 93.9 51.9 93.2 52.1 92.6 52.2 92.1 52.1 91.4 51.9 90.8 51.3 90.6 50.5 90.6 49.9 90.8 49.2 91.1 48.8 91.3 48.4 91.6 48.0 91.9 47.6 92.1 47.2 91.0 48.1 90.0 48.9 89.1 49.7 88.3 50.4 87.6 51.0 87.0 51.5 86.5 51.8 86.1 52.1 85.6 52.3 85.1 52.3 84.7 52.2 84.5 51.7 84.6 51.3 84.9 50.7 85.3 50.2 85.6 49.8 85.9 49.4 86.1 49.0 86.6 48.4 87.0 48.1 87.3 47.7 86.7 48.0 86.4 48.3 86.0 48.6 85.7 48.9 85.3 49.2 84.9 49.5 84.6 49.9 84.2 50.2 83.6 50.7 83.1 51.1 82.6 51.5 82.3 51.9 81.7 52.3 81.3 52.6 80.9 52.7 80.3 52.6 79.9 52.4 80.5 51.3 81.1 50.6 81.6 49.9 82.1 49.3 82.6 48.7 83.0 48.1 83.3 47.6 83.6 47.1 84.0 46.5 84.3 46.0 84.5 45.6 84.8 45.1 85.1 44.7 85.6 44.5 86.1 44.6 86.5 44.9 86.6 45.4 86.3 46.2 85.9 46.8 85.6 47.3 85.3 47.7 86.1 47.3 86.6 47.0 87.1 46.6 87.5 46.3 88.0 45.9 88.4 45.6 88.9 45.3 89.5 44.8 90.0 44.5 90.4 44.2 90.9 44.2 91.4 44.3 91.5 44.8 91.3 45.2 90.9 45.8 90.5 46.4 90.1 47.0 89.8 47.4 89.5 47.7 90.5 47.1 91.3 46.5 91.9 46.0 92.5 45.6 93.1 45.2 93.5 44.8 93.9 44.5 94.5 44.1 95.0 43.7 95.4 43.4 95.8 43.1 96.2 42.8 96.6 42.8 97.1 43.0 97.6 43.2 97.7 43.7 97.3 44.1 97.0 44.5 96.6 44.8 96.3 45.2 95.8 45.8 95.3 46.4 94.9 46.9 94.5 47.3 94.2 47.6 93.8 48.1 93.6 48.5 93.3 48.9 93.1 49.4 93.1 49.8ZM114.0 45.5 113.6 45.8 113.3 46.1 113.0 46.5 112.6 47.0 112.2 47.4 111.8 47.9 111.4 48.3 111.0 48.7 110.6 49.0 110.2 49.3 109.8 49.7 109.3 49.9 108.9 50.2 108.5 50.5 108.0 50.7 107.5 50.8 106.9 50.8 106.5 50.7 105.7 50.2 105.4 49.9 105.2 49.5 105.0 48.9 104.8 48.3 104.7 47.7 104.7 47.1 104.8 46.4 105.0 45.7 105.2 45.0 105.6 44.2 105.9 43.4 106.4 42.6 106.7 42.2 106.9 41.8 107.2 41.4 107.5 41.1 107.8 40.7 108.1 40.3 108.5 39.9 108.8 39.6 109.2 39.2 109.5 38.8 109.9 38.5 110.3 38.2 110.7 37.8 111.1 37.5 111.5 37.2 111.9 36.9 112.3 36.6 112.7 36.4 113.1 36.1 113.6 35.9 114.0 35.7 114.5 35.4 115.0 35.2 115.5 35.1 116.0 34.9 116.5 34.7 117.0 34.6 117.5 34.5 118.0 34.4 118.5 34.3 119.0 34.3 119.5 34.2 120.1 34.3 120.7 34.5 121.3 34.7 121.7 35.1 121.3 35.4 121.7 35.7 122.1 35.9 122.4 36.3 122.0 36.9 121.6 37.4 121.2 37.9 120.9 38.4 120.6 38.8 120.2 39.3 119.9 39.7 119.6 40.2 119.3 40.5 119.0 41.0 118.7 41.4 118.4 42.0 118.2 42.4 118.0 42.8 117.8 43.2 117.6 43.7 117.3 44.4 117.1 44.9 117.0 45.3 117.0 45.8 116.9 46.3 117.0 47.1 117.1 48.0 117.4 48.8 117.6 49.6 118.0 50.4 118.3 51.1 118.7 51.7 119.0 52.2 119.3 52.6 118.8 52.7 118.2 52.6 117.6 52.4 117.0 52.2 116.2 51.6 115.7 51.1 115.3 50.7 114.9 50.2 114.6 49.6 114.4 49.1 114.2 48.5 114.0 47.8 113.9 47.3 113.9 46.8 113.9 46.2 114.0 45.5ZM116.5 40.2 117.0 39.6 117.5 39.1 118.0 38.5 118.5 38.0 119.0 37.4 119.5 36.9 120.0 36.3 120.5 35.8 120.0 35.6 119.5 35.7 119.0 35.9 118.5 36.1 118.0 36.3 117.5 36.5 117.0 36.8 116.5 37.0 116.0 37.4 115.5 37.7 115.0 38.0 114.6 38.3 114.1 38.7 113.7 39.1 113.3 39.5 112.8 39.9 112.5 40.3 112.1 40.7 111.7 41.1 111.3 41.5 111.0 41.9 110.6 42.3 110.3 42.8 109.9 43.2 109.6 43.6 109.3 44.0 109.0 44.4 108.7 44.8 108.5 45.2 108.1 46.0 107.7 46.6 107.5 47.2 107.4 47.7 107.3 48.3 107.8 48.3 108.2 48.0 108.7 47.7 109.4 47.1 109.8 46.7 110.3 46.3 110.9 45.8 111.5 45.2 112.1 44.7 112.8 44.0 113.5 43.3 114.2 42.6 114.9 41.8 115.7 41.0 116.5 40.2ZM121.6 46.7 122.2 46.4 122.7 46.0 123.3 45.5 123.7 45.2 124.0 44.9 124.7 44.3 125.3 43.7 126.0 43.1 126.4 42.7 126.8 42.3 127.2 41.9 126.6 41.9 126.0 42.1 125.4 42.4 124.7 42.9 124.0 43.4 123.4 44.0 122.9 44.5 122.4 45.1 122.0 45.6 121.7 46.1 121.5 46.6ZM126.5 46.9 127.0 46.9 127.6 46.6 128.1 46.2 129.0 45.7 129.8 45.2 130.7 44.7 131.5 44.1 132.4 43.5 133.3 42.8 134.2 42.1 135.2 41.4 135.5 41.8 135.4 42.3 135.0 42.7 134.7 43.1 134.2 43.6 133.7 44.0 133.2 44.5 132.7 45.0 132.2 45.4 131.7 45.9 130.8 46.6 130.3 47.1 129.7 47.6 129.2 47.9 128.7 48.3 128.2 48.5 127.8 48.7 127.3 48.9 126.8 49.0 126.2 49.0 125.7 48.8 125.1 48.6 124.7 48.3 124.6 47.8 124.5 47.2 124.5 46.7 124.5 46.2 124.1 46.4 123.7 46.8 123.4 47.2 123.0 47.6 122.6 47.9 122.0 48.4 121.5 48.7 120.9 49.0 120.4 49.2 120.0 49.3 119.5 49.2 119.1 48.9 118.7 48.6 118.4 48.1 118.4 47.6 118.5 47.1 118.7 46.6 119.1 46.0 119.5 45.3 120.0 44.7 120.5 44.1 121.1 43.4 121.7 42.8 122.4 42.3 123.1 41.7 123.9 41.3 124.7 40.9 125.4 40.6 126.1 40.4 126.8 40.3 127.3 40.5 127.7 40.8 128.0 40.3 128.4 39.7 128.9 38.9 129.1 38.4 129.4 38.0 129.8 37.5 130.1 37.1 130.4 36.6 130.8 36.2 131.2 35.7 131.6 35.3 131.9 34.9 132.3 34.5 132.7 34.2 133.3 33.8 134.0 33.6 134.5 33.6 134.8 33.9 134.9 34.5 134.7 35.1 134.5 35.5 134.2 36.0 134.0 36.4 133.7 36.8 133.3 37.2 132.9 37.6 132.5 38.1 132.0 38.7 131.1 39.7 130.5 40.4 129.9 41.0 129.4 41.6 128.9 42.3 128.4 42.8 128.0 43.4 127.7 43.9 127.4 44.5 127.1 44.9 126.9 45.4 126.6 46.1 126.5 46.7ZM136.8 47.5 136.7 46.9 136.6 46.3 136.5 45.9 136.2 46.2 135.8 46.7 135.5 47.0 135.0 47.5 134.6 47.9 134.1 48.3 133.6 48.6 133.1 48.8 132.6 48.9 132.2 48.9 131.7 48.7 131.3 48.4 131.0 47.9 130.8 47.5 130.8 46.9 131.0 46.5 131.2 45.9 131.5 45.3 131.9 44.7 132.4 44.1 132.9 43.5 133.4 42.9 134.0 42.3 134.6 41.8 135.3 41.4 136.0 41.0 136.7 40.7 137.3 40.5 138.0 40.4 138.5 40.4 139.0 40.7 139.5 40.8 139.9 40.9 140.3 41.1 140.7 41.4 140.8 41.9 140.5 42.3 140.2 42.8 139.9 43.3 139.6 43.8 139.3 44.3 139.1 44.8 138.8 45.3 138.7 45.8 138.6 46.3 139.2 46.0 139.9 45.6 140.6 45.1 141.4 44.6 142.2 44.0 143.1 43.3 144.0 42.5 144.9 41.7 145.2 42.1 145.2 42.5 144.9 42.9 144.5 43.3 144.1 43.7 143.7 44.2 143.3 44.6 142.8 45.1 142.4 45.5 142.0 45.9 141.7 46.2 141.3 46.6 140.9 46.9 140.6 47.2 139.9 47.8 139.2 48.3 138.7 48.6 138.1 48.8 137.7 48.7 137.3 48.4 137.0 47.9 136.8 47.5ZM133.8 46.4 134.4 46.2 134.8 45.8 135.4 45.3 136.0 44.7 136.6 44.2 137.1 43.6 137.7 43.1 138.1 42.7 138.4 42.3 138.7 41.9 138.2 41.9 137.6 42.1 137.1 42.4 136.5 42.8 135.9 43.3 135.4 43.8 134.9 44.3 134.4 44.9 134.1 45.4 133.9 45.8 133.7 46.3ZM152.9 47.6 153.3 47.9 153.8 47.7 154.3 47.5 154.7 47.3 155.2 46.9 155.5 46.6 155.9 46.2 156.3 45.8 156.8 45.3 157.3 44.8 157.7 44.3 158.1 43.9 158.5 43.5 159.0 43.6 159.1 44.0 158.8 44.6 158.5 45.0 158.3 45.4 158.0 45.9 157.6 46.5 157.1 47.1 156.8 47.5 156.4 47.9 156.1 48.3 155.7 48.7 155.3 49.0 154.7 49.5 154.1 49.8 153.6 49.9 152.7 49.7 152.0 49.3 151.5 48.6 151.2 48.2 151.0 47.8 150.9 47.2 150.9 46.7 151.1 46.1 151.3 45.6 151.5 45.1 150.8 45.6 150.2 46.2 149.6 46.8 149.1 47.3 148.7 47.7 148.3 48.1 147.6 48.5 147.2 48.6 146.7 48.5 146.3 48.2 146.1 47.7 146.3 47.0 146.5 46.5 146.8 45.8 147.1 45.3 147.3 44.9 147.6 44.5 147.0 44.9 146.5 45.4 146.0 45.8 145.6 46.3 145.2 46.7 144.8 47.0 144.2 47.5 143.8 47.9 143.4 48.1 143.0 48.0 142.5 47.8 142.1 47.4 142.5 46.6 142.9 46.0 143.2 45.5 143.5 45.0 143.7 44.5 143.9 44.0 144.1 43.6 144.3 43.0 144.4 42.6 144.6 42.0 144.7 41.6 144.9 41.2 145.5 41.2 145.9 41.5 146.3 41.8 146.4 42.3 146.3 42.8 146.2 43.4 146.0 43.8 145.8 44.2 146.5 43.9 147.1 43.4 147.7 42.9 148.2 42.4 148.6 42.1 149.1 41.8 149.6 41.8 150.0 42.0 150.3 42.4 150.2 42.9 150.1 43.3 149.9 43.8 149.7 44.3 149.5 44.8 150.1 44.5 150.6 44.1 151.0 43.8 151.4 43.5 152.0 42.9 152.4 42.5 152.8 42.1 153.1 41.7 153.5 41.5 154.0 41.7 154.4 42.0 154.8 42.2 154.7 42.9 154.4 43.5 154.2 44.1 153.9 44.5 153.7 44.9 153.4 45.5 153.2 45.9 153.0 46.4 152.9 47.0 152.9 47.4Z';
  function buildHero() {
    var photo = has(C.photo)
      ? h('img', { src: C.photo, alt: C.photoAlt || '', width: 480, height: 600, fetchpriority: 'high', decoding: 'async' })
      : h('div', { class: 'photo-ph', 'aria-label': 'Space for a photo' }, h('span', null, 'photo soon'));
    var art = h('div', { class: 'hero-art', html:
      '<div class="hero-glow" aria-hidden="true"></div>' +
      '<a class="moon" href="/play" data-speed="0.10" aria-label="Play basketball mini-game">' +
        '<span class="moon-ball" aria-hidden="true">' +
          '<svg class="moon-spin" id="moon-spin" viewBox="0 0 200 200">' +
            '<defs><clipPath id="moon-clip"><circle cx="100" cy="100" r="100"/></clipPath></defs>' +
            '<g clip-path="url(#moon-clip)"><rect width="200" height="200" fill="#E6B78C"/>' +
            '<g fill="none" stroke="#2C3531" stroke-opacity=".85" stroke-width="3.6" stroke-linecap="round">' +
              '<path d="M100 -2V202"/><path d="M-2 100H202"/><path d="M34 22C70 64 70 136 34 178"/><path d="M166 22C130 64 130 136 166 178"/>' +
            '</g>' +
            '<path class="moon-sign" fill="#1d2421" fill-opacity=".9" d="' + SIGNATURE + '"/></g>' +
          '</svg><i class="moon-shade"></i>' +
        '</span>' +
      '</a>' });
    return h('section', { id: 'top', class: 'hero' },
      art,
      h('div', { class: 'photo', id: 'photo' }, photo),
      h('div', { class: 'hero-copy', id: 'hero-copy' },
        h('h1', { class: 'name', id: 'name', 'aria-label': C.first + ' ' + C.last },
          h('span', { 'aria-hidden': 'true' }, C.first), h('span', { class: 'name-2', 'aria-hidden': 'true' }, C.last)),
        h('p', { class: 'role' }, C.role),
        P(COURSE ? 'Talks, reflections and goals from my first year at ISE.' : C.lede, 'lede'),
        h('p', { class: 'hero-links' },
          has(C.linkedin) ? h('a', { class: 'btn primary', href: C.linkedin, target: '_blank', rel: 'me noopener' }, 'LinkedIn') : null,
          has(C.github) ? h('a', { class: 'btn', href: C.github, target: '_blank', rel: 'noopener' }, 'GitHub') : null)
      )
    );
  }

  /* ---------- SECTIONS ---------- */
  function buildAbout(extra) {
    var a = C.about || {};
    return section('about', 'About me', a.title || 'About me', extra,
      h('div', { class: 'feat' },
        h('div', { class: 'feat-text prose reveal' },
          (a.bio || []).map(function (p, i) { return P(p, i === 0 ? 'lead' : null); }),
          has(a.keySkills) ? [h('h3', { class: 'mini' }, 'Key skills'), skillLoop(a.keySkills)] : null,
          has(a.careerInterests) ? [h('h3', { class: 'mini' }, 'Career interests'), h('ul', { class: 'plain' }, a.careerInterests.map(function (i) { return h('li', null, T(i)); }))] : null,
          has(C.cv) ? h('p', { style: 'margin-top:1.4em' }, h('a', { class: 'btn', href: C.cv, target: '_blank', rel: 'noopener' }, 'Download my CV')) : null
        ),
        media(has(a.image) ? [a.image] : [], 'A photo of you goes here', 'tall')));
  }

  function buildLearn(extra) {
    var L = C.learn; if (!L) return null;
    return section('learn', 'Learn more', L.title || 'Learn more', extra,
      has(L.greeting) ? h('h3', { class: 'greeting' }, T(L.greeting)) : null,
      (Array.isArray(L.intro) ? L.intro : [L.intro]).map(function (t) { return P(t, 'intro'); }),
      has(L.strengths) ? h('div', { class: 'statements' }, L.strengths.map(function (s, i) {
        return h('div', { class: 'statement reveal' }, h('span', { class: 'big-no' }, pad(i + 1)), h('h3', null, T(s.name)), P(s.note));
      })) : null,
      has(L.values) ? h('h3', { class: 'sub' }, 'Three values that guide me') : null,
      has(L.values) ? h('div', { class: 'value-rows' }, L.values.map(function (v, i) {
        return h('article', { class: 'value-row reveal' },
          h('div', null, h('span', { class: 'big-no' }, pad(i + 1)), h('h3', null, T(v.name))),
          h('div', null, P(v.text)));
      })) : null,
      has(L.evidence) ? h('h3', { class: 'sub' }, 'Evidence') : null,
      has(L.evidence) ? h('div', { class: 'grid g2' }, L.evidence.map(function (e) { return h('article', { class: 'quote reveal' }, h('h3', null, T(e.title)), P(e.text)); })) : null
    );
  }

  function timeline(items) {
    return h('ol', { class: 'timeline' }, items.map(function (i) {
      return h('li', null, h('p', { class: 'when' }, T(i.when || '')), h('h4', null, T(i.title)), has(i.where) ? h('p', { class: 'where' }, T(i.where)) : null, P(i.note));
    }));
  }
  function buildKnow() {
    var K = C.know; if (!K) return null;
    return block('know', K.title || 'What I know',
      has(K.skills) ? h('div', { class: 'skillrows' }, K.skills.map(function (g) {
        return h('div', { class: 'skillrow reveal' }, h('h3', null, T(g.group)), chips(g.items));
      })) : null,
      h('div', { class: 'grid g2 tl' },
        (has(K.education) || has(K.certificates)) ? h('div', { class: 'reveal' }, h('h3', { class: 'sub' }, 'Education'), has(K.education) ? timeline(K.education) : null,
          has(K.certificates) ? h('div', null, h('h3', { class: 'sub' }, 'Certificates'), timeline(K.certificates)) : null) : null,
        has(K.experience) ? h('div', { class: 'reveal' }, h('h3', { class: 'sub' }, 'Experience'), timeline(K.experience)) : null
      ));
  }

  function buildProjects() {
    var Pj = C.projects; if (!Pj || !has(Pj.items)) return null;
    return block('projects', Pj.title || 'Projects', P(Pj.intro, 'intro'),
      h('div', { class: 'feats' }, Pj.items.map(function (p, i) {
        return feat(i, 0, [
          h('div', { class: 'card-top' }, h('h3', null, T(p.title)), has(p.status) ? h('span', { class: 'badge' }, p.status) : null),
          has(p.date) || has(p.context) ? h('p', { class: 'meta' }, [p.date, p.context].filter(has).join(', ')) : null,
          P(p.summary), field('What I built', p.mine), chips(p.tags, 'tags'), links(p.links), rest(p.images)
        ], media(p.images, 'Screenshot goes here'));
      })));
  }

  function buildTalks() {
    var Tk = C.talks; if (!Tk || !has(Tk.items)) return null;
    return section('talks', 'From others', Tk.title || 'What I learned from others', null, P(Tk.intro, 'intro'),
      h('div', { class: 'talks' }, Tk.items.map(function (t, i) {
        return h('article', { class: 'talk' + (i % 2 ? ' flip' : '') },
          h('div', { class: 'talk-side reveal' },
            h('p', { class: 'feat-no' }, pad(i + 1)),
            h('h3', null, T(t.title)),
            h('p', { class: 'meta' }, [T(t.speaker), has(t.speakerRole) ? ', ' + t.speakerRole : '', has(t.date) ? ' | ' : '', has(t.date) ? T(t.date) : '']),
            media(t.images, 'Photo or slide from the talk')),
          h('div', { class: 'talk-body reveal' },
            has(t.message) ? h('div', { class: 'notes' }, h('h4', null, 'Key messages'), paras(t.message)) : null,
            has(t.reflection) ? h('div', { class: 'panel' }, h('h4', null, 'My reflection'), paras(t.reflection)) : null,
            rest(t.images),
            h('p', { class: 'links' }, has(t.slides) ? h('a', { href: t.slides, target: '_blank', rel: 'noopener' }, 'View the slides') : null, has(t.link) ? h('a', { href: t.link, target: '_blank', rel: 'noopener' }, 'Link') : null)));
      })));
  }

  function buildIndustry() {
    var I = C.industry; if (!I || !has(I.items)) return null;
    return section('industry', 'Industry', I.title || 'Engaging with industry', null, P(I.intro, 'intro'),
      h('div', { class: 'feats' }, I.items.map(function (e, i) {
        var box = media(e.images, 'Event photo goes here', 'wide');
        if (has(e.shape)) box.style.aspectRatio = e.shape;
        return feat(i, 1, [
          h('h3', null, T(e.title)),
          has(e.role) ? h('p', { class: 'meta' }, [T(e.role), has(e.date) ? ' | ' : '', has(e.date) ? T(e.date) : '']) : (has(e.date) ? h('p', { class: 'meta' }, T(e.date)) : null),
          paras(e.reflection),
          chips(e.skills, 'tags'), rest(e.images), links([{ label: 'Link', url: e.link }])
        ], box);
      })));
  }

  function buildBeyond() {
    var B = C.beyond; if (!B || !has(B.items)) return null;
    return section('beyond', 'Beyond class', B.title || 'Beyond the classroom', null, P(B.intro, 'intro'),
      h('div', { class: 'feats' }, B.items.map(function (e, i) {
        return feat(i, 0, [
          h('h3', null, T(e.title)), has(e.role) || has(e.date) ? h('p', { class: 'meta' }, [T(e.role), has(e.date) ? ' | ' : '', has(e.date) ? T(e.date) : '']) : null,
          paras(e.text), chips(e.skills, 'tags'), rest(e.images), links([{ label: 'Link', url: e.link }])
        ], media(e.images, e.title, e.logo ? 'logo' : 'tall'));
      })));
  }

  function buildYear(extra) {
    var Y = C.year; if (!Y) return null;
    return section('year', 'This year', Y.title || 'How I developed this year', extra, P(Y.intro, 'intro'),
      has(Y.required) ? h('div', { class: 'grid g2' }, Y.required.map(function (r) {
        return h('article', { class: 'panel check reveal' }, h('span', { html: CHECK_ICON }),
          h('div', null, h('h3', null, T(r.title)), has(r.done) ? h('p', { class: 'meta' }, T(r.done)) : null, P(r.note), gallery(r.images)));
      })) : null,
      has(Y.items) ? h('div', { class: 'steps' }, Y.items.map(function (a) {
        return h('article', { class: 'step-row reveal' }, h('h3', null, T(a.title)),
          h('div', { class: 'step-cols' },
            [['Situation', a.situation], ['Learning', a.learning], ['Application', a.application], ['Next step', a.next]].map(function (s) {
              return has(s[1]) ? h('div', { class: 'step-col' }, h('h4', null, s[0]), h('p', null, T(s[1]))) : null;
            })),
          gallery(a.images));
      })) : null);
  }

  function buildNext(extra) {
    var N = C.next; if (!N) return null;
    return section('next', 'Next steps', N.title || 'Where I\'m going next', extra, P(N.intro, 'intro'),
      has(N.goals) ? h('h3', { class: 'sub', style: 'margin-top:0' }, 'Goals for the next 12 months') : null,
      has(N.goals) ? h('div', { class: 'grid g3' }, N.goals.map(function (g, i) {
        return h('article', { class: 'goal reveal' }, h('span', { class: 'big-no' }, pad(i + 1)), h('h3', null, T(g.goal)), field('Why it matters', g.why), field('What I will do', g.actions), field('Target date', g.target));
      })) : null,
      has(N.reading) ? h('h3', { class: 'sub' }, 'Reading and resources') : null,
      has(N.reading) ? h('ul', { class: 'books' }, N.reading.map(book)) : null);
  }

  /* One book tab: cover, title and author. The description slides up over it on hover, focus or tap. */
  function book(r) {
    var src = has(r.cover) ? r.cover : (has(r.isbn) ? 'https://covers.openlibrary.org/b/isbn/' + r.isbn + '-L.jpg?default=false' : '');
    var art = h('div', { class: 'book-art' }, h('span', { class: 'book-fallback', 'aria-hidden': 'true' }, r.title));
    if (src) {
      var img = h('img', { src: src, alt: 'Cover of ' + r.title, loading: 'lazy' });
      img.addEventListener('error', function () { img.remove(); });
      art.appendChild(img);
    }
    return h('li', { class: 'book reveal', tabindex: '0' }, art,
      h('div', { class: 'book-label' }, h('p', { class: 'r-title' }, T(r.title)), h('p', { class: 'by' }, T(r.by))),
      h('div', { class: 'book-info' }, h('p', { class: 'r-title' }, T(r.title)), P(r.note)));
  }

  /* Small line drawings for the hobby tiles. */
  var HOBBY_ICONS = {
    chess: '<path d="M7 21h10M8 18h8l-1-3H9zM10 15c0-3 .5-4 .5-6M14 15c0-3-.5-4-.5-6M9 9h6"/><circle cx="12" cy="5.500" r="2.500"/>',
    basketball: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.600 5.600c3.500 3.500 3.500 9.300 0 12.800M18.400 5.600c-3.500 3.500-3.500 9.300 0 12.800"/>',
    pool: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="10.700" r="1.200"/><circle cx="12" cy="13.400" r="1.400"/>',
    tableTennis: '<circle cx="10" cy="9.500" r="6.500"/><path d="M14.200 14.500L19 20M12 15.700l3.500-3.500"/><circle cx="19.500" cy="6" r="1.800"/>',
    reading: '<path d="M12 6c-2-1.500-5-2-9-1.500v14c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500v-14c-4-.5-7 0-9 1.500zM12 6v14"/>',
    anime: '<path d="M4 20l9-9M11 9l4 4M13 11l7-8 1 1-6 9M3 17l4 4"/>'
  };
  /* Current Chess.com rapid rating, fetched when the page is opened. Nothing shows if Chess.com cannot be reached. */
  function chessRating(user) {
    var line = h('p', { class: 'elo', hidden: true });
    if (!window.fetch) return line;
    fetch('https://api.chess.com/pub/player/' + encodeURIComponent(user) + '/stats')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (s) {
        var last = s.chess_rapid && s.chess_rapid.last;
        if (!last || !last.rating) return;
        line.textContent = 'Chess.com elo: Rapid ' + last.rating;
        line.hidden = false;
      })
      .catch(function () { console.warn('[portfolio] Chess.com rating unavailable'); });
    return line;
  }

  function buildHobbies() {
    var Hb = C.hobbies; if (!Hb || !has(Hb.items)) return null;
    return block('hobbies', Hb.title || 'Away from the keyboard', P(Hb.intro, 'intro'),
      h('div', { class: 'tiles' }, Hb.items.map(function (x) {
        var icon = HOBBY_ICONS[x.icon] ? h('span', { class: 'tile-icon', 'aria-hidden': 'true', html:
          '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + HOBBY_ICONS[x.icon] + '</svg>' }) : null;
        return h(has(x.url) ? 'a' : 'div', { class: 'tile reveal', href: x.url },
          has(x.photo) ? h('span', { class: 'tile-photo', 'aria-hidden': 'true', style: 'background-image:url("' + encodeURI(x.photo) + '")' + (has(x.photoPosition) ? ';background-position:' + x.photoPosition : '') }) : null,
          has(x.url) ? h('span', { class: 'tile-go', 'aria-hidden': 'true' }, 'Play', h('i', null, '\u2192')) : null,
          icon, h('h3', null, T(x.name)), P(x.note), has(x.chessUser) ? chessRating(x.chessUser) : null, gallery(x.images));
      })));
  }

  /* On a computer the email button opens a new Gmail message already addressed to me. Phones and tablets keep a
     mailto: link, which opens their mail app (the Gmail compose web address does not work well there). */
  function emailButton(address) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return h('a', { class: 'btn', href: 'mailto:' + address }, address);
    return h('a', { class: 'btn', href: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(address), target: '_blank', rel: 'noopener',
      title: 'Write to me in Gmail' }, address);
  }

  function buildContact() {
    var K = C.contact; if (!K) return null;
    var emailOk = has(C.email) && !isPh(C.email);
    return h('section', { id: 'contact', class: 'closing', 'aria-labelledby': 'contact-h' }, h('div', { class: 'wrap' },
      h('h2', { id: 'contact-h', tabindex: '-1', class: 'slash' }, K.title || 'Get in touch'),
      h('div', { class: 'cta reveal' },
        P(K.text, 'intro'),
        h('ul', { class: 'contact' },
          has(C.linkedin) ? h('li', null, h('a', { class: 'btn primary', href: C.linkedin, target: '_blank', rel: 'me noopener' }, 'LinkedIn')) : null,
          has(C.github) ? h('li', null, h('a', { class: 'btn', href: C.github, target: '_blank', rel: 'noopener' }, 'GitHub')) : null,
          has(C.email) ? h('li', null, emailOk ? emailButton(C.email) : h('span', { class: 'ph' }, C.email)) : null))));
  }

  function buildFooter() {
    var f = $('#footer');
    f.className = 'foot';
    f.appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'foot-row' },
        h('p', { class: 'fine' }, '© ', String(new Date().getFullYear()), ' ', C.first, ' ', C.last),
        has(C.footerCv) ? h('a', { class: 'btn primary foot-cv', href: C.footerCv, target: '_blank', rel: 'noopener' }, 'Download my CV (PDF)') : null)
    ));
  }

  /* ---------- assemble ---------- */
  var main = $('#main');
  var COURSE = doc.body.getAttribute('data-page') === 'course';
  /* GitHub Pages serves course.html at /course; a local preview server needs the full file name */
  var COURSE_URL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:' ? 'course.html' : 'course';
  /* old links to sections that now live on the other page */
  if (!COURSE && /^#(talks|year|next)$/.test(location.hash)) location.replace(COURSE_URL + location.hash);
  main.appendChild(buildHero());
  /* Two pages share this file and content.js. index.html is the portfolio; course.html (<body data-page="course">)
     holds the talks, reflections and next goals. */
  function promote(el) {                     /* turns a sub-block into a numbered section of its own */
    if (!el) return null;
    var title = el.getAttribute('data-label'), kids = Array.prototype.slice.call(el.childNodes, 1);
    return section(el.id, title, title, null, kids);
  }
  (COURSE
    ? [buildTalks, function () { return buildYear(); }, buildNext]
    : [function () { return buildAbout([buildKnow()]); }, function () { return buildLearn(); }, function () { return promote(buildProjects()); }, 
       buildIndustry, buildBeyond, function () { return promote(buildHobbies()); }]
  ).forEach(function (fn) { var s = fn(); if (s) main.appendChild(s); });
  /* Get in touch is not a numbered section: it closes the page. */
  var closing = buildContact(); if (closing) main.appendChild(closing);
  $$('.rail-total').forEach(function (el) { el.textContent = ' / ' + pad(NAV.length); });
  buildFooter();

  doc.title = COURSE ? 'Coursework | ' + C.first + ' ' + C.last : C.first + ' ' + C.last + ' | SWE';
  $('#mark').textContent = C.first + ' ' + C.last;
  if (has(C.linkedin)) $('#li').href = C.linkedin; else $('#li').remove();
  if (has(C.github)) $('#gh').href = C.github; else $('#gh').remove();

  var phCount = $$('.ph').length;
  console.info('[portfolio] ' + phCount + ' placeholder(s) left. Search for the pencil mark in content.js to find them.');

  /* ---------- menu ---------- */
  var menuList = $('#menu-list');
  NAV.forEach(function (n) {
    menuList.appendChild(h('li', null, h('a', { href: '#' + n.id, 'data-id': n.id }, n.label)));
  });
  /* the two words at the top: switch between the pages */
  $('#bar').appendChild(h('nav', { class: 'pages', 'aria-label': 'Pages' },
    h('a', { href: './', 'aria-current': COURSE ? null : 'page' }, 'Home'),
    h('a', { href: COURSE_URL, 'aria-current': COURSE ? 'page' : null }, 'Coursework'),
    h('i', { 'aria-hidden': 'true' })));
  /* the underline: sits under the current word, and slides to the other one before that page opens */
  (function () {
    var nav = $('.pages'), line = $('i', nav), here = $('a[aria-current]', nav), going = 0;
    function place(a) { line.style.width = a.offsetWidth + 'px'; line.style.transform = 'translateX(' + a.offsetLeft + 'px)'; }
    function reset() { clearTimeout(going); line.ontransitionend = null; line.classList.remove('slide'); place(here); }
    reset();
    if (doc.fonts) doc.fonts.ready.then(reset);        /* the words change width when the font arrives */
    addEventListener('resize', reset);
    addEventListener('pageshow', reset);               /* coming back with the Back button */
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || a === here || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      line.classList.add('slide'); place(a);
      /* open the page once the underline has arrived (the timer is a backup) */
      var go = function () { clearTimeout(going); line.ontransitionend = null; location.href = a.href; };
      line.ontransitionend = go;
      going = setTimeout(go, 700);
    });
  })();
  var wrap = $('#menuwrap'), burger = $('#burger'), pinned = false, hoverTimer = null;
  function setOpen(open) {
    wrap.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close the section menu' : 'Open the section menu');
    if (!open) pinned = false;
  }
  wrap.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer); setOpen(true);
  });
  wrap.addEventListener('pointerleave', function (e) {
    if (e.pointerType !== 'mouse' || pinned) return;
    hoverTimer = setTimeout(function () { setOpen(false); }, 260);
  });
  burger.addEventListener('click', function () {
    if (wrap.classList.contains('open') && !pinned) { pinned = true; return; }
    setOpen(!wrap.classList.contains('open'));
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); burger.focus(); } });
  doc.addEventListener('click', function (e) { if (!wrap.contains(e.target)) setOpen(false); });
  menuList.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); setOpen(false); jumpTo(a.getAttribute('data-id'));
  });
  $('#mark').addEventListener('click', function (e) { e.preventDefault(); returnToRest(); smoothTo(0, 700); history.replaceState(null, '', location.pathname); });

  /* ---------- kunai ----------
     The kunai waits in the bottom-left corner until the first jump. Choosing a section throws it in an
     arc from wherever it currently is to the OUTSIDE of that section's heading (left of the first letter
     for left-aligned headings, right of the last letter for right-aligned ones) where it stays stuck
     until the next jump. Headings alternate sides, so jumping down the menu makes it swap sides. */
  var kw = $('#kunai');
  kw.appendChild(h('i', { class: 'kunai-ring' }));
  var K = { state: 'rest', x: 0, y: 0, a: 78, s: 0.5, head: null, raf: 0, timer: 0 };
  function setK(x, y, a, s) {
    K.x = x; K.y = y; K.a = a; K.s = s;
    kw.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + a.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
  }
  /* The kunai's tip is the origin, so the body trails off behind it. */
  function restPose() {
    var a = 78, s = 0.5, body = 110 * s;
    return { x: 28 + body * Math.sin(a * Math.PI / 180), y: innerHeight - 34, a: a, s: s };
  }
  function toRest() { var r = restPose(); setK(r.x, r.y, r.a, r.s); }
  var STUCK = 135;   /* degrees: tip down and inward, body trailing up and outward */
  /* Where the kunai sticks for a heading, in current viewport coordinates. */
  function anchorFor(heading) {
    var rg = doc.createRange(); rg.selectNodeContents(heading);
    var rects = rg.getClientRects(), box = rg.getBoundingClientRect();
    if (!rects.length || !box.width) { box = heading.getBoundingClientRect(); rects = [box]; }
    var ta = getComputedStyle(heading).textAlign, right = ta === 'right' || ta === 'end';
    var edge = right ? box.right : box.left, room = right ? innerWidth - edge : edge;
    var tight = room < 70;                                  /* phones: no gutter, so stand it almost upright beside the first letter */
    var x = right ? edge + (tight ? 2 : 12) : edge - (tight ? 2 : 12);
    var ang = tight ? 162 : STUCK;
    return { x: x, y: rects[0].top + rects[0].height * 0.5, a: right ? -ang : ang, s: tight ? 0.6 : clamp(room / 75, 0.5, 0.95) };
  }
  var eIO = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function lerpAngle(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }

  function cancelFlight() { if (K.raf) cancelAnimationFrame(K.raf); K.raf = 0; }
  function smoothTo(y, ms) {
    if (reduceMotion()) { scrollTo(0, y); return; }
    var y0 = scrollY, t0 = performance.now();
    (function step(now) {
      var t = clamp((now - t0) / ms, 0, 1);
      scrollTo(0, y0 + (y - y0) * eIO(t));
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }
  /* Only used when the stuck heading has scrolled out of view, or on "back to top". */
  function returnToRest() {
    cancelFlight();
    if (K.state === 'rest' || K.state === 'returning') return;
    K.state = 'returning'; K.head = null;
    kw.classList.remove('stuck', 'flying');
    kw.style.opacity = '0';
    K.timer = setTimeout(function () {
      K.timer = 0;
      kw.style.transition = 'none'; toRest(); void kw.offsetWidth;
      kw.style.transition = ''; kw.style.opacity = '';
      K.state = 'rest';
    }, 260);
  }
  function land(heading) {
    cancelFlight();
    K.state = 'stuck'; K.head = heading;
    kw.classList.remove('flying'); kw.classList.add('stuck');
    kw.classList.remove('thud'); void kw.offsetWidth; kw.classList.add('thud');
    follow();
  }
  function follow() {
    if (K.state !== 'stuck' || !K.head) return;
    var an = anchorFor(K.head);
    setK(an.x, an.y, an.a, an.s);
    if (an.y < -150 || an.y > innerHeight + 40) returnToRest();
  }

  function jumpTo(id) {
    var sec = doc.getElementById(id); if (!sec) return;
    var heading = $('h2', sec);
    var maxY = doc.documentElement.scrollHeight - innerHeight;
    var startY = scrollY;
    var endY = clamp(sec.getBoundingClientRect().top + scrollY, 0, maxY);
    function done() {
      if (heading) heading.focus({ preventScroll: true });
      history.replaceState(null, '', '#' + id);
    }
    cancelFlight();
    if (K.timer) { clearTimeout(K.timer); K.timer = 0; kw.style.opacity = ''; }
    var an = anchorFor(heading);
    /* The heading lives in a rail that sticks to the top, so once the page has scrolled to the section the heading sits at
       the same spot inside its rail, with the rail at its stuck position. */
    var rail = $('.sec-rail', sec), railTop = rail ? rail.getBoundingClientRect().top : 0;
    var stuckTop = rail ? (parseFloat(getComputedStyle(rail).top) || 0) : 0;
    var target = { x: an.x, y: an.y - railTop + stuckTop, a: an.a, s: an.s };

    if (reduceMotion()) {
      scrollTo(0, endY);
      requestAnimationFrame(function () { land(heading); done(); }); return;
    }

    /* it leaves from where it is now: the heading it is stuck in, or the corner if it has not been thrown yet */
    var from = (K.state === 'rest' || K.state === 'returning') ? restPose() : { x: K.x, y: K.y, a: K.a, s: K.s };
    var fly = clamp(580 + Math.abs(endY - startY) * 0.05, 720, 1050);
    K.state = 'flying'; K.head = null;
    kw.classList.remove('stuck', 'thud'); kw.classList.add('flying');
    setK(from.x, from.y, from.a, from.s);

    /* cubic arc: it climbs, then drops in along the landing angle */
    var dx = target.x - from.x, dy = target.y - from.y, dist = Math.hypot(dx, dy) || 1;
    var rad = target.a * Math.PI / 180, din = { x: Math.sin(rad), y: -Math.cos(rad) };
    var lift = clamp(dist * 0.2, 40, 190), run = clamp(dist * 0.26, 60, 230);
    var P0 = from, P3 = target;
    var P1 = { x: from.x + dx * 0.3, y: from.y + dy * 0.3 - lift };
    var P2 = { x: target.x - din.x * run, y: Math.max(target.y - din.y * run, 24) };
    var t0 = performance.now(), lastA = from.a;

    function interrupt() { cancelFlight(); unlisten(); scrollTo(0, scrollY); land(heading); done(); }
    function unlisten() { ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { removeEventListener(ev, interrupt); }); }
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, interrupt, { passive: true, once: true }); });

    function frame(now) {
      var el = now - t0, t = clamp(el / fly, 0, 1);
      scrollTo(0, startY + (endY - startY) * eIO(t));
      var k = 1 - Math.pow(1 - t, 1.8), u = 1 - k;
      var x = u * u * u * P0.x + 3 * u * u * k * P1.x + 3 * u * k * k * P2.x + k * k * k * P3.x;
      var y = u * u * u * P0.y + 3 * u * u * k * P1.y + 3 * u * k * k * P2.y + k * k * k * P3.y;
      var tx = 3 * u * u * (P1.x - P0.x) + 6 * u * k * (P2.x - P1.x) + 3 * k * k * (P3.x - P2.x);
      var ty = 3 * u * u * (P1.y - P0.y) + 6 * u * k * (P2.y - P1.y) + 3 * k * k * (P3.y - P2.y);
      var a = lerpAngle(from.a, Math.atan2(tx, -ty) * 180 / Math.PI, clamp(t / 0.2, 0, 1));
      a = lerpAngle(a, target.a, clamp((t - 0.75) / 0.25, 0, 1));
      setK(x, y, a, lerp(from.s, target.s, eIO(t)));
      if (t < 1) K.raf = requestAnimationFrame(frame);
      else { unlisten(); scrollTo(0, endY); land(heading); done(); }
    }
    K.raf = requestAnimationFrame(frame);
  }

  /* ---------- the ball (spins against the scroll) ---------- */
  var moonSpin = $('#moon-spin'), moonAng = 0, moonTarget = 0, moonRaf = 0, moonLast = 0;
  function spinMoon(now) {
    var dt = moonLast ? Math.min(now - moonLast, 64) : 16;   /* time-based easing: same feel at any frame rate */
    moonLast = now;
    moonAng += (moonTarget - moonAng) * (1 - Math.exp(-dt / 110));
    moonSpin.style.transform = 'rotate(' + moonAng.toFixed(2) + 'deg)';
    if (Math.abs(moonTarget - moonAng) > 0.05) moonRaf = requestAnimationFrame(spinMoon);
    else { moonRaf = 0; moonLast = 0; }
  }

  /* ---------- the katana ----------
     Scroll position drives everything, so scrolling back up puts the sword back in its sheath.
     0 to about half: the blade slides out of the saya.
     Second half: the sword swings upright, the saya slips away to the left, and the blade ends
     embedded along the right edge.
     At the very bottom of the page it sheathes itself again under "Get in touch" (see the finale below).
     Units below are the sword's own drawing units. */
  var swordEl = $('#kt-sword'), sayaEl = $('#kt-saya'), glintEl = $('#kt-glint'), docked = false, katanaTransitioning = false;
  function katanaFrame(y) {
    if (katanaTransitioning) return;
    var W = innerWidth, vh = innerHeight;
    var u = clamp(y / (vh * 0.95), 0, 1), a, b;
    if (reduceMotion()) { a = u > 0.25 ? 1 : 0; b = u > 0.5 ? 1 : 0; }
    else { a = eIO(clamp(u / 0.52, 0, 1)); b = eIO(clamp((u - 0.5) / 0.5, 0, 1)); }

    var sx = Math.max(14, W * 0.03);
    var s0 = clamp((W * 0.94 - sx) / 1698, 0.3, 0.85);            /* scale while lying across the bottom */
    var sy = vh - Math.max(58, vh * 0.09);                          /* height of its centre line */
    var narrow = W < 900;                                           /* phones: slimmer, and half sunk into the edge so it never covers text */
    var sd = clamp((vh - 92 - 90) / 976, 0.28, narrow ? 0.4 : 0.62);   /* scale once embedded */
    var xD = narrow ? W - 2 : W - 10 - 26 * sd, yD = 92 + 976 * sd;    /* where the tip ends up */

    sayaEl.style.transform = 'translate3d(' + (sx - b * (sx + 780 * s0)).toFixed(1) + 'px,' + (sy + b * 40).toFixed(1) + 'px,0) scale(' + s0.toFixed(4) + ')';
    sayaEl.style.opacity = (1 - b).toFixed(3);
    sayaEl.style.visibility = b >= 1 ? 'hidden' : 'visible';

    var tipX = sx + 22 * s0 + a * 700 * s0;
    var pose = { x: lerp(tipX, xD, b), y: lerp(sy, yD, b), a: -90 * b, sx: lerp(s0, sd, b), sy: lerp(s0, sd, b) };
    finaleAim(y);
    var fin = finalePose(pose);                                     /* null away from the bottom of the page */
    if (fin) pose = fin;
    swordEl.style.transform = 'translate3d(' + pose.x.toFixed(1) + 'px,' + pose.y.toFixed(1) + 'px,0) rotate(' + pose.a.toFixed(2) + 'deg) scale(' + pose.sx.toFixed(4) + ',' + pose.sy.toFixed(4) + ')';
    var glow = fin ? Math.sin(Math.PI * F.p) * 0.8 : a * (1 - b);
    swordEl.style.filter = 'drop-shadow(0 4px 8px rgba(0,0,0,.45))' + (glow > 0.01 ? ' drop-shadow(0 0 ' + (glow * 12).toFixed(1) + 'px rgba(255,203,154,' + (glow * 0.6).toFixed(2) + '))' : '');

    /* once embedded, a gold glint slides down the blade as the page scrolls */
    var max = doc.documentElement.scrollHeight - vh;
    var prog = max > 0 ? clamp(y / max, 0, 1) : 0;
    glintEl.setAttribute('opacity', b > 0.98 && !fin ? '1' : '0');
    glintEl.setAttribute('x', (600 * (1 - prog)).toFixed(1));
    if (fin && F.p > 0.45 && F.p < 0.6) {                            /* one flash along the blade before it goes in */
      glintEl.setAttribute('opacity', '1');
      glintEl.setAttribute('x', (640 * (1 - (F.p - 0.45) / 0.15)).toFixed(1));
    }

    if (b > 0.995 && !docked && !fin) {
      docked = true;
      swordEl.classList.remove('thud'); void swordEl.getBoundingClientRect(); swordEl.classList.add('thud');
    } else if (b < 0.9 && docked) { docked = false; swordEl.classList.remove('thud'); }
  }

  /* ---------- the finale: the katana sheathes itself under "Get in touch" ----------
     Reaching the bottom plays it on a clock (not tied to scroll): the sword pulls out of the right edge, spins
     across to a second saya that has risen under the contact box, and slides in from the left, the opposite way
     to the opening draw, finishing with a burst of sparks. F.p runs 0 to 1. Scrolling up runs it backwards,
     faster, onto whatever pose the scroll position asks for, so the opening animation is untouched. */
  var F = { p: 0, to: 0, raf: 0, last: 0, hit: -1, fx: null, fxRaf: 0 };
  var finSaya = sayaEl.cloneNode(true);
  finSaya.removeAttribute('id');
  finSaya.removeChild(finSaya.querySelector('defs'));            /* it shares the original saya's gradients */
  finSaya.setAttribute('class', 'kt-saya kt-saya-end');
  finSaya.style.visibility = 'hidden';
  sayaEl.parentNode.appendChild(finSaya);

  function finaleAim(y) {
    var left = doc.documentElement.scrollHeight - innerHeight - y;
    var to = F.to;
    if ($('#contact') && left < 60 && y > innerHeight) to = 1;
    else if (left > 160) to = 0;
    if (to === F.to) return;
    F.to = to;
    if (!to) { F.hit = -1; endSparks(); }
    if (reduceMotion()) { F.p = to; return; }
    if (!F.raf) { F.last = performance.now(); F.raf = requestAnimationFrame(finaleTick); }
  }
  function finaleTick(now) {
    var dt = clamp((now - F.last) / 1000, 0, 0.05); F.last = now;
    if (F.p < F.to) {
      F.p = Math.min(1, F.p + dt / 2.5);
      if (F.p === 1) { F.hit = performance.now(); burstSparks(); }
    } else if (F.p > F.to) F.p = Math.max(0, F.p - dt / 0.9);
    F.raf = 0;
    katanaFrame(scrollY);
    var recoiling = F.hit >= 0 && performance.now() - F.hit < 500;
    if (!F.raf && (F.p !== F.to || recoiling)) F.raf = requestAnimationFrame(finaleTick);
  }
  /* Where the finale puts everything, in viewport coordinates: centred in the gap between the box and the footer. */
  function finaleSpot() {
    var box = $('#contact .cta').getBoundingClientRect(), foot = $('#footer').getBoundingClientRect();
    var W = doc.documentElement.clientWidth, s = Math.min(0.5, W * 0.9 / 998);
    var end = W / 2 + 499 * s;                                   /* right-hand end of the saya; hilt + saya span 998 units */
    return { s: s, end: end, mouth: end - 712 * s, y: (box.bottom + foot.top) / 2 };
  }
  function finalePose(base) {
    var p = F.p;
    if (p <= 0) { finSaya.style.visibility = 'hidden'; return null; }
    var spot = finaleSpot(), s = spot.s;
    var recoil = 0;
    if (F.hit >= 0) {
      var t = (performance.now() - F.hit) / 1000;
      if (t < 0.5) recoil = Math.sin(t * 34) * 7 * Math.exp(-t * 9);
    }
    var rise = eIO(clamp((p - 0.08) / 0.34, 0, 1));
    finSaya.style.visibility = 'visible';
    finSaya.style.opacity = rise.toFixed(3);
    finSaya.style.transform = 'translate3d(' + (spot.end + recoil).toFixed(1) + 'px,' + (spot.y + (1 - rise) * 70).toFixed(1) + 'px,0) scale(' + (-s).toFixed(4) + ',' + s.toFixed(4) + ')';

    var startTip = spot.mouth - 6, homeTip = spot.end - 22 * s;    /* blade about to enter, and fully home */
    if (p >= 0.45) {                                                /* sliding in, mirrored: tip to the right, hilt to the left */
      var tip;
      if (p < 0.56) tip = startTip;                                            /* poised at the mouth */
      else if (p < 0.88) tip = lerp(startTip, homeTip - 80 * s, eIO((p - 0.56) / 0.32));
      else if (p < 0.95) tip = homeTip - 80 * s;                               /* a held breath */
      else tip = lerp(homeTip - 80 * s, homeTip, Math.pow((p - 0.95) / 0.05, 2));   /* click */
      return { x: tip + recoil, y: spot.y, a: -540, sx: s, sy: -s };           /* -540 = facing 180 after a full turn */
    }
    /* flight: move the middle of the sword along an arc while it spins about that middle and rolls over */
    var k = p / 0.45, e = eIO(k), M = 488;
    var r0 = base.a * Math.PI / 180;
    var from = { x: base.x + Math.cos(r0) * M * base.sx, y: base.y + Math.sin(r0) * M * base.sx };
    var to = { x: startTip - M * s, y: spot.y };
    var ang = lerp(base.a, -540, e), sc = lerp(base.sx, s, e);
    var roll = lerp(base.sy, -s, eIO(clamp((k - 0.55) / 0.45, 0, 1)));
    var mx = lerp(from.x, to.x, e), my = lerp(from.y, to.y, e) - Math.sin(Math.PI * e) * innerHeight * 0.12;
    var r = ang * Math.PI / 180;
    return { x: mx - Math.cos(r) * M * sc, y: my - Math.sin(r) * M * sc, a: ang, sx: sc, sy: roll };
  }
  function endSparks() {
    if (F.fxRaf) cancelAnimationFrame(F.fxRaf);
    F.fxRaf = 0;
    if (F.fx) { F.fx.remove(); F.fx = null; }
  }
  function burstSparks() {
    endSparks();
    if (reduceMotion()) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    var cv = F.fx = h('canvas', { class: 'sheath-fx', 'aria-hidden': 'true' });
    cv.width = W * dpr; cv.height = H * dpr; doc.body.appendChild(cv);
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    var sparks = [];
    for (var i = 0; i < 70; i++) {
      var ang = Math.random() * Math.PI * 2, v = 90 + Math.random() * 420;
      sparks.push({ x: 0, y: 0, vx: Math.cos(ang) * v * 0.75, vy: Math.sin(ang) * v - 60, life: 0.45 + Math.random() * 0.75,
        col: Math.random() < 0.5 ? '255,230,201' : Math.random() < 0.6 ? '255,203,154' : '42,166,163' });
    }
    var t = 0, last = performance.now();
    function frame(now) {
      var dt = clamp((now - last) / 1000, 0, 0.05); last = now; t += dt;
      var spot = finaleSpot(), ox = spot.mouth, oy = spot.y;
      c.clearRect(0, 0, W, H);
      var flash = Math.max(0, 1 - t / 0.45);
      if (flash) {                                                 /* a four-point star and a ring at the mouth of the saya */
        var wide = 30 + 110 * (1 - flash), tall = 16 + 46 * (1 - flash);
        c.fillStyle = 'rgba(255,240,220,' + flash.toFixed(3) + ')';
        c.shadowColor = '#FFCB9A'; c.shadowBlur = 22;
        c.beginPath();
        c.moveTo(ox - wide, oy); c.quadraticCurveTo(ox, oy, ox, oy - tall); c.quadraticCurveTo(ox, oy, ox + wide, oy);
        c.quadraticCurveTo(ox, oy, ox, oy + tall); c.quadraticCurveTo(ox, oy, ox - wide, oy); c.fill();
        c.strokeStyle = 'rgba(255,203,154,' + (flash * 0.8).toFixed(3) + ')'; c.lineWidth = 2;
        c.beginPath(); c.arc(ox, oy, 8 + 90 * (1 - flash), 0, Math.PI * 2); c.stroke();
      }
      c.shadowBlur = 8;
      sparks.forEach(function (p) {
        if (t > p.life) return;
        p.vx *= Math.exp(-dt * 3); p.vy = p.vy * Math.exp(-dt * 3) + 420 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var fade = 1 - t / p.life, x = ox + p.x, y = oy + p.y;
        c.strokeStyle = 'rgba(' + p.col + ',' + fade.toFixed(3) + ')'; c.shadowColor = 'rgb(' + p.col + ')';
        c.lineWidth = 1 + 2 * fade;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * 0.035, y - p.vy * 0.035); c.stroke();
      });
      if (t < 1.25) F.fxRaf = requestAnimationFrame(frame); else endSparks();
    }
    F.fxRaf = requestAnimationFrame(frame);
  }

  /* ---------- chapters: pinned rail, progress, fade between sections ----------
     Each chapter's rail is position: sticky (see style.css), so the chapter name stays put while you read the
     chapter and is carried away when the chapter ends. Here we only add the polish that CSS cannot do:
       --p        how far through the chapter you are (0 to 1), drives the progress line and the ghost numeral
       opacity    the rail fades in as its chapter arrives and out as the next one takes over
       .on        which entry of the rail index you are currently reading */
  var chapters = $$('.sec').map(function (sec) {
    return {
      sec: sec, rail: $('.sec-rail', sec), bar: $('.rail-bar i', sec), ghost: $('.rail-ghost', sec),
      links: $$('.rail-index a', sec).map(function (a) { return { a: a, el: doc.getElementById(a.getAttribute('data-target')) }; }),
      active: -1
    };
  });
  function chapterFrame() {
    var vh = innerHeight, rm = reduceMotion();
    chapters.forEach(function (c) {
      var r = c.sec.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;          /* far away: nothing to update */
      var span = r.height - vh, p = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
      c.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (!rm) {
        var inn = eIO(clamp((vh - r.top) / (vh * 0.55), 0, 1)), out = eIO(clamp((vh - r.bottom) / (vh * 0.55), 0, 1));
        c.rail.style.opacity = Math.min(inn, 1 - out).toFixed(3);
        c.ghost.style.transform = 'translate3d(0,' + ((0.5 - p) * 14).toFixed(2) + 'vh,0)';
      } else { c.rail.style.opacity = ''; c.ghost.style.transform = ''; }
      if (c.links.length) {
        var act = 0;
        c.links.forEach(function (l, i) { if (i && l.el && l.el.getBoundingClientRect().top < vh * 0.42) act = i; });
        if (act !== c.active) {
          c.active = act;
          c.links.forEach(function (l, i) { l.a.classList.toggle('on', i === act); if (i === act) l.a.setAttribute('aria-current', 'location'); else l.a.removeAttribute('aria-current'); });
        }
      }
    });
  }
  /* rail index: scroll to a part of the chapter */
  function scrollToPart(id) {
    var el = doc.getElementById(id); if (!el) return;
    var compact = innerWidth <= 960, top = el.getBoundingClientRect().top + scrollY;
    var y = el.classList.contains('sec') ? top : top - (compact ? 130 : 110);
    smoothTo(clamp(y, 0, doc.documentElement.scrollHeight - innerHeight), 700);
    history.replaceState(null, '', '#' + id);
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.rail-index a'); if (!a) return;
    e.preventDefault(); scrollToPart(a.getAttribute('data-target'));
  });
  /* links from before the sections were merged (/#projects, /#know, /#hobbies, /#contact) still land in the right place */
  function landOnHash() {
    var id = location.hash.slice(1), el = id && doc.getElementById(id); if (!el) return;
    var compact = innerWidth <= 960, top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, el.classList.contains('sec') ? top : Math.max(0, top - (compact ? 130 : 110)));
  }

  /* ---------- scroll-driven effects ---------- */
  var parts = $$('[data-speed]'), photoEl = $('#photo'), heroCopy = $('#hero-copy'), bar = $('#bar'), fill = $('#progress-fill');
  var depthEl = $('#depth'), lastY = scrollY, vel = 0, ticking = false;
  function onScroll() {
    var y = scrollY, vh = innerHeight;
    vel = vel * 0.8 + (y - lastY) * 0.2; lastY = y;
    if (!reduceMotion() && y < vh * 1.3) {
      parts.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * parseFloat(el.getAttribute('data-speed'))).toFixed(1) + 'px,0)'; });
      heroCopy.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
    }
    heroCopy.style.opacity = clamp(1 - (y - vh * 0.18) / (vh * 0.55), 0, 1).toFixed(3);
    if (!reduceMotion()) {
      moonTarget = -Math.min(y, vh * 1.6) * 0.4;                    /* down = anticlockwise, up = clockwise */
      if (!moonRaf) moonRaf = requestAnimationFrame(spinMoon);
    }
    var p = clamp(y / (vh * 0.42), 0, 1);
    photoEl.style.opacity = (1 - p).toFixed(3);
    photoEl.style.transform = 'translate3d(' + (-34 * p).toFixed(1) + 'px,' + (-70 * p - y * 0.05).toFixed(1) + 'px,0) rotate(' + (-5 - 9 * p).toFixed(2) + 'deg) scale(' + (1 - 0.22 * p).toFixed(3) + ')';
    photoEl.style.visibility = p >= 1 ? 'hidden' : 'visible';
    bar.classList.toggle('scrolled', y > vh * 0.45);
    var max = doc.documentElement.scrollHeight - vh;
    fill.style.transform = 'scaleY(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
    depthEl.style.opacity = (0.75 * (max > 0 ? clamp(y / max, 0, 1) : 0)).toFixed(3);   /* even, gradual: 75% overlay at the very bottom */
    katanaFrame(y);
    chapterFrame();
    follow();
    checkReveals();
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', function () { if (K.state === 'rest') toRest(); onScroll(); });

  /* reveal on enter + active section */
  doc.documentElement.classList.add('js');
  /* Reveal by position (an IntersectionObserver ignores fully clipped elements, so we check by hand). */
  var revealEls = $$('.reveal, .slash');
  function checkReveals() {
    var vh = innerHeight, limit = vh * 0.92;
    revealEls.forEach(function (el) {
      var top = el.getBoundingClientRect().top, shown = el.classList.contains('in');
      if (!shown && top < limit) el.classList.add('in');
      /* scrolled back up past it: put it back, so it plays again on the way down (gap avoids flicker) */
      else if (shown && top > vh + 60) el.classList.remove('in');
    });
  }
  if ('IntersectionObserver' in window) {
    var current = null;
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        current = e.target.id;
        $$('#menu-list a').forEach(function (a) { if (a.getAttribute('data-id') === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.sec').forEach(function (s) { io2.observe(s); });
  }

  /* ---------- wind streaks (canvas) ---------- */
  var cv = $('#wind'), g = cv.getContext('2d'), streaks = [], W = 0, H = 0;
  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = clamp(Math.round(W * H / 30000), 14, 44);
    streaks = [];
    for (var i = 0; i < n; i++) streaks.push({
      x: Math.random() * W, y: Math.random() * H, len: 80 + Math.random() * 220, sp: 0.25 + Math.random() * 0.75,
      a: 0.05 + Math.random() * 0.11, ph: Math.random() * 6.28, amp: 3 + Math.random() * 9, warm: Math.random() < 0.18
    });
  }
  function drawWind(move) {
    g.clearRect(0, 0, W, H);
    var boost = 1 + Math.min(Math.abs(vel), 40) * 0.12;
    streaks.forEach(function (s) {
      if (move) { s.x += s.sp * boost; s.ph += 0.01; if (s.x - s.len > W) { s.x = -s.len; s.y = Math.random() * H; } }
      var y = s.y, wob = Math.sin(s.ph) * s.amp;
      var grad = g.createLinearGradient(s.x - s.len, y, s.x, y);
      var col = s.warm ? '255,203,154' : '150,215,205';
      grad.addColorStop(0, 'rgba(' + col + ',0)'); grad.addColorStop(0.7, 'rgba(' + col + ',' + s.a + ')'); grad.addColorStop(1, 'rgba(' + col + ',0)');
      g.strokeStyle = grad; g.lineWidth = 1;
      g.beginPath(); g.moveTo(s.x - s.len, y); g.quadraticCurveTo(s.x - s.len / 2, y + wob, s.x, y + wob * 0.3); g.stroke();
    });
  }
  function windLoop() { drawWind(true); vel *= 0.96; requestAnimationFrame(windLoop); }
  sizeCanvas();
  addEventListener('resize', function () { sizeCanvas(); if (reduceMotion()) drawWind(false); });
  if (reduceMotion()) drawWind(false); else requestAnimationFrame(windLoop);

  /* ---------- ambient wind sound (synthesised, off by default) ---------- */
  var soundBtn = $('#sound'), audio = null, soundOn = false;
  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = new AC(), len = ctx.sampleRate * 6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch), last = 0;
      for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.6;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900;
    var gain = ctx.createGain(); gain.gain.value = 0;
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; var lfoG = ctx.createGain(); lfoG.gain.value = 260;
    lfo.connect(lfoG); lfoG.connect(bp.frequency);
    var lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.045; var lfo2G = ctx.createGain(); lfo2G.gain.value = 0.07;
    lfo2.connect(lfo2G); lfo2G.connect(gain.gain);
    src.connect(bp); bp.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    src.start(); lfo.start(); lfo2.start();
    return { ctx: ctx, gain: gain, bp: bp };
  }
  function setSound(on) {
    soundOn = on;
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', 'Wind sound, currently ' + (on ? 'on' : 'off'));
    soundBtn.classList.toggle('on', on);
    if (on) {
      if (!audio) audio = buildAudio();
      if (!audio) return;
      audio.ctx.resume();
      audio.gain.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.gain.gain.setTargetAtTime(0.16, audio.ctx.currentTime, 1.2);
    } else if (audio) {
      audio.gain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.4);
      setTimeout(function () { if (!soundOn && audio) audio.ctx.suspend(); }, 1600);
    }
  }
  soundBtn.addEventListener('click', function () { setSound(!soundOn); });

  /* ---------- contact box: a glow that follows the pointer ----------
     The glow eases toward the pointer each frame, so it flows after the mouse instead of jumping.
     Mouse and pen only: touch screens have no hover, so they keep the resting glow. */
  (function () {
    var box = $('.cta'); if (!box) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, last = 0;
    function loop(now) {
      var dt = last ? Math.min(now - last, 64) : 16; last = now;
      var k = reduceMotion() ? 1 : 1 - Math.exp(-dt / 90);        /* time-based easing: same feel at any frame rate */
      cx += (tx - cx) * k; cy += (ty - cy) * k;
      box.style.setProperty('--mx', cx.toFixed(1) + 'px');
      box.style.setProperty('--my', cy.toFixed(1) + 'px');
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) raf = requestAnimationFrame(loop);
      else { raf = 0; last = 0; }
    }
    function aim(e) {
      var r = box.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(loop);
    }
    box.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      var r = box.getBoundingClientRect();
      tx = cx = e.clientX - r.left; ty = cy = e.clientY - r.top;   /* start under the pointer, then trail it */
      box.style.setProperty('--mx', cx.toFixed(1) + 'px'); box.style.setProperty('--my', cy.toFixed(1) + 'px');
      box.classList.add('glow');
    });
    box.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') aim(e); });
    box.addEventListener('pointerleave', function () { box.classList.remove('glow'); });
  })();

  /* ---------- scribble on my name ----------
     With a mouse, the lettering is a canvas: the pointer turns into a pencil over it, and press-and-drag draws.
     The name itself is never changed. Ink goes on a separate canvas laid over it, masked to the white of the
     letters, and fades away a few seconds after the last stroke. The mask is rebuilt from the real letter
     positions using the same blur and threshold as the bubble filter in index.html, so the two line up. */
  (function () {
    var hero = $('#top'), name = $('#name'); if (!hero || !name || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var ink = h('canvas', { class: 'name-ink', 'aria-hidden': 'true' }), c = ink.getContext('2d');
    var PAD = 24, FADE_AFTER = 5000;
    var hit = null, drawing = false, drew = false, last = null, at = null, fadeTimer = 0, wipeTimer = 0;
    if (!c) return;
    name.parentNode.appendChild(ink);

    function canvas(w, ht) { var e = doc.createElement('canvas'); e.width = w; e.height = ht; return e; }
    function blurLine(src, dst, start, step, n, r) {                /* one box blur along a row or column */
      var sum = 0, i;
      for (i = 0; i <= r && i < n; i++) sum += src[start + i * step];
      for (i = 0; i < n; i++) {
        dst[start + i * step] = sum / (2 * r + 1);
        if (i + r + 1 < n) sum += src[start + (i + r + 1) * step];
        if (i - r >= 0) sum -= src[start + (i - r) * step];
      }
    }
    function build() {
      var box = name.getBoundingClientRect(); if (!box.width) return false;
      var cs = getComputedStyle(name), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = box.width + PAD * 2, ht = box.height + PAD * 2, W = Math.round(w * dpr), H = Math.round(ht * dpr);
      var glyphs = canvas(W, H), g = glyphs.getContext('2d');
      g.scale(dpr, dpr);
      g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = g.measureText('H'), range = doc.createRange();
      $$('span', name).forEach(function (span) {
        var text = span.firstChild;
        for (var i = 0; i < text.length; i++) {
          range.setStart(text, i); range.setEnd(text, i + 1);
          var r = range.getBoundingClientRect();
          var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
          g.fillText(text.data[i], r.left - box.left + PAD, r.top - box.top + PAD + (r.height - asc - desc) / 2 + asc);
        }
      });

      /* soften and threshold, which is what puffs the letters up (matches the three #bubble filters) */
      var size = innerWidth <= 700 ? [1.9, 2.1] : innerWidth <= 1100 || (innerHeight <= 700 && innerWidth >= 961) ? [3.6, 3.6] : [5, 5];
      var img = g.getImageData(0, 0, W, H), a = new Float32Array(W * H), b = new Float32Array(W * H), i, x, y;
      for (i = 0; i < a.length; i++) a[i] = img.data[i * 4 + 3] / 255;
      var br = Math.max(1, Math.round(size[0] * dpr));             /* three box blurs are close to a gaussian */
      for (var pass = 0; pass < 3; pass++) {
        for (y = 0; y < H; y++) blurLine(a, b, y * W, 1, W, br);
        for (x = 0; x < W; x++) blurLine(b, a, x, W, H, br);
      }
      for (i = 0; i < a.length; i++) img.data[i * 4 + 3] = 255 * clamp(a[i] * 14 - 5, 0, 1);
      var fill = canvas(W, H); fill.getContext('2d').putImageData(img, 0, 0);

      /* the area that counts as "on the lettering" also includes the teal outline around the fill */
      var wide = canvas(W, H), wg = wide.getContext('2d'), rad = size[1] * dpr;
      wg.drawImage(fill, 0, 0);
      for (i = 0; i < 12; i++) wg.drawImage(fill, Math.cos(i * Math.PI / 6) * rad, Math.sin(i * Math.PI / 6) * rad);
      hit = { data: wg.getImageData(0, 0, W, H).data, w: W, h: H, dpr: dpr };

      ink.width = W; ink.height = H;
      ink.style.width = W / dpr + 'px'; ink.style.height = H / dpr + 'px';
      ink.style.left = (name.offsetLeft - PAD) + 'px'; ink.style.top = (name.offsetTop - PAD) + 'px';
      var url = 'url(' + fill.toDataURL() + ')';
      ink.style.webkitMaskImage = url; ink.style.maskImage = url;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.lineCap = c.lineJoin = 'round'; c.lineWidth = clamp(parseFloat(cs.fontSize) / 22, 4, 8);
      c.strokeStyle = c.fillStyle = '#116466';
      return true;
    }
    function point(p) { var r = ink.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; }
    function onLetters(p) {
      if (!hit && !build()) return false;
      var q = point(p), x = Math.round(q.x * hit.dpr), y = Math.round(q.y * hit.dpr);
      return x >= 0 && y >= 0 && x < hit.w && y < hit.h && hit.data[(y * hit.w + x) * 4 + 3] > 60;
    }
    function pencil(on) { hero.classList.toggle('penciling', on); }
    function update(target) { pencil(drawing || (!!at && !!target && hero.contains(target) && onLetters(at))); }
    function keep() { clearTimeout(fadeTimer); clearTimeout(wipeTimer); ink.classList.remove('fade'); }
    function fadeLater() {
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(function () {
        ink.classList.add('fade');
        wipeTimer = setTimeout(wipe, 900);
      }, FADE_AFTER);
    }
    function wipe() { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ink.width, ink.height); c.restore(); ink.classList.remove('fade'); }
    function line(from, to) { c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(to.x, to.y); c.stroke(); }

    addEventListener('pointerdown', function (e) {
      drew = false;
      if (e.pointerType !== 'mouse' || e.button !== 0 || !hero.contains(e.target)) return;
      at = { x: e.clientX, y: e.clientY };
      if (!onLetters(at)) return;
      e.preventDefault();                                           /* no text selection or image dragging */
      drawing = drew = true; keep(); pencil(true);
      last = point(at);
      c.beginPath(); c.arc(last.x, last.y, c.lineWidth / 2, 0, Math.PI * 2); c.fill();
    });
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      at = { x: e.clientX, y: e.clientY };
      if (drawing) {
        if (!(e.buttons & 1)) { stop(); update(e.target); return; }
        var q = point(at); line(last, q); last = q;
      } else update(e.target);
    });
    function stop() { if (!drawing) return; drawing = false; fadeLater(); }
    addEventListener('pointerup', function (e) { stop(); update(e.target); });
    addEventListener('pointercancel', stop);
    addEventListener('blur', stop);
    /* a stroke that starts over a link underneath must not also follow the link */
    addEventListener('click', function (e) { if (drew && e.detail) { drew = false; e.preventDefault(); e.stopPropagation(); } }, true);
    addEventListener('scroll', function () { if (at) update(doc.elementFromPoint(at.x, at.y)); }, { passive: true });
    function stale() { stop(); keep(); wipe(); hit = null; pencil(false); }
    addEventListener('resize', stale);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(stale);
  })();

  /* ---------- the hole in the capital A ----------
     The bubble filter closes up the small triangle inside an A, so a dot matching the ones in the other letters is
     laid over it. Its place comes from the Fredoka outline (in ems from the letter's origin and baseline), so it is
     only shown once that font has loaded. It sits above the scribble layer, like a real hole would. */
  (function () {
    var name = $('#name'), span = name && $('.name-2', name);
    if (!span || span.textContent.charAt(0) !== 'A' || !doc.fonts || !doc.fonts.load) return;
    doc.fonts.load('700 100px Fredoka').then(function (faces) {
      if (!faces.length) return;
      var dot = h('i', { class: 'name-hole', 'aria-hidden': 'true' });
      name.parentNode.appendChild(dot);
      var g = doc.createElement('canvas').getContext('2d'), range = doc.createRange();
      function place() {
        var cs = getComputedStyle(name), em = parseFloat(cs.fontSize);
        g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        var m = g.measureText('A'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
        range.setStart(span.firstChild, 0); range.setEnd(span.firstChild, 1);
        var r = range.getBoundingClientRect(), box = name.getBoundingClientRect();
        var x = name.offsetLeft + r.left - box.left + 0.355 * em;
        var y = name.offsetTop + r.top - box.top + (r.height - asc - desc) / 2 + asc - 0.325 * em;
        dot.style.fontSize = em + 'px';
        dot.style.left = x + 'px'; dot.style.top = y + 'px';
      }
      place();
      addEventListener('resize', place);
    });
  })();

  /* ---------- start ---------- */
  var moonLink = $('.moon'), moonBall = $('.moon-ball'), katanaWrap = $('#katana');
  var slashOverlay = null, slashVeil = null, slashRaf = 0;

  function resetPlayTransition() {
    if (slashRaf) cancelAnimationFrame(slashRaf);
    slashRaf = 0;
    katanaTransitioning = false;
    if (katanaWrap) katanaWrap.classList.remove('slashing');
    if (moonLink) moonLink.classList.remove('slashed');
    if (swordEl) swordEl.style.opacity = '';
    if (slashOverlay) { slashOverlay.remove(); slashOverlay = null; }
    if (slashVeil) { slashVeil.remove(); slashVeil = null; }
  }

  function startKatanaPlayTransition() {
    if (katanaTransitioning) return;
    katanaTransitioning = true;
    if (katanaWrap) katanaWrap.classList.add('slashing');
    finSaya.style.visibility = 'hidden';

    var W = innerWidth, vh = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var y = scrollY, u = clamp(y / (vh * 0.95), 0, 1);
    var a0 = eIO(clamp(u / 0.52, 0, 1)), b0 = eIO(clamp((u - 0.5) / 0.5, 0, 1));
    var sx = Math.max(14, W * 0.03);
    var s0 = clamp((W * 0.94 - sx) / 1698, 0.3, 0.85);
    var sy = vh - Math.max(58, vh * 0.09);
    var narrow = W < 900;
    var sd = clamp((vh - 92 - 90) / 976, 0.28, narrow ? 0.4 : 0.62);
    var xD = narrow ? W - 2 : W - 10 - 26 * sd, yD = 92 + 976 * sd;

    var startTipX = lerp(sx + 22 * s0 + a0 * 700 * s0, xD, b0);
    var startTipY = lerp(sy, yD, b0);
    var startAng = -90 * b0;
    var startScale = lerp(s0, sd, b0);
    var unsheathedTipX = sx + 22 * s0 + 700 * s0;

    var rect = (moonBall || moonLink).getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var R = rect.width / 2;
    var slashScale = clamp(R / 155, 0.48, 0.82);

    var windTip = { x: cx + R * 1.12, y: cy - R * 1.18, a: -18, s: slashScale };
    var endTip = { x: cx - R * 2.15, y: cy + R * 1.62, a: -62, s: slashScale * 1.06 };
    var settleTip = { x: endTip.x - R * 0.28, y: endTip.y + R * 0.22, a: -66, s: endTip.s };

    slashVeil = doc.createElement('div');
    slashVeil.className = 'slash-veil';
    doc.body.appendChild(slashVeil);

    slashOverlay = doc.createElement('canvas');
    slashOverlay.className = 'slash-fx';
    slashOverlay.width = Math.round(W * dpr);
    slashOverlay.height = Math.round(vh * dpr);
    doc.body.appendChild(slashOverlay);
    var fctx = slashOverlay.getContext('2d');
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var sparks = [], slashArcAlpha = 0, ringR = R * 0.35, ringAlpha = 0, impacted = false;
    var slashAngle = Math.atan2(endTip.y - windTip.y, endTip.x - windTip.x);

    function spawnSlashParticles() {
      slashArcAlpha = 1;
      ringAlpha = 0.95;
      var dirX = Math.cos(slashAngle), dirY = Math.sin(slashAngle);
      for (var i = 0; i < 80; i++) {
        var along = (Math.random() - 0.5) * R * 2.3;
        var spread = (Math.random() - 0.5) * R * 0.32;
        var px = cx + dirX * along - dirY * spread;
        var py = cy + dirY * along + dirX * spread;
        var velAlong = (0.35 + Math.random() * 0.95) * (180 + Math.random() * 340);
        var velPerp = (Math.random() - 0.5) * 260;
        var paletteRoll = Math.random();
        var color = paletteRoll < 0.45 ? '255,230,201' : paletteRoll < 0.85 ? '255,203,154' : paletteRoll < 0.95 ? '217,176,140' : '42,166,163';
        sparks.push({
          x: px, y: py,
          vx: dirX * velAlong - dirY * velPerp,
          vy: dirY * velAlong + dirX * velPerp - 35,
          r: 1.5 + Math.random() * 3.4,
          life: 0,
          maxLife: 1.75 + Math.random() * 0.55,
          twinkle: Math.random() * Math.PI * 2,
          color: color
        });
      }
    }

    var t0 = performance.now(), prevNow = t0;
    var TOTAL_S = 2.75;

    function frame(now) {
      var dt = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;
      var t = (now - t0) / 1000;

      /* sword & saya choreography */
      var curX, curY, curA, curS, swordAlpha = 1, glow = 0.7;
      if (t < 0.42) {
        var u1 = eIO(t / 0.42);
        var sayaOp = (1 - b0) * (1 - u1);
        sayaEl.style.transform = 'translate3d(' + (sx - u1 * (sx + 540 * s0)).toFixed(1) + 'px,' + (sy + u1 * 32).toFixed(1) + 'px,0) scale(' + s0.toFixed(4) + ')';
        sayaEl.style.opacity = sayaOp.toFixed(3);
        sayaEl.style.visibility = sayaOp <= 0.01 ? 'hidden' : 'visible';

        curX = lerp(startTipX, unsheathedTipX, u1);
        curY = startTipY;
        curA = startAng;
        curS = startScale;
        glow = 0.35 + u1 * 0.65;
        glintEl.setAttribute('opacity', '1');
        glintEl.setAttribute('x', (650 * (1 - u1)).toFixed(1));
      } else if (t < 0.72) {
        sayaEl.style.visibility = 'hidden';
        var u2 = eIO((t - 0.42) / 0.30);
        curX = lerp(unsheathedTipX, windTip.x, u2);
        curY = lerp(startTipY, windTip.y, u2);
        curA = lerp(startAng, windTip.a, u2);
        curS = lerp(startScale, windTip.s, u2);
        glow = 0.9;
        glintEl.setAttribute('opacity', '1');
        glintEl.setAttribute('x', (180 * u2).toFixed(1));
      } else if (t < 0.96) {
        var u3 = 1 - Math.pow(1 - clamp((t - 0.72) / 0.24, 0, 1), 3);
        curX = lerp(windTip.x, endTip.x, u3);
        curY = lerp(windTip.y, endTip.y, u3);
        curA = lerp(windTip.a, endTip.a, u3);
        curS = lerp(windTip.s, endTip.s, u3);
        glow = 1.25;
        glintEl.setAttribute('opacity', '1');
        glintEl.setAttribute('x', (600 * u3).toFixed(1));

        if (!impacted && u3 >= 0.36) {
          impacted = true;
          if (moonLink) moonLink.classList.add('slashed');
          spawnSlashParticles();
        }
      } else {
        var u4 = clamp((t - 0.96) / 0.7, 0, 1);
        var easeOut = 1 - Math.pow(1 - u4, 2);
        curX = lerp(endTip.x, settleTip.x, easeOut);
        curY = lerp(endTip.y, settleTip.y, easeOut);
        curA = lerp(endTip.a, settleTip.a, easeOut);
        curS = settleTip.s;
        glow = Math.max(0.2, 1.1 - u4 * 0.9);
        swordAlpha = clamp(1 - (t - 1.5) / 0.65, 0, 1);
        glintEl.setAttribute('opacity', swordAlpha > 0.1 ? '0.6' : '0');
      }

      swordEl.style.opacity = swordAlpha.toFixed(3);
      swordEl.style.transform = 'translate3d(' + curX.toFixed(1) + 'px,' + curY.toFixed(1) + 'px,0) rotate(' + curA.toFixed(2) + 'deg) scale(' + curS.toFixed(4) + ')';
      swordEl.style.filter = 'drop-shadow(0 6px 12px rgba(0,0,0,.5)) drop-shadow(0 0 ' + (glow * 16).toFixed(1) + 'px rgba(255,203,154,' + Math.min(1, glow * 0.75).toFixed(2) + '))';

      /* dark emerald screen transition */
      if (t > 2.05) {
        slashVeil.style.opacity = eIO(clamp((t - 2.05) / 0.62, 0, 1)).toFixed(3);
      }

      /* gold slash arc + 2-second gold particle canvas */
      fctx.clearRect(0, 0, W, vh);
      if (slashArcAlpha > 0.01) {
        slashArcAlpha = Math.max(0, slashArcAlpha - dt * 1.75);
        fctx.save();
        fctx.translate(cx, cy);
        fctx.rotate(slashAngle);
        var arcLen = R * 3.1;
        var grad = fctx.createLinearGradient(-arcLen / 2, 0, arcLen / 2, 0);
        grad.addColorStop(0, 'rgba(255,203,154,0)');
        grad.addColorStop(0.5, 'rgba(255,244,226,' + slashArcAlpha.toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255,203,154,0)');
        fctx.strokeStyle = grad;
        fctx.shadowColor = 'rgba(255,203,154,' + slashArcAlpha.toFixed(3) + ')';
        fctx.shadowBlur = 24;
        fctx.lineWidth = 4.5 * slashArcAlpha;
        fctx.beginPath();
        fctx.moveTo(-arcLen / 2, 0);
        fctx.lineTo(arcLen / 2, 0);
        fctx.stroke();
        fctx.restore();
      }

      if (ringAlpha > 0.01) {
        ringR += (R * 2.5 - ringR) * (1 - Math.exp(-dt * 4.5));
        ringAlpha = Math.max(0, ringAlpha - dt * 1.15);
        fctx.save();
        fctx.beginPath();
        fctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        fctx.strokeStyle = 'rgba(255,203,154,' + ringAlpha.toFixed(3) + ')';
        fctx.lineWidth = 2.2;
        fctx.stroke();
        fctx.restore();
      }

      for (var i = sparks.length - 1; i >= 0; i--) {
        var sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) { sparks.splice(i, 1); continue; }
        sp.vx *= Math.exp(-dt * 1.45);
        sp.vy = sp.vy * Math.exp(-dt * 1.35) + 46 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        var prog = sp.life / sp.maxLife;
        var fade = (1 - prog * prog) * (0.68 + 0.32 * Math.sin(sp.life * 14 + sp.twinkle));
        fctx.save();
        fctx.shadowColor = 'rgba(' + sp.color + ',' + fade.toFixed(3) + ')';
        fctx.shadowBlur = 10;
        fctx.fillStyle = 'rgba(' + sp.color + ',' + clamp(fade, 0, 1).toFixed(3) + ')';
        fctx.beginPath();
        fctx.arc(sp.x, sp.y, sp.r * (1 - prog * 0.45), 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
      }

      if (t < TOTAL_S) {
        slashRaf = requestAnimationFrame(frame);
      } else {
        window.location.href = '/play';
      }
    }

    slashRaf = requestAnimationFrame(frame);
  }

  if (moonLink) {
    moonLink.addEventListener('click', function (e) {
      if (reduceMotion()) return;
      e.preventDefault();
      startKatanaPlayTransition();
    });
  }
  addEventListener('pageshow', function (e) {
    if (e.persisted || katanaTransitioning) {
      resetPlayTransition();
      onScroll();
    }
  });

  toRest(); onScroll();
  if (location.hash && doc.getElementById(location.hash.slice(1))) {
    requestAnimationFrame(function () { landOnHash(); onScroll(); });
  }
  window.__portfolio = { jumpTo: jumpTo, state: function () { return K.state; }, kunai: function () { return { x: K.x, y: K.y, a: K.a }; } };
})();
