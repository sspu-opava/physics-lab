(() => {
  const { rad, unit: u, range, select, band, gauge, trace, curve, point, result, mount } = PhysicsChallenges;
  const degrees = 180 / Math.PI;
  const cosine2 = (angle) => Math.cos(rad(angle)) ** 2;
  const landing = (wavelength, lines, order, distance) => {
    const sine = order * wavelength * lines / 1e6;
    return sine < 1 ? distance * Math.tan(Math.asin(sine)) : Infinity;
  };
  const games = [
    {
      lab: 31, display: "Linka pod průlivem", action: "Vyslat paprsek",
      caption: "Úhly se měří od přerušované kolmice. Tyrkysová stopa značí lom, oranžová odraz. Při úplném odrazu paprsek neprojde.",
      hint: "Použij n₁ sin i = n₂ sin r. Je-li n₁ větší než n₂, při i > arcsin(n₂/n₁) nastane úplný odraz.",
      levels: [
        { title:"Pod hladinu", brief:"Pošli paprsek ze vzduchu do vody, aby se od kolmice odklonil o 26 až 27°.", n1:1, n2:1.33, target:[26,27] },
        { title:"Uzamknout paprsek ve vlákně", brief:"Vyber plášť a úhel, který udrží paprsek v jádře. Konstrukce dovolí dopad nejvýše 72° od kolmice.", n1:1.48, total:true },
        { title:"Výstupní vazba", brief:"V tomto místě má paprsek naopak projít. Dostaň výstupní úhel mezi 56 a 61°.", n1:1.58, n2:1.33, target:[56,61] },
      ],
      data: (l) => [["Index vstupního prostředí",u(l.n1,"",2)], ["Index druhého prostředí",l.total?"Volba pláště":u(l.n2,"",2)], ["Cíl",l.total?"Úplný odraz, úhel ≤ 72°":l.target.join(" až ")+"°"]],
      controls: (l) => [
        range("angle","Úhel dopadu od kolmice",10,84,1,45,"°"),
        ...(l.total ? [select("clad","Plášť vlákna",[["1.36","n = 1,36"],["1.44","n = 1,44"],["1.46","n = 1,46"]])] : []),
      ],
      evaluate(l,x) {
        const n2 = l.n2 || Number(x.clad);
        const s = l.n1/n2*Math.sin(rad(x.angle));
        const total = s > 1;
        const bend = total ? undefined : Math.asin(s) * degrees;
        const critical=l.n1>n2?Math.asin(n2/l.n1)*degrees:undefined;
        const c = [.5,.53];
        const to=(angle, sign, down)=>[.5+sign*.15*Math.sin(rad(angle)),.53+down*.38*Math.cos(rad(angle))];
        const light=curve([to(x.angle,-1,-1),c,total?to(x.angle,1,-1):to(bend,1,1)],total?"#ffc587":"#80ebd7");
        return result([[l.total ? total&&x.angle<=72 : !total&&band(bend,...l.target),
          l.total?"Zkontroluj mezní úhel a konstrukční maximum.":"Uprav úhel dopadu tak, aby lomený paprsek mířil do cíle."]],
          total?"Paprsek se úplně odrazil na rozhraní.":"Lom zachová součin indexu lomu a sinu úhlu od kolmice.",
          [["Výsledek",total?"Úplný odraz":u(bend,"°",2)],["Mezní úhel",critical===undefined?"Nevzniká":u(critical,"°",2)]],
          trace([curve([[.09,.53],[.91,.53]],"#aad5e7"),curve([[.5,.06],[.5,.95]],"#b8d7e5",[7,7]),light],
            [point(.17,.53,"Rozhraní"),point(.5,.91,"Kolmice")]));
      },
    },
    {
      lab: 32, display: "Promítací kabina", action: "Promítnout obraz",
      caption: "Schéma dvou paprsků za tenkou spojkou. Tyrkysový průsečík označuje skutečný obraz, který lze zachytit na plátně.",
      hint: "Pro skutečný obraz platí b = af/(a−f), kde a je vzdálenost předmětu a f ohnisková vzdálenost. Absolutní zvětšení je |b/a|. Je-li a ≤ f, spojka nedá skutečný obraz.",
      levels: [
        { title:"Ostrá fotografie", brief:"Dostaň skutečný obraz do rámečku ve vzdálenosti kolem 30 cm od čočky a zachovej zhruba dvojnásobnou velikost.", screen:[29,31], magnify:[1.9,2.1] },
        { title:"Větší plátno", brief:"Plátno je dál. Najdi čočku a polohu snímku, které dají dostatečně velký ostrý obraz.", screen:[46,49], magnify:[2,2.3] },
        { title:"Promítání na konci stolu", brief:"Nejvzdálenější plátno vyžaduje novou konfiguraci. Obraz se přitom musí vejít na plochu.", screen:[63,66], magnify:[2.1,2.35] },
      ],
      data: (l) => [["Poloha plátna",l.screen.join(" až ")+" cm"],["Požadované zvětšení",l.magnify.join(" až ").replaceAll(".",",")+"×"]],
      controls: () => [select("f","Ohnisková vzdálenost",["8","10","12","15","20"].map((n)=>[n,n+" cm"])),range("a","Předmět před čočkou",9,44,1,17,"cm")],
      evaluate(l,x) {
        const f=Number(x.f), real=x.a>f, b=real?x.a*f/(x.a-f):0, mag=real?b/x.a:0;
        const xo=.44-x.a/145, actualImage=.44+b/145, xi=Math.min(.94,actualImage);
        const screen=.44+(l.screen[0]+l.screen[1])/290;
        const objectHeight=Math.min(.13,.33/Math.max(1,mag));
        const tip=.55-objectHeight;
        const imageOffset=mag*objectHeight;
        const paths=[
          curve([[.05,.55],[.95,.55]],"#98bdcd87"),
          curve([[.44,.14],[.44,.92]],"#b5dcf2"),
          curve([[screen,.12],[screen,.96]],"#f9cd8b",[7,6]),
          curve([[xo,.55],[xo,tip]],"#f5eafa"),
        ];
        if(real) {
          const fraction=(xi-.44)/(actualImage-.44);
          paths.push(curve([[xo,tip],[.44,tip],[xi,tip+(objectHeight+imageOffset)*fraction]],"#80ebd7"),
            curve([[xo,tip],[.44,.55],[xi,.55+imageOffset*fraction]],"#b2d8ff"));
        } else {
          paths.push(curve([[xo,tip],[.44,tip],[.94,tip+.5*objectHeight*145/f]],"#ffb78d"),
            curve([[xo,tip],[.44,.55],[.94,.55+.5*objectHeight*145/x.a]],"#b2d8ff"));
        }
        return result([[real&&band(b,...l.screen),"Skutečný obraz musí vzniknout ve vzdálenosti plátna."],[real&&band(mag,...l.magnify),"Uprav zvětšení spolu s polohou obrazu."]],
          real?"Na plátně hledáme skutečný převrácený obraz.":"Při a ≤ f se paprsky za spojkou nesejdou v konečné kladné vzdálenosti.",
          [["Obrazová vzdálenost",real?u(b,"cm",2):"Bez skutečného obrazu"],["Zvětšení",real?u(mag,"×",2):"—"]],
          trace(paths,[point(.44,.15,"Čočka"),point(screen,.96,"Plátno"),point(xo,tip,"Předmět")]));
      },
    },
    {
      lab: 33, display: "Spektrální detektiv", action: "Zobrazit spektrum",
      caption: "Body na stínítku jsou místa dopadu po ohybu. V posledním úkolu se musí podařit odlišit dvě známé barvy.",
      hint: "Mřížková podmínka je d sin θ = mλ. Rozteč d odpovídá převrácené hodnotě hustoty vrypů. Na stínítku ve vzdálenosti L leží maximum v x = L tan θ.",
      levels: [
        { title:"Neznámá zelená čára", brief:"Ze změřené polohy čáry odvoď vlnovou délku zdroje a řád maxima.", distance:50, lines:600, target:[16.4,17.1] },
        { title:"Červený otisk", brief:"V druhém měření je jiná mřížka a vzdálenější stínítko. Urči vlnovou délku z polohy stopy.", distance:110, lines:420, target:[30,30.9] },
        { title:"Dvě barvy vedle sebe", brief:"Vyber mřížku a řád, které oddělí 450 nm a 625 nm alespoň o 10 cm. Obě stopy se musí vejít do 40 cm od středu.", distance:45, compare:true },
      ],
      data: (l) => [["Vzdálenost stínítka",u(l.distance,"cm")],["Hustota mřížky",l.compare?"Volitelná":u(l.lines,"vrypů/mm")],["Poloha čáry",l.compare?"Dvě stopy do 40 cm":l.target.join(" až ").replaceAll(".",",")+" cm"]],
      controls: (l) => [
        l.compare?select("lines","Mřížka",["300","600","900"].map((n)=>[n,n+" vrypů/mm"])):range("lambda","Vlnová délka zdroje",420,680,5,565,"nm"),
        select("order","Řád maxima",[["1","První"],["2","Druhý"]]),
      ],
      evaluate(l,x) {
        const n=l.lines||Number(x.lines), m=Number(x.order);
        const a=landing(l.compare?450:x.lambda,n,m,l.distance);
        const b=l.compare?landing(625,n,m,l.distance):a;
        const separation=b-a;
        const fmt = (z)=>Number.isFinite(z)?u(z,"cm",2):"Řád nevzniká";
        const height=(z)=>.77-Math.min(60,z)/100;
        const paths=[curve([[.11,.77],[.37,.77],[.9,.77]],"#c9d7e7",[5,6]),curve([[.37,.16],[.37,.94]],"#a0b7bc"),curve([[.9,.15],[.9,.94]],"#a0b7bc")];
        if(Number.isFinite(a)) paths.push(curve([[.11,.77],[.37,.77],[.9,height(a)]],l.compare?"#95bcff":"#80ebd7"));
        if(l.compare&&Number.isFinite(b)) paths.push(curve([[.37,.77],[.9,height(b)]],"#ffa891"));
        return result([[l.compare ? separation>=10&&b<=40 : band(a,...l.target),
          l.compare?"Pohlídej vzdálenost obou stop i šířku stínítka.":"Zkus jinou vlnovou délku nebo jiný řád."]],
          "Vyšší řád i delší vlnová délka při stejné mřížce posouvají maximum dál od středu.",
          l.compare?[["Poloha modré",fmt(a)],["Poloha červené",fmt(b)],["Rozestup",fmt(separation)]]:[["Poloha čáry",fmt(a)],["Zdroj",u(x.lambda,"nm")]],
          trace(paths,[point(.37,.2,"Mřížka"),point(.86,.2,"Stínítko"),point(.13,.77,l.compare?"Dva zdroje":"Zdroj")]));
      },
    },
    {
      lab: 34, display: "Polarizační servis", action: "Změřit prošlé světlo",
      caption: "Přístroj porovnává prošlý podíl signálu a odlesku. Třetí úkol ukazuje průchod dvěma otočenými filtry za sebou.",
      hint: "Malusův zákon je I = I₀ cos²(Δφ). Při dalším filtru se průchod počítá z nového směru polarizace. Ztráty z obou filtrů se násobí.",
      levels: [
        { title:"Čitelný displej", brief:"Ponech alespoň 90 % signálu z displeje, přitom propusť nejvýše 15 % odlesku.", screen:90, glare:0, min:.9, max:.15 },
        { title:"Odlesk na mokré silnici", brief:"Směry polarizace už nejsou kolmé. Najdi kompromis, kdy zůstane nejméně 60 % signálu a nejvýše 17 % odlesku.", screen:55, glare:0, min:.6, max:.17 },
        { title:"Třetí filtr", brief:"Mezi zkřížené osy 0° a 90° vlož otočný filtr. Za posledním filtrem potřebuješ 22 až 26 % vstupní intenzity.", middle:true },
      ],
      data: (l) => l.middle ? [["Krajní osy","0° a 90°"],["Cíl za posledním filtrem","22 až 26 %"]] : [["Polarizace signálu",u(l.screen,"°")],["Polarizace odlesku",u(l.glare,"°")],["Propuštěný signál nejméně",u(l.min*100,"%")],["Odlesk nejvýše",u(l.max*100,"%")]],
      controls: () => [range("angle","Natočení filtru",0,180,1,30,"°")],
      evaluate(l,x) {
        if(l.middle){
          const first=cosine2(x.angle), final=first*cosine2(90-x.angle);
          return result([[band(final,.22,.26),"Zkus osu zhruba mezi oběma krajními osami."]],
            "Vložený filtr změní směr polarizace, takže přes závěrečnou osu něco projde.",
            [["Za vloženým filtrem",u(first*100,"%",2)],["Za závěrečným filtrem",u(final*100,"%",2)]],
            [gauge("Vstup",100,"%",100),gauge("Za vloženým filtrem",first*100,"%",100),gauge("Za závěrečným filtrem",final*100,"%",100)]);
        }
        const signal=cosine2(l.screen-x.angle), glare=cosine2(l.glare-x.angle);
        return result([[signal>=l.min,"Signál je příliš slabý."],[glare<=l.max,"Odlesk stále ruší obraz."]],
          "Při téže poloze filtru má každý ze dvou vstupních směrů jiný úhel vůči jeho ose.",
          [["Prošel signál",u(signal*100,"%",2)],["Prošel odlesk",u(glare*100,"%",2)]],
          [gauge("Užitečný signál",signal*100,"%",100),gauge("Nežádoucí odlesk",glare*100,"%",100)]);
      },
    },
    {
      lab: 35, display: "Fotoelektrická brána", action: "Osvítit fotokatodu",
      caption: "Energetický přehled porovnává energii fotonu, výstupní práci a energii nejrychlejších elektronů.",
      hint: "Energie fotonu v eV je přibližně 1240/λ v nm. Elektron vystoupí až nad výstupní prací W. Jeho největší kinetická energie je Eγ−W a zastaví ji napětí o stejné číselné hodnotě ve voltech.",
      levels: [
        { title:"Odemknout světlem", brief:"Najdi zdroj, který uvolní elektrony, a nastav napětí, které je právě zastaví.", work:2.2, target:[.38,.56], light:[380,660] },
        { title:"Povrch s větší výstupní prací", brief:"Zvol kratší vlnovou délku, aby elektrony vznikly a splnily nižší předepsanou energii.", work:2.8, target:[.19,.27], light:[380,660] },
        { title:"Delší vlny, citlivější povrch", brief:"Tentokrát musí zdroj ležet v pásmu 580 až 640 nm. Nastav ho společně se závěrným napětím.", work:1.75, target:[.19,.36], light:[580,640] },
      ],
      data: (l) => [["Výstupní práce",u(l.work,"eV",2)],["Cílová energie elektronů",l.target.join(" až ").replaceAll(".",",")+" eV"],["Vlnová délka",l.light.join(" až ")+" nm"]],
      controls: () => [range("lambda","Vlnová délka",380,660,5,530,"nm"),range("voltage","Závěrné napětí",0,1.3,.05,.35,"V",2)],
      evaluate(l,x) {
        const photon=1239.84/x.lambda, kinetic=photon-l.work, emitted=kinetic>0;
        const stop=emitted&&x.voltage>=kinetic&&x.voltage-kinetic<=.13;
        return result([[band(x.lambda,...l.light),"Zdroj je mimo požadované pásmo vlnových délek."],[emitted&&band(kinetic,...l.target),"Změň energii fotonu volbou vlnové délky."],[stop,"Nastav napětí nejvýše o 0,13 V nad mezí zastavení."]],
          emitted?"Přebytek energie fotonu po odečtení výstupní práce se projeví jako největší kinetická energie elektronu.":"Foton nedodal dost energie na uvolnění elektronu.",
          [["Energie fotonu",u(photon,"eV",3)],["Energie elektronů",emitted?u(kinetic,"eV",3):"Bez emise"],["Mezní závěrné napětí",emitted?u(kinetic,"V",3):"—"]],
          [gauge("Foton",photon,"eV",3.4),gauge("Výstupní práce",l.work,"eV",3.4),gauge("Kinetická energie elektronů",Math.max(0,kinetic),"eV",3.4)]);
      },
    },
  ];
  mount(games, "optika.png");
})();
