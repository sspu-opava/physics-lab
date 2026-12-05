# APP 06 – Teplotní kompas a fázový teploměr 2.0

**Od absolutní nuly k nitru hvězd** — Virtuální fyzikální laboratoř.

## Nasazení
Rozbalte obsah ZIP přímo do `physics-lab/00/APP06-teplotni-kompas-a-fazovy-teplomer/` (případně do složky, kde je nyní tato lekce). `index.html` je kompletní výuková stránka, `aplikace.html` samostatná aplikace. Zachovány jsou relativní odkazy na portál, kapitolu, LAB16, LAB18, LAB43 a APP07. Otevření místních HTML souborů nevyžaduje server, npm ani internet; externí vzdělávací odkazy internet potřebují. Žádné cookies, úložiště, protokoly ani odesílání dat. Vstupy ovládají výhradně výukové modely.

## Revize a provedené úpravy
- Původní logaritmický posuvník mapoval 1 mK na 0 K a přepnutí lineární osy ořezávalo skutečnou teplotu na 6500 K. Nyní je nula samostatná, změna měřítka nemění stav; hodnoty mimo osu jsou označeny. Rozsah vstupu: 0 K nebo 1e-9–2e8 K; osa log 1e-3–2e8 K, lineární 0–6500 K.
- Převody K, °C, °F, °R a energetického měřítka kBT vycházejí z jediného stavu; validace celého vstupu a explicitní hlášení chyb. Převody se potvrdí Enterem nebo opuštěním pole. Teplotní milníky jsou označeny jako nejbližší, ne jako skutečný fázový stav.
- Původní pevné hranice plazmatu odstraněny. Tabulka 5 látek při 1 atm používá orientační body tání a varu a koexistenci v jejich blízkosti. Nad bodem varu již netvrdí konkrétní stupeň ionizace.
- Nový fázový diagram vody: 250–700 K, 100 Pa–100 MPa. Saturační křivka SR1-86, tání a sublimace ledu Ih R14-08. Inverzní výpočet teploty tání/varu bisekcí. Tlak v Pa je absolutní. Hranice se zobrazují s numerickou tolerancí. Oblasti grafu jsou barevně aproximovány; křivky jsou vypočítány. Čárkované hranice SC označují kritické parametry, nikoli diskontinuitu vlastností. Vysokotlaké fáze ledu, metastabilní stavy, směsi, reálné rychlosti přeměn a podíly fází nejsou modelovány. Bod varu na kritickém bodě je limit saturační křivky.
- Planckova křivka Bλ při 0 K je nulová a maximum neurčené. Dynamická logaritmická osa zahrnuje maxima a viditelné pásmo. Dvě křivky mohou mít společnou nebo individuální normalizaci. Samostatně vyčíslený tok σT⁴ a čistý tok šedého povrchu v izotermickém černém okolí εσ(T⁴−Tokolí⁴). Nejde o kompletní model termokamery, spektrální emisivity ani skutečného hvězdného plazmatu. Původní nepřesná RGB aproximace barvy není v této verzi součástí výpočtu.
- Roztažnost: původní `parseFloat(...) || 40` chybně nahradila 0 °C. Nyní jsou nuly platné, neplatná čísla blokují výpočet. Osm původních materiálů, oddělené počáteční délky a objemy, výukové intervaly obou teplot, porovnání materiálů. Koeficienty převzaty orientačně, nejde o inženýrské normové hodnoty. U vody při 0–40 °C je V1/V0 = rho0/rho1; polynom UNESCO EOS-80. Při výpočtu je hmotnost konstantní. Zobrazené zvětšení změny je skutečný použitý grafický faktor.
- Nová kinetická laboratoř: Maxwellovo rozdělení rychlosti ideálního plynu; nejpravděpodobnější, střední velikost a RMS rychlost, energie kBT a 3/2 kBT. Pět druhů částic, čistě klasický nerelativistický model, nikoli předpověď reálného skupenství.
- Nová stránka: osm výukových témat, 14 předvoleb, osm praktických souvislostí, osm externích zdrojů, lokální SVG grafy a CSS. Bez Tailwind CDN, Google Fonts, KaTeX či iframe. Původní vertikální kapilárový teploměr nahrazen vodorovnou teplotní osou a nativním posuvníkem pro lepší mobilní ovládání.

## Odborné zdroje
- IAPWS SR1-86: https://iapws.org/technical-guidance/release/Supp-sat
- IAPWS R14-08: https://iapws.org/technical-guidance/release/MeltSub
- IAPWS kritické parametry: https://iapws.org/technical-guidance/release/crits
- NCAR přepis saturační rovnice: https://www.eol.ucar.edu/data-software/conventions-and-standards/water-vapor-pressure-formulations
- Ověření koeficientů tání a sublimace: https://iapws.readthedocs.io/en/latest/_modules/iapws/_iapws.html
- OpenStax: https://openstax.org/books/college-physics-2e/pages/13-2-thermal-expansion-of-solids-and-liquids
- OpenStax: https://openstax.org/books/university-physics-volume-2/pages/2-2-pressure-temperature-and-rms-speed
- OpenStax: https://openstax.org/books/university-physics-volume-3/pages/6-1-blackbody-radiation
- Polynom hustoty: https://www.hydrocouple.org/FVQual/d1/dc0/fvq_hydro_ref_ch6_equation_of_state.html

## Testování
`node test-model.js`: 30 numerických kontrol úspěšně (převody, nula, Wien, Stefan, body varu a tání, sublimace, fázové hranice, anomálie vody, ochlazování, RMS). Syntaxe JS ověřena Node.js. Obě stránky v Chromium s vloženým CSS a JS: všech 14 scénářů, explicitní 0 K, 1 mK, zachování vysoké teploty při přepnutí měřítka, neplatný vstup, ochlazení k 0 °C, trojný bod, 16násobek toku, pět pracovišť při šířkách 390 a 1440 px, bez horizontálního přetečení a JS výjimek. Přímé file:// blokoval testovací prohlížeč. Nasazení v úplném repozitáři a všechny odkazy nebyly samostatně otestovány. Testy nejsou důkazem úplné správnosti všech možných kombinací.

## Návrhy dalšího vývoje (neimplementováno)
1. Mikroskopický simulátor částic s animací a statistickým histogramem.
2. Virtuální termokamera s pásmovou spektrální citlivostí a odrazy okolí.
3. Fázové diagramy CO₂ a dusíku včetně trojných a kritických bodů.
4. Bimetal, teplotní napětí a dilatační spára v omezené konstrukci.
5. Tepelná rovnováha a Newtonův zákon ochlazování s časovou animací.
6. Barevnost černého tělesa výpočtem CIE XYZ a sRGB z viditelné části spektra (s vysvětlením chromatičnosti a jasu).
7. Model teplotních čidel: termočlánek, Pt100, NTC a IR senzor.
