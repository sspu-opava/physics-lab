"""Use the supplied revision as the lesson page, with the original instrument."""

import re
from html import escape
from pathlib import Path
from urllib.parse import quote

from assistant_lessons import Lesson


def section_bounds(source: str, section_id: str) -> tuple[int, int, int]:
    opening = re.search(
        rf'<section\b[^>]*\bid=["\']{re.escape(section_id)}["\'][^>]*>', source, re.I
    )
    if not opening:
        raise ValueError(f"Chybí sekce #{section_id}.")
    depth = 1
    for tag in re.finditer(r"</?section\b[^>]*>", source[opening.end():], re.I):
        depth += -1 if tag.group().startswith("</") else 1
        if depth == 0:
            return opening.start(), opening.end(), opening.end() + tag.end()
    raise ValueError(f"Chybí konec sekce #{section_id}.")


def instrument_section(lesson: Lesson, alternative: str, section_id: str) -> str:
    instrument = escape(lesson.instrument)
    tasks = []
    for task in lesson.experiments:
        steps = "".join(f"<li>{escape(step)}</li>" for step in task.steps)
        tasks.append(
            f'<details class="gemini-task"><summary>{escape(task.title)}</summary>'
            f'<p>{escape(task.goal)}</p><p><strong>Nástroj:</strong> {escape(task.tool)}</p>'
            f'<ol>{steps}</ol><p>{escape(task.output)}</p></details>'
        )
    alternative_link = ""
    if alternative:
        alternative_link = (
            f'\n      <a class="btn" href="{alternative}" target="_blank" rel="noopener">'
            'Otevřít alternativní aplikaci ↗</a>'
        )
    return f"""
    <section class="block gemini-workspace" id="{section_id}">
      <h2>{instrument}</h2>
      <p>Vložený přístroj je původní aplikace Gemini. Úlohy níže vycházejí z jejích ovládacích prvků.</p>
      <div class="gemini-actions">
        <a class="btn" href="aplikace.html" target="_blank" rel="noopener">Otevřít původní aplikaci ↗</a>{alternative_link}
      </div>
      <div class="gemini-tasks" id="pokusy">
        <h3>Pokusy v původní aplikaci</h3>
        {"".join(tasks)}
      </div>
      <iframe class="assistant-frame" id="assistant-frame" src="aplikace.html" title="{instrument}" loading="lazy"></iframe>
    </section>"""


def render_revision(lesson: Lesson, revision: Path, materials: str) -> str:
    """Keep the supplied pedagogy and presentation; detach its native simulator."""
    source = revision.read_text(encoding="utf-8-sig")
    folder = quote(revision.parent.name, safe="")
    alternative = f"{folder}/aplikace.html" if revision.with_name("aplikace.html").is_file() else ""

    if re.search(r'<header\b[^>]*\bid="orloj"', source):
        boundaries = re.search(
            r'<div class="lesson-appbar">.*?<main class="orloj-main">.*?</main>',
            source, re.S,
        )
        if not boundaries:
            raise ValueError("Chybí pracovní plocha orloje.")
        start, end = boundaries.span()
        workspace = '<div class="lesson-wrap">' + instrument_section(lesson, alternative, "orloj") + "</div>"
    else:
        start, _, end = section_bounds(source, "aplikace")
        workspace = instrument_section(lesson, alternative, "aplikace").strip()
    source = source[:start] + workspace + source[end:]

    _, content_start, end = section_bounds(source, "scenare")
    scenarios = re.sub(
        r'<button\b[^>]*\bdata-(?:scenario|demo|preset)\b[^>]*>.*?</button>',
        "", source[content_start:end], flags=re.I | re.S,
    )
    note = "Prohlédni si příklad a rozbal jeho vysvětlení. Nastavení můžeš v aplikaci vyzkoušet ručně."
    if alternative:
        note += " Některé příklady využívají specializované modely alternativní aplikace."
    scenarios = re.sub(
        r"(</h2>)(?:\s*<p\b[^>]*>.*?</p>)?",
        lambda match: f'{match.group(1)}<p class="scenario-note">{note}</p>',
        scenarios, count=1, flags=re.I | re.S,
    )
    source = source[:content_start] + scenarios + source[end:]

    if materials:
        intro = "principy" if re.search(r'\bid=["\']principy["\']', source) else "uvod"
        _, _, end = section_bounds(source, intro)
        source = source[:end] + materials + source[end:]

    # The revision templates were designed for the lesson directory. Their
    # project links already resolve here; only the stylesheet lives one level deeper.
    source = re.sub(
        r'(<link\b[^>]*\bhref=["\'])([^/:"\']+\.css)(["\'])',
        lambda match: f"{match[1]}{folder}/{match[2]}{match[3]}",
        source, flags=re.I,
    )
    source = re.sub(r"<script\b[^>]*>.*?</script>\s*", "", source, flags=re.I | re.S)
    assets = (
        '  <link rel="stylesheet" href="../../assets/assistant.css">\n'
        '  <script src="../../assets/assistant.js" defer></script>\n'
    )
    if materials:
        assets += '  <link rel="stylesheet" href="../../assets/recommendations.css">\n'
    return source.replace("</head>", assets + "</head>", 1)


def rebase_revision_preview(path: Path) -> None:
    """Make the companion lesson reachable from the published alternate app."""
    source = path.read_text(encoding="utf-8-sig")
    nested = re.sub(r'(\bhref=["\'])(?=\.\./)', r"\1../", source, flags=re.I)
    if nested != source:
        path.write_text(nested, encoding="utf-8")
