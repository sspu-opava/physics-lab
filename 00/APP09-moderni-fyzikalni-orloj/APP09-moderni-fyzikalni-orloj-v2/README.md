# APP 09 — Moderní fyzikální orloj 2.0

**Jedna planeta. Mnoho časů.**

## Nasazení

Rozbalte obsah ZIP přímo do `physics-lab/00/APP09-moderni-fyzikalni-orloj/`.
`index.html` je výuková stránka, `aplikace.html` samostatný orloj. Obě stránky načítají `app.css`, `lesson.css` a `orloj.js` ze stejné složky. Není zapotřebí npm, backend, CDN ani přístup k internetu (kromě externích studijních odkazů). Navigace na portál předpokládá původní strukturu repozitáře. Původní soubor s dlouhým názvem byl pro kompatibilitu s odkazem lekce nahrazen názvem `aplikace.html`.

## Co je zachováno

Původní Canvas glóbus s přibližnými konturami kontinentů, projekce zeměpisných bodů, otáčení tažením, výběr města nebo bodu, astronomické prstence, analogové ručičky, kalendáře, ovládání rychlosti simulace, časová osa, lunární a roční údaje. Vizuální koncepce úvodní stránky odpovídá předcházejícím přepracovaným lekcím. Orloj je vložen přímo do obou stránek, nikoli do iframe.

## Provedené opravy

- Občanský čas a posun jsou odvozeny ze stejných částí data získaných přes `Intl.DateTimeFormat` (IANA, 1970–2100, podle dostupné databáze prohlížeče). Praha a Opava jsou samostatná města; přidány Tromsø, Káthmándú a Kiritimati, celkem 14 lokalit. Mimo období nebo při výběru libovolného bodu se výslovně označuje modelový posun; poloha na glóbu neurčuje správní časové pásmo.
- Živý čas zařízení a simulace jsou oddělené. Datum skoku je vždy UTC, ruční skok a předvolba pozastaví simulaci. Rychlost 1× pokračuje od zvoleného času; Teď přepne na hodiny zařízení. Zadání neplatného data se odmítne. Rok 0 označuje 1 př. n. l. Posun o měsíc nebo rok omezí neexistující den na poslední den cílového měsíce. ±1 den znamená přesně ±24 hodin UTC, nikoli změnu občanského dne v pásmu s DST.
- Jednotný místní den (proleptický gregoriánský kalendář) slouží pro převody na juliánský, mayský a francouzský kalendář; JD reprezentuje společný okamžik. Islámský převod je tabulkový (`islamic-civil`), nikoli pozorovací. Hebrejský a čínský převod se deleguje na `Intl`/ICU v rozsahu 1900–2100; nepodporované převody se neodhadují. Hranice dne těchto kalendářů se mohou lišit od občanské půlnoci. Mayská korelace GMT = 584283, před epochou se dlouhý počet nevyhodnocuje. Francouzský republikánský kalendář používá šestý doplňkový den v letech III, VII, XI a omezení na 22. 9. 1792 až 31. 12. 1805 (neřeší krátkou obnovu v roce 1871).
- Rovnice času je odvozena z rozdílu střední ekliptikální délky a rektascenze Slunce. Prstenec dne a noci je konzistentně v pravém slunečním čase. Občanský soumrak se vymezuje výškou Slunce −6°, ne pevným intervalem. Polární den a noc mají mezní délky 24 h a 0 h; záporná polední výška se již neomezuje na nulu. Denní/noční označení měst vychází z geometrické sluneční výšky, nikoli z občanské hodiny.
- Fáze a osvětlení jsou konzistentní s průměrnou lunací 29,530588853 dne. Nákres měsíčního disku používá odpovídající geometrický terminátor. Doplněna samostatná geometrie osvětlené poloviny Měsíce při oběhu a posuny o čtvrtinu nebo celý modelový cyklus.
- Doplněn graf výšky Slunce v závislosti na pravém slunečním čase. Je použit pevný okamžitý parametr deklinace pro celý den. Nové scénáře pro polární den/noc, obě polokoule a oba slunovraty.
- Osa časových měřítek je logaritmická, popisky odpovídají polohám exponentů. Planckův čas je přirozená škála, ne dokázaná nejmenší jednotka času. Sekunda používá současnou definici SI. Součin c·t je světelná vzdálenost ve vakuu bez kosmologické expanze. Předvolby Planckova času, 24 hodin a přibližného stáří vesmíru.
- Výpočet se v pozastaveném stavu zbytečně neopakuje; při běhu je vykreslování omezeno. Při výběru města respektuje omezený pohyb. Datum se neobnovuje během zadávání. Přidány přístupné popisky časových vstupů a zaměření ovládacích prvků, responzivní rozložení.
- Výuková část: 8 fyzikálních principů, 15 scénářů s vysvětlením, 8 praktických souvislostí, 7 externích zdrojů, navazující lekce. Žádné žákovské formuláře, záznamy, hodnocení či úložiště. Číselné vstupy slouží jen nastavení modelu.

