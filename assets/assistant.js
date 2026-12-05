(() => {
  const frame = document.getElementById("assistant-frame");
  if (!frame) return;

  let observer;
  const fit = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc?.documentElement || !doc.body) return;
      const root = doc.documentElement;
      const body = doc.body;
      const height = Math.max(
        root.scrollHeight,
        root.offsetHeight,
        body.scrollHeight,
        body.offsetHeight,
        900,
      );
      frame.style.height = Math.ceil(height + 12) + "px";
    } catch {
      frame.style.height = "1600px";
    }
  };

  frame.addEventListener("load", () => {
    fit();
    try {
      const doc = frame.contentDocument;
      observer?.disconnect();
      observer = new ResizeObserver(() => requestAnimationFrame(fit));
      observer.observe(doc.documentElement);
      observer.observe(doc.body);
      doc.fonts?.ready.then(fit);
    } catch {
      frame.style.height = "1600px";
    }
  });
  window.addEventListener("resize", () => requestAnimationFrame(fit));
})();
