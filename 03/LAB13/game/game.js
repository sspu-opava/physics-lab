(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "Osobní vůz na plošině", brief: "Dostaň vůz do výškového okna pro měření. Zvol výstupní píst a počet plných zdvihů pumpy.", mass: 900, small: 20, hand: 180, eta: .9, stroke: 100, maxStrokes: 12, lo: 15, hi: 19 },
    { title: "Servisní dodávka", brief: "Plošina má větší zátěž a nižší účinnost. Najdi píst, který vůz unese, ale na každý zdvih se ještě posune dostatečně vysoko.", mass: 1250, small: 20, hand: 200, eta: .82, stroke: 120, maxStrokes: 14, lo: 19, hi: 21 },
    { title: "Kontrola těžkého podvozku", brief: "Potřebuješ nejméně 22 mm zdvihu. Příliš široký píst má dost síly, ale s předepsaným počtem zdvihů se nepohne dost daleko.", mass: 1570, small: 22, hand: 240, eta: .78, stroke: 130, maxStrokes: 15, lo: 22, hi: 24 },
  ];

  function evaluate(level, values) {
    const ratio = (Number(values.diameter) / level.small) ** 2;
    const outForce = level.eta * level.hand * ratio;
    const weight = level.mass * G;
    const rise = values.count * level.stroke / ratio;
    const lifts = outForce >= weight;
    const ok = lifts && rise >= level.lo && rise <= level.hi;
    const title = ok ? "Plošina je v pracovním okně" : !lifts ? "Píst zátěž nezvedne" : rise < level.lo ? "Plošina je příliš nízko" : "Plošina přejela pracovní okno";
    return {
      ok, lifts, rise, duration: 1800 + 80 * values.count,
      title,
      explanation: !lifts
        ? "Síla po započtení ztrát je menší než tíha. Větší výstupní píst pomůže síle, ale jeden zdvih pumpy zvedne plošinu méně."
        : "Po " + values.count + " zdvizích vychází posun " + format(rise, 2) +
          " mm. Výstupní píst má " + format(ratio, 1) + "krát větší plochu, takže na jeden zdvih urazí odpovídající zlomek dráhy.",
      metrics: [
        ["Poměr ploch", format(ratio, 2)], ["Síla výstupního pístu", format(outForce / 1000, 2) + " kN"],
        ["Tíha vozu", format(weight / 1000, 2) + " kN"], ["Zdvih plošiny", lifts ? format(rise, 2) + " mm" : "0 mm"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const baseY = 418;
    const scale = 5;
    const raised = trial?.lifts ? trial.rise * progress : 0;
    const platformY = baseY - raised * scale;
    const count = trial ? progress * values.count : 0;
    const pumpY = 341 + 42 * Math.sin(Math.PI * count) ** 2;
    const width = 83 + Number(values.diameter) / 3;
    const x = 686;
    v.rect(ctx, 142, 314, 75, 156, 7, "#b8c5cc55", "#bdccd2");
    v.rect(ctx, x - width / 2, baseY - 38, width, 90, 8, "#9aadbda8", "#ced8dd");
    v.line(ctx, 177, 456, x, 456, "#2a4e63", 17);
    v.line(ctx, 177, 456, x, 456, "#5fd1ed", 6);
    v.rect(ctx, 158, pumpY, 42, 110 - (pumpY - 341), 0, "#56b6d2", null);
    v.rect(ctx, 151, pumpY - 25, 55, 22, 4, "#dce1dc", "#76959d");
    v.line(ctx, 179, pumpY - 30, 180, pumpY - 67, "#c8d3d8", 10);
    v.rect(ctx, x - 25, platformY, 50, baseY + 45 - platformY, 4, "#a2b9c9", "#dae3eb");
    v.rect(ctx, x - 126, platformY - 12, 251, 16, 5, "#a3afb4", "#dee8ed");
    v.vehicle(ctx, x, platformY - 31, 0, "#e1a355", 2);
    v.rect(ctx, 829, baseY - level.hi * scale, 74, (level.hi - level.lo) * scale, 3, "#8de8b86c", "#8de8b8");
    v.line(ctx, 807, platformY, 914, platformY, "#ffd49b", 2, [6, 5]);
    v.marker(ctx, "Okno " + level.lo + " až " + level.hi + " mm", 829, 223);
    v.marker(ctx, "Pumpa · " + Math.floor(count + 1e-8) + " / " + values.count, 177, 272);
    v.marker(ctx, "Plošina · " + format(raised, 2) + " mm", 676, 511);
  }

  PhysicsGame.mount({
    atlas: "tekutiny.png", tile: 2, levels, evaluate, draw,
    action: "Napumpovat plošinu",
    caption: "Řez hydraulickým zvedákem. Modře je vyznačená kapalina. Zelené okno označuje požadovanou výšku plošiny.",
    hint: "Poměr ploch je (D/d)². Výstupní síla je η·Fᵢ·(D/d)². Zachování objemu znamená, že jeden zdvih vstupního pístu o s posune výstupní píst o s/(D/d)². V modelu se ztráty projeví v síle.",
    data: (l) => [
      ["Hmotnost vozu", l.mass + " kg"], ["Vstupní průměr d", l.small + " mm"], ["Vstupní síla", l.hand + " N"],
      ["Účinnost", Math.round(l.eta * 100) + " %"], ["Jeden zdvih pumpy", l.stroke + " mm"],
      ["Pracovní okno", l.lo + " až " + l.hi + " mm"],
    ],
    controls: (l) => [
      { key: "diameter", label: "Výstupní průměr D", options: ["140", "160", "180", "200", "220"].map((n) => [n, n + " mm"]), value: "180" },
      { key: "count", label: "Počet plných zdvihů pumpy", min: 1, max: l.maxStrokes, value: 8, unit: "" },
    ],
  });
})();
