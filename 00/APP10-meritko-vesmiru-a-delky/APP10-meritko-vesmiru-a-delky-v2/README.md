# APP 10 – Měřítko vesmíru a komparátor délek 2.0

## Instalace
Rozbalte soubory do `physics-lab/00/APP10-meritko-vesmiru-a-delky/`. Nahraďte původní `index.html` a `aplikace.html`; přidejte lokální CSS a JS. Obě stránky jsou samostatné a používají stejné jádro. `index.html` má aplikaci přímo v dokumentu, nikoli iframe. Nejsou potřeba CDN, npm, backend ani přístup k síti (kromě externích odkazů). Žádný žákovský protokol, ukládání dat ani analytika. Vstupy slouží pouze k nastavování simulací.

## Revize
- Původní katalog obsahoval 27 položek, nikoli 28, jak uváděl komentář. Odstraněn účinný průřez neutrina (plocha, nikoli délka) a neurčitá hranice velikosti kvarku. Přidán Měsíc, vlnová délka zeleného světla, světelný rok, vzdálenosti k Proximě Centauri a Andromedě. Celkem 30 referencí s označením typu délky.
- Planckova délka je teoretická škála, nikoli doložená granularita prostoru. Proton: 2× rms nábojový poloměr CODATA 2022; atom vodíku: 2× Bohrův poloměr. Odstraněna kresba elektronu obíhajícího na klasické dráze; původní kresby ponechány jako výslovně schematické ilustrace, nikoli geometrické modely.
- Opraven popis E. coli, vzdálenosti Země–Měsíc, AU, Neptunovy dráhy, Oortova oblaku a kosmologického horizontu. Neurčujeme univerzální dominantní sílu jen z velikosti. Frekvence a energie fotonu při λ = d jsou hypotetické vztahy, ne vlastnosti zobrazované součásti. Původní katalogové hodnoty jsou především orientační; všechny biologické a astronomické rozměry nebyly nezávisle ověřeny.
- Logaritmický rozsah 10^-35 až 10^27 m je 62 řádů; jeho střed je 10^-4 m. Posuvník, klávesy, Ctrl+kolečko, tažení myší, automatická cesta, zastavení, klikací body, vyhledávání bez diakritiky a filtry. Ilustrace nejbližšího objektu se mění diskrétně; spojitý je exponent a pruh skutečné délky, nikoli původní překrývající se kresby. Na dotykovém zařízení se ovládá posuvníkem. 
- Komparátor X/Y pracuje s kladnými délkami v rozsahu atlasu, explicitní chybou a bez tichého nahrazování nulou. Výpočet plochy a objemu jen na vyžádání za předpokladu podobnosti. Modelová délka Y je volitelná. Lineární graf záměrně nezvětšuje subpixelové délky. Formální časy d/v nejsou reálné cestovní časy; kosmologické vzdálenosti nelze převádět na dobu letu světla prostým d/c.
- Převodník: všechny 24 předpony SI (a metr), Planckova délka, angström, astronomické jednotky a vybrané anglosaské jednotky. AU je přesná, světelný rok vychází z juliánského roku a přesného c, parsek = 648000/π AU. Změna vstupní jednotky zachovává délku; nula je povolena v převodníku, nikoli na logaritmické ose. Podporována desetinná čárka a vědecký zápis. Výstupy zaokrouhlené pro výuku.
- Nový model Sluneční soustavy: jednotný faktor pro průměry i vzdálenosti, zvlášť skutečná mezera mezi povrchy Země a Měsíce. Dvě kresby mají různé měřítko výřezu, uvnitř každé je měřítko společné. Modelové velikosti, nikoli efemeridy nebo úplný model soustavy.
- Nová laboratoř optiky a digitálního vzorkování: Rayleighovo kritérium 0,61 λ/NA a orientační vzorkovací mez 2× pixel v rovině objektu; nejde o simulaci difrakčního obrazce ani přesný model přenosové funkce. NA>1 vyžaduje imerzní prostředí. Detekce není rozlišení.
- Výuková stránka: osm principů, pět pracovišť, 15 předvoleb, osm praktických souvislostí, osm externích odkazů a původní odkazy na LAB42 a LAB44. 

## Soubory
- index.html: výuková stránka
- aplikace.html: samostatná aplikace a předvolby
- style.css: lokální responzivní styl
- data.js: katalog
- model.js: převody a výpočetní jádro
- art.js: upravené původní schematické ilustrace
- lab.js: interakce, grafy a vizualizace
- build.py: volitelný generátor HTML (Python 3)
- test-model.js: `node test-model.js`
- test-browser.py: `python test-browser.py` (Playwright, Chromium; cesta /usr/bin/chromium, upravte podle OS; náhledy zapisuje do /mnt/data v testovacím prostředí)

## Testy a omezení
28 numerických kontrol v Node.js. Obě stránky v Chromium při šířkách 1440 a 390 px: všech 15 předvoleb, výběr všech 30 položek, vyhledávání, filtrace, neplatný vstup, změna jednotky při zachování hodnoty a kontrola horizontálního přetečení. Testy bez JS výjimek. Prohlížečové testy používají vložené CSS a skripty; produkční nasazení, přímé otevírání místních souborů, plynulost automatického posuvu, tažení a všechny externí odkazy nebyly samostatně ověřeny. Většina hodnot katalogu je typická nebo orientační, nikoli měření s nejistotou. Katalog není náhradou efemerid ani odborných databází.

## Další vývoj (není implementován)
- Simulátor difrakce a Airyho disků, skutečný obraz dvou bodů se vzorkováním.
- Interaktivní konstruktér modelů a map s exportem měřítka.
- Kosmologická laboratoř: komovující vzdálenost, doba pohledu do minulosti a rudý posuv s definovaným modelem ΛCDM.
- Porovnání ploch, objemů, hmotností a měřítkových zákonů pro reálné objekty s explicitní hustotou a geometrií.
- Přesnější katalog s individuálními zdroji, rozmezími a nejistotami.
