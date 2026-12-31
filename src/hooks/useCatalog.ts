import { useClubs } from "@/hooks/useClubs";
import { useLeaguesEnhanced } from "@/hooks/useLeaguesEnhanced";
import { useStreamingEnhanced } from "@/hooks/useStreamingEnhanced";

/** Vereine, Wettbewerbe und Abos zusammen, wie sie jede Seite mit Abo-Rechnung braucht */
export const useCatalog = () => {
  const { clubs, loading: clubsLoading, error: clubsError } = useClubs();
  const { leagues, loading: leaguesLoading, error: leaguesError } = useLeaguesEnhanced();
  const { providers, loading: providersLoading, error: providersError } = useStreamingEnhanced();
  return {
    clubs, leagues, providers,
    loading: clubsLoading || leaguesLoading || providersLoading,
    error: clubsError || leaguesError || providersError,
  };
};
