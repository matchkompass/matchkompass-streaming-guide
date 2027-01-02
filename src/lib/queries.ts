import { QueryClient } from "@tanstack/react-query";
import { adsQuery } from "@/hooks/useAds";
import { clubsQuery } from "@/hooks/useClubs";
import { dealsQuery } from "@/hooks/useDeals";
import { leaguesQuery } from "@/hooks/useLeaguesEnhanced";
import { providersQuery } from "@/hooks/useStreamingEnhanced";

/** Stand der Datenbank beim Build. Liegt als Datei neben den Seiten, damit React ohne Wartezeit starten kann. */
export interface Snapshot {
  updatedAt: number;
  queries: [readonly string[], unknown][];
}

/** Alle Abfragen der Seite. Der Build rendert damit die Seiten vor, der Browser lädt sie frisch nach. */
export const QUERIES = [clubsQuery, leaguesQuery, providersQuery, dealsQuery, adsQuery];

export const createQueryClient = () => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60_000 } } });

export const load = (client: QueryClient, query: (typeof QUERIES)[number]) =>
  client.fetchQuery<unknown>({ queryKey: query.queryKey, queryFn: query.queryFn });
