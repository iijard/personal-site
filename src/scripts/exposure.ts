const root = document.querySelector<HTMLElement>("[data-xc]");
root?.addEventListener("change", () => {
  const on = [...root.querySelectorAll<HTMLInputElement>(".xc-kinds input:checked")].map(
    (b) => b.value,
  );
  const secs = [...root.querySelectorAll<HTMLElement>("[data-k]")];
  for (const s of secs) s.hidden = on.length > 0 && !on.includes(s.dataset.k ?? "");
  const n = secs.filter((s) => !s.hidden).length;
  const out = root.querySelector("[data-xc-count]");
  if (out) out.textContent = `Showing ${n} of ${secs.length} kinds.`;
});
