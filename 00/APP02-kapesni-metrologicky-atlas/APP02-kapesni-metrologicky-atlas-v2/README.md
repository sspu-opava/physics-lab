# APP 02 – Kapesní metrologický atlas 2.0

## Nasazení
Rozbalte soubory do stávající složky `00/APP02-kapesni-metrologicky-atlas/` a nahraďte původní `index.html` a `aplikace.html`. Přidejte `style.css` a `atlas.js`. Stránky používají společné lokální CSS a JavaScript, bez CDN, iframe, backendu, analytiky, ukládání žákovských dat a závislostí npm. Odkazy na nadřazený portál a související lekce předpokládají původní adresářovou strukturu.

## Revize a změny
- Původní pracovní list je nahrazen pěti tematickými částmi: principy, atlas, demonstrační scénáře, praktické souvislosti a zdroje. Odstraněny předpovědi, měřicí tabulky, závěry k vyplnění, testové formuláře a mechanismus exportu zápisů.
- Zachován kruhový diagram SI, katalog 20 konstant, obousměrný převodník, jednotková kružnice, předpony a kalkulačka. Diagram lze ovládat také tlačítky; katalog podporuje vyhledávání bez diakritiky a počítá výsledky.
- Doplněny délka, plocha, objem, čas a teplota (celkem 12 kategorií); teplota využívá afinní převody, odmítá hodnoty pod absolutní nulou. Torr a konvenční mmHg jsou oddělené; Mach je pouze orientační při 20 °C. Jednotka u/Da odpovídá CODATA 2022.
- Aktualizovány experimentální konstanty z CODATA 2018 na 2022 (epsilon0, mu0, hmotnosti elektronu, protonu, neutronu, atomová hmotnostní konstanta, Bohrův poloměr). U odvozených přesných konstant je odlišeno zaokrouhlení zobrazené hodnoty. Katalog není kompletní CODATA databáze.
- Nahrazeno `new Function` parserem s omezenou gramatikou a povolenými konstantami a funkcemi. Podporuje závorky, + − * / ^, vědecký zápis a desetinnou čárku; trigonometrické funkce používají radiány. Výsledky nejsou rozměrově kontrolovány. Uživatel určuje jednotku podle vzorce.
- Opraveny přibližné popisy, zpracování neplatných vstupů, pozice kurzoru při vkládání konstant a rozlišování násobků π od přibližných úhlů. Převody nepropagují nejistoty a používají IEEE 754 double; nejsou určeny pro kalibraci.
- 12 scénářů spouští předvolby přímo v nástrojích. Šest praktických témat a šest externích odkazů na BIPM, NIST, ČMI a NASA/JPL.

## Kontrola
Syntaxe atlas.js ověřena Node.js. V Chromium byly stránky testovány s lokálním CSS a JS vloženými do HTML, protože prostředí blokuje file://. Ověřeno: 20 konstant, hledání bez diakritiky, všech 12 demonstračních předvoleb, převod 72 km/h na 20 m/s, 68 °F na 20 °C, odmítnutí neplatného čísla a teploty pod nulou K, mocniny a matematické funkce, odmítnutí nepovolených symbolů a dělení nulou. Zobrazení bez horizontálního přetečení při 1440 a 390 px. Nasazení v úplném repozitáři a kopírování do systémové schránky nebyly ověřeny.

## Referenční zdroje
- https://www.bipm.org/en/measurement-units/
- https://www.bipm.org/en/measurement-units/si-prefixes
- https://physics.nist.gov/cuu/Constants/
- https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors
- https://cmi.gov.cz/node/1233
- https://www.jpl.nasa.gov/missions/mars-climate-orbiter/
