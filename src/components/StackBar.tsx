export interface BarPart {
  id: number;
  label: string;
  color: string;
  value: number;
}

interface StackBarProps {
  parts: BarPart[];
  /** Wert, der die volle Breite füllt. Was fehlt, bleibt grau. */
  total: number;
  /** Ohne Balken, wenn es keine Zahlen gibt */
  hideBar?: boolean;
  hideLegend?: boolean;
  /** Für Tabellenzellen und dichte Listen */
  thin?: boolean;
}

/** Gestapelter Balken in Anbieterfarben, darunter die Legende */
const StackBar = ({ parts, total, hideBar, hideLegend, thin }: StackBarProps) => (
  <>
    {!hideBar && (
      <div aria-hidden className={`flex gap-0.5 overflow-hidden rounded-full bg-gray-200 ${thin ? "h-1.5" : "h-3"}`}>
        {parts.map(part => <span key={part.id} className="last:rounded-r-full" style={{ width: `${(part.value / total) * 100}%`, backgroundColor: part.color }} />)}
      </div>
    )}
    {parts.length > 0 && !hideLegend && (
      <p className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700 ${hideBar ? "" : "mt-2"}`}>
        {parts.map(part => (
          <span key={part.id} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: part.color }} />
            {part.label}
          </span>
        ))}
      </p>
    )}
  </>
);

export default StackBar;
