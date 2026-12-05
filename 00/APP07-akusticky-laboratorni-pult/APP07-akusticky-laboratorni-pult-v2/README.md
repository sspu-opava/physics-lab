# APP 07 – Akustický laboratorní pult 2.0

## Nasazení
Rozbalte obsah do `00/APP07-akusticky-laboratorni-pult/` v původním projektu. `index.html` je výuková stránka, `aplikace.html` samostatná aplikace. Obě sdílejí lokální `style.css`, `model.js`, `lab.js`. Bez CDN, npm, backendu, mikrofonu, ukládání či odesílání dat. `build.py` je volitelný generátor HTML. `node test-model.js` spustí 26 numerických kontrol.

## Revize
- Původní graf FFT byl teoretický a uměle pulzoval. Nové zobrazení odděluje ideální časový průběh, relativní harmonické a skutečné frekvenční údaje AnalyserNode. FFT s N=32768, rozlišení fs/N; šířka okna i skutečná rozlišovací schopnost závisí na vzorkování a okénkové funkci. Digitální RMS je vztažen k amplitudě 1, není kalibrovaný SPL.
- Rázy: původní pevný počet period neodpovídal nastavení f1, f2. Nová obálka sqrt(1+r²+2r cos(2πΔft))/(1+r), fyzikální časová osa v sekundách; detail signálu zvlášť. Pro nulový rozdíl nebo nulovou amplitudu druhého tónu nevznikají rázy.
- Podélné vlnění: tlak je úměrný zápornému gradientu výchylky. Zvolená rychlost a frekvence určují počet period ve fyzické délce výřezu. Schematický pohyb částic není molekulární dynamika; jedna zobrazená perioda trvá 2 sekundy bez ohledu na skutečnou frekvenci. Ocelová tyč (5100 m/s) je oddělena od objemové vlny (5960 m/s). Rychlosti jsou orientační, vzduch využívá teplotní korekci.
- Frekvence modelu 0,1 Hz až 10 MHz; povolený výstup 20–12000 Hz a pod Nyquistovou mezí. Mimo rozsah se žádná náhradní frekvence nepřehrává. Klávesy pouze vybírají tón. Výstup se spouští vědomě, max. 10 s, s digitálním maximem amplitudy 0,12 a nízkým výchozím nastavením 0,012. Změny modulů, parametrů a skrytí stránky zastaví zvuk. Fyzickou hladinu nelze zaručit; nejprve snížit hlasitost zařízení. Digitální omezení není ochranný kalibrovaný limiter.
- Hladina intenzity a hladina efektivního akustického tlaku mají nezávislé vstupy. Referenční hodnoty 1e-12 W/m² a 20 µPa. Sčítání nekoherentních zdrojů a geometrický pokles ve volném poli. Žádné doporučení bezpečné doby expozice ani vazba na hlasitost.
- Nové moduly: rezonance otevřené a jednostranně uzavřené trubice (bez korekce konců), jednorozměrný Dopplerův jev v klidném vzduchu. Přehrává se sinus modelové frekvence, ne realistický zvuk nástroje či projíždějícího vozidla.
- Referenční ladič ukazuje odchylku generovaného tónu od rovnoměrného temperování; 24 tónových tlačítek C4–B5 v chromatickém pořadí, nikoli polyfonní klavír. A4 432/440/442 Hz. Anglické názvy (B = H).
- 15 demonstračních předvoleb, osm výukových bloků a osm praktických souvislostí, šest externích odkazů, zachovaná navigace na navazující lekce. Žádné žákovské formuláře.

## Kontrola
26 numerických kontrol úspěšně. Chromium: obě stránky, 390/1440 px, 15 předvoleb, validace frekvence, bez JS výjimek a vodorovného přetečení. Digitální výstup při 440 Hz v headless Chromium: fs 44100 Hz, N 32768, Δf 1,346 Hz, RMS přibližně −41,4 dBFS při výchozí amplitudě. Ověřeno zastavení tlačítkem a odmítnutí 3 MHz. Při testu bylo CSS a JS vloženo do HTML, nešlo o test nasazení na GitHub Pages; skutečný akustický výstup, hlasitost, automatický časovač po 10 s a jiné prohlížeče nebyly samostatně ověřeny.

## Další rozvoj (neimplementováno)
1. Mikrofonní ladička s detekcí základní frekvence (lokální zpracování, explicitní souhlas, bez záznamu).
2. Interaktivní Fourierův syntetizér s amplitudami a fázemi harmonických.
3. Akustická místnost: ozvěna, dozvuk, impulzní odezva, absorpce.
4. Sonar: doba letu a odraz na rozhraní.
5. Vzorkování a aliasing: srovnání vzorkovací frekvence, kvantování a FFT.
6. Interference v prostoru a směrovost dvojice zdrojů.

## Zdroje
Viz sekce Další studium: OpenStax (mechanika zvuku a rovnice), MDN (Web Audio API), PhET. Odkazy nejsou závislosti aplikace.
