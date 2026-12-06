(() => {
  const { G, format } = PhysicsGame;
  const airDensity = 1.2;
  const heliumDensity = .166;
  const scaleHeight = 7.6;
  const envelopes = [
    { key: "small", name: "Malý", mass: .40, maxVolume: 10 },
    { key: "medium", name: "Střední", mass: .65, maxVolume: 19 },
    { key: "large", name: "Velký", mass: 1.05, maxVolume: 31 },
  ];
  const levels = [
    { title: "První sonda", brief: "Sonda má měřit nad povrchem a pokračovat až do požadovaného výškového pásma. Vyber obal a startovní objem helia.", payload: .68, minForce: 2, maxForce: 7, minHeight: 13, maxHeight: 15 },
    { title: "Těžší měřicí sada", brief: "Přibyly přístroje. Balon musí získat větší vztlak, ale nesmí dosáhnout mezního objemu před cílovým pásmem.", payload: 1.05, minForce: 2.2, maxForce: 6.8, minHeight: 17, maxHeight: 19 },
    { title: "Úzké výškové okno", brief: "Nasazení těžké sondy vyžaduje úzké rozpětí startovní síly i výšky prasknutí. Najdi správný obal a nepřeplň ho.", payload: 1.45, minForce: 2.4, maxForce: 6, minHeight: 18.1, maxHeight: 18.8 },
  ];

  function evaluate(level, values) {
    const envelope = envelopes.find(({ key }) => values.envelope === key);
    const helium = heliumDensity * values.fill;
    const buoyancy = airDensity * G * values.fill;
    const force = buoyancy - G * (level.payload + envelope.mass + helium);
    const burst = scaleHeight * Math.log(envelope.maxVolume / values.fill);
    const starts = force > 0;
    const forceOK = force >= level.minForce && force <= level.maxForce;
    const altitudeOK = burst >= level.minHeight && burst <= level.maxHeight;
    const ok = forceOK && altitudeOK;
    return {
      ok, starts, burst, envelope, duration: starts ? 2850 : 800,
      title: ok ? "Sonda splnila výškovou misi" : !starts ? "Sonda nevzlétla" : !forceOK ? "Startovní rezerva je mimo pásmo" : "Balon doletěl mimo výškové okno",
      explanation: !starts
        ? "Vztlak při startu je menší než tíha celé sestavy. Zkus větší počáteční objem nebo lehčí obal."
        : "Počáteční výslednice je " + format(force, 2) + " N. Modelovaný obal dosáhl mezního objemu ve výšce " +
          format(burst, 2) + " km. Při větším počátečním objemu stejný obal praskne níže.",
      metrics: [
        ["Hmotnost helia", format(helium, 3) + " kg"], ["Vztlak při startu", format(buoyancy, 2) + " N"],
        ["Výsledná síla při startu", format(force, 2) + " N"], ["Výška prasknutí", starts ? format(burst, 2) + " km" : "Bez startu"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const yAt = (height) => 459 - height * 13.3;
    const h = trial?.starts ? trial.burst * progress : 0;
    const y = yAt(h);
    const volume = values.fill * Math.exp(h / scaleHeight);
    const radius = 20 * Math.cbrt(volume);
    const x = 515 + Math.sin(progress * 2.6) * 55;
    const top = yAt(level.maxHeight);
    const bottom = yAt(level.minHeight);
    v.rect(ctx, 178, top, 720, bottom - top, 4, "#e1c4ff55", "#e7d8ffbb");
    v.line(ctx, 178, 116, 178, 461, "#c8e8f5", 2);
    for (let height = 0; height <= 25; height += 5) {
      const tick = yAt(height);
      v.line(ctx, 168, tick, 188, tick, "#dcefff", 2);
      v.label(ctx, height + " km", 94, tick);
    }
    v.marker(ctx, "Cíl · " + format(level.minHeight) + " až " + format(level.maxHeight) + " km", 779, (top + bottom) / 2 - 27);
    v.line(ctx, x, y + radius * .62, x, y + radius * .95 + 23, "#fbefe1", 2);
    v.rect(ctx, x - 12, y + radius * .95 + 20, 24, 21, 4, "#d7a569", "#fff3c8");
    if (trial?.starts && progress === 1) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.setLineDash([6, 8]);
      ctx.strokeStyle = "#ffd7a3";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);
      v.marker(ctx, "Mezní objem", x - 126, y - 10, "#504354");
    } else {
      const shell = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
      shell.addColorStop(0, "#fff9e8");
      shell.addColorStop(.65, "#e8d6ed");
      shell.addColorStop(1, "#a592c0");
      ctx.beginPath();
      ctx.ellipse(x, y, radius * .84, radius, 0, 0, Math.PI * 2);
      ctx.fillStyle = shell;
      ctx.fill();
      ctx.strokeStyle = "#fff1ea";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    v.marker(ctx, "Výška · " + format(h, 2) + " km", 746, 474);
    v.marker(ctx, "Objem · " + format(volume, 2) + " m³", 746, 515);
  }

  PhysicsGame.mount({
    atlas: "tekutiny.png", tile: 4, levels, evaluate, draw,
    action: "Vypustit sondu v modelu",
    caption: "Výškový profil ukazuje rozpínání balonu v zjednodušené izotermní atmosféře. Model zastaví let při dosažení mezního objemu obalu.",
    hint: "Na startu je výsledná síla g[(ρ_vzduchu − ρ_helia)V₀ − m_sondy − m_obalu]. Se stálou teplotou a výškovou škálou H = 7,6 km roste objem jako V = V₀·exp(h/H). Z něj plyne h = H·ln(V_max/V₀).",
    data: (l) => [
      ["Hmotnost sondy", format(l.payload, 2) + " kg"], ["Hustota vzduchu při startu", format(airDensity) + " kg/m³"],
      ["Hustota helia při startu", format(heliumDensity, 3) + " kg/m³"],
      ["Startovní síla", format(l.minForce) + " až " + format(l.maxForce) + " N"],
      ["Výška prasknutí", format(l.minHeight) + " až " + format(l.maxHeight) + " km"],
    ],
    controls: () => [
      { key: "envelope", label: "Typ obalu", options: envelopes.map((e) => [e.key, e.name + " · " + format(e.mass, 2) + " kg · " + e.maxVolume + " m³"]), value: "small" },
      { key: "fill", label: "Počáteční objem helia", min: .7, max: 3.6, step: .1, value: 1.3, unit: "m³" },
    ],
  });
})();
