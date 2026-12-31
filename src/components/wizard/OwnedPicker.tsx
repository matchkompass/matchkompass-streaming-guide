import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { sortPackages } from "@/lib/comparison";
import { providerColor } from "@/lib/providerColor";

interface OwnedPickerProps {
  providers: StreamingProviderEnhanced[];
  leagues: LeagueEnhanced[];
  selectedLeagues: string[];
  owned: number[];
  onChange: (ids: number[]) => void;
}

/** Abos, die etwas von der Auswahl zeigen. Wer eins davon hat, zahlt es im Ergebnis nicht noch einmal. */
const OwnedPicker = ({ providers, leagues, selectedLeagues, owned, onChange }: OwnedPickerProps) => (
  <ul className="flex flex-wrap gap-2">
    {sortPackages(providers, providers, leagues, selectedLeagues).map(pkg => {
      const active = owned.includes(pkg.streamer_id);
      return (
        <li key={pkg.streamer_id}>
          <label className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-700 has-[:focus-visible]:ring-offset-2 ${active ? "border-green-700 bg-green-100 text-green-900" : "border-gray-200 bg-white text-gray-800 hover:border-green-700 hover:bg-green-50"}`}>
            <input
              type="checkbox"
              checked={active}
              onChange={() => onChange(active ? owned.filter(id => id !== pkg.streamer_id) : [...owned, pkg.streamer_id])}
              className="h-4 w-4 shrink-0 accent-green-700 outline-none"
            />
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: providerColor(pkg) }} />
            {pkg.name}
          </label>
        </li>
      );
    })}
  </ul>
);

export default OwnedPicker;
