(() => {
  const { G, rad, format } = PhysicsGame;
  const levels = [
    { title: "Léky za roklí", brief: "Nasměruj vodorovný shoz na označenou římsu. Zásilka musí dopadnout do vymezeného pásma.", height: 30, distance: 42, tolerance: 3, angle: 0, wind: 0, ceiling: 18 },
    { title: "Plošina na protější stěně", brief: "Římsa je příliš daleko pro vodorovný shoz. Zvol rychlost i úhel a nepřekroč výškový limit nad místem vypuštění.", height: 25, distance: 94, tolerance: 3, angle: 48, wind: 0, ceiling: 17 },
    { title: "Proudění proti zásilce", brief: "Model přidává vodorovné zrychlení proti letu. Uprav rychlost a úhel podle toho, jak dlouho bude zásilka ve vzduchu.", height: 22, distance: 67, tolerance: 2, angle: 48, wind: -1.6, ceiling: 18 },
  ];

  function evaluate(level, values) {
    const vx = values.speed * Math.cos(rad(values.angle));
    const vy = values.speed * Math.sin(rad(values.angle));
    const time = (vy + Math.sqrt(vy * vy + 2 * G * level.height)) / G;
    const distance = vx * time + level.wind * time * time / 2;
    const top = vy * vy / (2 * G);
    const error = distance - level.distance;
    const tooHigh = top > level.ceiling;
    const ok = Math.abs(error) <= level.tolerance && !tooHigh;
    const title = ok ? "Zásilka na římse" : tooHigh ? "Nad výškovým limitem" : error < 0 ? "Krátký shoz" : "Příliš daleký shoz";
    const explanation = tooHigh
      ? "Vrchol byl " + format(top) + " m nad místem vypuštění. Sniž svislou složku počáteční rychlosti."
      : "Zásilka proletěla výšku římsy za " + format(time, 2) + " s ve vzdálenosti " + format(distance) + " m. " +
        (ok ? "Odečet leží v cílovém pásmu." : "Střed cíle je o " + format(Math.abs(error)) + " m " + (error < 0 ? "dál." : "blíž."));
    return {
      ok, title, explanation, time, vx, vy,
      metrics: [["Čas letu", format(time, 2) + " s"], ["Vodorovný dolet", format(distance) + " m"], ["Vrchol nad vypuštěním", format(top) + " m"], ["Odchylka od cíle", format(error) + " m"]],
      duration: 2000,
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const origin = { x: 113, y: 198 };
    const scale = 5.85;
    const targetX = origin.x + level.distance * scale;
    const targetY = origin.y + level.height * scale;
    const path = (t) => [
      origin.x + (trial.vx * t + level.wind * t * t / 2) * scale,
      origin.y - (trial.vy * t - G * t * t / 2) * scale,
    ];
    v.line(ctx, origin.x, targetY, 927, targetY, "#ebf1fa77", 1, [6, 8]);
    v.line(ctx, 93, origin.y - level.ceiling * scale, 927, origin.y - level.ceiling * scale, "#ffbd8b", 2, [9, 7]);
    v.marker(ctx, "Výškový limit", 816, origin.y - level.ceiling * scale - 18, "#4e3028");
    const border = level.tolerance * scale;
    v.rect(ctx, targetX - border, targetY - 5, border * 2, 14, 3, "#83f2d6", "#d9fff0");
    v.line(ctx, targetX, targetY + 9, targetX, targetY + 39, "#83f2d6", 2);
    v.marker(ctx, "Římsa · " + level.distance + " m", targetX, targetY + 56);
    v.line(ctx, origin.x - 25, origin.y, origin.x - 25, targetY, "#e5f7fb85", 1, [5, 5]);
    v.label(ctx, level.height + " m", origin.x - 15, (origin.y + targetY) / 2);

    ctx.save();
    ctx.translate(origin.x, origin.y - 27);
    v.line(ctx, -42, -4, 42, -4, "#d4e5e9", 5);
    v.line(ctx, -45, -12, -20, -12, "#19232a", 5);
    v.line(ctx, 20, -12, 45, -12, "#19232a", 5);
    v.rect(ctx, -24, -10, 48, 23, 8, "#243a48", "#a8cbd7");
    v.rect(ctx, -11, 6, 22, 10, 4, "#18242e", null);
    ctx.restore();
    v.marker(ctx, "Místo vypuštění", 145, origin.y - 62);

    if (trial) {
      ctx.save();
      ctx.strokeStyle = progress === 1 && !trial.ok ? "#ffb78d" : "#b9ffe8";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      for (let i = 1; i <= 42; i++) ctx.lineTo(...path(trial.time * progress * i / 42));
      ctx.stroke();
      ctx.restore();
      const [x, y] = path(trial.time * progress);
      v.crate(ctx, x, y, .63, progress * .38);
    } else {
      v.crate(ctx, origin.x, origin.y, .63);
      const angle = rad(values.angle);
      v.arrow(ctx, origin.x + 26, origin.y, origin.x + 26 + Math.cos(angle) * 70, origin.y - Math.sin(angle) * 70, "#83f2d6");
    }
  }

  PhysicsGame.mount({
    tile: 0, levels, evaluate, draw,
    action: "Vypustit zásilku",
    caption: "Boční pohled. Tyrkysová ploška vyznačuje cíl, oranžová čára nejvyšší dovolenou polohu. Celá trajektorie se zobrazí po shozu.",
    hint: "Rozlož počáteční rychlost na vₓ = v₀ cos α a vᵧ = v₀ sin α. Čas urči ze svislého pohybu y = vᵧt − gt²/2. Vodorovně potom x = vₓt + aₓt²/2. V prvním úkolu postačí t = √(2h/g).",
    data: (l) => [["Výška nad římsou", l.height + " m"], ["Střed pásma", l.distance + " ± " + l.tolerance + " m"], ["Výškový limit", "+" + l.ceiling + " m"], ["Zrychlení aₓ", format(l.wind) + " m/s²"]],
    controls: (l) => [
      { key: "speed", label: "Počáteční rychlost", min: 6, max: 27, step: .5, value: 13, unit: "m/s" },
      { key: "angle", label: "Úhel nad vodorovnou", min: 0, max: l.angle, value: 0, unit: "°" },
    ],
  });
})();
