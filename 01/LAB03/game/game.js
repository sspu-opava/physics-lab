(() => {
  const { G, format } = PhysicsGame;
  const levels = [
    { title: "Stopa v dešti", brief: "Svědek tvrdí, že auto jelo padesátkou. Ze stopy odhadni skutečnou rychlost a zvlášť posuď, zda by stačila vzdálenost při jízdě na limitu.", skid: 36, mu: .55, reaction: .9, limit: 50, clearance: 37 },
    { title: "Přimrzlá vozovka", brief: "Na kluzkém povrchu vychází jiná rychlost i z podobné stopy. Rozhodni ze zadaného tření a nezapomeň na reakční dráhu.", skid: 28, mu: .28, reaction: 1.15, limit: 50, clearance: 43 },
    { title: "Okresní silnice", brief: "V posledním spisu jsou místo i reakční čas odlišné. Odhadni rychlost při začátku stopy a posuď kontrolní hranici.", skid: 55, mu: .69, reaction: 1.2, limit: 80, clearance: 66 },
  ];

  function evaluate(level, values) {
    const deceleration = level.mu * G;
    const model = values.speed / 3.6;
    const actual = Math.sqrt(2 * deceleration * level.skid) * 3.6;
    const predictedSkid = model * model / (2 * deceleration);
    const legal = level.limit / 3.6;
    const reactionDist = legal * level.reaction;
    const total = reactionDist + legal * legal / (2 * deceleration);
    const stops = total <= level.clearance;
    const speedOK = Math.abs(values.speed - actual) <= 2;
    const verdictOK = values.verdict === (stops ? "yes" : "no");
    const ok = speedOK && verdictOK;
    return {
      ok,
      title: ok ? "Rekonstrukce uzavřena" : speedOK ? "Rychlost sedí, prověř zastavení" : "Odhad neodpovídá stopě",
      explanation: (speedOK
        ? "Odhad je do 2 km/h od hodnoty odvozené ze stopy. "
        : "Ze samotné brzdné stopy vychází přibližně " + format(actual) + " km/h. ") +
        "Při dovolené rychlosti je celková dráha " + format(total) + " m včetně reakce. Hranice je " + level.clearance +
        " m od podnětu, takže by auto " + (stops ? "zastavilo včas." : "včas nezastavilo."),
      speed: model, deceleration, predictedSkid, duration: 2300,
      metrics: [["Odhadnutá stopa", format(predictedSkid) + " m"], ["Naměřená stopa", level.skid + " m"], ["Reakční dráha při limitu", format(reactionDist) + " m"], ["Celková dráha při limitu", format(total) + " m"]],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const start = 100;
    const speed = values.speed / 3.6;
    const deceleration = G * level.mu;
    const scale = 745 / Math.max(level.skid + speed * level.reaction, speed * level.reaction + speed ** 2 / (2 * deceleration), level.clearance);
    const brakeAt = start + speed * level.reaction * scale;
    const observed = brakeAt + level.skid * scale;
    const stopLine = start + scale * level.clearance;
    v.line(ctx, 40, 273, 958, 273, "#f7eadaad", 3, [20, 19]);
    v.line(ctx, stopLine, 143, stopLine, 429, "#ffc284", 3, [7, 7]);
    v.marker(ctx, "Kontrolní hranice · " + level.clearance + " m", v.clamp(stopLine, 157, 839), 121, "#493531");
    v.line(ctx, brakeAt, 326, observed, 326, "#111820", 7);
    v.line(ctx, brakeAt, 352, observed, 352, "#111820", 7);
    v.line(ctx, brakeAt, 377, observed, 377, "#a6dbfc", 2);
    [brakeAt, observed].forEach((x) => v.line(ctx, x, 367, x, 386, "#a6dbfc", 2));
    v.marker(ctx, "Důkaz · stopa " + level.skid + " m", (brakeAt + observed) / 2, 410);
    v.line(ctx, start, 188, brakeAt, 188, "#b8d5e0", 2, [6, 6]);
    v.marker(ctx, "Podnět", start, 158);
    const brakeTime = trial ? trial.speed / trial.deceleration : 0;
    const time = progress * (level.reaction + brakeTime);
    const tBrake = Math.max(0, time - level.reaction);
    const distance = speed * Math.min(time, level.reaction) + speed * tBrake - deceleration * tBrake ** 2 / 2;
    const car = start + distance * scale;
    if (tBrake > 0) {
      v.line(ctx, brakeAt, 211, car, 211, "#1a1d23", 6);
      v.line(ctx, brakeAt, 244, car, 244, "#1a1d23", 6);
    }
    v.vehicle(ctx, car, 227, 0, "#75bce4", 1.08);
    if (trial && progress === 1) v.marker(ctx, "Model zastavil", v.clamp(car, 120, 891), 306);
  }

  PhysicsGame.mount({
    tile: 2, levels, evaluate, draw,
    action: "Přehrát rekonstrukci",
    caption: "Mapa shora. V dolním pruhu je naměřená stopa, v horním model s tvým odhadem rychlosti. Kontrolní otázka se počítá samostatně pro dovolenou rychlost.",
    hint: "Ze stopy s počítej v = √(2μgs), výsledek v m/s násob 3,6. Při dovolené rychlosti je celková dráha vtᵣ + v²/(2μg). Model používá rovnou vozovku a stálé zpomalení.",
    data: (l) => [["Brzdná stopa", l.skid + " m"], ["Součinitel μ", format(l.mu, 2)], ["Dovolená rychlost", l.limit + " km/h"], ["Reakční doba", format(l.reaction, 2) + " s"], ["Kontrolní vzdálenost", l.clearance + " m"]],
    controls: () => [
      { key: "speed", label: "Odhad rychlosti před brzděním", min: 20, max: 115, value: 50, unit: "km/h" },
      { key: "verdict", label: "Zastavilo by auto při dovolené rychlosti včas?", options: [["", "Vyber závěr"], ["yes", "Ano, zastavilo by včas"], ["no", "Ne, hranici by přejelo"]], value: "" },
    ],
  });
})();
