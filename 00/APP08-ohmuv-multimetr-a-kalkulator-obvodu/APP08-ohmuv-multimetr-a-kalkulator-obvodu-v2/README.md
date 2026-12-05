# APP 08 – Ohmův multimetr a kalkulátor obvodů 2.0

**Neviditelná cesta elektronů** · Virtuální fyzikální laboratoř

## Nasazení
Rozbalte soubory do `physics-lab/00/APP08-ohmuv-multimetr-a-kalkulator-obvodu/`. Nahraďte původní `index.html` a `aplikace.html` a přidejte místní CSS a JS. Před nasazením zálohujte původní verzi. Výuková stránka zahrnuje tutéž aplikaci přímo v HTML, samostatné pracoviště je v `aplikace.html`. Pro běh není nutný backend, npm, CDN ani přístup k mikrofonu. `build.py` je volitelný generátor obou stránek, `node test-model.js` spustí numerické testy (Node.js je potřeba pouze pro testy).

## Revize originálu
- Původní `uTerminal = closed ? U : 0` nesprávně anulovalo napětí zdroje při otevřeném spínači. Nově se řeší potenciály uzlů a napětí zdroje i spínače samostatně.
- Původní `closed = ... && !state.fuseBlown` přeruší při závadě multimetru celý obvod. Nově pojistka otevírá pouze proudovou cestu multimetru; voltmetr zůstává funkční.
- Původní ochrana reagovala pouze na `U_total` a vždy bez výpočtu poruchového proudu. Nově je proud vypočítán pro každou kombinaci uzlů nebo vloženou větev. Modelová pojistka se přeruší při |I| > 10 A. Paralelní připojení A je i pod mezí označeno jako chybné.
- Vstupní odpor voltmetru 10 MΩ a bočník ampérmetru 0,01 Ω nyní skutečně vstupují do uzlové analýzy. Polarita měření se respektuje.
- Rozpojený spínač není bezpečné odpojení napájení. Měření odporu a kontinuity je v hlavním obvodu zablokováno; slouží k němu oddělené virtuální pracoviště. Zvuk pouze na explicitní žádost.
- Přepnutí režimu, zdířky, měřicích bodů nebo topologie odpojí modelový multimetr. Uživatel jej musí připojit explicitně. Nesprávná kombinace režimu a zdířky se fyzikálně nesimuluje. Stav pojistky zůstává při scénářích zachován; lze jej resetovat po odpojení přístroje.
- Ohmův kalkulátor místo automatické historie posledních dvou změn používá explicitní dvojici veličin. Změna jednotky nemění fyzikální hodnotu. Neplatné a nejednoznačné kombinace se nepočítají. U=0, R>0 je správně I=P=0.
- Převod hodnot do obvodu zachovává číslo nebo odmítne hodnotu mimo rozsah; původní omezení na 10–1000 Ω odstraněno. Přenos z dekodéru mění pouze R₁ (a odpojí přístroj); kalkulátor výslovně nastaví jednoduchý obvod.
- Barevný kód doplněn o násobitele šedá 10⁸, bílá 10⁹ a přesný zpětný převod. Přechod mezi čtyřmi a pěti pásy zachová hodnotu, pokud ji lze přesně vyjádřit. E12/E24 se kontrolují nezávisle na toleranci. Použit běžný výběr tolerancí dle tabulky Vishay, bez speciálních kódů.
- Odstraněny protokoly, formuláře pro výsledky, vyhodnocování odpovědí a iframe. 8 principů, 6 pracovišť, 15 předvoleb a 8 praktických témat.

## Výpočetní model a omezení
Čtyři pevné topologie, ideální vodiče a lineární kladné rezistory. Uzlová analýza využívá sloučení uzlů ideálními vodiči a Gaussovu eliminaci. Nejde o univerzální SPICE řešič. Rozsah zdroje 0–24 V, odpor zátěže 0,1 Ω–1 GΩ; vnitřní odpor 0 nebo 0,01–100 Ω. Zjednodušená okamžitá pojistka nemodeluje tepelný děj, vypínací schopnost, ochrany ani poškození součástek. Model měření nepopisuje všechny chyby reálného přístroje. Proudové čárky mají stejnou schematickou rychlost a nejsou modelem driftu. Překročení jmenovitého příkonu je pouze indikace, nemění odpor a nesimuluje teplotu. V pracovně zdroje je R v rozsahu 0,1–1000 Ω; graf P a U má dvě osy. Při nulovém napětí není skutečný poměr výkonů definován, indikátor R/(R+r) představuje konstrukční poměr.

Původní otočný volič, analogová ručka a bargraf byly nahrazeny explicitními ovládacími prvky a číselným LCD. Sondy a měřicí místa se volí v seznamech, nikoli tažením kabelů. U ohmmetru je práh kontinuity modelový. Není simulováno měření odporu v obvodu pod napětím ani nesprávné připojení kabelu do zdířky; uživatel dostane varování. Jde výhradně o virtuální demonstraci, nikoli návod pro práci na elektrickém zařízení.

## Ověření
`node test-model.js`: 60 kontrol, včetně Kirchhoffova zákona, bilance výkonů, děliče zatíženého voltmetrem, otevřeného spínače, bočníku, pojistky, všech šesti dvojic Ohmova kalkulátoru, kódů rezistorů a reálného zdroje.
Chromium (Playwright): obě stránky, 15 scénářů, rozvržení 1440 a 390 px, otočení polarity, přerušení a reset pojistky, funkční napěťový režim po přerušení, změna jednotek, převod 4/5 pásů. Z důvodu blokované navigace byly prostředky při testu vloženy přímo do HTML. Nasazení na GitHub Pages, akustický výstup a plynulost animace mimo režim omezeného pohybu nebyly ověřeny.

## Zdroje
- OpenStax University Physics 2: 9.4 Ohm's Law, 10.4 Electrical Measuring Instruments, 10 Summary.
- PhET Circuit Construction Kit: DC.
- Vishay Resistor Color Code Calculator a tabulka `https://www.vishay.com/docs/49411/resistor_color_code_calculator.pdf`.

## Návrhy dalšího vývoje (neimplementováno)
1. Volný editor schémat s uzlovou analýzou a kontrolou plovoucích uzlů, odpojených větví a ideálních zkratů.
2. RC laboratoř: nabíjení, vybíjení, časová konstanta a časový graf.
3. Nelineární prvky: dioda, LED, žárovka, pracovní bod a zatěžovací přímka.
4. Rezistorový návrhář: preferované řady E24/E96, výběr hodnoty a výkonu, Monte Carlo tolerance.
5. Wheatstoneův můstek: citlivost, rovnováha, odporové snímače.
6. Virtuální multimetr s tažením kabelů, konkrétními přístrojovými rozsahy a simulovanými nejistotami.
