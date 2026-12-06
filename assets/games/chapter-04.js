(() => {
  const { unit: u, range, select, band, gauge, plot, trace, curve, point, result, mount } = PhysicsChallenges;
  const alloys = [["steel", "Ocel · 12 µm/(m·K)"], ["aluminium", "Hliník · 23 µm/(m·K)"], ["invar", "Invar · 1,2 µm/(m·K)"]];
  const alpha = { steel: 12, aluminium: 23, invar: 1.2 };
  const insulation = { wool: [.035, 2600], board: [.026, 4200], fibre: [.047, 2300] };
  const games = [
    {
      lab: 16, display: "Dilatační zkouška", action: "Spustit teplotní cyklus",
      caption: "Zimní a letní odečet ukazují, jak se mění volná spára. Ve třetím úkolu sleduj volný objem zásobníku.",
      hint: "Pro délku platí ΔL = αLΔT. Při zahřátí se spára zmenší. Kapalina zvětší objem podle ΔV = βVΔT. V obou případech hlídej jednotky.",
      levels: [
        { title: "Most přes řeku", brief: "Zvol materiál a spáru při montáži. Za horka musí zůstat volná a v zimě nesmí být příliš široká.", length: 40, hot: 33, cold: 33, gapMin: 8, gapMax: 47, standard: true },
        { title: "Citlivá měřicí lišta", brief: "Montážní prostor dovolí jen malou změnu spáry. Najdi slitinu a počáteční šířku, které projdou celým cyklem.", length: 30, hot: 45, cold: 35, gapMin: 8, gapMax: 28 },
        { title: "Nádrž chladicí kapaliny", brief: "Při zahřátí musí nad kapalinou zůstat alespoň 0,08 l prostoru. Prostor pro přídavný objem je nejvýše 0,40 l.", liquid: true, volume: 8, delta: 65 },
      ],
      data: (l) => l.liquid ? [["Objem kapaliny", u(l.volume, "l")], ["Ohřev", u(l.delta, "K")], ["Volný objem po ohřevu", "nejméně 0,08 l"]] : [
        ["Délka", u(l.length, "m")], ["Oteplení / ochlazení", "+" + l.hot + " / −" + l.cold + " K"],
        ["Letní spára nejméně", u(l.gapMin, "mm")], ["Zimní spára nejvýše", u(l.gapMax, "mm")],
      ],
      controls: (l) => l.liquid ? [
        select("coolant", "Kapalina", [[".00045", "Směs A · β = 0,00045 K⁻¹"], [".00072", "Směs B · β = 0,00072 K⁻¹"]]),
        range("reserve", "Počáteční volný objem", .2, .4, .02, .24, "l", 2),
      ] : [
        select("alloy", "Materiál", l.standard ? alloys.slice(0, 2) : alloys),
        range("gap", "Montážní spára", 5, 37, 1, 21, "mm"),
      ],
      evaluate(l, x) {
        if (l.liquid) {
          const change = Number(x.coolant) * l.volume * l.delta;
          const left = x.reserve - change;
          return result([[left >= .08, "Přidej rezervu nebo zvol kapalinu s menším β."]],
            "Roztažená kapalina obsadí část původně volného prostoru.",
            [["Přírůstek objemu", u(change, "l", 3)], ["Zbývající prostor", u(left, "l", 3)]],
            [gauge("Přírůstek objemu", change, "l", .4), gauge("Volný prostor po ohřevu", left, "l", .4)]);
        }
        const k = .001 * alpha[x.alloy] * l.length;
        const summer = x.gap - k * l.hot;
        const winter = x.gap + k * l.cold;
        return result([[summer >= l.gapMin, "Letní spára je příliš úzká."], [winter <= l.gapMax, "Zimní spára je příliš široká."]],
          "V létě se díl prodlouží o " + u(k * l.hot, "mm", 2) + " a v zimě zkrátí o " + u(k * l.cold, "mm", 2) + ".",
          [["Spára v létě", u(summer, "mm", 2)], ["Spára v zimě", u(winter, "mm", 2)]],
          [gauge("Letní spára", summer, "mm", 65), gauge("Montážní spára", x.gap, "mm", 65), gauge("Zimní spára", winter, "mm", 65)]);
      },
    },
    {
      lab: 17, display: "Míchací stanice", action: "Smíchat a odečíst teplotu",
      caption: "Energetická bilance zahrnuje studenou vodu i nádobu. Obě mají před mícháním stejnou teplotu.",
      hint: "Teplo odevzdané horkou vodou přijme studená voda i nádoba. Tepelná kapacita vody je m·c, kde c = 4,18 kJ/(kg·K). Energii na předehřátí vypočti od teploty studené vody.",
      levels: [
        { title: "Dílenská lázeň", brief: "Připrav vlažnou lázeň. Zvol hmotnost a teplotu přidané vody a vejdi se do rozpočtu na její ohřev.", mass: 1, cold: 15, container: .18, target: [35, 37], budget: 170 },
        { title: "Nádoba se silnou stěnou", brief: "Nová nádoba přijímá více tepla. Uprav dávku vody tak, aby i po vyrovnání teplot lázeň vyhověla.", mass: 1.7, cold: 10, container: .42, target: [31, 33], budget: 270 },
        { title: "Teplá voda v terénu", brief: "Těžká nádoba a omezená energie nechávají úzké pásmo nastavení. Najdi dvojici hodnot, která projde.", mass: .65, cold: 20, container: 1.25, target: [44, 46], budget: 151 },
      ],
      data: (l) => [["Studená voda", u(l.mass, "kg") + " · " + u(l.cold, "°C")], ["Kapacita nádoby", u(l.container, "kJ/K", 2)], ["Cíl", l.target.join(" až ") + " °C"], ["Rozpočet na ohřev", u(l.budget, "kJ")]],
      controls: () => [range("mass", "Hmotnost horké vody", .15, 1.5, .05, .5, "kg", 2), range("hot", "Teplota horké vody", 55, 95, 1, 75, "°C")],
      evaluate(l, x) {
        const ch = 4.18 * x.mass;
        const cc = 4.18 * l.mass + l.container;
        const t = (ch * x.hot + cc * l.cold) / (ch + cc);
        const heat = ch * (x.hot - l.cold);
        return result([[band(t, ...l.target), "Teplota směsi je mimo cílové pásmo."], [heat <= l.budget, "Předehřev potřebuje více energie, než je k dispozici."]],
          "Nádoba přijala " + u(l.container * (t - l.cold), "kJ") + " tepla a zbytek přijatého tepla skončil ve studené vodě.",
          [["Výsledná teplota", u(t, "°C", 2)], ["Energie na předehřátí", u(heat, "kJ")]],
          plot([(f) => l.cold + (t - l.cold) * f, (f) => x.hot + (t - x.hot) * f], [0, 100], "Schéma vyrovnávání teplot →", "Teplota (°C)"));
      },
    },
    {
      lab: 18, display: "Polární výhřevna", action: "Zapnout ohřev",
      caption: "Křivka teploty proti dodané energii se při tání a varu zastaví. Čas a výkon určí, kam až po ní dojdeš.",
      hint: "Ohřev má spotřebu m·c·ΔT. Tání vyžaduje 334 kJ/kg a var v modelu 2256 kJ/kg. Do vody se dostane Q = ηPt.",
      levels: [
        { title: "Ledová tříšť", brief: "Roztav jen část ledu, aby v zásobníku zůstala směs vody a ledu.", mass: .6, ice: -15, boil: 100, target: [45, 60], mode: "melt", requirement: "Roztát 45 až 60 % hmotnosti" },
        { title: "Teplá voda", brief: "Nejdřív všechen led roztav. Pak dohřej kapalinu do požadovaného rozsahu.", mass: .85, ice: -8, boil: 100, target: [45, 55], mode: "water", requirement: "45 až 55 °C" },
        { title: "První pára", brief: "V modelu horské stanice voda vře při 93 °C. Odpař malé množství, aniž nádobu vyvaříš.", mass: .55, ice: -5, boil: 93, target: [3, 8], mode: "vapor", requirement: "Odpařit 3 až 8 % hmotnosti" },
      ],
      data: (l) => [["Hmotnost ledu", u(l.mass, "kg", 2)], ["Počáteční teplota", u(l.ice, "°C")], ["Účinnost ohřevu", "82 %"], ["Požadovaný výsledek", l.requirement]],
      controls: () => [range("power", "Příkon", 400, 2000, 100, 1100, "W"), range("time", "Doba ohřevu", 50, 600, 10, 180, "s")],
      evaluate(l, x) {
        const q = .00082 * x.power * x.time;
        const qIce = -l.ice * 2.1 * l.mass;
        const qMelt = qIce + 334 * l.mass;
        const qBoil = qMelt + 4.18 * l.mass * l.boil;
        const temperature = (heat) => heat < qIce ? l.ice + heat / (2.1 * l.mass) : Math.min(l.boil, Math.max(0, (heat - qMelt) / (4.18 * l.mass)));
        const melt = Math.min(100, Math.max(0, 100 * (q - qIce) / (qMelt - qIce)));
        const vapor = Math.min(100, Math.max(0, 100 * (q - qBoil) / (2256 * l.mass)));
        const temp = temperature(q);
        const value = { melt, water: temp, vapor }[l.mode];
        return result([[band(value, ...l.target), "Uprav příkon nebo dobu a zohledni teplo potřebné na změnu skupenství."]],
          "Ohřívač předal " + u(q, "kJ") + " energie.",
          [["Teplota", u(temp, "°C", 2)], ["Roztátá část", u(melt, "%")], ["Odpařená část", u(vapor, "%")]],
          plot([(f) => temperature(q * f)], [-20, 105], "Dodaná energie → " + u(q, "kJ"), "Teplota (°C)"));
      },
    },
    {
      lab: 19, display: "Stavová komora", action: "Provést děj v komoře",
      caption: "Trasa v p–V diagramu začíná ve stejném stavu. Po pokusu ukáže oranžová značka konečný tlak a objem.",
      hint: "Platí pV/T = konst. Při stálém V se mění p úměrně T. Při stálém T se p mění převráceně k V. Při stálém p jsou V a T přímo úměrné. T je v kelvinech.",
      levels: [
        { title: "Pevná komora", brief: "Zvyš tlak, komora přitom musí udržet původní objem.", pressure: [137, 154], volume: [4.9, 5.1] },
        { title: "Komprese s chladicí lázní", brief: "Zmenši prostor a zároveň dosáhni vyššího tlaku. Zvol správný průběh stavového děje.", pressure: [140, 160], volume: [3.2, 3.5] },
        { title: "Píst pod stálou zátěží", brief: "Zvětši objem při počátečním tlaku. Využij stavový děj, který zvládne oba cíle najednou.", pressure: [99, 101], volume: [7.5, 8.25] },
      ],
      data: (l) => [["Počáteční stav", "100 kPa · 5 l · 293 K"], ["Cílový tlak", l.pressure.join(" až ") + " kPa"], ["Cílový objem", l.volume.join(" až ").replaceAll(".", ",") + " l"]],
      controls: () => [
        select("mode", "Zvolený děj", [["V","Stálý objem · násobíš T"], ["T","Stálá teplota · násobíš V"], ["p","Stálý tlak · násobíš V"]]),
        range("factor", "Násobek výchozí hodnoty", .55, 1.65, .05, 1.2, "", 2),
      ],
      evaluate(l, x) {
        const pressure = (f) => x.mode === "V" ? 100 * f : x.mode === "T" ? 100 / f : 100;
        const volume = (f) => x.mode === "V" ? 5 : 5 * f;
        const p = pressure(x.factor), v = volume(x.factor), t = 293 * p * v / 500;
        const map = (f) => [volume(f) / 10, (195 - pressure(f)) / 155];
        const coordinates = Array.from({ length: 21 }, (_, i) => map(1 + i * (x.factor - 1) / 20));
        return result([[band(p, ...l.pressure), "Tlak je mimo pásmo."], [band(v, ...l.volume), "Objem je mimo pásmo."]],
          "Změna přivedla plyn na " + u(t, "K") + ". Součin pV se mění ve stejném poměru jako T.",
          [["Koncový tlak", u(p, "kPa")], ["Koncový objem", u(v, "l", 2)], ["Koncová teplota", u(t, "K")]],
          trace([curve([ [.15,.06], [.15,.94], [.92,.94] ], "#b9d1e2"), curve(coordinates, "#8deed7")],
            [point(.18,.08,"p"), point(.9,.91,"V"), point(...map(1),"Start"), point(...map(x.factor),"Výsledek","#ffc587")]));
      },
    },
    {
      lab: 20, display: "Tepelný audit", action: "Vyhodnotit návrh izolace",
      caption: "Přístroj porovná ztrátu před a po rekonstrukci. Rozpočet účtuje pouze objem izolantu.",
      hint: "Tepelné odpory vrstev se sčítají. R = R₀ + d/λ a tepelná ztráta P = AΔT/R. Cena je plocha × tloušťka × cena za metr krychlový.",
      levels: [
        { title: "Zateplit chatu", brief: "Sniž tepelnou ztrátu stěny a nepřekroč rozpočet. U různých izolací souvisí tloušťka s vodivostí i cenou.", area: 48, delta: 25, wall: .65, cap: 300, budget: 18000, depth: 18 },
        { title: "Chladný štít školy", brief: "Stěna je velká, a tudíž drahá. Najdi materiál, který za dané peníze splní limit ztráty.", area: 64, delta: 31, wall: .55, cap: 440, budget: 26500, depth: 14 },
        { title: "Úzká ostění", brief: "Kvůli oknům se vejde jen deset centimetrů izolantu. Navrhni skladbu, která i tak splní přísný cíl.", area: 36, delta: 30, wall: .7, cap: 285, budget: 15000, depth: 10 },
      ],
      data: (l) => [["Plocha", u(l.area, "m²")], ["Rozdíl teplot", u(l.delta, "K")], ["Původní odpor", u(l.wall, "m²·K/W", 2)], ["Limit ztráty", u(l.cap, "W")], ["Rozpočet", u(l.budget, "Kč")]],
      controls: (l) => [select("material", "Izolace", [["wool", "Vata · 0,035 W/(m·K) · 2600 Kč/m³"], ["board", "Deska · 0,026 W/(m·K) · 4200 Kč/m³"], ["fibre", "Vlákno · 0,047 W/(m·K) · 2300 Kč/m³"]]), range("depth", "Tloušťka izolace", 4, l.depth, 1, 8, "cm")],
      evaluate(l, x) {
        const [lambda, cost] = insulation[x.material];
        const d = x.depth / 100;
        const original = l.area * l.delta / l.wall;
        const loss = l.area * l.delta / (l.wall + d / lambda);
        const price = l.area * d * cost;
        return result([[loss <= l.cap, "Ztráta je stále nad mezí."], [price <= l.budget, "Cena je nad rozpočtem."]],
          "Po zateplení odchází " + u(100 * loss / original, "%") + " původního tepelného výkonu.",
          [["Ztráta po zateplení", u(loss, "W")], ["Cena izolace", u(price, "Kč", 0)]],
          [gauge("Před rekonstrukcí", original, "W", original), gauge("Po rekonstrukci", loss, "W", original), gauge("Cena izolace", price, "Kč", Math.max(price, l.budget))]);
      },
    },
  ];
  mount(games, "teplo.png");
})();
