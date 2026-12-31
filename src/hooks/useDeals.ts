import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isDealCurrent } from "@/lib/deals";

/** Laufende Angebote, neueste zuerst */
export const dealsQuery = {
  queryKey: ["deals"],
  queryFn: async () => {
    const { data, error } = await supabase.from("deals").select("*").eq("active", true).order("created_at", { ascending: false });
    if (error) throw error;
    // Einträge ohne Titel und Text ergäben eine leere Karte
    return data.filter(deal => isDealCurrent(deal) && (deal.headline?.trim() || deal.name || deal.text_long || deal.text));
  },
};

export const useDeals = () => {
  const query = useQuery(dealsQuery);
  return { deals: query.data ?? [], loading: query.isLoading, error: query.data ? null : query.error };
};

export type Deal = ReturnType<typeof useDeals>["deals"][number];
