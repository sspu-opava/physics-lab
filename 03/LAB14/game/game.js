(() => {
  const { G, format } = PhysicsGame;
  const density = 1000;
  const inlet = .06;
  const vapor = 2.34;
  const levels = [
    { title: "Ustálený průtok", brief: "Na zkušebním okruhu zvol výměnnou vložku. Dostaň proud do rychlostního pásma a ponech dostatečný tlak v hrdle.", pressure: 65, loss: 1.5, rise: 0, minFlow: 2.0, speed: [6, 8], reserve: 32 },
    { title: "Citlivý podtlak", brief: "Na vstupu je menší absolutní tlak. Vyzkoušej, zda se dá splnit minimální průtok i rychlost bez příliš velkého propadu tlaku.", pressure: 32, loss: 2, rise: 0, minFlow: 2.1, speed: [6, 7.2], reserve: 11 },
    { title: "Vyšší větev", brief: "Hrdlo leží výš než vstup a v okruhu jsou větší ztráty. Najdi kombinaci průtoku a průměru s tlakovou rezervou.", pressure: 58, loss: 4, rise: 1.4, minFlow: 2.8, speed: [7.6, 8.7], reserve: 8 },
  ];

  function evaluate(level, values) {
    const q = values.flow / 1000;
    const d = values.diameter / 1000;
    const v1 = q / (Math.PI * inlet ** 2 / 4);
    const v2 = q / (Math.PI * d ** 2 / 4);
    const dynamic = density * (v1 ** 2 - v2 ** 2) / 2000;
    const p = level.pressure + dynamic - density * G * level.rise / 1000 - level.loss;
    const speedOK = v2 >= level.speed[0] && v2 <= level.speed[1];
    const ok = p >= level.reserve && speedOK && values.flow >= level.minFlow;
    return {
      ok, v1, v2, p, duration: 2200,
      title: ok ? "Okruh splnil podmínky" : p <= vapor ? "Hrozí vznik parních dutin" : p < level.reserve ? "Malá tlaková rezerva" : "Nevyhovuje průtok nebo rychlost",
      explanation: p < 0
        ? "Záporný vypočtený absolutní tlak znamená, že model souvislého vodního sloupce zde přestal platit. Zvětši hrdlo nebo sniž průtok."
        : p <= vapor
          ? "Vypočtený tlak klesl k hranici 2,34 kPa pro vodu při 20 °C. Skutečné proudění by změnila kavitace, kterou tato rovnice dál nepopisuje."
          : "V hrdle vychází " + format(v2, 2) + " m/s a absolutní tlak " + format(p, 2) +
            " kPa. Užší hrdlo zvyšuje rychlost při stejném průtoku, současně může snížit tlak.",
      metrics: [
        ["Průtok", format(values.flow) + " l/s"], ["Vstupní rychlost", format(v1, 2) + " m/s"],
        ["Rychlost v hrdle", format(v2, 2) + " m/s"], ["Absolutní tlak v hrdle", p < 0 ? "Mimo platnost modelu" : format(p, 2) + " kPa"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const y1 = 315;
    const y2 = y1 - level.rise * 55;
    const r1 = 53;
    const r2 = values.diameter / 60 * r1;
    const x1 = 400;
    const x2 = 586;
    const outline = () => {
      ctx.beginPath();
      ctx.moveTo(73, y1 - r1);
      ctx.lineTo(x1, y1 - r1);
      ctx.lineTo(x2, y2 - r2);
      ctx.lineTo(928, y2 - r2);
      ctx.lineTo(928, y2 + r2);
      ctx.lineTo(x2, y2 + r2);
      ctx.lineTo(x1, y1 + r1);
      ctx.lineTo(73, y1 + r1);
      ctx.closePath();
    };
    outline();
    ctx.fillStyle = trial?.p <= vapor ? "#4c6b7b" : "#1c708bae";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#b3cfda";
    ctx.stroke();
    const flow = (start, width, y, radius, speed) => {
      for (let i = 0; i < 13; i++) {
        const px = start + (i * 43 + progress * speed * 110) % width;
        const py = y + Math.sin(i * 3.4) * radius * .62;
        v.line(ctx, px, py, px + 13, py, speed > 1 ? "#b9f4fdc6" : "#9de8efad", 2);
      }
    };
    flow(90, 285, y1, r1, trial?.v1 || 0);
    flow(597, 307, y2, r2, trial?.v2 || 0);
    if (trial && trial.p > 0 && trial.p <= vapor) {
      for (let i = 0; i < 7; i++) {
        const x = 602 + (i * 29 + progress * 183) % 310;
        ctx.beginPath();
        ctx.arc(x, y2 + Math.sin(i * 2.7) * r2 * .64, 4 + i % 3, 0, 2 * Math.PI);
        ctx.strokeStyle = "#eff8ff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    v.marker(ctx, "Vstup · " + level.pressure + " kPa abs.", 213, y1 - 100);
    v.marker(ctx, "Hrdlo · " + values.diameter + " mm", 721, y2 - r2 - 46);
    v.marker(ctx, "Průtok · " + format(values.flow) + " l/s", 483, 449);
    if (trial) v.marker(ctx, trial.p >= 0 ? format(trial.p, 2) + " kPa abs." : "Model mimo platnost", 748, y2 + r2 + 47, trial.ok ? "#17505b" : "#573633");
  }

  PhysicsGame.mount({
    atlas: "tekutiny.png", tile: 3, levels, evaluate, draw,
    action: "Pustit vodu okruhem",
    caption: "Voda proudí uzavřeným potrubím ze široké části do zúženého hrdla. Tlak v zadání je absolutní. Bublinky označují riziko kavitace.",
    hint: "V obou průřezech platí v = Q/S. Bernoulliho bilance s uvedenou ztrátou dává p₂ = p₁ + ρ(v₁² − v₂²)/2 − ρgΔz − Δp_ztr. Zadané ztráty udává stolice pro každý úkol. Jednotky v rovnici jsou Pa a m³/s.",
    data: (l) => [
      ["Vstupní průměr", "60 mm"], ["Vstupní tlak", l.pressure + " kPa abs."], ["Výška hrdla nad vstupem", format(l.rise) + " m"],
      ["Tlaková ztráta", format(l.loss) + " kPa"], ["Průtok nejméně", format(l.minFlow) + " l/s"],
      ["Rychlost v hrdle", l.speed.map((n) => format(n)).join(" až ") + " m/s"], ["Tlak v hrdle nejméně", l.reserve + " kPa abs."],
    ],
    controls: () => [
      { key: "diameter", label: "Průměr hrdla", min: 18, max: 44, step: 2, value: 24, unit: "mm" },
      { key: "flow", label: "Průtok vody", min: .5, max: 4, step: .1, value: 2.5, unit: "l/s" },
    ],
  });
})();
