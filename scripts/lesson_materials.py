"""Discover and render the public attachments of a physics lesson."""

import html
from pathlib import Path
from urllib.parse import quote

from lesson_media import intro_media, lesson_graphics


FORMATS = {
    "texty": {".pdf": "", ".txt": "", ".md": "", ".docx": "", ".odt": ""},
    "audio": {
        ".m4a": "audio/mp4", ".mp3": "audio/mpeg", ".ogg": "audio/ogg",
        ".opus": "audio/ogg", ".wav": "audio/wav", ".flac": "audio/flac",
    },
    "video": {
        ".mp4": "video/mp4", ".m4v": "video/mp4", ".webm": "video/webm",
        ".ogv": "video/ogg", ".mov": "video/quicktime",
    },
    "images": dict.fromkeys((".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".avif"), ""),
}


def resource_card(folder: str, resource: Path, lesson_dir: Path, lesson_number: str) -> str:
    href = quote(resource.relative_to(lesson_dir).as_posix(), safe="/")
    suffix = resource.suffix.lower()
    title = resource.stem.replace("_", " ")
    if folder == "texty":
        if resource.stem.startswith("cteni-o-fyzice-"):
            title = f"Doprovodné čtení k lekci {lesson_number}"
        label = suffix[1:].upper()
        kind = f"Doporučený text · {label}"
        content = (
            f'<a class="material-link" href="{href}" target="_blank" rel="noopener">'
            f'Otevřít text ({label}) <span aria-hidden="true">↗</span></a>'
        )
    elif folder in ("audio", "video"):
        kind = "Podcast · audio" if folder == "audio" else "Video"
        if folder == "video" and resource.stem.endswith("-intro"):
            title = "Úvodní video"
        playsinline = " playsinline" if folder == "video" else ""
        link_label = "Otevřít audio" if folder == "audio" else "Otevřít video"
        accessible_label = html.escape(f"{link_label} – {title}", quote=True)
        content = (
            f'<{folder} controls preload="none"{playsinline}>'
            f'<source src="{href}" type="{FORMATS[folder][suffix]}">'
            f'</{folder}><p class="material-fallback"><a href="{href}" target="_blank" rel="noopener" '
            f'aria-label="{accessible_label}">{link_label} <span aria-hidden="true">↗</span></a></p>'
        )
    else:
        kind = "Obrazový materiál"
        content = (
            f'<a class="material-illustration" href="{href}" target="_blank" rel="noopener">'
            f'<img src="{href}" alt="{html.escape(title)}" loading="lazy" decoding="async"></a>'
        )
    return f"""
        <article class="material-card">
          <p class="material-type">{kind}</p>
          <h3>{html.escape(title)}</h3>
          {content}
        </article>"""


def render_materials(lesson_dir: Path, lesson_number: str, lead: str) -> str:
    cards = []
    intro_files = set()
    if lesson_dir.name.startswith("LAB"):
        intro_files.update(lesson_graphics(lesson_dir))
    if lesson_dir.parent.name in ("01", "02", "03", "04"):
        _, video, previous_hero = intro_media(lesson_dir)
        if video and lesson_graphics(lesson_dir)[1].is_file():
            previous_hero.discard(video)
        intro_files.update(previous_hero)
    for folder, formats in FORMATS.items():
        for resource in sorted((lesson_dir / folder).rglob("*")):
            if resource.is_file() and resource.suffix.lower() in formats and resource not in intro_files:
                cards.append(resource_card(folder, resource, lesson_dir, lesson_number))
    if not cards:
        return ""
    return (
        '\n<section class="recommended-materials" aria-labelledby="supplement-title">'
        '<div class="recommended-heading"><p class="eyebrow">Doporučené doplnění</p>'
        f'<h2 id="supplement-title">Prohlub si téma</h2><p>{html.escape(lead)}</p></div>'
        '<div class="recommended-grid">' + "".join(cards) + "</div></section>\n"
    )
