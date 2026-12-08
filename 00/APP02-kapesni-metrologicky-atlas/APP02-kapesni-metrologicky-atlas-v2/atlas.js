
    (function () {
      "use strict";

      /* =======================================================================
         1. DATA: 7 ZÁKLADNÍCH JEDNOTEK SI, 7 KONSTANT A ODVOZENÉ JEDNOTKY
         ======================================================================= */
      const SI_BASE_UNITS = [
        {
          id: "s",
          sym: "s",
          name: "Sekunda (čas)",
          constSym: "Δν_Cs",
          constVal: "9 192 631 770 Hz",
          deps: ["dnu_cs"],
          def: "Sekunda je definována pevnou číselnou hodnotou frekvence záření při přechodu mezi dvěma hladinami velmi jemné struktury základního stavu atomu cesia 133: Δν_Cs = 9 192 631 770 Hz."
        },
        {
          id: "m",
          sym: "m",
          name: "Metr (délka)",
          constSym: "c",
          constVal: "299 792 458 m·s⁻¹",
          deps: ["c", "dnu_cs"],
          def: "Metr je dráha, kterou urazí světlo ve vakuu za dobu 1 / 299 792 458 sekundy. Závisí tedy na pevné hodnotě c i na definici sekundy (Δν_Cs)."
        },
        {
          id: "kg",
          sym: "kg",
          name: "Kilogram (hmotnost)",
          constSym: "h",
          constVal: "6,626 070 15 · 10⁻³⁴ J·s",
          deps: ["h", "c", "dnu_cs"],
          def: "Kilogram je definován pevnou hodnotou Planckovy konstanty h = 6,626 070 15 · 10⁻³⁴ kg·m²·s⁻¹, což jej váže k konstantám h, c i Δν_Cs (realizuje se např. Kibbleovými vahami)."
        },
        {
          id: "A",
          sym: "A",
          name: "Ampér (elektrický proud)",
          constSym: "e",
          constVal: "1,602 176 634 · 10⁻¹⁹ C",
          deps: ["e", "dnu_cs"],
          def: "Ampér je definován pevnou hodnotou elementárního náboje e = 1,602 176 634 · 10⁻¹⁹ A·s — odpovídá průtoku 1 / (1,602 176 634 · 10⁻¹⁹) elementárních nábojů za sekundu."
        },
        {
          id: "K",
          sym: "K",
          name: "Kelvin (termodynamická teplota)",
          constSym: "k_B",
          constVal: "1,380 649 · 10⁻²³ J·K⁻¹",
          deps: ["k_b", "h", "c", "dnu_cs"],
          def: "Kelvin je definován pevnou hodnotou Boltzmannovy konstanty k_B = 1,380 649 · 10⁻²³ kg·m²·s⁻²·K⁻¹, která převádí tepelnou energii na teplotu."
        },
        {
          id: "mol",
          sym: "mol",
          name: "Mol (látkové množství)",
          constSym: "N_A",
          constVal: "6,022 140 76 · 10²³ mol⁻¹",
          deps: ["n_a"],
          def: "Jeden mol obsahuje přesně 6,022 140 76 · 10²³ elementárních entit (atomů, molekul, iontů či elektronů) podle pevné Avogadrovy konstanty N_A."
        },
        {
          id: "cd",
          sym: "cd",
          name: "Kandela (svítivost)",
          constSym: "K_cd",
          constVal: "683 lm·W⁻¹",
          deps: ["k_cd", "h", "c", "dnu_cs"],
          def: "Kandela je definována pevnou světelnou účinností monochromatického záření o frekvenci 540 · 10¹² Hz (zelené světlo 555 nm): K_cd = 683 cd·sr·kg⁻¹·m⁻²·s³."
        }
      ];

      const SI_CONST_NODES = [
        { id: "dnu_cs", sym: "Δν_Cs", name: "Cesiová frekvence", val: "9 192 631 770 Hz" },
        { id: "c", sym: "c", name: "Rychlost světla", val: "299 792 458 m/s" },
        { id: "h", sym: "h", name: "Planckova konstanta", val: "6,62607015·10⁻³⁴ J·s" },
        { id: "e", sym: "e", name: "Elementární náboj", val: "1,602176634·10⁻¹⁹ C" },
        { id: "k_b", sym: "k_B", name: "Boltzmannova konst.", val: "1,380649·10⁻²³ J/K" },
        { id: "n_a", sym: "N_A", name: "Avogadrova konst.", val: "6,02214076·10²³ mol⁻¹" },
        { id: "k_cd", sym: "K_cd", name: "Světelná účinnost", val: "683 lm/W" }
      ];

      const DERIVED_UNITS = [
        {sym:"m/s",name:"Rychlost",breakdown:"1 m/s = <strong>1 m · s⁻¹</strong>"},
        {sym:"m²",name:"Plocha",breakdown:"1 m² = <strong>1 m · m</strong>"},
        {sym:"m³",name:"Objem",breakdown:"1 m³ = <strong>1 m · m · m</strong>"},
        { sym: "N", name: "Newton (síla)", breakdown: "1 N = <strong>1 kg · m · s⁻²</strong>" },
        { sym: "J", name: "Joule (energie, práce, teplo)", breakdown: "1 J = 1 N·m = <strong>1 kg · m² · s⁻²</strong>" },
        { sym: "W", name: "Watt (výkon)", breakdown: "1 W = 1 J/s = <strong>1 kg · m² · s⁻³</strong>" },
        { sym: "Pa", name: "Pascal (tlak, napětí)", breakdown: "1 Pa = 1 N/m² = <strong>1 kg · m⁻¹ · s⁻²</strong>" },
        { sym: "V", name: "Volt (elektrické napětí)", breakdown: "1 V = 1 W/A = <strong>1 kg · m² · s⁻³ · A⁻¹</strong>" },
        { sym: "Ω", name: "Ohm (elektrický odpor)", breakdown: "1 Ω = 1 V/A = <strong>1 kg · m² · s⁻³ · A⁻²</strong>" },
        { sym: "C", name: "Coulomb (elektrický náboj)", breakdown: "1 C = <strong>1 A · s</strong>" },
        { sym: "T", name: "Tesla (magnetická indukce)", breakdown: "1 T = 1 Wb/m² = <strong>1 kg · s⁻² · A⁻¹</strong>" },
        { sym: "Hz", name: "Hertz (frekvence)", breakdown: "1 Hz = <strong>1 s⁻¹</strong>" }
      ];

      /* =======================================================================
         2. DATA: 20 FYZIKÁLNÍCH KONSTANT (CODATA)
         ======================================================================= */
      const CONSTANTS_CATALOG = [
        { sym: "c", calcTok: "c", name: "Rychlost světla ve vakuu", cat: "si", valStr: "2,997 924 58 · 10⁸", rawNum: "2.99792458e8", unit: "m·s⁻¹", unc: "přesná hodnota (SI)", desc: "Maximální rychlost šíření informace a elektromagnetického vlnění ve vakuu." },
        { sym: "h", calcTok: "h", name: "Planckova konstanta", cat: "si", valStr: "6,626 070 15 · 10⁻³⁴", rawNum: "6.62607015e-34", unit: "J·s", unc: "přesná hodnota (SI)", desc: "Základní kvantum akce udávající energii fotonu E = h·f." },
        { sym: "ℏ", calcTok: "hbar", name: "Redukovaná Planckova konstanta", cat: "quantum", valStr: "1,054 571 817 · 10⁻³⁴", rawNum: "1.054571817e-34", unit: "J·s", unc: "odvozená přesně; zobrazení zaokrouhleno", desc: "Kvantum momentu hybnosti v Schrödingerově rovnici a relacích neurčitosti." },
        { sym: "e", calcTok: "e", name: "Elementární elektrický náboj", cat: "si", valStr: "1,602 176 634 · 10⁻¹⁹", rawNum: "1.602176634e-19", unit: "C", unc: "přesná hodnota (SI)", desc: "Velikost elektrického náboje protonu; elektron má náboj −e." },
        { sym: "k_B", calcTok: "k_B", name: "Boltzmannova konstanta", cat: "si", valStr: "1,380 649 · 10⁻²³", rawNum: "1.380649e-23", unit: "J·K⁻¹", unc: "přesná hodnota (SI)", desc: "Propojuje střední kinetickou energii částic s termodynamickou teplotou T." },
        { sym: "N_A", calcTok: "N_A", name: "Avogadrova konstanta", cat: "si", valStr: "6,022 140 76 · 10²³", rawNum: "6.02214076e23", unit: "mol⁻¹", unc: "přesná hodnota (SI)", desc: "Počet částic v jednom molu látky." },
        { sym: "Δν_Cs", calcTok: "dnu_cs", name: "Cesiová hyperjemná frekvence", cat: "si", valStr: "9,192 631 770 · 10⁹", rawNum: "9.19263177e9", unit: "Hz", unc: "přesná hodnota (SI)", desc: "Referenční přechod atomu ¹³³Cs definující sekundu v atomových hodinách." },
        { sym: "K_cd", calcTok: "K_cd", name: "Světelná účinnost (540 THz)", cat: "si", valStr: "683", rawNum: "683", unit: "lm·W⁻¹", unc: "přesná hodnota (SI)", desc: "Fotometrický přepočet zářivého výkonu na světelný tok v lumenech." },
        { sym: "G", calcTok: "G", name: "Newtonova gravitační konstanta", cat: "astro", valStr: "6,674 30 · 10⁻¹¹", rawNum: "6.67430e-11", unit: "N·m²·kg⁻²", unc: "±0,000 15 · 10⁻¹¹", desc: "Určuje intenzitu gravitační přitažlivosti mezi hmotnými tělesy." },
        { sym: "ε₀", calcTok: "eps0", name: "Permitivita vakua", cat: "em", valStr: "8,854 187 8188 · 10⁻¹²", rawNum: "8.8541878188e-12", unit: "F·m⁻¹", unc: "±1,4 · 10⁻²¹", desc: "Elektrická konstanta vakua v Coulombově zákoně a Maxwellových rovnicích." },
        { sym: "μ₀", calcTok: "mu0", name: "Permeabilita vakua", cat: "em", valStr: "1,256 637 061 27 · 10⁻⁶", rawNum: "1.25663706127e-6", unit: "N·A⁻²", unc: "±2,0 · 10⁻¹⁶", desc: "Magnetická konstanta vakua; splňuje vztah c = 1 / √(ε₀·μ₀)." },
        { sym: "R", calcTok: "R", name: "Molární plynová konstanta", cat: "thermo", valStr: "8,314 462 618", rawNum: "8.31446261815324", unit: "J·mol⁻¹·K⁻¹", unc: "odvozená přesně; zobrazení zaokrouhleno", desc: "Konstanta ve stavové rovnici ideálního plynu p·V = n·R·T." },
        { sym: "σ", calcTok: "sigma", name: "Stefanova-Boltzmannova konstanta", cat: "thermo", valStr: "5,670 374 419 · 10⁻⁸", rawNum: "5.670374419e-8", unit: "W·m⁻²·K⁻⁴", unc: "odvozená přesně; zobrazení zaokrouhleno", desc: "Udává celkovou intenzitu vyzařování absolutně černého tělesa M = σ·T⁴." },
        { sym: "F", calcTok: "F", name: "Faradayova konstanta", cat: "em", valStr: "96 485,332 12", rawNum: "96485.33212331002", unit: "C·mol⁻¹", unc: "odvozená přesně; zobrazení zaokrouhleno", desc: "Velikost náboje jednoho molu elementárních nábojů." },
        { sym: "m_e", calcTok: "m_e", name: "Klidová hmotnost elektronu", cat: "quantum", valStr: "9,109 383 7139 · 10⁻³¹", rawNum: "9.1093837139e-31", unit: "kg", unc: "±2,8 · 10⁻⁴⁰", desc: "Hmotnost elektronu (ekvivalentní klidová energie 511,0 keV)." },
        { sym: "m_p", calcTok: "m_p", name: "Klidová hmotnost protonu", cat: "quantum", valStr: "1,672 621 925 95 · 10⁻²⁷", rawNum: "1.67262192595e-27", unit: "kg", unc: "±5,2 · 10⁻³⁷", desc: "Hmotnost jádra atomu vodíku (přibližně 1 836× větší než hmotnost elektronu)." },
        { sym: "m_n", calcTok: "m_n", name: "Klidová hmotnost neutronu", cat: "quantum", valStr: "1,674 927 500 56 · 10⁻²⁷", rawNum: "1.67492750056e-27", unit: "kg", unc: "±8,5 · 10⁻³⁷", desc: "Hmotnost elektricky neutrálního nukleonu v atomovém jádře." },
        { sym: "u", calcTok: "u", name: "Atomová hmotnostní konstanta", cat: "quantum", valStr: "1,660 539 068 92 · 10⁻²⁷", rawNum: "1.66053906892e-27", unit: "kg", unc: "±5,2 · 10⁻³⁷", desc: "Definována jako 1/12 hmotnosti klidového atomu uhlíku ¹²C (1 Da)." },
        { sym: "a₀", calcTok: "a0", name: "Bohrův poloměr atomu vodíku", cat: "quantum", valStr: "5,291 772 105 44 · 10⁻¹¹", rawNum: "5.29177210544e-11", unit: "m", unc: "±8,2 · 10⁻²¹", desc: "Nejpravděpodobnější vzdálenost elektronu od jádra v základním stavu vodíku." },
        { sym: "g_n", calcTok: "g_n", name: "Normální tíhové zrychlení", cat: "astro", valStr: "9,806 65", rawNum: "9.80665", unit: "m·s⁻²", unc: "přesná konvenční hodnota", desc: "Standardizované tíhové zrychlení na povrchu Země pro metrologické převody." }
      ];

      /* =======================================================================
         3. DATA: CHYTRÝ PŘEVODNÍK ODVOZENÝCH JEDNOTEK (7 VELIČIN)
         ======================================================================= */
      const CONVERTER_DEFS = {
        speed: {
          baseUnit: "m/s",
          defaultBaseVal: 100 / 3.6, // 100 km/h
          units: [
            { id: "ms", name: "Metr za sekundu (SI)", sym: "m/s", factor: 1 },
            { id: "kmh", name: "Kilometr za hodinu", sym: "km/h", factor: 1 / 3.6 },
            { id: "mph", name: "Míle za hodinu", sym: "mph", factor: 0.44704 },
            { id: "kn", name: "Uzel (námořní / letecký)", sym: "kn", factor: 1852 / 3600 },
            { id: "mach", name: "Mach (orientačně, vzduch 20 °C)", sym: "Ma", factor: 343.0 },
            { id: "c_frac", name: "Zlomek rychlosti světla", sym: "c", factor: 299792458 }
          ],
          analogy: (vMs) => {
            if (vMs < 2) return `Rychlost <strong>${fmtVal(vMs)} m/s</strong> odpovídá klidné lidské chůzi (cca 5 km/h).`;
            if (vMs < 40) return `Rychlost <strong>${fmtVal(vMs * 3.6)} km/h</strong> odpovídá jízdě automobilu nebo sprinterovi na trati.`;
            if (vMs < 350) return `Rychlost <strong>${fmtVal(vMs * 3.6)} km/h</strong> se blíží rychlosti dopravního letadla nebo šíření zvuku ve vzduchu (343 m/s).`;
            if (vMs < 12000) return `Rychlost <strong>${fmtVal(vMs / 1000)} km/s</strong> dosahuje kosmického měřítka (1. kosmická rychlost u Země je 7,91 km/s, úniková 11,19 km/s).`;
            return `Relativistická rychlost <strong>${fmtVal((vMs / 299792458) * 100)} % rychlosti světla</strong>!`;
          }
        },
        energy: {
          baseUnit: "J",
          defaultBaseVal: 3600000, // 1 kWh
          units: [
            { id: "j", name: "Joule (SI)", sym: "J", factor: 1 },
            { id: "kj", name: "Kilojoule", sym: "kJ", factor: 1e3 },
            { id: "mj", name: "Megajoule", sym: "MJ", factor: 1e6 },
            { id: "wh", name: "Watthodina", sym: "Wh", factor: 3600 },
            { id: "kwh", name: "Kilowatthodina", sym: "kWh", factor: 3.6e6 },
            { id: "ev", name: "Elektronvolt", sym: "eV", factor: 1.602176634e-19 },
            { id: "kev", name: "Kiloelektronvolt", sym: "keV", factor: 1.602176634e-16 },
            { id: "mev", name: "Megaelektronvolt", sym: "MeV", factor: 1.602176634e-13 },
            { id: "cal", name: "Kalorie (termochemická)", sym: "cal", factor: 4.184 },
            { id: "kcal", name: "Kilokalorie (potravinová)", sym: "kcal", factor: 4184 }
          ],
          analogy: (eJ) => {
            const phones = eJ / 54000; // ~15 Wh baterie mobilu
            const chocoG = eJ / 22500; // ~22,5 kJ v 1 g čokolády
            if (eJ < 1e-12) return `Atomární energie <strong>${fmtVal(eJ / 1.602176634e-19)} eV</strong> — odpovídá energetickým hladinám elektronů a fotonů.`;
            if (eJ < 10000) return `Energie <strong>${fmtVal(eJ)} J</strong> by zvedla 1 kg závaží do výšky <strong>${fmtVal(eJ / 9.81)} m</strong>.`;
            return `Energie <strong>${fmtVal(eJ / 3.6e6)} kWh</strong> odpovídá nabití přibližně <strong>${fmtVal(phones)} baterií chytrého telefonu</strong> nebo energii v <strong>${fmtVal(chocoG)} g čokolády</strong>.`;
          }
        },
        power: {
          baseUnit: "W",
          defaultBaseVal: 73549.875, // 100 k (koní)
          units: [
            { id: "w", name: "Watt (SI)", sym: "W", factor: 1 },
            { id: "kw", name: "Kilowatt", sym: "kW", factor: 1e3 },
            { id: "mw", name: "Megawatt", sym: "MW", factor: 1e6 },
            { id: "gw", name: "Gigawatt", sym: "GW", factor: 1e9 },
            { id: "ps", name: "Metrická koňská síla (k / PS)", sym: "k (PS)", factor: 735.49875 },
            { id: "hp", name: "Mechanická koňská síla (HP)", sym: "HP", factor: 745.69987 },
            { id: "kcalh", name: "Kilokalorie za hodinu", sym: "kcal/h", factor: 4184 / 3600 }
          ],
          analogy: (pW) => {
            if (pW < 150) return `Výkon <strong>${fmtVal(pW)} W</strong> odpovídá klidovému tepelnému výkonu lidského těla (~80–100 W) nebo LED osvětlení.`;
            if (pW < 5000) return `Výkon <strong>${fmtVal(pW / 1000)} kW</strong> odpovídá rychlovarné konvici nebo domácí pračce.`;
            if (pW < 500000) return `Výkon <strong>${fmtVal(pW / 1000)} kW</strong> (${fmtVal(pW / 735.49875)} metrických koní) odpovídá motoru osobního automobilu.`;
            return `Průmyslový / elektrárenský výkon <strong>${fmtVal(pW / 1e6)} MW</strong> — blok jaderné elektrárny Temelín má elektrický výkon kolem 1 080 MW.`;
          }
        },
        pressure: {
          baseUnit: "Pa",
          defaultBaseVal: 101325,
          units: [
            { id: "pa", name: "Pascal (SI)", sym: "Pa", factor: 1 },
            { id: "hpa", name: "Hektopascal", sym: "hPa", factor: 100 },
            { id: "kpa", name: "Kilopascal", sym: "kPa", factor: 1000 },
            { id: "mpa", name: "Megapascal", sym: "MPa", factor: 1e6 },
            { id: "bar", name: "Bar", sym: "bar", factor: 1e5 },
            { id: "mbar", name: "Milibar", sym: "mbar", factor: 100 },
            { id: "atm", name: "Fyzikální atmosféra", sym: "atm", factor: 101325 },
            { id: "mmhg", name: "Konvenční milimetr rtuťového sloupce", sym: "mmHg", factor: 133.3223874 },
            { id: "torr", name: "Torr", sym: "Torr", factor: 101325 / 760 },
            { id: "psi", name: "Libra na čtvereční palec", sym: "psi", factor: 6894.757293 }
          ],
          analogy: (pPa) => {
            const waterM = pPa / (1000 * 9.80665);
            return `Tlak <strong>${fmtVal(pPa / 100)} hPa</strong> (${fmtVal(pPa / 1e5)} bar) odpovídá hydrostatickému tlaku vodního sloupce o výšce <strong>${fmtVal(waterM)} m</strong>.`;
          }
        },
        angle: {
          baseUnit: "rad",
          defaultBaseVal: Math.PI / 4, // 45°
          units: [
            { id: "rad", name: "Radián (SI)", sym: "rad", factor: 1 },
            { id: "deg", name: "Úhlový stupeň", sym: "°", factor: Math.PI / 180 },
            { id: "arcmin", name: "Úhlová minuta", sym: "'", factor: Math.PI / (180 * 60) },
            { id: "arcsec", name: "Úhlová vteřina", sym: "''", factor: Math.PI / (180 * 3600) },
            { id: "gon", name: "Grad (setina pravého úhlu)", sym: "gon", factor: Math.PI / 200 },
            { id: "rev", name: "Plná otáčka", sym: "ot.", factor: Math.PI * 2 }
          ],
          analogy: (rad) => {
            const deg = (rad * 180) / Math.PI;
            return `Úhel <strong>${fmtVal(deg)}°</strong> = <strong>${fmtVal(rad)} rad</strong> (1 rad ≈ 57,2958° je středový úhel oblouku o délce poloměru kružnice).`;
          }
        },
        force: {
          baseUnit: "N",
          defaultBaseVal: 9.80665,
          units: [
            { id: "n", name: "Newton (SI)", sym: "N", factor: 1 },
            { id: "kn", name: "Kilonewton", sym: "kN", factor: 1000 },
            { id: "mn", name: "Meganewton", sym: "MN", factor: 1e6 },
            { id: "dyn", name: "Dyn (soustava CGS)", sym: "dyn", factor: 1e-5 },
            { id: "kp", name: "Kilopond", sym: "kp", factor: 9.80665 },
            { id: "lbf", name: "Libra síly", sym: "lbf", factor: 4.4482216152605 }
          ],
          analogy: (fN) => {
            return `Síla <strong>${fmtVal(fN)} N</strong> odpovídá tíze tělesa o hmotnosti <strong>${fmtVal(fN / 9.80665)} kg</strong> při normálním tíhovém zrychlení gₙ.`;
          }
        },
        mass: {
          baseUnit: "kg",
          defaultBaseVal: 1,
          units: [
            { id: "kg", name: "Kilogram (SI)", sym: "kg", factor: 1 },
            { id: "g", name: "Gram", sym: "g", factor: 1e-3 },
            { id: "mg", name: "Miligram", sym: "mg", factor: 1e-6 },
            { id: "t", name: "Tuna", sym: "t", factor: 1000 },
            { id: "u", name: "Atomová hmotnostní j. (Dalton)", sym: "u (Da)", factor: 1.66053906892e-27 },
            { id: "lb", name: "Libra (avoirdupois)", sym: "lb", factor: 0.45359237 },
            { id: "oz", name: "Unce", sym: "oz", factor: 0.028349523125 }
          ],
          analogy: (mKg) => {
            const restJ = mKg * 299792458 * 299792458;
            return `Hmotnost <strong>${fmtVal(mKg)} kg</strong> má podle Einsteinova vztahu E = m·c² klidovou energii <strong>${fmtVal(restJ)} J</strong>.`;
          }
        }
      };

      /* =======================================================================
         4. DATA: PŘEDPONY SOUSTAVY SI (10^-30 AŽ 10^30)
         ======================================================================= */
      const SI_PREFIXES = [
        { exp: 30, name: "quetta", sym: "Q" },
        { exp: 27, name: "ronna", sym: "R" },
        { exp: 24, name: "yotta", sym: "Y" },
        { exp: 21, name: "zetta", sym: "Z" },
        { exp: 18, name: "exa", sym: "E" },
        { exp: 15, name: "peta", sym: "P" },
        { exp: 12, name: "tera", sym: "T" },
        { exp: 9, name: "giga", sym: "G" },
        { exp: 6, name: "mega", sym: "M" },
        { exp: 3, name: "kilo", sym: "k" },
        { exp: 2, name: "hekto", sym: "h" },
        { exp: 1, name: "deka", sym: "da" },
        { exp: 0, name: "(základní jednotka)", sym: "—" },
        { exp: -1, name: "deci", sym: "d" },
        { exp: -2, name: "centi", sym: "c" },
        { exp: -3, name: "mili", sym: "m" },
        { exp: -6, name: "mikro", sym: "µ" },
        { exp: -9, name: "nano", sym: "n" },
        { exp: -12, name: "piko", sym: "p" },
        { exp: -15, name: "femto", sym: "f" },
        { exp: -18, name: "atto", sym: "a" },
        { exp: -21, name: "zepto", sym: "z" },
        { exp: -24, name: "yokto", sym: "y" },
        { exp: -27, name: "ronto", sym: "r" },
        { exp: -30, name: "quecto", sym: "q" }
      ];

      // Stav aplikace
      const state = {
        selectedSiNode: "m",
        selectedDerived: "J",
        constCategory: "all",
        constSearch: "",
        activeConvCategory: "speed",
        convBaseValues: {
          speed: 100 / 3.6,
          energy: 3600000,
          power: 73549.875,
          pressure: 101325,
          angle: Math.PI / 4,
          force: 9.80665,
          mass: 1
        },
        draggingAngle: false
      };

      Object.assign(CONVERTER_DEFS, {
        length:{baseUnit:"m",units:[{id:"m",name:"Metr",sym:"m",factor:1},{id:"km",name:"Kilometr",sym:"km",factor:1000},{id:"cm",name:"Centimetr",sym:"cm",factor:.01},{id:"mm",name:"Milimetr",sym:"mm",factor:.001},{id:"in",name:"Palec",sym:"in",factor:.0254},{id:"ft",name:"Stopa",sym:"ft",factor:.3048},{id:"mi",name:"Míle",sym:"mi",factor:1609.344}],analogy:v=>`1 in = 2,54 cm přesně. Délka ${fmtVal(v)} m.`},
        area:{baseUnit:"m²",units:[{id:"m2",name:"Metr čtvereční",sym:"m²",factor:1},{id:"cm2",name:"Centimetr čtvereční",sym:"cm²",factor:1e-4},{id:"mm2",name:"Milimetr čtvereční",sym:"mm²",factor:1e-6},{id:"ha",name:"Hektar",sym:"ha",factor:1e4},{id:"km2",name:"Kilometr čtvereční",sym:"km²",factor:1e6}],analogy:v=>`Převod délkového faktoru u plochy umocňujeme na druhou: 1 m² = 10 000 cm².`},
        volume:{baseUnit:"m³",units:[{id:"m3",name:"Metr krychlový",sym:"m³",factor:1},{id:"l",name:"Litr",sym:"l",factor:.001},{id:"ml",name:"Mililitr",sym:"ml",factor:1e-6},{id:"cm3",name:"Centimetr krychlový",sym:"cm³",factor:1e-6},{id:"gal",name:"Americký kapalný galon",sym:"US gal",factor:.003785411784}],analogy:v=>`1 l = 1 dm³; 1 ml = 1 cm³. U objemu umocňujeme délkový faktor na třetí.`},
        time:{baseUnit:"s",units:[{id:"s",name:"Sekunda",sym:"s",factor:1},{id:"ms",name:"Milisekunda",sym:"ms",factor:.001},{id:"min",name:"Minuta",sym:"min",factor:60},{id:"h",name:"Hodina",sym:"h",factor:3600},{id:"d",name:"Den (24 h)",sym:"d",factor:86400}],analogy:v=>`Minuty a hodiny nemají desetinný převodní faktor.`},
        temperature:{baseUnit:"K",units:[{id:"k",name:"Kelvin",sym:"K",factor:1},{id:"c",name:"Stupeň Celsia",sym:"°C",factor:1,offset:273.15},{id:"f",name:"Stupeň Fahrenheita",sym:"°F",factor:5/9,offset:273.15-32*5/9}],analogy:v=>`Absolutní teplota: T = t(°C) + 273,15. Změna o 1 °C = změna o 1 K; tento převodník převádí teploty, nikoli rozdíly.`}
      });
      Object.assign(state.convBaseValues,{length:1,area:1,volume:.001,time:3600,temperature:293.15});
      // Kontextové odhady bez zavádějících automatických klasifikací.
      CONVERTER_DEFS.speed.analogy=v=>`Pro srovnání: chůze asi 1,4 m/s, zvuk ve vzduchu při 20 °C asi 343 m/s. Mach je závislý na prostředí. ${v>299792458?'Zadaná rychlost převyšuje c; jde pouze o matematický převod.':''}`;
      CONVERTER_DEFS.energy.analogy=v=>`Ideální ekvivalent ${fmtVal(v/54000)} baterií o kapacitě 15 Wh (bez ztrát). 1 kWh = 3,6 MJ.`;
      CONVERTER_DEFS.power.analogy=v=>`Příklady výkonů: LED 10 W, konvice 2 kW, motor 75 kW. Nejde o spotřebovanou energii bez znalosti času.`;
      CONVERTER_DEFS.pressure.analogy=v=>`Stejný tlakový rozdíl vytvoří vodní sloupec o výšce ${fmtVal(v/(1000*9.80665))} m (ρ = 1000 kg/m³, gₙ). Absolutní tlak a přetlak nelze zaměňovat.`;

      function parseNumber(s) {
        const raw = String(s).trim().replace(/[\s\u00a0\u202f]+/g, "").replace(",", ".");
        return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw) ? Number(raw) : NaN;
      }
      function fmtVal(val) {
        if (!isFinite(val)) return "—";
        if (val === 0) return "0";
        const absV = Math.abs(val);
        if (absV >= 0.001 && absV < 1e7) {
          return Number(val.toPrecision(10)).toLocaleString("cs-CZ", { maximumFractionDigits: 6 });
        }
        const exp = Math.floor(Math.log10(absV));
        const mant = val / Math.pow(10, exp);
        return `${mant.toFixed(4).replace(".", ",")} · 10^${exp}`;
      }

      function copyToClipboard(text, btnEl = null) {
        const markCopied = () => {
          if (!btnEl) return;
          const orig = btnEl.textContent;
          btnEl.textContent = "Zkopírováno ✓";
          btnEl.classList.add("copied");
          setTimeout(() => {
            btnEl.textContent = orig;
            btnEl.classList.remove("copied");
          }, 1200);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(() => {
            if(fallbackCopy(text)) markCopied(); else if(btnEl) btnEl.textContent="Kopírování není dostupné";
          });
        } else {
          if(fallbackCopy(text)) markCopied(); else if(btnEl) btnEl.textContent="Kopírování není dostupné";
        }
      }

      function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok=false; try { ok=document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta); return ok;
      }

      /* =======================================================================
         1. KRUHOVÝ DIAGRAM REFORMY SI (INTERAKTIVNÍ SVG)
         ======================================================================= */
      function renderSiWheel() {
        const svg = document.getElementById("siWheelSvg");
        const cx = 230;
        const cy = 230;
        const rOuter = 175;
        const rInner = 98;

        const unitPos = {};
        const constPos = {};

        SI_BASE_UNITS.forEach((u, i) => {
          const ang = ((i * 360) / 7 - 90) * (Math.PI / 180);
          unitPos[u.id] = {
            x: cx + rOuter * Math.cos(ang),
            y: cy + rOuter * Math.sin(ang)
          };
        });

        SI_CONST_NODES.forEach((c, i) => {
          const ang = ((i * 360) / 7 - 90) * (Math.PI / 180);
          constPos[c.id] = {
            x: cx + rInner * Math.cos(ang),
            y: cy + rInner * Math.sin(ang)
          };
        });

        // Zjistíme, které vazby jsou zvýrazněné
        const selUnit = SI_BASE_UNITS.find((u) => u.id === state.selectedSiNode);
        const selConst = SI_CONST_NODES.find((c) => c.id === state.selectedSiNode);

        let highlightedUnits = new Set();
        let highlightedConsts = new Set();

        if (selUnit) {
          highlightedUnits.add(selUnit.id);
          selUnit.deps.forEach((d) => highlightedConsts.add(d));
        } else if (selConst) {
          highlightedConsts.add(selConst.id);
          SI_BASE_UNITS.forEach((u) => {
            if (u.deps.includes(selConst.id)) highlightedUnits.add(u.id);
          });
        }

        let linesSvg = "";
        SI_BASE_UNITS.forEach((u) => {
          u.deps.forEach((cId) => {
            const p1 = unitPos[u.id];
            const p2 = constPos[cId];
            const isActive =
              (selUnit && selUnit.id === u.id) || (selConst && selConst.id === cId);
            linesSvg += `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
              stroke="${isActive ? "#fbbf24" : "rgba(148, 163, 184, 0.2)"}"
              stroke-width="${isActive ? 2.6 : 1.1}" />`;
          });
        });

        const outerNodesSvg = SI_BASE_UNITS.map((u) => {
          const p = unitPos[u.id];
          const isHl = highlightedUnits.has(u.id);
          return `
            <g class="si-node" data-si-id="${u.id}" role="button" tabindex="0" aria-label="${u.name} (${u.sym})" aria-pressed="${state.selectedSiNode === u.id}">
              <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="28"
                fill="${isHl ? "#1e293b" : "#0f172a"}"
                stroke="${isHl ? "#38bdf8" : "#334155"}" stroke-width="${isHl ? 3 : 1.8}" />
              <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}"
                fill="${isHl ? "#7dd3fc" : "#f8fafc"}"
                font-family="JetBrains Mono, monospace" font-weight="800" font-size="15" text-anchor="middle">${u.sym}</text>
            </g>
          `;
        }).join("");

        const innerNodesSvg = SI_CONST_NODES.map((c) => {
          const p = constPos[c.id];
          const isHl = highlightedConsts.has(c.id);
          return `
            <g class="si-node" data-si-id="${c.id}" role="button" tabindex="0" aria-label="${c.name} (${c.sym})" aria-pressed="${state.selectedSiNode === c.id}">
              <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="23"
                fill="${isHl ? "rgba(245, 158, 11, 0.22)" : "#0b1120"}"
                stroke="${isHl ? "#fbbf24" : "#475569"}" stroke-width="${isHl ? 2.5 : 1.4}" />
              <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}"
                fill="${isHl ? "#fde68a" : "#cbd5e1"}"
                font-family="JetBrains Mono, monospace" font-weight="700" font-size="11" text-anchor="middle">${c.sym}</text>
            </g>
          `;
        }).join("");

        svg.innerHTML = `
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="rgba(56, 189, 248, 0.2)" stroke-dasharray="4 4" />
          <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none" stroke="rgba(245, 158, 11, 0.2)" stroke-dasharray="3 3" />
          ${linesSvg}
          <circle cx="${cx}" cy="${cy}" r="36" fill="#070b14" stroke="#f59e0b" stroke-width="2" />
          <text x="${cx}" y="${cy - 3}" fill="#fbbf24" font-family="Inter, sans-serif" font-weight="800" font-size="14" text-anchor="middle">SI</text>
          <text x="${cx}" y="${cy + 13}" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="9" text-anchor="middle">2019</text>
          ${innerNodesSvg}
          ${outerNodesSvg}
        `;

        svg.querySelectorAll(".si-node").forEach((g) => {
          const selectNode = () => {
            state.selectedSiNode = g.dataset.siId;
            updateSiInspector();
            renderSiWheel();
          };
          g.addEventListener("click", selectNode);
          g.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              selectNode();
            }
          });
        });
      }

      function updateSiInspector() {
        document.querySelectorAll("[data-si-select]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.siSelect===state.selectedSiNode)));
        const u = SI_BASE_UNITS.find((x) => x.id === state.selectedSiNode);
        const c = SI_CONST_NODES.find((x) => x.id === state.selectedSiNode);

        if (u) {
          document.getElementById("siDefTitle").textContent = `${u.name} — základní jednotka [${u.sym}]`;
          document.getElementById("siDefConst").textContent = `Hlavní konstanta: ${u.constSym} = ${u.constVal}`;
          document.getElementById("siDefText").textContent = u.def;
        } else if (c) {
          const affected = SI_BASE_UNITS.filter((x) => x.deps.includes(c.id))
            .map((x) => x.name)
            .join(", ");
          document.getElementById("siDefTitle").textContent = `${c.name} (${c.sym})`;
          document.getElementById("siDefConst").textContent = `Přesná hodnota v SI: ${c.val}`;
          document.getElementById("siDefText").textContent =
            `Tato základní přírodní konstanta má v reformované soustavě SI nulovou nejistotu a podílí se na definici jednotek: ${affected}.`;
        }

        const chipsEl = document.getElementById("derivedUnitsChips");
        chipsEl.innerHTML = DERIVED_UNITS.map(
          (d) => `
          <button type="button" class="der-btn ${d.sym === state.selectedDerived ? "active" : ""}" data-der="${d.sym}">
            ${d.sym} (${d.name.split(" ")[0]})
          </button>
        `
        ).join("");

        chipsEl.querySelectorAll(".der-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.selectedDerived = btn.dataset.der;
            updateSiInspector();
          });
        });

        const curDer = DERIVED_UNITS.find((d) => d.sym === state.selectedDerived) || DERIVED_UNITS[1];
        document.getElementById("derivedBreakdownText").innerHTML =
          `<strong>1 ${curDer.sym} (${curDer.name})</strong> → ${curDer.breakdown}`;
      }

      /* =======================================================================
         2. KATALOG PŘÍRODNÍCH KONSTANT (CODATA)
         ======================================================================= */
      function renderConstantsCatalog() {
        const grid = document.getElementById("constantsGrid");
        const normalize = x => x.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
        const q = normalize(state.constSearch.trim());

        const filtered = CONSTANTS_CATALOG.filter((item) => {
          const catOk = state.constCategory === "all" || item.cat === state.constCategory;
          const qOk =
            !q ||
            normalize(item.name).includes(q) ||
            normalize(item.sym).includes(q) ||
            normalize(item.unit).includes(q) ||
            normalize(item.desc).includes(q);
          return catOk && qOk;
        });

        document.getElementById("constCount").textContent = `${filtered.length} z ${CONSTANTS_CATALOG.length} položek`;
        grid.innerHTML = filtered
          .map(
            (c) => `
          <div class="const-card">
            <div>
              <div class="const-top">
                <div>
                  <div class="const-name">${c.name}</div>
                  <div class="const-unc">${c.unc}</div>
                </div>
                <span class="const-sym">${c.sym}</span>
              </div>
              <div class="const-value-line" style="margin-top:0.45rem;">
                ${c.valStr} <span style="color:#94a3b8; font-weight:600;">${c.unit}</span>
              </div>
              <p class="const-desc" style="margin-top:0.4rem;">${c.desc}</p>
            </div>

            <div class="const-actions">
              <button type="button" class="mini-act-btn copy-raw-btn" data-raw="${c.rawNum}">Kopírovat hodnotu</button>
              <button type="button" class="mini-act-btn copy-unit-btn" data-full="${c.rawNum} ${c.unit}">S jednotkou</button>
              <button type="button" class="mini-act-btn calc-push insert-const-btn" data-tok="${c.calcTok}" title="Vložit do kalkulačky">→ ∑</button>
            </div>
          </div>
        `
          )
          .join("");

        grid.querySelectorAll(".copy-raw-btn").forEach((btn) => {
          btn.addEventListener("click", () => copyToClipboard(btn.dataset.raw, btn));
        });

        grid.querySelectorAll(".copy-unit-btn").forEach((btn) => {
          btn.addEventListener("click", () => copyToClipboard(btn.dataset.full, btn));
        });

        grid.querySelectorAll(".insert-const-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            insertTokenToCalculator(btn.dataset.tok);
          });
        });
      }

      /* =======================================================================
         3. CHYTRÝ UNIVERZÁLNÍ PŘEVODNÍK ODVOZENÝCH JEDNOTEK + ÚHLOMĚR
         ======================================================================= */
      function renderUniversalConverter(skipUnitId = null) {
        const qKey = state.activeConvCategory;
        const def = CONVERTER_DEFS[qKey];
        const baseVal = state.convBaseValues[qKey];

        const layoutEl = document.getElementById("converterLayout");
        const anglePanel = document.getElementById("angleWheelPanel");

        if (qKey === "angle") {
          layoutEl.classList.add("with-angle-wheel");
          anglePanel.style.display = "flex";
          updateAngleWheel(baseVal);
        } else {
          layoutEl.classList.remove("with-angle-wheel");
          anglePanel.style.display = "none";
        }

        const grid = document.getElementById("unitsFieldsGrid");

        if (!skipUnitId) {
          grid.innerHTML = def.units
            .map((u) => {
              const converted = (baseVal - (u.offset || 0)) / u.factor;
              const formattedInp =
                Math.abs(converted) >= 0.001 && Math.abs(converted) < 1e7
                  ? Number(converted.toPrecision(10)).toString()
                  : converted.toExponential(9);
              return `
              <div class="unit-field-card">
                <div class="unit-field-top">
                  <span>${u.name}</span>
                  <strong style="font-family:var(--font-mono); color:#7dd3fc;">${u.sym}</strong>
                </div>
                <div class="unit-field-row">
                  <input type="text" class="unit-num-inp" aria-label="${u.name} (${u.sym})" inputmode="decimal" data-unit-id="${u.id}" value="${formattedInp}" />
                  <button type="button" class="unit-copy-btn" data-copy-uid="${u.id}" title="Kopírovat">📋</button>
                </div>
              </div>
            `;
            })
            .join("");

          grid.querySelectorAll(".unit-num-inp").forEach((inp) => {
            inp.addEventListener("input", () => {
              const uid = inp.dataset.unitId;
              const uObj = def.units.find((x) => x.id === uid);
              const parsed = parseNumber(inp.value);
              if (isFinite(parsed) && uObj) {
                const base = parsed * uObj.factor + (uObj.offset || 0);
                if (!Number.isFinite(base) || (qKey !== "angle" && base < (qKey === "temperature" ? -1e-10 : 0))) {
                  inp.setAttribute("aria-invalid", "true"); document.getElementById("scaleAnalogyBar").textContent = "Hodnota je mimo rozsah modelu. Ostatní pole ukazují poslední platný převod."; return;
                }
                inp.removeAttribute("aria-invalid");
                state.convBaseValues[qKey] = qKey === "temperature" ? Math.max(0,base) : base;
                renderUniversalConverter(uid);
              } else { inp.setAttribute("aria-invalid", "true"); document.getElementById("scaleAnalogyBar").textContent = "Zadejte platné číslo (např. 1,25 nebo 1.25e3). Ostatní pole zatím ukazují poslední platný převod."; }
            });
          });

          grid.querySelectorAll(".unit-copy-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const uid = btn.dataset.copyUid;
              const inp = grid.querySelector(`.unit-num-inp[data-unit-id="${uid}"]`);
              const uObj = def.units.find((x) => x.id === uid);
              if (inp && uObj) copyToClipboard(`${inp.value} ${uObj.sym}`, btn);
            });
          });
        } else {
          def.units.forEach((u) => {
            if (u.id === skipUnitId) return;
            const inp = grid.querySelector(`.unit-num-inp[data-unit-id="${u.id}"]`);
            if (inp) {
              const converted = (baseVal - (u.offset || 0)) / u.factor;
              inp.value =
                Math.abs(converted) >= 0.001 && Math.abs(converted) < 1e7
                  ? Number(converted.toPrecision(10)).toString()
                  : converted.toExponential(9);
            }
          });
        }

        document.getElementById("scaleAnalogyBar").innerHTML = `💡 ${def.analogy(baseVal)}`;
      }

      // Interaktivní jednotková kružnice (úhloměr)
      function updateAngleWheel(radVal) {
        const cx = 120;
        const cy = 120;
        const r = 92;

        const normRad = ((radVal % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const endX = cx + r * Math.cos(normRad);
        const endY = cy - r * Math.sin(normRad);

        document.getElementById("angleArmLine").setAttribute("x2", endX.toFixed(1));
        document.getElementById("angleArmLine").setAttribute("y2", endY.toFixed(1));
        document.getElementById("angleHandleDot").setAttribute("cx", endX.toFixed(1));
        document.getElementById("angleHandleDot").setAttribute("cy", endY.toFixed(1));

        document.getElementById("cosProjLine").setAttribute("x2", endX.toFixed(1));
        document.getElementById("sinProjLine").setAttribute("x1", endX.toFixed(1));
        document.getElementById("sinProjLine").setAttribute("x2", endX.toFixed(1));
        document.getElementById("sinProjLine").setAttribute("y2", endY.toFixed(1));

        const largeArc = normRad > Math.PI ? 1 : 0;
        const rArc = 32;
        const ax = cx + rArc * Math.cos(normRad);
        const ay = cy - rArc * Math.sin(normRad);

        if (normRad > 0.01) {
          document
            .getElementById("angleArcPath")
            .setAttribute("d", `M ${cx + rArc} ${cy} A ${rArc} ${rArc} 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`);
          document
            .getElementById("angleSectorPath")
            .setAttribute("d", `M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${endX.toFixed(1)} ${endY.toFixed(1)} Z`);
        } else {
          document.getElementById("angleArcPath").setAttribute("d", "");
          document.getElementById("angleSectorPath").setAttribute("d", "");
        }

        const deg = Math.round((normRad * 180) / Math.PI);
        const specialPi = {
          0: "0 rad",
          30: "π / 6 rad",
          45: "π / 4 rad",
          60: "π / 3 rad",
          90: "π / 2 rad",
          120: "2π / 3 rad",
          135: "3π / 4 rad",
          150: "5π / 6 rad",
          180: "π rad",
          270: "3π / 2 rad",
          360: "2π rad"
        };

        document.getElementById("trigPiFrac").textContent =
          (Math.abs(radVal - normRad) < 1e-10 && Math.abs(normRad * 180 / Math.PI - deg) < 1e-8 ? specialPi[deg] : null) || `${fmtVal(radVal / Math.PI)} π rad`;
        document.getElementById("trigSin").textContent = Math.sin(radVal).toFixed(4).replace(".", ",");
        document.getElementById("trigCos").textContent = Math.cos(radVal).toFixed(4).replace(".", ",");

        const cosV = Math.cos(radVal);
        document.getElementById("trigTan").textContent =
          Math.abs(cosV) < 1e-6 ? "nedefinován" : Math.tan(radVal).toFixed(4).replace(".", ",");
      }

      const angleSvg = document.getElementById("angleCircleSvg");
      const updateAngleFromPointer = (e) => {
        const rect = angleSvg.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * 240 - 120;
        const py = 120 - ((e.clientY - rect.top) / rect.height) * 240;
        let ang = Math.atan2(py, px);
        if (ang < 0) ang += 2 * Math.PI;
        // Přichycení k násobkům 15° při přiblížení
        const deg = (ang * 180) / Math.PI;
        const snap15 = Math.round(deg / 15) * 15;
        if (Math.abs(deg - snap15) < 2.2) {
          ang = (snap15 * Math.PI) / 180;
        }
        state.convBaseValues.angle = ang;
        renderUniversalConverter(null);
      };

      angleSvg.addEventListener("pointerdown", (e) => {
        state.draggingAngle = true;
        angleSvg.setPointerCapture(e.pointerId);
        updateAngleFromPointer(e);
      });
      angleSvg.addEventListener("pointermove", (e) => {
        if (state.draggingAngle) updateAngleFromPointer(e);
      });
      angleSvg.addEventListener("pointercancel", () => { state.draggingAngle = false; });
      angleSvg.addEventListener("pointerup", (e) => {
        state.draggingAngle = false;
        try {
          angleSvg.releasePointerCapture(e.pointerId);
        } catch (err) {}
      });

      /* =======================================================================
         4. PŘEVODNÍK PŘEDPON SI & VĚDECKÁ KALKULAČKA S KONSTANTAMI
         ======================================================================= */
      function initPrefixConverter() {
        const selFrom = document.getElementById("selPrefixFrom");
        const selTo = document.getElementById("selPrefixTo");

        const optsHtml = SI_PREFIXES.map(
          (p) => `<option value="${p.exp}">${p.sym} — ${p.name} (10^${p.exp})</option>`
        ).join("");

        selFrom.innerHTML = optsHtml;
        selTo.innerHTML = optsHtml;
        selFrom.value = "3"; // kilo
        selTo.value = "0";   // základní jednotka

        const strip = document.getElementById("prefixQuickStrip");
        strip.innerHTML = SI_PREFIXES.filter((p) => Math.abs(p.exp) % 3 === 0)
          .map(
            (p) =>
              `<button type="button" class="pref-chip" data-pexp="${p.exp}">${p.sym} (10^${p.exp})</button>`
          )
          .join("");

        strip.querySelectorAll(".pref-chip").forEach((btn) => {
          btn.addEventListener("click", () => {
            selFrom.value = btn.dataset.pexp;
            updatePrefixCalculation();
          });
        });

        updatePrefixCalculation();
      }

      function updatePrefixCalculation() {
        const num = parseNumber(document.getElementById("inpPrefixNumber").value);
        const expFrom = parseInt(document.getElementById("selPrefixFrom").value, 10);
        const expTo = parseInt(document.getElementById("selPrefixTo").value, 10);

        const pFrom = SI_PREFIXES.find((p) => p.exp === expFrom);
        const pTo = SI_PREFIXES.find((p) => p.exp === expTo);

        if (!isFinite(num)) {
          document.getElementById("prefixResultText").textContent = "Zadejte platné číslo";
          return;
        }

        const diffExp = expFrom - expTo;
        const converted = num * Math.pow(10, diffExp);
        if(!Number.isFinite(converted)){document.getElementById("prefixResultText").textContent="Výsledek mimo numerický rozsah";return;}
        const symFrom = pFrom.sym === "—" ? "m" : `${pFrom.sym}m`;
        const symTo = pTo.sym === "—" ? "m" : `${pTo.sym}m`;

        document.getElementById("prefixResultText").textContent =
          `${fmtVal(num)} ${symFrom} = ${fmtVal(converted)} ${symTo} (× 10^${diffExp})`;
      }

      // Expresní kalkulačka fyzikálních výrazů s konstantami
      const CALC_SCOPE = Object.assign(Object.create(null), Object.fromEntries(CONSTANTS_CATALOG.map(x=>[x.calcTok, Number(x.rawNum)])), {pi:Math.PI});
      Object.assign(CALC_SCOPE, {hbar:CALC_SCOPE.h/(2*Math.PI),R:CALC_SCOPE.N_A*CALC_SCOPE.k_B,F:CALC_SCOPE.N_A*CALC_SCOPE.e,sigma:2*Math.PI**5*CALC_SCOPE.k_B**4/(15*CALC_SCOPE.h**3*CALC_SCOPE.c**2)});
      const FUNCS = Object.freeze({sqrt:Math.sqrt,sin:Math.sin,cos:Math.cos,tan:Math.tan,log:Math.log10,ln:Math.log,exp:Math.exp,abs:Math.abs});
      function calculate(raw) {
        if(raw.length>500) throw Error("Příliš dlouhý výraz");
        const source=raw.replace(/,/g,".").replace(/\*\*/g,"^");
        const tokens=source.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*|[+\-*/^()]|[^\s]/g)||[];
        let i=0;
        const take=t=>tokens[i]===t?(i++,true):false;
        function primary(){
          if(take("(")){const v=add();if(!take(")"))throw Error("Chybí závorka");return v;}
          const t=tokens[i++]; if(!t)throw Error("Neúplný výraz");
          if(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(t))return Number(t);
          if(Object.hasOwn(FUNCS,t)){if(!take("("))throw Error("Funkce vyžaduje závorky");const v=add();if(!take(")"))throw Error("Chybí závorka");return FUNCS[t](v);}
          if(Object.hasOwn(CALC_SCOPE,t))return CALC_SCOPE[t];
          throw Error("Neznámý symbol: "+t);
        }
        function power(){const v=primary();return take("^")?v**unary():v;}
        function unary(){if(take("+"))return unary();if(take("-"))return -unary();return power();}
        function mul(){let v=unary();while(true){if(take("*"))v*=unary();else if(take("/"))v/=unary();else return v;}}
        function add(){let v=mul();while(true){if(take("+"))v+=mul();else if(take("-"))v-=mul();else return v;}}
        const result=add();if(i!==tokens.length||!Number.isFinite(result))throw Error("Neplatný nebo nekonečný výsledek");return result;
      }
      function evaluatePhysicsExpression(){
        const raw=document.getElementById("inpFormulaExpr").value.trim(),out=document.getElementById("calcExprResult");
        try{const result=raw?calculate(raw):null;out.style.color="#38bdf8";out.textContent=result===null?"—":`${fmtVal(result)} (${result.toExponential(9)})`;}
        catch(e){out.style.color="#fb7185";out.textContent=e.message;}
      }
      function insertTokenToCalculator(tok) {
        const inp = document.getElementById("inpFormulaExpr");
        const start = inp.selectionStart ?? inp.value.length;
        const end = inp.selectionEnd ?? inp.value.length;
        const val = inp.value;
        inp.value = val.slice(0, start) + tok + val.slice(end);
        inp.focus();
        inp.setSelectionRange(start + tok.length, start + tok.length);
        evaluatePhysicsExpression();
      }

      /* =======================================================================
         5. PROPOJENÍ UDÁLOSTÍ
         ======================================================================= */
      document.querySelectorAll("#constantCatTabs .cat-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#constantCatTabs .cat-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state.constCategory = btn.dataset.cat;
          renderConstantsCatalog();
        });
      });

      document.getElementById("inpSearchConst").addEventListener("input", (e) => {
        state.constSearch = e.target.value;
        renderConstantsCatalog();
      });

      document.querySelectorAll("#convCategoryTabs .conv-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#convCategoryTabs .conv-tab-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state.activeConvCategory = btn.dataset.q;
          renderUniversalConverter(null);
        });
      });

      document.getElementById("inpPrefixNumber").addEventListener("input", updatePrefixCalculation);
      document.getElementById("selPrefixFrom").addEventListener("change", updatePrefixCalculation);
      document.getElementById("selPrefixTo").addEventListener("change", updatePrefixCalculation);

      document.getElementById("btnSwapPrefix").addEventListener("click", () => {
        const f = document.getElementById("selPrefixFrom");
        const t = document.getElementById("selPrefixTo");
        const tmp = f.value;
        f.value = t.value;
        t.value = tmp;
        updatePrefixCalculation();
      });

      document.getElementById("btnCopyPrefixRes").addEventListener("click", (e) => {
        copyToClipboard(document.getElementById("prefixResultText").textContent, e.target);
      });

      document.getElementById("inpFormulaExpr").addEventListener("input", evaluatePhysicsExpression);

      document.querySelectorAll(".ins-btn").forEach((btn) => {
        btn.addEventListener("click", () => insertTokenToCalculator(btn.dataset.ins));
      });

      document.querySelectorAll(".expr-preset").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.getElementById("inpFormulaExpr").value = btn.dataset.expr;
          evaluatePhysicsExpression();
        });
      });

      document.getElementById("btnCopyCalcExpr").addEventListener("click", (e) => {
        copyToClipboard(document.getElementById("calcExprResult").textContent, e.target);
      });

      document.querySelectorAll("[data-si-select]").forEach(b=>b.addEventListener("click",()=>{state.selectedSiNode=b.dataset.siSelect;updateSiInspector();renderSiWheel();}));
      document.querySelectorAll("[data-demo]").forEach(b=>b.addEventListener("click",()=>{
        const [type,a,v,w]=b.dataset.demo.split("|"); let target;
        if(type==="conv"){const tab=document.querySelector(`[data-q="${a}"]`);tab.click();const input=document.querySelector(`[data-unit-id="${v}"]`);input.value=w;input.dispatchEvent(new Event("input"));target="prevodnik";}
        if(type==="prefix"){document.getElementById("inpPrefixNumber").value=a;document.getElementById("selPrefixFrom").value=v;document.getElementById("selPrefixTo").value=w;updatePrefixCalculation();target="predpony";}
        if(type==="calc"){document.getElementById("inpFormulaExpr").value=a;evaluatePhysicsExpression();target="kalkulacka";}
        if(type==="si"){state.selectedSiNode=a;updateSiInspector();renderSiWheel();target="soustava";}
        if(target){const el=document.getElementById(target);el.scrollIntoView({block:"start"});el.focus({preventScroll:true});}
      }));
      window.addEventListener("DOMContentLoaded", function () {
        renderSiWheel();
        updateSiInspector();
        renderConstantsCatalog();
        renderUniversalConverter(null);
        initPrefixConverter();
        evaluatePhysicsExpression();
      });
    })();
  