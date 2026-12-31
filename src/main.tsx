import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { createQueryClient, type Snapshot } from './lib/queries'
import { positions } from './lib/positions'

// Die Seite steht schon fertig im HTML. React übernimmt sie mit denselben Daten vom letzten Build, also ohne sichtbaren
// Wechsel und ohne auf die Datenbank zu warten. Die aktuellen Preise lädt es danach selbst nach.
const root = document.getElementById("root")!;
const client = createQueryClient();

// Findet ein Bedienelement nach der Übernahme wieder: gleiche Stelle, gleiche Beschriftung
const controls = () => [...root.querySelectorAll<HTMLElement>("a, button, input, summary")];
const labelOf = (control?: HTMLElement) => control && (control.getAttribute("aria-label") ?? control.closest("label")?.textContent ?? control.textContent);
const remember = (control: Element | null) => {
  const index = controls().indexOf(control as HTMLElement);
  const label = labelOf(controls()[index]);
  return () => index >= 0 && labelOf(controls()[index]) === label ? controls()[index] : undefined;
};

const isChoice = ({ type }: HTMLInputElement) => type === "checkbox" || type === "radio";

/**
 * Was jemand vor der Übernahme angetippt oder eingetippt hat. Das Skript im HTML (entry-server.tsx) sammelt die Ereignisse,
 * weil dieses Programm erst später ankommt. Felder, die der Browser bei „Zurück“ selbst füllt, zählen nicht.
 */
const earlyInput = () => {
  const pressed: (() => HTMLElement | undefined)[] = [];
  const touched = new Set<HTMLInputElement | HTMLDetailsElement>();
  for (const event of (root as HTMLElement & { early?: Event[] }).early ?? []) {
    const control = (event.target as Element).closest("button, input, summary");
    if (control instanceof HTMLInputElement) {
      if (isChoice(control) ? event.type === "click" : event instanceof InputEvent) touched.add(control);
    } else if (event.type !== "click") continue;
    else if (control instanceof HTMLButtonElement) pressed.push(remember(control));
    else if (control?.parentElement instanceof HTMLDetailsElement) touched.add(control.parentElement);
  }
  const entered = [...touched].map(control => control instanceof HTMLDetailsElement
    ? { find: remember(control.querySelector("summary")), open: control.open }
    : { find: remember(control), checked: control.checked, value: control.value });
  return { pressed, entered };
};

const start = () => {
  const { pressed, entered } = earlyInput();
  const focused = remember(document.activeElement);
  // Wer schon beim #abschnitt liest, bleibt dort. Ein zweiter Sprung risse zurück.
  const section = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (section && window.scrollY > 0 && !root.classList.contains("wait")) positions.set(window.history.state?.key ?? "default", window.scrollY);

  flushSync(() => createRoot(root).render(<BrowserRouter><App client={client} /></BrowserRouter>));

  // Erst alles wiederfinden, dann bedienen: Schon der erste Klick kann Stelle und Beschriftung der anderen ändern
  const buttons = pressed.map(find => find());
  const fields = entered.map(({ find, ...state }) => ({ control: find(), ...state }));
  for (const { control, open, checked, value } of fields) {
    if (control?.parentElement instanceof HTMLDetailsElement) control.parentElement.open = !!open;
    if (!(control instanceof HTMLInputElement)) continue;
    if (!isChoice(control)) {
      control.focus({ preventScroll: true });
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(control, value);
      flushSync(() => control.dispatchEvent(new Event("input", { bubbles: true })));
    } else if (control.checked !== checked && (checked || control.type === "checkbox")) flushSync(() => control.click());
  }
  const field = focused();
  if (field) field.focus({ preventScroll: true });
  else (document.activeElement as HTMLElement | null)?.blur();
  buttons.forEach(button => flushSync(() => button?.click()));
  delete (root as HTMLElement & { early?: Event[] }).early;
};

// Das Programm lädt mit „async“ und kann vor dem Ende der Seite da sein
const parsed = new Promise<unknown>(resolve => {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", resolve, { once: true });
  else resolve(undefined);
});

// Kommt der Stand vom Build nicht an, startet React trotzdem und zeigt, dass es lädt
const file = root.dataset.snapshot;
const snapshot = file ? fetch(file).then(answer => answer.ok ? answer.json() as Promise<Snapshot> : undefined).catch(() => undefined) : undefined;
Promise.race([snapshot, new Promise<undefined>(resolve => { setTimeout(resolve, file ? 3000 : 0); })]).then(async loaded => {
  await parsed;
  loaded?.queries.forEach(([queryKey, data]) => client.setQueryData(queryKey, data, { updatedAt: loaded.updatedAt }));
  start();
});