## Omezení

Jde o výukový orloj, nikoli efemeridový software. Sluneční model s konstantním sklonem osy a aproximací oběžné dráhy je určen pro názorné studium zejména v letech 1900–2100; vzdálené epochy jsou ilustrativní. Fáze Měsíce vychází z průměrného synodického cyklu a referenčního okamžiku novu, nikoli z numerické efemeridy. Skutečné okamžiky fází mohou být odlišné. Nezobrazuje místní výšku Měsíce, libraci, jeho skutečnou orientaci na obloze ani zatmění. Délka dne používá geometrický střed Slunce na obzoru, bez refrakce, výšky pozorovatele a reliéfu. Občanský soumrak je modelován geometricky. Projekce glóbu je schematická; náklon zobrazení není přesná prostorová vizualizace osy vůči rovině ekliptiky. Prstenec zvěrokruhu představuje 30° úseky ekliptiky, nikoli skutečné hranice souhvězdí. GMST je přibližný (UTC místo UT1); JD je vypočtený z časové reprezentace JavaScriptu bez přestupných sekund. Historické milníky mimo jednoznačná gregoriánská data jsou symbolické. Budoucí pravidla občanského času závisí na databázi prohlížeče a mohou se změnit. Hodiny zařízení nejsou ověřeny proti časovému serveru. Omezování kroku animace brání skokům při neaktivní kartě, takže simulace nemusí přesně dohánět uplynulý reálný čas.

## Ověření

`node --check orloj.js` bez syntaktických chyb. `test-browser.py` (volitelný test vyžaduje Python, Playwright a Chromium na uvedené cestě) provedl 27 výpočetních kontrol včetně pražského letního času, půlnoci v Tokiu, čtvrthodinového pásma, datové hranice, roku 0, přestupných let, JD, GMST, polárních jevů, fází Měsíce, juliánského, francouzského a mayského převodu. Všech 15 scénářů bylo spuštěno v `index.html` i `aplikace.html` při šířkách 1440 a 390 px, dále ověřeny posun data, simulace 1×, neplatné datum, volba Tokia, čtvrtina lunace a Planckův čas. Bez zachycených výjimek JavaScriptu a bez vodorovného přetečení. Testy proběhly s vloženými lokálními CSS/JS (přímé file:// blokuje testovací prostředí), s preferencí omezeného pohybu. Interaktivní tažení glóbu, všechny historické epochy, prohlížeče mimo Chromium, přesnost astronomických efemerid a produkční nasazení nebyly nezávisle testovány. Externí odkazy nebyly všechny otevřeny jednotlivě.

## Zdroje a další vývoj

- USNO: https://aa.usno.navy.mil/faq/sun_approx a https://aa.usno.navy.mil/faq/GAST
- NOAA: https://www.gml.noaa.gov/grad/solcalc/azel.html
- IANA: https://www.iana.org/time-zones/tz-link
- BIPM: https://www.bipm.org/en/si-base-units/second
- Francouzský Senát: https://www.senat.fr/connaitre-le-senat/lhistoire-du-senat/dossiers-dhistoire/le-senat-conservateur/tableau-de-concordance-entre-les-calendriers-republicain-et-gregorien.html

Perspektivní rozšíření (nejsou implementována): lokální planetárium s azimutem a výškou Slunce/Měsíce, přesné efemeridy, model zatmění včetně sklonu dráhy, roční analema, samostatný panel přestupných roků a kalendářních algoritmů, laboratorní simulace GPS/relativity, analýza letního času a časových zón pro databázové aplikace.
