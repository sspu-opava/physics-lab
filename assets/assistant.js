const instrumentHeadings = {
  "Barometr a hloubkoměr — Tlak v atmosféře i kapalinách": "Barometr a hloubkoměr — tlak v atmosféře i kapalinách",
  "Barometr & Hloubkoměr —": "Barometr & hloubkoměr —",
  "Výškoměr & Hloubkoměr (Průřez)": "Výškoměr & hloubkoměr (průřez)",
  "Torricelliho trubice & Manometr": "Torricelliho trubice & manometr",
  "Graf závislosti tlaku p(h) & Porovnání dvou stavů (Bod A vs. Bod B)": "Graf závislosti tlaku p(h) & porovnání dvou stavů (bod A vs. bod B)",
  "Fyzikální konstanty a převodník soustav jednotek — Kapesní metrologický atlas (CODATA 2022)": "Fyzikální konstanty a převodník soustav jednotek — kapesní metrologický atlas (CODATA 2022)",
  "Interaktivní elektromagnetické spektrum — Fotonový kompas a spektroskop": "Interaktivní elektromagnetické spektrum — fotonový kompas a spektroskop",
  "Obousměrný fotonový převodník & Tok fotonů": "Obousměrný fotonový převodník & tok fotonů",
  "Prostorové měřítko vlny & Exponenciální útlum v látce": "Prostorové měřítko vlny & exponenciální útlum v látce",
  "Interaktivní výukový průvodce — Objevitelské experimenty ve spektru": "Interaktivní výukový průvodce — objevitelské experimenty ve spektru",
  "Kalkulačka měrných veličin látek a převodník hustot — Materiálová laboratoř": "Kalkulačka měrných veličin látek a převodník hustot — materiálová laboratoř",
  "Výpočet hmotnosti a objemu (Vzorek A)": "Výpočet hmotnosti a objemu (vzorek A)",
  "Kalorimetrie a skupenské přeměny (Vzorek A)": "Kalorimetrie a skupenské přeměny (vzorek A)",
  "Entalpická křivka T(Q) & Fázový stav látky": "Entalpická křivka T(Q) & fázový stav látky",
  "Převodník souřadnic, vektorů a kinematických veličin — Vektorový kompas a kinematický pult": "Převodník souřadnic, vektorů a kinematických veličin — vektorový kompas a kinematický pult",
  "Kartézské (x, y) ↔ Polární (r, φ) souřadnice & Výslednice": "Kartézské (x, y) ↔ Polární (r, φ) souřadnice & výslednice",
  "Parametry nakloněné roviny & Výpočet sil": "Parametry nakloněné roviny & výpočet sil",
  "Stroboskopický záznam dráhy & Grafy s(t), v(t), a(t)": "Stroboskopický záznam dráhy & grafy s(t), v(t), a(t)",
  "Jednotková kružnice & Oblouková míra": "Jednotková kružnice & oblouková míra",
  "Převodník úhlů & Pohyb hmotného bodu po kružnici": "Převodník úhlů & pohyb hmotného bodu po kružnici",
  "Teplotní kompas a fázový teploměr 2.0 — Termodynamika, fázový diagram a tepelné jevy": "Teplotní kompas a fázový teploměr 2.0 — termodynamika, fázový diagram a tepelné jevy",
  "Souběžný odečet teplotních stupnic & Kinetická teorie": "Souběžný odečet teplotních stupnic & kinetická teorie",
  "💧 Fázový diagram vody (IAPWS) & Tlak": "💧 Fázový diagram vody (IAPWS) & tlak",
  "Výkladový průvodce termodynamikou & Volitelné demonstrace": "Výkladový průvodce termodynamikou & volitelné demonstrace",
  "Zvukový syntezátor a akustický ladič — Akustický laboratorní pult": "Zvukový syntezátor a akustický ladič — akustický laboratorní pult",
  "Generátor tónů & Chromatická ladička": "Generátor tónů & chromatická ladička",
  "Podélné vlnění molekul v prostředí & Osciloskop / FFT": "Podélné vlnění molekul v prostředí & osciloskop / FFT",
  "Hladina intenzity zvuku L [dB] & Hlasitost": "Hladina intenzity zvuku L [dB] & hlasitost",
  "Multimetr a Ohmův kalkulátor obvodů 2.0 — Laboratoř elektrických obvodů": "Multimetr a Ohmův kalkulátor obvodů 2.0 — laboratoř elektrických obvodů",
  "Interaktivní schémata zapojení & Vliv přístroje na obvod": "Interaktivní schémata zapojení & vliv přístroje na obvod",
  "Demonstrace reálných měření & Fyzikální souvislosti": "Demonstrace reálných měření & fyzikální souvislosti",
  "Moderní fyzikální orloj — Měření času a rytmy vesmíru": "Moderní fyzikální orloj — měření času a rytmy vesmíru",
  "Občanský, sluneční a hvězdný čas & Kalendáře": "Občanský, sluneční a hvězdný čas & kalendáře",
  "Výkladový průvodce měřením času & Demonstrační scénáře": "Výkladový průvodce měřením času & demonstrační scénáře",
  "Měřítko vesmíru & Univerzální komparátor délek": "Měřítko vesmíru & univerzální komparátor délek",
  "Univerzální převodník jednotek & Všech 25 předpon SI": "Univerzální převodník jednotek & všech 25 předpon SI",
  "Výkladový průvodce & Fyzikální demonstrace": "Výkladový průvodce & fyzikální demonstrace"
};

function fitInstrument(frame) {
  let observer;
  let request;

  function connect() {
    observer?.disconnect();
    cancelAnimationFrame(request);
    const doc = frame.contentDocument;
    if (!doc?.body || doc.URL === "about:blank") return;
    doc.documentElement.setAttribute("data-lab-embedded", "");
    // Correct displayed labels while preserving the original instrument files.
    for (const heading of doc.querySelectorAll("title, h1, h2, h3, h4, h5, h6, summary, legend")) {
      const textNodes = doc.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      while (textNodes.nextNode()) {
        const node = textNodes.currentNode;
        const label = node.data.trim();
        if (Object.hasOwn(instrumentHeadings, label)) {
          node.data = node.data.replace(label, instrumentHeadings[label]);
        }
      }
    }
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
