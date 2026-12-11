(function () {
  'use strict';

  var canvas = document.getElementById('court');
  var ctx = canvas.getContext('2d');
  var srStatus = document.getElementById('sr-status');
  var backBtn = document.getElementById('back-btn');
  /* create the media query list once: .matches stays live, and this is called thousands of times per frame while aiming */
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = function () {
    return !!(reduceMotionQuery && reduceMotionQuery.matches);
  };

  /* ---------- portfolio sections & 1-line preview descriptions ---------- */
  var SUMMARIES = {
    about: 'ISE student at UL — background, key skills & career interests',
    learn: 'Core strengths, guiding values & teamwork evidence',
    know: 'Java, Python, C, DevOps tools, education & experience',
    projects: 'Robocode, Hardware Analysis Tool, CI/CD Blog & Snooker Modelling',
    talks: 'Notes & reflections from guest speakers and industry talks',
    industry: 'Reflections from Career Connect & employer networking',
    beyond: 'Activities, volunteering & leadership outside the classroom',
    year: 'First-year growth, required toolkits & STAR reflections',
    next: '12-month goals & curated reading and learning resources',
    hobbies: 'Basketball, table tennis, pool, reading, anime & chess',
    contact: 'Connect on LinkedIn, GitHub or email'
  };

  function buildSections() {
    var C = window.SITE || {};
    var has = function (v) {
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === 'string') return v.trim() !== '';
      return v !== null && v !== undefined && v !== false;
    };
    var list = [];
    list.push({ id: 'about', label: 'About' });
    if (C.learn) list.push({ id: 'learn', label: 'Learn more' });
    if (C.know) list.push({ id: 'know', label: 'What I know' });
    if (C.projects && has(C.projects.items)) list.push({ id: 'projects', label: 'Projects' });
    if (C.talks && has(C.talks.items)) list.push({ id: 'talks', label: 'Talks' });
    if (C.industry && has(C.industry.items)) list.push({ id: 'industry', label: 'Industry' });
    if (C.beyond && has(C.beyond.items)) list.push({ id: 'beyond', label: 'Beyond class' });
    if (C.year) list.push({ id: 'year', label: 'This year' });
    if (C.next) list.push({ id: 'next', label: 'Next steps' });
    if (C.hobbies && has(C.hobbies.items)) list.push({ id: 'hobbies', label: 'Hobbies' });
    if (C.contact) list.push({ id: 'contact', label: 'Contact' });

    if (list.length <= 1) {
      list = [
        { id: 'about', label: 'About' },
        { id: 'learn', label: 'Learn more' },
        { id: 'know', label: 'What I know' },
        { id: 'projects', label: 'Projects' },
        { id: 'talks', label: 'Talks' },
        { id: 'industry', label: 'Industry' },
        { id: 'beyond', label: 'Beyond class' },
        { id: 'year', label: 'This year' },
        { id: 'next', label: 'Next steps' },
        { id: 'hobbies', label: 'Hobbies' },
        { id: 'contact', label: 'Contact' }
      ];
    }

    return list.map(function (sec) {
      return { id: sec.id, label: sec.label, summary: SUMMARIES[sec.id] || ('Jump to ' + sec.label) };
    });
  }

  var SECTIONS = buildSections();

  /* ---------- state & layout constants ---------- */
  var DT = 1 / 120;
  var CATCH = 1.55; // scoring window as a multiple of the rim half-width: forgiving on purpose
  var MIN_PULL = 14;
  var BOB_SPEED = 0.95;

  var W = 0;
  var H = 0;
  var dpr = 1;
  var G = 1400;
  var ballR = 31;
  var maxPull = 135;
  var maxSpeed = 1750;
  var launchX = 0;
  var launchY = 0;
  var bobAmp = 6;

  var hoops = [];
  var streaks = [];
  var particles = [];
  var rings = [];
  var trail = [];

  var gameState = 'ready'; // 'ready' | 'flying' | 'scored'
  var ball = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, omega: 0, alpha: 1 };

  var isDragging = false;
  var activePointerId = null;
  var dragStart = { x: 0, y: 0 };
  var dragCur = { x: 0, y: 0 };
  var prediction = { points: [], hitIndex: -1 };
  var lockedIndex = -1;
  var lastAnnouncedIndex = -1;

  var flightTime = 0;
  var missTimer = -1;
  var scoredHoop = null;
  var swishTime = 0;
  var navigated = false;
  var idleTime = 0;
  var physicsTime = 0;
  var physicsAcc = 0;
  var lastFrame = 0;
  var hasShot = false; // the hand hint goes away once the visitor has taken a shot
  var squash = 0;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hoopYAt(hp, timeSec) {
    var amp = reduceMotion() ? 0 : bobAmp;
    return hp.baseY + Math.sin(timeSec * BOB_SPEED + hp.bobPhase) * amp;
  }

  /* ---------- responsive two-tier semi-circular hoop layout ---------- */
  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgDirty = true;

    var n = SECTIONS.length;
    var isDesktop = W >= 680;
    var tiers;

    if (isDesktop) {
      var topCount = Math.ceil(n / 2);
      tiers = [SECTIONS.slice(0, topCount), SECTIONS.slice(topCount)];
    } else {
      var r1 = Math.ceil(n / 3);
      var r2 = Math.ceil((n - r1) / 2);
      tiers = [SECTIONS.slice(0, r1), SECTIONS.slice(r1, r1 + r2), SECTIONS.slice(r1 + r2)];
    }

    var maxCols = tiers.reduce(function (m, r) { return Math.max(m, r.length); }, 1);
    var sidePad = clamp(W * 0.06, 26, 92);
    var spanW = Math.max(260, W - sidePad * 2);
    var slotW = spanW / maxCols;

    var hoopUnit = isDesktop
      ? clamp(Math.min(slotW * 0.132, H * 0.03), 16, 22)
      : clamp(slotW * 0.175, 13, 17);
    ballR = hoopUnit * 1.55;
    var rimHalfW = hoopUnit * 1.65;
    var bbW = rimHalfW * 2.55;
    var bbH = bbW * 0.66;
    bobAmp = clamp(H * 0.0075, 4, 6.5);

    var prevHighlights = {};
    hoops.forEach(function (hp) { prevHighlights[hp.id] = hp.highlight; });
    hoops = [];

    if (isDesktop) {
      var t1Count = tiers[0].length;
      var t2Count = tiers[1].length;
      var t1BaseY = clamp(H * 0.175, 118, 168);
      var t2BaseY = clamp(H * 0.365, 248, 330);
      var arcDrop1 = clamp(H * 0.075, 42, 74);
      var arcDrop2 = clamp(H * 0.068, 36, 66);

      tiers[0].forEach(function (sec, i) {
        var u = t1Count > 1 ? (i - (t1Count - 1) / 2) / ((t1Count - 1) / 2) : 0;
        var hx = W / 2 + u * (spanW * 0.45);
        var baseY = t1BaseY + u * u * arcDrop1;
        hoops.push({
          id: sec.id,
          label: sec.label,
          summary: sec.summary,
          tier: 0,
          x: hx,
          baseY: baseY,
          y: baseY,
          bobPhase: i * 0.85,
          rimHalfW: rimHalfW,
          bbW: bbW,
          bbH: bbH,
          highlight: prevHighlights[sec.id] || 0,
          swishAnim: 0
        });
      });

      tiers[1].forEach(function (sec, j) {
        /* stagger horizontally right between Tier 1 columns */
        var u = t1Count > 1 ? ((j + 0.5) - (t1Count - 1) / 2) / ((t1Count - 1) / 2) : 0;
        var hx = W / 2 + u * (spanW * 0.45);
        var baseY = t2BaseY + u * u * arcDrop2;
        hoops.push({
          id: sec.id,
          label: sec.label,
          summary: sec.summary,
          tier: 1,
          x: hx,
          baseY: baseY,
          y: baseY,
          bobPhase: (j + t1Count) * 0.85 + 0.5,
          rimHalfW: rimHalfW,
          bbW: bbW,
          bbH: bbH,
          highlight: prevHighlights[sec.id] || 0,
          swishAnim: 0
        });
      });
    } else {
      var mobStartY = clamp(H * 0.16, 112, 142);
      var mobGap = clamp(H * 0.135, 96, 124);
      tiers.forEach(function (row, rIdx) {
        var cnt = row.length;
        var rowSpan = cnt * slotW;
        var startX = (W - rowSpan) / 2 + slotW / 2;
        row.forEach(function (sec, cIdx) {
          var u = cnt > 1 ? (cIdx - (cnt - 1) / 2) / ((cnt - 1) / 2) : 0;
          var hx = startX + cIdx * slotW;
          var baseY = mobStartY + rIdx * mobGap + u * u * 18;
          hoops.push({
            id: sec.id,
            label: sec.label,
            summary: sec.summary,
            tier: rIdx,
            x: hx,
            baseY: baseY,
            y: baseY,
            bobPhase: (rIdx * 4 + cIdx) * 0.85,
            rimHalfW: rimHalfW,
            bbW: bbW,
            bbH: bbH,
            highlight: prevHighlights[sec.id] || 0,
            swishAnim: 0
          });
        });
      });
    }

    launchX = W / 2;
    launchY = H - clamp(H * 0.165, 108, 152);
    maxPull = Math.min(clamp(Math.min(W, H) * 0.19, 92, 142), (H - launchY) * 0.92);
    G = clamp(1380 * (H / 760), 1020, 1750);

    var maxReachDx = W * 0.52;
    var topRimY = hoops.length ? hoops[0].baseY : 130;
    var riseNeeded = Math.max(240, launchY - topRimY + 120);
    var vyReq = Math.sqrt(2 * G * riseNeeded);
    var tFlight = (vyReq + Math.sqrt(2 * G * 120)) / G;
    var vxReq = maxReachDx / Math.max(0.75, tFlight);
    maxSpeed = Math.max(1450, Math.hypot(vxReq, vyReq) * 1.28);

    hoops.forEach(function (hp) { hp.y = hoopYAt(hp, idleTime); });

    if (gameState === 'ready' && !isDragging) {
      ball.x = launchX;
      ball.y = launchY;
    }

    buildBallSprite();
    initStreaks();
  }

  function initStreaks() {
    var count = clamp(Math.round((W * H) / 42000), 10, 32);
    streaks = [];
    for (var i = 0; i < count; i++) {
      streaks.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: 70 + Math.random() * 190,
        sp: 0.2 + Math.random() * 0.55,
        a: 0.04 + Math.random() * 0.08,
        ph: Math.random() * Math.PI * 2,
        amp: 2 + Math.random() * 7,
        warm: Math.random() < 0.22
      });
    }
  }

  function resetBall() {
    gameState = 'ready';
    ball.x = launchX;
    ball.y = launchY;
    ball.vx = 0;
    ball.vy = 0;
    ball.omega = 0;
    ball.alpha = 1;
    trail = [];
    flightTime = 0;
    missTimer = -1;
    scoredHoop = null;
    physicsAcc = 0;
    squash = 0;
    canvas.classList.remove('flying');
  }

  /* ---------- shared deterministic physics step ---------- */
  function stepBall(s, dt, timeAtStep, allowWallBounce) {
    var prevX = s.x;
    var prevY = s.y;

    s.vy += G * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.omega * dt;

    if (allowWallBounce) {
      if (s.x < ballR) {
        s.x = ballR;
        s.vx = Math.abs(s.vx) * 0.72;
        s.omega *= 0.8;
      } else if (s.x > W - ballR) {
        s.x = W - ballR;
        s.vx = -Math.abs(s.vx) * 0.72;
        s.omega *= 0.8;
      }
    }

    var scoredIndex = -1;
    if (s.vy > 0) {
      for (var i = 0; i < hoops.length; i++) {
        var hp = hoops[i];
        var hy = hoopYAt(hp, timeAtStep);
        if (prevY <= hy && s.y > hy && s.vy > 0) {
          var frac = (hy - prevY) / (s.y - prevY);
          var crossX = prevX + (s.x - prevX) * frac;
          if (Math.abs(crossX - hp.x) <= hp.rimHalfW * CATCH) {
            scoredIndex = i;
            break;
          }
        }
      }
    }

    return scoredIndex;
  }

  function computeSpin(vx) {
    return clamp(vx / 115 + (vx >= 0 ? -4.2 : 4.2), -14, 14);
  }

  /* ---------- slingshot aiming & trajectory prediction ---------- */
  function getPullData() {
    var rawX = dragStart.x - dragCur.x;
    var rawY = dragStart.y - dragCur.y;
    var mag = Math.hypot(rawX, rawY);
    if (mag < 0.001) {
      return { pullX: 0, pullY: 0, mag: 0, ballX: launchX, ballY: launchY, vx: 0, vy: 0 };
    }
    var clampedMag = Math.min(mag, maxPull);
    var nx = rawX / mag;
    var ny = rawY / mag;
    var pullX = nx * clampedMag;
    var pullY = ny * clampedMag;
    var power = clampedMag / maxPull;
    var speed = power * maxSpeed;

    return {
      pullX: pullX,
      pullY: pullY,
      mag: clampedMag,
      ballX: launchX - pullX * 0.36,
      ballY: launchY - pullY * 0.36,
      vx: nx * speed,
      vy: ny * speed
    };
  }

  function predictTrajectory(bx, by, vx, vy) {
    var sim = {
      x: bx,
      y: by,
      vx: vx,
      vy: vy,
      angle: ball.angle,
      omega: computeSpin(vx)
    };
    var pts = [];
    var hitIndex = -1;
    var maxSteps = 290;

    for (var step = 0; step < maxSteps; step++) {
      var stepTime = idleTime + (step + 1) * DT;
      var hit = stepBall(sim, DT, stepTime, true);
      if (step % 4 === 0) {
        pts.push({ x: sim.x, y: sim.y });
      }
      if (hit >= 0) {
        pts.push({ x: hoops[hit].x, y: hoopYAt(hoops[hit], stepTime) + 10 });
        hitIndex = hit;
        break;
      }
      if (sim.y > H + 24) break;
    }

    return { points: pts, hitIndex: hitIndex };
  }

  function updateAim() {
    var d = getPullData();
    ball.x = d.ballX;
    ball.y = d.ballY;

    if (d.mag >= MIN_PULL) {
      prediction = predictTrajectory(d.ballX, d.ballY, d.vx, d.vy);
      lockedIndex = prediction.hitIndex;
    } else {
      prediction = { points: [], hitIndex: -1 };
      lockedIndex = -1;
    }

    canvas.classList.toggle('locked', lockedIndex >= 0);

    if (lockedIndex >= 0 && lockedIndex !== lastAnnouncedIndex) {
      lastAnnouncedIndex = lockedIndex;
      if (srStatus) srStatus.textContent = 'Aimed at ' + hoops[lockedIndex].label + ': ' + hoops[lockedIndex].summary;
    } else if (lockedIndex === -1) {
      lastAnnouncedIndex = -1;
    }
  }

  /* ---------- pointer events (mouse + touch) ---------- */
  function getCanvasPos(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (gameState === 'scored') return;
    if (gameState === 'flying') {
      if (flightTime > 0.25 || missTimer >= 0) {
        resetBall();
      } else {
        return;
      }
    }

    var pos = getCanvasPos(e);
    isDragging = true;
    activePointerId = e.pointerId;
    dragStart = { x: pos.x, y: pos.y };
    dragCur = { x: pos.x, y: pos.y };
    canvas.classList.add('aiming');
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateAim();
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!isDragging || e.pointerId !== activePointerId) return;
    dragCur = getCanvasPos(e);
    updateAim();
  });

  function finishDrag(e, cancelled) {
    if (!isDragging || e.pointerId !== activePointerId) return;
    if (!cancelled) dragCur = getCanvasPos(e);
    var d = getPullData();

    isDragging = false;
    activePointerId = null;
    canvas.classList.remove('aiming', 'locked');
    prediction = { points: [], hitIndex: -1 };

    if (!cancelled && d.mag >= MIN_PULL) {
      gameState = 'flying';
      hasShot = true;
      ball.x = d.ballX;
      ball.y = d.ballY;
      ball.vx = d.vx;
      ball.vy = d.vy;
      ball.omega = computeSpin(d.vx);
      trail = [{ x: ball.x, y: ball.y }];
      flightTime = 0;
      missTimer = -1;
      physicsTime = idleTime;
      physicsAcc = 0;
      canvas.classList.add('flying');
    } else {
      lockedIndex = -1;
      ball.x = launchX;
      ball.y = launchY;
    }
  }

  canvas.addEventListener('pointerup', function (e) { finishDrag(e, false); });
  canvas.addEventListener('pointercancel', function (e) { finishDrag(e, true); });

  /* ---------- keyboard navigation ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      window.location.href = '/';
    }
  });

  if (backBtn) {
    backBtn.addEventListener('click', function () {
      navigated = true;
    });
  }

  /* ---------- swish & celebration effects ---------- */
  function triggerScore(index) {
    var hp = hoops[index];
    gameState = 'scored';
    scoredHoop = hp;
    lockedIndex = index;
    hp.highlight = 1;
    hp.swishAnim = 1;
    swishTime = 0;
    ball.vx *= 0.25;
    ball.vy = Math.max(ball.vy * 0.45, 200);
    ball.omega *= 0.5;
    canvas.classList.remove('flying', 'aiming', 'locked');

    rings.push({ x: hp.x, y: hp.y + 4, r: hp.rimHalfW * 0.48, maxR: hp.rimHalfW * 2.6, alpha: 1 });

    for (var i = 0; i < 26; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 75 + Math.random() * 230;
      particles.push({
        x: hp.x + (Math.random() - 0.5) * hp.rimHalfW,
        y: hp.y + 8 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        r: 2.2 + Math.random() * 3.4,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.38,
        peach: Math.random() < 0.75
      });
    }

    if (srStatus) {
      srStatus.textContent = 'Swish! Navigating to ' + hp.label + '.';
    }
  }

  /* ---------- update loop ---------- */
  function update(dt) {
    idleTime += dt;
    squash = Math.max(0, squash - dt * 7);

    for (var i = 0; i < hoops.length; i++) {
      var hp = hoops[i];
      hp.y = hoopYAt(hp, idleTime);
      var target = (lockedIndex === i && (isDragging || gameState === 'scored')) ? 1 : 0;
      hp.highlight += (target - hp.highlight) * (1 - Math.exp(-dt * 14));
      if (hp.swishAnim > 0) {
        hp.swishAnim = Math.max(0, hp.swishAnim - dt * 1.35);
      }
    }

    if (isDragging && gameState === 'ready') {
      updateAim();
    }

    for (var j = rings.length - 1; j >= 0; j--) {
      var rg = rings[j];
      rg.r += (rg.maxR - rg.r) * (1 - Math.exp(-dt * 7));
      rg.alpha -= dt * 1.5;
      if (rg.alpha <= 0) rings.splice(j, 1);
    }

    for (var k = particles.length - 1; k >= 0; k--) {
      var pt = particles[k];
      pt.life += dt;
      pt.vy += 420 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life >= pt.maxLife) particles.splice(k, 1);
    }

    if (gameState === 'flying') {
      flightTime += dt;
      physicsAcc = Math.min(physicsAcc + dt, 0.08);
      while (physicsAcc >= DT) {
        physicsTime += DT;
        var hit = stepBall(ball, DT, physicsTime, true);
        physicsAcc -= DT;
        if (hit >= 0) {
          triggerScore(hit);
          break;
        }
        if (ball.y > H - ballR) {
          ball.y = H - ballR;
          ball.vy = -Math.abs(ball.vy) * 0.56;
          ball.vx *= 0.85;
          ball.omega = ball.vx / ballR;
          squash = 1;
          if (missTimer < 0) missTimer = 0;
        }
      }

      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 22) trail.shift();

      if (gameState === 'flying') {
        if (missTimer >= 0) {
          missTimer += dt;
          if (missTimer > 0.65) {
            lockedIndex = -1;
            resetBall();
          }
        } else if (flightTime > 3.2) {
          lockedIndex = -1;
          resetBall();
        }
      }
    } else if (gameState === 'scored' && scoredHoop) {
      swishTime += dt;
      ball.vy += G * 0.35 * dt;
      ball.x += (scoredHoop.x - ball.x) * (1 - Math.exp(-dt * 12));
      ball.y += ball.vy * dt;
      ball.angle += ball.omega * dt;
      ball.alpha = clamp(1 - swishTime / 0.58, 0, 1);

      if (swishTime < 0.35) {
        trail.push({ x: ball.x, y: ball.y });
        if (trail.length > 22) trail.shift();
      } else if (trail.length > 0) {
        trail.shift();
      }

      var delay = reduceMotion() ? 0.25 : 0.75;
      if (swishTime >= delay && !navigated) {
        navigated = true;
        window.location.href = '/#' + scoredHoop.id;
      }
    }
  }

  /* ---------- rendering helpers ---------- */
  function roundRectPath(x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawStreaks() {
    /* ambient wind streaks matching homepage */
    if (!reduceMotion()) {
      streaks.forEach(function (s) {
        s.x += s.sp;
        s.ph += 0.01;
        if (s.x - s.len > W) {
          s.x = -s.len;
          s.y = Math.random() * H;
        }
        var wob = Math.sin(s.ph) * s.amp;
        var grad = ctx.createLinearGradient(s.x - s.len, s.y, s.x, s.y);
        var col = s.warm ? '255,203,154' : '150,215,205';
        grad.addColorStop(0, 'rgba(' + col + ',0)');
        grad.addColorStop(0.7, 'rgba(' + col + ',' + s.a + ')');
        grad.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x - s.len, s.y);
        ctx.quadraticCurveTo(s.x - s.len / 2, s.y + wob, s.x, s.y + wob * 0.3);
        ctx.stroke();
      });
    }
  }

  /* The spotlight and court markings never change between frames, so they are painted once into an
     offscreen canvas and copied across each frame. Repainting a full-screen gradient 60 times a second
     was the biggest cost on this page. layout() marks the cache dirty whenever the size changes. */
  var bgCanvas = document.createElement('canvas');
  var bgCtx = bgCanvas.getContext('2d');
  var bgDirty = true;

  function drawCourtBackground() {
    drawStreaks();
    if (bgDirty) {
      bgCanvas.width = canvas.width;
      bgCanvas.height = canvas.height;
      var screenCtx = ctx;
      ctx = bgCtx;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCourtStatic();
      ctx = screenCtx;
      bgDirty = false;
    }
    ctx.drawImage(bgCanvas, 0, 0, W, H);
  }

  function paintCourtStatic() {
    ctx.save();

    /* subtle radial spotlight behind launch zone */
    var spot = ctx.createRadialGradient(launchX, launchY, ballR * 0.5, launchX, launchY, Math.max(W, H) * 0.34);
    spot.addColorStop(0, 'rgba(255, 203, 154, 0.14)');
    spot.addColorStop(0.35, 'rgba(42, 166, 163, 0.10)');
    spot.addColorStop(1, 'rgba(26, 33, 31, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    /* architectural court markings */
    var courtW = Math.min(W * 0.9, 1140);
    var courtLeft = (W - courtW) / 2;
    var courtTop = clamp(H * 0.095, 70, 96);
    var courtBot = H - 18;
    var keyW = clamp(courtW * 0.34, 210, 380);
    var keyH = clamp((courtBot - courtTop) * 0.44, 190, 340);
    var keyLeft = W / 2 - keyW / 2;
    var ftY = courtTop + keyH;
    var ftRadius = keyW * 0.38;

    /* outer court boundary lines */
    ctx.strokeStyle = 'rgba(209, 232, 226, 0.10)';
    ctx.lineWidth = 1.5;
    roundRectPath(courtLeft, courtTop, courtW, courtBot - courtTop, 18);
    ctx.stroke();

    /* painted key / lane box */
    var keyGrad = ctx.createLinearGradient(W / 2, courtTop, W / 2, ftY);
    keyGrad.addColorStop(0, 'rgba(17, 100, 102, 0.18)');
    keyGrad.addColorStop(1, 'rgba(17, 100, 102, 0.06)');
    ctx.fillStyle = keyGrad;
    ctx.fillRect(keyLeft, courtTop, keyW, keyH);

    ctx.strokeStyle = 'rgba(42, 166, 163, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(keyLeft, courtTop, keyW, keyH);

    /* lane hash tick marks */
    for (var tick = 1; tick <= 3; tick++) {
      var ty = courtTop + keyH * (0.24 * tick);
      ctx.beginPath();
      ctx.moveTo(keyLeft - 9, ty);
      ctx.lineTo(keyLeft, ty);
      ctx.moveTo(keyLeft + keyW, ty);
      ctx.lineTo(keyLeft + keyW + 9, ty);
      ctx.stroke();
    }

    /* free-throw circle (solid lower shooting arc, dashed upper half) */
    ctx.strokeStyle = 'rgba(255, 203, 154, 0.16)';
    ctx.beginPath();
    ctx.arc(W / 2, ftY, ftRadius, 0, Math.PI, false);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = 'rgba(42, 166, 163, 0.20)';
    ctx.beginPath();
    ctx.arc(W / 2, ftY, ftRadius, Math.PI, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();

    /* full 3-point arc framing the court */
    var threeCenterY = courtTop + clamp(keyH * 0.22, 40, 76);
    var threeR = Math.min(courtW * 0.46, Math.max(keyW * 0.9, (launchY - threeCenterY) * 0.88));
    var cornerXOffset = Math.min(courtW * 0.44, threeR * 0.96);
    var cornerAngle = Math.acos(clamp(cornerXOffset / threeR, -1, 1));

    ctx.strokeStyle = 'rgba(255, 203, 154, 0.15)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(W / 2 - cornerXOffset, courtTop);
    ctx.lineTo(W / 2 - cornerXOffset, threeCenterY + Math.sin(cornerAngle) * threeR);
    ctx.arc(W / 2, threeCenterY, threeR, Math.PI - cornerAngle, cornerAngle, true);
    ctx.lineTo(W / 2 + cornerXOffset, courtTop);
    ctx.stroke();

    /* launch tee architectural rings & floor shadow */
    ctx.strokeStyle = 'rgba(255, 203, 154, 0.20)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(launchX, launchY, ballR * 1.75, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(42, 166, 163, 0.22)';
    ctx.beginPath();
    ctx.arc(launchX, launchY, ballR * 2.3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    ctx.fillStyle = 'rgba(42, 166, 163, 0.16)';
    ctx.beginPath();
    ctx.ellipse(launchX, launchY + ballR + 10, ballR * 1.35, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawHoopBack(hp) {
    var hl = hp.highlight;
    var sc = 1 + 0.14 * hl;

    ctx.save();
    ctx.translate(hp.x, hp.y);
    ctx.scale(sc, sc);

    var bx = -hp.bbW / 2;
    var by = -hp.bbH * 0.78;

    /* translucent glass backboard */
    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.52 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 22 * hl;
    }
    roundRectPath(bx, by, hp.bbW, hp.bbH, 9);
    var glassGrad = ctx.createLinearGradient(bx, by, bx + hp.bbW, by + hp.bbH);
    glassGrad.addColorStop(0, hl > 0.05 ? 'rgba(255, 203, 154, 0.18)' : 'rgba(209, 232, 226, 0.11)');
    glassGrad.addColorStop(0.55, 'rgba(44, 53, 49, 0.54)');
    glassGrad.addColorStop(1, 'rgba(17, 100, 102, 0.22)');
    ctx.fillStyle = glassGrad;
    ctx.fill();

    /* subtle diagonal glass sheen */
    ctx.save();
    roundRectPath(bx, by, hp.bbW, hp.bbH, 9);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.beginPath();
    ctx.moveTo(bx + hp.bbW * 0.12, by);
    ctx.lineTo(bx + hp.bbW * 0.36, by);
    ctx.lineTo(bx + hp.bbW * 0.16, by + hp.bbH);
    ctx.lineTo(bx - hp.bbW * 0.08, by + hp.bbH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    roundRectPath(bx, by, hp.bbW, hp.bbH, 9);
    ctx.lineWidth = 1.5 + hl * 1.1;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(' + Math.round(lerp(155, 255, hl)) + ',' + Math.round(lerp(181, 203, hl)) + ',' + Math.round(lerp(173, 154, hl)) + ',' + (0.62 + 0.38 * hl).toFixed(3) + ')'
      : 'rgba(209, 232, 226, 0.34)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    /* peach shooter's square */
    var sqW = hp.bbW * 0.44;
    var sqH = hp.bbH * 0.44;
    roundRectPath(-sqW / 2, -sqH - 2, sqW, sqH, 3);
    ctx.lineWidth = 1.6 + hl * 0.8;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(255, 227, 199, ' + (0.7 + 0.3 * hl).toFixed(3) + ')'
      : 'rgba(255, 203, 154, 0.65)';
    ctx.stroke();

    /* back rim arc */
    ctx.beginPath();
    ctx.ellipse(0, 0, hp.rimHalfW, 6, 0, Math.PI, Math.PI * 2);
    ctx.lineWidth = 3.2 + hl * 1.3;
    ctx.strokeStyle = hl > 0.05 ? '#FFCB9A' : '#c98856';
    ctx.stroke();

    /* section label pill above backboard */
    var labelY = by - 16;
    var fontSize = clamp(Math.round(hp.bbW * 0.155), 11, 15);
    ctx.font = '700 ' + fontSize + 'px "Chakra Petch", "Segoe UI", system-ui, sans-serif';
    var tw = ctx.measureText(hp.label).width;
    var pillW = tw + 18;
    var pillH = fontSize + 11;

    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.8 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 18 * hl;
    }

    roundRectPath(-pillW / 2, labelY - pillH / 2, pillW, pillH, 999);
    ctx.fillStyle = hl > 0.05
      ? 'rgba(255, 203, 154, ' + (0.18 + 0.14 * hl).toFixed(3) + ')'
      : 'rgba(26, 33, 31, 0.84)';
    ctx.fill();
    ctx.lineWidth = 1.1 + 0.7 * hl;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(255, 203, 154, ' + (0.5 + 0.5 * hl).toFixed(3) + ')'
      : 'rgba(67, 84, 78, 0.85)';
    ctx.stroke();

    ctx.shadowBlur = hl > 0.02 ? 12 * hl : 0;
    ctx.fillStyle = hl > 0.25 ? '#FFCB9A' : '#D1E8E2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hp.label, 0, labelY + 0.5);

    ctx.restore();
  }

  function drawHoopFront(hp) {
    var hl = hp.highlight;
    var sc = 1 + 0.14 * hl;
    var swish = hp.swishAnim;
    var sway = swish > 0 ? Math.sin((1 - swish) * Math.PI * 5) * swish * 11 : 0;
    var netH = hp.rimHalfW * 1.05 + (swish > 0 ? Math.sin((1 - swish) * Math.PI) * 8 : 0);
    var topHalf = hp.rimHalfW - 2;
    var botHalf = hp.rimHalfW * 0.56 + (swish > 0 ? Math.sin((1 - swish) * Math.PI) * 10 : 0);

    ctx.save();
    ctx.translate(hp.x, hp.y);
    ctx.scale(sc, sc);

    /* nylon net */
    ctx.strokeStyle = hl > 0.2 || swish > 0
      ? 'rgba(255, 227, 199, ' + (0.58 + 0.35 * Math.max(hl, swish)).toFixed(3) + ')'
      : 'rgba(209, 232, 226, 0.42)';
    ctx.lineWidth = 1.3;

    var cols = 5;
    for (var i = 0; i <= cols; i++) {
      var u = i / cols;
      var tx = lerp(-topHalf, topHalf, u);
      var bx = lerp(-botHalf, botHalf, u) + sway * (0.4 + 0.6 * u);
      var cx = (tx + bx) / 2 + sway * 0.7;
      var cy = netH * 0.55;
      ctx.beginPath();
      ctx.moveTo(tx, 1);
      ctx.quadraticCurveTo(cx, cy, bx, netH);
      ctx.stroke();
    }

    for (var row = 1; row <= 3; row++) {
      var v = row / 3.4;
      var rowHalf = lerp(topHalf, botHalf, v);
      var ry = netH * v;
      ctx.beginPath();
      ctx.moveTo(-rowHalf + sway * v, ry);
      ctx.quadraticCurveTo(sway * v, ry + 3, rowHalf + sway * v, ry);
      ctx.stroke();
    }

    /* front rim arc + highlight glow */
    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.9 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 18 * hl;
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, hp.rimHalfW, 6, 0, 0, Math.PI);
    ctx.lineWidth = 4 + hl * 1.9;
    ctx.strokeStyle = hl > 0.05 ? '#FFCB9A' : '#D9B08C';
    ctx.stroke();

    ctx.fillStyle = hl > 0.05 ? '#FFE3C7' : '#FFCB9A';
    ctx.beginPath();
    ctx.arc(-hp.rimHalfW, 0, 2.6 + hl * 0.9, 0, Math.PI * 2);
    ctx.arc(hp.rimHalfW, 0, 2.6 + hl * 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSlingshotBand(d) {
    if (!isDragging || d.mag < 4) return;
    var anchorOffset = ballR * 1.35;
    var leftAnchor = { x: launchX - anchorOffset, y: launchY + 4 };
    var rightAnchor = { x: launchX + anchorOffset, y: launchY + 4 };
    var pullBack = {
      x: ball.x - (d.pullX / (d.mag || 1)) * ballR * 0.45,
      y: ball.y - (d.pullY / (d.mag || 1)) * ballR * 0.45
    };
    var isLocked = lockedIndex >= 0;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = isLocked ? 'rgba(255, 203, 154, 0.9)' : 'rgba(42, 166, 163, 0.76)';

    ctx.beginPath();
    ctx.moveTo(leftAnchor.x, leftAnchor.y);
    ctx.lineTo(pullBack.x, pullBack.y);
    ctx.lineTo(rightAnchor.x, rightAnchor.y);
    ctx.stroke();

    ctx.fillStyle = isLocked ? '#FFCB9A' : '#2aa6a3';
    ctx.beginPath();
    ctx.arc(leftAnchor.x, leftAnchor.y, 3.8, 0, Math.PI * 2);
    ctx.arc(rightAnchor.x, rightAnchor.y, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawTrajectory() {
    if (!isDragging || prediction.points.length === 0) return;
    var pts = prediction.points;
    var locked = prediction.hitIndex >= 0;

    ctx.save();
    for (var i = 1; i < pts.length; i++) {
      var t = i / pts.length;
      var alpha = (1 - t * 0.72) * (locked ? 0.95 : 0.62);
      var r = lerp(4.0, 2.1, t);
      ctx.beginPath();
      ctx.arc(pts[i].x, pts[i].y, r, 0, Math.PI * 2);
      if (locked) {
        ctx.shadowColor = 'rgba(255, 203, 154, 0.75)';
        ctx.shadowBlur = 9;
        ctx.fillStyle = 'rgba(255, 203, 154, ' + alpha.toFixed(3) + ')';
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(209, 232, 226, ' + alpha.toFixed(3) + ')';
      }
      ctx.fill();
    }

    if (locked) {
      var hp = hoops[prediction.hitIndex];
      var pulse = 1 + Math.sin(idleTime * 8) * 0.1;
      ctx.shadowColor = 'rgba(255, 203, 154, 0.9)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(255, 203, 154, 0.88)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, hp.rimHalfW * 0.45 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMotionTrail() {
    if (trail.length < 2) return;
    ctx.save();
    for (var i = 0; i < trail.length - 1; i++) {
      var u = (i + 1) / trail.length;
      var pt = trail[i];
      var r = ballR * (0.18 + 0.56 * u);
      var a = u * u * 0.34 * ball.alpha;
      if (a <= 0.008) continue;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 203, 154, ' + a.toFixed(3) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  /* Leather, pebble grain and seams are painted once into a sprite that spins with the ball.
     The lighting is drawn on top each frame so it stays put while the ball rotates. */
  var ballSprite = document.createElement('canvas');

  function buildBallSprite() {
    var size = Math.ceil(ballR * 2 * dpr);
    ballSprite.width = size;
    ballSprite.height = size;
    var g = ballSprite.getContext('2d');
    g.setTransform(size / 200, 0, 0, size / 200, size / 2, size / 2); // draw on a radius-100 ball

    g.beginPath();
    g.arc(0, 0, 100, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#E8782F';
    g.fillRect(-100, -100, 200, 200);

    /* pebble grain on a staggered grid */
    for (var row = 0, y = -100; y <= 100; y += 9, row++) {
      for (var x = -100 + (row % 2) * 5; x <= 100; x += 10) {
        g.fillStyle = 'rgba(112, 42, 8, 0.28)';
        g.beginPath();
        g.arc(x, y, 2.5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255, 196, 138, 0.22)';
        g.beginPath();
        g.arc(x - 1.2, y - 1.2, 1.4, 0, Math.PI * 2);
        g.fill();
      }
    }

    g.strokeStyle = '#2b1a12';
    g.lineWidth = 7.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -102);
    g.lineTo(0, 102);
    g.moveTo(-102, 0);
    g.lineTo(102, 0);
    g.moveTo(-70, -74);
    g.bezierCurveTo(-24, -38, -24, 38, -70, 74);
    g.moveTo(70, -74);
    g.bezierCurveTo(24, -38, 24, 38, 70, 74);
    g.stroke();
  }

  function drawBasketball() {
    if (ball.alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = ball.alpha;

    /* idle invite pulse when sitting on tee */
    if (gameState === 'ready' && !isDragging) {
      var pulse = (idleTime * 0.8) % 1;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballR + 8 + pulse * 14, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 203, 154, ' + ((1 - pulse) * 0.36).toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    /* squash against the floor, keeping the bottom edge planted */
    if (squash > 0 && !reduceMotion()) {
      ctx.translate(ball.x, ball.y + ballR);
      ctx.scale(1 + 0.18 * squash, 1 - 0.18 * squash);
      ctx.translate(-ball.x, -ball.y - ballR);
    }

    /* outer soft glow */
    ctx.shadowColor = lockedIndex >= 0
      ? 'rgba(255, 170, 90, 0.7)'
      : 'rgba(255, 150, 70, 0.42)';
    ctx.shadowBlur = lockedIndex >= 0 ? 34 : 22;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballR, 0, Math.PI * 2);
    ctx.fillStyle = '#E8782F';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.angle - 0.38);
    ctx.drawImage(ballSprite, -ballR, -ballR, ballR * 2, ballR * 2);
    ctx.restore();

    /* fixed spherical highlight and shadow */
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballR, 0, Math.PI * 2);
    var hi = ctx.createRadialGradient(
      ball.x - ballR * 0.36, ball.y - ballR * 0.44, ballR * 0.04,
      ball.x - ballR * 0.36, ball.y - ballR * 0.44, ballR * 0.85
    );
    hi.addColorStop(0, 'rgba(255, 240, 220, 0.55)');
    hi.addColorStop(1, 'rgba(255, 240, 220, 0)');
    ctx.fillStyle = hi;
    ctx.fill();

    var sh = ctx.createRadialGradient(
      ball.x - ballR * 0.25, ball.y - ballR * 0.3, ballR * 0.55,
      ball.x - ballR * 0.1, ball.y - ballR * 0.12, ballR * 1.2
    );
    sh.addColorStop(0, 'rgba(40, 14, 4, 0)');
    sh.addColorStop(1, 'rgba(40, 14, 4, 0.66)');
    ctx.fillStyle = sh;
    ctx.fill();

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();

    ctx.restore();
  }

  /* ---------- hand hint: presses the ball, pulls back, lets go ---------- */
  function handShape() {
    /* pointing hand, fingertip at (0, 0) */
    roundRectPath(-4.5, 0, 9, 26, 4.5); ctx.stroke(); ctx.fill();
    roundRectPath(3, 13, 8, 17, 4); ctx.stroke(); ctx.fill();
    roundRectPath(9.5, 15.5, 7.5, 16, 3.75); ctx.stroke(); ctx.fill();
    roundRectPath(-13, 19, 12, 9, 4.5); ctx.stroke(); ctx.fill();
    roundRectPath(-7, 19, 24, 21, 9); ctx.stroke(); ctx.fill();
  }

  function drawHandHint() {
    if (hasShot || isDragging || gameState !== 'ready') return;

    var still = reduceMotion();
    var t = still ? 0 : (idleTime % 2.4) / 2.4;
    var u = clamp((t - 0.2) / 0.45, 0, 1);
    var pull = u * u * (3 - 2 * u); // eased 0 to 1
    var alpha = still ? 0.8 : 0.85 * clamp(Math.min(t / 0.15, (1 - t) / 0.18), 0, 1);
    var dist = Math.min(58, H - launchY - 52);
    var hx = ball.x + 4;
    var hy = ball.y + 6 + dist * pull;

    ctx.save();
    ctx.globalAlpha = alpha;

    /* dotted track showing the pull direction */
    ctx.fillStyle = 'rgba(209, 232, 226, 0.7)';
    for (var d = ballR + 8; d < dist * pull + 6; d += 9) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y + d, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(hx, hy);
    ctx.rotate(-0.32);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(26, 33, 31, 0.75)';
    ctx.fillStyle = '#E4F1ED';
    handShape();
    ctx.restore();
  }

  function drawTargetTooltip() {
    if (!isDragging || lockedIndex < 0) return;
    var hp = hoops[lockedIndex];
    var text = hp.summary;
    if (!text) return;

    ctx.save();
    var fontSize = W < 680 ? 12 : 13;
    ctx.font = '500 ' + fontSize + 'px "Albert Sans", "Segoe UI", system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    var padX = 14;
    var boxW = Math.min(W - 24, tw + padX * 2);
    var boxH = fontSize + 15;

    var sc = 1 + 0.14 * hp.highlight;
    var aboveY = hp.y - hp.bbH * 0.78 * sc - 42 * sc - boxH / 2;
    var belowY = hp.y + hp.rimHalfW * 1.42 * sc + boxH / 2 + 10;
    var ty = (hp.tier === 0 && aboveY >= 78) ? aboveY : belowY;
    var tx = clamp(hp.x, boxW / 2 + 12, W - boxW / 2 - 12);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 18;
    roundRectPath(tx - boxW / 2, ty - boxH / 2, boxW, boxH, 999);
    ctx.fillStyle = 'rgba(26, 33, 31, 0.94)';
    ctx.fill();

    ctx.shadowColor = 'rgba(255, 203, 154, 0.35)';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 203, 154, 0.72)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFE3C7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, tx, ty + 0.5, boxW - padX * 1.4);
    ctx.restore();
  }

  function drawEffects() {
    rings.forEach(function (rg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 203, 154, ' + clamp(rg.alpha, 0, 1).toFixed(3) + ')';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    });

    particles.forEach(function (pt) {
      var a = clamp(1 - pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.fillStyle = pt.peach
        ? 'rgba(255, 203, 154, ' + a.toFixed(3) + ')'
        : 'rgba(209, 232, 226, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (gameState === 'scored' && scoredHoop) {
      var pop = clamp(swishTime / 0.18, 0, 1);
      var rise = swishTime * 22;
      ctx.save();
      ctx.globalAlpha = pop;
      ctx.font = '700 16px "Chakra Petch", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255, 203, 154, 0.85)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFCB9A';
      ctx.fillText('SWISH! → ' + scoredHoop.label, scoredHoop.x, scoredHoop.y + scoredHoop.rimHalfW * 1.5 - rise * 0.35);
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawCourtBackground();

    for (var i = 0; i < hoops.length; i++) {
      drawHoopBack(hoops[i]);
    }

    var pullData = isDragging ? getPullData() : null;
    if (pullData) drawSlingshotBand(pullData);
    drawTrajectory();
    drawMotionTrail();

    if (gameState === 'scored') {
      drawBasketball();
      for (var j = 0; j < hoops.length; j++) {
        drawHoopFront(hoops[j]);
      }
    } else {
      for (var k = 0; k < hoops.length; k++) {
        drawHoopFront(hoops[k]);
      }
      drawBasketball();
    }

    drawHandHint();
    drawEffects();
    drawTargetTooltip();
  }

  function loop(now) {
    var dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  /* Back/forward cache (e.g. swiping back) restores the page exactly as it was left, mid-swish with the
     ball faded out and navigation already used up, so start a fresh round. */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    navigated = false;
    isDragging = false;
    activePointerId = null;
    lockedIndex = -1;
    lastAnnouncedIndex = -1;
    prediction = { points: [], hitIndex: -1 };
    particles = [];
    rings = [];
    hoops.forEach(function (hp) {
      hp.highlight = 0;
      hp.swishAnim = 0;
    });
    canvas.classList.remove('aiming', 'locked');
    if (srStatus) srStatus.textContent = '';
    lastFrame = 0;
    resetBall();
  });

  window.addEventListener('resize', layout);
  layout();
  resetBall();
  requestAnimationFrame(loop);

  /* Expose lightweight inspection hook for automated browser testing */
  window.__playGame = {
    getState: function () {
      return {
        gameState: gameState,
        lockedIndex: lockedIndex,
        lockedId: lockedIndex >= 0 ? hoops[lockedIndex].id : null,
        launch: { x: launchX, y: launchY },
        ball: { x: ball.x, y: ball.y },
        maxPull: maxPull,
        hoops: hoops.map(function (hp) {
          return { id: hp.id, label: hp.label, summary: hp.summary, x: hp.x, y: hp.y, rimHalfW: hp.rimHalfW, highlight: hp.highlight };
        })
      };
    }
  };
})();
