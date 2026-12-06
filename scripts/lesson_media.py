"""Use the marked local illustration and video in the lesson introduction."""

import html
import re
from pathlib import Path
from urllib.parse import quote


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
    hero = re.search(r'<section class="hero">.*?</section>', original, re.S)
    if not hero:
        raise ValueError(f"Chybí úvodní blok v {page}.")
    figure = re.search(r'<figure\b[^>]*\bhero-photo\b[^>]*>.*?</figure>', hero[0], re.S)
    if not figure:
        raise ValueError(f"Chybí úvodní ilustrace v {page}.")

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
    start = hero.start() + figure.start()
    end = hero.start() + figure.end()
    source = original[:start] + replacement + original[end:]
    stylesheet = '<link rel="stylesheet" href="../../assets/lesson-media.css">'
    if stylesheet not in source:
        source = source.replace("</head>", stylesheet + "\n</head>", 1)
    if source != original:
        page.write_text(source, encoding="utf-8")
