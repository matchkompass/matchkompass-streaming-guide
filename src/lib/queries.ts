import { QueryClient } from "@tanstack/react-query";
import { clubsQuery } from "@/hooks/useClubs";
import { dealsQuery } from "@/hooks/useDeals";
import { leaguesQuery } from "@/hooks/useLeaguesEnhanced";
import { providersQuery } from "@/hooks/useStreamingEnhanced";

/** Alle Abfragen der Seite. Der Build rendert damit die Seiten vor, der Browser lädt sie frisch nach. */
export const QUERIES = [clubsQuery, leaguesQuery, providersQuery, dealsQuery];

export const createQueryClient = () => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60_000 } } });

export const load = (client: QueryClient, query: (typeof QUERIES)[number]) =>
  client.fetchQuery<unknown>({ queryKey: query.queryKey, queryFn: query.queryFn });
