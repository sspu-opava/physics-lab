"""HTML templates for the Svět kolem nás catalog and lessons."""

from html import escape

from assistant_lessons import GROUPS, Experiment, Lesson, Question


def lesson_groups(lessons: tuple[Lesson, ...], prefix: str = "") -> str:
    groups = []
    for group, label in GROUPS:
        cards = "".join(
            f"""
        <a class="assistant-card" href="{prefix}{lesson.folder}/index.html">
          <span class="assistant-symbol" aria-hidden="true">{escape(lesson.symbol)}</span>
          <span class="assistant-card-field">{escape(lesson.field)}</span>
          <strong>{escape(lesson.title)}</strong>
          <span>{escape(lesson.summary)}</span>
          <span class="assistant-card-open" aria-hidden="true">Otevřít lekci ↗</span>
        </a>"""
            for lesson in lessons if lesson.group == group
        )
        groups.append(f"""
      <section class="assistant-group theme-{group}" id="temata-{group}">
        <h3>{escape(label)}</h3>
        <div class="assistant-grid">{cards}
        </div>
      </section>""")
    return "".join(groups)


def section_heading(title: str, subtitle: str = "") -> str:
    introduction = f"<p>{escape(subtitle)}</p>" if subtitle else ""
    return f'<div class="lab-heading"><h2>{escape(title)}</h2>{introduction}</div>'


def render_experiment(experiment: Experiment, index: int) -> str:
    steps = "".join(f"<li>{escape(step)}</li>" for step in experiment.steps)
    labels = "".join(f'<th scope="col">{escape(label)}</th>' for label in experiment.readings)
    rows = []
    for run_index, run in enumerate(experiment.runs, start=1):
        readings = []
        for field_index, label in enumerate(experiment.readings, start=1):
            name = f"experiment-{index}-{run_index}-{field_index}"
            readings.append(
                f'<td><input type="text" name="{name}" maxlength="160" '
                f'aria-label="{escape(run)} — {escape(label)}" autocomplete="off"></td>'
            )
        rows.append(f'<tr><th scope="row">{escape(run)}</th>{"".join(readings)}</tr>')
    return f"""
      <article class="lab-card lab-experiment" id="pokus-{index}">
        <header><span>Pokus {index}</span><h3>{escape(experiment.title)}</h3></header>
        <dl class="lab-facts">
          <div><dt>Cíl</dt><dd>{escape(experiment.goal)}</dd></div>
          <div><dt>Nástroj</dt><dd>{escape(experiment.tool)} <a href="#aplikace">Přejít k aplikaci ↓</a></dd></div>
        </dl>
        <h4>Postup</h4>
        <ol>{steps}</ol>
        <div class="lab-table">
          <table>
            <caption>Záznam měření · pokus {index}</caption>
            <thead><tr><th scope="col">Nastavení</th>{labels}</tr></thead>
            <tbody>{"".join(rows)}</tbody>
          </table>
        </div>
        <label class="lab-note" for="vystup-{index}"><strong>Výstup</strong> {escape(experiment.output)}</label>
        <textarea id="vystup-{index}" name="output-{index}" rows="3" maxlength="1600"></textarea>
        <details><summary>Porovnat s kontrolním výsledkem</summary><p>{escape(experiment.check)}</p></details>
      </article>"""


def render_question(question: Question, index: int) -> str:
    choices = "".join(
        f'<label><input type="radio" name="question-{index}" value="{position}">'
        f'<span>{escape(option)}</span></label>'
        for position, option in enumerate(question.options)
    )
    return f"""
      <fieldset class="lab-quiz-question" data-correct="{question.correct}">
        <legend>{escape(question.prompt)}</legend>
        {choices}
        <details><summary>Vysvětlení</summary><p>{escape(question.explanation)}</p></details>
      </fieldset>"""


