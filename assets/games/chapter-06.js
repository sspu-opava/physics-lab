(() => {
  const { rad, unit: u, range, select, band, gauge, plot, trace, curve, point, result, mount } = PhysicsChallenges;
  const resistors = ["20","30","40","60","80","100"];
  const batteries = { small:[12,.4], medium:[18,.9], large:[24,1.5] };
  const lineOptions = { heavy:[.35,18], medium:[.65,12], light:[1.05,8] };
  const circuitDrawing = (series, a, b, voltage) => series
    ? trace([curve([[.11,.75],[.11,.23],[.88,.23],[.88,.75],[.11,.75]],"#96daee")],
      [point(.11,.75,u(voltage,"V")),point(.34,.23,"R₁ " + u(a,"Ω")),point(.67,.23,"R₂ " + u(b,"Ω"))])
    : trace([curve([[.11,.8],[.11,.28],[.88,.28],[.88,.8],[.11,.8]],"#96daee"),curve([[.11,.54],[.88,.54]],"#ffce8f")],
      [point(.11,.8,u(voltage,"V")),point(.48,.28,"R₁ " + u(a,"Ω")),point(.48,.54,"R₂ " + u(b,"Ω"))]);
  const games = [
    {
      lab: 26, display: "Mapa elektrického pole", action: "Změřit výsledné pole",
      caption: "Náboje leží na jedné ose. Barevné úsečky od středu ukazují příspěvky obou nábojů a výsledný směr pole.",
      hint: "E = kq/(εᵣr²). V bodě uprostřed míří příspěvek kladného levého náboje doprava a kladného pravého náboje doleva. Záporný náboj orientaci obrátí.",
      levels: [
        { title:"Nulová zóna", brief:"Nastav pravou elektrodu tak, aby u čidla téměř zmizelo elektrické pole.", charge:4, distance:8, perm:1, target:[-160,160] },
        { title:"Pole v izolační kapalině", brief:"V prostředí s větší permitivitou vytvoř u senzoru předepsané pole směrem doleva.", charge:-3, distance:7, perm:2.4, target:[-2200,-1600] },
        { title:"Směrování nástřiku", brief:"Zařiď, aby výsledné pole v kontrolním místě mířilo doprava a zůstalo v pracovním rozsahu.", charge:2, distance:8, perm:1, target:[2000,2700] },
      ],
      data: (l) => [["Levý náboj",u(l.charge,"nC")], ["Vzdálenost vlevo",u(l.distance,"cm")], ["Relativní permitivita",u(l.perm,"")], ["Cíl · vpravo kladně",l.target.join(" až ") + " V/m"]],
      controls: () => [range("charge","Pravý náboj", -6,6,.5,2,"nC"),range("distance","Vzdálenost pravého náboje od čidla",5,15,1,9,"cm")],
      evaluate(l,x) {
        const k = 8.988 / l.perm;
        const left = k * l.charge / (l.distance / 100) ** 2;
        const right = -k * x.charge / (x.distance / 100) ** 2;
        const e = left + right;
        const scale = Math.max(7500, Math.abs(left), Math.abs(right), Math.abs(e)) / .35;
        const line = (f, y, color) => curve([[.5,y],[.5+f/scale,y]],color);
        const posLeft = .5 - l.distance / 38, posRight = .5 + x.distance / 38;
        return result([[band(e,...l.target),"Posuň elektrodu nebo uprav znaménko a velikost náboje."]],
          "V kontrolním bodě se směrové příspěvky sečetly na " + u(e,"V/m",0) + ".",
          [["Levý příspěvek",u(left,"V/m",0)], ["Pravý příspěvek",u(right,"V/m",0)], ["Výsledné pole",u(e,"V/m",0)]],
          trace([curve([[.08,.33],[.92,.33]],"#ddeef267"),line(left,.52,"#8deed7"),line(right,.65,"#ffc587"),line(e,.81,"#d9befd")],
            [point(posLeft,.33,u(l.charge,"nC")),point(.5,.33,"Čidlo"),point(posRight,.33,u(x.charge,"nC")),
              point(.5+e/scale,.81,"Výslednice","#d9befd")]));
      },
    },
    {
      lab: 27, display: "Servisní panel", action: "Zapojit obvod",
      caption: "Schéma ukazuje sériovou smyčku nebo dvě paralelní větve. Napětí na R₂ a celkový proud uvidíš jako odečty.",
      hint: "Sérií teče tentýž proud a napětí se dělí. V paralelních větvích je stejné napětí a proudy se sčítají. Použij U = RI a P = UI.",
      levels: [
        { title:"Dvě stejně teplá sedadla", brief:"Rozděl dvanáct voltů téměř napůl. Celkový proud musí být kolem 0,20 A.", voltage:12, current:[.18,.22], target:[5.6,6.4], cap:4 },
        { title:"Každá větev zvlášť", brief:"Na R₂ musí být celé napětí zdroje, ale jeho výkon nesmí překročit 3,8 W. Hlídej i celkový proud.", voltage:12, current:[.48,.62], target:[11.9,12.1], cap:3.8 },
        { title:"Tři volty pro senzor", brief:"Připrav výstupní napětí u R₂, které odpovídá senzoru, a omez proud v obvodu.", voltage:9, current:[.05,.2], target:[2.85,3.15], cap:1 },
      ],
      data: (l) => [["Napětí zdroje",u(l.voltage,"V")], ["Proud",l.current.join(" až ").replaceAll(".",",") + " A"], ["Napětí na R₂",l.target.join(" až ").replaceAll(".",",") + " V"], ["Mez výkonu R₂",u(l.cap,"W")]],
      controls: () => [
        select("topology","Zapojení",[["s","Sériově"],["p","Paralelně"]]),
        select("r1","Rezistor R₁",resistors.map((n)=>[n,n+" Ω"])),
        select("r2","Rezistor R₂",resistors.map((n)=>[n,n+" Ω"])),
      ],
      evaluate(l,x) {
        const series = x.topology === "s", a=Number(x.r1), b=Number(x.r2);
        const r = series ? a+b : a*b/(a+b), i = l.voltage/r;
        const voltage = series ? i*b : l.voltage, p2 = voltage**2/b;
        return result([[band(i,...l.current),"Celkový proud nesedí."],[band(voltage,...l.target),"Uprav napětí na R₂."],[p2<=l.cap,"Druhý rezistor má nadlimitní výkon."]],
          "Výsledný odpor je " + u(r,"Ω",2) + ". U sériového zapojení se výkon rozděluje podle odporů, v paralelním podle proudů větví.",
          [["Celkový proud",u(i,"A",3)],["Napětí na R₂",u(voltage,"V",2)],["Výkon R₂",u(p2,"W",2)]],circuitDrawing(series,a,b,l.voltage));
      },
    },
    {
      lab: 28, display: "Diagnostika zdroje", action: "Připojit zátěž",
      caption: "Porovnej napětí na svorkách, užitečný výkon a ztrátu uvnitř baterie. Model používá stálé parametry zdroje.",
      hint: "Zdroj naprázdno má napětí U₀. Se zátěží R a vnitřním odporem r teče I = U₀/(R+r). Na svorkách je IR, výkon do zátěže I²R a ztráta uvnitř I²r.",
      levels: [
        { title:"Světla v terénu", brief:"Napájej nízkonapěťové světlo správným výkonem a ponech baterii dostatečně účinnou.", volts:[10.8,12.2], power:[25,32], time:30, energy:17, efficiency:.85 },
        { title:"Citlivá elektronika", brief:"Připojený přístroj potřebuje 15 až 17 V a vyhrazený výkon. Ověř pokles napětí pod zátěží.", volts:[15,17], power:[38,45], time:30, energy:25, efficiency:.87 },
        { title:"Nouzový provoz", brief:"Nižší příkon prodlouží výdrž, ale přístroj vyžaduje minimální výkon. Najdi rovnováhu na padesát minut.", volts:[20,23], power:[45,55], time:50, energy:44, efficiency:.84 },
      ],
      data: (l) => [["Napětí zátěže",l.volts.join(" až ").replaceAll(".",",")+" V"], ["Výkon zátěže",l.power.join(" až ")+" W"], ["Nejnižší účinnost",u(l.efficiency*100,"%")], ["Energie na " + l.time + " min",u(l.energy,"Wh")]],
      controls: () => [
        select("battery","Baterie · U₀ a r",[["small","12 V · 0,4 Ω"],["medium","18 V · 0,9 Ω"],["large","24 V · 1,5 Ω"]]),
        range("load","Odpor zátěže",1,20,.5,5,"Ω"),
      ],
      evaluate(l,x) {
        const [u0,r]=batteries[x.battery], i=u0/(r+x.load), voltage=i*x.load, p=i**2*x.load, leak=i**2*r, eta=x.load/(r+x.load);
        const energy=(p+leak)*l.time/60;
        return result([[band(voltage,...l.volts),"Napětí na svorkách nevyhovuje."],[band(p,...l.power),"Výkon zátěže je mimo pásmo."],
          [eta>=l.efficiency,"Zdroj má malou účinnost."],[energy<=l.energy,"Odběr včetně vnitřních ztrát je nad rozpočtem."]],
          "Na vnitřním odporu se mění " + u(leak,"W",2) + " v teplo.",
          [["Svorkové napětí",u(voltage,"V",2)],["Užitečný výkon",u(p,"W",2)],["Účinnost",u(eta*100,"%")],["Odběr energie ze zdroje",u(energy,"Wh",2)]],
          [gauge("Napětí na svorkách",voltage,"V",24),gauge("Výkon zátěže",p,"W",Math.max(60,p)),gauge("Vnitřní tepelná ztráta",leak,"W",Math.max(60,p,leak))]);
      },
    },
    {
      lab: 29, display: "Magnetická zkušebna", action: "Zapnout zkušební proud",
      caption: "V prvním úkolu odečítáš pole cívky. V dalších úkolech se mění síla na vodič, její znaménko označuje směr.",
      hint: "Ve zjednodušeném modelu dlouhé vzduchové cívky je B = μ₀NI/ℓ. Na přímý vodič v poli působí síla F = BIL sin α, obrácení proudu obrátí její směr.",
      levels: [
        { title:"Vzduchová cívka", brief:"Nastav proud a počet závitů pro předepsané pole uvnitř cívky.", coil:true,length:.12,target:[6,7] },
        { title:"Vodič na váze", brief:"Vytvoř ve zkušebním poli sílu nahoru. Natoč vodič a uprav proud, aby se vešel do rozsahu.", b:.22,length:.12,target:[60,66] },
        { title:"Obrátit směr", brief:"Ve druhém poli potřebujeme opačnou sílu. Záporné znaménko proudu označuje opačný směr zapojení.", b:.35,length:.10,target:[-73,-60],reverse:true },
      ],
      data: (l) => l.coil ? [["Délka cívky",u(l.length,"m",2)],["Cílové pole",l.target.join(" až ")+" mT"]] :
        [["Pole",u(l.b,"T",2)],["Délka vodiče v poli",u(l.length,"m",2)],["Cílová síla",l.target.join(" až ")+" mN"]],
      controls: (l) => [
        range("current","Proud",l.reverse?-3:.2,l.coil?2.4:3,.1,l.reverse?-1:1.2,"A"),
        l.coil ? select("turns","Závity",["150","250","350","450"].map((n)=>[n,n])) : range("angle","Úhel vodiče vůči poli",15,90,5,45,"°"),
      ],
      evaluate(l,x) {
        const magnitude = l.coil ? 4*Math.PI*1e-4*Number(x.turns)*x.current/l.length : l.b*x.current*l.length*Math.sin(rad(x.angle))*1000;
        const units=l.coil?"mT":"mN";
        const label=l.coil?"Pole v cívce":"Síla na vodič";
        return result([[band(magnitude,...l.target),l.coil?"Změň proud nebo počet závitů.":"Změň velikost či směr proudu nebo úhel vodiče."]],
          l.coil?"V modelu se pole mění úměrně počtu závitů i proudu.":"Kolmý vodič dává největší sílu, rovnoběžný vodič nulovou.",
          [[label,u(magnitude,units,2)]],[gauge(label,magnitude,units,l.coil?12:110),gauge("Podepsaný proud",x.current,"A",3)]);
      },
    },
    {
      lab: 30, display: "Indukční stanice", action: "Ověřit vybraný návrh",
      caption: "Přístroj v úkolech přechází od indukce v cívce k transformaci a ztrátám ve vedení.",
      hint: "Indukované napětí v průměru má velikost N·|ΔΦ|/Δt. Ideální transformátor má U₂/U₁ = N₂/N₁. Pro přenos výkonu platí I ≈ P/U a ztráta vedení je I²R.",
      levels: [
        { title:"Impuls v cívce", brief:"Při dané změně toku vyrob impuls mezi 10 a 13 V. Můžeš měnit závity i dobu změny.", mode:"coil" },
        { title:"Napájení přístroje", brief:"Ze zdroje 24 V napájej přístroj napětím 10,5 až 13 V. Potřebuje nejméně 7 W při proudu do 1 A.", mode:"transform" },
        { title:"Přenos přes zahradu", brief:"Přenes předepsaný výkon s úbytkem nejvýše 0,9 W. Hlídá se limit 108 V i cena vodiče do 13 bodů.", mode:"line" },
      ],
      data: (l) => l.mode==="coil" ? [["Změna toku na závit","1,5 mWb"],["Cíl","10 až 13 V"]] : l.mode==="transform" ?
        [["Primární vinutí","200 závitů · 24 V"],["Výstupní napětí","10,5 až 13 V"],["Min. výkon při I ≤ 1 A","7 W"]] :
        [["Primární vinutí","120 závitů · 36 V"],["Přenášený výkon","120 W"],["Mez napětí a ztráty","108 V · 0,9 W"]],
      controls: (l) => l.mode==="coil" ? [
        range("turns","Počet závitů",100,500,50,250,""),range("time","Čas změny toku",20,100,5,60,"ms"),
      ] : [
        select("turns","Závity sekundáru",(l.mode==="transform"?["40","60","80","100","120","160"]:["240","300","360","420"]).map((n)=>[n,n])),
        l.mode==="transform"?select("load","Odpor přístroje",["6","12","16","24","32"].map((n)=>[n,n+" Ω"])):
          select("line","Vodič · odpor a cena",[["heavy","0,35 Ω · 18 bodů"],["medium","0,65 Ω · 12 bodů"],["light","1,05 Ω · 8 bodů"]]),
      ],
      evaluate(l,x) {
        if(l.mode==="coil"){
          const emf = 1.5*x.turns/x.time;
          return result([[band(emf,10,13),"Uprav závity nebo dobu změny toku."]],"Pomalejší změna stejného toku dává menší napětí.",
            [["Střední napětí impulsu",u(emf,"V",2)]],plot([(t)=>t<=.55?emf:0],[0,Math.max(16,emf*1.1)],"Doba zkoušky →","Napětí (V)"));
        }
        if(l.mode==="transform"){
          const v=24*Number(x.turns)/200, i=v/Number(x.load), p=v*i;
          return result([[band(v,10.5,13),"Napětí změň poměrem závitů."],[p>=7&&i<=1,"Zvol jinou zátěž kvůli proudu nebo výkonu."]],
            "Ideální transformátor nastavuje napětí poměrem závitů. Zátěž určí proud.",
            [["Sekundární napětí",u(v,"V",2)],["Proud",u(i,"A",2)],["Výkon",u(p,"W",2)]],
            plot([(t)=>v*Math.sqrt(2)*Math.sin(4*Math.PI*t),(t)=>24*Math.sqrt(2)*Math.sin(4*Math.PI*t)],[-36,36],"Dvě periody →","Napětí (V)"));
        }
        const [r,price]=lineOptions[x.line], v=36*Number(x.turns)/120, i=120/v, leak=i*i*r;
        return result([[v<=108,"Napětí je nad danou mezí."],[price<=13,"Vodič je nad rozpočtem."],[leak<=.9,"Ztráty přesáhly cíl."]],
          "Při vyšším napětí teče pro stejný výkon menší proud. Výpočet zanedbává vliv úbytku na pracovní proud.",
          [["Napětí přenosu",u(v,"V")],["Proud vedením",u(i,"A",2)],["Ztráta",u(leak,"W",3)],["Cena vodiče",u(price,"bodů")]],
          [gauge("Napětí přenosu",v,"V",135),gauge("Ztráta ve vedení",leak,"W",2.5),gauge("Cena vodiče",price,"bodů",20)]);
      },
    },
  ];
  mount(games, "elektrina.png");
})();
