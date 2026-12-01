const root = document.querySelector<HTMLElement>("[data-xc]");
root?.addEventListener("change", () => {
  const on = [...root.querySelectorAll<HTMLInputElement>(".xc-kinds input:checked")].map(
    (b) => b.value,
  );
  for (const s of root.querySelectorAll<HTMLElement>("[data-k]")) {
    s.hidden = on.length > 0 && !on.includes(s.dataset.k ?? "");
  }
});
