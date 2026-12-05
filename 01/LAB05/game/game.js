(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "Osobní kabina", brief: "V modelu bez motoru zvol protizávaží tak, aby prázdná i plná kabina zrychlovala méně než připouští zkouška.", empty: 400, full: 720, maxA: 1.58, maxT: 6.25, min: 390, max: 740 },
    { title: "Menší šachta, slabší lano", brief: "Přepočítej oba extrémy pro jinou kabinu. Víc závaží může snížit zrychlení plné kabiny, zároveň ale zatížit lano.", empty: 340, full: 610, maxA: 1.53, maxT: 5.19, min: 335, max: 635 },
    { title: "Nákladní výtah", brief: "Rozsah zatížení je velký a rezerva malá. Najdi protizávaží, které projde oběma zkouškami se stejnou hmotností.", empty: 500, full: 900, maxA: 1.46, maxT: 7.60, min: 490, max: 915 },
  ];

  function evaluate(level, values) {
    const weight = values.weight;
    const empty = G * (level.empty - weight) / (level.empty + weight);
    const full = G * (level.full - weight) / (level.full + weight);
    const tEmpty = level.empty * (G - empty) / 1000;
    const tFull = level.full * (G - full) / 1000;
    const maxA = Math.max(Math.abs(empty), Math.abs(full));
    const maxT = Math.max(tEmpty, tFull);
    const ok = maxA <= level.maxA && maxT <= level.maxT;
    return {
      ok, empty, full, maxA, maxT, duration: 2300,
      title: ok ? "Obě zkoušky splněny" : maxT > level.maxT ? "Překročená mez tahu" : "Kabina zrychluje příliš",
      explanation: "S protizávažím " + weight + " kg je větší zrychlení " + format(maxA, 3) +
        " m/s² a větší tah " + format(maxT, 3) + " kN. " +
        (ok ? "Obě hodnoty vyhovují podmínkám modelu."
          : Math.abs(empty) > Math.abs(full)
            ? "Větší zrychlení má prázdná kabina. Zkus menší protizávaží."
            : maxT > level.maxT
              ? "Posuď oba limity zároveň. Menší protizávaží sníží tah, ale může zvětšit zrychlení plné kabiny."
              : "Větší zrychlení má plná kabina. Zkus větší protizávaží."),
      metrics: [
        ["Prázdná kabina", format(Math.abs(empty), 3) + " m/s² " + (empty > 0 ? "dolů" : empty < 0 ? "nahoru" : "v klidu")],
        ["Plná kabina", format(Math.abs(full), 3) + " m/s² " + (full > 0 ? "dolů" : full < 0 ? "nahoru" : "v klidu")],
        ["Tah lana · prázdná", format(tEmpty, 3) + " kN"],
        ["Tah lana · plná", format(tFull, 3) + " kN"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const shaft = (x, label, mass, acceleration) => {
      const a = acceleration || 0;
      const offset = v.clamp(a * 54, -99, 99) * progress ** 2;
      const cabinY = 302 + offset;
      const counterY = 302 - offset;
      v.rect(ctx, x - 182, 91, 364, 392, 14, "#081622ae", "#cedae34d");
      v.marker(ctx, label, x, 73);
      for (const shift of [-135, 14, 105]) v.line(ctx, x + shift, 116, x + shift, 454, "#91a7b3", 3);
      v.line(ctx, x - 80, 146, x - 80, cabinY - 49, "#e5e9d7", 3);
      v.line(ctx, x + 81, 146, x + 81, counterY - 32, "#e5e9d7", 3);
      v.line(ctx, x - 80, 129, x + 81, 129, "#e5e9d7", 3);
      for (const shift of [-80, 81]) {
        ctx.beginPath();
        ctx.arc(x + shift, 145, 17, 0, 2 * Math.PI);
        ctx.fillStyle = "#798998";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#c8d6dd";
        ctx.stroke();
      }
      v.rect(ctx, x - 128, cabinY - 47, 98, 97, 6, "#364e60", "#a9c2ce");
      v.rect(ctx, x - 117, cabinY - 36, 76, 52, 4, "#adc0ce", null);
      v.line(ctx, x - 79, cabinY - 36, x - 79, cabinY + 16, "#4e6170", 2);
      v.label(ctx, mass + " kg", x - 80, cabinY + 33, { align: "center" });
      v.rect(ctx, x + 52, counterY - 32, 58, 64, 5, "#746b92", "#e0d1fd");
      for (const dy of [-18, -6, 6, 18]) v.line(ctx, x + 56, counterY + dy, x + 106, counterY + dy, "#c7b4e1", 1);
      v.marker(ctx, values.weight + " kg", x + 80, counterY + 51, "#372b50");
      if (trial) v.marker(ctx, "a = " + format(Math.abs(a), 3) + " m/s²", x, 510, "#372b50");
    };
    shaft(269, "Prázdná kabina", level.empty, trial?.empty);
    shaft(731, "Plná kabina", level.full, trial?.full);
  }

  PhysicsGame.mount({
    tile: 4, levels, evaluate, draw,
    action: "Uvolnit oba modely",
    caption: "Dvě zkoušky Atwoodova stroje současně. Kabina a protizávaží mají opačný směr pohybu. Šachty představují idealizovaný model bez pohonu, tření a brzd.",
    hint: "Se znaménkem směrem dolů u kabiny použij a = g(mₖ − mₚ)/(mₖ + mₚ). Tah lana je T = mₖ(g − a). Stejné krajní velikosti zrychlení dostaneš kolem mₚ = √(m_min m_max). Pak ověř tah i dostupná závaží po 5 kg.",
    data: (l) => [["Prázdná kabina", l.empty + " kg"], ["Plná kabina", l.full + " kg"], ["Mez |a|", format(l.maxA, 2) + " m/s²"], ["Mez tahu", format(l.maxT, 2) + " kN"]],
    controls: (l) => [{ key: "weight", label: "Hmotnost protizávaží", min: l.min, max: l.max, step: 5, value: l.min + 45, unit: "kg" }],
  });
})();
