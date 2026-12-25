/* Adjust the invitation here. Durations are in seconds. */
const settings = {
  wedding: "2027-02-10T19:00:00+05:30",
  autoplay: true,
  openingDuration: 3.9,
  scrollDuration: 1.65,
  // Cover, date interlude, family, engagement, wedding, RSVP, locations.
  readingTime: [5.8, 7.8, 10.5, 8.2, 9.0, 9.0, 10.0],
  songTitle: "Aaj Sajeya",
  songStart: 0,
  pageNames: ["Cover", "Save the date", "Invitation", "Engagement and Lagan", "Wedding ceremony", "RSVP", "Locations"]
};

(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const main = byId("invitation");
  const page = byId("page");
  const frame = byId("frame");
  const seal = byId("open");
  const reveal = byId("reveal");
  const locationActions = byId("locationActions");
  const song = byId("song");
  const musicBtn = byId("music");
  const songTime = byId("songTime");
  const dialProgress = musicBtn.querySelector(".dial-progress");
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * 25.5;
  const status = byId("status");
  const cards = [...document.querySelectorAll("#plain img")];
  const descriptions = cards.map(card => card.alt);
  descriptions.splice(1, 0, "Save the date. Scratch the gold or press Reveal the wedding date.");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const wedding = Date.parse(settings.wedding);
  const limit = settings.pageNames.length - 1;
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
  const ease = x => x * x * x * (10 + x * (6 * x - 15));
  const create = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const aura = byId("aura").getContext("2d", {alpha: false});
  const overlay = byId("sealArt");
  const ctx = page.getContext("2d", {alpha: false});
  let sealRatio = 1, auraOffset = -1;
  let art, pos, frameID = 0, previousTime = 0, lastRender = 0;
  let mode = "sealed", playing = false, slide = 0, clock = 0, hold = 0;
  let opening = 0, scroll = 0, transition = null, gesture = null;
  let foil = 0, unsealing = false, strokes = [], coverage = new Set();
  let seconds = 0, dirty = true;
  let openPending = false;
  let songMissing = false, lastSongSecond = -1;

  function formatTime(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function updateSongUI() {
    const playing = !song.paused && !song.ended && !songMissing;
    musicBtn.classList.toggle("playing", playing);
    musicBtn.classList.toggle("paused", !playing);
    musicBtn.classList.toggle("missing", songMissing);
    musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    const label = songMissing ?
      settings.songTitle + " audio file could not be loaded" :
      (playing ? "Pause " : "Play ") + settings.songTitle;
    musicBtn.setAttribute("aria-label", label);
    musicBtn.title = label;
    const t = Math.max(0, song.currentTime || 0);
    const sec = Math.floor(t);
    if (sec !== lastSongSecond) {
      songTime.textContent = formatTime(t);
      lastSongSecond = sec;
    }
    const dur = song.duration;
    const frac = dur && isFinite(dur) && dur > 0 ? clamp(t / dur) : 0;
    dialProgress.style.strokeDashoffset = (DIAL_CIRCUMFERENCE * (1 - frac)).toFixed(2);
  }

  function playSong(fromStart = false) {
    if (songMissing) {
      updateSongUI();
      return;
    }
    if (fromStart) {
      try { song.currentTime = settings.songStart; } catch {}
    }
    const attempt = song.play();
    if (attempt && typeof attempt.then === "function") {
      attempt.then(updateSongUI).catch(() => {
        if (song.error) songMissing = true;
        updateSongUI();
      });
    } else {
      updateSongUI();
    }
  }

  function toggleSong() {
    if (songMissing) {
      status.textContent = "Could not load " + settings.songTitle + " audio file.";
      updateSongUI();
      return;
    }
    if (song.paused) playSong(false);
    else { song.pause(); updateSongUI(); }
  }

  function resetSong() {
    song.pause();
    try { song.currentTime = settings.songStart; } catch {}
    lastSongSecond = -1;
    updateSongUI();
  }

  function fallback() {
    cancelAnimationFrame(frameID);
    main.hidden = true;
    byId("plain").hidden = false;
    document.body.classList.add("fallback");
  }

  // Size the drawing surface independently of its CSS dimensions. Cap the
  // pixel count on high-density phones to keep the fold animation smooth.
  function resize() {
    const {width, height} = frame.getBoundingClientRect();
    sealRatio = (width / height) * 16 / 9;
    const size = clamp(Math.round(width * Math.max(1.55, devicePixelRatio) / 9), 48, 120);
    if (page.width !== size * 9) {
      page.width = size * 9;
      page.height = size * 16;
      overlay.width = page.width;
      overlay.height = page.height;
    }
    dirty = true;
  }

  function updateControls(announce = false) {
    const ready = mode === "open";
    musicBtn.hidden = mode === "sealed";
    reveal.hidden = !(ready && slide === 1 && !transition && foil < 1);
    if (announce && ready) {
      status.textContent = slide === 1 && foil === 1 ?
        "Wedding date revealed. 10 February 2027, 7 PM India time." : descriptions[slide];
    }
    dirty = true;
  }

  function start() {
    if (mode !== "sealed") return;
    if (!art) {
      openPending = true;
      return;
    }
    mode = main.dataset.state = "opening";
    seal.hidden = true;
    musicBtn.hidden = false;
    opening = reduced.matches ? 5 : 0.01;
    previousTime = performance.now();
    playSong(true);
    dirty = true;
  }

  function finishOpening() {
    mode = main.dataset.state = "open";
    opening = 5;
    hold = 0;
    playing = settings.autoplay && !reduced.matches;
    updateControls(true);
  }

  function replay() {
    gesture = transition = null;
    clock = opening = hold = scroll = slide = foil = 0;
    playing = unsealing = false;
    strokes = [];
    coverage.clear();
    mode = main.dataset.state = "sealed";
    seal.hidden = false;
    resetSong();
    status.textContent = "";
    updateControls();
    seal.focus({preventScroll: true});
  }

  function move(index, automatic = false) {
    if (mode !== "open") return;
    index = clamp(index, 0, limit);
    if (!automatic) playing = false;
    const distance = Math.abs(scroll - pos[index]);
    slide = index;
    hold = 0;
    gesture = null;
    if (distance < 0.3 || reduced.matches) {
      transition = null;
      scroll = pos[slide];
      updateControls(true);
      return;
    }
    const duration = automatic ? settings.scrollDuration :
      clamp(0.42 + distance / 3000, 0.46, 1.65);
    transition = {from: scroll, to: pos[index], elapsed: 0, duration, automatic};
    updateControls();
  }

  function liftGold() {
    if (slide !== 1 || foil >= 1 || mode !== "open") return;
    unsealing = true;
    hold = 0;
    dirty = true;
  }

  function tick(dt) {
    clock += dt;
    if (mode === "opening") {
      opening += dt * 5 / settings.openingDuration;
      if (opening >= 4.97 || reduced.matches) finishOpening();
    }
    if (transition) {
      const m = transition;
      m.elapsed += dt;
      const f = clamp(m.elapsed / m.duration);
      const progress = m.automatic ? ease(f) : 1 - Math.pow(1 - f, 3.5);
      scroll = m.from + (m.to - m.from) * progress;
      if (f === 1) {
        scroll = pos[slide];
        transition = null;
        updateControls(true);
      }
    } else if (mode === "open" && playing && !gesture) {
      hold += dt;
      if (slide === 1 && hold > 3.3 && !unsealing && foil < 1) unsealing = true;
      if (hold >= settings.readingTime[slide]) {
        if (slide < limit) move(slide + 1, true);
        else playing = false;
      }
    }
    if (unsealing && foil < 1) {
      foil = reduced.matches ? 1 : clamp(foil + dt / (strokes.length > 1 ? .78 : 1.65));
      if (foil === 1) {
        unsealing = false;
        strokes = [];
        updateControls(slide === 1);
      }
    }
    const newSeconds = Math.max(0, Math.ceil((wedding - Date.now()) / 1000));
    if (newSeconds !== seconds && slide === 1 && foil === 1) dirty = true;
    seconds = newSeconds;
  }

  function paint() {
    art.render(ctx, {
      sealRatio, time: reduced.matches ? 0 : clock,
      opening, scroll, waiting: mode === "sealed" && !reduced.matches,
      scratch: foil, strokes, remaining: seconds, animate: !reduced.matches
    });
    // Extend the edge colours into unused phone space without cropping the card.
    if (opening > 2.8 && scroll !== auraOffset) {
      aura.drawImage(page, 0, 0, 36, 64);
      auraOffset = scroll;
    }
    const locY = pos[limit] - scroll;
    const showLoc = mode === "open" && opening > 2.8 && locY < 1344 && locY > -1344;
    locationActions.hidden = !showLoc;
    if (showLoc) locationActions.style.transform = "translateY(" + (locY * 100 / 1344) + "%)";
    dirty = false;
  }

  function loop(now) {
    if (document.hidden) return;
    // Avoid scrolling past a card when returning from a background tab.
    const dt = clamp((now - previousTime) * .001, 0, .16);
    previousTime = now;
    const moving = transition || gesture || unsealing || mode === "opening";
    tick(dt);
    if (!song.paused) updateSongUI();
    const animating = !reduced.matches;
    const due = now - lastRender > (mode === "sealed" ? 32 : 15);
    if (dirty || moving || (animating && due)) {
      paint();
      lastRender = now;
    }
    frameID = requestAnimationFrame(loop);
  }

  function restart() {
    cancelAnimationFrame(frameID);
    if (document.hidden || !art) return;
    previousTime = performance.now();
    dirty = true;
    frameID = requestAnimationFrame(loop);
  }

  // All pointer coordinates map to the 756 x 1344 card, regardless of screen size.
  function point(event) {
    const box = page.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) * 756 / box.width,
      y: (event.clientY - box.top) * 1344 / box.height
    };
  }

  function scratch(a, b) {
    const offset = 1344 - pos[1] + art.tileY - 2;
    const y = b.y - offset;
    if (y < -68 || y > art.th + 68 || b.x < 15 || b.x > 741) return;
    strokes.push([a.x, a.y - offset, b.x, y, 49]);
    // Approximate the scratched area with a small logical grid. This avoids
    // reading pixels from the GPU and works when opening the file offline.
    const samples = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 16));
    for (let i = 0; i <= samples; i++) {
      const x0 = (a.x + (b.x - a.x) * i / samples - 78) / 18;
      const y0 = (a.y + (b.y - a.y) * i / samples - offset) / 18;
      for (let col = Math.floor(x0 - 3); col <= x0 + 3; col++) {
        for (let row = Math.floor(y0 - 3); row <= y0 + 3; row++) {
          if (col >= 0 && col < 33 && row >= 0 && row < 10 &&
              (col - x0) ** 2 + (row - y0) ** 2 < 7.3) coverage.add(row * 33 + col);
        }
      }
    }
    if (coverage.size >= 110 || strokes.length > 480) liftGold();
    dirty = true;
  }

  frame.addEventListener("pointerdown", event => {
    if (mode !== "open" || event.target.closest("#locationActions") || event.target.closest("#music") || !event.isPrimary || event.button !== 0) return;
    if (window.visualViewport && window.visualViewport.scale > 1.05) return;
    const p = point(event);
    const onDate = slide === 1 && !transition && !unsealing && foil < 1;
    const gold = onDate && p.x > 55 && p.x < 703 && p.y > 582 && p.y < 820;
    gesture = {
      id: event.pointerId, start: p, last: p, from: scroll, origin: slide,
      gold, dateTap: onDate && p.y >= 582 && p.y < 1014,
      moved: false, axis: null, when: performance.now(), velocity: 0
    };
    if (gold) scratch(p, p);
    frame.setPointerCapture?.(event.pointerId);
  });

  frame.addEventListener("pointermove", event => {
    const g = gesture;
    if (!g || g.id !== event.pointerId) return;
    const p = point(event);
    const dy = g.start.y - p.y, dx = g.start.x - p.x;
    if (!g.moved && Math.hypot(dx, dy) < 11) return;
    if (!g.moved) {
      g.moved = true;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (!g.gold) {
        playing = false;
        transition = null;
        updateControls();
      }
    }
    const time = performance.now();
    if (g.gold) {
      if (!unsealing && foil < 1) scratch(g.last, p);
      hold = 0;
    } else {
      const scale = g.axis === "y" ? 1 : 1.45;
      const delta = (g.start[g.axis] - p[g.axis]) * scale;
      g.velocity = (g.last[g.axis] - p[g.axis]) * scale / Math.max(8, time - g.when);
      scroll = clamp(g.from + delta, pos[Math.max(g.origin - 1, 0)], pos[Math.min(g.origin + 1, limit)]);
    }
    g.when = time;
    g.last = p;
    dirty = true;
  });

  function release(event) {
    const g = gesture;
    if (!g || g.id !== event.pointerId) return;
    gesture = null;
    if (event.type === "pointercancel") {
      if (g.moved && !g.gold) move(g.origin);
      return;
    }
    if (!g.moved) {
      if (g.dateTap) liftGold();
    } else if (!g.gold) {
      const d = g.start[g.axis] - g.last[g.axis];
      const quick = performance.now() - g.when < 120 && Math.abs(g.velocity) > .48;
      const direction = Math.abs(d) > 96 || quick ? Math.sign(d) : 0;
      move(g.origin + direction);
    } else if (foil < 1 && !unsealing) {
      // Release the rest of the foil after a deliberate short scratch.
      if (coverage.size > 48) liftGold();
    }
  }
  frame.addEventListener("pointerup", release);
  frame.addEventListener("pointercancel", release);
  frame.addEventListener("lostpointercapture", event => { if (gesture) release(event); });

  let wheelAmount = 0, wheelTime = 0;
  window.addEventListener("wheel", event => {
    if (mode !== "open" || event.ctrlKey || event.metaKey || gesture || main.hidden) return;
    event.preventDefault();
    const now = performance.now();
    if (now - wheelTime > 180) wheelAmount = 0;
    wheelTime = now;
    if (transition) { wheelAmount = 0; return; }
    const d = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    wheelAmount += d * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? 700 : 1);
    if (Math.abs(wheelAmount) < 34) return;
    const index = slide + Math.sign(wheelAmount);
    wheelAmount = 0;
    if (index >= 0 && index <= limit) move(index);
  }, {passive: false});

  window.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey || main.hidden) return;
    const key = event.key;
    if (mode === "sealed" && (key === "Enter" || key === " ")) {
      event.preventDefault();
      start();
      return;
    }
    if (mode !== "open") return;
    if (["ArrowRight","ArrowDown","PageDown"].includes(key)) move(slide + 1);
    else if (["ArrowLeft","ArrowUp","PageUp"].includes(key)) move(slide - 1);
    else if (key === "Home") move(0);
    else if (key === "End") move(limit);
    else if (key === "Escape") replay();
    else return;
    event.preventDefault();
  });

  seal.addEventListener("click", () => start());
  musicBtn.addEventListener("click", toggleSong);
  song.addEventListener("play", updateSongUI);
  song.addEventListener("pause", updateSongUI);
  song.addEventListener("timeupdate", updateSongUI);
  song.addEventListener("loadedmetadata", updateSongUI);
  song.addEventListener("error", () => { songMissing = true; updateSongUI(); }, true);
  song.addEventListener("ended", () => {
    song.currentTime = settings.songStart;
    playSong(false);
  });
  reveal.addEventListener("click", event => { if (event.detail === 0) liftGold(); });
  locationActions.querySelectorAll(".loc-btn--map").forEach(link => {
    link.addEventListener("click", () => { playing = false; });
  });
  locationActions.querySelectorAll(".loc-btn--copy").forEach(btn => {
    let timer = 0;
    btn.addEventListener("click", async () => {
      const address = btn.dataset.address;
      const venue = btn.dataset.venue;
      let ok = false;
      try {
        await navigator.clipboard.writeText(address);
        ok = true;
      } catch {
        const area = document.createElement("textarea");
        area.value = address;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.append(area);
        area.select();
        ok = document.execCommand("copy");
        area.remove();
      }
      if (!ok) return;
      clearTimeout(timer);
      btn.classList.add("copied");
      btn.querySelector(".copy-label").textContent = "Copied";
      status.textContent = venue + " address copied.";
      timer = setTimeout(() => {
        btn.classList.remove("copied");
        btn.querySelector(".copy-label").textContent = "Copy";
      }, 2000);
    });
  });
  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(frame);
  document.addEventListener("visibilitychange", restart);
  reduced.addEventListener?.("change", () => {
    if (reduced.matches) playing = false;
    updateControls();
  });

  async function init() {
    if (!ctx) throw new Error("Canvas is unavailable");
    const paper = new Image(), wax = new Image();
    paper.src = "./assets/envelope.webp";
    wax.src = "./assets/seal.webp";
    const ready = [...cards, paper, wax].map(img => img.decode());
    if (document.fonts) {
      for (const variant of ["", "italic", "bold"]) {
        ready.push(document.fonts.load(variant + ' 32px "Cormorant Garamond"').catch(() => []));
      }
    }
    await Promise.all(ready);
    resize();
    art = Invitation(cards, paper, wax, create, byId("folds"), overlay);
    pos = art.pos;
    updateControls();
    paint();
    main.setAttribute("data-loaded", "");
    if (openPending) start();
    restart();
  }
  init().catch(fallback);
})();

