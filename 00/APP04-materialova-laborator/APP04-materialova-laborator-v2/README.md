# APP 04 – Materiálová laboratoř 2.0

Rozbalte soubory do `00/APP04-materialova-laborator/` v původním projektu. `index.html` je výuková stránka, `aplikace.html` samostatná aplikace. Všechny výpočty a vizualizace jsou lokální, bez CDN, iframe, ukládání dat a formulářů žáků. Odkazy na nadřazený portál a lekce předpokládají původní strukturu repozitáře.

## Revize
- Původní změna jednotek znovu interpretovala číslo a měnila fyzikální množství. Nově zachovává hodnotu při změně jednotky v rámci režimu hmotnosti nebo objemu.
- Vztlakový integrátor a kresba používaly odlišné normalizované velikosti kostky. Nově animace pouze interpoluje k vypočtené rovnováze, kresba respektuje poměr rozměrů a ponořeného objemu, síly mají společné měřítko. Doplněna reakce dna a neutrální vztlak. Kapalné a plynné vzorky nejsou simulovány jako pevné bloky. Model dutého plavidla nezahrnuje stabilitu a zaplavení.
- V původním kalorimetru se při ochlazování řadily kroky od nejnižší teploty k nejvyšší; nula v cílové teplotě se změnila na 100 °C kvůli `|| 100`. Nový entalpický model používá skutečné pořadí procesu, znaménko Q a explicitní fázi na hranici přeměny. Křivka je T(|Q|), směr toku popisuje text. Výkon odběru při chlazení je idealizován.
- Dřevo, beton, olej, sklo a další směsi nemají obecné jediné teploty tání a varu. Odstraněny nepodložené přeměny, CO₂ a helium nejsou modelovány jako běžné třífázové látky. U vody model zahrnuje tání i var, u vybraných čistých kovů tání, ostatní mají omezený rozsah ohřevu bez přeměny. Konstantní c i latentní tepla jsou aproximace. Železo je odděleno od oceli, rtuť zařazena mezi kapaliny, benzín označen jako směs, EPS nemá přidělen index lomu kompaktního polymeru. Optické a tepelné údaje jsou orientační, nikoli nově kompletně verifikovaná databáze.
- Nový katalog 26 položek, vyhledávání bez diakritiky, porovnání A/B, měrný objem, objemová tepelná kapacita, lineární i logaritmický žebříček. Teplota tání pouze pro vybrané látky, index lomu orientační.
- Dvanáct předvoleb, šest bloků principů, osm praktických souvislostí, šest externích zdrojů. Bez zápisů, měření žáků a hodnocení.

## Zdroje
OpenStax (referenční tabulky, Archimédův zákon, měrná tepelná kapacita a skupenské teplo), USGS (hustota vody), NIST Chemistry WebBook (CO₂). Přímé odkazy v lekci. Většina hodnot katalogu je převzata z původního souboru, u každé je výslovně uveden orientační charakter.

## Ověření
Node.js: ohřev ledu -20 až 120 °C = 3094,4 kJ, opačný děj = -3094,4 kJ, správné pořadí přeměn, tání při 0 °C = 334 kJ, var při 100 °C = 2260 kJ, ohřev vody 20–100 °C = 334,72 kJ, nulová změna tepla, neutrální vztlak, dub a reakce dna. Chromium: obě HTML stránky po inline vložení lokálního CSS/JS (file:// je blokováno testovacím prostředím), všechny předvolby, zachování objemu při změně jednotky, záporný vstup, hledání, řazení a mobilní šířka 390 px ve všech záložkách. Bez chyb JS. Testy provedeny v režimu sníženého pohybu; plynulá animace časově netestována. Nasazení v úplném repozitáři neověřeno.

## Další vývoj
Kalorimetr mísení se ztrátami; fázový diagram p–T s ověřenými daty; vedení tepla a izolace; stabilita plavidel a balast; měření hustoty nepravidelného tělesa; materiálová databáze s citací a rozsahem hodnot u každého údaje.
