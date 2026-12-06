(() => {
  const { format } = PhysicsGame;
  const bumpers = [
    { key: "lock", title: "Spojka", e: 0 },
    { key: "pad", title: "Tlumič", e: .42 },
    { key: "spring", title: "Pružný doraz", e: 1 },
  ];
  const levels = [
    { title: "Připojit servisní vůz", brief: "Oba vozíky musí po srážce pokračovat spojené. Vyber nárazník a nastav rychlost soupravy do cílového pásma.", massA: 2.4, massB: 1.6, initialB: 0, targetA: [1.8, 2.2], targetB: [1.8, 2.2], couple: true },
    { title: "Předat pohyb", brief: "Rozjeď vozík B do cílového pásma a vozík A po střetu ponech téměř stát.", massA: 2, massB: 2, initialB: 0, targetA: [-.25, .25], targetB: [2.8, 3.2], couple: false },
    { title: "Dva vozy proti sobě", brief: "Vozík B jede doleva. Po srážce pošli oba doprava, ale do dvou různých rychlostních pásem.", massA: 3, massB: 2, initialB: -.9, targetA: [.4, .65], targetB: [1.85, 2.2], couple: false },
  ];

  function evaluate(level, values) {
    const uA = values.speed;
    const uB = level.initialB;
    const a = level.massA;
    const b = level.massB;
    const { e } = bumpers.find((bumper) => bumper.key === values.bumper);
    const momentum = a * uA + b * uB;
    const separation = e * (uA - uB);
    const vA = (momentum - b * separation) / (a + b);
    const vB = (momentum + a * separation) / (a + b);
    const loss = (a * uA ** 2 + b * uB ** 2 - a * vA ** 2 - b * vB ** 2) / 2;
    const inBand = (value, [lo, hi]) => value >= lo - 1e-8 && value <= hi + 1e-8;
    const ok = inBand(vA, level.targetA) && inBand(vB, level.targetB) && (!level.couple || e === 0);
    return {
      ok, e, vA, vB, duration: 2050,
      title: ok ? "Oba vozy v cílovém pásmu" : level.couple && e !== 0 ? "Souprava se nespojila" : "Rychlosti nesplnily zadání",
      explanation: "Vozík A má po srážce " + format(vA, 2) + " m/s a vozík B " + format(vB, 2) +
        " m/s. Hybnost soustavy zůstala stejná. " +
        (e === 1 ? "Pružný doraz zachoval i kinetickou energii." : "Část kinetické energie přešla při srážce do jiných forem."),
      metrics: [
        ["Rychlost A po srážce", format(vA, 2) + " m/s"],
        ["Rychlost B po srážce", format(vB, 2) + " m/s"],
        ["Hybnost soustavy", format(momentum, 2) + " kg·m/s"],
        ["Úbytek kinetické energie", format(Math.max(0, loss), 2) + " J"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const y = 273;
    const aContact = 462;
    const bContact = 536;
    const before = !trial || progress < .5;
    const time = before ? (.5 - progress) * 112 : (progress - .5) * 114;
    const posA = before ? aContact - values.speed * time : aContact + trial.vA * time;
    const posB = before ? bContact - level.initialB * time : bContact + trial.vB * time;
    v.rect(ctx, 32, y - 45, 934, 90, 8, "#22333cd1", null);
    for (let x = 56; x < 955; x += 38) v.line(ctx, x, y - 34, x, y + 34, "#796756", 8);
    v.line(ctx, 38, y - 22, 960, y - 22, "#bac9cf", 4);
    v.line(ctx, 38, y + 22, 960, y + 22, "#bac9cf", 4);
    v.line(ctx, 499, 104, 499, y - 47, "#c8e3fc", 2, [7, 6]);
    v.marker(ctx, "Místo srážky", 499, 83);
    for (const [cx, color] of [[posA, "#c99451"], [posB, "#589abf"]]) {
      v.rect(ctx, cx - 37, y - 19, 74, 38, 4, "#18232c", "#b9d1da");
      v.rect(ctx, cx - 31, y - 14, 62, 28, 2, color, null);
      v.rect(ctx, cx - 22, y - 9, 44, 18, 2, "#33414a", null);
      for (const offset of [-26, -13, 0, 13, 26]) v.line(ctx, cx + offset, y - 15, cx + offset, y + 15, "#dcebf056", 2);
      for (const offset of [-23, 18]) {
        v.rect(ctx, cx + offset, y - 24, 6, 8, 2, "#181d22", null);
        v.rect(ctx, cx + offset, y + 16, 6, 8, 2, "#181d22", null);
      }
    }
    if (!before && trial.e === 0) v.line(ctx, posA + 29, y, posB - 29, y, "#f5eba4", 5);
    const vA = before ? values.speed : trial.vA;
    const vB = before ? level.initialB : trial.vB;
    for (const [x, yTag, id, speed, color] of [
      [posA, y - 89, "A", vA, "#ffcb91"], [posB, y + 95, "B", vB, "#a9deff"],
    ]) {
      v.marker(ctx, id + " · " + format(speed, 2) + " m/s", v.clamp(x, 100, 900), yTag);
      if (Math.abs(speed) > .05) {
        v.arrow(ctx, x, yTag + 27, x + Math.sign(speed) * (22 + Math.abs(speed) * 12), yTag + 27, color, 3);
      }
    }
  }

  PhysicsGame.mount({
    atlas: "energie.png", tile: 1, levels, evaluate, draw,
    action: "Pustit vozíky",
    caption: "Pohled shora na jednu kolej. Kladné rychlosti míří doprava, záporné doleva. Při spojení zůstávají vozíky po nárazu u sebe.",
    hint: "Počítej se znaménky. Platí mₐuₐ + mᵦuᵦ = mₐvₐ + mᵦvᵦ. Koeficient e určuje rychlost vzdalování po srážce: vᵦ − vₐ = e(uₐ − uᵦ). Spojka má e = 0, pružný doraz e = 1.",
    data: (l) => [
      ["Hmotnosti A / B", format(l.massA) + " / " + format(l.massB) + " kg"],
      ["B před srážkou", format(l.initialB) + " m/s"],
      ["Cíl A", l.targetA.map((n) => format(n, 2)).join(" až ") + " m/s"],
      ["Cíl B", l.targetB.map((n) => format(n, 2)).join(" až ") + " m/s"],
    ],
    controls: () => [
      { key: "speed", label: "Rychlost A před srážkou", min: .5, max: 5, step: .1, value: 2.6, unit: "m/s" },
      { key: "bumper", label: "Nárazník", options: bumpers.map(({ key, title, e }) => [key, title + " · e = " + format(e, 2)]), value: "lock" },
    ],
  });
})();
