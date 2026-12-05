#!/usr/bin/env python3
"""Generate the physics-lab portal pages and a GitHub Pages-ready site folder."""

from __future__ import annotations

import argparse
import html
import re
import shutil
from urllib.parse import quote
from pathlib import Path

from assistant_lessons import GROUPS, LESSONS, Lesson
from assistant_pages import lesson_groups, render_lesson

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


def discover_assistants() -> tuple[Lesson, ...]:
    for lesson in LESSONS:
        folder = ROOT / "00" / lesson.folder
        application = folder / "aplikace.html"
        if not application.is_file():
            raise SystemExit(f"Chybí aplikace v podsložce {folder.relative_to(ROOT)}.")
    return LESSONS


def shared_head(
    title: str, description: str, prefix: str = "", *, assistants: bool = False, lesson: bool = False
) -> str:
    assets = f'  <link rel="stylesheet" href="{prefix}assets/assistant.css">\n' if assistants else ""
    if lesson:
        assets += f'  <script src="{prefix}assets/assistant.js" defer></script>\n'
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
{assets}</head>"""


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


def home_lesson_item(
    chapter: dict[str, str], lesson: dict[str, str], number_prefix: str = "LAB"
) -> str:
    search = f"{chapter['title']} {chapter['field']} {number_prefix} {lesson['number']} {lesson['title']}"
    return f"""
      <li data-search-item data-search="{html.escape(search, quote=True)}">
        <a class="search-result" href="{lesson['href']}">
          <span class="search-result-number">{number_prefix} {lesson['number']}</span>
          <span class="search-result-title">{html.escape(lesson['title'])}</span>
          <span class="search-result-chapter">{html.escape(chapter['title'])}</span>
          <span aria-hidden="true" class="search-result-arrow">↗</span>
        </a>
      </li>"""


def render_home(
    lessons_by_chapter: dict[str, list[dict[str, str]]],
    assistants: tuple[Lesson, ...],
) -> str:
    total = sum(len(items) for items in lessons_by_chapter.values())
    cards = "".join(chapter_card(c, lessons_by_chapter[c["number"]]) for c in CHAPTERS)
    results = "".join(
        home_lesson_item(chapter, lesson)
        for chapter in CHAPTERS
        for lesson in lessons_by_chapter[chapter["number"]]
    )
    results += "".join(home_lesson_item(
        {"title": "Svět kolem nás", "field": f"{app.field} {app.instrument} {app.summary}"},
        {"number": app.folder[3:5], "title": app.title, "href": f"00/{app.folder}/index.html"},
        number_prefix="APP",
    ) for app in assistants)
    description = f"Vstupní portál do virtuální fyzikální laboratoře: {len(CHAPTERS)} oblastí a {total} interaktivních výukových lekcí."
    return f"""{shared_head("Virtuální fyzikální laboratoř", description, assistants=True)}
<body data-page="home">
  <a class="skip-link" href="#obsah">Přeskočit na obsah</a>
  <header class="site-header">
    <a class="brand" href="./" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav lab-site-nav" aria-label="Hlavní navigace"><a href="#kapitoly">Kapitoly</a><a href="#svet-kolem-nas">Svět kolem nás</a><a href="#hledat">Najít lekci</a></nav>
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
    <section class="assistant-section" id="svet-kolem-nas" aria-labelledby="svet-nadpis">
      <div class="assistant-section-head">
        <div><h2 id="svet-nadpis">Svět kolem nás</h2><p class="assistant-subtitle">Interaktivní pomocníci</p></div>
        <div><p>Proč neladící struny pulzují? Co ukáže hloubkoměr pod vodou? V každé z deseti lekcí si otázku ověříš dvěma pokusy v aplikaci.</p>
        <a class="button button-quiet" href="00/index.html">Otevřít katalog lekcí <span aria-hidden="true">→</span></a></div>
      </div>
{lesson_groups(assistants, "00/")}
    </section>
    <section class="search-section" id="hledat">
      <div class="search-copy"><p class="eyebrow">MÁŠ KONKRÉTNÍ OTÁZKU?</p><h2>Najdi svou lekci</h2><p>Hledej podle tématu, čísla laboratoře nebo fyzikální oblasti.</p></div>
      <label class="search-box"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" aria-label="Hledat lekci" placeholder="např. rezonance, tlak, LAB 27…" autocomplete="off" aria-controls="home-results"></label>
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


