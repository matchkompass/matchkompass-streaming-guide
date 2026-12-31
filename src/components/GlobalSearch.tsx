import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import SiteSearch from "@/components/SiteSearch";

/** Suche im Header: klappt unter dem Knopf auf, dieselbe Suche wie auf der Startseite */
const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => !box.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  return (
    <div
      ref={box}
      // Auf dem Handy richtet sich das Feld am Header aus, sonst ragt es links aus dem Bild
      className="sm:relative"
      onKeyDown={event => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Suche schließen" : "Suche öffnen"}
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
      </button>
      {open && (
        <div className="absolute inset-x-4 top-full z-40 mt-2 sm:left-auto sm:right-0 sm:mt-3 sm:w-[26rem] rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
          <SiteSearch autoFocus onDone={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
