(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "Pozorovací stanoviště", brief: "Umísti modul do požadované hloubky. Průzor musí nabídnout určenou plochu a vydržet tlakovou sílu.", density: 1000, depth: 18, area: .20, force: 49, pressure: 230, maxDepth: 30 },
    { title: "Větší okno v moři", brief: "Hustší voda a větší požadovaná plocha zatíží průzor současně. Vyber kombinaci, která vyhoví všem mezím.", density: 1025, depth: 34, area: .28, force: 106, pressure: 365, maxDepth: 42 },
    { title: "Dvě hladiny u hráze", brief: "Udrž dost vody v nádrži i potřebný rozdíl hladin. Najdi hladiny, při kterých výsledná vodorovná síla na hráz nepřekročí mez.", density: 1000, upstream: 8.5, head: 5, width: 3, force: 915, dam: true },
  ];

  function evaluate(level, values) {
    if (level.dam) {
      const { high, low } = values;
      const head = high - low;
      const force = level.density * G * level.width * (high ** 2 - low ** 2) / 2000;
      const ok = high >= level.upstream && head >= level.head && force <= level.force;
      return {
        ok, duration: 1900,
        title: ok ? "Hráz splnila všechny podmínky" : "Nastavení nádrže neprošlo",
        explanation: "Rozdíl hladin je " + format(head) + " m a výsledná síla " + format(force) +
          " kN. Tlak v každém sloupci roste s hloubkou, proto se při výpočtu síly odečítají druhé mocniny výšek.",
        metrics: [["Výška nádrže", format(high) + " m"], ["Rozdíl hladin", format(head) + " m"], ["Výsledná síla", format(force) + " kN"]],
      };
    }
    const area = Math.PI * values.diameter ** 2 / 4;
    const pressure = level.density * G * values.depth / 1000;
    const force = pressure * area;
    const ok = values.depth >= level.depth && pressure <= level.pressure && area >= level.area && force <= level.force;
    const unmet = [];
    if (values.depth < level.depth) unmet.push("modul je příliš mělko");
    if (pressure > level.pressure) unmet.push("přetlak překročil mez");
    if (area < level.area) unmet.push("plocha průzoru je malá");
    if (force > level.force) unmet.push("síla na průzor překročila mez");
    return {
      ok, duration: 1800,
      title: ok ? "Pozorovací stanoviště připraveno" : "Modul zatím nevyhovuje",
      explanation: ok
        ? "Hloubka i plocha vyhovují. Průzor je zatížen rozdílem tlaků mezi vodou a kabinou."
        : "Nevyhovuje: " + unmet.join(", ") + ". Průměr mění plochu průzoru a sílu, samotný přetlak v dané hloubce zůstává stejný.",
      metrics: [["Přetlak vůči kabině", format(pressure) + " kPa"], ["Plocha průzoru", format(area, 3) + " m²"], ["Síla na průzor", format(force, 2) + " kN"]],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    if (level.dam) {
      const x = 515;
      const bottom = 472;
      const high = bottom - values.high * 34 * progress;
      const low = bottom - values.low * 34 * progress;
      v.rect(ctx, 55, 74, 895, 417, 10, "#162a3be0", "#94bed4");
      v.rect(ctx, 77, high, x - 77, bottom - high, 0, "#287fb0b9", null);
      v.rect(ctx, x + 36, low, 371, bottom - low, 0, "#377fae8a", null);
      v.rect(ctx, x, 103, 36, 370, 2, "#a9b5b6", "#dce5e8");
      v.line(ctx, 77, high, x, high, "#8de9ff", 3);
      v.line(ctx, x + 36, low, 922, low, "#8de9ff", 3);
      for (let i = 1; i < 7; i++) {
        const dist = (bottom - high) * i / 7;
        const length = i * 19;
        if (progress > .06) v.arrow(ctx, x - length - 9, high + dist, x - 4, high + dist, "#b6f2fd", 2);
      }
      v.marker(ctx, "Nádrž · " + format(values.high) + " m", 231, 125);
      v.marker(ctx, "Dolní hladina · " + format(values.low) + " m", 764, 125);
      v.marker(ctx, "Hráz", x + 18, 514);
      return;
    }
    const y = 152 + values.depth * 7 * progress;
    v.line(ctx, 182, 136, 182, 470, "#a6dbec", 2, [7, 7]);
    for (let h = 0; h <= 40; h += 10) {
      const tick = 152 + h * 7;
      v.line(ctx, 168, tick, 194, tick, "#d4f0fd", 2);
      v.label(ctx, h + " m", 106, tick);
    }
    const port = 17 + values.diameter * 36;
    v.rect(ctx, 382, y - 59, 266, 119, 42, "#253e4a", "#b8d7e5");
    v.rect(ctx, 399, y - 43, 232, 85, 32, "#405b66", null);
    ctx.beginPath();
    ctx.arc(528, y, port, 0, 2 * Math.PI);
    ctx.fillStyle = "#1f7291";
    ctx.fill();
    ctx.strokeStyle = "#b9e8f4";
    ctx.lineWidth = 5;
    ctx.stroke();
    v.rect(ctx, 514, y - port / 1.8, 8, 27, 4, "#b9f4f58a", null);
    v.marker(ctx, "Průzor · " + format(values.diameter, 2) + " m", 762, y);
    v.marker(ctx, "Ponor · " + format(values.depth * progress, 1) + " m", 532, y > 388 ? y - 87 : y + 86);
  }

  PhysicsGame.mount({
    atlas: "tekutiny.png", tile: 0, levels, evaluate, draw,
    action: "Spustit tlakovou zkoušku",
    caption: "Při zkoušce průzoru má kabina tlak jako vzduch na hladině. Zkouška hráze porovnává tlak vody z obou stran stejné svislé stěny.",
    hint: "Přetlak v hloubce h je ρgh. Pro malý průzor použij sílu F = ρghS, kde S = πd²/4. Síla na svislou hráz šířky b je na jedné straně ½ρgbh². Působí-li voda z obou stran, síly mají opačný směr.",
    data: (l) => l.dam ? [
      ["Šířka kontrolního úseku", l.width + " m"], ["Výška nádrže nejméně", format(l.upstream) + " m"],
      ["Rozdíl hladin nejméně", format(l.head) + " m"], ["Mez vodorovné síly", l.force + " kN"],
    ] : [
      ["Hustota vody", l.density + " kg/m³"], ["Ponor nejméně", l.depth + " m"], ["Plocha průzoru nejméně", format(l.area, 2) + " m²"],
      ["Mez přetlaku", l.pressure + " kPa"], ["Mez síly na průzor", l.force + " kN"],
    ],
    controls: (l) => l.dam ? [
      { key: "high", label: "Hladina nádrže", min: 6, max: 11, step: .5, value: 9, unit: "m" },
      { key: "low", label: "Dolní hladina", min: 0, max: 4, step: .5, value: 1, unit: "m" },
    ] : [
      { key: "depth", label: "Hloubka středu průzoru", min: 8, max: l.maxDepth, value: l.depth, unit: "m" },
      { key: "diameter", label: "Průměr průzoru", min: .35, max: .75, step: .05, value: .65, unit: "m", digits: 2 },
    ],
  });
})();
