(() => {
  const { G, format } = PhysicsGame;
  const modes = [
    { key: "eco", title: "Úsporný", input: 1300, efficiency: .84 },
    { key: "normal", title: "Vyvážený", input: 1750, efficiency: .74 },
    { key: "boost", title: "Rychlý", input: 2450, efficiency: .64 },
  ];
  const levels = [
    { title: "Potraviny na chatu", brief: "Rozděl zásilku do stejně těžkých nákladů. Šetři elektřinu a dostaň zboží nahoru před koncem směny.", payload: 480, tare: 85, height: 52, cap: 250, service: 28, deadline: 400, budget: .115 },
    { title: "Dochází čas", brief: "Nosnost kabiny je nižší. Najdi počet jízd a režim, které splní čas i přísný energetický rozpočet.", payload: 360, tare: 70, height: 84, cap: 135, service: 22, deadline: 442, budget: .185 },
    { title: "Poslední okno před sněhem", brief: "Na cestě je těžká zásilka. Rozhodni, zda ještě stačí úsporný režim, nebo musíš využít vyšší příkon.", payload: 660, tare: 75, height: 95, cap: 180, service: 18, deadline: 660, budget: .4 },
  ];

  function evaluate(level, values) {
    const { input, efficiency } = modes.find(({ key }) => values.mode === key);
    const load = level.payload / values.trips;
    const work = (level.payload + level.tare * values.trips) * G * level.height;
    const power = input * efficiency;
    const climb = work / power;
    const time = climb + level.service * values.trips;
    const electrical = work / efficiency / 3.6e6;
    const safeLoad = load <= level.cap;
    const ok = safeLoad && time <= level.deadline && electrical <= level.budget;
    return {
      ok, safeLoad, climbShare: climb / time, duration: safeLoad ? 2200 + values.trips * 160 : 700,
      title: ok ? "Celá zásilka je na chatě" : !safeLoad ? "Kabina je přetížená" : time > level.deadline ? "Rozvoz je příliš pomalý" : "Překročená spotřeba",
      explanation: !safeLoad
        ? "Na jednu jízdu připadá " + format(load) + " kg. Zvětši počet jízd a pak zkontroluj čas i elektřinu."
        : "Součet za všechny jízdy je " + format(time) + " s a " + format(electrical, 3) +
          " kWh. Každá další jízda zvyšuje práci o zvednutí vlastní kabiny a přidá čas obsluhy.",
      metrics: [
        ["Náklad na jízdu", format(load) + " kg"],
        ["Užitečná práce při výstupech", format(work / 1000) + " kJ"],
        ["Celkový čas", format(time) + " s"],
        ["Odběr elektřiny", format(electrical, 3) + " kWh"],
      ],
    };
  }

  function draw(ctx, level, values, trial, progress, v) {
    const low = { x: 158, y: 389 };
    const high = { x: 827, y: 157 };
    const cycle = trial?.safeLoad ? values.trips * progress : 0;
    const done = Math.floor(cycle);
    const segment = cycle - done;
    let up = 0;
    let loaded = true;
    if (trial?.safeLoad) {
      up = segment <= trial.climbShare
        ? segment / trial.climbShare
        : 1 - (segment - trial.climbShare) / (1 - trial.climbShare);
      loaded = segment <= trial.climbShare && done < values.trips;
    }

    v.line(ctx, 93, low.y + 52, low.x, low.y, "#a0b7bc", 7);
    v.line(ctx, high.x, high.y, 903, high.y + 64, "#a0b7bc", 7);
    v.line(ctx, low.x, low.y, high.x, high.y, "#151f26", 8);
    v.line(ctx, low.x, low.y, high.x, high.y, "#bfd8e0", 3);
    v.marker(ctx, "Údolní stanice", 142, low.y - 41);
    v.marker(ctx, "Chata · +" + level.height + " m", 839, high.y - 40);
    const x = low.x + (high.x - low.x) * up;
    const y = low.y + (high.y - low.y) * up;
    v.line(ctx, x, y, x, y + 29, "#dceaf0", 4);
    v.rect(ctx, x - 38, y + 24, 76, 52, 8, "#276475", "#a9edeb");
    v.rect(ctx, x - 29, y + 31, 58, 31, 4, "#173d4d", "#73afb9");
    if (loaded) v.crate(ctx, x, y + 45, .68);
    const delivered = Math.min(values.trips, done + (loaded || cycle === values.trips ? 0 : 1));
    for (let i = 0; i < values.trips; i++) {
      v.crate(ctx, i < delivered ? 724 + 31 * i : 79 + 31 * i, i < delivered ? 269 : 488, .66);
    }
    v.marker(ctx, "Na chatě " + delivered + " / " + values.trips, 800, 309);
  }

  PhysicsGame.mount({
    atlas: "energie.png", tile: 2, levels, evaluate, draw,
    action: "Spustit zásobování",
    caption: "Bedny odpovídají dílčím nákladům. Návrat prázdné kabiny je součástí času obsluhy. Model mu nepřičítá elektrickou práci.",
    hint: "Při n jízdách zvedneš celkem m_zásilky + n·m_kabiny. Práce je W = mgh, užitečný výkon P = η·Pₚříkon. Čas výstupů je W/P a energie ze sítě W/η. Přičti čas obsluhy za každou jízdu a převeď 1 kWh = 3,6 MJ.",
    data: (l) => [
      ["Hmotnost zásilky", l.payload + " kg"], ["Vlastní hmotnost kabiny", l.tare + " kg"],
      ["Náklad na jízdu nejvýše", l.cap + " kg"], ["Převýšení", l.height + " m"],
      ["Čas obsluhy na jízdu", l.service + " s"], ["Časový limit", l.deadline + " s"],
      ["Rozpočet elektřiny", format(l.budget, 3) + " kWh"],
    ],
    controls: () => [
      { key: "trips", label: "Stejně naložené jízdy", min: 1, max: 6, value: 2, unit: "" },
      { key: "mode", label: "Režim motoru", options: modes.map((m) => [
        m.key, m.title + " · " + format(m.input / 1000, 2) + " kW / " + Math.round(100 * m.efficiency) + " %",
      ]), value: "eco" },
    ],
  });
})();
