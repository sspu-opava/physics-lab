#!/usr/bin/env python3
"""Generate the physics-lab portal pages and a GitHub Pages-ready site folder."""

from __future__ import annotations

import argparse
import html
import re
import shutil
from urllib.parse import quote
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

CHAPTERS = (
    {"number": "01", "title": "Pohyb a síly", "field": "Mechanika I", "symbol": "↗",
     "description": "Zachraň, zabrzdi a rozlož síly. Kinematika a dynamika v situacích, kde záleží na každé sekundě."},
    {"number": "02", "title": "Energie a hybnost", "field": "Mechanika II", "symbol": "Δ",
     "description": "Sleduj, co přechází do pohybu, tepla či impulzu — od horské dráhy až po srážku."},
    {"number": "03", "title": "Mechanika tekutin", "field": "Tekutiny", "symbol": "≈",
     "description": "Tlak a proudění převedou fyzikální zákony do ponorů, hydraulických lisů i potrubí."},
    {"number": "04", "title": "Teplo a stavové děje", "field": "Termika", "symbol": "T",
     "description": "Od teplotní roztažnosti po výměnu tepla, skupenské přeměny a chování plynů."},
    {"number": "05", "title": "Kmitání a vlnění", "field": "Akustika", "symbol": "∿",
     "description": "Kmitání, rezonance, zvuk i vlnění jako jevy, které můžeš slyšet, měnit a měřit."},
    {"number": "06", "title": "Elektřina a magnetismus", "field": "Elektřina", "symbol": "E",
     "description": "Náboje, obvody, magnetická pole i elektřina putující od elektrárny k zásuvce."},
    {"number": "07", "title": "Optika", "field": "Světlo", "symbol": "λ",
     "description": "Od odrazu a lomu paprsku přes čočky a barvy až k částicové povaze světla."},
    {"number": "08", "title": "Atomy a jádra", "field": "Mikrosvět", "symbol": "α",
     "description": "Spektrální čáry, radioaktivní přeměny, energie jádra i využití záření."},
    {"number": "09", "title": "Vesmír a gravitace", "field": "Astrofyzika", "symbol": "✦",
     "description": "Relativita, oběžné dráhy, život hvězd a stopy po vzdálených galaxiích."},
)

