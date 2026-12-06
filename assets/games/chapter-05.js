(() => {
  const { G, rad, unit: u, range, select, band, gauge, plot, result, mount, playTones } = PhysicsChallenges;
  const tau = 2 * Math.PI;
  const periodPendulum = (length) => tau * Math.sqrt(length / G);
  const periodSpring = (mass, stiffness) => tau * Math.sqrt(mass / stiffness);
  const stringFrequency = (l, x) => Number(x.mode) * Math.sqrt(x.force / l.density) / (2 * l.length);
  const heard = (l, x) => l.source * (l.c + l.observer) / (l.c - Number(x.direction) * x.speed / 3.6);
  const residual = (x) => Math.sqrt(Math.max(0, 1 + x.ratio ** 2 + 2 * x.ratio * Math.cos(rad(x.angle))));
  const games = [
    {
      lab: 21, display: "Observatoř času", action: "Spustit zkoušku kmitů",
      caption: "Tyrkysová křivka je zvolený oscilátor, oranžová srovnání. Perioda odpovídá celému kmitu.",
      hint: "Pro malé výchylky kyvadla platí T = 2π√(L/g). Pro pružinu platí T = 2π√(m/k). Změna hmotnosti matematického kyvadla jeho periodu nemění.",
      levels: [
        { title: "Rytmus observatoře", brief: "Nastav délku kyvadla tak, aby jeden celý kmit trval dvě sekundy.", kind: "pendulum", goal: [1.97, 2.03] },
        { title: "Pružinový zapisovač", brief: "Vyber hmotnost závaží a tuhost pružiny. Periodu musíš vtěsnat do krátkého měřicího okna.", kind: "spring", goal: [.9, .96] },
        { title: "Dvoje hodiny vedle sebe", brief: "Slaď kyvadlo s pružinovým oscilátorem. Oba musí mít periodu v cíli a vzájemně se lišit nejvýše o 0,025 s.", kind: "both", goal: [1.4, 1.48] },
      ],
      data: (l) => [["Cílová perioda", l.goal.join(" až ").replaceAll(".", ",") + " s"], ["Pružina v kombinovaném úkolu", l.kind === "both" ? "10 N/m" : "—"]],
      controls: (l) => l.kind === "spring" ? [
        range("mass", "Hmotnost závaží", .2, 1.2, .02, .44, "kg", 2),
        select("stiffness", "Tuhost pružiny", ["12","18","24","30"].map((n) => [n,n + " N/m"])),
      ] : [
        range("length", "Délka kyvadla", 25, 115, 1, 70, "cm"),
        ...(l.kind === "both" ? [range("mass", "Hmotnost na pružině", .2, .9, .02, .38, "kg", 2)] : []),
      ],
      evaluate(l, x) {
        const time = l.kind === "spring" ? periodSpring(x.mass, Number(x.stiffness)) : periodPendulum(x.length / 100);
        const reference = l.kind === "both" ? periodSpring(x.mass, 10) : (l.goal[0] + l.goal[1]) / 2;
        const checks = [[band(time, ...l.goal), "Uprav periodu hlavního oscilátoru."]];
        if (l.kind === "both") checks.push([band(reference, ...l.goal) && Math.abs(reference - time) <= .025, "Nejprve seřiď obě periody, potom sniž jejich rozdíl."]);
        return result(checks, "Orientuj se podle vzdálenosti dvou sousedních vrcholů.",
          [["Perioda oscilátoru", u(time, "s", 3)], ["Srovnávací perioda", u(reference, "s", 3)]],
          plot([(t) => Math.cos(tau * t * 5 / time), (t) => .8 * Math.cos(tau * t * 5 / reference)], [-1.25, 1.25], "Čas od 0 do 5 s", "Poměrná výchylka"));
      },
    },
    {
      lab: 22, display: "Zkušební polygon", action: "Projet přes pravidelné hrboly",
      caption: "Tyrkysová křivka představuje ustálené kmitání. Vodorovné čáry značí dovolenou výchylku.",
      hint: "Přes hrboly s roztečí d budíš vozidlo frekvencí f = v/d. Blízko vlastní frekvence rostou výchylky. Model používá poměr r = f/f₀ a zesílení 1/√[(1−r²)²+(2ζr)²].",
      levels: [
        { title: "Návštěvní trasa", brief: "Vyber rychlost v dovoleném rozpětí a tlumič, který zabrání příliš velkým výchylkám.", spacing: 6.4, natural: 1.6, road: .022, speed: [30,45], limit: .035 },
        { title: "Přejezd s lehkým nákladem", brief: "Potřebuješ rychlejší přejezd. Odlaď se od rezonance a zůstaň v novém jízdním okně.", spacing: 5.9, natural: 2.2, road: .022, speed: [56,67], limit: .03 },
        { title: "Rychlost blízko rezonance", brief: "Jízdní okno je úzké a leží kolem rezonance. Vyzkoušej, co dokáže změna tlumení.", spacing: 8, natural: 2.1, road: .024, speed: [58,64], limit: .032 },
      ],
      data: (l) => [["Rozteč hrbolů", u(l.spacing, "m")], ["Vlastní frekvence", u(l.natural, "Hz")], ["Rychlostní okno", l.speed.join(" až ") + " km/h"], ["Mez amplitudy", u(l.limit * 1000, "mm")]],
      controls: () => [range("speed", "Rychlost vozu", 20, 85, 1, 45, "km/h"), select("damping", "Tlumení ζ", [[".09","Slabé · 0,09"], [".22","Střední · 0,22"], [".4","Silné · 0,40"]])],
      evaluate(l, x) {
        const f = x.speed / (3.6 * l.spacing), r = f / l.natural;
        const a = l.road / Math.hypot(1 - r * r, 2 * Number(x.damping) * r);
        return result([[band(x.speed, ...l.speed), "Rychlost je mimo okno."], [a <= l.limit, "Změň rychlost nebo zvyš tlumení, aby amplituda klesla."]],
          "Buzení má frekvenci " + u(f,"Hz",2) + ". Při tlumené rezonanci rozhoduje blízkost obou frekvencí i skutečné tlumení.",
          [["Frekvence buzení", u(f,"Hz",2)], ["Výchylka", u(a*1000,"mm",1)]],
          plot([(t) => a * 1000 * Math.sin(tau * f * 3 * t), () => l.limit * 1000, () => -l.limit * 1000],
            [-Math.max(42, a * 1200), Math.max(42,a * 1200)], "Čas od 0 do 3 s", "Výchylka (mm)"));
      },
    },
    {
      lab: 23, display: "Ladič a fázová komora", action: "Vyhodnotit ladění",
      caption: "Křivka rázů zobrazuje pomalou obálku. U stejné frekvence uvidíš výsledný kmit. Ukázku tónu můžeš spustit samostatně.",
      hint: "Frekvence rázů je |f₁ − f₂|. Směr odchylky se pozná z informace, zda je druhý tón vyšší. Dvě vlny o stejné frekvenci a fázovém rozdílu 180° se při stejných amplitudách vyruší.",
      levels: [
        { title: "Čtyři pulzy za sekundu", brief: "První tón má 440 Hz, druhý je vyšší. Nastav druhý tón tak, aby vznikly čtyři rázy za sekundu.", reference: 440, target: 4, side: 1 },
        { title: "Doladit na unisono", brief: "Druhý muzikant potřebuje čisté souznění. Nastav tón s rozdílem nejvýše 0,2 Hz.", reference: 523.3, target: 0, side: 0 },
        { title: "Omezit společný tón", brief: "Oba tóny mají 440 Hz. Druhý signál musí mít alespoň 80 % amplitudy prvního a po složení má zbýt nejvýše 14 %.", reference: 440, phase: true },
      ],
      data: (l) => [["Referenční tón", u(l.reference,"Hz")], ["Požadavek", l.phase ? "Amplituda součtu ≤ 14 %" : u(l.target,"rázy/s")]],
      controls: (l) => l.phase ? [
        range("angle", "Fázový rozdíl", 0, 360, 5, 135, "°"),
        range("ratio", "Amplituda B / A", .5, 1.2, .05, .75, "", 2),
      ] : [range("frequency", "Frekvence druhého tónu", l.reference - 9, l.reference + 9, .1, l.reference + 2, "Hz")],
      preview(l, x) {
        return l.phase
          ? playTones([{ frequency: l.reference, amplitude: residual(x) / 2.2 }])
          : playTones([{ frequency: l.reference }, { frequency: x.frequency }]);
      },
      evaluate(l, x) {
        if (l.phase) {
          const a = residual(x);
          return result([[x.ratio >= .8, "Druhý signál je příliš slabý."], [a <= .14, "Přibliž fázi k protifázi a amplitudy k sobě."]],
            "Stejné frekvence se skládají do tónu s jinou amplitudou.",
            [["Výsledná amplituda", u(a*100,"%")], ["Fázový rozdíl", u(x.angle,"°")]],
            plot([(t) => a * Math.sin(tau * 6 * t), (t) => .7 * Math.sin(tau * 6 * t)], [-2.3,2.3], "Několik period →", "Poměrná amplituda"));
        }
        const d = x.frequency - l.reference, beats = Math.abs(d);
        return result([[Math.abs(beats - l.target) <= .205, "Rozdíl frekvencí musí odpovídat rytmu rázů."], [!l.side || Math.sign(d) === l.side, "Podle záznamu musí druhý tón ležet výš."]],
          "Obálka se mění rychlostí odpovídající rozdílu frekvencí.",
          [["Rozdíl frekvencí", u(d,"Hz")], ["Frekvence rázů", u(beats,"Hz")]],
          plot([(t) => 2 * Math.abs(Math.cos(Math.PI * beats * 2 * t))], [0,2.25], "Čas od 0 do 2 s", "Obálka amplitudy"));
      },
    },
    {
      lab: 24, display: "Smyčcová dílna", action: "Rozkmitat strunu",
      caption: "Tyrkysová a oranžová křivka značí dvě krajní polohy stojaté vlny. Uzly jsou body, kde obě protínají osu.",
      hint: "Rychlost vlny v napnuté struně je √(F/μ). Mezi pevnými konci se vejde n půlvln. Frekvence n-tého tónu je n·√(F/μ)/(2L).",
      levels: [
        { title: "Hluboký základ", brief: "Najdi napnutí pro 100 Hz v základním módu, tedy s jednou kmitnou.", length:.68, density:.004, mode:1, target:100, tol:1.6 },
        { title: "Druhá harmonická", brief: "V prostředku má vzniknout uzel. Seřiď napnutí pro tón 198 Hz.", length:.56, density:.003, mode:2, target:198, tol:2 },
        { title: "Tajemství čtvrtého tónu", brief: "Rozkmit struny rozděl na čtyři kmitny a nastav tón poblíž 340 Hz.", length:.64, density:.005, mode:4, target:340, tol:2 },
      ],
      data: (l) => [["Délka struny", u(l.length,"m",2)], ["Délková hustota", u(l.density*1000,"g/m")], ["Cíl", u(l.target,"Hz") + " ± " + u(l.tol,"Hz")], ["Počet kmiten", String(l.mode)]],
      controls: () => [range("force","Tah struny",20,90,1,50,"N"), select("mode","Harmonická",["1","2","3","4"].map((n)=>[n,n + ". harmonická"]))],
      preview(l, x) { return playTones([{frequency: stringFrequency(l,x)}]); },
      evaluate(l, x) {
        const f = stringFrequency(l,x), n = Number(x.mode);
        return result([[n === l.mode, "Zvol mód s požadovaným počtem kmiten."], [Math.abs(f-l.target)<=l.tol, "Uprav tah struny."]],
          "Při větším tahu roste rychlost vlny i frekvence. Pevné konce jsou v uzlech.",
          [["Frekvence tónu",u(f,"Hz",2)], ["Vlnová délka",u(2*l.length/n,"m",3)], ["Vnitřní uzly",String(n-1)]],
          plot([(t)=>Math.sin(Math.PI*n*t),(t)=>-Math.sin(Math.PI*n*t)],[-1.2,1.2],"Poloha na struně →","Poměrná výchylka"));
      },
    },
    {
      lab: 25, display: "Dopplerova rekonstrukce", action: "Porovnat s měřením",
      caption: "Krátký výřez ukazuje původní a přijatou frekvenci. V poslechu zazní původní tón a pak rekonstruovaný.",
      hint: "Je-li zdroj na cestě k posluchači, od rychlosti zvuku v jmenovateli odečti rychlost zdroje. Při vzdalování ji přičti. Rychlost posluchače směrem ke zdroji patří s kladným znaménkem do čitatele.",
      levels: [
        { title: "Vyšší tón v ulici", brief: "Siréna vysílá stálou frekvenci, ale stanoviště nahrálo vyšší tón. Odhadni směr a rychlost vozidla.", source:600, measured:640, observer:0, c:343 },
        { title: "Zvuk mizí za rohem", brief: "Na dalším záznamu je naměřená frekvence nižší. Ověř, která rychlost a směr tomu odpovídají.", source:720, measured:680, observer:0, c:343 },
        { title: "Pohyb na obou stranách", brief: "Pozorovatel se pohybuje směrem ke zdroji rychlostí 8 m/s. Zohledni to v odhadu rychlosti zdroje.", source:510, measured:540, observer:8, c:343 },
      ],
      data: (l) => [["Frekvence sirény",u(l.source,"Hz")], ["Nahraná frekvence",u(l.measured,"Hz")], ["Rychlost zvuku",u(l.c,"m/s")], ["Posluchač ke zdroji",u(l.observer,"m/s")]],
      controls: () => [select("direction","Směr zdroje",[["1","Ke stanovišti"],["-1","Od stanoviště"]]),range("speed","Rychlost zdroje",15,115,1,55,"km/h")],
      preview(l, x) { return playTones([{frequency:l.source,length:.7},{frequency:heard(l,x),when:.85,length:.7}]); },
      evaluate(l,x) {
        const f = heard(l,x);
        return result([[Math.abs(f-l.measured)<=.55,"Odhad neodpovídá záznamu. Zkontroluj směr a převod km/h na m/s."]],
          "Model dává " + u(f,"Hz",2) + ", ze záznamu máme " + u(l.measured,"Hz") + ".",
          [["Rozdíl proti záznamu",u(f-l.measured,"Hz",2)], ["Rychlost zdroje",u(x.speed/3.6,"m/s",2)]],
          plot([(t)=>Math.sin(tau*f*.009*t),(t)=>.8*Math.sin(tau*l.source*.009*t)],[-1.2,1.2],"Čas od 0 do 9 ms","Poměrná amplituda"));
      },
    },
  ];
  mount(games, "vlny.png");
})();
