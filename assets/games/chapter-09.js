(() => {
  const { unit: u, range, select, band, gauge, plot, trace, curve, point, result, mount } = PhysicsChallenges;
  const c = 299792.458;
  const gamma = (beta) => 1 / Math.sqrt(1 - beta ** 2);
  const stellarL = (l, radius) => radius ** 2 * (l.temp / 5800) ** 4;

  function transitDepth(radius, separation) {
    if (separation >= 1 + radius) return 0;
    if (separation <= 1 - radius) return radius ** 2;
    const d = separation, r = radius;
    const center = Math.acos((d ** 2 + 1 - r ** 2) / (2 * d));
    const planet = r ** 2 * Math.acos((d ** 2 + r ** 2 - 1) / (2 * d * r));
    const overlap = Math.sqrt((-d + 1 + r) * (d + 1 - r) * (d - 1 + r) * (d + 1 + r)) / 2;
    return (center + planet - overlap) / Math.PI;
  }

  const games = [
    {
      lab: 41, display: "Relativistický deník", action: "Porovnat s měřením",
      caption: "Porovnej odečty různých pozorovatelů. U mionů graf ukazuje podíl přeživších částic, jednotlivý rozpad je náhodný.",
      hint: "Lorentzův faktor γ = 1/√(1−β²), kde β = v/c. Vlastní čas je kratší než čas v soustavě Země: Δτ = Δt/γ. Délka ve směru letu z paluby je L/γ. Rozpad má v soustavě Země střední dobu života γτ₀.",
      levels: [
        { title:"Dvě palubní hodiny", brief:"Podle pozemského záznamu trval let deset let. Palubní hodiny ukázaly šest let. Nastav rychlost modelu.", kind:"clock" },
        { title:"Překreslit palubní mapu", brief:"Země udává vzdálenost dvanáct světelných let. Na palubní mapě má být 7,0 až 7,5 světelného roku, let na palubě 8,6 až 9,7 roku.", kind:"length" },
        { title:"Miony v detektoru", brief:"Miony vznikly 3500 m nad detektorem. Která společná rychlost odpovídá tomu, že do detektoru doletělo 44 až 49 % částic?", kind:"muon" },
      ],
      data: (l) => l.kind==="clock"?[["Čas na Zemi","10 let"],["Vlastní čas na palubě","5,9 až 6,1 roku"]]:
        l.kind==="length"?[["Vzdálenost v soustavě Země","12 ly"],["Palubní vzdálenost","7,0 až 7,5 ly"],["Vlastní čas","8,6 až 9,7 roku"]]:
        [["Dráha v soustavě Země","3500 m"],["Střední doba života v klidu","2,2 µs"],["Podíl u detektoru","44 až 49 %"]],
      controls: (l) => l.kind==="muon"?[range("beta","Rychlost v násobcích c",.8,.995,.005,.945,"c",3)]:
        [range("beta","Rychlost v násobcích c",.1,.95,.01,.62,"c",2)],
      evaluate(l,x) {
        const g=gamma(x.beta);
        if(l.kind==="muon"){
          const survival = (length) => Math.exp(-length / (x.beta * 299.792458 * g * 2.2));
          const p=100*survival(3500);
          return result([[band(p,44,49),"Změň rychlost, aby se upravila střední doba života v pozemské soustavě i čas letu."]],
            "Po stejné naměřené dráze zůstane statistický podíl částic. Vyšší γ prodlužuje měřenou střední dobu života.",
            [["Lorentzův faktor",u(g,"",3)],["Podíl u detektoru",u(p,"%",2)]],
            plot([(t)=>100*survival(3500*t),()=>44,()=>49],[0,105],"Dráha od 0 do 3500 m","Přeživší částice (%)"));
        }
        const t=l.kind==="clock"?10:12/x.beta, proper=t/g, length=12/g;
        const checks=l.kind==="clock"?[[band(proper,5.9,6.1),"Čas na palubě neodpovídá deníku."]]:
          [[band(length,7,7.5),"Délka na palubě nesedí."],[band(proper,8.6,9.7),"Čas na palubě nesedí."]];
        return result(checks,"Oba odlišné časové odečty se vztahují ke stejnému úseku rovnoměrného letu.",
          [["Lorentzův faktor",u(g,"",3)],["Čas na Zemi",u(t,"let",2)],["Vlastní čas",u(proper,"let",2)],...(l.kind==="length"?[["Palubní vzdálenost",u(length,"ly",2)]]:[])],
          [gauge("Čas v soustavě Země",t,"let",t),gauge("Vlastní čas na palubě",proper,"let",t)]);
      },
    },
    {
      lab: 42, display: "Navigační mapa komety", action: "Přepočítat dráhu",
      caption: "Hvězda leží v ohnisku elipsy. Značky ukazují nejbližší a nejvzdálenější polohu modelové komety.",
      hint: "V letech, AU a hmotnostech Slunce platí přibližně T² = a³/M. Krajní vzdálenosti jsou q = a(1−e), Q = a(1+e). Ze zákona ploch v přísluní a odsluní vychází vₚ/vₐ = Q/q.",
      levels: [
        { title:"Osmiletý kalendář", brief:"Kometa u hvězdy o hmotnosti Slunce se vrací asi jednou za osm let. Nastav hlavní poloosu dráhy.", kind:"period", sun:1, target:[7.85,8.15] },
        { title:"Kometa mezi dvěma drahami", brief:"Pozorování ukazují průlet 1 AU od hvězdy a nejvzdálenější bod asi 5 AU. Zvol hlavní poloosu a výstřednost.", kind:"apsides", sun:1 },
        { title:"Těžší hvězda, jiné tempo", brief:"U hvězdy o dvojnásobné hmotnosti Slunce má kometa obíhat jednou za 5 až 5,5 roku. Celá dráha musí zůstat mezi 2,4 a 5,2 AU. Poměr krajních rychlostí má být alespoň 1,9.", kind:"both", sun:2, target:[5,5.5] },
      ],
      data: (l) => [["Hmotnost hvězdy",u(l.sun,"M☉")],
        ...(l.kind==="apsides"?[["Přísluní","0,95 až 1,05 AU"],["Odsluní","4,9 až 5,1 AU"]]:
          [["Cílová perioda",l.target.join(" až ").replaceAll(".",",")+" roku"],...(l.kind==="both"?[["Meze vzdálenosti","2,4 až 5,2 AU"]]:[])])],
      controls: (l) => [
        range("a","Hlavní poloosa a",1,7,.1,3.2,"AU"),
        ...(l.kind==="period"?[]:[range("e","Výstřednost e",0,.8,.02,.28,"",2)]),
      ],
      evaluate(l,x) {
        const e=x.e??.25, t=Math.sqrt(x.a**3/l.sun), q=x.a*(1-e), Q=x.a*(1+e), ratio=Q/q;
        const checks=l.kind==="period"?[[band(t,...l.target),"Změň hlavní poloosu."]]:
          l.kind==="apsides"?[[band(q,.95,1.05)&&band(Q,4.9,5.1),"Najdi takovou poloosu a výstřednost, aby seděly obě krajní vzdálenosti."]]:
            [[band(t,...l.target),"Perioda je mimo pásmo."],[q>=2.4&&Q<=5.2,"Dráha vybočila z dovoleného pásma."],[ratio>=1.9,"V obou krajních bodech si jsou rychlosti příliš podobné."]];
        const ax=.165, cx=.5-ax*e, ay=ax*780/310*Math.sqrt(1-e*e);
        const coordinates=Array.from({length:73},(_,i)=>{
          const a=2*Math.PI*i/72;
          return [cx+ax*Math.cos(a),.53+ay*Math.sin(a)];
        });
        return result(checks,"Zvětšení výstřednosti při stejné poloose posune krajní polohy a změní poměr rychlostí. Perioda v tomto modelu zůstane stejná.",
          [["Perioda",u(t,"roku",2)],["Přísluní",u(q,"AU",2)],["Odsluní",u(Q,"AU",2)],["Poměr rychlostí",u(ratio,"",2)]],
          trace([curve(coordinates,"#83dfdb"),curve([[cx-ax,.53],[cx+ax,.53]],"#afc5df",[6,6])],
            [point(.5,.53,"Hvězda","#ffce90"),point(cx+ax,.53,"Přísluní","#dceff5",26),point(cx-ax,.53,"Odsluní")]));
      },
    },
    {
      lab: 43, display: "Katalog hvězd", action: "Zařadit hvězdu v diagramu",
      caption: "V H–R diagramu teplota klesá doprava a svítivost roste nahoru. Body porovnávají pozorování s tvým odhadem poloměru.",
      hint: "Při stejné teplotě září větší hvězda silněji. V modelu L/L☉ = (R/R☉)²(T/5800 K)⁴. Nejdřív urči poloměr, potom porovnej typické oblasti v H–R diagramu.",
      levels: [
        { title:"Hvězda blízká Slunci", brief:"Změřená teplota je blízká sluneční. Zařaď hvězdu a odhadni její poloměr ze svítivosti.", temp:5800, luminosity:1.44, type:"main", range:[.4,2.4,.05,1], acceptable:.10 },
        { title:"Chladná a zářivá", brief:"Hvězda je chladnější než Slunce, ale mnohem svítivější. Urči typ a velikost, které tomu odpovídají.", temp:3500, luminosity:120, type:"giant", range:[8,45,.5,20], acceptable:.09 },
        { title:"Horký slabý bod", brief:"Družice naměřila vysokou teplotu, ale málo světla. Najdi nejlépe odpovídající třídu a poloměr.", temp:13000, luminosity:.015, type:"dwarf", range:[.008,.06,.002,.034], acceptable:.12 },
      ],
      data: (l) => [["Povrchová teplota",u(l.temp,"K",0)],["Svítivost",u(l.luminosity,"L☉",3)],["Slunce v modelu","5800 K · 1 L☉"]],
      controls: (l) => [select("class","Typ hvězdy",[["main","Hlavní posloupnost"],["giant","Červený obr"],["dwarf","Bílý trpaslík"]]),
        range("radius","Odhadovaný poloměr",...l.range,"R☉",3)],
      evaluate(l,x) {
        const estimate=stellarL(l,x.radius);
        const rel=estimate/l.luminosity;
        const tx=(temperature)=>.10+.80*(Math.log10(40000)-Math.log10(temperature))/(Math.log10(40000)-Math.log10(2500));
        const ly=(luminosity)=>.94-.84*(Math.log10(luminosity)+4)/8;
        const gx=tx(l.temp);
        return result([[x.class===l.type,"Najdi oblast, která odpovídá teplotě i svítivosti."],[Math.abs(rel-1)<=l.acceptable,"Uprav poloměr, dokud model nesouhlasí s naměřenou svítivostí."]],
          "Při stejné teplotě mění zvětšení poloměru svítivost s druhou mocninou velikosti.",
          [["Modelová svítivost",u(estimate,"L☉",4)],["Pozorovaná svítivost",u(l.luminosity,"L☉",4)]],
          trace([curve([[.11,.12],[.11,.94],[.93,.94]],"#a7c7df"),
            curve([[.18,.18],[.34,.36],[.52,.52],[.72,.71],[.82,.81]],"#91cee2",[6,6]),
            curve([[gx,ly(l.luminosity)],[gx,ly(estimate)]],"#ffce94")],
            [point(.18,.16,"Vysoká svítivost"),point(.80,.91,"Nižší teplota"),point(gx-.025,ly(l.luminosity),"Měření","#91e2e8"),point(gx+.025,ly(estimate),"Model","#ffce94")]));
      },
    },
    {
      lab: 44, display: "Kosmický spektrometr", action: "Vyhodnotit rudý posuv",
      caption: "Rudý posuv je relativní změna vlnové délky. Přímku rychlosti a vzdálenosti používáme v úkolu s malým z.",
      hint: "Platí z = (λₚₒzᵒʳ/λ₀) − 1. Pro malé z lze počítat d ≈ cz/H₀. Z poměru měřítek obecně pro kosmologický rudý posuv plyne a_emit/a_dnes = 1/(1+z).",
      levels: [
        { title:"Červenější podpis", brief:"V pozorování je jediná čára u 669,4 nm a předběžný odhad z je kolem 0,02. Najdi správnou klidovou čáru a posuv.", kind:"line" },
        { title:"Blízká galaxie", brief:"Z dvojice vodíkových čar odvoď jeden společný posuv. Urči vzdálenost v lineárním modelu.", kind:"distance" },
        { title:"Příliš daleko na prostou přímku", brief:"Čára 656,3 nm byla pozorována na 984,45 nm. Vyber vhodný vztah k otázce na velikost měřítka vesmíru při emisi.", kind:"scale" },
      ],
      data: (l) => l.kind==="line"?[["Naměřená čára","669,4 nm"],["Předběžný odhad posuvu","Přibližně 2 %"]]:
        l.kind==="distance"?[["První čára · klid / pozorování","656,3 / 676,0 nm"],["Druhá čára · klid / pozorování","486,1 / 500,7 nm"],["H₀ modelu","70 km/(s·Mpc)"]]:
        [["Klidová vlnová délka","656,3 nm"],["Naměřená vlnová délka","984,45 nm"]],
      controls: (l) => l.kind==="line"?[
        select("line","Klidová čára",[["486.1","Vodík Hβ · 486,1 nm"],["500.7","Kyslíková čára · 500,7 nm"],["656.3","Vodík Hα · 656,3 nm"]]),
        range("shift","Relativní posuv",0,6,.1,1,"%",1),
      ]:l.kind==="distance"?[
        range("shift","Společný rudý posuv",0,6,.1,1.5,"%"),
        range("distance","Vzdálenost galaxie",60,180,1,100,"Mpc"),
      ]:[
        select("mode","Vztah k měření",[["linear","Lineární vzdálenost cz/H₀"],["scale","Poměr měřítek 1/(1+z)"]]),
        range("scale","Měřítko při emisi / dnes",.40,.95,.01,.85,"",2),
      ],
      evaluate(l,x) {
        if(l.kind==="scale"){
          const z=984.45/656.3-1, factor=1/(1+z);
          return result([[x.mode==="scale","Otázka se ptá na poměr měřítek, nikoli odhad vzdálenosti."],[Math.abs(x.scale-factor)<=.016,"Použij převrácenou hodnotu 1+z."]],
            "Naměřený posuv určuje, kolikrát se mezi emisí a pozorováním změnilo měřítko.",
            [["Rudý posuv z",u(z,"",3)],["Poměr měřítek",u(factor,"",3)]],
            [gauge("Při emisi",factor,"",1),gauge("Dnes",1,"",1)]);
        }
        const z=x.shift/100;
        if(l.kind==="line"){
          const wavelength=Number(x.line)*(1+z);
          return result([[Math.abs(wavelength-669.4)<=.55,"Přiřaď jinou čáru nebo uprav procentní posuv."]],
            "Posuv stejnou čáru násobí faktorem 1+z.",
            [["Výsledek modelu",u(wavelength,"nm",2)],["Rozdíl od měření",u(wavelength-669.4,"nm",2)]],
            [gauge("Klidová čára",Number(x.line),"nm",700),gauge("Čára v modelu",wavelength,"nm",700)]);
        }
        const predicted1=656.3*(1+z), predicted2=486.1*(1+z);
        const distance=(c/70)*z;
        return result([[Math.abs(predicted1-676)<=.32&&Math.abs(predicted2-500.7)<=.32,"Obě čáry musí mít stejný relativní posuv."],
          [Math.abs(x.distance-distance)<=2,"Přepočti vzdálenost z vybraného z a z H₀."]],
          "V tomto malém rozsahu posuvů platí přibližně v = cz a v = H₀d.",
          [["Posuv",u(x.shift,"%")],["Vzdálenost modelu",u(distance,"Mpc",2)]],
          plot([(t)=>c*z*t],[0,Math.max(1,c*z*1.1)],"Vzdálenost od 0 do "+u(distance,"Mpc"),"Rychlost (km/s)"));
      },
    },
    {
      lab: 45, display: "Lovec světelných stop", action: "Porovnat model s pozorováním",
      caption: "Při tranzitu graf ukazuje pokles jasu během přeletu. U čočky se porovnává úhlový poloměr souosého prstence.",
      hint: "Při plném tranzitu přes stejnoměrně zářící disk platí δ = (Rₚ/R★)². Délka přeletu závisí i na tom, jak daleko vede od středu. V modelu gravitační čočky při pevných vzdálenostech platí θₑ ∝ √M.",
      levels: [
        { title:"Jedno procento světla", brief:"Uprostřed tranzitu klesl jas o jedno procento. Najdi poměr poloměrů planety a hvězdy.", kind:"depth" },
        { title:"Šikmo přes disk", brief:"Pokles je 1,96 % a tranzit trval asi 4,4 h. Urči poměr poloměrů a nejmenší vzdálenost středů během přeletu.", kind:"duration" },
        { title:"Gravitační prstenec", brief:"Při pevných vzdálenostech odpovídá hmotnosti 10¹¹ M☉ referenční úhlový poloměr 1,2″. Pozorovaný prstenec má 2,16″. Najdi hmotnost i typ zarovnání.", kind:"lens" },
      ],
      data: (l) => l.kind==="depth"?[["Pokles jasu","0,95 až 1,05 %"],["Přelet","Přes střed disku"]]:
        l.kind==="duration"?[["Pokles jasu","1,89 až 2,03 %"],["Délka přeletu","4,32 až 4,48 h"],["Čas na dva hvězdné poloměry","4,8 h"]]:
        [["Referenční úhlový poloměr","1,2″ při 10¹¹ M☉"],["Pozorování","Uzavřený prstenec o poloměru 2,16″"]],
      controls: (l) => l.kind==="lens"?[
        range("mass","Hmotnost čočky",1,5,.05,2.4,"× 10¹¹ M☉",2),
        select("alignment","Zarovnání zdroje a čočky",[["offset","Mimo osu"],["center","Na jedné ose"]]),
      ]:[
        range("radius","Poměr poloměrů planety a hvězdy",.05,.25,.005,.18,"",3),
        ...(l.kind==="duration"?[range("impact","Nejmenší vzdálenost středů",0,1.1,.01,.45,"R★",2)]:[]),
      ],
      evaluate(l,x) {
        if(l.kind==="lens"){
          const theta=1.2*Math.sqrt(x.mass);
          const offset=x.alignment==="center"?0:.12;
          const ring=(radius)=>Array.from({length:73},(_,i)=>[.5+radius*Math.cos(2*Math.PI*i/72),.53+780/310*radius*Math.sin(2*Math.PI*i/72)]);
          const predicted=ring(theta/15);
          const paths=[curve(ring(2.16/15),"#f3d9a8",[5,4])];
          if(!offset) paths.push(curve(predicted,"#87e4fc"));
          else paths.push(curve(predicted.slice(2,27),"#87e4fc"),curve(predicted.slice(42,65),"#87e4fc"));
          return result([[Math.abs(theta-2.16)<=.04,"Uprav modelovou hmotnost čočky."],[!offset,"V tomto osově symetrickém modelu vzniká úplný prstenec při souosém pozorování."]],
            "Při stejných vzdálenostech dává čtyřnásobná hmotnost dvojnásobný úhlový poloměr.",
            [["Úhlový poloměr modelu",u(theta,"″",3)]],trace(paths,[point(.5,.54,"Čočka"),point(.86,.2,"Pozorovaný prstenec","#f3d9a8")]));
        }
        const r=x.radius, b=x.impact||0, full=b<=1-r;
        const depth=100*transitDepth(r,b), duration=4.8*Math.sqrt(Math.max(0,(1+r)**2-b*b));
        const checks=l.kind==="depth"?[[band(depth,.95,1.05),"Uprav poměr poloměrů."]]:
          [[full&&band(depth,1.89,2.03),"Hloubka nebo průběh tranzitu neodpovídá plnému přeletu."],[band(duration,4.32,4.48),"Délka přeletu nesouhlasí. Změň vzdálenost dráhy od středu."]];
        return result(checks,"Rozměr planety ovlivňuje pokles jasu. Vzdálenost průletu od středu mění délku tětivy a tím i trvání tranzitu.",
          [["Největší pokles jasu",u(depth,"%",3)],["Doba tranzitu v modelu",u(duration,"h",3)]],
          plot([(t)=>100-100*transitDepth(r,Math.hypot(b,(t-.5)*2.65))],[93,100.5],"Čas kolem středu tranzitu →","Relativní jas (%)"));
      },
    },
  ];
  mount(games, "vesmir.png");
})();
