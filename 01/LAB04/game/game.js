(() => {
  const { rad, format } = PhysicsGame;
  const levels = [
    { title: "Dva stejně vzdálené kotevní body", brief: "Dostaň vozidlo podél cesty. Udrž boční sílu uvnitř tolerance a respektuj limity obou lan.", left: 32, right: 32, limitL: 6, limitR: 6, forward: 7.8, side: .55 },
    { title: "Šikmý pravý tah", brief: "Pravé lano má větší úhel. Rozhodni, jak upravit jeho tah, aby se boční složky téměř vyrušily.", left: 25, right: 56, limitL: 7, limitR: 5, forward: 7.5, side: .55 },
    { title: "Úzký průjezd u okraje lesa", brief: "Slabší levá kotva a malá tolerance snosu vyžadují přesnou kombinaci. Najdi oba tahy v povoleném rozsahu.", left: 50, right: 18, limitL: 4.6, limitR: 8, forward: 9.4, side: .4 },
  ];

  function evaluate(level, values) {
    const al = rad(level.left);
    const ar = rad(level.right);
    const x = values.left * Math.cos(al) + values.right * Math.cos(ar);
    const y = values.right * Math.sin(ar) - values.left * Math.sin(al);
    const overload = values.left > level.limitL || values.right > level.limitR;
    const adequate = x >= level.forward;
    const aligned = Math.abs(y) <= level.side;
    const ok = !overload && adequate && aligned;
    let title, explanation;
    if (overload) {
      title = "Překročený limit lana";
      explanation = "Pokus byl přerušen. Zmenši tah " + (values.left > level.limitL ? "levého" : "pravého") + " lana a znovu spočítej podélnou a boční složku.";
    } else if (!adequate) {
      title = "Vozidlo se neuvolnilo";
      explanation = "Podélná složka nepřekonala odpor. Zvyš ji v rámci mezí obou lan a hlídej boční směr.";
    } else if (!aligned) {
      title = "Vozidlo míří mimo koridor";
      explanation = "Podélná složka stačí, ale větší boční složka táhne vůz " + (y < 0 ? "doleva." : "doprava.") + " Uprav jednotlivé tahy.";
    } else {
      title = "Cesta je průjezdná";
      explanation = "Podélná síla překonala odpor a boční síla zůstala v toleranci. Obě lana se vešla do svých mezí.";
    }
    return {
      ok, title, explanation, x, y, moves: !overload && adequate, duration: adequate ? 1700 : 800,
      metrics: [["Síla vpřed", format(x, 2) + " kN"], ["Boční síla", format(y, 2) + " kN"], ["Velikost výslednice", format(Math.hypot(x, y), 2) + " kN"], ["Směr výslednice", x ? format(Math.atan2(y, x) * 180 / Math.PI, 1) + "° od osy" : "Bez tahu"]],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const startX = 217;
    const startY = 274;
    const anchorAt = (angle, side) => [
      startX + 320 * Math.cos(rad(angle)),
      startY + side * 225 * Math.sin(rad(angle)),
    ];
    const left = anchorAt(level.left, -1);
    const right = anchorAt(level.right, 1);
    const travel = trial?.moves ? 136 * progress : 0;
    const carX = startX + travel;
    const drift = trial?.moves
      ? (trial.ok ? 22 * trial.y / level.side : v.clamp(120 * trial.y, -165, 165)) * progress
      : 0;
    const carY = startY + drift;
    const rope = (anchor, tension, color) => {
      v.line(ctx, carX + 30, carY, ...anchor, color, 2 + tension / 4);
      v.rect(ctx, anchor[0] - 14, anchor[1] - 10, 28, 20, 4, "#272f2b", color);
      v.marker(ctx, format(tension) + " kN", anchor[0], anchor[1] + (anchor[1] < startY ? -36 : 36));
    };
    v.rect(ctx, 93, startY - 43, 811, 86, 7, "#b8eb7b19", null);
    v.line(ctx, 93, startY - 43, 908, startY - 43, "#d5edacb4", 2, [10, 8]);
    v.line(ctx, 93, startY + 43, 908, startY + 43, "#d5edacb4", 2, [10, 8]);
    v.line(ctx, 93, startY, 908, startY, "#d5edac73", 1, [6, 8]);
    v.marker(ctx, "Koridor vyproštění", 783, startY - 76);
    rope(left, values.left, "#9ed5ff");
    rope(right, values.right, "#ffbf85");
    v.label(ctx, "L · " + level.left + "°", left[0] - 75, left[1] - 7);
    v.label(ctx, "P · " + level.right + "°", right[0] - 75, right[1] + 8);

    if (trial?.moves) {
      v.line(ctx, startX, startY, carX, carY, trial.ok ? "#d5edac" : "#ffbc8f", 3, [9, 7]);
    }
    if (trial && trial.x > 0) v.arrow(ctx, startX, startY, startX + trial.x * 17, startY + trial.y * 17, "#d7f99f", 4);
    v.vehicle(ctx, carX, carY, Math.atan2(drift, travel), "#bfa477", 1.18, true);
  }

  PhysicsGame.mount({
    tile: 3, levels, evaluate, draw,
    action: "Zapnout oba navijáky",
    caption: "Mapa shora. Modré a oranžové lano představují dva pevné směry. Zelená šipka po pokusu ukáže výslednici. Pohyb na mapě je schematický.",
    hint: "Vpřed přispívá každé lano hodnotou F cos α. Do stran působí složky F sin α proti sobě. Nastav je přibližně stejně velké a potom ověř, zda výsledná síla vpřed stačí.",
    data: (l) => [["Levé lano", l.left + "° · ≤ " + format(l.limitL) + " kN"], ["Pravé lano", l.right + "° · ≤ " + format(l.limitR) + " kN"], ["Síla vpřed", "nejméně " + format(l.forward) + " kN"], ["Boční složka", "nejvýše " + format(l.side, 2) + " kN"]],
    controls: () => [
      { key: "left", label: "Tah levého lana", min: 0, max: 9, step: .1, value: 4, unit: "kN" },
      { key: "right", label: "Tah pravého lana", min: 0, max: 9, step: .1, value: 4, unit: "kN" },
    ],
  });
})();
