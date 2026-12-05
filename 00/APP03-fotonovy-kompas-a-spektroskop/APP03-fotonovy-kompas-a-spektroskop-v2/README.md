# APP 03 – Fotonový kompas a spektroskop 2.0

Rozbalte čtyři soubory do složky `00/APP03-fotonovy-kompas-a-spektroskop/`. Otevřete `index.html` (výuková stránka) nebo `aplikace.html` (samostatný přístroj). CSS a JS jsou lokální, není zapotřebí npm ani backend. Relativní odkazy na portál předpokládají původní adresářovou strukturu. Žádné žákovské záznamy, formuláře pro protokoly, exporty, analytika ani ukládání do localStorage.

## Revize a provedené opravy
- Předvolba ELF 100 Hz původně ležela mimo rozsah λ ≤ 100 km; nyní rozsah 10⁻¹⁶ až 10⁷ m. Předvolby z frekvencí a energií vypočteny z přesných konstant SI, ne z hrubě zaokrouhlených vlnových délek.
- Směr hlavní stupnice a posuvníku sjednocen; jemný optický posuvník a výběr pásma. 405 nm je fialové viditelné záření, ne UV-A; hranice UV/viditelné oblasti jsou konvenční, mikrovlny jsou rádiové vlny, energie RTG/gama se překrývají.
- Vstupní parser nepřijímá částečně platné řetězce (např. 12abc), hodnoty mimo rozsah nepromítá tiše na mez. Jednotky lze měnit bez změny fyzikálního stavu. Výpočet ve vakuu.
- Odstraněna univerzální hranice ionizace 12,4 eV a binární barevná signalizace bezpečí. Ionizační a biologické účinky jsou odlišné, závisí na látce a expozici.
- Nahrazeny nepodložené procentní hodnoty průchodu konkrétními materiály kvalitativním popisem a obecným modelem I/I₀ = exp(−τ). Nejde o výpočet stínění.
- Vlnové schéma má explicitně volitelný počet period, označení měřítka a zpomaleného času. Animace je vypnutá po načtení.
- Wienova teplota je správně interpretována jako ekvivalentní teplota černého tělesa pro maximum Bλ, nikoli teplota fotonu. Doplněna normalizovaná Planckova křivka.
- Nový spektroskop: čtyři zaokrouhlené Balmerovy čáry, emisní/absorpční zobrazení; šířky a intenzity schematické. Malý rozdíl vzduch/vakuum pro výuku zanedbán.
- Porovnání A/B, zářivý výkon a tok fotonů. Osm výukových bloků, 10 demonstračních scénářů, 8 praktických souvislostí a 7 externích zdrojů.

## Další doporučené rozšíření (není implementováno)
1. Další prvky a ionty s daty NIST ASD, nastavitelná rozlišovací schopnost spektrometru, identifikace neznámého spektra.
2. Fyzikální model spektrálních oken atmosféry s konkrétním atmosférickým profilem a ověřenými daty; závislost na vlhkosti a výšce.
3. Materiálová data pro útlum z XCOM a další odborné databáze; vhodná interpolace s absorpčními hranami a vymezení podmínek platnosti, nikoli bezpečnostní kalkulátor.
4. Model polarizace, rozhraní prostředí (n, v, λ), fotoelektrického jevu a rozdílu mezi monochromatickým a širokopásmovým zdrojem.
5. Absolutní spektrální zář, integrace Planckova spektra a porovnání Bλ/Bν; kombinace spektra s citlivostí oka a detektoru.

## Zdroje
NASA https://science.nasa.gov/ems/01_intro/ ; WHO https://www.who.int/health-topics/ultraviolet-radiation ; NIST ASD https://www.nist.gov/pml/atomic-spectra-database ; NIST vodík https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm ; NIST XCOM https://www.nist.gov/pml/xcom-photon-cross-sections-database ; PhET https://phet.colorado.edu/en/simulations/blackbody-spectrum a https://phet.colorado.edu/en/simulations/photoelectric .

## Kontrola
Kontrola syntaxe JS, numerické testy a Chromium: všech 16 předvoleb, 10 scénářů, neplatný vstup, srovnání energií, 50% transmise, animace, přepnutí emisního/absorpčního spektra; obě stránky, rozměry 1440 a 390 px bez horizontálního přetečení. Přímý přístup k file:// byl blokován politikou testovacího prostředí, test proběhl s vloženým CSS a JS. Integrace s celým portálem nebyla testována.
