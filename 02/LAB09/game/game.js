(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "Blok pro první oblouk", brief: "Zdvihej rovnoměrně. Kladkostroj musí mít dost ramen lana, aby síla nepřekročila mez, a přitom se musí vejít do dostupného zdvihu lana.", mass: 128, height: 2, efficiency: .82, forceCap: 400, ropeCap: 10, timeCap: 24, powerCap: 205 },
    { title: "Přesné usazení nad řekou", brief: "Těžší blok potřebuje vhodný převod a rychlost. Čas stavbu tlačí, ale příliš rychlý tah by překročil dostupný výkon.", mass: 200, height: 2.6, efficiency: .78, forceCap: 450, ropeCap: 16.2, timeCap: 30, powerCap: 255 },
    { title: "Poslední klenák", brief: "Připrav výměnu kladek i motorový tah pro nejtěžší blok. Rezerva v rychlosti je malá.", mass: 260, height: 3, efficiency: .8, forceCap: 410, ropeCap: 26, timeCap: 40, powerCap: 250 },
  ];

  function evaluate(level, values) {
    const strands = Number(values.strands);
    const force = level.mass * G / (strands * level.efficiency);
    const rope = strands * level.height;
    const power = force * values.speed;
    const time = rope / values.speed;
    const reasons = [];
    if (force > level.forceCap) reasons.push("Tah překračuje mez. Víc nosných větví sníží potřebnou sílu.");
    if (rope > level.ropeCap) reasons.push("Nestačí délka lana k protažení. Méně větví zkrátí potřebnou dráhu lana.");
    if (power > level.powerCap) reasons.push("Příkon je příliš vysoký. Při stejné síle pomůže pomalejší tah.");
    if (time > level.timeCap + 1e-8) reasons.push("Zdvih trvá příliš dlouho. Zvaž rychlejší tah při dodržení výkonu.");
    const ok = reasons.length === 0;
    return {
      ok,
      travel: force > level.forceCap || power > level.powerCap ? 0
        : Math.min(1, level.ropeCap / rope, level.timeCap / time),
      duration: 2300,
      title: ok ? "Klenák je usazený" : "Zdvih nesplnil podmínky",
      explanation: ok
        ? "Protáhl/a jsi " + format(rope, 2) + " m lana, aby se kámen zvedl o " + format(level.height) + " m. Síla, čas i příkon se vešly do mezí."
        : reasons.join(" "),
      metrics: [
        ["Potřebný tah", format(force, 1) + " N"],
        ["Dráha lana", format(rope, 2) + " m"],
        ["Doba zdvihu", format(time, 2) + " s"],
        ["Příkon na laně", format(power, 1) + " W"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const n = Number(values.strands);
    const x = 482;
    const yFixed = 135;
    const targetY = 298;
    const yStart = 435;
    const moved = (trial?.travel || 0) * progress;
    const y = yStart - (yStart - targetY) * moved;
    const blockY = y - 58;
    const spread = 26;
    const span = (n - 1) * spread;
    v.line(ctx, x - 171, yFixed - 23, x + 171, yFixed - 23, "#372f29", 17);
    v.line(ctx, x - 171, yFixed - 25, x + 171, yFixed - 25, "#c2a16a", 3);
    v.rect(ctx, x - span / 2 - 20, yFixed - 12, span + 40, 23, 6, "#323c42", "#cfaf75");
    v.rect(ctx, x - span / 2 - 20, blockY - 9, span + 40, 20, 6, "#323c42", "#cfaf75");
    for (let i = 0; i < n; i++) {
      const rx = x + (i - (n - 1) / 2) * spread;
      v.line(ctx, rx, yFixed + 9, rx, blockY - 8, i % 2 ? "#e5ba76" : "#f6d79d", 3);
      if (i % 2 === 0) {
        ctx.beginPath();
        ctx.arc(rx + spread / 2, blockY - 8, spread / 2, 0, Math.PI);
        ctx.strokeStyle = "#e5ba76";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    v.line(ctx, x + span / 2, yFixed, 777, yFixed + 44, "#e5ba76", 3);
    v.arrow(ctx, 779, yFixed + 45, 816, yFixed + 105, "#ffe1aa", 4);
    v.marker(ctx, "Nosné větve · " + n, x, 75, "#46351d");
    v.marker(ctx, "Volný konec lana", 805, yFixed + 135);
    v.line(ctx, x, blockY + 13, x, y - 27, "#dce3db", 4);
    v.rect(ctx, x - 47, targetY - 31, 94, 58, 4, "#e3d69a19", "#efdca6");
    ctx.beginPath();
    ctx.moveTo(x - 40, y - 29);
    ctx.lineTo(x + 40, y - 29);
    ctx.lineTo(x + 29, y + 24);
    ctx.lineTo(x - 29, y + 24);
    ctx.closePath();
    ctx.fillStyle = "#b9a17d";
    ctx.strokeStyle = "#574536";
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    v.line(ctx, x - 24, y - 19, x + 20, y - 18, "#e6ceaa", 2);
    v.marker(ctx, level.mass + " kg", x, y + 53, "#3b3326");
    v.marker(ctx, "Zdvih " + format(level.height) + " m", 700, targetY + 23);
    v.marker(ctx, "Protaženo " + format(n * level.height * moved, 2) + " m", 748, 468, "#46351d");
  }

  PhysicsGame.mount({
    atlas: "energie.png", tile: 3, levels, evaluate, draw,
    action: "Spustit zdvih",
    caption: "Mostní stavba s výukovým modelem kladkostroje. Kresba zvýrazňuje větve nesoucí pohyblivou kladku a odměřuje volný konec lana.",
    hint: "Pro n nosných větví a účinnost η platí F = mg/(nη). Pro zdvih h protáhneš s = nh. Při stálé rychlosti lana v pak t = s/v a P = Fv. Menší síla se vykupuje delší dráhou lana.",
    data: (l) => [
      ["Hmotnost kamene", l.mass + " kg"], ["Zdvih", format(l.height) + " m"],
      ["Účinnost", Math.round(l.efficiency * 100) + " %"], ["Nejvyšší tah", l.forceCap + " N"],
      ["Dostupná dráha lana", format(l.ropeCap) + " m"], ["Limit času", l.timeCap + " s"],
      ["Nejvyšší příkon", l.powerCap + " W"],
    ],
    controls: () => [
      { key: "strands", label: "Počet nosných větví lana", options: ["2", "4", "6", "8"].map((n) => [n, n]), value: "2" },
      { key: "speed", label: "Rychlost protahování lana", min: .2, max: .8, step: .05, value: .4, unit: "m/s", digits: 2 },
    ],
  });
})();
