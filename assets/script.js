/* =========================================================
   Portfolio interactions
   ========================================================= */

(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header state and scroll progress ---------- */
  var header = doc.getElementById("site-header");
  var progressBar = doc.getElementById("scroll-progress-bar");

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);

    if (progressBar) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  var toggle = doc.getElementById("nav-toggle");
  var nav = doc.getElementById("nav");

  function closeNav() {
    body.classList.remove("nav-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 940) closeNav();
    });
  }

  /* ---------- Active section highlighting ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav a"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.length > 1 ? doc.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", match);
      if (match) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });

    revealItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        item.classList.add("is-visible");
        revealObserver.unobserve(item);
      }
    });

    window.addEventListener("load", function () {
      window.setTimeout(function () {
        revealItems.forEach(function (item) {
          item.classList.add("is-visible");
        });
      }, 4000);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Stat counters ---------- */
  var statStrip = doc.querySelector(".stats-strip");
  var stats = Array.prototype.slice.call(doc.querySelectorAll(".stat"));
  var statsDone = false;

  function setFinalStats() {
    stats.forEach(function (el) {
      var to = parseFloat(el.getAttribute("data-to"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      el.textContent = to.toFixed(decimals);
    });
  }

  function runStats() {
    if (statsDone) return;
    statsDone = true;

    if (reduceMotion) {
      setFinalStats();
      return;
    }

    stats.forEach(function (el, index) {
      var to = parseFloat(el.getAttribute("data-to"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var delay = index * 60;

      window.setTimeout(function () {
        var start = performance.now();
        var duration = 720;

        function tick(now) {
          var progress = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = (to * eased).toFixed(decimals);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = to.toFixed(decimals);
          }
        }

        requestAnimationFrame(tick);
      }, delay);
    });
  }

  if (statStrip && stats.length) {
    if ("IntersectionObserver" in window) {
      var statObserver = new IntersectionObserver(
        function (entries) {
          if (entries.some(function (entry) { return entry.isIntersecting; })) {
            runStats();
            statObserver.disconnect();
          }
        },
        { threshold: 0.35 }
      );
      statObserver.observe(statStrip);
    } else {
      runStats();
    }
  }

  /* ---------- Interactive 3D part viewer ---------- */
  var stage = doc.getElementById("viewer-stage");
  var canvas = doc.getElementById("part-canvas");

  if (stage && canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var scanButton = doc.getElementById("scan-toggle");
    var scanLabel = scanButton ? scanButton.querySelector(".scan-label") : null;
    var readYaw = doc.getElementById("read-yaw");
    var readPitch = doc.getElementById("read-pitch");

    var scanOn = true;
    var yaw = -0.46;
    var pitch = -0.34;
    var hoverX = 0;
    var hoverY = 0;
    var hoverTargetX = 0;
    var hoverTargetY = 0;
    var dragging = false;
    var hovering = false;
    var hasDragged = false;
    var lastX = 0;
    var lastY = 0;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var visible = true;
    var inView = true;
    var lastReadout = 0;
    var rafId = 0;

    /* ---- geometry ---- */
    var edges = [];

    function addBox(x0, x1, y0, y1, z0, z1) {
      var v = [
        [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1],
        [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]
      ];
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
        .forEach(function (pair) { edges.push([v[pair[0]], v[pair[1]]]); });
    }

    function addCircleY(cx, y, cz, radius, segments) {
      var prev = [cx + radius, y, cz];
      for (var i = 1; i <= segments; i += 1) {
        var angle = (i / segments) * Math.PI * 2;
        var next = [cx + Math.cos(angle) * radius, y, cz + Math.sin(angle) * radius];
        edges.push([prev, next]);
        prev = next;
      }
    }

    function addBoss(cx, cz, outer, bore, y0, y1) {
      addCircleY(cx, y0, cz, outer, 40);
      addCircleY(cx, y1, cz, outer, 40);
      addCircleY(cx, y0, cz, bore, 28);
      addCircleY(cx, y1, cz, bore, 28);

      for (var i = 0; i < 12; i += 1) {
        var a = (i / 12) * Math.PI * 2;
        var ox = cx + Math.cos(a) * outer;
        var oz = cz + Math.sin(a) * outer;
        edges.push([[ox, y0, oz], [ox, y1, oz]]);
      }
      for (var j = 0; j < 8; j += 1) {
        var b = (j / 8) * Math.PI * 2;
        var ix = cx + Math.cos(b) * bore;
        var iz = cz + Math.sin(b) * bore;
        edges.push([[ix, y0, iz], [ix, y1, iz]]);
      }
    }

    function addGusset(x0, x1) {
      var triangle = [[-28, 10], [-28, 40], [10, 10]];

      [x0, x1].forEach(function (x) {
        for (var i = 0; i < 3; i += 1) {
          var p = triangle[i];
          var q = triangle[(i + 1) % 3];
          edges.push([[x, p[1], p[0]], [x, q[1], q[0]]]);
        }
      });

      triangle.forEach(function (p) {
        edges.push([[x0, p[1], p[0]], [x1, p[1], p[0]]]);
      });
    }

    // base plate, back flange, gussets, boss, bolt holes
    addBox(-64, 64, 0, 10, -36, 36);
    addBox(-64, 64, 10, 74, -36, -28);
    addGusset(-48, -40);
    addGusset(40, 48);
    addBoss(0, 0, 20, 11, 10, 24);

    [-48, 48].forEach(function (bx) {
      [-22, 22].forEach(function (bz) {
        addCircleY(bx, 0, bz, 5.5, 22);
        addCircleY(bx, 10, bz, 5.5, 22);
        for (var i = 0; i < 4; i += 1) {
          var a = (i / 4) * Math.PI * 2;
          var px = bx + Math.cos(a) * 5.5;
          var pz = bz + Math.sin(a) * 5.5;
          edges.push([[px, 0, pz], [px, 10, pz]]);
        }
      });
    });

    var faces = [
      [[-64, 10, 36], [64, 10, 36], [64, 10, -36], [-64, 10, -36]],
      [[-64, 10, -28], [64, 10, -28], [64, 74, -28], [-64, 74, -28]],
      [[-48, 10, 10], [-48, 40, -28], [-48, 10, -28]],
      [[40, 10, 10], [40, 40, -28], [40, 10, -28]]
    ];

    var rafRays = [];
    [-48, -24, 0, 24, 48].forEach(function (x) {
      [-20, 0, 20].forEach(function (z) {
        rafRays.push([x, z]);
      });
    });

    function topY(x, z) {
      if (z < -27.5) return 74;
      if (Math.abs(x) > 39 && Math.abs(x) < 49 && z > -28 && z < 10) {
        return 10 + (10 - z) * (30 / 38);
      }
      if (x * x + z * z < 20 * 20) {
        return x * x + z * z < 11 * 11 ? 10 : 24;
      }
      return 10;
    }

    /* ---- projection ---- */
    var CAM_DIST = 340;
    var CAM_FOV = 860;
    var CENTER_Y = 30;
    var viewFit = 1;

    function project(point, cy) {
      var cosY = Math.cos(yaw + hoverX * 0.14);
      var sinY = Math.sin(yaw + hoverX * 0.14);
      var cosP = Math.cos(pitch + hoverY * 0.1);
      var sinP = Math.sin(pitch + hoverY * 0.1);

      var x = point[0];
      var y = point[1] - CENTER_Y;
      var z = point[2];

      var rx = x * cosY - z * sinY;
      var rz = x * sinY + z * cosY;
      var ry = y * cosP - rz * sinP;
      rz = y * sinP + rz * cosP;

      var zc = rz + CAM_DIST;
      var scale = (CAM_FOV * viewFit) / zc;

      return {
        x: width * 0.5 + rx * scale,
        y: cy - ry * scale,
        z: zc
      };
    }

    function depthColor(t) {
      var a;
      var b;
      if (t < 0.5) {
        a = [47, 111, 143];
        b = [216, 203, 182];
        t = t * 2;
      } else {
        a = [216, 203, 182];
        b = [168, 65, 22];
        t = (t - 0.5) * 2;
      }
      return "rgb(" +
        Math.round(a[0] + (b[0] - a[0]) * t) + "," +
        Math.round(a[1] + (b[1] - a[1]) * t) + "," +
        Math.round(a[2] + (b[2] - a[2]) * t) + ")";
    }

    function drawGrid() {
      ctx.save();
      ctx.strokeStyle = "rgba(28,29,25,0.055)";
      ctx.lineWidth = 1;
      var step = 28;
      for (var x = 0.5; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (var y = 0.5; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawShadow(cy) {
      var g = ctx.createRadialGradient(width * 0.5, cy + 92, 6, width * 0.5, cy + 92, 128);
      g.addColorStop(0, "rgba(28,29,25,0.10)");
      g.addColorStop(1, "rgba(28,29,25,0)");
      ctx.save();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(width * 0.5, cy + 92, 132, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawDepthInset() {
      var iw = Math.min(146, width * 0.34);
      var headH = 15;
      var bodyH = iw * 0.72;
      var ih = bodyH + headH;
      var ix = width - iw - 14;
      var iy = height - ih - 14;
      var pad = 6;
      var cols = 30;
      var rows = 20;
      var cw = (iw - pad * 2) / cols;
      var ch = (bodyH - pad * 2) / rows;

      ctx.save();
      ctx.fillStyle = "rgba(247,244,236,0.96)";
      ctx.strokeStyle = "rgba(28,29,25,0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(ix + 0.5, iy + 0.5, iw - 1, ih - 1);
      ctx.fill();
      ctx.stroke();

      // caption bar
      ctx.fillStyle = "rgba(28,29,25,0.055)";
      ctx.fillRect(ix + 1, iy + 1, iw - 2, headH - 1);
      ctx.beginPath();
      ctx.moveTo(ix, iy + headH + 0.5);
      ctx.lineTo(ix + iw, iy + headH + 0.5);
      ctx.strokeStyle = "rgba(28,29,25,0.22)";
      ctx.stroke();

      for (var c = 0; c < cols; c += 1) {
        for (var r = 0; r < rows; r += 1) {
          var x = -66 + (c / (cols - 1)) * 132;
          var z = -38 + (r / (rows - 1)) * 76;
          var t = topY(x, z) / 74;
          ctx.fillStyle = depthColor(Math.max(0, Math.min(1, t)));
          ctx.globalAlpha = 0.94;
          ctx.fillRect(
            ix + pad + c * cw,
            iy + headH + pad + r * ch,
            Math.max(1, cw - 0.3),
            Math.max(1, ch - 0.3)
          );
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(28,29,25,0.72)";
      ctx.font = "9px 'IBM Plex Mono', monospace";
      ctx.fillText("TOP DEPTH", ix + pad, iy + 11);
      ctx.textAlign = "right";
      ctx.fillText("512²", ix + iw - pad, iy + 11);
      ctx.restore();
    }

    function render(now) {
      rafId = 0;

      if (!visible) return;

      var rect = stage.getBoundingClientRect();
      if (!rect.width) return;

      width = rect.width;
      height = rect.height;
      viewFit = Math.min(1, width / 578);

      var cy = height * 0.53;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      drawGrid();
      drawShadow(cy);

      // faces, back to front
      var projectedFaces = faces.map(function (face) {
        var points = face.map(function (p) { return project(p, cy); });
        var avg = points.reduce(function (sum, p) { return sum + p.z; }, 0) / points.length;
        return { points: points, z: avg };
      }).sort(function (a, b) { return b.z - a.z; });

      projectedFaces.forEach(function (face) {
        ctx.beginPath();
        face.points.forEach(function (p, i) {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = "rgba(28,29,25,0.028)";
        ctx.fill();
      });

      // raycast lines
      if (scanOn) {
        ctx.save();
        ctx.strokeStyle = "rgba(168,65,22,0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);

        rafRays.forEach(function (ray) {
          var start = project([ray[0], 96, ray[1]], cy);
          var end = project([ray[0], topY(ray[0], ray[1]) + 0.4, ray[1]], cy);
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
        });
        ctx.restore();
      }

      // edges, back to front
      var projected = edges.map(function (edge) {
        var a = project(edge[0], cy);
        var b = project(edge[1], cy);
        return { a: a, b: b, z: (a.z + b.z) / 2 };
      }).sort(function (a, b) { return b.z - a.z; });

      var zMin = CAM_DIST - 120;
      var zMax = CAM_DIST + 120;

      projected.forEach(function (edge) {
        var t = Math.max(0, Math.min(1, (edge.z - zMin) / (zMax - zMin)));
        var alpha = 0.34 + (1 - t) * 0.6;
        ctx.strokeStyle = "rgba(34,35,30," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1.05 + (1 - t) * 0.45;
        ctx.beginPath();
        ctx.moveTo(edge.a.x, edge.a.y);
        ctx.lineTo(edge.b.x, edge.b.y);
        ctx.stroke();
      });

      // ray hits on top of the part
      if (scanOn) {
        ctx.fillStyle = "#a84116";
        rafRays.forEach(function (ray) {
          var hit = project([ray[0], topY(ray[0], ray[1]) + 0.5, ray[1]], cy);
          ctx.beginPath();
          ctx.arc(hit.x, hit.y, 1.7, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      drawDepthInset();

      // readouts, throttled
      if (now - lastReadout > 120) {
        lastReadout = now;
        var deg = Math.round(((yaw * 180) / Math.PI) % 360);
        if (deg < 0) deg += 360;
        if (readYaw) readYaw.textContent = String(deg).padStart(3, "0") + "°";
        if (readPitch) readPitch.textContent = String(Math.round((pitch * 180) / Math.PI)).replace("-", "−") + "°";
      }
    }

    function loop(now) {
      if (!visible) {
        rafId = 0;
        return;
      }

      if (!dragging && !hovering && !reduceMotion) {
        yaw += 0.0016;
      }

      hoverX += (hoverTargetX - hoverX) * 0.08;
      hoverY += (hoverTargetY - hoverY) * 0.08;

      render(now);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function resize() {
      var rect = stage.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      width = rect.width;
      height = rect.height;
      render(performance.now());
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(stage);
    } else {
      window.addEventListener("resize", resize);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        visible = inView && !doc.hidden;
        if (visible) start();
      }, { threshold: 0.05 }).observe(stage);
    }

    stage.addEventListener("pointerenter", function () {
      hovering = true;
    });

    stage.addEventListener("pointerleave", function () {
      hovering = false;
      hoverTargetX = 0;
      hoverTargetY = 0;
    });

    stage.addEventListener("pointermove", function (event) {
      if (!dragging) {
        var rect = stage.getBoundingClientRect();
        hoverTargetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        hoverTargetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        return;
      }

      var dx = event.clientX - lastX;
      var dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;

      yaw += dx * 0.008;
      pitch = Math.max(-1.05, Math.min(0.18, pitch + dy * 0.006));
    });

    stage.addEventListener("pointerdown", function (event) {
      dragging = true;
      hasDragged = true;
      hoverTargetX = 0;
      hoverTargetY = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      stage.classList.add("is-dragging");
      stage.classList.add("has-dragged");
      if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      if (stage.releasePointerCapture && event.pointerId !== undefined) {
        try { stage.releasePointerCapture(event.pointerId); } catch (error) { /* ignore */ }
      }
    }

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    if (scanButton) {
      scanButton.addEventListener("click", function () {
        scanOn = !scanOn;
        scanButton.setAttribute("aria-pressed", scanOn ? "true" : "false");
        if (scanLabel) scanLabel.textContent = scanOn ? "Scan on" : "Scan off";
      });
    }

    doc.addEventListener("visibilitychange", function () {
      visible = inView && !doc.hidden;
      if (visible) start();
    });

    resize();
    start();
  }

  /* ---------- Project filtering ---------- */
  var filters = Array.prototype.slice.call(doc.querySelectorAll(".filter"));
  var projects = Array.prototype.slice.call(doc.querySelectorAll(".project"));
  var emptyState = doc.getElementById("empty-state");

  function applyFilter(value) {
    var visibleCount = 0;

    projects.forEach(function (project) {
      var tags = (project.getAttribute("data-tags") || "").split(/\s+/);
      var show = value === "all" || tags.indexOf(value) !== -1;
      project.classList.toggle("is-hidden", !show);
      if (show) visibleCount += 1;
    });

    if (emptyState) emptyState.hidden = visibleCount !== 0;
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-filter") || "all";

      filters.forEach(function (other) {
        var active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", active ? "true" : "false");
      });

      applyFilter(value);
    });
  });

  /* ---------- Footer year ---------- */
  var year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Case studies: one open at a time ---------- */
  var cases = Array.prototype.slice.call(doc.querySelectorAll("details.case"));
  cases.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      cases.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();
