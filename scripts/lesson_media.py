"""Connect the lesson motif and the visual guide to the lesson page."""

import html
import re
from pathlib import Path
from urllib.parse import quote


MEDIA_STYLESHEET = '<link rel="stylesheet" href="../../assets/lesson-media.css">'


def lesson_graphics(lesson_dir: Path) -> tuple[Path, Path]:
    stem = f"fyz-{lesson_dir.name.lower()}"
    images = lesson_dir / "images"
    return images / f"{stem}-intro.webp", images / f"{stem}-motiv.webp"


def add_media_stylesheet(source: str) -> str:
    if MEDIA_STYLESHEET in source:
        return source
    return source.replace("</head>", MEDIA_STYLESHEET + "\n</head>", 1)


def ensure_lesson_graphics(lesson_dir: Path, title: str) -> bool:
    infographic, motif = lesson_graphics(lesson_dir)
    if not infographic.is_file() and not motif.is_file():
        return False

    page = lesson_dir / "index.html"
    original = page.read_text(encoding="utf-8-sig")
    source = original
    if motif.is_file():
        url = quote(motif.relative_to(lesson_dir).as_posix())
        figure = (
            '<figure class="hero-photo lesson-motif">'
            f'<img src="{url}" alt="" width="1440" height="720" '
            'decoding="async" fetchpriority="high"></figure>'
        )
        source = replace_hero_figure(source, page, figure)

    if infographic.is_file():
        source = re.sub(
            r'<section class="card lesson-infographic(?: reading)?"[^>]*>.*?</section>\n?', "", source, flags=re.S,
        )
        lab = re.search(r'<section\b[^>]*\bid=["\']laborator["\'][^>]*>', source)
        if not lab:
            raise ValueError(f"Chybí interaktivní experiment v {page}.")
        url = quote(infographic.relative_to(lesson_dir).as_posix())
        alt = html.escape(f"Infografika k lekci {title}", quote=True)
        section = f"""<section class="card lesson-infographic reading" id="fyzika-v-obraze" aria-labelledby="fyzika-v-obraze-nadpis">
  <h2 id="fyzika-v-obraze-nadpis">Fyzika v obraze</h2>
  <a class="lesson-infographic-preview" href="{url}" target="_blank" rel="noopener">
    <img src="{url}" alt="{alt}" loading="lazy" decoding="async">
    <span>Zobrazit v plné velikosti <span aria-hidden="true">↗</span></span>
  </a>
</section>
"""
        source = source[:lab.start()] + section + source[lab.start():]

    source = add_media_stylesheet(source)
    if source != original:
        page.write_text(source, encoding="utf-8")
    return True


def replace_hero_figure(source: str, page: Path, replacement: str) -> str:
    hero = re.search(r'<section class="hero">.*?</section>', source, re.S)
    if not hero:
        raise ValueError(f"Chybí úvodní blok v {page}.")
    figure = re.search(r'<figure\b[^>]*\bhero-photo\b[^>]*>.*?</figure>', hero[0], re.S)
    if not figure:
        raise ValueError(f"Chybí úvodní ilustrace v {page}.")
    updated = hero[0][:figure.start()] + replacement + hero[0][figure.end():]
    updated = re.sub(r'<details\b[^>]*class="hero-art"[^>]*>.*?</details>', "", updated, flags=re.S)
    return source[:hero.start()] + updated + source[hero.end():]


def intro_media(lesson_dir: Path) -> tuple[Path | None, Path | None, set[Path]]:
    number = lesson_dir.name.removeprefix("LAB")
    image_stem = re.compile(rf"fyz-lab-?{number}", re.I)
    video_stem = re.compile(rf"fyz-lab-?{number}(?:-intro)?", re.I)
    formats = (".gif", ".webp", ".png")
    images = sorted(p for p in (lesson_dir / "images").glob("*")
                    if p.is_file() and image_stem.fullmatch(p.stem) and p.suffix.lower() in formats)
    image = min(images, key=lambda p: formats.index(p.suffix.lower()), default=None)
    video = next((p for p in sorted((lesson_dir / "video").glob("*"))
                  if p.is_file() and p.suffix.lower() == ".mp4" and video_stem.fullmatch(p.stem)), None)
    used = set(images)
    if video:
        used.add(video)
    # LAB12 includes a second copy of the same animation in its source assets.
    if image and image.suffix.lower() == ".gif":
        duplicate = image.with_stem(f"{image.stem}-b")
        if duplicate.is_file() and duplicate.read_bytes() == image.read_bytes():
            used.add(duplicate)
    return image, video, used


def ensure_intro_media(lesson_dir: Path, title: str) -> None:
    image, video, _ = intro_media(lesson_dir)
    if not image and not video:
        return
    page = lesson_dir / "index.html"
    original = page.read_text(encoding="utf-8-sig")

    image_url = quote(image.relative_to(lesson_dir).as_posix()) if image else ""
    alt = html.escape(f"Úvodní ilustrace k lekci {title}", quote=True)
    content = (f'<img src="{image_url}" alt="{alt}" decoding="async" fetchpriority="high">'
               if image else "")
    if video:
        video_url = quote(video.relative_to(lesson_dir).as_posix())
        poster = f' poster="{image_url}"' if image else ""
        content += (
            '<details class="intro-video"><summary>Přehrát úvodní video</summary>'
            f'<video controls preload="none" playsinline{poster}>'
            f'<source src="{video_url}" type="video/mp4">'
            f'<a href="{video_url}">Otevřít úvodní video</a></video></details>'
        )
    replacement = f'<figure class="realphoto hero-photo local-hero">{content}</figure>'
    source = add_media_stylesheet(replace_hero_figure(original, page, replacement))
    if source != original:
        page.write_text(source, encoding="utf-8")