ASSISTANTS = (
    {
        "folder": "APP01-tlak-v-atmosfere-a-kapalinach",
        "match": "Barometr",
        "name": "Barometr a hloubkoměr",
        "field": "Tlak · atmosféra · kapaliny",
        "symbol": "p",
        "summary": "Sleduj, jak se mění tlak při výstupu do atmosféry i sestupu pod hladinu.",
        "relation": "p = F / S  ·  Δp = ρgh  ·  p(h) ≈ p₀e^(−h/H)",
        "idea": "Tlak je síla rozložená na plochu. V klidné kapalině roste s hloubkou; v atmosféře se mění s výškou a hustotou vzduchu.",
        "question": "Jaký rozdíl ukáže přístroj, když se přesuneš ze dna příkopu na jeho hladinu?",
        "steps": ["Nastav výšku nebo hloubku a pozoruj změnu tlaku.", "Porovnej hodnotu v Pa, hPa nebo jiné jednotce.", "Vysvětli, zda čteš absolutní tlak, nebo rozdíl vůči okolí."],
        "limit": "Výpočet používá zjednodušený model atmosféry a klidné kapaliny. Nezachycuje počasí, proudění ani místní změny hustoty.",
    },
    {
        "folder": "APP02-kapesni-metrologicky-atlas",
        "match": "Kapesní metrologický atlas",
        "name": "Kapesní metrologický atlas",
        "field": "Měření · soustava SI",
        "symbol": "SI",
        "summary": "Převáděj jednotky, prozkoumávej konstanty a sleduj, jak jsou fyzikální veličiny svázané.",
        "relation": "7 základních jednotek SI  ·  c = 299 792 458 m·s⁻¹  ·  h = 6,626 070 15 × 10⁻³⁴ J·s",
        "idea": "Jednotka říká, jakou měřicí stupnicí vyjadřujeme veličinu. Odvozené jednotky vznikají skládáním základních, například 1 N = 1 kg·m·s⁻².",
        "question": "Které základní jednotky se skrývají v joulu, pascalu nebo wattu?",
        "steps": ["Vyber veličinu nebo konstantu a nejprve odhadni její řád.", "Převeď hodnotu mezi předponami či jednotkovými soustavami.", "Zkontroluj rozměrovou skladbu výsledku."],
        "limit": "Konstanty a převody jsou referenční hodnoty; počet zobrazených číslic není totéž co nejistota konkrétního měření.",
    },
    {
        "folder": "APP03-fotonovy-kompas-a-spektroskop",
        "match": "Fotonový kompas",
        "name": "Fotonový kompas a spektroskop",
        "field": "Elektromagnetické vlnění",
        "symbol": "λ",
        "summary": "Procházej elektromagnetickým spektrem a porovnávej vlnovou délku, frekvenci i energii fotonu.",
        "relation": "c = λf  ·  E = hf = hc / λ",
        "idea": "Ve vakuu mají všechny elektromagnetické vlny rychlost světla. Kratší vlnová délka znamená vyšší frekvenci a větší energii jednoho fotonu.",
        "question": "Kolikrát se změní energie fotonu, když se vlnová délka zkrátí na polovinu?",
        "steps": ["Posuň se od rádiových vln k viditelnému světlu a záření gama.", "Porovnej frekvenci a energii při několika vlnových délkách.", "Vyber typ záření a zjisti jeho zdroj, detektor i využití."],
        "limit": "Spektrum je spojité; názvy pásem jsou užitečné oblasti, ne fyzikální přepážky. Interaktivní zobrazení samo neměří skutečné záření.",
    },
    {
        "folder": "APP04-materialova-laborator",
        "match": "Materiálová laboratoř",
        "name": "Materiálová laboratoř",
        "field": "Vlastnosti látek",
        "symbol": "ρ",
        "summary": "Porovnávej hustotu, hmotnost, vztlak i tepelné vlastnosti různých materiálů.",
        "relation": "ρ = m / V  ·  Fᵥ = ρₖVₚg  ·  Q = mcΔT",
        "idea": "Hustota popisuje, kolik hmotnosti připadá na jednotku objemu. Vztlak závisí na objemu vytlačené kapaliny; ohřev zase na hmotnosti, měrné tepelné kapacitě a změně teploty.",
        "question": "Který vzorek bude plavat a kolik energie potřebuje k zahřátí o stejný počet stupňů?",
        "steps": ["Vyber materiál a změň hmotnost nebo objem vzorku.", "Porovnej výsledek s hustotou okolní kapaliny.", "Ověř tepelnou bilanci nebo skupenskou energii."],
        "limit": "Tabulkové vlastnosti jsou přibližné a závisí na teplotě, čistotě i skupenství. Model nepopisuje všechny materiály a podmínky.",
    },
    {
        "folder": "APP05-vektorovy-kompas-a-kinematicky-pult",
        "match": "Vektorový kompas",
        "name": "Vektorový kompas a kinematický pult",
        "field": "Vektory · kinematika",
        "symbol": "v⃗",
        "summary": "Rozkládej vektory, převáděj souřadnice a sleduj pohyb pomocí grafů a rovnic.",
        "relation": "x = r cos φ  ·  y = r sin φ  ·  v = Δs / Δt",
        "idea": "Vektor má velikost i směr. Kinematika popisuje, jak se poloha mění v čase; sama o sobě neurčuje příčinu pohybu.",
        "question": "Jak se změní složky rychlosti, když tentýž vektor popíšeš v jiné soustavě souřadnic?",
        "steps": ["Přesuň vektor nebo změň jeho velikost a směr.", "Porovnej kartézské a polární souřadnice i výslednici.", "Sleduj grafy s(t), v(t) a a(t) a popiš jejich význam."],
        "limit": "Grafy vycházejí z idealizovaného modelu a zvolených počátečních podmínek; neobsahují měřicí šum ani odpor prostředí, pokud je aplikace výslovně nezapne.",
    },
    {
        "folder": "APP06-teplotni-kompas-a-fazovy-teplomer",
        "match": "Fázový teploměr",
        "name": "Teplotní kompas a fázový teploměr",
        "field": "Teplota · termodynamika",
        "symbol": "T",
        "summary": "Převáděj teplotní stupnice a zkoumej skupenské přeměny i tepelné záření.",
        "relation": "T(K) = t(°C) + 273,15  ·  Q = mcΔT  ·  λₘₐₓT ≈ 2,898 × 10⁻³ m·K",
        "idea": "Teplota souvisí s mikroskopickým pohybem částic, zatímco teplo je energie předávaná mezi tělesy. Při změně skupenství může látka přijímat energii bez růstu teploty.",
        "question": "Proč se při tání dodává teplo, i když teploměr během přeměny téměř stojí?",
        "steps": ["Přepni mezi teplotními stupnicemi a porovnej stejný stav.", "Sleduj, kdy energie mění teplotu a kdy skupenství.", "Změň teplotu zářiče a pozoruj posun maxima spektra."],
        "limit": "Vztahy pro ideální zářič a fázové přeměny jsou modely. Skutečné látky mají tepelné ztráty a vlastnosti závislé na tlaku i složení.",
    },
    {
        "folder": "APP07-akusticky-laboratorni-pult",
        "match": "Akustický laboratorní pult",
        "name": "Zvukový syntezátor a akustický ladič",
        "field": "Zvuk · vlnění",
        "symbol": "f",
        "summary": "Vytvářej tóny, porovnávej frekvence a zkoumej spektrum i hladinu zvuku.",
        "relation": "λ = c / f  ·  fᵣ = |f₁ − f₂|  ·  L = 10 log₁₀(I / I₀)",
        "idea": "Výška tónu souvisí s frekvencí, barva zvuku s jeho spektrálním složením a hlasitost s intenzitou. Decibelová stupnice je logaritmická.",
        "question": "Co uslyšíš, když spojíš dva tóny s téměř stejnou frekvencí?",
        "steps": ["Spusť tón a měň jeho frekvenci i tvar vlny.", "Porovnej základní tón s harmonickými složkami.", "Zkus dva blízké tóny a sleduj vznik rázů."],
        "limit": "Počítačový reproduktor nemusí přesně přehrát celé slyšitelné pásmo. Číselná hladina není kalibrované měření skutečné hlasitosti v místnosti.",
    },
    {
        "folder": "APP08-ohmuv-multimetr-a-kalkulator-obvodu",
        "match": "Ohmův kalkulátor",
        "name": "Multimetr a Ohmův kalkulátor obvodů",
        "field": "Elektřina · obvody",
        "symbol": "U",
        "summary": "Propojuj napětí, proud a odpor, čti schémata a ověřuj zapojení rezistorů.",
        "relation": "U = RI  ·  P = UI  ·  Rₛ = ΣR  ·  1/Rₚ = Σ(1/R)",
        "idea": "Napětí vyjadřuje rozdíl elektrických potenciálů, proud tok náboje a odpor omezení proudu. U ideálního rezistoru jsou napětí a proud přímo úměrné.",
        "question": "Jak se změní proud, když při stejném odporu zdvojnásobíš napětí?",
        "steps": ["Nastav dvě známé veličiny a dopočítej třetí.", "Sestav sériové nebo paralelní zapojení a porovnej ekvivalentní odpor.", "Při práci s reálným multimetrem měř napětí paralelně a proud sériově."],
        "limit": "Ohmův zákon platí pro ohmické prvky v daném rozsahu. Simulace nechrání před chybným zapojením skutečného přístroje ani neudává reálnou přesnost.",
    },
    {
        "folder": "APP09-moderni-fyzikalni-orloj",
        "match": "Moderní fyzikální orloj",
        "name": "Moderní fyzikální orloj",
        "field": "Čas · Země · vesmír",
        "symbol": "t",
        "summary": "Propojuj kalendáře, časová pásma, fáze Měsíce, roční období a kosmické časové škály.",
        "relation": "1 den ≈ 24 h  ·  oběh Země ≈ 1 rok  ·  synodický měsíc ≈ 29,5 dne",
        "idea": "Den souvisí s rotací Země, rok s jejím oběhem kolem Slunce a fáze Měsíce s měnící se geometrií Slunce–Země–Měsíc. Roční období způsobuje sklon zemské osy.",
        "question": "Proč mají dvě místa na Zemi současně odlišný místní čas a proč se během roku mění délka dne?",
        "steps": ["Změň datum a porovnej kalendářní systémy.", "Vyber města v různých časových pásmech.", "Sleduj fázi Měsíce, osvětlení Země a časovou škálu."],
        "limit": "Kalendářní a astronomické cykly se neskládají do přesných celých dnů; kalendáře používají pravidla vyrovnání. Vizualizace zjednodušuje měřítka a oběžné dráhy.",
    },
    {
        "folder": "APP10-meritko-vesmiru-a-delky",
        "match": "Komparátor délek",
        "name": "Měřítko vesmíru a komparátor délek",
        "field": "Rozměry · kosmologie",
        "symbol": "10ˣ",
        "summary": "Přecházej od mikrosvěta ke galaxiím a porovnávej délky přes mnoho řádů velikosti.",
        "relation": "log₁₀(L₂ / L₁)  ·  pozorovatelný vesmír ≈ 8,8 × 10²⁶ m",
        "idea": "Logaritmická osa zachovává poměr, nikoli rozdíl: stejně dlouhý krok může znamenat desetinásobnou změnu na libovolném měřítku.",
        "question": "Kolik řádů velikosti dělí atomové jádro od Země nebo pozorovatelného vesmíru?",
        "steps": ["Vyber objekt z mikrosvěta, běžného života nebo kosmu.", "Přepni měřítko a přečti mocninu deseti.", "Porovnej dva objekty poměrem jejich délek."],
        "limit": "Rozměry částic a hranice pozorovatelného vesmíru jsou modelové či odvozené hodnoty s nejistotou. Grafické měřítko není lineární.",
    },
)

