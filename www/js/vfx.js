// DigPopeyeDug v2.0 — Görsel Efektler, Atmosfer, Partikül ve WebAudio Mikro-SFX Katmanı
window.Vfx = (() => {
  let audioCtx = null;

  function ctxGet() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, dur, type = "triangle", vol = 0.14, delay = 0, endFreq = null) {
    const c = ctxGet();
    if (!c) return;
    try {
      const t0 = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  const Sfx = {
    click(ok) {
      if (!ok) return;
      tone(520, 0.055, "triangle", 0.09, 0, 740);
    },
    gem(ok, tier = 0) {
      if (!ok) return;
      const base = [660, 784, 988][tier % 3];
      tone(base, 0.12, "sine", 0.14, 0, base * 1.15);
      tone(base * 1.5, 0.16, "triangle", 0.12, 0.055, base * 1.7);
    },
    spinach(ok) {
      if (!ok) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.18, "triangle", 0.16, i * 0.075));
      tone(1046.5, 0.32, "sine", 0.14, 0.32, 1174.66);
    },
    combo(ok, count = 2) {
      if (!ok) return;
      const f = Math.min(1300, 520 + (count - 2) * 140);
      tone(f, 0.12, "triangle", 0.15, 0, f * 1.25);
      tone(f * 1.25, 0.16, "sine", 0.14, 0.07, f * 1.5);
    },
    star(ok, idx = 0) {
      if (!ok) return;
      const notes = [587.33, 739.99, 1046.5];
      const f = notes[Math.min(2, idx)];
      tone(f, 0.22, "triangle", 0.16, 0);
      tone(f * 1.5, 0.24, "sine", 0.11, 0.06);
    }
  };

  function vibrate(ms) {
    try { if (navigator && navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }

  function makeCanvasTex(scene, key, w, h, drawFn) {
    if (scene.textures.exists(key)) return;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    drawFn(cv.getContext("2d"), w, h);
    scene.textures.addCanvas(key, cv);
  }

  function initTextures(scene) {
    // 1. Golden sand chip
    makeCanvasTex(scene, "p_kum", 10, 10, (ctx) => {
      ctx.fillStyle = "#f2b84b";
      ctx.strokeStyle = "#4d2a10";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(5, 5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 2. Soft dust puff
    makeCanvasTex(scene, "p_dust", 24, 24, (ctx) => {
      const g = ctx.createRadialGradient(12, 12, 2, 12, 12, 11);
      g.addColorStop(0, "rgba(255,244,218,0.85)");
      g.addColorStop(1, "rgba(245,216,162,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 24, 24);
    });

    // 3. Pop bubble/confetti orb
    makeCanvasTex(scene, "p_pop", 14, 14, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(42,24,16,0.65)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(7, 7, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(5, 5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. 4-point radiant sparkle star
    makeCanvasTex(scene, "p_sparkle", 22, 22, (ctx) => {
      ctx.fillStyle = "#fff7a8";
      ctx.strokeStyle = "#6e3e0c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(11, 1);
      ctx.quadraticCurveTo(11, 11, 21, 11);
      ctx.quadraticCurveTo(11, 11, 11, 21);
      ctx.quadraticCurveTo(11, 11, 1, 11);
      ctx.quadraticCurveTo(11, 11, 11, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // 5. Wood splinter (hatch break)
    makeCanvasTex(scene, "p_wood", 18, 8, (ctx) => {
      ctx.fillStyle = "#b56728";
      ctx.strokeStyle = "#2a1810";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(1, 1, 16, 6, 2);
      ctx.fill();
      ctx.stroke();
    });

    // 6. Celebration confetti ribbon
    makeCanvasTex(scene, "p_confetti", 14, 10, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(1, 1, 12, 8, 2);
      ctx.fill();
    });

    // 7. Soft coastal cloud sprite
    makeCanvasTex(scene, "bg_cloud", 180, 80, (ctx) => {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.arc(44, 52, 24, 0, Math.PI * 2);
      ctx.arc(82, 40, 32, 0, Math.PI * 2);
      ctx.arc(122, 46, 26, 0, Math.PI * 2);
      ctx.arc(148, 56, 18, 0, Math.PI * 2);
      ctx.fill();
      // Warm sunlit bottom tint
      ctx.fillStyle = "rgba(205,238,255,0.45)";
      ctx.beginPath();
      ctx.roundRect(24, 54, 138, 18, 9);
      ctx.fill();
    });
  }

  // Living sunlit tropical sky, drifting clouds, distant ocean horizon & gentle palms
  function createBackdrop(scene, W, OY, ALT) {
    initTextures(scene);

    const sky = scene.add.graphics().setDepth(0);
    // Rich Caribbean sunlit sky gradient
    sky.fillGradientStyle(0x168fe0, 0x168fe0, 0x7fd8ff, 0x7fd8ff, 1);
    sky.fillRect(0, 0, W, OY + 140);
    sky.fillGradientStyle(0x7fd8ff, 0x7fd8ff, 0xd4f7ff, 0xd4f7ff, 1);
    sky.fillRect(0, OY + 140, W, ALT - (OY + 140));

    // Warm tropical sun glow in upper-left sky
    const sunG = scene.add.graphics().setDepth(0.05);
    sunG.fillStyle(0xfff5b8, 0.22).fillCircle(104, 118, 115);
    sunG.fillStyle(0xfff7cc, 0.34).fillCircle(104, 118, 72);
    sunG.fillStyle(0xfffbe0, 0.72).fillCircle(104, 118, 38);

    // Subtle sunlit diagonal god-rays
    const rays = scene.add.graphics().setDepth(0.06);
    rays.fillStyle(0xffffff, 0.08);
    rays.fillPoints([{ x: 60, y: 0 }, { x: 185, y: 0 }, { x: 370, y: OY + 320 }, { x: 220, y: OY + 320 }], true);
    rays.fillPoints([{ x: 260, y: 0 }, { x: 345, y: 0 }, { x: 560, y: OY + 280 }, { x: 455, y: OY + 280 }], true);

    // Drifting cartoon clouds
    const clouds = [];
    const cloudDefs = [
      { x: 120, y: 158, s: 0.95, v: 9, a: 0.72 },
      { x: 470, y: 132, s: 1.15, v: 6.5, a: 0.65 },
      { x: 660, y: 204, s: 0.78, v: 12, a: 0.58 },
      { x: 280, y: 242, s: 0.68, v: 8, a: 0.48 }
    ];
    for (const c of cloudDefs) {
      const spr = scene.add.image(c.x, c.y, "bg_cloud").setScale(c.s).setAlpha(c.a).setDepth(0.1);
      clouds.push({ spr, v: c.v });
    }

    // Distant shimmering ocean & soft tropical hills peeking behind open sky areas
    const horizonY = OY + 235;
    const sea = scene.add.graphics().setDepth(0.12);
    sea.fillStyle(0x36b7e8, 0.22).fillRect(0, horizonY, W, 62);
    sea.fillStyle(0x9ceeff, 0.32);
    for (let i = 0; i < 9; i++) {
      sea.fillRoundedRect(24 + i * 82, horizonY + 14 + (i % 2) * 14, 46, 5, 2.5);
    }

    // Soft distant island hill silhouettes
    const hills = scene.add.graphics().setDepth(0.11);
    hills.fillStyle(0x4db8a6, 0.26);
    hills.fillEllipse(115, horizonY + 12, 260, 86);
    hills.fillEllipse(610, horizonY + 10, 290, 96);

    // Floating sunlit ambient dust motes
    const motes = [];
    for (let i = 0; i < 14; i++) {
      const mx = Math.random() * W;
      const my = OY + Math.random() * (ALT - OY - 40);
      const dot = scene.add.circle(mx, my, 1.5 + Math.random() * 2, 0xfff5c0, 0.22 + Math.random() * 0.22).setDepth(6.5);
      motes.push({ dot, vx: (Math.random() - 0.5) * 10, vy: -4 - Math.random() * 8, ph: Math.random() * 6.28 });
    }

    return {
      update(dt, zaman) {
        for (const c of clouds) {
          c.spr.x += c.v * dt;
          if (c.spr.x > W + 120) c.spr.x = -120;
        }
        for (const m of motes) {
          m.dot.x += (m.vx + Math.sin(zaman * 0.0012 + m.ph) * 5) * dt;
          m.dot.y += m.vy * dt;
          if (m.dot.y < OY + 8) { m.dot.y = ALT - 12; m.dot.x = Math.random() * W; }
          if (m.dot.x < -10) m.dot.x = W + 10;
          if (m.dot.x > W + 10) m.dot.x = -10;
        }
      }
    };
  }

  function createEmitters(scene) {
    initTextures(scene);
    const make = (key, cfg, depth = 14) => {
      try {
        return scene.add.particles(0, 0, key, { ...cfg, emitting: false }).setDepth(depth);
      } catch (e) {
        return null;
      }
    };

    const kum = make("p_kum", {
      speed: { min: 55, max: 165 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.0, end: 0.2 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 240, max: 460 },
      gravityY: 540
    });

    const dust = make("p_dust", {
      speed: { min: 20, max: 75 },
      angle: { min: 190, max: 350 },
      scale: { start: 0.55, end: 1.3 },
      alpha: { start: 0.72, end: 0 },
      lifespan: { min: 260, max: 480 },
      gravityY: -35
    }, 13);

    const pop = make("p_pop", {
      speed: { min: 110, max: 310 },
      scale: { start: 1.35, end: 0.15 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 360, max: 640 },
      gravityY: 460
    }, 15);

    const sparkle = make("p_sparkle", {
      speed: { min: 45, max: 175 },
      scale: { start: 1.15, end: 0.1 },
      rotate: { min: 0, max: 360 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 380, max: 720 },
      gravityY: 160
    }, 16);

    const wood = make("p_wood", {
      speed: { min: 90, max: 240 },
      angle: { min: 180, max: 360 },
      rotate: { min: -360, max: 360 },
      scale: { start: 1.1, end: 0.45 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 380, max: 680 },
      gravityY: 620
    }, 14);

    const confetti = make("p_confetti", {
      speed: { min: 150, max: 380 },
      angle: { min: 220, max: 320 },
      rotate: { min: -360, max: 360 },
      scale: { start: 1.2, end: 0.7 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 900, max: 1600 },
      gravityY: 360
    }, 65);

    return {
      dig(x, y) { if (kum) kum.emitParticleAt(x, y, 4); },
      stepDust(x, y, n = 3) { if (dust) dust.emitParticleAt(x, y, n); },
      landRing(scene, x, y, big = false) {
        if (dust) dust.emitParticleAt(x, y - 4, big ? 9 : 5);
        const r = scene.add.ellipse(x, y - 2, big ? 32 : 18, big ? 12 : 7, 0xfff0cc, 0.55).setDepth(4.5);
        scene.tweens.add({ targets: r, scaleX: big ? 2.6 : 1.9, scaleY: 1.4, alpha: 0, duration: 240, ease: "Cubic.Out", onComplete: () => r.destroy() });
      },
      shockwave(scene, x, y, color = 0xffe484, maxR = 68) {
        const ring = scene.add.circle(x, y, 12, color, 0).setStrokeStyle(5, color, 0.9).setDepth(15);
        scene.tweens.add({ targets: ring, scale: maxR / 12, alpha: 0, duration: 280, ease: "Quad.Out", onComplete: () => ring.destroy() });
      },
      hatchBreak(x, y, w) {
        if (!wood) return;
        const n = Math.min(18, Math.max(6, Math.round(w / 14)));
        for (let i = 0; i < n; i++) wood.emitParticleAt(x + Math.random() * w, y + (Math.random() - 0.5) * 18, 1);
      },
      enemyPop(scene, x, y, color) {
        if (pop) { pop.setParticleTint(color); pop.emitParticleAt(x, y, 22); }
        if (sparkle) sparkle.emitParticleAt(x, y, 10);
        this.shockwave(scene, x, y, color, 82);
        vibrate(22);
      },
      pickup(scene, x, y, color = 0xffe46b) {
        if (sparkle) { sparkle.setParticleTint(color); sparkle.emitParticleAt(x, y, 14); }
        this.shockwave(scene, x, y, color, 56);
        vibrate(14);
      },
      confettiBurst(W, y) {
        if (!confetti) return;
        const colors = [0xff5252, 0xffd740, 0x40c4ff, 0x69f0ae, 0xe040fb, 0xffab40];
        for (let i = 0; i < 6; i++) {
          confetti.setParticleTint(colors[i]);
          confetti.emitParticleAt(W * 0.2 + Math.random() * W * 0.6, y, 10);
        }
      },
      callout(scene, x, y, text, color = "#ffe46b", size = 38) {
        const t = scene.add.text(x, y, text, {
          fontFamily: "Fredoka, 'Arial Black', Arial, sans-serif",
          fontStyle: "bold",
          fontSize: size + "px",
          color,
          stroke: "#2a1810",
          strokeThickness: 8
        }).setOrigin(0.5).setDepth(28).setScale(0.35);
        scene.tweens.add({
          targets: t,
          scale: 1.08,
          duration: 150,
          ease: "Back.Out",
          onComplete: () => {
            scene.tweens.add({
              targets: t,
              y: y - 78,
              alpha: 0,
              scale: 0.92,
              duration: 780,
              ease: "Cubic.Out",
              onComplete: () => t.destroy()
            });
          }
        });
      }
    };
  }

  return { Sfx, vibrate, createBackdrop, createEmitters };
})();
