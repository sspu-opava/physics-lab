# APP 01 – Pod tlakem. Od hlubin ke kosmu.

## Nasazení
Rozbalte všechny čtyři soubory `index.html`, `aplikace.html`, `style.css`, `simulator.js` do složky `00/APP01-tlak-v-atmosfere-a-kapalinach/` repozitáře physics-lab. Nahraďte původní dva HTML soubory. Odkazy na nadřazený portál a navazující lekce zachovávají původní relativní adresy. Otevření `index.html` spustí výukovou stránku, `aplikace.html` pouze simulátor. Není zapotřebí npm, CDN, iframe ani backend. Internet je potřebný pouze při návštěvě externích odkazů. Součástí je volitelný `build.py`, který znovu vytvoří obě HTML stránky ze stejné šablony; pro běh webu není potřebný.

## Revize
- Odstraněny předpovědi do formuláře, záznamy měření, závěry, hodnocení, export zápisů a závislost na assistant.js.
- Nový úvod s vlastními SVG schématy, devět spustitelných scénářů, šest praktických souvislostí, orientační atlas tlaků a šest externích zdrojů.
- Simulátor má výškový profil, přesné nastavení a posuvník, logaritmický tlakoměr, graf s přepínatelnou osou, referenční polohu B, společnou stupnici sloupců, odvozené veličiny a nezávislý převodník osmi jednotek. Vstupy slouží pouze k nastavení modelu, nezapisují údaje žáků.
- Nahrazen nekonzistentní model atmosféry: vrstvy do cca 86 km s průběžně vypočtenými hraničními tlaky a geopotenciální výškou; nad 86 km orientační interpolace. Gravitace mimo Zemi mění pouze hypotetickou kapalinu a sloupce.
- Fyzická výška rtuti se nyní počítá z hustoty a g, konvenční mmHg z převodního faktoru. Referenční tlak je vždy 1 atm; síla na jednu stranu plochy je odlišena od výslednice při rozdílu tlaků.
- Korelace nasyceného tlaku vody IAPWS, s ošetřením trojného a kritického bodu. Extrémní oceánské tlaky jsou aproximací konstantní hustoty. Teplota kapaliny se neodhaduje bez odpovídajícího modelu.

## Kontrola
Kontrola syntaxe Node.js a funkční zkouška v Chromium pomocí vloženého HTML s lokálními CSS/JS (přímá navigace na file:// a localhost byla v testovacím prostředí zablokována). Ověřeny scénáře, výpočet 10 a 20 m sladké vody, Everest, 100 km, extrémní tlak, gravitace, nezávislý převodník, srovnání A/B, samostatný simulátor a šířka na desktopu 1440 px a mobilu 390 px bez horizontálního přetečení. Není ověřeno nasazení do kompletního repozitáře ani v dalších prohlížečích.