MATERIAL_LEADS = {
    "01": "Připrav si misi doprovodným čtením, podcastem, ilustrací a videi o pohybu i pádu.",
    "02": "Propoj práci s nakloněnou rovinou s doprovodným čtením, podcastem a videi o tření.",
    "03": "Doplň rozbor brzdné dráhy čtením, podcastem a dvěma krátkými videi.",
    "04": "Doporučené čtení rozšiřuje rozklad sil a jejich skládání.",
    "05": "Doprovodný text rozšiřuje model Atwoodova stroje a pohyb soustavy.",
    "06": "Doporučené čtení pomůže sledovat přeměny mechanické energie a vliv tření.",
    "07": "Před porovnáním srážek si projdi doprovodný text.",
    "08": "Doprovodné čtení propojuje práci, výkon a účinnost.",
    "09": "Text rozšiřuje principy kladek a jednoduchých strojů.",
    "10": "Doporučené čtení propojuje hybnost s balistickým kyvadlem.",
    "26": "Před experimenty si projdi doprovodné čtení k nábojům a elektrickému poli.",
    "27": "Doplň si model obvodu čtením, obrazovou ukázkou a filmem o skryté závadě.",
    "28": "Propoj model zdroje napětí s doprovodným čtením, podcastem, filmem a přehledovým obrázkem.",
    "29": "Doporučený text propojuje magnetické pole proudu s působením na pohybující se náboj.",
    "30": "Čtení, podcasty, video a infografika rozšiřují téma indukce a přenosu energie.",
}


