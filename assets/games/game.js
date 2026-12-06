/* Shared offline game shell. Each game supplies its own model and scene. */
(() => {
  const W = 1000;
  const H = 550;
  const G = 9.81;
  const format = (n, digits = 1) => new Intl.NumberFormat("cs-CZ", {
    maximumFractionDigits: digits,
  }).format(n);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const rad = (degrees) => degrees * Math.PI / 180;

  function line(ctx, x1, y1, x2, y2, color, width = 2, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function label(ctx, value, x, y, { color = "#f4f9ff", size = 17, align = "left" } = {}) {
    ctx.save();
    ctx.font = `700 ${size}px system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.shadowColor = "#031016";
    ctx.shadowBlur = 6;
    ctx.fillText(value, x, y);
    ctx.restore();
  }

  function rect(ctx, x, y, w, h, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function marker(ctx, value, x, y, fill = "#102837", color = "#e7f8ff") {
    ctx.save();
    ctx.font = "700 16px system-ui, sans-serif";
    const width = ctx.measureText(value).width + 24;
    rect(ctx, x - width / 2, y - 15, width, 30, 7, fill, "#ffffff2e");
    label(ctx, value, x, y, { color, size: 16, align: "center" });
    ctx.restore();
  }

  function arrow(ctx, x, y, ex, ey, color, width = 3) {
    line(ctx, x, y, ex, ey, color, width);
    const heading = Math.atan2(ey - y, ex - x);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(heading);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-12, 6);
    ctx.fill();
    ctx.restore();
  }

  function crate(ctx, x, y, scale = 1, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const highlight = ctx.createLinearGradient(-18, -16, 18, 16);
    highlight.addColorStop(0, "#ffe1a0");
    highlight.addColorStop(1, "#9a5223");
    rect(ctx, -19, -16, 38, 32, 3, highlight, "#382718");
    line(ctx, -13, -16, -13, 16, "#65421c", 3);
    line(ctx, 13, -16, 13, 16, "#65421c", 3);
    line(ctx, -19, -6, 19, -6, "#fff0bc60", 2);
    line(ctx, -19, 6, 19, 6, "#4e321f64", 2);
    rect(ctx, -7, -5, 14, 10, 2, "#f5e1b5", null);
    ctx.restore();
  }

  function vehicle(ctx, x, y, angle, color, scale = 1, rugged = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    for (const [tx, ty] of [[-25, -20], [15, -20], [-25, 16], [15, 16]]) {
      rect(ctx, tx, ty, 15, 6, 2, "#171819", null);
    }
    const body = ctx.createLinearGradient(0, -19, 0, 19);
    body.addColorStop(0, color);
    body.addColorStop(.55, color);
    body.addColorStop(1, "#243642");
    rect(ctx, -39, -18, 76, 36, 8, "#0008", null);
    rect(ctx, -37, -17, 72, 34, 8, body, "#0b1115");
    rect(ctx, -16, -12, 30, 24, 5, "#102e40", "#cfe5ea66");
    rect(ctx, -12, -9, 17, 18, 3, "#547488", null);
    rect(ctx, 14, -11, 14, 22, 3, rugged ? "#2a3835" : "#b5d5e0", null);
    rect(ctx, 31, -13, 5, 8, 2, "#fff1bd", null);
    rect(ctx, 31, 5, 5, 8, 2, "#fff1bd", null);
    rect(ctx, -37, -12, 4, 7, 1, "#ff665f", null);
    rect(ctx, -37, 5, 4, 7, 1, "#ff665f", null);
    ctx.restore();
  }

  function mount(game) {
    const root = document.getElementById("game");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.innerHTML = `
      <div class="game-layout">
        <section class="game-scene" aria-labelledby="visual-title">
          <div class="scene-head"><h2 id="visual-title">Herní scéna</h2><span id="round"></span></div>
          <canvas width="${W}" height="${H}" role="img"></canvas>
          <p id="scene-caption" class="scene-caption"></p>
        </section>
        <section class="command" aria-labelledby="mission-title">
          <div class="command-head"><span class="game-kicker" id="mission-index"></span><h2 id="mission-title"></h2><p id="mission"></p></div>
          <dl id="inputs-data" class="mission-data"></dl>
          <form id="command-form">
            <div id="controls" class="controls"></div>
            <button type="submit" class="primary" id="run"></button>
          </form>
          <button type="button" class="primary" id="next" hidden></button>
          <div class="game-preview" hidden>
            <button type="button" class="secondary" id="preview">Poslechnout ukázku</button>
            <span id="preview-status" role="status"></span>
          </div>
          <details class="hint"><summary>Fyzikální nápověda</summary><p id="hint"></p></details>
        </section>
      </div>
      <section class="result" aria-labelledby="result-title">
        <div><h2 id="result-title">Vyhodnocení</h2><p id="result-message" aria-live="polite"></p></div>
        <dl id="metrics" class="result-metrics"></dl>
      </section>
      <div class="game-progress"><p id="score"></p><button class="secondary" id="reset" type="button">Hrát od začátku</button></div>`;

    const get = (id) => document.getElementById(id);
    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const atlas = new Image();
    let stage = 0;
    let score = 0;
    let attempts = 0;
    let trial = null;
    let progress = 0;
    let frame = 0;
    let busy = false;
    let solved = false;
    let values = {};
    let controls = [];
    const view = { W, H, G, clamp, format, rad, line, label, rect, marker, arrow, crate, vehicle };

    function background() {
      ctx.fillStyle = "#182f3a";
      ctx.fillRect(0, 0, W, H);
      if (atlas.complete && atlas.naturalWidth) {
        const tileW = atlas.naturalWidth / 2;
        const tileH = atlas.naturalHeight / 3;
        const ratio = Math.min((tileW - 8) / W, (tileH - 8) / H);
        const sw = W * ratio;
        const sh = H * ratio;
        const sx = (game.tile % 2 + .5) * tileW - sw / 2;
        const sy = (Math.floor(game.tile / 2) + .5) * tileH - sh / 2;
        ctx.drawImage(atlas, sx, sy, sw, sh, 0, 0, W, H);
      }
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, "#04131b49");
      shade.addColorStop(.58, "#04131b35");
      shade.addColorStop(1, "#04131b9e");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    }

    function draw() {
      background();
      game.draw(ctx, game.levels[stage], values, trial, progress, view);
    }

    atlas.addEventListener("load", draw);
    atlas.src = "../../../assets/games/" + (game.atlas || "teren.png");

    function descriptions(container, pairs) {
      container.replaceChildren(...pairs.map(([label, value]) => {
        const item = document.createElement("div");
        const term = document.createElement("dt");
        const definition = document.createElement("dd");
        term.textContent = label;
        definition.textContent = value;
        item.append(term, definition);
        return item;
      }));
    }

    function renderScore() {
      get("score").textContent = `${stage + (solved ? 1 : 0)} / ${game.levels.length} splněno · ${score} bodů`;
    }

    function makeControl(spec) {
      const label = document.createElement("label");
      label.className = "control";
      const name = document.createElement("span");
      name.textContent = spec.label;
      const input = document.createElement(spec.options ? "select" : "input");
      if (spec.options) {
        input.required = spec.options.some(([value]) => value === "");
        for (const [value, title] of spec.options) {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = title;
          input.append(option);
        }
      } else {
        input.type = "range";
        input.min = spec.min;
        input.max = spec.max;
        input.step = spec.step || 1;
      }
      input.value = spec.value;
      const value = document.createElement("output");
      value.hidden = Boolean(spec.options);
      function update() {
        values[spec.key] = spec.options ? input.value : Number(input.value);
        if (!spec.options) {
          value.textContent = format(values[spec.key], spec.digits) + (spec.unit ? " " + spec.unit : "");
          input.setAttribute("aria-valuetext", value.textContent);
        }
      }
      input.addEventListener("input", () => {
        update();
        if (!busy && !solved) {
          trial = null;
          progress = 0;
          draw();
        }
      });
      label.append(name, value, input);
      update();
      controls.push(input);
      return label;
    }

    function setLevel() {
      const level = game.levels[stage];
      attempts = 0;
      solved = false;
      busy = false;
      trial = null;
      progress = 0;
      values = {};
      controls = [];
      get("round").textContent = `${stage + 1} / ${game.levels.length}`;
      get("mission-index").textContent = "Úkol " + (stage + 1);
      get("mission-title").textContent = level.title;
      get("mission").textContent = level.brief;
      get("hint").textContent = game.hint;
      root.querySelector(".hint").open = false;
      get("scene-caption").textContent = game.caption;
      canvas.setAttribute("aria-label", game.caption);
      descriptions(get("inputs-data"), game.data(level));
      get("controls").replaceChildren(...game.controls(level).map(makeControl));
      get("command-form").hidden = false;
      get("run").disabled = false;
      get("run").textContent = game.action;
      get("next").hidden = true;
      get("result-message").textContent = "Nastav vstupy a spusť první pokus.";
      get("result-title").textContent = "Vyhodnocení";
      get("metrics").replaceChildren();
      root.querySelector(".result").removeAttribute("data-state");
      renderScore();
      draw();
    }

    function finish() {
      busy = false;
      solved = trial.ok;
      root.querySelector(".result").dataset.state = solved ? "success" : "retry";
      get("result-title").textContent = trial.title;
      get("result-message").textContent = trial.explanation;
      descriptions(get("metrics"), trial.metrics);
      if (solved) {
        score += Math.max(40, 100 - 15 * (attempts - 1));
        get("command-form").hidden = true;
        get("next").hidden = false;
        get("next").textContent = stage + 1 < game.levels.length ? "Další úkol →" : "Hrát znovu";
        get("next").focus({ preventScroll: true });
      } else {
        get("run").disabled = false;
        controls.forEach((input) => { input.disabled = false; });
        get("run").focus({ preventScroll: true });
      }
      renderScore();
    }

    get("command-form").addEventListener("submit", (event) => {
      event.preventDefault();
      if (busy || solved) return;
      attempts += 1;
      trial = game.evaluate(game.levels[stage], values);
      busy = true;
      get("run").disabled = true;
      controls.forEach((input) => { input.disabled = true; });
      get("result-message").textContent = "Probíhá pokus…";
      if (reduceMotion) {
        progress = 1;
        draw();
        finish();
        return;
      }
      const start = performance.now();
      function animate(now) {
        progress = clamp((now - start) / (trial.duration || 1700), 0, 1);
        draw();
        if (progress < 1) frame = requestAnimationFrame(animate);
        else finish();
      }
      frame = requestAnimationFrame(animate);
    });

    if (game.preview) {
      root.querySelector(".game-preview").hidden = false;
      get("preview").addEventListener("click", () => {
        get("preview-status").textContent = game.preview(game.levels[stage], values);
      });
    }

    function reset() {
      cancelAnimationFrame(frame);
      stage = 0;
      score = 0;
      setLevel();
    }
    get("next").addEventListener("click", () => {
      if (stage + 1 === game.levels.length) reset();
      else {
        stage += 1;
        setLevel();
      }
      controls[0].focus({ preventScroll: true });
    });
    get("reset").addEventListener("click", reset);
    setLevel();
  }

  window.PhysicsGame = { mount, G, rad, format };
})();
