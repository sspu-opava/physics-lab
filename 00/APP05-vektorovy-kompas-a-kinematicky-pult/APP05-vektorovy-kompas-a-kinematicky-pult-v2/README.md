# APP 05 – Vektorový kompas a kinematický pult 2.0

## Instalace
Zkopírujte soubory do stávající složky `00/APP05-vektorovy-kompas-a-kinematicky-pult/`. `index.html` je výuková stránka, `aplikace.html` samostatná aplikace. Obě používají `style.css`, `model.js`, `lab.js`. Nevyžadují CDN, npm ani backend. Vstupy ovládají simulace, žádná data se neukládají. Portálové odkazy předpokládají původní adresářovou strukturu.

## Revize
- Nulový vektor nemá určený směr ani úhel k jinému vektoru. Při polárním zadávání lze ponechat zamýšlený úhel i při r=0, avšak výsledek má neurčený směr. Malé hodnoty zaokrouhlujeme bez záporné nuly.
- Automatické měřítko zahrnuje mezivýsledky i výslednici, při tažení se nemění. Kartézské a polární vstupy, třetí vektor, sčítání, odčítání, násobení skalárem, skalární a vektorový součin; volitelná polární mřížka a přichycení.
- Samostatný model řeky: vektorový součet, snos, doba přeplutí a kurz bez snosu pouze při rychlosti člunu vyšší než rychlost proudu. Animace je nejvýše 120 s, analytické výsledky nejsou tímto omezením dotčeny.
- Na svahu oddělené μs a μk, kontrola μk ≤ μs, rozjezd z klidu, analytická poloha a rychlost. Čas a délka jsou fyzikální; šipky používají společné měřítko. Při dosažení konce pohyb ukončen, náraz a následné síly nejsou modelovány. Délka animace nejvýše 120 s.
- Kinematika: x, Δx, dráha, znaménková rychlost a její velikost; přesný obrat, průměrná rychlost a dráha / čas. Grafy s osami, kurzorem a znaménkovými plochami v(t). Rovnoměrný pohyb odpovídá a=0.
- Úhly včetně záporných a víceotáčkových, nedefinovaný tangens, pohyb po kružnici s nulovou či kladnou frekvencí. Číselné zadávání počátečního úhlu nahrazuje tažení na původní jednotkové kružnici; goniometrie se vztahuje k aktuálnímu úhlu. Šipky rychlosti a zrychlení jsou samostatně normalizované.
- Osm výukových bloků, 13 demonstračních scénářů, osm praktických souvislostí, šest externích odkazů a odkazy na původní související lekce.

## Testy a omezení
Node: ověřeny vektorové operace včetně nulového vektoru, obrat a dráha, tření, říční snos, nemožný kurz bez snosu, dostředivé zrychlení. Chromium: obě HTML stránky, 13 předvoleb na každé, neplatný součinitel tření, animace svahu, kurz bez snosu, tangens při 450°, šířky 390/1440 px, bez zachycených chyb JS. Testovací prostředí blokovalo lokální HTTP; testy provedeno vložením lokálního CSS/JS do HTML. Nasazení v úplném repozitáři a externí odkazy nebyly end-to-end ověřeny. Vektory a grafy jsou výukové vizualizace, ne numerický model hydrodynamiky. Tažení vektoru nebylo samostatně automatizovaně testováno.

## Náměty na další verzi
1. Šikmý vrh se stopou, rozkladem rychlosti, výškou a doletem (bez odporu i s odporem).
2. Dva pohybující se objekty a relativní soustava; úloha předjíždění nebo setkání.
3. Kinematický editor po časových úsecích: rozjezd, jízda, brzdění, zastavení.
4. Simulace větru a dronu s navigačním azimutem.
5. Vazba na programování: vektorová normalizace, delta time, integrace pohybu, souřadnice obrazovky.
6. Porovnání dvou svahů nebo pohybů se společným měřítkem, případně měření ze snímků videa bez sběru osobních údajů.
