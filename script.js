(() => {
  "use strict";

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reducedMotion = motionPreference.matches;
  const random = (min, max) => min + Math.random() * (max - min);

  // A real rotating wreath surrounds the stationary bride-first names.
  const wreath = document.querySelector(".wreath-rotor");
  if (wreath) {
    const leaves = document.createDocumentFragment();
    const leafColors = ["#c69a4c", "#e4ba73", "#f3d59b", "#af703c"];
    const budColors = ["#f5dba6", "#bc8a4b", "#f4e1b9", "#c87988"];
    for (let i = 0; i < 42; i++) {
      const leaf = document.createElement("i");
      leaf.className = "wreath-leaf";
      leaf.style.setProperty("--angle", `${i * (360 / 42)}deg`);
      leaf.style.setProperty("--leaf", leafColors[i % leafColors.length]);
      leaf.style.setProperty("--bud", budColors[i % budColors.length]);
      leaves.appendChild(leaf);
    }
    wreath.appendChild(leaves);
    wreath.classList.add("ready");
  }

  // Start the couple's approach once the illustration is in view.
  const couple = document.querySelector(".couple-illustration");
  if (couple && !reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        couple.classList.add("approaching");
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(couple);
  }

  // Browsers may block unmuted autoplay; first interaction starts the music.
  // The toggle always honors an explicit pause and stays accessible.
  const music = document.getElementById("invitation-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  if (music && musicToggle && musicLabel) {
    let userChose = false;
    let startPending = false;
    const updateMusicButton = () => {
      const playing = !music.paused && !music.ended;
      musicToggle.setAttribute("aria-pressed", String(playing));
      musicToggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
      musicLabel.textContent = playing ? "Pause music" : "Play music";
    };
    const tryPlay = () => {
      if (startPending || !music.paused) return;
      startPending = true;
      let playback;
      try { playback = music.play(); }
      catch (_) { startPending = false; updateMusicButton(); return; }
      Promise.resolve(playback).catch(() => {}).finally(() => {
        startPending = false;
        updateMusicButton();
      });
    };
    const unlock = event => {
      if (userChose || (event.target && musicToggle.contains(event.target))) return;
      if (event.type === "keydown" && event.key === "Tab") return;
      tryPlay();
    };
    try { music.volume = 0.65; } catch (_) {}
    music.addEventListener("play", updateMusicButton);
    music.addEventListener("pause", updateMusicButton);
    music.addEventListener("ended", updateMusicButton);
    music.addEventListener("error", updateMusicButton);
    musicToggle.addEventListener("click", () => {
      userChose = true;
      if (music.paused) tryPlay();
      else music.pause();
      updateMusicButton();
    });
    document.addEventListener("pointerdown", unlock, { passive: true });
    document.addEventListener("keydown", unlock);
    updateMusicButton();
    tryPlay();
  }

  const canvas = document.getElementById("celebration-particles");
  if (!canvas || reducedMotion) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let density = 0;
  let particles = [];
  let lastTime = 0;
  let frameId = 0;
  const maxParticles = 180;
  const hearts = ["#c64b64", "#8d2a47", "#dcb574", "#b54b59"];
  const leaves = ["#d0a35c", "#ecd09c", "#c48c55"];
  function choose(values) { return values[Math.floor(Math.random() * values.length)]; }

  function ambient(x = random(-20, width + 20), y = -20) {
    const isHeart = Math.random() < 0.61;
    return {
      type: isHeart ? "heart" : "leaf",
      x, y,
      size: isHeart ? random(5, 10.5) : random(7, 13),
      angle: random(-Math.PI, Math.PI),
      spin: random(-0.55, 0.55),
      vx: random(-9, 9),
      vy: random(17, 37),
      sway: random(7, 19),
      phase: random(0, Math.PI * 2),
      color: isHeart ? (Math.random() < 0.39 ? "#fff3da" : choose(hearts)) : choose(leaves),
      alpha: isHeart ? random(.5, .82) : random(.3, .62),
      age: 0,
      ambient: true
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const resolution = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    density = Math.round(Math.max(24, Math.min(46, width / 30 + 15)));
    const active = particles.filter(particle => !particle.ambient && particle.age < particle.life);
    particles = [...active];
    for (let i = 0; i < density; i++) particles.push(ambient(random(0, width), random(0, height)));
  }

  function drawHeart(particle) {
    ctx.beginPath();
    ctx.moveTo(0, 0.92);
    ctx.bezierCurveTo(-0.25, 0.68, -1, 0.12, -1, -0.42);
    ctx.bezierCurveTo(-1, -1.16, -0.34, -1.24, 0, -0.63);
    ctx.bezierCurveTo(0.34, -1.24, 1, -1.16, 1, -0.42);
    ctx.bezierCurveTo(1, 0.12, 0.25, 0.68, 0, 0.92);
    ctx.closePath();
    ctx.fill();
    if (particle.color === "#fff3da") {
      ctx.strokeStyle = "#c9a16a";
      ctx.lineWidth = 0.12;
      ctx.stroke();
    }
  }

  function drawLeaf() {
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.quadraticCurveTo(-0.16, -0.72, 1, 0);
    ctx.quadraticCurveTo(0.16, 0.72, -1, 0);
    ctx.closePath();
    ctx.fill();
  }

  function draw(particle) {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.angle);
    ctx.scale(particle.size / 2, particle.size / 2);
    const fade = particle.ambient ? 1 : Math.min(1, Math.max(0, (particle.life - particle.age) / .8));
    ctx.globalAlpha = particle.alpha * fade;
    ctx.fillStyle = particle.color;
    if (particle.type === "heart") drawHeart(particle);
    else drawLeaf();
    ctx.restore();
  }

  function burst(event) {
    if (motionPreference.matches || event.button > 0) return;
    const x = event.clientX;
    const y = event.clientY;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const count = width < 520 ? 16 : 22;
    for (let i = 0; i < count; i++) {
      const direction = random(0, Math.PI * 2);
      const speed = random(27, 102);
      particles.push({
        type: "heart",
        x: x + random(-15, 15), y: y + random(-15, 15),
        size: random(8, 18),
        angle: random(-0.6, .6), spin: random(-1, 1),
        vx: Math.cos(direction) * speed, vy: Math.sin(direction) * speed - 22,
        sway: random(5, 18), phase: random(0, Math.PI * 2),
        color: Math.random() < .43 ? "#fff3da" : choose(hearts),
        alpha: random(.72, .96), age: 0, life: random(2.0, 3.5), ambient: false
      });
    }
    // Extra falling hearts above the tapped region create a local cascade.
    for (let i = 0; i < 7; i++) {
      const heart = ambient(Math.max(2, Math.min(width - 2, x + random(-65, 65))), Math.max(-22, y - random(25, 120)));
      heart.type = "heart";
      heart.color = Math.random() < .4 ? "#fff3da" : choose(hearts);
      heart.size = random(7, 13);
      heart.alpha = .85;
      heart.ambient = false;
      heart.life = random(3.3, 5.1);
      particles.push(heart);
    }
    if (particles.length > maxParticles) {
      const ambientParticles = particles.filter(p => p.ambient);
      const bursts = particles.filter(p => !p.ambient).slice(-(maxParticles - ambientParticles.length));
      particles = [...ambientParticles, ...bursts];
    }
  }

  function animate(time) {
    if (motionPreference.matches) {
      ctx.clearRect(0, 0, width, height);
      frameId = 0;
      return;
    }
    const dt = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    const next = [];
    for (const particle of particles) {
      particle.age += dt;
      particle.x += (particle.vx + Math.sin(time / 1000 * .8 + particle.phase) * particle.sway) * dt;
      particle.y += particle.vy * dt;
      particle.angle += particle.spin * dt;
      if (!particle.ambient) {
        particle.vy += 21 * dt;
        particle.vx *= Math.pow(.82, dt);
      }
      if (particle.ambient && particle.y > height + 20) {
        next.push(ambient());
        continue;
      }
      if (particle.ambient && particle.x < -35) particle.x = width + 20;
      if (particle.ambient && particle.x > width + 35) particle.x = -20;
      if (!particle.ambient && (particle.age >= particle.life || particle.y > height + 40 || particle.x < -70 || particle.x > width + 70)) continue;
      draw(particle);
      next.push(particle);
    }
    particles = next;
    frameId = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("pointerdown", burst, { passive: true });
  // A page-load anniversary celebration uses the same lightweight heart engine.
  window.addEventListener("royal-celebration", () => {
    if (motionPreference.matches) return;
    const count = width < 520 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      burst({clientX: width * (i + 1) / (count + 1), clientY: height * (.14 + .22 * (i % 2)), button: 0});
    }
  });
  frameId = requestAnimationFrame(animate);
  motionPreference.addEventListener?.("change", () => {
    if (!motionPreference.matches && !frameId) {
      lastTime = 0;
      resize();
      frameId = requestAnimationFrame(animate);
    }
  });
})();
