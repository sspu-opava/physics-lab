(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "První průjezd", brief: "Prázdný vlak vypusť z takové výšky, aby udržel kontakt na vrcholu a dole nepřekročil zkušební mez. Poloměr dráhy je pevný.", rMin: 5, rMax: 5, hMax: 22, qB: 2, qT: 5, maxLoad: 6.65 },
    { title: "Nový poloměr", brief: "Na delší trati se zvětšily ztráty. Vyber poloměr a výšku startu, které projdou oběma podmínkami.", rMin: 4, rMax: 8, hMax: 19, qB: 5, qT: 13, maxLoad: 6.55 },
    { title: "Hledá se rezerva", brief: "Ve třetím návrhu je výrazně větší ztráta energie na vrcholu. Najdi dvojici hodnot, při které vlak projede pod mezí zatížení.", rMin: 5, rMax: 10, hMax: 28.5, qB: 7, qT: 26, maxLoad: 6.5 },
  ];

  function evaluate(level, values) {
    const r = values.radius;
    const h = values.height;
    const bottomV2 = 2 * (G * h - level.qB);
    const topV2 = 2 * (G * (h - 2 * r) - level.qT);
    const minV2 = G * r;
    const load = 1 + bottomV2 / minV2;
    const contact = topV2 >= minV2;
    const overload = load > level.maxLoad;
    const ok = contact && !overload;
    const contactHeight = (r + 2 * (h - level.qB / G)) / (3 + (level.qT - level.qB) / (G * r));
    const contactFraction = Math.acos(Math.max(-1, Math.min(1, 1 - contactHeight / r))) / (2 * Math.PI);
    return {
      ok, duration: 3000,
      stop: overload ? .27 : contact ? 1 : .27 + .65 * contactFraction,
      title: ok ? "Zkušební jízda prošla" : overload ? "Příliš velká síla dole" : "Kontakt se ztratí před vrcholem",
      explanation: overload
        ? "Ve spodním bodě vychází N/(mg) = " + format(load, 2) + ". Sniž startovní výšku nebo zvol větší poloměr a znovu prověř vrchol."
        : contact
          ? "Vlak má nahoře alespoň mezní rychlost a dole nepřekročil zkušební mez. Při větších ztrátách musí na začátku získat víc potenciální energie."
          : "Na vrcholu by bylo potřeba alespoň " + format(Math.sqrt(minV2), 2) + " m/s. Zvětši startovní výšku nebo zmenši poloměr, pokud tím nepřekročíš mez dole.",
      metrics: [
        ["Rychlost dole", format(Math.sqrt(bottomV2), 2) + " m/s"],
        ["Odhad rychlosti nahoře", topV2 >= 0 ? format(Math.sqrt(topV2), 2) + " m/s" : "Nedostatek energie"],
        ["Minimum nahoře", format(Math.sqrt(minV2), 2) + " m/s"],
        ["N/(mg) dole", format(load, 2)],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const scale = 10.1;
    const x0 = 96;
    const xLoop = 558;
    const yBottom = 441;
    const r = values.radius * scale;
    const startY = yBottom - values.height * scale;
    const yCenter = yBottom - r;
    const approach = (t) => {
      const smooth = t * t * (3 - 2 * t);
      return [x0 + (xLoop - x0) * t, startY + (yBottom - startY) * smooth];
    };
    const loop = (t) => {
      const angle = Math.PI / 2 - 2 * Math.PI * t;
      return [xLoop + r * Math.cos(angle), yCenter + r * Math.sin(angle)];
    };
    const position = (t) => t < .27
      ? approach(t / .27)
      : t < .92 ? loop((t - .27) / .65) : [xLoop + (t - .92) / .08 * 350, yBottom];
    for (let x = 130; x < 930; x += 53) {
      v.line(ctx, x, 479, x + 17, 447, "#9cb6ba83", 3);
    }
    for (const [width, color] of [[11, "#272831"], [5, "#ffab7b"]]) {
      ctx.beginPath();
      ctx.moveTo(x0, startY);
      for (let i = 1; i <= 85; i++) ctx.lineTo(...position(i / 85));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    v.marker(ctx, "Start · " + format(values.height) + " m", 144, startY - 38, "#3b2b23");
    v.marker(ctx, "Vrchol · " + format(2 * values.radius) + " m", xLoop, yCenter - r - 28, "#3b2b23");
    v.marker(ctx, "Dno smyčky", xLoop, 509);
    const t = (trial?.stop || 0) * progress;
    const [x, y] = position(t);
    const [ex, ey] = position(Math.min(1, t + .002));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(ey - y, ex - x));
    const color = trial && !trial.ok ? "#e59e58" : "#64cbd5";
    v.rect(ctx, -28, -18, 56, 14, 4, color, "#20313a");
    v.rect(ctx, -19, -25, 16, 11, 3, "#31434f", "#bfced8");
    v.rect(ctx, 4, -25, 16, 11, 3, "#31434f", "#bfced8");
    for (const wheel of [-17, 17]) {
      ctx.beginPath();
      ctx.arc(wheel, -4, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#182430";
      ctx.fill();
      ctx.strokeStyle = "#b8c5cc";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  PhysicsGame.mount({
    atlas: "energie.png", tile: 0, levels, evaluate, draw,
    action: "Vypustit zkušební vlak",
    caption: "Kruhová smyčka bez pasažérů. Animace ukazuje zamýšlený průjezd a při porušení podmínky se zastaví. Pohyb na scéně je schematický.",
    hint: "Energie na kilogram: v²/2 = g(H − y) − q. Nahoře vyžaduje kontakt v² ≥ gR. Dole vychází N/(mg) = 1 + v²/(gR). Ztráty q jsou dané pro dno a vrchol zvlášť.",
    data: (l) => [["Ztráta do dna", l.qB + " J/kg"], ["Ztráta do vrcholu", l.qT + " J/kg"], ["Mez N/(mg) dole", format(l.maxLoad, 2)]],
    controls: (l) => [
      { key: "height", label: "Startovní výška H", min: 8, max: l.hMax, step: .5, value: 11, unit: "m" },
      { key: "radius", label: "Poloměr smyčky R", min: l.rMin, max: l.rMax, value: l.rMin, unit: "m" },
    ],
  });
})();
