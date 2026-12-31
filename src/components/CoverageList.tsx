import { Link } from "react-router-dom";
import LeagueName from "@/components/LeagueName";
import StackBar from "@/components/StackBar";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { count } from "@/lib/combinationText";
import { providerColor } from "@/lib/providerColor";
import type { LeagueCoverage } from "@/lib/wizard";

interface CoverageListProps {
  leagues: LeagueCoverage<StreamingProviderEnhanced>[];
  /** Namen der Wettbewerbe als Links */
  linked?: boolean;
  /** Bei nur einem Abo überflüssig */
  hideLegend?: boolean;
}

const LINK = "underline decoration-gray-300 underline-offset-4 hover:decoration-green-700";

/** Je Wettbewerb: wie viele Spiele laufen, und bei wem */
const CoverageList = ({ leagues, linked, hideLegend }: CoverageListProps) => (
  <ul className="space-y-6">
    {leagues.map(({ slug, covered, total, partial, parts }) => (
      <li key={slug}>
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <span className="font-semibold text-gray-900">
            {linked ? <Link to={`/competition/${slug}`} className={LINK}><LeagueName slug={slug} /></Link> : <LeagueName slug={slug} />}
          </span>
          <span className="text-right text-sm tabular-nums text-gray-700">
            {covered === 0 ? "nicht dabei"
              : partial ? "ausgewählte Spiele"
              : covered === total ? `alle ${count(total)} Spiele`
              : `${count(covered)} von ${count(total)} Spielen`}
          </span>
        </div>
        <StackBar
          total={total}
          hideBar={partial}
          hideLegend={hideLegend}
          parts={parts.map(part => ({
            id: part.package.streamer_id,
            color: providerColor(part.package),
            value: part.games,
            label: part.package.name + (!partial && parts.length > 1 ? `: ${count(part.games)}` : ""),
          }))}
        />
      </li>
    ))}
  </ul>
);

export default CoverageList;
