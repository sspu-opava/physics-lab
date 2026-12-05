(() => {
  const { G, rad, format } = PhysicsGame;
  const levels = [
    { title: "Suchá rampa", brief: "Bedna musí sama vyjet z klidu a dojet k dorazu nejvýše dovolenou rychlostí. Brzdné lano působí proti sjezdu.", h: .9, maxLength: 3.7, mass: 42, static: .23, sliding: .19, maxSpeed: 2.3 },
    { title: "Vykládka po dešti", brief: "Kluzký povrch má menší tření. Uprav sklon a tah lana, aby se bedna rozjela, ale dolů přijela pomalu.", h: 1.1, maxLength: 4.3, mass: 60, static: .11, sliding: .075, maxSpeed: 1.95 },
    { title: "Těžký náklad v krátkém doku", brief: "Zbývá méně místa pro rampu. Najdi nastavení, které splní prostorový limit i požadavek na pomalý sjezd.", h: 1.4, maxLength: 3.9, mass: 85, static: .28, sliding: .24, maxSpeed: 1.85 },
  ];

  function evaluate(level, values) {
    const angle = rad(values.angle);
    const length = level.h / Math.sin(angle);
    const slopeForce = level.mass * G * Math.sin(angle);
    const normal = level.mass * G * Math.cos(angle);
    const drive = slopeForce - values.brake;
    const moves = drive > normal * level.static;
    const acceleration = moves ? (drive - normal * level.sliding) / level.mass : 0;
    const speed = Math.sqrt(2 * acceleration * length);
    const fits = length <= level.maxLength;
    const ok = fits && moves && speed <= level.maxSpeed;
    let title, explanation;
    if (!fits) {
      title = "Rampa se do doku nevejde";
      explanation = "Sklon potřebuje délku " + format(length, 2) + " m. Zvětši úhel a znovu zkontroluj tření a brzdnou sílu.";
    } else if (!moves) {
      title = "Bedna nesjíždí";
      explanation = "Složka tíhy po svahu po odečtení tahu lana nepřekonala maximální statické tření. Pomůže menší tah nebo větší sklon.";
    } else if (!ok) {
      title = "Dojezd je příliš rychlý";
      explanation = "Po rozjezdu je tření menší. Zvětši brzdnou sílu nebo zmenši sklon, pokud se rampa ještě vejde.";
    } else {
      title = "Náklad bezpečně dole";
      explanation = "Bedna překonala statické tření a po celé rampě se rozjížděla se zrychlením " + format(acceleration, 2) + " m/s². Dojezd splnil rychlostní limit.";
    }
    return {
      ok, title, explanation, length, moves: moves && fits, duration: moves && fits ? 2050 : 650,
      metrics: [["Délka rampy", format(length, 2) + " m"], ["Podélná složka tíhy", format(slopeForce) + " N"], ["Mez statického tření", format(normal * level.static) + " N"], ["Rychlost dole", moves && fits ? format(speed, 2) + " m/s" : "Bez sjezdu"]],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const angle = rad(values.angle);
    const length = level.h / Math.sin(angle);
    const scale = 106;
    const start = { x: 209, y: 435 - level.h * scale };
    const end = { x: start.x + length * Math.cos(angle) * scale, y: 435 };
    v.rect(ctx, 48, start.y, 161, 41, 5, "#303a42", "#b3c1c5");
    v.line(ctx, 57, start.y + 9, start.x - 12, start.y + 9, "#ffc284", 3, [11, 6]);
    v.line(ctx, 36, 437, 953, 437, "#dbe6e7a5", 3);
    v.line(ctx, start.x, start.y, end.x, end.y, "#323c44", 15);
    v.line(ctx, start.x, start.y - 2, end.x, end.y - 2, "#c7d7dc", 3);
    for (let i = 1; i < 10; i++) {
      const x = start.x + (end.x - start.x) * i / 10;
      const y = start.y + (end.y - start.y) * i / 10;
      v.line(ctx, x - 5, y + 2, x + 5, y - 3, "#e4c4a0a9", 2);
    }
    const fraction = trial?.moves ? .046 + .91 * progress ** 2 : .046;
    const x = start.x + (end.x - start.x) * fraction;
    const y = start.y + (end.y - start.y) * fraction;
    v.line(ctx, start.x - 47, start.y - 22, x - 8, y - 17, "#f5b77a", 3);
    v.crate(ctx, x, y - 17, 1, angle);
    v.marker(ctx, "Brzdné lano · " + format(values.brake) + " N", 181, start.y - 79, "#462f27");
    v.marker(ctx, format(values.angle) + "° · " + format(length, 2) + " m", (start.x + end.x) / 2, start.y + 42, "#1c3038");
    v.line(ctx, end.x, end.y + 8, end.x, end.y + 36, "#ffc284", 2);
    v.marker(ctx, "Dolní doraz", v.clamp(end.x, 100, 904), end.y + 53, "#3e2e27");
  }

  PhysicsGame.mount({
    tile: 1, levels, evaluate, draw,
    action: "Uvolnit bednu",
    caption: "Boční schéma rampy nad fotografickým pozadím skladu. Tah lana je ve směru rampy vzhůru a během pokusu zůstává stejný.",
    hint: "Délka rampy je h/sin α. Složka tíhy podél rampy je mg sin α, normálová síla mg cos α. Bedna začne sjíždět, pokud mg sin α − Fₗ > μₛmg cos α. Pak použij smykový součinitel μₖ a vztah v² = 2aL.",
    data: (l) => [["Výška", format(l.h) + " m"], ["Nejdelší rampa", format(l.maxLength) + " m"], ["Hmotnost bedny", l.mass + " kg"], ["Mezní rychlost", format(l.maxSpeed, 2) + " m/s"], ["Statické tření μₛ", format(l.static, 3)], ["Smykové tření μₖ", format(l.sliding, 3)]],
    controls: () => [
      { key: "angle", label: "Sklon rampy", min: 11, max: 32, value: 18, unit: "°" },
      { key: "brake", label: "Tah brzdného lana", min: 0, max: 200, step: 2, value: 32, unit: "N" },
    ],
  });
})();
