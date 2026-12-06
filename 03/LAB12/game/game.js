(() => {
  const { G, format } = PhysicsGame;
  const bagMass = 3;
  const levels = [
    { title: "Zvon v lomu", brief: "Zvedni zvon ode dna. Přidej právě tolik vztlaku, aby se zvolna vydal vzhůru a zůstal v povoleném pásmu síly.", object: "bell", mass: 180, volume: .10, density: 1000, bags: 3, min: 50, max: 165 },
    { title: "Nosník z přístavu", brief: "Těžší díl potřebuje větší celkový objem. Do bilance se počítá i vlastní hmotnost každého naplněného vaku.", object: "beam", mass: 480, volume: .28, density: 1000, bags: 4, min: 100, max: 200 },
    { title: "Křehký nález ve slané vodě", brief: "Slaná voda nadnáší víc a nález snese jen malou výslednou sílu. Zvol počet vaků a jejich naplnění.", object: "case", mass: 534, volume: .30, density: 1025, bags: 5, min: 70, max: 125 },
  ];

  function evaluate(level, values) {
    const totalVolume = level.volume + values.count * values.fill / 1000;
    const buoyancy = level.density * G * totalVolume;
    const weight = (level.mass + values.count * bagMass) * G;
    const force = buoyancy - weight;
    const ok = force >= level.min && force <= level.max;
    return {
      ok, force, duration: 2000,
      travel: force <= 0 ? 0 : ok ? 1 : force > level.max ? .49 : .32,
      title: ok ? "Nález bezpečně vystoupal" : force <= 0 ? "Nález zůstal na dně" : force < level.min ? "Vztlaková rezerva je malá" : "Vztlaková rezerva je příliš velká",
      explanation: "Vztlak je " + format(buoyancy) + " N a tíha " + format(weight) +
        " N. Jejich rozdíl je " + format(force) + " N. Zadání potřebuje " + level.min + " až " + level.max + " N směrem vzhůru.",
      metrics: [["Vytlačený objem", format(totalVolume * 1000) + " l"], ["Vztlak", format(buoyancy, 1) + " N"], ["Tíha sestavy", format(weight, 1) + " N"], ["Výsledná síla vzhůru", format(force, 1) + " N"]],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const x = 485;
    const motion = (trial?.travel || 0) * progress;
    const y = 436 - 221 * motion;
    const radius = 15 + Math.sqrt(values.fill) * 2.4;
    v.line(ctx, 110, 211, 896, 211, "#9ef0e5ac", 2, [12, 8]);
    v.marker(ctx, "Kontrolní hloubka", 799, 185);
    v.line(ctx, 86, 479, 915, 479, "#cdecdd55", 2, [7, 8]);
    v.marker(ctx, "Dno", 815, 508);
    for (let i = 0; i < values.count; i++) {
      const bx = x + (i - (values.count - 1) / 2) * 78;
      const by = y - 116 - (i % 2) * 8;
      v.line(ctx, bx, by + radius * .82, x, y - 26, "#e1eee3", 2);
      ctx.beginPath();
      ctx.ellipse(bx, by, radius, radius * .88, 0, 0, 2 * Math.PI);
      ctx.fillStyle = "#e99b46";
      ctx.fill();
      ctx.strokeStyle = "#fff2c6";
      ctx.lineWidth = 2;
      ctx.stroke();
      v.line(ctx, bx - radius * .8, by, bx + radius * .8, by, "#8d5a39", 2);
      v.label(ctx, values.fill + " l", bx, by - 7, { align: "center" });
    }
    if (level.object === "bell") {
      v.rect(ctx, x - 39, y - 25, 78, 48, 16, "#7b6953", "#d0b98e");
      v.rect(ctx, x - 51, y + 15, 102, 14, 4, "#67523a", "#d0b98e");
    } else if (level.object === "beam") {
      v.rect(ctx, x - 88, y - 19, 176, 12, 3, "#8c9ca2", "#c5d5db");
      v.rect(ctx, x - 73, y - 7, 146, 23, 3, "#5f727a", "#a8bdc4");
      v.rect(ctx, x - 88, y + 16, 176, 12, 3, "#8c9ca2", "#c5d5db");
    } else {
      v.rect(ctx, x - 55, y - 28, 110, 56, 6, "#706e4e", "#cfc69c");
      v.line(ctx, x - 53, y - 13, x + 53, y - 13, "#cfc69c", 2);
      v.line(ctx, x - 30, y - 27, x - 30, y + 26, "#afa07a", 5);
      v.line(ctx, x + 30, y - 27, x + 30, y + 26, "#afa07a", 5);
    }
    v.marker(ctx, level.mass + " kg", x, y + 52);
    if (trial) v.marker(ctx, format(trial.force, 1) + " N", 777, y - 6, trial.ok ? "#144b40" : "#533628");
  }

  PhysicsGame.mount({
    atlas: "tekutiny.png", tile: 1, levels, evaluate, draw,
    action: "Uvolnit zatížený nález",
    caption: "Model počítá s úplným ponořením a stálým objemem vaků během krátkého zdvihu. Pohyb na scéně je schematický.",
    hint: "Vztlak Fᵥ = ρgV závisí na celém objemu vytlačené vody. K objemu nálezu přičti vaky a k jeho hmotnosti přidej 3 kg za každý naplněný vak. Objem v litrech převeď na m³.",
    data: (l) => [
      ["Hmotnost nálezu", l.mass + " kg"], ["Vytlačený objem nálezu", format(l.volume * 1000) + " l"],
      ["Hustota vody", l.density + " kg/m³"], ["Hmotnost jednoho vaku", bagMass + " kg"],
      ["Cílová síla vzhůru", l.min + " až " + l.max + " N"],
    ],
    controls: (l) => [
      { key: "count", label: "Počet stejných vaků", min: 1, max: l.bags, value: 2, unit: "" },
      { key: "fill", label: "Objem jednoho vaku", min: 20, max: 80, step: 5, value: 45, unit: "l" },
    ],
  });
})();
