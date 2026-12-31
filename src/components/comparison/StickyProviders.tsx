import { useEffect, useRef, useState, type RefObject } from "react";
import ProviderBadge from "@/components/ProviderBadge";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";

const HEIGHT = 64; // h-16

/**
 * Bleibt am oberen Fensterrand stehen, sobald die Anbieterzeile der Tabelle hinausgescrollt ist.
 * Die Zeile selbst kann das nicht: Die Tabelle scrollt seitlich in einem eigenen Rahmen, und „sticky“ gilt nur innerhalb davon.
 * Nur für das Auge, Vorleseprogramme lesen den Kopf der Tabelle.
 */
const StickyProviders = ({ providers, region }: { providers: StreamingProviderEnhanced[]; region: RefObject<HTMLDivElement> }) => {
  const track = useRef<HTMLDivElement>(null);
  const finger = useRef(0);
  const [widths, setWidths] = useState<number[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const box = region.current;
    const row = box?.querySelector("tr");
    if (!box || !row) return;
    const cells = [...row.children];
    const place = () => {
      setVisible(row.getBoundingClientRect().bottom <= HEIGHT);
      if (track.current) track.current.style.transform = `translateX(${-box.scrollLeft}px)`;
    };
    const observer = new ResizeObserver(() => {
      setWidths(cells.map(cell => cell.getBoundingClientRect().width));
      place();
    });
    // body: Dreht jemand das Tablet oder klappt oben etwas auf, rutscht die Tabelle, ohne dass sich ihre Zellen ändern
    [...cells, document.body].forEach(element => observer.observe(element));
    window.addEventListener("scroll", place, { passive: true });
    box.addEventListener("scroll", place, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place);
      box.removeEventListener("scroll", place);
    };
  }, [providers, region]);

  return (
    <div
      aria-hidden
      onWheel={event => { if (region.current) region.current.scrollLeft += event.deltaX; }}
      onTouchStart={event => { finger.current = event.touches[0].clientX; }}
      onTouchMove={event => {
        const { clientX } = event.touches[0];
        if (region.current) region.current.scrollLeft += finger.current - clientX;
        finger.current = clientX;
      }}
      className={`touch-pan-y sticky top-0 z-10 col-start-1 row-start-1 h-16 self-start overflow-hidden border-x border-b bg-white shadow-md print:hidden ${visible ? "" : "invisible"}`}
    >
      <div ref={track} className="absolute inset-y-0 left-0 flex" style={{ paddingLeft: widths[0] }}>
        {providers.map((provider, i) => (
          <div key={provider.streamer_id} className="flex shrink-0 items-center gap-2 border-r px-3 last:border-r-0" style={{ width: widths[i + 1] }}>
            <ProviderBadge provider={provider} className="h-7 w-7 text-sm" />
            <span className="line-clamp-3 min-w-0 text-sm font-medium leading-tight text-gray-900">{provider.name}</span>
          </div>
        ))}
      </div>
      <div className="absolute inset-y-0 left-0 border-r bg-gray-50" style={{ width: widths[0] }} />
    </div>
  );
};

export default StickyProviders;