def text_only(markup: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", " ", markup))).strip()


def discover_lessons() -> dict[str, list[dict[str, str]]]:
    result: dict[str, list[dict[str, str]]] = {}
    for chapter in CHAPTERS:
        chapter_dir = ROOT / chapter["number"]
        lessons: list[dict[str, str]] = []
        for lesson_dir in sorted(chapter_dir.glob("LAB*")):
            page = lesson_dir / "index.html"
            if not page.is_file():
                continue
            source = page.read_text(encoding="utf-8-sig")
            match = re.search(r"<title[^>]*>(.*?)</title>", source, re.I | re.S)
            title = text_only(match.group(1)) if match else lesson_dir.name
            title = re.sub(r"^LAB\s*\d+\s*[|–-]\s*", "", title, flags=re.I)
            number_match = re.search(r"LAB(\d+)", lesson_dir.name, re.I)
            number = number_match.group(1) if number_match else lesson_dir.name
            lessons.append({
                "number": number,
                "title": title,
                "href": f"{chapter['number']}/{lesson_dir.name}/index.html",
            })
        if not lessons:
            raise SystemExit(f"Kapitola {chapter['number']} neobsahuje žádnou lekci s index.html.")
        result[chapter["number"]] = lessons
    return result


def discover_assistants() -> list[dict[str, str]]:
    apps: list[dict[str, str]] = []
    for data in ASSISTANTS:
        folder = ROOT / "00" / data["folder"]
        application = folder / "aplikace.html"
        if not application.is_file():
            raise SystemExit(f"Chybí aplikace v podsložce {folder.relative_to(ROOT)}.")
        source = application.read_text(encoding="utf-8-sig")
        match = re.search(r"<title[^>]*>(.*?)</title>", source, re.I | re.S)
        original_title = text_only(match.group(1)) if match else data["name"]
        apps.append({
            **data,
            "title": original_title,
            "href": f"00/{data['folder']}/index.html",
        })
    return apps


def shared_head(title: str, description: str, prefix: str = "") -> str:
    return f"""<!doctype html>
<html lang="cs">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="{html.escape(description, quote=True)}">
  <meta name="theme-color" content="#081421">
  <title>{html.escape(title)} | Virtuální fyzikální laboratoř</title>
  <link rel="stylesheet" href="{prefix}assets/portal.css">
  <script src="{prefix}assets/portal.js" defer></script>
</head>"""


def chapter_card(chapter: dict[str, str], lessons: list[dict[str, str]]) -> str:
    number = chapter["number"]
    return f"""
      <a class="chapter-card accent-{number}" href="{number}/index.html">
        <span class="chapter-card-top"><span>OBLAST {number}</span><span>{html.escape(chapter['field'])}</span></span>
        <span class="chapter-symbol" aria-hidden="true">{html.escape(chapter['symbol'])}</span>
        <span class="chapter-name">{html.escape(chapter['title'])}</span>
        <span class="chapter-description">{html.escape(chapter['description'])}</span>
        <span class="chapter-card-bottom"><span><strong>{len(lessons):02d}</strong> lekcí</span><span class="arrow">Prozkoumat <span aria-hidden="true">↗</span></span></span>
      </a>"""


def assistant_card(app: dict[str, str], href: str) -> str:
    return f"""
      <a class="assistant-card" href="{href}">
        <span class="assistant-card-top"><span>{html.escape(app['field'])}</span><span>{app['folder'][:5]}</span></span>
        <span class="assistant-symbol" aria-hidden="true">{html.escape(app['symbol'])}</span>
        <span class="assistant-card-name">{html.escape(app['name'])}</span>
        <span class="assistant-card-summary">{html.escape(app['summary'])}</span>
        <span class="assistant-card-bottom">Otevřít pomůcku <span aria-hidden="true">↗</span></span>
      </a>"""


def home_lesson_item(chapter: dict[str, str], lesson: dict[str, str]) -> str:
    search = f"{chapter['title']} {chapter['field']} LAB {lesson['number']} {lesson['title']}"
    return f"""
      <li data-search-item data-search="{html.escape(search, quote=True)}">
        <a class="search-result" href="{lesson['href']}">
          <span class="search-result-number">LAB {lesson['number']}</span>
          <span class="search-result-title">{html.escape(lesson['title'])}</span>
          <span class="search-result-chapter">{html.escape(chapter['title'])}</span>
          <span aria-hidden="true" class="search-result-arrow">↗</span>
        </a>
      </li>"""


def render_home(
    lessons_by_chapter: dict[str, list[dict[str, str]]],
    assistants: list[dict[str, str]],
) -> str:
    total = sum(len(items) for items in lessons_by_chapter.values())
    cards = "".join(chapter_card(c, lessons_by_chapter[c["number"]]) for c in CHAPTERS)
    results = "".join(
        home_lesson_item(chapter, lesson)
        for chapter in CHAPTERS
        for lesson in lessons_by_chapter[chapter["number"]]
    )
    assistant_cards = "".join(
        assistant_card(app, app["href"]) for app in assistants
    )
    description = f"Vstupní portál do virtuální fyzikální laboratoře: {len(CHAPTERS)} oblastí a {total} interaktivních výukových lekcí."
    return f"""{shared_head("Virtuální fyzikální laboratoř", description)}
<body data-page="home">
  <a class="skip-link" href="#obsah">Přeskočit na obsah</a>
  <header class="site-header">
    <a class="brand" href="./" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav" aria-label="Hlavní navigace"><a href="#kapitoly">Kapitoly</a><a href="#hledat">Najít lekci</a></nav>
  </header>
  <main id="obsah">
    <section class="home-hero">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-copy">
        <p class="eyebrow"><span class="eyebrow-dot"></span> MÍSTO, KDE SE VZORCE DÁVAJÍ DO POHYBU</p>
        <h1>Fyzika se nejlépe<br><span>pozná v akci.</span></h1>
        <p class="hero-lede">Zkoumej, měř, měň podmínky a objevuj zákonitosti, které stojí za světem kolem nás.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#kapitoly">Vybrat oblast <span aria-hidden="true">↓</span></a>
          <button class="button button-quiet" id="surprise-button" type="button">Překvapit mě <span aria-hidden="true">↗</span></button>
        </div>
        <a class="surprise-result" id="surprise-result" href="01/LAB01/index.html" hidden></a>
        <div class="hero-stats" aria-label="Rozsah laboratoře">
          <div><strong>{len(CHAPTERS):02d}</strong><span>oblastí fyziky</span></div>
          <div><strong>{total:02d}</strong><span>interaktivních lekcí</span></div>
          <div><strong>∞</strong><span>otázek k objevování</span></div>
        </div>
      </div>
      <figure class="hero-figure" aria-label="Schematické znázornění oběžné dráhy a vektorů rychlosti a síly">
        <svg viewBox="0 0 520 420" role="img" aria-labelledby="orbit-title orbit-description">
          <title id="orbit-title">Pohyb tělesa v gravitačním poli</title>
          <desc id="orbit-description">Těleso se pohybuje po zakřivené dráze; vektory rychlosti a gravitační síly ukazují různé směry.</desc>
          <defs><radialGradient id="core" cx="50%" cy="48%" r="52%"><stop offset="0" stop-color="#fbbf24" stop-opacity=".5"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient><linearGradient id="track" x1="30" y1="360" x2="470" y2="80"><stop stop-color="#38bdf8" stop-opacity=".15"/><stop offset=".5" stop-color="#67e8f9"/><stop offset="1" stop-color="#fbbf24"/></linearGradient><marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#67e8f9"/></marker><marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" fill="#fbbf24"/></marker></defs>
          <circle cx="270" cy="210" r="174" fill="url(#core)"/><circle cx="270" cy="210" r="44" fill="#fbbf24" fill-opacity=".08" stroke="#fbbf24" stroke-opacity=".6"/><circle cx="270" cy="210" r="25" fill="#fbbf24" fill-opacity=".9"/><circle cx="270" cy="210" r="10" fill="#fff7cc"/>
          <ellipse cx="270" cy="210" rx="212" ry="104" transform="rotate(-28 270 210)" fill="none" stroke="#dbeafe" stroke-opacity=".12" stroke-dasharray="3 9"/>
          <path d="M52 329C115 104 262 45 390 123C467 169 429 260 334 292C254 319 168 292 122 236" fill="none" stroke="url(#track)" stroke-width="2.5"/><circle cx="390" cy="123" r="9" fill="#effaff" stroke="#67e8f9" stroke-width="4"/>
          <path d="M387 119L329 91" stroke="#67e8f9" stroke-width="2" marker-end="url(#arrow-cyan)"/><path d="M390 123L315 181" stroke="#fbbf24" stroke-width="2" marker-end="url(#arrow-amber)"/>
          <text x="298" y="82" fill="#a5f3fc" font-size="15" font-family="ui-monospace,monospace">v</text><text x="298" y="196" fill="#fcd34d" font-size="15" font-family="ui-monospace,monospace">F<tspan baseline-shift="sub" font-size="10">g</tspan></text>
          <text x="46" y="375" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">POZOROVÁNÍ</text><path d="M46 390H140" stroke="#38bdf8" stroke-opacity=".65"/><text x="332" y="355" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">MODEL → DŮKAZ</text>
          <circle cx="114" cy="122" r="2" fill="#f8fafc" fill-opacity=".7"/><circle cx="457" cy="298" r="2" fill="#f8fafc" fill-opacity=".7"/><circle cx="177" cy="49" r="1.5" fill="#f8fafc" fill-opacity=".6"/><circle cx="84" cy="267" r="1.5" fill="#f8fafc" fill-opacity=".5"/><circle cx="464" cy="179" r="1.5" fill="#f8fafc" fill-opacity=".6"/>
        </svg>
        <figcaption>Trajektorie je otázka. Měření je začátek odpovědi.</figcaption>
      </figure>
      <a class="scroll-cue" href="#kapitoly"><span aria-hidden="true">↓</span> PROJÍT LABORATOŘ</a>
    </section>
    <section class="content-section" id="kapitoly">
      <div class="section-heading"><div><p class="eyebrow">VYBER SI SMĚR</p><h2>Devět cest fyzikou</h2></div><p>Každá oblast otevírá sadu praktických misí, simulací a badatelských úloh.</p></div>
      <div class="chapter-grid">{cards}
      </div>
    </section>
    <section class="assistant-section" id="svet-kolem-nas">
      <div class="section-heading">
        <div><p class="eyebrow">MALÉ NÁSTROJE · VELKÉ SOUVISLOSTI</p><h2>Svět kolem nás</h2><p class="assistant-subtitle">Interaktivní pomocníci</p></div>
        <p>Od tlaku pod hladinou po měřítko vesmíru: deset samostatných laboratoří k rychlému zkoumání i výpočtům.</p>
      </div>
      <div class="assistant-grid">{assistant_cards}
      </div>
      <a class="assistant-directory-link" href="00/index.html">Otevřít přehled všech pomocníků <span aria-hidden="true">↗</span></a>
    </section>
    <section class="search-section" id="hledat">
      <div class="search-copy"><p class="eyebrow">MÁŠ KONKRÉTNÍ OTÁZKU?</p><h2>Najdi svou lekci</h2><p>Hledej podle tématu, čísla laboratoře nebo fyzikální oblasti.</p></div>
      <label class="search-box"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="např. rezonance, tlak, LAB 27…" autocomplete="off" aria-controls="home-results"></label>
      <div class="search-panel" id="home-results" hidden>
        <div class="search-panel-head"><span id="search-count" aria-live="polite"></span><span>Vyber lekci a začni zkoumat <span aria-hidden="true">↗</span></span></div>
        <ul class="search-results">{results}
        </ul>
        <p id="no-results" class="no-results" hidden>Nic jsme nenašli. Zkus jiné slovo nebo číslo lekce.</p>
      </div>
    </section>
  </main>
  <footer class="site-footer"><a class="brand brand-small" href="./"><span class="brand-mark" aria-hidden="true">φ</span><span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span></a><p>Učení začíná dobrou otázkou.</p><span>{len(CHAPTERS):02d} oblastí · {total} lekcí</span></footer>
</body>
</html>"""


def render_assistant_catalog(assistants: list[dict[str, str]]) -> str:
    cards = "".join(
        assistant_card(app, f"{app['folder']}/index.html") for app in assistants
    )
    return f"""{shared_head("Svět kolem nás: Interaktivní pomocníci", "Deset interaktivních fyzikálních pomůcek pro měření, převody, modelování a objevování.", "../")}
<body data-page="assistant-catalog">
  <a class="skip-link" href="#pomucky">Přeskočit na pomůcky</a>
  <header class="site-header">
    <a class="brand" href="../" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav" aria-label="Drobečková navigace"><a href="../">Domů</a><span aria-hidden="true">/</span><span>Interaktivní pomocníci</span></nav>
  </header>
  <main id="pomucky">
    <section class="assistant-directory-hero">
      <p class="eyebrow">SVĚT KOLEM NÁS</p><h1>Interaktivní pomocníci</h1>
      <p class="hero-lede">Prohlédni si fyzikální nástroje, vyber si otázku a rovnou měň hodnoty v aplikaci.</p>
      <div class="chapter-facts"><span><strong>{len(assistants):02d}</strong> samostatných aplikací</span><span><strong>10</strong> oblastí každodenní i kosmické fyziky</span></div>
    </section>
    <section class="assistant-directory-grid">{cards}</section>
    <a class="back-link" href="../"><span aria-hidden="true">←</span> Zpět na hlavní portál</a>
  </main>
  <footer class="site-footer"><a class="brand brand-small" href="../"><span class="brand-mark" aria-hidden="true">φ</span><span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span></a><p>Svět kolem nás · Interaktivní pomocníci</p><span>Virtuální fyzikální laboratoř</span></footer>
</body>
</html>"""


def render_assistant_page(app: dict[str, str]) -> str:
    steps = "".join(
        f'<li><span class="assistant-step-number">{index:02d}</span><span>{html.escape(step)}</span></li>'
        for index, step in enumerate(app["steps"], start=1)
    )
    title = html.escape(app["name"])
    head = shared_head(app["name"], app["summary"], "../../")
    head = head.replace(
        "</head>",
        '<link rel="stylesheet" href="../../assets/assistant.css">\n'
        '<script src="../../assets/assistant.js" defer></script>\n</head>',
    )
    return f"""{head}
<body data-page="assistant">
  <a class="skip-link" href="#aplikace">Přeskočit k aplikaci</a>
  <header class="site-header">
    <a class="brand" href="../../" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav" aria-label="Drobečková navigace"><a href="../../">Domů</a><span aria-hidden="true">/</span><a href="../index.html">Interaktivní pomocníci</a></nav>
  </header>
  <main>
    <section class="assistant-page-hero">
      <p class="eyebrow">SVĚT KOLEM NÁS <span class="eyebrow-divider">/</span> {app['folder'][:5]}</p>
      <h1>{title}</h1>
      <p class="hero-lede">{html.escape(app['summary'])}</p>
      <div class="assistant-topic">{html.escape(app['field'])}</div>
    </section>
    <section class="assistant-context" aria-label="Fyzikální souvislosti">
      <article class="assistant-info-card formula-card"><p class="eyebrow">VZTAH PRO BADATELE</p><p class="assistant-formula"><code>{html.escape(app['relation'])}</code></p></article>
      <article class="assistant-info-card"><p class="eyebrow">DŮLEŽITÁ SOUVISLOST</p><p>{html.escape(app['idea'])}</p></article>
      <article class="assistant-info-card question-card"><p class="eyebrow">ZKUS NEJDŘÍV ODHAD</p><p>{html.escape(app['question'])}</p></article>
    </section>
    <section class="assistant-steps">
      <div><p class="eyebrow">BADATELSKÝ POSTUP</p><h2>Nejdřív předpověď, potom pokus</h2></div>
      <ol>{steps}</ol>
    </section>
    <section class="assistant-workspace" id="aplikace">
      <div class="assistant-workspace-head">
        <div><p class="eyebrow">INTERAKTIVNÍ APLIKACE</p><h2>Otevři přístrojovou desku</h2></div>
        <a class="button button-primary" href="aplikace.html" target="_blank" rel="noopener">Otevřít samostatně <span aria-hidden="true">↗</span></a>
      </div>
      <iframe class="assistant-frame" id="assistant-frame" src="aplikace.html" title="{title} — interaktivní aplikace" loading="lazy" allow="fullscreen"></iframe>
      <p class="assistant-frame-note">Aplikace běží přímo v prohlížeči. Pokud se nenačte nebo potřebuješ větší pracovní plochu, otevři ji samostatně.</p>
    </section>
    <section class="assistant-takeaway">
      <div><p class="eyebrow">CO SI ODNÉST</p><h2>Model pomáhá přemýšlet. Měření rozhoduje.</h2></div>
      <p>{html.escape(app['limit'])}</p>
    </section>
    <a class="back-link" href="../index.html"><span aria-hidden="true">←</span> Zpět na všechny interaktivní pomocníky</a>
  </main>
  <footer class="site-footer"><a class="brand brand-small" href="../../"><span class="brand-mark" aria-hidden="true">φ</span><span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span></a><p>{title}</p><a href="../index.html">Interaktivní pomocníci</a></footer>
</body>
</html>"""


def chapter_lesson_item(chapter: dict[str, str], lesson: dict[str, str], position: int) -> str:
    search = f"LAB {lesson['number']} {lesson['title']} {chapter['title']} {chapter['field']}"
    return f"""
        <li class="lesson-row" data-search-item data-search="{html.escape(search, quote=True)}">
          <span class="lesson-index">{position:02d}<i></i></span>
          <a class="lesson-link" href="../{lesson['href']}">
            <span class="lesson-number">LAB {lesson['number']}</span>
            <span class="lesson-title">{html.escape(lesson['title'])}</span>
            <span class="lesson-open">Otevřít lekci <span aria-hidden="true">↗</span></span>
          </a>
        </li>"""


def render_chapter(chapter: dict[str, str], lessons: list[dict[str, str]], total: int) -> str:
    number = chapter["number"]
    title = html.escape(chapter["title"])
    description = html.escape(chapter["description"])
    items = "".join(chapter_lesson_item(chapter, lesson, i) for i, lesson in enumerate(lessons, 1))
    return f"""{shared_head(f"Kapitola {number}: {chapter['title']}", chapter['description'], "../")}
<body data-page="chapter">
  <a class="skip-link" href="#lekce">Přeskočit na lekce</a>
  <header class="site-header">
    <a class="brand" href="../" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav" aria-label="Drobečková navigace"><a href="../">Všechny oblasti</a><span aria-hidden="true">/</span><span>Kapitola {number}</span></nav>
  </header>
  <main id="obsah">
    <section class="chapter-hero accent-{number}">
      <div class="chapter-hero-copy">
        <p class="eyebrow">KAPITOLA {number} <span class="eyebrow-divider">/</span> {html.escape(chapter['field']).upper()}</p>
        <h1>{title}</h1>
        <p class="hero-lede">{description}</p>
        <div class="chapter-facts"><span><strong>{len(lessons):02d}</strong> lekcí v této kapitole</span><span><strong>{total:02d}</strong> lekcí v celé laboratoři</span></div>
      </div>
      <div class="chapter-orbit" aria-hidden="true"><span class="orbit-ring orbit-ring-one"></span><span class="orbit-ring orbit-ring-two"></span><span class="orbit-core">{html.escape(chapter['symbol'])}</span><span class="orbit-dot"></span><span class="orbit-label">LAB / {number}</span></div>
    </section>
    <section class="chapter-lessons" id="lekce">
      <div class="section-heading"><div><p class="eyebrow">PRAKTICKÉ MISE</p><h2>Vstup do lekce</h2></div><p>Každá lekce propojuje fyzikální model s pozorováním a vlastním rozhodnutím.</p></div>
      <label class="search-box chapter-search"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Filtrovat lekce…" autocomplete="off" aria-controls="chapter-results"></label>
      <div class="lesson-list-panel" id="chapter-results">
        <p class="chapter-result-count" id="search-count" aria-live="polite">{len(lessons)} lekcí v této kapitole</p>
        <ol class="lesson-list">{items}
        </ol>
        <p id="no-results" class="no-results" hidden>V této kapitole takovou lekci nenajdeme. Zkus jiný výraz.</p>
      </div>
      <a class="back-link" href="../"><span aria-hidden="true">←</span> Zpět na všechny oblasti</a>
    </section>
  </main>
  <footer class="site-footer"><a class="brand brand-small" href="../"><span class="brand-mark" aria-hidden="true">φ</span><span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span></a><p>Kapitola {number} · {title}</p><span>Virtuální fyzikální laboratoř</span></footer>
</body>
</html>"""


def resource_card(kind: str, resource: Path, lesson_dir: Path, lesson_number: str) -> str:
    href = quote(resource.relative_to(lesson_dir).as_posix(), safe="/._,-")
    title = resource.stem.replace("_", " ")
    if kind == "text":
        title = f"Doprovodné čtení k lekci {lesson_number}"
        return f"""
        <article class="material-card">
          <p class="material-type">Doporučený text · PDF</p>
          <h3>{html.escape(title)}</h3>
          <p>Text pro přípravu nebo další čtení k tématu lekce.</p>
          <a class="material-link" href="{href}" target="_blank" rel="noopener">Otevřít text (PDF) <span aria-hidden="true">↗</span></a>
        </article>"""
    if kind == "audio":
        return f"""
        <article class="material-card">
          <p class="material-type">Podcast · audio</p>
          <h3>{html.escape(title)}</h3>
          <p>Doplňující poslech k tématu lekce.</p>
          <audio controls preload="none"><source src="{href}" type="audio/mp4">Přehrávání není podporováno.</audio>
          <p class="material-fallback">Pokud přehrávač nefunguje, <a href="{href}">otevři audio soubor</a>.</p>
        </article>"""
    if kind == "video":
        return f"""
        <article class="material-card">
          <p class="material-type">Video · doporučené doplnění</p>
          <h3>{html.escape(title)}</h3>
          <p>Doplňující video k tématu lekce.</p>
          <video controls preload="none" playsinline><source src="{href}" type="video/mp4">Přehrávání není podporováno.</video>
          <p class="material-fallback">Pokud přehrávač nefunguje, <a href="{href}">otevři video soubor</a>.</p>
        </article>"""
    return f"""
        <article class="material-card">
          <p class="material-type">Obrazový materiál</p>
          <h3>{html.escape(title)}</h3>
          <a class="material-illustration" href="{href}" target="_blank" rel="noopener">
            <img src="{href}" alt="Doprovodná ilustrace k lekci {lesson_number}" loading="lazy" decoding="async">
          </a>
          <p class="material-caption">Obrazové doplnění k tématu LAB {lesson_number}.</p>
        </article>"""


def ensure_recommended_materials(lesson_dir: Path) -> None:
    number_match = re.search(r"LAB(\d+)", lesson_dir.name, re.I)
    if not number_match:
        return
    number = number_match.group(1)
    page = lesson_dir / "index.html"
    source = page.read_text(encoding="utf-8")
    source = re.sub(
        r"\n?<section class=\"recommended-materials\".*?</section>\n?",
        "",
        source,
        flags=re.I | re.S,
    )
    items: list[str] = []
    for folder_name in ("text", "texty"):
        folder = lesson_dir / folder_name
        if folder.is_dir():
            items.extend(
                resource_card("text", resource, lesson_dir, number)
                for resource in sorted(folder.glob("*.pdf"))
            )
    for kind, folder_name, pattern in (
        ("audio", "audio", "*.m4a"),
        ("video", "video", "*.mp4"),
        ("image", "images", "*.png"),
    ):
        folder = lesson_dir / folder_name
        if folder.is_dir():
            items.extend(
                resource_card(kind, resource, lesson_dir, number)
                for resource in sorted(folder.glob(pattern))
            )
    if not items:
        if "recommendations.css" in source:
            source = source.replace(
                '<link rel="stylesheet" href="../../assets/recommendations.css">',
                "",
            )
            page.write_text(source, encoding="utf-8")
        return
    intro = re.search(
        r"<section\b[^>]*\bid=[\"']uvod[\"'][^>]*>.*?</section>",
        source,
        re.I | re.S,
    )
    if not intro:
        raise SystemExit(f"Úvodní sekce nebyla nalezena: {page.relative_to(ROOT)}")
    lead = MATERIAL_LEADS.get(number, "Doplňující materiály k tématu této lekce.")
    block = (
        '\n<section class="recommended-materials" aria-labelledby="supplement-title">'
        '<div class="recommended-heading"><p class="eyebrow">DOPORUČENÉ DOPLNĚNÍ</p>'
        f'<h2 id="supplement-title">Prohlub si téma</h2><p>{html.escape(lead)}</p></div>'
        '<div class="recommended-grid">' + "".join(items) + "</div></section>\n"
    )
    source = source[:intro.end()] + block + source[intro.end():]
    if "recommendations.css" not in source:
        source = source.replace(
            "</head>",
            '<link rel="stylesheet" href="../../assets/recommendations.css"></head>',
            1,
        )
    page.write_text(source, encoding="utf-8")


def ensure_lesson_navigation(lesson_dir: Path) -> None:
    chapter_number = lesson_dir.parent.name
    page = lesson_dir / "index.html"
    source = page.read_text(encoding="utf-8")
    header_match = re.search(
        r"<header\b[^>]*class=[\"'][^\"']*\btop\b[^\"']*[\"'][^>]*>.*?</header>",
        source,
        re.I | re.S,
    )
    if not header_match:
        raise SystemExit(f"Hlavička lekce nebyla nalezena: {page.relative_to(ROOT)}")
    header = header_match.group(0)
    if "project-home" not in header:
        logo_match = re.search(r"<div\b[^>]*class=[\"'][^\"']*\bbrand\b[^\"']*[\"'][^>]*>", header, re.I)
        if not logo_match:
            raise SystemExit(f"Logo lekce nebylo nalezeno: {page.relative_to(ROOT)}")
        close = header.find("</div>", logo_match.end())
        if close < 0:
            raise SystemExit(f"Logo lekce nemá uzavírací prvek: {page.relative_to(ROOT)}")
        anchor = (
            '<a class="brand project-home" href="../../index.html" target="_top" '
            'aria-label="Virtuální fyzikální laboratoř – úvod">'
        )
        header = (
            header[:logo_match.start()]
            + anchor
            + header[logo_match.end():close]
            + "</a>"
            + header[close + len("</div>"):]
        )
    if "chapter-return" not in header:
        wrap_close = header.rfind("</div>")
        back = (
            f'<a class="chapter-return" href="../index.html" target="_top">'
            f'<span aria-hidden="true">←</span> Kapitola {chapter_number}</a>'
        )
        header = header[:wrap_close] + back + header[wrap_close:]
    source = source[:header_match.start()] + header + source[header_match.end():]
    if "lab-navigation.css" not in source:
        source = source.replace(
            "</head>",
            '<link rel="stylesheet" href="../../assets/lab-navigation.css"></head>',
            1,
        )
    page.write_text(source, encoding="utf-8")

    nav = (
        '<nav class="global-lab-nav" aria-label="Navigace projektu">'
        '<a class="global-lab-home" href="../../index.html" target="_top">'
        '<span class="global-lab-mark" aria-hidden="true">φ</span>'
        '<span>Virtuální fyzikální laboratoř</span></a>'
        f'<a class="global-lab-chapter" href="../index.html" target="_top">'
        f'<span aria-hidden="true">←</span> Kapitola {chapter_number}</a></nav>'
    )
    for experiment in lesson_dir.glob("*.html"):
        if experiment.name == "index.html":
            continue
        experiment_source = experiment.read_text(encoding="utf-8")
        if "global-lab-nav" not in experiment_source:
            body = re.search(r"<body\b[^>]*>", experiment_source, re.I)
            if body:
                experiment_source = (
                    experiment_source[:body.end()]
                    + nav
                    + experiment_source[body.end():]
                )
        if "lab-navigation.css" not in experiment_source:
            experiment_source = experiment_source.replace(
                "</head>",
                '<link rel="stylesheet" href="../../assets/lab-navigation.css"></head>',
                1,
            )
        experiment.write_text(experiment_source, encoding="utf-8")


def ensure_assistant_source_navigation(app_dir: Path) -> None:
    application = app_dir / "aplikace.html"
    source = application.read_text(encoding="utf-8")
    if "global-app-nav" not in source:
        body = re.search(r"<body\b[^>]*>", source, re.I)
        if body:
            nav = (
                '<nav class="global-lab-nav global-app-nav" aria-label="Navigace projektu">'
                '<a class="global-lab-home" href="../../index.html" target="_top">'
                '<span class="global-lab-mark" aria-hidden="true">φ</span>'
                '<span>Virtuální fyzikální laboratoř</span></a>'
                '<a class="global-lab-chapter" href="../index.html" target="_top">'
                '<span aria-hidden="true">←</span> Pomocníci</a></nav>'
            )
            source = source[:body.end()] + nav + source[body.end():]
    if "lab-navigation.css" not in source:
        source = source.replace(
            "</head>",
            '<link rel="stylesheet" href="../../assets/lab-navigation.css"></head>',
            1,
        )
    application.write_text(source, encoding="utf-8")


def copy_public_tree(output: Path) -> None:
    output.mkdir(parents=True, exist_ok=True)
    for chapter_number in ("00", *(chapter["number"] for chapter in CHAPTERS)):
        shutil.copytree(
            ROOT / chapter_number,
            output / chapter_number,
            dirs_exist_ok=True,
            ignore=shutil.ignore_patterns("README.txt", "*.tex", "__pycache__"),
        )
    shutil.copy2(ROOT / "index.html", output / "index.html")
    shutil.copytree(ROOT / "assets", output / "assets", dirs_exist_ok=True)
    (output / ".nojekyll").touch()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", default="_site", help="cílová složka pro hotový web (výchozí: _site)")
    args = parser.parse_args()
    lessons_by_chapter = discover_lessons()
    assistants = discover_assistants()
    total = sum(len(items) for items in lessons_by_chapter.values())
    for chapter in CHAPTERS:
        for lesson_dir in sorted((ROOT / chapter["number"]).glob("LAB*")):
            ensure_lesson_navigation(lesson_dir)
            ensure_recommended_materials(lesson_dir)
    (ROOT / "index.html").write_text(
        render_home(lessons_by_chapter, assistants), encoding="utf-8"
    )
    (ROOT / "00" / "index.html").write_text(
        render_assistant_catalog(assistants), encoding="utf-8"
    )
    for app in assistants:
        app_dir = ROOT / "00" / app["folder"]
        ensure_assistant_source_navigation(app_dir)
        (app_dir / "index.html").write_text(
            render_assistant_page(app), encoding="utf-8"
        )
    for chapter in CHAPTERS:
        (ROOT / chapter["number"] / "index.html").write_text(
            render_chapter(chapter, lessons_by_chapter[chapter["number"]], total),
            encoding="utf-8",
        )
    output = Path(args.output)
    if not output.is_absolute():
        output = ROOT / output
    output = output.resolve()
    if output == ROOT or any(
        output == ROOT / number
        for number in ("00", *(c["number"] for c in CHAPTERS))
    ):
        raise SystemExit("Výstupní složka nesmí přepsat zdrojové stránky.")
    copy_public_tree(output)
    print(
        f"Vygenerováno {len(CHAPTERS)} kapitol, {total} lekcí a "
        f"{len(assistants)} pomocníků do {output}"
    )


if __name__ == "__main__":
    main()
