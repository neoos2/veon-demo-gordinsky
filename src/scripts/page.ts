// Page behaviour: mobile menu, «Написати» disclosures, index preview, path tabs, estimate steps, mobile bar.
// Everything degrades to visible static content without JS.

const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

/* ---- mobile menu ---- */
const burger = $<HTMLButtonElement>(".burger");
const menu = $<HTMLElement>("#mobile-menu");
if (burger && menu) {
  const setOpen = (open: boolean) => {
    burger.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.documentElement.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if ((e.target as Element).closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setOpen(false); burger.focus(); }
  });
}

/* ---- «Написати студії» disclosures: one open at a time, close outside / Escape ---- */
const writes = $$<HTMLDetailsElement>("details.write");
writes.forEach((d) => d.addEventListener("toggle", () => { if (d.open) writes.forEach((o) => { if (o !== d) o.open = false; }); }));
document.addEventListener("click", (e) => {
  writes.forEach((d) => { if (d.open && !d.contains(e.target as Node)) d.open = false; });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  writes.forEach((d) => { if (d.open) { d.open = false; d.querySelector("summary")?.focus(); } });
});

/* ---- project index: name opens the interior ---- */
const rows = $$<HTMLElement>(".prow");
const previews = $$<HTMLElement>(".pv");
const capName = $<HTMLElement>("[data-cap-name]");
const capKind = $<HTMLElement>("[data-cap-kind]");
const show = (slug: string) => {
  rows.forEach((r) => {
    const on = r.dataset.p === slug;
    r.classList.toggle("is-on", on);
    if (on && capName && capKind) { capName.textContent = r.dataset.name ?? ""; capKind.textContent = r.dataset.kind ?? ""; }
  });
  previews.forEach((p) => p.classList.toggle("is-on", p.dataset.pv === slug));
};
rows.forEach((r) => {
  const slug = r.dataset.p ?? "";
  r.addEventListener("pointerenter", () => show(slug));
  r.addEventListener("focusin", () => show(slug));
});

/* ---- path: each word highlights and brings its step into view ---- */
const words = $$<HTMLButtonElement>(".path__word");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
words.forEach((w) => w.addEventListener("click", () => {
  words.forEach((o) => {
    const on = o === w;
    o.setAttribute("aria-pressed", String(on));
    document.getElementById(o.getAttribute("aria-controls") ?? "")?.classList.toggle("is-on", on);
  });
  const panel = document.getElementById(w.getAttribute("aria-controls") ?? "");
  if (panel) {
    const r = panel.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight) panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    panel.focus({ preventScroll: true });
  }
}));

/* ---- estimate: three questions → request text for a messenger ---- */
const calc = $<HTMLElement>("[data-calc]");
if (calc) {
  const progress = $<HTMLElement>("[data-calc-progress]", calc);
  const back = $<HTMLButtonElement>("[data-calc-back]", calc);
  const restart = $<HTMLButtonElement>("[data-calc-restart]", calc);
  const area = $<HTMLInputElement>("#calc-area", calc);
  const err = $<HTMLElement>("[data-calc-err]", calc);
  const summary = $<HTMLElement>("[data-calc-summary]", calc);
  const copy = $<HTMLButtonElement>("[data-calc-copy]", calc);
  const mail = $<HTMLAnchorElement>("[data-calc-mail]", calc);
  const status = $<HTMLElement>("[data-calc-status]", calc);
  const kindOpts = $$<HTMLLabelElement>('[data-q="2"] .opt', calc);
  let request = "";

  const value = (name: string) => calc.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? "";
  const go = (step: number, focusFirst = true) => {
    calc.dataset.step = String(step);
    if (progress) progress.textContent = step <= 3 ? `Питання ${step} з 3` : "Запит готовий до надсилання";
    if (back) back.hidden = step === 1 || step === 4;
    if (restart) restart.hidden = step !== 4;
    if (focusFirst) {
      const target = step === 3 ? area : step === 4 ? summary : calc.querySelector<HTMLInputElement>(`[data-q="${step}"] input`);
      if (target instanceof HTMLElement) {
        if (step === 4) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }
  };
  go(1, false);

  $$<HTMLInputElement>('input[name="calc-object"]', calc).forEach((r) => r.addEventListener("click", () => {
    const house = r.value === "Приватний будинок";
    kindOpts.forEach((o) => {
      const off = house && o.dataset.house === "no";
      o.classList.toggle("is-off", off);
      const inp = o.querySelector("input");
      if (inp) { inp.disabled = off; if (off) inp.checked = false; }
    });
    window.setTimeout(() => go(2), 220);
  }));
  $$<HTMLInputElement>('input[name="calc-kind"]', calc).forEach((r) => r.addEventListener("click", () => window.setTimeout(() => go(3), 220)));

  const finish = () => {
    const n = Number(area?.value);
    if (!area?.value || !Number.isFinite(n) || n < 5 || n > 10000) {
      area?.setAttribute("aria-invalid", "true");
      if (err) err.textContent = "Вкажіть площу числом, від 5 до 10 000 м².";
      area?.focus();
      return;
    }
    area.removeAttribute("aria-invalid");
    if (err) err.textContent = "";
    const obj = value("calc-object") || "об'єкт";
    const kind = value("calc-kind");
    request = `Добрий день! Хочу дізнатися вартість проєкту: ${obj.toLowerCase()}, ${kind ? kind.toLowerCase() + " дизайн-проєкт" : "тип проєкту обговоримо"}, площа ${Math.round(n)} м².`;
    if (summary) summary.textContent = request;
    if (mail) mail.href = `mailto:design@gordinsky.com?subject=${encodeURIComponent("Розрахунок вартості")}&body=${encodeURIComponent(request)}`;
    if (copy) copy.hidden = false;
    go(4);
  };
  $("[data-calc-done]", calc)?.addEventListener("click", finish);
  area?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); finish(); } });
  back?.addEventListener("click", () => go(Math.max(1, Number(calc.dataset.step) - 1)));
  restart?.addEventListener("click", () => go(1));
  copy?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(request);
      if (status) status.textContent = "Запит скопійовано — вставте його в чат зі студією.";
    } catch {
      if (status) status.textContent = "Не вдалося скопіювати автоматично — виділіть текст запиту вище.";
    }
  });
}

/* ---- mobile contact bar is always visible (first screen included) ---- */
