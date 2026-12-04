/* ================= drag-to-rotate diagram ================= */
    (function () {
      var rotor = document.getElementById('rotor');
      var ring = document.getElementById('rotorRing');
      if (!rotor || !ring) return;
      var nodes = ring.children;
      var RADIUS = 250;
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].style.transform = 'rotateY(' + (i * 90) + 'deg) translateZ(' + RADIUS + 'px)';
      }
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var angle = -18, target = -18, dragging = false, lastX = 0, vel = 0, lastInteract = 0;
      function render() {
        if (!dragging) {
          if (!reduce && performance.now() - lastInteract > 2600) target += 0.12;
          target += vel; vel *= 0.94;
        }
        angle += (target - angle) * 0.09;
        ring.style.transform = 'translate(-0px,0) rotateY(' + angle + 'deg)';
        requestAnimationFrame(render);
      }
      rotor.addEventListener('pointerdown', function (e) {
        dragging = true; lastX = e.clientX; vel = 0; lastInteract = performance.now();
        rotor.classList.add('grabbing');
        rotor.setPointerCapture(e.pointerId);
      });
      rotor.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - lastX; lastX = e.clientX;
        target += dx * 0.45; vel = dx * 0.45;
        lastInteract = performance.now();
      });
      function end() { dragging = false; rotor.classList.remove('grabbing'); lastInteract = performance.now(); }
      rotor.addEventListener('pointerup', end);
      rotor.addEventListener('pointercancel', end);
      requestAnimationFrame(render);
    })();
