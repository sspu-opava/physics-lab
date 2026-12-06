/* Controls and animated instrument displays for the laboratory challenges. */
(() => {
  const { format, G, rad } = PhysicsGame;
  const unit = (value, units, digits = 1) => format(value, digits) + (units ? " " + units : "");
  const range = (key, label, min, max, step, value, units, digits = 1) => ({
    key, label, min, max, step, value, unit: units, digits,
  });
  const select = (key, label, options, value = options[0][0]) => ({ key, label, options, value });
  const band = (value, low, high) => value >= low - 1e-8 && value <= high + 1e-8;
  const gauge = (label, value, units, scale) => ({ label, value, units, scale });

  function result(checks, message, metrics, visual) {
    const unmet = checks.filter(([passed]) => !passed).map(([, reason]) => reason);
    return {
      ok: !unmet.length, duration: 1850,
      title: unmet.length ? "Zkouška zatím nevyšla" : "Úkol splněn",
      explanation: unmet.length ? message + " " + unmet.join(" ") : message,
      metrics, visual,
    };
  }

  const colors = ["#80ebd7", "#ffc587", "#d9befd", "#9fd2ff"];
  const plot = (curves, [low, high], xLabel, yLabel) => ({ curves, low, high, xLabel, yLabel });
  const trace = (paths, points = []) => ({ paths, points });
  const curve = (points, color, dash = []) => ({ points, color, dash });
  const point = (x, y, label, color = "#dceff5", labelOffset = -22) => ({ x, y, label, color, labelOffset });

  function drawGauges(ctx, gauges, progress, v) {
    const height = 72 * gauges.length + 36;
    const top = 492 - height;
    v.rect(ctx, 93, top, 814, height, 14, "#0b1c2be8", "#abc7d36b");
    gauges.forEach(({ label, value, units, scale }, i) => {
      const y = top + 36 + i * 72;
      const fill = v.clamp(Math.abs(value) / scale, 0, 1) * progress;
      v.label(ctx, label, 124, y);
      v.label(ctx, unit(value * progress, units, 2), 876, y, { align: "right", color: colors[i] });
      v.rect(ctx, 124, y + 18, 752, 9, 4, "#b8d2df37", null);
      if (fill) v.rect(ctx, 124, y + 18, 752 * fill, 9, 4, colors[i], null);
    });
  }

  function drawPlot(ctx, graph, progress, v) {
    const x = 119, y = 172, w = 760, h = 269;
    const axisY = (value) => y + (graph.high - value) * h / (graph.high - graph.low);
    v.rect(ctx, 78, 118, 844, 378, 14, "#091928ed", "#b0cbd270");
    for (let i = 0; i <= 4; i++) {
      const ordinate = y + h * i / 4;
      v.line(ctx, x, ordinate, x + w, ordinate, "#acc9db3f", 1, [5, 6]);
      v.label(ctx, format(graph.high - (graph.high - graph.low) * i / 4, 2), x - 10, ordinate, { align: "right", size: 12 });
    }
    v.line(ctx, x, y, x, y + h, "#b7d6e8", 2);
    v.line(ctx, x, y + h, x + w, y + h, "#b7d6e8", 2);
    v.label(ctx, graph.yLabel, x, y - 25, { size: 15 });
    v.label(ctx, graph.xLabel, x + w, y + h + 24, { align: "right", size: 15 });
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    graph.curves.forEach((f, index) => {
      ctx.beginPath();
      const steps = Math.max(1, Math.round(160 * progress));
      for (let i = 0; i <= steps; i++) {
        const t = i * progress / steps;
        const py = axisY(f(t));
        if (i === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x + w * t, py);
      }
      ctx.strokeStyle = colors[index];
      ctx.lineWidth = index === 0 ? 4 : 2;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawTrace(ctx, visual, progress, v) {
    const x0 = 110, y0 = 160, w = 780, h = 310;
    const at = ([x, y]) => [x0 + x * w, y0 + y * h];
    v.rect(ctx, 72, 112, 856, 396, 14, "#0a1929cf", "#a9cedb7d");
    visual.paths.forEach(({ points, color, dash }) => {
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = at(points[i - 1]);
        const [bx, by] = at(points[i]);
        const local = v.clamp(progress * (points.length - 1) - (i - 1), 0, 1);
        if (local) v.line(ctx, ax, ay, ax + (bx - ax) * local, ay + (by - ay) * local, color, 3, dash);
      }
    });
    visual.points.forEach(({ x, y, label, color, labelOffset }) => {
      const [px, py] = at([x, y]);
      v.rect(ctx, px - 4, py - 4, 8, 8, 3, color, null);
      v.marker(ctx, label, px, py + labelOffset, "#1c3244", color);
    });
  }

  function mount(games, atlas) {
    const index = Number(document.body.dataset.lab);
    const game = games.find((item) => item.lab === index);
    if (!game) return;
    const tile = games.indexOf(game);
    PhysicsGame.mount({
      ...game, atlas, tile,
      draw(ctx, level, values, trial, progress, v) {
        v.marker(ctx, game.display, 500, 60);
        const visual = trial?.visual;
        if (!visual) return;
        const t = 1 - (1 - progress) ** 2;
        if (Array.isArray(visual)) drawGauges(ctx, visual, t, v);
        else if (visual.curves) drawPlot(ctx, visual, t, v);
        else drawTrace(ctx, visual, t, v);
      },
    });
  }

  let audioContext;
  let activeTones = [];
  function playTones(notes) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return "Přehrávání zvuku není v tomto prohlížeči dostupné.";
    try {
      audioContext ||= new Audio();
      audioContext.resume().catch(() => {});
      for (const note of activeTones) {
        try { note.stop(); } catch { /* A note can already have ended. */ }
      }
      activeTones = [];
      const start = audioContext.currentTime;
      const headroom = .055 / notes.length;
      for (const { frequency, when = 0, length = 2, amplitude = 1 } of notes) {
        if (frequency <= 0 || !amplitude) continue;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const onset = start + when;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, onset);
        gain.gain.linearRampToValueAtTime(headroom * amplitude, onset + .025);
        gain.gain.setValueAtTime(headroom * amplitude, onset + length - .09);
        gain.gain.linearRampToValueAtTime(0, onset + length);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(onset);
        oscillator.stop(onset + length);
        activeTones.push(oscillator);
      }
      return "Přehrávám krátkou ukázku.";
    } catch {
      return "Zvuk se nepodařilo přehrát.";
    }
  }

  window.PhysicsChallenges = {
    G, rad, unit, range, select, band, gauge, plot, trace, curve, point, result, mount, playTones,
  };
})();