def assistant_header(prefix: str, in_catalog: bool = False) -> str:
    current = (
        '<span class="lab-crumb" aria-current="page">Svět kolem nás</span>' if in_catalog
        else '<a href="../index.html">Svět kolem nás</a>'
    )
    return f"""
  <header class="site-header">
    <a class="brand" href="{prefix}index.html" aria-label="Virtuální fyzikální laboratoř – úvod">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="13" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="18" ry="7" transform="rotate(-32 20 20)" stroke="currentColor" stroke-width="1.5"/><circle cx="33" cy="12" r="3" fill="currentColor"/></svg></span>
      <span><strong>VIRTUÁLNÍ</strong><small>FYZIKÁLNÍ LABORATOŘ</small></span>
    </a>
    <nav class="site-nav lab-site-nav" aria-label="Drobečková navigace"><a href="{prefix}index.html">Domů</a>{current}</nav>
  </header>"""


def render_assistant_catalog(assistants: tuple[Lesson, ...]) -> str:
    topics = "".join(f'<a href="#temata-{group}">{html.escape(label)}</a>' for group, label in GROUPS)
    title = "Svět kolem nás"
    description = "Deset lekcí se simulacemi, pokusy, záznamy měření a ověřením porozumění."
    return f"""{shared_head(title, description, "../", assistants=True)}
<body data-page="assistant-catalog">
  <a class="skip-link" href="#pomucky">Přeskočit na výběr lekcí</a>
{assistant_header("../", in_catalog=True)}
  <main class="assistant-catalog">
    <header class="assistant-section-head">
      <div><h1>{title}</h1><p class="assistant-subtitle">Interaktivní pomocníci</p></div>
      <p class="hero-lede">{description} Zvol otázku, vyslov předpověď a porovnej ji s tím, co ukáže přístroj.</p>
    </header>
    <nav class="lab-jump catalog-jump" aria-label="Témata v katalogu">{topics}</nav>
    <section id="pomucky" aria-labelledby="vyber-lekce">
      <h2 id="vyber-lekce">Vyber si lekci</h2>
{lesson_groups(assistants)}
    </section>
  </main>
  <footer class="site-footer"><p>{title}</p><a href="../index.html#svet-kolem-nas">Zpět na hlavní portál</a></footer>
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
    nav = (
        '<nav class="global-lab-nav global-app-nav" aria-label="Navigace projektu">'
        '<a class="global-lab-home" href="../../index.html" target="_top">'
        '<span class="global-lab-mark" aria-hidden="true">φ</span>'
        '<span>Virtuální fyzikální laboratoř</span></a>'
        '<div class="global-app-links">'
        '<a class="global-lab-chapter" href="index.html" target="_top">'
        '<span aria-hidden="true">←</span> Zpět k lekci</a>'
        '<a class="global-lab-chapter" href="../index.html" target="_top">Svět kolem nás</a>'
        '</div></nav>'
    )
    existing = re.search(r'<nav class="global-lab-nav global-app-nav"[^>]*>.*?</nav>', source, re.S)
    if existing:
        source = source[:existing.start()] + nav + source[existing.end():]
    else:
        body = re.search(r"<body\b[^>]*>", source, re.I)
        if body:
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
    lessons_by_number = {
        lesson["number"]: lesson for lessons in lessons_by_chapter.values() for lesson in lessons
    }
    for index, app in enumerate(assistants, start=1):
        app_dir = ROOT / "00" / app.folder
        ensure_assistant_source_navigation(app_dir)
        head = shared_head(app.title, app.summary, "../../", assistants=True, lesson=True)
        related = [lessons_by_number[number] for number in app.related]
        next_lesson = assistants[index] if index < len(assistants) else None
        (app_dir / "index.html").write_text(
            render_lesson(app, head, assistant_header("../../"), related, next_lesson),
            encoding="utf-8",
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