/* ================= holo-foil cloth ================= */
    (function () {
      var hero = document.getElementById('hero');
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function webglAvailable() {
        try {
          var c = document.createElement('canvas');
          return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
        } catch (e) { return false; }
      }
      if (!window.THREE || !webglAvailable()) { hero.classList.add('no-webgl'); return; }

      /* ---------- foil texture: name, foil-stamped ---------- */
      function makeTexture() {
        var W = 1024, H = 640;
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var g = cv.getContext('2d');
        g.fillStyle = '#1e232f'; g.fillRect(0, 0, W, H);
        // brushed foil grain
        var seed = 7;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        for (var i = 0; i < 2600; i++) {
          g.fillStyle = 'rgba(255,255,255,' + (rnd() * 0.05) + ')';
          g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 26, 1);
        }
        for (var j = 0; j < 900; j++) {
          g.fillStyle = 'rgba(0,0,0,' + (rnd() * 0.16) + ')';
          g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 18, 1);
        }
        // sheen bands in the stamp inks
        var bands = ['#1c0a34', '#5c262a', '#941c52'];
        for (var b = 0; b < 3; b++) {
          var grad = g.createLinearGradient(0, H * (0.18 + b * 0.26), W, H * (0.34 + b * 0.26));
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, bands[b]);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 0.20; g.fillStyle = grad;
          g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        }
        // frame
        g.strokeStyle = 'rgba(230,235,245,0.30)'; g.lineWidth = 2;
        g.strokeRect(30, 30, W - 60, H - 60);
        g.strokeStyle = 'rgba(230,235,245,0.12)'; g.lineWidth = 1;
        g.strokeRect(42, 42, W - 84, H - 84);
        // type — Courier New, caps; small lines at 30px
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(223,227,234,0.62)';
        g.font = '30px "Courier New", monospace';
        g.fillText('[ S O F T W A R E   E N G I N E E R ]', W / 2, 118);
        // foil-stamped name: ink offsets under a bright face (ink sits at ~80%)
        var nameFont = '700 118px "Courier New", monospace';
        g.font = nameFont;
        g.fillStyle = 'rgba(28,10,52,0.55)';
        g.fillText('ALHASSANA', W / 2 + 5, 268 + 5);
        g.fillText('DIALLO', W / 2 + 5, 392 + 5);
        g.fillStyle = 'rgba(148,28,82,0.38)';
        g.fillText('ALHASSANA', W / 2 - 4, 268 - 3);
        g.fillText('DIALLO', W / 2 - 4, 392 - 3);
        g.fillStyle = 'rgba(226,231,240,0.80)';
        g.fillText('ALHASSANA', W / 2, 268);
        g.fillText('DIALLO', W / 2, 392);
        g.font = '30px "Courier New", monospace';
        g.fillStyle = 'rgba(223,227,234,0.55)';
        g.fillText('C C N Y  ·  C L A S S   O F   2 0 2 6', W / 2, 492);
        // green stamp
        g.save();
        g.translate(W - 168, H - 104); g.rotate(-0.14);
        g.strokeStyle = '#7cbc54'; g.lineWidth = 3;
        g.strokeRect(-118, -34, 236, 68);
        g.fillStyle = '#7cbc54';
        g.font = '700 26px "Courier New", monospace';
        g.fillText('AZ-900 · 2026', 0, 2);
        g.restore();
        // registration marks
        g.fillStyle = 'rgba(223,227,234,0.4)';
        g.font = '24px "Courier New", monospace';
        g.textAlign = 'left'; g.fillText('+', 52, 66);
        g.textAlign = 'right'; g.fillText('+', W - 52, 66);
        var tex = new THREE.CanvasTexture(cv);
        tex.anisotropy = 4;
        if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      /* ---------- renderer / scene ---------- */
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      } catch (e) { hero.classList.add('no-webgl'); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.classList.add('webgl');
      renderer.domElement.setAttribute('aria-label', 'Interactive holographic foil cloth printed with the name Alhassana Diallo. Drag to pull it, drag the background to orbit, double-tap to reset.');
      hero.insertBefore(renderer.domElement, hero.querySelector('.hero__grain'));

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

      var uniforms = {
        uTex: { value: makeTexture() },
        uTime: { value: 0 }
      };
      var material = new THREE.ShaderMaterial({
        uniforms: uniforms,
        side: THREE.DoubleSide,
        transparent: false,
        vertexShader: [
          'varying vec2 vUv;',
          'varying vec3 vN;',
          'varying vec3 vV;',
          'varying vec3 vPos;',
          'void main(){',
          '  vUv = uv;',
          '  vec4 mv = modelViewMatrix * vec4(position,1.0);',
          '  vN = normalize(normalMatrix * normal);',
          '  vV = normalize(-mv.xyz);',
          '  vPos = position;',
          '  gl_Position = projectionMatrix * mv;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform sampler2D uTex;',
          'uniform float uTime;',
          'varying vec2 vUv;',
          'varying vec3 vN;',
          'varying vec3 vV;',
          'varying vec3 vPos;',
          'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }',
          'vec3 wash(float t){',
          '  vec3 c = 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.00, 0.33, 0.67)));',
          '  c.g *= 0.30;', /* green skipped */
          '  return c;',
          '}',
          'void main(){',
          '  vec3 N = normalize(vN);',
          '  vec3 V = normalize(vV);',
          '  if (!gl_FrontFacing) N = -N;',
          '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
          '  vec3 tex = texture2D(uTex, vUv).rgb;',
          '  vec3 L = normalize(vec3(0.45, 0.75, 0.65));',
          '  float diff = 0.72 + 0.50 * max(dot(N, L), 0.0);',
          '  float phase = (1.0 - ndv) * 2.6 + vPos.x * 0.85 + vPos.y * 0.65 + uTime * 0.015;',
          '  vec3 holo = wash(phase) * 0.45 + wash(phase * 1.7 + 0.31) * 0.30 + wash(phase * 0.6 + 0.62) * 0.25;',
          '  float film = 0.5 + 0.5 * cos(6.28318 * (ndv * 2.3 + vPos.x * 0.22 - vPos.y * 0.18));',
          '  holo = mix(holo, holo.bgr, film * 0.45);',
          '  float fres = pow(1.0 - ndv, 3.0);',
          '  float bleed = 0.06 + fres * 0.38 + film * 0.10;',
          '  vec3 col = mix(tex, holo * (0.35 + 0.65 * tex), bleed);',
          '  col *= diff;',
          '  col += fres * mix(vec3(0.11,0.04,0.20), vec3(0.58,0.11,0.32), film) * 0.55;',
          '  vec2 cell = floor(vUv * vec2(420.0, 260.0));',
          '  float sp = hash(cell + floor(ndv * 14.0) * 7.31);',
          '  float glint = step(0.9993, sp) * smoothstep(0.72, 1.0, ndv);',
          '  col += glint * 0.9;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n')
      });

      /* ---------- cloth simulation: Verlet 42 x 42 ---------- */
      var N = 42, W = 3.55, H = 2.22;
      var COUNT = N * N;
      var pos = new Float32Array(COUNT * 3);
      var prev = new Float32Array(COUNT * 3);
      var home = new Float32Array(COUNT * 3);
      var geo = new THREE.PlaneGeometry(W, H, N - 1, N - 1);
      var mesh = new THREE.Mesh(geo, material);
      scene.add(mesh);

      function drapeZ(x, y) {
        var z = 0;
        for (var k = 1; k <= 11; k++) { /* 11 summed waves */
          var a = 0.34 / (1 + k * 0.85);
          z += Math.sin(x * (0.9 + k * 0.55) + k * 1.37) * Math.cos(y * (0.7 + k * 0.43) + k * 0.61) * a;
        }
        return z;
      }
      function seedCloth() {
        for (var j = 0; j < N; j++) {
          for (var i = 0; i < N; i++) {
            var idx = j * N + i, o = idx * 3;
            var x = -W / 2 + (W * i) / (N - 1);
            var y = H / 2 - (H * j) / (N - 1);
            home[o] = x; home[o + 1] = y; home[o + 2] = drapeZ(x, y);
            pos[o] = home[o]; pos[o + 1] = home[o + 1]; pos[o + 2] = home[o + 2];
            prev[o] = home[o]; prev[o + 1] = home[o + 1]; prev[o + 2] = home[o + 2];
          }
        }
      }
      seedCloth();

      var cons = [];
      (function buildConstraints() {
        function link(a, b) {
          var dx = home[a * 3] - home[b * 3], dy = home[a * 3 + 1] - home[b * 3 + 1], dz = home[a * 3 + 2] - home[b * 3 + 2];
          cons.push(a, b, Math.sqrt(dx * dx + dy * dy + dz * dz));
        }
        for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
          var idx = j * N + i;
          if (i < N - 1) link(idx, idx + 1);
          if (j < N - 1) link(idx, idx + N);
        }
      })();

      var DAMP = 0.972, STIFF = 0.22, PASSES = 6;
      var simTime = 0;

      /* grab state */
      var grab = null; /* {cx, cy, plane:THREE.Plane, point:Vector3, lastPoint, vel:Vector3, offsets:[]} */

      function stepSim(dt) {
        simTime += dt;
        var i, o;
        // integrate (no gravity) + idle drift 0.00006
        for (i = 0; i < COUNT; i++) {
          o = i * 3;
          var x = pos[o], y = pos[o + 1], z = pos[o + 2];
          var vx = (x - prev[o]) * DAMP, vy = (y - prev[o + 1]) * DAMP, vz = (z - prev[o + 2]) * DAMP;
          prev[o] = x; prev[o + 1] = y; prev[o + 2] = z;
          var drift = reduceMotion ? 0 : 0.00006;
          pos[o]     = x + vx + drift * Math.sin(simTime * 0.6 + home[o + 1] * 2.1 + home[o] * 0.7);
          pos[o + 1] = y + vy + drift * Math.cos(simTime * 0.5 + home[o] * 1.7);
          pos[o + 2] = z + vz + drift * Math.sin(simTime * 0.45 + home[o] * 2.3 + home[o + 1] * 1.3);
        }
        // grab pull, before constraints so the sheet settles around the hand
        if (grab) {
          grab.vel.copy(grab.point).sub(grab.lastPoint);
          grab.lastPoint.copy(grab.point);
          for (var gi = 0; gi < grab.list.length; gi++) {
            var ent = grab.list[gi], eo = ent.idx * 3, wgt = ent.w;
            var tx = grab.point.x + ent.ox, ty = grab.point.y + ent.oy, tz = grab.point.z + ent.oz;
            var k = 0.31 * wgt;
            pos[eo]     += (tx - pos[eo]) * k;
            pos[eo + 1] += (ty - pos[eo + 1]) * k;
            pos[eo + 2] += (tz - pos[eo + 2]) * k;
            prev[eo]     += (tx - prev[eo]) * k * 0.6;
            prev[eo + 1] += (ty - prev[eo + 1]) * k * 0.6;
            prev[eo + 2] += (tz - prev[eo + 2]) * k * 0.6;
          }
        }
        // constraints
        for (var p = 0; p < PASSES; p++) {
          for (var c = 0; c < cons.length; c += 3) {
            var a = cons[c] * 3, b = cons[c + 1] * 3, rest = cons[c + 2];
            var dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
            var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
            var f = ((d - rest) / d) * 0.5 * STIFF;
            dx *= f; dy *= f; dz *= f;
            pos[a] += dx; pos[a + 1] += dy; pos[a + 2] += dz;
            pos[b] -= dx; pos[b + 1] -= dy; pos[b + 2] -= dz;
          }
        }
      }

      function syncGeometry() {
        var attr = geo.attributes.position;
        for (var i = 0; i < COUNT; i++) {
          attr.array[i * 3] = pos[i * 3];
          attr.array[i * 3 + 1] = pos[i * 3 + 1];
          attr.array[i * 3 + 2] = pos[i * 3 + 2];
        }
        attr.needsUpdate = true;
        geo.computeVertexNormals();
      }

      /* ---------- camera orbit: 32 deg, damping .084, speed .30, 2.8–8.8, no pan ---------- */
      var fitRadius = 4.9, userDist = false;
      var cam = { theta: 0.0, phi: 1.22, radius: 4.9, tTheta: 0.0, tPhi: 1.22, tRadius: 4.9 };
      function applyCamera() {
        cam.theta += (cam.tTheta - cam.theta) * 0.084;
        cam.phi   += (cam.tPhi   - cam.phi)   * 0.084;
        cam.radius+= (cam.tRadius- cam.radius)* 0.084;
        camera.position.set(
          cam.radius * Math.sin(cam.phi) * Math.sin(cam.theta),
          cam.radius * Math.cos(cam.phi),
          cam.radius * Math.sin(cam.phi) * Math.cos(cam.theta)
        );
        camera.lookAt(0, 0, 0);
      }

      function resetAll() {
        seedCloth(); syncGeometry();
        cam.tTheta = 0; cam.tPhi = 1.22; cam.tRadius = fitRadius; userDist = false;
        grab = null;
        renderer.domElement.classList.remove('grabbing');
      }

      /* ---------- pointer handling ---------- */
      var el = renderer.domElement;
      var raycaster = new THREE.Raycaster();
      var ndc = new THREE.Vector2();
      var mode = null; /* 'grab' | 'orbit' | 'pinch' */
      var orbitLast = { x: 0, y: 0 };
      var pointers = new Map();
      var pinchDist = 0;
      var lastTapTime = 0, lastTapX = 0, lastTapY = 0;
      var downTime = 0, downX = 0, downY = 0, moved = 0;

      function setRay(e) {
        var r = el.getBoundingClientRect();
        ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
      }
      function beginGrab(hit) {
        // nearest cloth point, in mesh-local space
        var local = mesh.worldToLocal(hit.point.clone());
        var best = 0, bestD = Infinity;
        for (var i = 0; i < COUNT; i++) {
          var dx = pos[i * 3] - local.x, dy = pos[i * 3 + 1] - local.y, dz = pos[i * 3 + 2] - local.z;
          var d = dx * dx + dy * dy + dz * dz;
          if (d < bestD) { bestD = d; best = i; }
        }
        var cx = best % N, cy = (best / N) | 0;
        // camera-facing plane through the grab point
        var normal = new THREE.Vector3();
        camera.getWorldDirection(normal);
        var plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, hit.point);
        var list = [];
        for (var oy = -2; oy <= 2; oy++) for (var ox = -2; ox <= 2; ox++) {
          var gx = cx + ox, gy = cy + oy;
          if (gx < 0 || gy < 0 || gx >= N || gy >= N) continue;
          var idx = gy * N + gx;
          var wgt = Math.exp(-(ox * ox + oy * oy) / (2 * 1.25 * 1.25)); /* 5x5 Gaussian falloff */
          list.push({ idx: idx, w: wgt, ox: pos[idx * 3] - local.x, oy: pos[idx * 3 + 1] - local.y, oz: pos[idx * 3 + 2] - local.z });
        }
        var localPoint = mesh.worldToLocal(hit.point.clone());
        grab = {
          plane: plane,
          point: localPoint,
          lastPoint: localPoint.clone(),
          vel: new THREE.Vector3(),
          list: list
        };
        mode = 'grab';
        el.classList.add('grabbing');
      }
      function endGrab(flick) {
        if (grab && flick) {
          // momentum: hand the sheet the hand's velocity
          for (var i = 0; i < grab.list.length; i++) {
            var ent = grab.list[i], o = ent.idx * 3, w = ent.w;
            prev[o]     -= grab.vel.x * w;
            prev[o + 1] -= grab.vel.y * w;
            prev[o + 2] -= grab.vel.z * w;
          }
        }
        grab = null;
        el.classList.remove('grabbing');
      }

      el.addEventListener('pointerdown', function (e) {
        el.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        downTime = performance.now(); downX = e.clientX; downY = e.clientY; moved = 0;
        if (pointers.size === 2) {
          endGrab(false);
          mode = 'pinch';
          var pts = Array.from(pointers.values());
          pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          return;
        }
        setRay(e);
        var hits = raycaster.intersectObject(mesh);
        if (hits.length) beginGrab(hits[0]);
        else { mode = 'orbit'; orbitLast.x = e.clientX; orbitLast.y = e.clientY; }
      });
      el.addEventListener('pointermove', function (e) {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
        if (mode === 'pinch' && pointers.size === 2) {
          var pts = Array.from(pointers.values());
          var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pinchDist > 0) {
            userDist = true;
            cam.tRadius = Math.min(8.8, Math.max(2.8, cam.tRadius * (pinchDist / d)));
          }
          pinchDist = d;
          return;
        }
        if (mode === 'grab' && grab) {
          setRay(e);
          var target = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(grab.plane, target)) grab.point.copy(mesh.worldToLocal(target));
        } else if (mode === 'orbit') {
          var dx = e.clientX - orbitLast.x, dy = e.clientY - orbitLast.y;
          orbitLast.x = e.clientX; orbitLast.y = e.clientY;
          cam.tTheta -= dx * 0.01 * 0.30 * 3.2;
          cam.tPhi   -= dy * 0.01 * 0.30 * 3.2;
          cam.tPhi = Math.min(2.35, Math.max(0.65, cam.tPhi));
        }
      });
      function release(e) {
        var wasGrab = mode === 'grab';
        pointers.delete(e.pointerId);
        if (pointers.size < 2 && mode === 'pinch') mode = null;
        if (wasGrab && pointers.size === 0) endGrab(true);
        if (pointers.size === 0) {
          mode = null;
          // double-tap reset, under 300 ms
          var now = performance.now();
          var dist = Math.hypot(e.clientX - downX, e.clientY - downY);
          if (now - downTime < 250 && dist < 12) {
            if (now - lastTapTime < 300 && Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 48) {
              resetAll();
              lastTapTime = 0;
            } else { lastTapTime = now; lastTapX = e.clientX; lastTapY = e.clientY; }
          }
        }
      }
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', function (e) { pointers.delete(e.pointerId); endGrab(false); mode = null; });
      el.addEventListener('dblclick', function () { resetAll(); });
      el.addEventListener('wheel', function (e) {
        e.preventDefault();
        userDist = true;
        cam.tRadius = Math.min(8.8, Math.max(2.8, cam.tRadius * (1 + e.deltaY * 0.0011)));
      }, { passive: false });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      /* ---------- sizing / visibility / main loop ---------- */
      function resize() {
        var w = hero.clientWidth, h = hero.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // frame the whole cloth: pull back inside 2.8–8.8, scale down only if a
        // narrow portrait screen still cannot fit its width at max distance
        var tanV = Math.tan(THREE.MathUtils.degToRad(16));
        var distW = (W / 2 + 0.14) / (tanV * camera.aspect);
        var distH = (H / 2 + 0.14) / tanV;
        var dist = Math.max(distW, distH);
        var scale = 1;
        if (dist > 8.8) { scale = 8.8 / dist; dist = 8.8; }
        if (dist < 2.8) dist = 2.8;
        mesh.scale.setScalar(scale);
        fitRadius = dist;
        if (!userDist) { cam.tRadius = dist; cam.radius = dist; }
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', resize);
      resize(); syncGeometry(); applyCamera();

      var running = true, heroVisible = true;
      document.addEventListener('visibilitychange', function () { running = !document.hidden; });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; }, { threshold: 0.02 }).observe(hero);
      }
      var STEP = 1000 / 60, acc = 0, last = performance.now();
      function frame(now) {
        requestAnimationFrame(frame);
        if (!running || !heroVisible) { last = now; return; }
        var dt = now - last; last = now;
        acc += dt;
        var steps = 0;
        while (acc >= STEP && steps < 3) { stepSim(STEP / 1000); acc -= STEP; steps++; }
        if (steps === 3) acc = 0;
        syncGeometry();
        applyCamera();
        if (!reduceMotion) mesh.position.y = Math.sin(now * ((Math.PI * 2) / 70000)) * 0.045; /* 70 s bob */
        uniforms.uTime.value = now / 1000;
        renderer.render(scene, camera);
      }
      requestAnimationFrame(frame);
    })();
