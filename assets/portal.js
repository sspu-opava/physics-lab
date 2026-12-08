(() => {
  const search = document.getElementById("lesson-search");
  const items = Array.from(document.querySelectorAll("[data-search-item]"));
  const count = document.getElementById("search-count");
  const empty = document.getElementById("no-results");
  const homePanel = document.getElementById("home-results");
  const home = document.body.dataset.page === "home";

  const simplify = (value) => value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  if (search && items.length) {
    const filter = () => {
      const query = simplify(search.value);
      let shown = 0;
      for (const item of items) {
        const match = !query || simplify(item.dataset.search || "").includes(query);
        item.hidden = !match;
        if (match) shown += 1;
      }
      if (homePanel) homePanel.hidden = query.length === 0;
      if (count) {
        const label = shown === 1 ? "lekce" : "lekcí";
        count.textContent = home ? shown + " " + label : shown + " " + label + " v této kapitole";
      }
      if (empty) {
        const isEmpty = shown === 0 && query.length > 0;
        empty.hidden = !isEmpty;
        empty.setAttribute("aria-hidden", String(!isEmpty));
      }
    };
    search.addEventListener("input", filter);
  }

  const surpriseButton = document.getElementById("surprise-button");
  const surpriseResult = document.getElementById("surprise-result");
  if (surpriseButton && surpriseResult && items.length) {
    surpriseButton.addEventListener("click", () => {
      const choices = items.filter((item) => item.dataset.search);
      if (!choices.length) return;
      const choice = choices[Math.floor(Math.random() * choices.length)];
      const link = choice.querySelector("a");
      const title = link?.querySelector(".search-result-title")?.textContent?.trim();
      const number = link?.querySelector(".search-result-number")?.textContent?.trim();
      if (!link || !title) return;
      surpriseResult.href = link.getAttribute("href");
      surpriseResult.textContent = (number || "") + " · " + title + " — otevřít lekci →";
      surpriseResult.hidden = false;
      surpriseResult.focus({ preventScroll: true });
    });
  }
})();