def render_lesson(
    lesson: Lesson,
    head: str,
    header: str,
    related_lessons: list[dict[str, str]],
    next_lesson: Lesson | None,
    materials: str = "",
) -> str:
    if materials:
        head = head.replace(
            "</head>", '  <link rel="stylesheet" href="../../assets/recommendations.css">\n</head>'
        )
    goals = "".join(f"<li>{escape(goal)}</li>" for goal in lesson.goals)
    theory = "".join(
        f'<article class="lab-card"><h3>{escape(title)}</h3><p>{escape(copy)}</p></article>'
        for title, copy in lesson.theory
    )
    experiments = "".join(render_experiment(item, i) for i, item in enumerate(lesson.experiments, 1))
    quiz = "".join(render_question(item, i) for i, item in enumerate(lesson.quiz, 1))
    related = "".join(
        f'<li><a href="../../{item["href"]}">LAB {item["number"]} · {escape(item["title"])}</a></li>'
        for item in related_lessons
    )
    next_link = ""
    if next_lesson:
        next_link = (
            f'\n        <a class="button button-quiet" href="../{next_lesson.folder}/index.html">'
            f'Další lekce · {escape(next_lesson.title)} <span aria-hidden="true">→</span></a>'
        )
    title = escape(lesson.title)
    return f"""{head}
<body data-page="assistant" class="theme-{lesson.group}">
  <a class="skip-link" href="#mise">Přeskočit na lekci</a>
{header}
  <main class="assistant-lesson" id="mise" data-lesson="{lesson.folder}">
    <header class="lab-hero">
      <div>
        <p class="eyebrow">{escape(lesson.field)}</p>
        <h1>{title}</h1>
        <p class="hero-lede">{escape(lesson.mission)}</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#pokusy">Začít pokusy <span aria-hidden="true">↓</span></a>
          <a class="button button-quiet" href="#aplikace">Přejít k aplikaci</a>
        </div>
      </div>
      <aside class="lab-hero-aside">
        <span class="lab-hero-symbol" aria-hidden="true">{escape(lesson.symbol)}</span>
        <label for="predpoved"><strong>Moje předpověď</strong><span> {escape(lesson.prediction)}</span></label>
        <textarea id="predpoved" name="prediction" rows="3" maxlength="1600"></textarea>
      </aside>
    </header>
    <nav class="lab-jump" aria-label="Obsah lekce">
      <a href="#uvod">Souvislosti</a><a href="#pokusy">Pokusy</a><a href="#aplikace">Aplikace</a><a href="#zaver">Závěr a ověření</a>
    </nav>
    <section class="lab-section" id="uvod">
      {section_heading("Než začneš měřit")}
      <article class="lab-card lab-goals"><h3>Co se naučíš</h3><ul>{goals}</ul></article>
      <p class="lab-formula">{escape(lesson.formula)}</p>
      <div class="lab-intro">{theory}</div>
    </section>{materials}
    <section class="lab-section" id="pokusy">
      {section_heading("Pokusy a záznam měření", "Měň vždy zadanou podmínku, u každého odečtu sleduj jednotky a kontrolní výsledek si otevři až po měření.")}
{experiments}
    </section>
    <section class="lab-section" id="aplikace">
      <div class="lab-workspace-head">
        {section_heading(lesson.instrument, "Přístroj pro oba pokusy")}
        <a class="button button-quiet" href="aplikace.html" target="_blank" rel="noopener">Otevřít aplikaci v nové kartě ↗</a>
      </div>
      <iframe class="assistant-frame" id="assistant-frame" src="aplikace.html" title="{escape(lesson.instrument)}" loading="lazy"></iframe>
      <p class="lab-return"><a href="#pokus-1">↑ Záznam pokusu 1</a><a href="#pokus-2">↑ Záznam pokusu 2</a></p>
    </section>
    <section class="lab-section" id="zaver">
      {section_heading("Závěr", "Vrať se k předpovědi a opři odpověď o své výsledky.")}
      <article class="lab-card lab-conclusion">
        <label class="lab-note" for="vyhodnoceni">{escape(lesson.conclusion)}</label>
        <textarea id="vyhodnoceni" name="conclusion" rows="5" maxlength="2400"></textarea>
        <div class="lab-actions" hidden>
          <button class="button button-quiet" type="button" id="lab-download">Stáhnout zápis</button>
          <p id="lab-save-status" role="status"></p>
        </div>
      </article>
      <div class="lab-intro">
        <article class="lab-card"><h3>Co model zjednodušuje</h3><p>{escape(lesson.limit)}</p></article>
        <article class="lab-card"><h3>Výzva navíc</h3><p>{escape(lesson.challenge)}</p></article>
      </div>
      <section class="lab-card lab-quiz" aria-labelledby="lab-quiz-title">
        <h3 id="lab-quiz-title">Ověř si porozumění</h3>
{quiz}
        <div class="lab-actions" hidden>
          <button class="button button-primary" type="button" id="lab-quiz-check">Vyhodnotit odpovědi</button>
          <p id="lab-quiz-status" role="status"></p>
        </div>
      </section>
      <aside class="lab-card"><h3>Navazující lekce</h3><ul class="lab-related">{related}</ul></aside>
      <nav class="lab-next" aria-label="Přechod mezi lekcemi">
        <a class="button button-quiet" href="../index.html">← Všechny lekce Svět kolem nás</a>{next_link}
      </nav>
    </section>
  </main>
  <footer class="site-footer"><p>{title}</p><a href="../../index.html">Hlavní portál</a></footer>
</body>
</html>"""
