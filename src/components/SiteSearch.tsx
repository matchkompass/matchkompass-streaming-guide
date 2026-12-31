import { useNavigate } from "react-router-dom";
import ClubSearch from "@/components/ClubSearch";
import { useCatalog } from "@/hooks/useCatalog";
import { providerAnchor } from "@/lib/providerColor";

interface SiteSearchProps {
  label?: string;
  autoFocus?: boolean;
  /** Läuft, sobald ein Treffer gewählt ist */
  onDone?: () => void;
}

/** Suche über Vereine, Wettbewerbe und Anbieter, führt auf die jeweilige Seite */
const SiteSearch = ({ label = "Team, Liga oder Anbieter", autoFocus, onDone }: SiteSearchProps) => {
  const { clubs, leagues, providers } = useCatalog();
  const navigate = useNavigate();
  const go = (path: string) => {
    navigate(path);
    onDone?.();
  };

  return (
    <ClubSearch
      label={label}
      placeholder="BVB, Bundesliga, DAZN"
      autoFocus={autoFocus}
      clubs={clubs}
      onSelect={club => go(`/club/${club.slug}`)}
      leagues={leagues.map(l => l.league_slug)}
      onSelectLeague={slug => go(`/competition/${slug}`)}
      providers={[...new Set(providers.map(p => p.provider_name))]}
      onSelectProvider={name => go(`/streaming-provider#${providerAnchor(name)}`)}
    />
  );
};

export default SiteSearch;
