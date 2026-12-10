(function () {
  'use strict';

  var canvas = document.getElementById('court');
  var ctx = canvas.getContext('2d');
  var srStatus = document.getElementById('sr-status');
  var backBtn = document.getElementById('back-btn');
  var reduceMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ---------- portfolio sections (synced with content.js / main.js) ---------- */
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
      return [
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
    return list;
  }

  var SECTIONS = buildSections();

  /* ---------- state & layout constants ---------- */
  var DT = 1 / 120;
  var POST_R = 4;
  var MIN_PULL = 14;

  var W = 0;
  var H = 0;
  var dpr = 1;
  var G = 1400;
  var ballR = 17;
  var maxPull = 140;
  var maxSpeed = 1650;
  var launchX = 0;
  var launchY = 0;

  var hoops = [];
  var streaks = [];
  var particles = [];
  var rings = [];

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
  var physicsAcc = 0;
  var lastFrame = 0;

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* ---------- responsive court & hoop layout ---------- */
  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var n = SECTIONS.length;
    var rows;
    if (W >= 960) {
      rows = [SECTIONS.slice(0)];
    } else if (W >= 560) {
      var mid = Math.ceil(n / 2);
      rows = [SECTIONS.slice(0, mid), SECTIONS.slice(mid)];
    } else {
      var r1 = Math.ceil(n / 3);
      var r2 = Math.ceil((n - r1) / 2);
      rows = [
        SECTIONS.slice(0, r1),
        SECTIONS.slice(r1, r1 + r2),
        SECTIONS.slice(r1 + r2)
      ];
    }

    var maxCols = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 1);
    var sidePad = clamp(W * 0.035, 18, 56);
    var spanW = Math.max(240, W - sidePad * 2);
    var slotW = spanW / maxCols;

    ballR = W >= 960
      ? clamp(slotW * 0.165, 14, 19)
      : clamp(slotW * 0.175, 12.5, 17);
    var rimHalfW = ballR * 1.58;
    var bbW = rimHalfW * 2.42;
    var bbH = bbW * 0.66;

    var topStartY = clamp(H * 0.15, 108, 144);
    var rowGap = rows.length === 1 ? 0 : clamp((H * 0.34) / rows.length, 88, 118);

    var prevHighlights = {};
    hoops.forEach(function (hp) { prevHighlights[hp.id] = hp.highlight; });
    hoops = [];

    rows.forEach(function (row, rIdx) {
      var count = row.length;
      var rowSpan = count * slotW;
      var startX = (W - rowSpan) / 2 + slotW / 2;
      row.forEach(function (sec, cIdx) {
        var staggerY = rows.length === 1 ? (cIdx % 2 === 1 ? 26 : 0) : 0;
        var hx = startX + cIdx * slotW;
        var hy = topStartY + rIdx * rowGap + staggerY;
        hoops.push({
          id: sec.id,
          label: sec.label,
          x: hx,
          y: hy,
          rimHalfW: rimHalfW,
          bbW: bbW,
          bbH: bbH,
          highlight: prevHighlights[sec.id] || 0,
          swishAnim: 0
        });
      });
    });

    launchX = W / 2;
    launchY = H - clamp(H * 0.17, 108, 148);
    maxPull = Math.min(clamp(Math.min(W, H) * 0.19, 90, 140), (H - launchY) * 0.92);
    G = clamp(1380 * (H / 760), 1020, 1750);

    var maxReachDx = W * 0.54;
    var topRimY = hoops.length ? hoops[0].y : 130;
    var riseNeeded = Math.max(240, launchY - topRimY + 120);
    var vyReq = Math.sqrt(2 * G * riseNeeded);
    var tFlight = (vyReq + Math.sqrt(2 * G * 120)) / G;
    var vxReq = maxReachDx / Math.max(0.75, tFlight);
    maxSpeed = Math.max(1450, Math.hypot(vxReq, vyReq) * 1.28);

    if (gameState === 'ready' && !isDragging) {
      ball.x = launchX;
      ball.y = launchY;
    }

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
        a: 0.04 + Math.random() * 0.09,
        ph: Math.random() * Math.PI * 2,
        amp: 2 + Math.random() * 7,
        warm: Math.random() < 0.2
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
    flightTime = 0;
    missTimer = -1;
    scoredHoop = null;
    physicsAcc = 0;
    canvas.classList.remove('flying');
  }

  /* ---------- shared deterministic physics step ---------- */
  function stepBall(s, dt, allowWallBounce) {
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
        var posts = [hp.x - hp.rimHalfW, hp.x + hp.rimHalfW];
        for (var p = 0; p < 2; p++) {
          var px = posts[p];
          var py = hp.y;
          var dx = s.x - px;
          var dy = s.y - py;
          var dist = Math.hypot(dx, dy);
          var minDist = ballR + POST_R;
          if (dist > 0.0001 && dist < minDist) {
            var nx = dx / dist;
            var ny = dy / dist;
            s.x = px + nx * minDist;
            s.y = py + ny * minDist;
            var vn = s.vx * nx + s.vy * ny;
            if (vn < 0) {
              var rest = 0.62;
              s.vx -= (1 + rest) * vn * nx;
              s.vy -= (1 + rest) * vn * ny;
              var tx = -ny;
              var ty = nx;
              var vt = s.vx * tx + s.vy * ty;
              s.omega = clamp(vt / ballR, -16, 16);
            }
          }
        }

        if (prevY <= hp.y && s.y > hp.y && s.vy > 0) {
          var frac = (hp.y - prevY) / (s.y - prevY);
          var crossX = prevX + (s.x - prevX) * frac;
          if (Math.abs(crossX - hp.x) <= hp.rimHalfW - 2) {
            scoredIndex = i;
            break;
          }
        }
      }
    }

    return scoredIndex;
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
      omega: clamp(vx / 180, -9, 9)
    };
    var pts = [];
    var hitIndex = -1;
    var maxSteps = 290;

    for (var step = 0; step < maxSteps; step++) {
      var hit = stepBall(sim, DT, true);
      if (step % 4 === 0) {
        pts.push({ x: sim.x, y: sim.y });
      }
      if (hit >= 0) {
        pts.push({ x: hoops[hit].x, y: hoops[hit].y + 10 });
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
      if (srStatus) srStatus.textContent = 'Aimed at ' + hoops[lockedIndex].label;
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
      ball.x = d.ballX;
      ball.y = d.ballY;
      ball.vx = d.vx;
      ball.vy = d.vy;
      ball.omega = clamp(d.vx / 180, -9, 9);
      flightTime = 0;
      missTimer = -1;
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
    ball.vy = Math.max(ball.vy * 0.45, 190);
    ball.omega *= 0.4;
    canvas.classList.remove('flying', 'aiming', 'locked');

    rings.push({ x: hp.x, y: hp.y + 4, r: hp.rimHalfW * 0.5, maxR: hp.rimHalfW * 2.5, alpha: 1 });

    for (var i = 0; i < 20; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 70 + Math.random() * 210;
      particles.push({
        x: hp.x + (Math.random() - 0.5) * hp.rimHalfW,
        y: hp.y + 8 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        r: 2.2 + Math.random() * 3.2,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.35,
        peach: Math.random() < 0.72
      });
    }

    if (srStatus) {
      srStatus.textContent = 'Swish! Navigating to ' + hp.label + '.';
    }
  }

  /* ---------- update loop ---------- */
  function update(dt) {
    idleTime += dt;

    for (var i = 0; i < hoops.length; i++) {
      var hp = hoops[i];
      var target = (lockedIndex === i && (isDragging || gameState === 'scored')) ? 1 : 0;
      hp.highlight += (target - hp.highlight) * (1 - Math.exp(-dt * 14));
      if (hp.swishAnim > 0) {
        hp.swishAnim = Math.max(0, hp.swishAnim - dt * 1.4);
      }
    }

    for (var j = rings.length - 1; j >= 0; j--) {
      var rg = rings[j];
      rg.r += (rg.maxR - rg.r) * (1 - Math.exp(-dt * 7));
      rg.alpha -= dt * 1.55;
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
        var hit = stepBall(ball, DT, true);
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
          if (missTimer < 0) missTimer = 0;
        }
      }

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
      ball.alpha = clamp(1 - swishTime / 0.55, 0, 1);

      var delay = reduceMotion() ? 0.25 : 0.72;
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

  function drawCourtLines() {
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

    ctx.save();
    ctx.strokeStyle = 'rgba(67, 84, 78, 0.28)';
    ctx.lineWidth = 1.5;

    var arcR = Math.min(W * 0.38, H * 0.44);
    ctx.beginPath();
    ctx.arc(launchX, H + arcR * 0.22, arcR, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(launchX, launchY, ballR * 2.4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(42, 166, 163, 0.14)';
    ctx.beginPath();
    ctx.ellipse(launchX, launchY + ballR + 10, ballR * 1.3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHoopBack(hp) {
    var hl = hp.highlight;
    var bx = hp.x - hp.bbW / 2;
    var by = hp.y - hp.bbH * 0.78;

    ctx.save();

    /* backboard */
    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.45 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 18 * hl;
    }
    roundRectPath(bx, by, hp.bbW, hp.bbH, 8);
    ctx.fillStyle = hl > 0.02
      ? 'rgba(52, 65, 60, ' + (0.72 + 0.18 * hl).toFixed(3) + ')'
      : 'rgba(44, 53, 49, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1.4 + hl * 1.1;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(' + Math.round(lerp(67, 255, hl)) + ',' + Math.round(lerp(84, 203, hl)) + ',' + Math.round(lerp(78, 154, hl)) + ',' + (0.85 + 0.15 * hl).toFixed(3) + ')'
      : 'rgba(67, 84, 78, 0.88)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    /* inner shooter's square */
    var sqW = hp.bbW * 0.44;
    var sqH = hp.bbH * 0.42;
    roundRectPath(hp.x - sqW / 2, hp.y - sqH - 2, sqW, sqH, 3);
    ctx.lineWidth = 1.2 + hl * 0.6;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(255, 203, 154, ' + (0.35 + 0.55 * hl).toFixed(3) + ')'
      : 'rgba(42, 166, 163, 0.45)';
    ctx.stroke();

    /* back rim arc */
    ctx.beginPath();
    ctx.ellipse(hp.x, hp.y, hp.rimHalfW, 5.5, 0, Math.PI, Math.PI * 2);
    ctx.lineWidth = 3 + hl * 1.2;
    ctx.strokeStyle = hl > 0.05 ? '#FFCB9A' : '#c98856';
    ctx.stroke();

    /* section label pill above backboard */
    var labelY = by - 14;
    var fontSize = clamp(Math.round(hp.bbW * 0.175), 11, 14);
    var scale = 1 + 0.14 * hl;

    ctx.save();
    ctx.translate(hp.x, labelY);
    ctx.scale(scale, scale);
    ctx.font = '600 ' + fontSize + 'px "Chakra Petch", "Segoe UI", system-ui, sans-serif';
    var tw = ctx.measureText(hp.label).width;
    var pillW = tw + 16;
    var pillH = fontSize + 10;

    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.75 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 18 * hl;
    }

    roundRectPath(-pillW / 2, -pillH / 2, pillW, pillH, 999);
    ctx.fillStyle = hl > 0.05
      ? 'rgba(255, 203, 154, ' + (0.16 + 0.12 * hl).toFixed(3) + ')'
      : 'rgba(26, 33, 31, 0.78)';
    ctx.fill();
    ctx.lineWidth = 1 + 0.6 * hl;
    ctx.strokeStyle = hl > 0.05
      ? 'rgba(255, 203, 154, ' + (0.45 + 0.55 * hl).toFixed(3) + ')'
      : 'rgba(67, 84, 78, 0.7)';
    ctx.stroke();

    ctx.shadowBlur = hl > 0.02 ? 12 * hl : 0;
    ctx.fillStyle = hl > 0.25 ? '#FFCB9A' : '#D1E8E2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hp.label, 0, 0.5);
    ctx.restore();

    ctx.restore();
  }

  function drawHoopFront(hp) {
    var hl = hp.highlight;
    var swish = hp.swishAnim;
    var sway = swish > 0 ? Math.sin((1 - swish) * Math.PI * 5) * swish * 10 : 0;
    var netH = hp.rimHalfW * 1.05 + (swish > 0 ? Math.sin((1 - swish) * Math.PI) * 7 : 0);
    var topHalf = hp.rimHalfW - 2;
    var botHalf = hp.rimHalfW * 0.58 + (swish > 0 ? Math.sin((1 - swish) * Math.PI) * 9 : 0);

    ctx.save();

    /* nylon net */
    ctx.strokeStyle = hl > 0.2 || swish > 0
      ? 'rgba(255, 227, 199, ' + (0.55 + 0.35 * Math.max(hl, swish)).toFixed(3) + ')'
      : 'rgba(209, 232, 226, 0.38)';
    ctx.lineWidth = 1.25;

    var cols = 5;
    for (var i = 0; i <= cols; i++) {
      var u = i / cols;
      var tx = hp.x + lerp(-topHalf, topHalf, u);
      var bx = hp.x + lerp(-botHalf, botHalf, u) + sway * (0.4 + 0.6 * u);
      var cx = (tx + bx) / 2 + sway * 0.7;
      var cy = hp.y + netH * 0.55;
      ctx.beginPath();
      ctx.moveTo(tx, hp.y + 1);
      ctx.quadraticCurveTo(cx, cy, bx, hp.y + netH);
      ctx.stroke();
    }

    for (var row = 1; row <= 3; row++) {
      var v = row / 3.4;
      var rowHalf = lerp(topHalf, botHalf, v);
      var ry = hp.y + netH * v;
      ctx.beginPath();
      ctx.moveTo(hp.x - rowHalf + sway * v, ry);
      ctx.quadraticCurveTo(hp.x + sway * v, ry + 3, hp.x + rowHalf + sway * v, ry);
      ctx.stroke();
    }

    /* front rim arc + highlight glow */
    if (hl > 0.02) {
      ctx.shadowColor = 'rgba(255, 203, 154, ' + (0.85 * hl).toFixed(3) + ')';
      ctx.shadowBlur = 16 * hl;
    }
    ctx.beginPath();
    ctx.ellipse(hp.x, hp.y, hp.rimHalfW, 5.5, 0, 0, Math.PI);
    ctx.lineWidth = 3.8 + hl * 1.8;
    ctx.strokeStyle = hl > 0.05 ? '#FFCB9A' : '#D9B08C';
    ctx.stroke();

    /* small rim post caps */
    ctx.fillStyle = hl > 0.05 ? '#FFE3C7' : '#FFCB9A';
    ctx.beginPath();
    ctx.arc(hp.x - hp.rimHalfW, hp.y, 2.4 + hl * 0.8, 0, Math.PI * 2);
    ctx.arc(hp.x + hp.rimHalfW, hp.y, 2.4 + hl * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSlingshotBand(d) {
    if (!isDragging || d.mag < 4) return;
    var anchorOffset = ballR * 1.15;
    var leftAnchor = { x: launchX - anchorOffset, y: launchY + 4 };
    var rightAnchor = { x: launchX + anchorOffset, y: launchY + 4 };
    var pullBack = {
      x: ball.x - (d.pullX / (d.mag || 1)) * ballR * 0.45,
      y: ball.y - (d.pullY / (d.mag || 1)) * ballR * 0.45
    };
    var isLocked = lockedIndex >= 0;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = isLocked ? 'rgba(255, 203, 154, 0.88)' : 'rgba(42, 166, 163, 0.72)';

    ctx.beginPath();
    ctx.moveTo(leftAnchor.x, leftAnchor.y);
    ctx.lineTo(pullBack.x, pullBack.y);
    ctx.lineTo(rightAnchor.x, rightAnchor.y);
    ctx.stroke();

    ctx.fillStyle = isLocked ? '#FFCB9A' : '#2aa6a3';
    ctx.beginPath();
    ctx.arc(leftAnchor.x, leftAnchor.y, 3.5, 0, Math.PI * 2);
    ctx.arc(rightAnchor.x, rightAnchor.y, 3.5, 0, Math.PI * 2);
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
      var r = lerp(3.8, 2.0, t);
      ctx.beginPath();
      ctx.arc(pts[i].x, pts[i].y, r, 0, Math.PI * 2);
      if (locked) {
        ctx.shadowColor = 'rgba(255, 203, 154, 0.75)';
        ctx.shadowBlur = 8;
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
      ctx.shadowBlur = 12;
      ctx.strokeStyle = 'rgba(255, 203, 154, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, hp.rimHalfW * 0.45 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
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
      ctx.strokeStyle = 'rgba(255, 203, 154, ' + ((1 - pulse) * 0.35).toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '500 12px "Chakra Petch", "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(155, 181, 173, 0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('Drag back to shoot', launchX, launchY + ballR + 28);
    }

    /* outer soft glow */
    ctx.shadowColor = lockedIndex >= 0
      ? 'rgba(255, 203, 154, 0.48)'
      : 'rgba(255, 203, 154, 0.24)';
    ctx.shadowBlur = lockedIndex >= 0 ? 28 : 18;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballR, 0, Math.PI * 2);
    ctx.fillStyle = '#E6B78C';
    ctx.fill();
    ctx.shadowBlur = 0;

    /* clip to sphere for seams + shading */
    ctx.save();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballR, 0, Math.PI * 2);
    ctx.clip();

    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.angle);
    var sc = ballR / 100;
    ctx.scale(sc, sc);
    ctx.strokeStyle = 'rgba(44, 53, 49, 0.86)';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(0, -102);
    ctx.lineTo(0, 102);
    ctx.moveTo(-102, 0);
    ctx.lineTo(102, 0);
    ctx.moveTo(-66, -78);
    ctx.bezierCurveTo(-30, -36, -30, 36, -66, 78);
    ctx.moveTo(66, -78);
    ctx.bezierCurveTo(30, -36, 30, 36, 66, 78);
    ctx.stroke();
    ctx.restore();

    /* spherical highlight and shadow matching homepage .moon-shade */
    var hi = ctx.createRadialGradient(
      ball.x - ballR * 0.34, ball.y - ballR * 0.44, ballR * 0.04,
      ball.x - ballR * 0.34, ball.y - ballR * 0.44, ballR * 0.9
    );
    hi.addColorStop(0, 'rgba(255, 244, 230, 0.6)');
    hi.addColorStop(1, 'rgba(255, 244, 230, 0)');
    ctx.fillStyle = hi;
    ctx.fillRect(ball.x - ballR, ball.y - ballR, ballR * 2, ballR * 2);

    var sh = ctx.createRadialGradient(
      ball.x + ballR * 0.4, ball.y + ballR * 0.52, ballR * 0.5,
      ball.x + ballR * 0.4, ball.y + ballR * 0.52, ballR * 1.45
    );
    sh.addColorStop(0, 'rgba(26, 33, 31, 0)');
    sh.addColorStop(1, 'rgba(26, 33, 31, 0.62)');
    ctx.fillStyle = sh;
    ctx.fillRect(ball.x - ballR, ball.y - ballR, ballR * 2, ballR * 2);

    ctx.restore();

    /* outer teal ring matching homepage .moon-ball::after */
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballR + 5, 0, Math.PI * 2);
    ctx.strokeStyle = lockedIndex >= 0
      ? 'rgba(255, 203, 154, 0.72)'
      : 'rgba(42, 166, 163, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }

  function drawEffects() {
    rings.forEach(function (rg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 203, 154, ' + clamp(rg.alpha, 0, 1).toFixed(3) + ')';
      ctx.lineWidth = 2.4;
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
      ctx.font = '700 15px "Chakra Petch", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255, 203, 154, 0.85)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFCB9A';
      ctx.fillText('SWISH! → ' + scoredHoop.label, scoredHoop.x, scoredHoop.y + scoredHoop.rimHalfW * 1.45 - rise * 0.35);
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawCourtLines();

    for (var i = 0; i < hoops.length; i++) {
      drawHoopBack(hoops[i]);
    }

    var pullData = isDragging ? getPullData() : null;
    if (pullData) drawSlingshotBand(pullData);
    drawTrajectory();

    if (gameState === 'scored') {
      /* draw ball behind the front net/rim for realistic swish depth */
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

    drawEffects();
  }

  function loop(now) {
    var dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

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
          return { id: hp.id, label: hp.label, x: hp.x, y: hp.y, rimHalfW: hp.rimHalfW, highlight: hp.highlight };
        })
      };
    }
  };
})();
