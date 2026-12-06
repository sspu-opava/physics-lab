(() => {
  const { unit: u, range, select, band, gauge, plot, trace, curve, point, result, mount } = PhysicsChallenges;
  const c = 299792458;
  const nuclei = [
    { key: "He", name: "Helium", a: 4, binding: 28.3 },
    { key: "O", name: "Kyslík", a: 16, binding: 127.6 },
    { key: "Fe", name: "Železo", a: 56, binding: 492.3 },
    { key: "Pb", name: "Olovo", a: 208, binding: 1636.4 },
  ];
  const spectralBand = (wavelength) => wavelength < 380 ? "uv" : wavelength <= 750 ? "visible" : "ir";
  const windows = { uv: [90, 380], visible: [380, 750], ir: [750, 1500] };
  const paint = { uv: "#c5a6ed", visible: "#7ce6b6", ir: "#ffac91" };
  const games = [
    {
      lab: 36, display: "Spektrální stanice Orion", action: "Vypočítat čáru",
      caption: "Přístroj porovná zvolený přechod s naměřenou čárou. Obě značky mají společnou stupnici zvoleného spektrálního okna.",
      hint: "Pro vodík v modelu platí Eₙ = −13,6/n² eV. Při emisi elektron klesne z vyššího n na nižší. Energii fotonu získáš jako rozdíl hladin a délku vlny jako λ ≈ 1240/ΔE v nm.",
      levels: [
        { title: "Červená čára", brief: "Spektrometr naměřil výraznou čáru u 656 nm. Vyber přechod, který uvolnil foton, a správný kanál spektrometru.", observed: 656.3, tol: 1.5 },
        { title: "Modrozelený podpis", brief: "Druhá čára má kratší vlnovou délku. Odvoď, jak se musel změnit rozdíl hladin.", observed: 486.1, tol: 1.5 },
        { title: "Mimo viditelné světlo", brief: "Třetí čáru zachytil přístroj mimo viditelné pásmo. Najdi přechod i chybějící označení detektoru.", observed: 1282, tol: 3 },
      ],
      data: (l) => [["Naměřená vlnová délka", u(l.observed, "nm")], ["Model", "Jednoelektronový atom vodíku"]],
      controls: () => [
        select("from", "Výchozí hladina n", ["2", "3", "4", "5", "6", "7"].map((n) => [n, n]), "4"),
        select("to", "Konečná hladina n", ["1", "2", "3", "4"].map((n) => [n, n]), "2"),
        select("detector", "Kanál spektrometru", [["uv", "Ultrafialový"], ["visible", "Viditelný"], ["ir", "Blízký infračervený"]], "visible"),
      ],
      evaluate(l, x) {
        const from = Number(x.from), to = Number(x.to);
        const emitted = from > to;
        const energy = emitted ? 13.6 * (1 / to ** 2 - 1 / from ** 2) : 0;
        const wave = emitted ? 1239.84 / energy : 0;
        const [low, high] = windows[x.detector];
        const onScale = (value) => .09 + .82 * (value - low) / (high - low);
        const lines = [curve([[.09,.72],[.91,.72]],"#9eb7d2")];
        const marks = [point(.09,.72,u(low,"nm")),point(.91,.72,u(high,"nm"))];
        if (band(l.observed,low,high)) {
          const target = onScale(l.observed);
          lines.push(curve([[target,.66],[target,.28]],"#efe2a0",[5,4]));
          marks.push(point(target,.28,"Pozorování","#efe2a0"));
        }
        if (emitted && band(wave,low,high)) {
          const prediction = onScale(wave);
          lines.push(curve([[prediction,.7],[prediction,.46]],paint[x.detector]));
          marks.push(point(prediction,.46,"Model",paint[x.detector]));
        }
        return result([[emitted && Math.abs(wave-l.observed)<=l.tol,"Při emisi musí energie elektronu klesnout o správnou hodnotu."],
          [x.detector===spectralBand(l.observed),"Vyber kanál, do něhož naměřená čára spadá."]],
        emitted ? "Rozdíl hladin určuje energii jediného fotonu." : "Tento přechod foton neuvolní.",
        [["Energie fotonu",emitted?u(energy,"eV",3):"Bez emise"],["Čára modelu",emitted?u(wave,"nm",2):"—"]], trace(lines,marks));
      },
    },
    {
      lab: 37, display: "Počítadlo rozpadu", action: "Porovnat s měřením",
      caption: "Graf ukazuje střední hodnotu exponenciálního rozpadu. Jednotlivé odečty kolem ní mohou statisticky kolísat.",
      hint: "Model má tvar A(t) = A₀·2^(−t/T₁⁄₂). Po dvou poločasech zbývá čtvrtina původní aktivity. Pro určení neznámého poločasu pomáhá poměr dvou hodnot v různých časech.",
      levels: [
        { title:"Uhlík z dávného ohniště", brief:"Vzorek má čtvrtinový podíl aktivity. Odhadni stáří při školním modelu s poločasem 5730 let.", kind:"date" },
        { title:"Čas na odečet", brief:"Virtuální vzorek má počáteční aktivitu 800 Bq a poločas 6 hodin. Počkej tak dlouho, aby aktivita klesla na 185 až 215 Bq.", kind:"wait" },
        { title:"Neoznačený záznam", brief:"Po čtyřech hodinách přístroj ukázal 459 Bq, po osmi 264 Bq. Najdi vhodný poločas i počáteční aktivitu.", kind:"identify" },
      ],
      data: (l) => l.kind==="date" ? [["Zbývající podíl","25 %"],["Poločas","5730 let"]] : l.kind==="wait" ?
        [["Aktivita na začátku","800 Bq"],["Poločas","6 h"],["Cíl","185 až 215 Bq"]] : [["Po 4 h","459 Bq"],["Po 8 h","264 Bq"]],
      controls: (l) => l.kind==="date" ? [range("time","Odhad stáří",0,18000,100,6500,"let")] : l.kind==="wait" ?
        [range("time","Doba od začátku",0,21,.5,6,"h")] :
        [select("half","Poločas",[["2","2 h"],["5","5 h"],["8","8 h"]]),range("initial","Počáteční aktivita",600,1200,20,900,"Bq")],
      evaluate(l,x) {
        if(l.kind==="date"){
          const fraction=(t)=>100*2**(-t/5730);
          const current=fraction(x.time);
          return result([[band(current,24.4,25.6),"Posuň odhad k okamžiku, kdy zbývá čtvrtina."]],
            "Čtvrtina odpovídá dvěma poločasům. Jde o výukový odhad bez kalibrace skutečného vzorku.",
            [["Odhad stáří",u(x.time,"let",0)],["Zbývající podíl",u(current,"%",2)]],
            plot([(t)=>fraction(x.time*t),()=>25],[0,105],"Čas od 0 do " + u(x.time,"let",0),"Zbývající podíl (%)"));
        }
        const initial=l.kind==="wait"?800:x.initial, half=l.kind==="wait"?6:Number(x.half);
        const time=l.kind==="wait"?x.time:8, a=(t)=>initial*2**(-t/half);
        const match=l.kind==="wait"?band(a(time),185,215):Math.abs(a(4)-459)<=12&&Math.abs(a(8)-264)<=12;
        return result([[match,l.kind==="wait"?"Uprav dobu čekání.":"Obě měření musí vyjít se stejnou počáteční aktivitou i poločasem."]],
          "Při každém poločasu klesne zbývající aktivita na polovinu své předchozí hodnoty.",
          l.kind==="wait"?[["Aktivita po čekání",u(a(time),"Bq",1)]]:[["Po 4 h",u(a(4),"Bq")],["Po 8 h",u(a(8),"Bq")]],
          plot([(t)=>a(t*time)],[0,initial*1.07],"Čas od 0 do " + u(time,"h"),"Aktivita (Bq)"));
      },
    },
    {
      lab: 38, display: "Energetický účet elektrárny", action: "Uzavřít energetickou bilanci",
      caption: "Výukový dispečink sleduje teplo, elektřinu a ekvivalent hmotnostního úbytku. Údaje patří do zjednodušeného modelu.",
      hint: "Čistý výkon do sítě je ηPₜ − Pᵥₗₐₛₜₙí. Energie je výkon krát čas. Pro převod platí 1 MWh = 3,6·10⁹ J a hmotnostní ekvivalent je m = E/c².",
      levels: [
        { title:"Odběr v síti", brief:"Dodej do sítě 70 až 74 MW a nech odběr tepla mimo síť nejvýše 140 MW. Vyzkoušej plán výkonu a účinnost turbíny.", kind:"power" },
        { title:"Dodávka za směnu", brief:"Naplánuj výrobu 160 až 165 MWh. Okamžitý výkon do sítě nesmí přesáhnout 75 MW a teplo mimo síť 150 MW.", kind:"shift" },
        { title:"Energetický ekvivalent", brief:"Za dvě hodiny se uvolnilo 180 MWh tepla. Urči jejich hmotnostní ekvivalent a zvol účinnost, která dodá alespoň 58 MWh do sítě.", kind:"mass" },
      ],
      data: (l) => l.kind==="power"?[["Vlastní odběr","9 MW"],["Čistý výkon","70 až 74 MW"],["Mez tepla mimo síť","140 MW"]]:
        l.kind==="shift"?[["Účinnost turbíny","34 %"],["Vlastní odběr","10 MW"],["Čistá energie","160 až 165 MWh"],["Mez výkonů síť / mimo síť","75 / 150 MW"]]:
        [["Uvolněné teplo","180 MWh"],["Doba","2 h"],["Vlastní odběr","5 MW"],["Čistá elektřina nejméně","58 MWh"]],
      controls(l) {
        const eta=select("eta","Účinnost turbíny",[[".28","28 %"],[".34","34 %"],[".39","39 %"]]);
        const thermal=range("heat","Tepelný výkon",140,360,5,220,"MW");
        if(l.kind==="power") return [thermal,eta];
        if(l.kind==="shift") return [thermal,range("time","Doba výroby",1,4,.25,2.5,"h",2)];
        return [eta,range("mass","Hmotnostní ekvivalent dodaného tepla",1,13,.1,5,"mg")];
      },
      evaluate(l,x) {
        if(l.kind==="mass"){
          const expected=180*3.6e9/c**2*1e6;
          const net=180*Number(x.eta)-10;
          return result([[Math.abs(x.mass-expected)<=.17,"Převeď MWh na jouly a ověř převod kilogramů na miligramy."],
            [net>=58,"Zvol účinnější variantu turbíny."]],
            "Hmotnostní ekvivalent patří k celému uvolněnému teplu, zatímco elektřina je jen část bilance.",
            [["Hmotnostní ekvivalent",u(expected,"mg",2)],["Do sítě",u(net,"MWh",2)]],
            [gauge("Uvolněné teplo",180,"MWh",180),gauge("Elektřina do sítě",net,"MWh",180)]);
        }
        const isPower=l.kind==="power", eta=isPower?Number(x.eta):.34, aux=isPower?9:10;
        const net=eta*x.heat-aux, remaining=x.heat-net;
        const energy=net*(x.time||1);
        const checks=isPower?[[band(net,70,74),"Čistý výkon je mimo zadání."],[remaining<=140,"Zbývá příliš mnoho tepla."]]:
          [[band(energy,160,165),"Dodaná energie je mimo plán."],[net<=75,"Okamžitý výkon je příliš vysoký."],[remaining<=150,"Zbývá příliš mnoho tepla."]];
        return result(checks,"V energetické bilanci stojí vedle elektřiny také teplo mimo síť a vlastní odběr.",
          [["Čistý výkon",u(net,"MW",2)],["Nepřevedený výkon včetně vlastního odběru",u(remaining,"MW",2)],
            ...(isPower?[]:[["Energie do sítě",u(energy,"MWh",2)]])],
          [gauge("Tepelný výkon",x.heat,"MW",360),gauge("Do sítě",net,"MW",360),gauge("Mimo síť",remaining,"MW",360)]);
      },
    },
    {
      lab: 39, display: "Vazebná energie hvězd", action: "Ověřit výpočet",
      caption: "Vazebná energie patří celému jádru. Pro srovnání různě velkých jader ji vztáhni na jeden nukleon.",
      hint: "Vazebná energie na nukleon je B/A. Má-li nové uspořádání při stejném počtu nukleonů vyšší celkovou vazebnou energii, rozdíl se uvolní. Hmotnostní ekvivalent zářivého výkonu je L/c² za sekundu.",
      levels: [
        { title:"Kdo má pevnější vazbu?", brief:"Porovnej čtyři jádra. Zvol vzorek s nejvyšší vazebnou energií na nukleon a odhadni její velikost.", kind:"binding" },
        { title:"Bilance fúze", brief:"Fiktivní záznam zachovává 28 nukleonů a na začátku má 7,2 MeV na nukleon. Najdi konečný stav, který uvolní 34 až 37 MeV, a uveď odhad celé energie.", kind:"exchange" },
        { title:"Světlo jednoho modelového Slunce", brief:"Odhadni hmotnostní ekvivalent každé sekundy záření a kolik hmoty se musí zpracovat, tvoří-li ekvivalent 0,7 % celku.", kind:"star" },
      ],
      data: (l) => l.kind==="binding"?nuclei.map((n)=>[n.name,n.a+" nukleonů · "+u(n.binding,"MeV")]):
        l.kind==="exchange"?[["Počet nukleonů","28"],["Výchozí vazba","7,2 MeV na nukleon"],["Uvolněná energie","34 až 37 MeV"]]:
        [["Zářivý výkon modelu","3,6 × 10²⁶ W"],["Podíl hmotnosti","0,7 %"]],
      controls: (l) => l.kind==="binding" ? [
        select("sample","Vybrané jádro",nuclei.map(({key,name})=>[key,name])),
        range("estimate","Vazebná energie na nukleon",6,9.1,.05,7.8,"MeV",2),
      ] : l.kind==="exchange"?[
        select("binding","Konečná vazba na nukleon",[["7.6","7,6 MeV"],["8.0","8,0 MeV"],["8.5","8,5 MeV"],["8.8","8,8 MeV"]]),
        range("energy","Odhad celkové energie",10,52,.5,27,"MeV"),
      ] : [
        range("mass","Ekvivalent záření",1,7,.1,3,"× 10⁹ kg/s"),
        range("processed","Zpracovaná hmota",2,9,.1,4,"× 10¹¹ kg/s"),
      ],
      evaluate(l,x) {
        if(l.kind==="binding"){
          const n=nuclei.find(({key})=>key===x.sample), per=n.binding/n.a;
          return result([[n.key==="Fe","Porovnej hodnoty na jeden nukleon, ne celkové energie."],[Math.abs(x.estimate-per)<=.08,"Vyděl vazebnou energii počtem nukleonů."]],
            "Největší celková energie mezi těmito vzorky neznamená nejtěsnější vazbu na nukleon.",
            [[n.name,u(per,"MeV/nukleon",3)]],nuclei.map((sample)=>gauge(sample.name,sample.binding/sample.a,"MeV/nukleon",10)));
        }
        if(l.kind==="exchange"){
          const energy=28*(Number(x.binding)-7.2);
          return result([[band(energy,34,37),"Rozdíl celkové vazebné energie je mimo pozorování."],[Math.abs(energy-x.energy)<=1,"Přepočti rozdíl na všech 28 nukleonů."]],
            "Kladný přírůstek vazebné energie znamená pokles klidové energie a uvolnění rozdílu.",
            [["Uvolněná energie",u(energy,"MeV",2)]],
            [gauge("Přírůstek energie na nukleon",energy/28,"MeV",2.5),gauge("Přírůstek za všech 28 nukleonů",energy,"MeV",52)]);
        }
        const equivalent=3.6e26/c**2/1e9, processed=equivalent/.7;
        return result([[Math.abs(x.mass-equivalent)<=.15,"Při výpočtu L/c² dávej pozor na mocniny deseti."],
          [Math.abs(x.processed-processed)<=.18,"Celá zpracovaná hmota je větší než zářivý ekvivalent."]],
          "Zářivý ekvivalent je 0,7 % zpracované hmoty v tomto modelu.",
          [["Hmotnostní ekvivalent",u(equivalent,"× 10⁹ kg/s",2)],["Zpracovaná hmota",u(processed,"× 10¹¹ kg/s",2)]],
          [gauge("Ekvivalent záření",equivalent,"× 10⁹ kg/s",8),gauge("Zpracovaná hmota",processed,"× 10¹¹ kg/s",9)]);
      },
    },
    {
      lab: 40, display: "Kontrola materiálu zářením", action: "Vyhodnotit snímek vzorku",
      caption: "Simulace průmyslové zkoušky porovnává prošlý signál ve vzorku. Koeficienty a počty impulzů jsou výukové hodnoty.",
      hint: "Pro homogenní materiál je propustnost T = exp(−μd). Dutina zkrátí dráhu v materiálu. V modelu s Poissonovou nejistotou je rozdíl zřetelnější při větším počtu zaznamenaných impulzů.",
      levels: [
        { title:"Tloušťka naslepo", brief:"Detektor zachytil 37 % vstupního signálu. Urči tloušťku homogenního bloku.", kind:"depth" },
        { title:"Dutina v odlitku", brief:"Referenční blok má 4 cm. V jednom místě prošlo 23,8 % signálu. Najdi velikost dutiny ve směru paprsku.", kind:"void" },
        { title:"Kontrast v šumu", brief:"Vyber virtuální svazek a počet snímků. Referenční část musí propustit alespoň 15 % a rozdíl signálů musí dosáhnout čtyřnásobku nejistoty.", kind:"noise" },
      ],
      data: (l) => l.kind==="depth"?[["Koeficient útlumu","0,50 cm⁻¹"],["Propustnost","37 %"]]:
        l.kind==="void"?[["Celková tloušťka","4 cm"],["Koeficient útlumu","0,45 cm⁻¹"],["Propustnost v místě dutiny","23,8 %"]]:
        [["Blok / dutina","3,8 / 0,6 cm"],["Střední vstupní počet","400 impulzů na snímek"],["Cílový poměr rozdílu k nejistotě","Nejméně 4"]],
      controls: (l) => l.kind==="depth"?[range("size","Tloušťka bloku",.5,5,.1,2.7,"cm")]:
        l.kind==="void"?[range("size","Chybějící materiál",0,2,.05,.45,"cm",2)]:[
          select("beam","Koeficient útlumu svazku",[[".28","A · 0,28 cm⁻¹"],[".48","B · 0,48 cm⁻¹"],[".75","C · 0,75 cm⁻¹"]]),
          range("frames","Počet snímků",1,6,1,3,""),
        ],
      evaluate(l,x) {
        if(l.kind!=="noise"){
          const thickness=l.kind==="depth"?x.size:4-x.size;
          const measured=l.kind==="depth"?.37:.238;
          const mu=l.kind==="depth"?.5:.45;
          const trans=Math.exp(-mu*thickness);
          return result([[Math.abs(trans-measured)<=.011,"Uprav odhad, dokud model neposkytne naměřený signál."]],
            "Tloušťka ovlivňuje intenzitu exponenciálně. Dutina ubere část dráhy, na které se svazek tlumí.",
            [["Dráha v materiálu",u(thickness,"cm",2)],["Modelová propustnost",u(trans*100,"%",2)]],
            plot([(t)=>100*Math.exp(-mu*thickness*t),()=>measured*100],[0,104],"Dráha ve vzorku →","Relativní intenzita (%)"));
        }
        const mu=Number(x.beam), ref=Math.exp(-mu*3.8), voidSignal=Math.exp(-mu*3.2);
        const sigma=Math.sqrt((ref+voidSignal)/(400*x.frames)), confidence=(voidSignal-ref)/sigma;
        return result([[ref>=.15,"Referenční část propustila příliš málo."],[confidence>=4,"Rozdíl zaniká v modelovém šumu."]],
          "Výsledný kontrast závisí na obou přenesených signálech i na nejistotě jejich rozdílu.",
          [["Propustnost reference",u(ref*100,"%",2)],["Propustnost v dutině",u(voidSignal*100,"%",2)],["Rozdíl / nejistota",u(confidence,"",2)]],
          [gauge("Reference",ref*100,"%",50),gauge("Dutina",voidSignal*100,"%",50),gauge("Rozdíl / nejistota",confidence,"",7)]);
      },
    },
  ];
  mount(games, "jadra.png");
})();
