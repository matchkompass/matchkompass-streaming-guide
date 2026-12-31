import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { createQueryClient, load, QUERIES } from './lib/queries'

const root = document.getElementById("root")!;
const client = createQueryClient();
const needed = (root.dataset.queries ?? "").split(" ");

// Merkt sich ein Bedienelement über die Tauschaktion hinweg: gleiche Stelle, gleiche Beschriftung
const controls = () => [...root.querySelectorAll<HTMLElement>("button, input")];
const labelOf = (control?: HTMLElement) => control && (control.getAttribute("aria-label") ?? control.closest("label")?.textContent ?? control.textContent);
const remember = (control?: Element | null) => {
  const index = controls().indexOf(control as HTMLElement);
  const label = labelOf(controls()[index]);
  return () => index >= 0 && labelOf(controls()[index]) === label ? controls()[index] : undefined;
};

let tapped = remember();
const onEarlyTap = ({ target }: MouseEvent) => { tapped = remember((target as Element).closest("button, input[type=checkbox]")); };
root.addEventListener("click", onEarlyTap);

const start = () => {
  root.removeEventListener("click", onEarlyTap);
  const typed = document.activeElement instanceof HTMLInputElement ? document.activeElement.value : "";
  const focused = remember(document.activeElement);
  flushSync(() => createRoot(root).render(<BrowserRouter><App client={client} /></BrowserRouter>));

  // Was jemand vorher schon angetippt oder eingetippt hat, geht nicht verloren
  const field = focused();
  field?.focus({ preventScroll: true });
  if (field instanceof HTMLInputElement && typed && field.type !== "checkbox") {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, typed);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }
  tapped()?.click();
};

// Die Seite steht schon fertig im HTML, mit den Preisen vom letzten Build. Sie bleibt stehen, bis die aktuellen
// Daten da sind, dann tauscht React sie in einem Schritt aus. Schlägt das Laden fehl, meldet es die Seite selbst.
Promise.allSettled(QUERIES.filter(({ queryKey }) => needed.includes(queryKey[0])).map(query => load(client, query))).then(start);
