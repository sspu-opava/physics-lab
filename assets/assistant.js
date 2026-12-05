function fitInstrument(frame) {
  let observer;
  let request;

  function connect() {
    observer?.disconnect();
    cancelAnimationFrame(request);
    const doc = frame.contentDocument;
    if (!doc?.body || doc.URL === "about:blank") return;
    doc.documentElement.setAttribute("data-lab-embedded", "");
    // User-supplied instruments may set a viewport-height minimum.
    // Override it for measurement only, without modifying their source files.
    doc.documentElement.style.setProperty("min-height", "0", "important");
    doc.body.style.setProperty("min-height", "0", "important");

    function measure() {
      const body = doc.body;
      const style = doc.defaultView.getComputedStyle(body);
      const margins = (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
      const height = Math.ceil(Math.max(body.scrollHeight, body.offsetHeight) + margins);
      const next = Math.max(300, height) + "px";
      if (frame.style.height !== next) frame.style.height = next;
    }

    function scheduleMeasure() {
      cancelAnimationFrame(request);
      request = requestAnimationFrame(measure);
    }

    observer = new ResizeObserver(scheduleMeasure);
    observer.observe(doc.body);
    doc.fonts?.ready.then(scheduleMeasure);
    scheduleMeasure();
  }

  frame.addEventListener("load", connect);
  if (frame.contentDocument?.readyState === "complete") connect();
}

function setupNotebook(lesson) {
  const fields = [...lesson.querySelectorAll("textarea, input[type='text']")];
  const status = document.getElementById("lab-save-status");
  const download = document.getElementById("lab-download");
  const key = "physics-lab:notes:" + location.pathname.replace(/index\.html$/, "");
  const label = (field) => field.getAttribute("aria-label") || field.labels[0].textContent.trim();
  let writeTimer;

  function save() {
    try {
      const values = Object.fromEntries(fields.map((field) => [field.name, field.value]));
      localStorage.setItem(key, JSON.stringify(values));
      status.textContent = "Zápis uložený v tomto prohlížeči.";
    } catch {
      status.textContent = "Prohlížeč neumožňuje uložit zápis. Můžeš si ho stáhnout.";
    }
  }

  try {
    const stored = JSON.parse(localStorage.getItem(key) || "{}") ?? {};
    for (const field of fields) {
      if (typeof stored[field.name] === "string") field.value = stored[field.name];
    }
    if (fields.some((field) => field.value.trim())) {
      status.textContent = "Načten vlastní zápis z tohoto prohlížeče.";
    }
  } catch {
    status.textContent = "Dřívější zápis se nepodařilo načíst. Aktuální zápis lze stáhnout.";
  }

  lesson.addEventListener("input", (event) => {
    if (!fields.includes(event.target)) return;
    clearTimeout(writeTimer);
    writeTimer = setTimeout(() => {
      writeTimer = undefined;
      save();
    }, 250);
  });
  window.addEventListener("pagehide", () => {
    if (writeTimer === undefined) return;
    clearTimeout(writeTimer);
    save();
  });
  download.addEventListener("click", () => {
    const title = lesson.querySelector("h1").textContent;
    const lines = [title, ""];
    let activeExperiment;
    for (const field of fields) {
      const experiment = field.closest(".lab-experiment");
      if (experiment && experiment !== activeExperiment) {
        activeExperiment = experiment;
        lines.push(experiment.querySelector("h3").textContent, "");
      }
      lines.push(label(field), field.value.trim() || "—", "");
    }
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = lesson.dataset.lesson + "-zapis.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  download.parentElement.hidden = false;
}

function setupQuiz(lesson) {
  const button = document.getElementById("lab-quiz-check");
  const status = document.getElementById("lab-quiz-status");
  const questions = [...lesson.querySelectorAll(".lab-quiz-question")];
  button.parentElement.hidden = false;
  button.addEventListener("click", () => {
    const answers = questions.map((question) => question.querySelector("input:checked"));
    if (answers.includes(null)) {
      const missing = questions[answers.indexOf(null)];
      status.textContent = "Vyber jednu odpověď u každé otázky.";
      missing.querySelector("input").focus();
      return;
    }
    let correct = 0;
    questions.forEach((question, index) => {
      const match = answers[index].value === question.dataset.correct;
      question.dataset.result = match ? "correct" : "incorrect";
      const details = question.querySelector("details");
      details.querySelector("summary").textContent = match ? "Správně · vysvětlení" : "Nepřesná odpověď · vysvětlení";
      details.open = true;
      if (match) correct += 1;
    });
    status.textContent = "Správné odpovědi: " + correct + " / " + questions.length;
  });
  lesson.querySelector(".lab-quiz").addEventListener("change", (event) => {
    const question = event.target.closest(".lab-quiz-question");
    if (!question) return;
    delete question.dataset.result;
    const details = question.querySelector("details");
    details.querySelector("summary").textContent = "Vysvětlení";
    details.open = false;
    status.textContent = "";
  });
}

const instrumentFrame = document.getElementById("assistant-frame");
if (instrumentFrame) fitInstrument(instrumentFrame);

const assistantLesson = document.querySelector(".assistant-lesson");
if (assistantLesson) {
  setupNotebook(assistantLesson);
  setupQuiz(assistantLesson);
}
