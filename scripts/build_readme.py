#!/usr/bin/env python3
"""Build the repository README sitemap from the current lesson and app pages."""

from __future__ import annotations

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = "https://sspu-opava.github.io/physics-lab/"

sys.path.insert(0, str(ROOT / "scripts"))
import build_site  # noqa: E402


class PageDescription(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.description = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() == "meta":
            data = dict(attrs)
            if data.get("name", "").lower() == "description":
                self.description = data.get("content") or ""


def markdown_safe(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip().replace("|", "\\|")


def lesson_description(href: str) -> str:
    parser = PageDescription()
    source = (ROOT / href).read_text(encoding="utf-8-sig")
    parser.feed(source)
    return markdown_safe(parser.description)


def build_readme() -> str:
    lessons_by_chapter = build_site.discover_lessons()
    apps = build_site.discover_assistants()
    lesson_count = sum(len(items) for items in lessons_by_chapter.values())
    lines = [
        "# Virtuální fyzikální laboratoř",
        "",
        "<p align=\"center\"><strong>Objevuj fyziku. Zkoušej, měř, vysvětluj.</strong><br>",
        f"{len(build_site.CHAPTERS)} tematických kapitol · {lesson_count} výukových lekcí · {len(apps)} interaktivních pomocníků</p>",
        "",
        "<p align=\"center\">",
        f"<a href=\"{PAGES}\">🏠 Vstoupit do laboratoře</a> · ",
        f"<a href=\"{PAGES}#kapitoly\">🧭 Procházet kapitoly</a> · ",
        f"<a href=\"{PAGES}00/\">🌍 Svět kolem nás</a>",
        "</p>",
        "",
        "> **Virtuální fyzikální laboratoř** propojuje výklad s interaktivními experimenty, simulacemi a badatelskými úlohami. Každá lekce vede od otázky přes změnu podmínek až k pozorování a vysvětlení výsledku.",
        "",
        "## Rychlý rozcestník",
        "",
        "| Vstup | Co zde najdeš |",
        "|---|---|",
        f"| [Úvodní portál]({PAGES}) | Devět oblastí fyziky, vyhledávání lekcí a blok Svět kolem nás. |",
        f"| [Kapitoly 01–09]({PAGES}#kapitoly) | 45 lekcí z mechaniky, tekutin, termiky, vlnění, elektřiny, optiky a dalších oborů. |",
        f"| [Svět kolem nás]({PAGES}00/) | Deset samostatných interaktivních aplikací s výkladem a badatelskými náměty. |",
        "",
        "## Rozcestník kapitol a lekcí",
        "",
        "Vyber oblast a otevři libovolnou lekci. Každá kapitola má vlastní vstupní stránku; z lekce se lze vrátit do kapitoly nebo na hlavní portál.",
        "",
    ]

    for chapter in build_site.CHAPTERS:
        number = chapter["number"]
        lessons = lessons_by_chapter[number]
        chapter_url = f"{PAGES}{number}/"
        heading = f"Kapitola {number} · {chapter['title']}"
        lines += [
            "<details>",
            f"<summary><strong>{heading}</strong> — {markdown_safe(chapter['description'])} ({len(lessons)} lekcí)</summary>",
            "",
            f"[Otevřít vstupní stránku kapitoly {number}]({chapter_url})",
            "",
        ]
        for lesson in lessons:
            description = lesson_description(lesson["href"])
            lesson_url = f"{PAGES}{number}/{Path(lesson['href']).parent.name}/"
            label = f"LAB {lesson['number']} · {lesson['title']}"
            suffix = f" — {description}" if description else ""
            lines.append(f"- [{markdown_safe(label)}]({lesson_url}){suffix}")
        lines += ["", "</details>", ""]

    lines += [
        "## Svět kolem nás · Interaktivní pomocníci",
        "",
        "Deset lekcí vychází z otázek z běžného života. Každá obsahuje aplikaci, dva pokusy, záznam měření, ověření porozumění a odkazy na související laboratorní lekce.",
        "",
        f"[Otevřít katalog interaktivních pomocníků]({PAGES}00/)",
        "",
        "| Lekce | Co můžeš zkoumat | Nástroj |",
        "|---|---|---|",
    ]
    for app in apps:
        app_url = f"{PAGES}00/{app.folder}/"
        lines.append(
            f"| [{markdown_safe(app.title)}]({app_url}) | {markdown_safe(app.summary)} | {markdown_safe(app.instrument)} |"
        )

    lines += [
        "",
        "## Jak je projekt uspořádaný",
        "",
        "| Cesta | Obsah |",
        "|---|---|",
        "| `index.html` | Hlavní vstupní portál a rozcestník. |",
        "| `00/` | Katalog deseti pomocníků; každá aplikace má vlastní podsložku, stránku s výkladem a původní interaktivní soubor. |",
        "| `01/`–`09/` | Vstupní stránky kapitol a složky jednotlivých lekcí. |",
        "| `assets/` | Společné styly a skripty portálu, navigace a doporučených materiálů. |",
        "| `scripts/build_site.py` | Generuje stránky a připravuje kompletní statický web pro publikování. |",
        "| `scripts/build_readme.py` | Obnoví tento rozcestník podle aktuálních názvů a popisů stránek. |",
        "| `.github/workflows/pages.yml` | Automatické sestavení a nasazení na GitHub Pages. |",
        "",
        "Doporučené texty, podcasty, videa a obrazové materiály jsou připojené u odpovídajících lekcí. Některé původní aplikace načítají knihovny nebo písma z CDN a při používání proto potřebují připojení k internetu.",
        "",
        "## Místní náhled",
        "",
        "V kořenové složce repozitáře spusť sestavení a jednoduchý webový server:",
        "",
        "```powershell",
        "python scripts/build_site.py --output _site",
        "python -m http.server 8000 --directory _site",
        "```",
        "",
        "Pak otevři <http://localhost:8000>. Hotový web se sestaví do složky `_site/`.",
        "",
        "## Publikování na GitHub Pages",
        "",
        "Workflow v `.github/workflows/pages.yml` sestavuje statické stránky a nasazuje je při změně výchozí větve. V nastavení repozitáře zvol **Settings → Pages → Build and deployment → Source: GitHub Actions**. Po prvním úspěšném běhu bude web dostupný na adrese:",
        "",
        f"[{PAGES}]({PAGES})",
        "",
    ]
    return "\n".join(lines)


if __name__ == "__main__":
    destination = ROOT / "README.md"
    destination.write_text(build_readme(), encoding="utf-8", newline="\n")
    print(f"README aktualizován: {destination}")
