(() => {
  const { G, rad, format } = PhysicsGame;
  const levels = [
    { title: "Záznam ze školní laboratoře", brief: "Pěnová kulička se v modelu zachytí v měkké výstelce kyvadla. Z naměřeného úhlu obnov její rychlost a odhadni, kolik kinetické energie měla soustava hned po střetu.", ball: .18, bob: .54, length: .68, peak: 18 },
    { title: "Těžší záchytný blok", brief: "Změnila se délka závěsu i hmotnost bloku. Odhadni záznam znovu a porovnej podíl energie se zkouškou lehčího kyvadla.", ball: .20, bob: .79, length: .83, peak: 28 },
    { title: "Výraznější výkyv", brief: "Poslední měření ukazuje větší úhel. Zjisti z hmotností a délky závěsu, jaká rychlost a jaký podíl energie mu odpovídají.", ball: .27, bob: .66, length: .72, peak: 38 },
  ];

  function evaluate(level, values) {
    const ratio = level.ball / (level.ball + level.bob);
    const h = level.length * (1 - Math.cos(rad(level.peak)));
    const actual = Math.sqrt(2 * G * h) / ratio;
    const retained = 100 * ratio;
    const speed = values.speed * ratio;
    const predictedHeight = speed * speed / (2 * G);
    const angle = Math.acos(Math.max(-1, 1 - predictedHeight / level.length));
    const speedOK = Math.abs(values.speed - actual) <= .18;
    const energyOK = Math.abs(values.energy - retained) <= 1.5;
    const ok = speedOK && energyOK;
    return {
      ok, angle, duration: 2450,
      title: ok ? "Záznam vysvětlen" : speedOK ? "Rychlost sedí, prověř energii" : "Modelovaný vrchol je mimo záznam",
      explanation: "Z výšky " + format(h * 100, 2) + " cm vychází rychlost kuličky " + format(actual, 2) +
        " m/s. Bezprostředně po zachycení má soustava " + format(retained, 1) +
        " % původní kinetické energie. Při následném kyvu se tato energie mění na polohovou.",
      metrics: [
        ["Úhel v rekonstrukci", format(angle * 180 / Math.PI, 1) + "°"], ["Pozorovaný úhel", level.peak + "°"],
        ["Rychlost soustavy po střetu", format(speed, 2) + " m/s"], ["Zachovaná část kinetické energie", format(retained, 1) + " %"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const pivot = { x: 469, y: 120 };
    const length = level.length * 351;
    const swing = (angle) => [pivot.x + length * Math.sin(angle), pivot.y + length * Math.cos(angle)];
    const from = swing(0);
    const reference = swing(rad(level.peak));
    const phase = Math.max(0, (progress - .31) / .69);
    const angle = trial ? trial.angle * Math.sin(phase * Math.PI / 2) : 0;
    const [x, y] = swing(angle);
    v.line(ctx, pivot.x, pivot.y + 5, pivot.x, from[1] + 30, "#f5f2feb3", 2, [6, 8]);
    v.line(ctx, pivot.x, pivot.y, ...reference, "#c9b9ff", 3, [8, 7]);
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, length, Math.PI / 2 - rad(78), Math.PI / 2);
    ctx.strokeStyle = "#d5d4ec6b";
    ctx.lineWidth = 2;
    ctx.stroke();
    v.line(ctx, reference[0], reference[1], reference[0] + 61, reference[1] - 25, "#c9b9ff", 2);
    v.marker(ctx, "Pozorovaný vrchol · " + level.peak + "°", reference[0] + 111, reference[1] - 36, "#352a55");
    v.line(ctx, pivot.x, pivot.y, x, y, "#e7dae4", 5);
    v.rect(ctx, pivot.x - 45, pivot.y - 17, 90, 29, 6, "#38434f", "#e7dae4");
    v.rect(ctx, x - 33, y - 24, 66, 49, 12, "#8b6857", "#efb78e");
    v.rect(ctx, x - 20, y - 13, 40, 28, 8, "#3d3049", "#c79bad");
    const caught = Boolean(trial && progress >= .31);
    const ballX = caught ? x : 121 + (from[0] - 121) * Math.min(1, progress / .31);
    const ballY = caught ? y : from[1];
    ctx.beginPath();
    ctx.arc(ballX, ballY, 12, 0, 2 * Math.PI);
    ctx.fillStyle = "#a9f3df";
    ctx.fill();
    ctx.strokeStyle = "#295b58";
    ctx.lineWidth = 3;
    ctx.stroke();
    if (!caught) v.marker(ctx, "Pěnová kulička", Math.max(125, ballX), ballY + 48);
    if (trial && progress === 1) v.marker(ctx, "Rekonstrukce · " + format(trial.angle * 180 / Math.PI, 1) + "°", x, y + 52);
  }

  PhysicsGame.mount({
    atlas: "energie.png", tile: 4, levels, evaluate, draw,
    action: "Přehrát rekonstrukci",
    caption: "Fialově je vyznačen vrchol z pozorování. Model výkyvu začíná až po zachycení kuličky. Ztráty při samotném kyvu zanedbává.",
    hint: "Výška výkyvu je h = L(1 − cos θ). Během kyvu platí V = √(2gh). Při zachycení platí mu = (M + m)V. Poměr kinetických energií těsně po střetu a před ním je m/(M + m).",
    data: (l) => [
      ["Hmotnost kuličky", format(l.ball, 2) + " kg"], ["Hmotnost bloku", format(l.bob, 2) + " kg"],
      ["Délka závěsu", format(l.length, 2) + " m"], ["Pozorovaný výkyv", l.peak + "°"],
    ],
    controls: () => [
      { key: "speed", label: "Rychlost kuličky před střetem", min: .5, max: 9.5, step: .1, value: 3, unit: "m/s" },
      { key: "energy", label: "Podíl kinetické energie po zachycení", min: 5, max: 55, value: 45, unit: "%" },
    ],
  });
})();
