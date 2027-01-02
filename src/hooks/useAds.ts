import { useQuery } from "@tanstack/react-query";
import { SUPABASE_URL, supabase } from "@/integrations/supabase/client";
import { AD_COLUMNS, type Ad } from "@/lib/ads";

const NO_TABLE = ["42P01", "PGRST205"];

/** Laufende Anzeigen. Gibt es die Tabelle nicht, ist das Ergebnis null und der Browser fragt gar nicht erst nach. */
export const adsQuery = {
  queryKey: ["ads"],
  queryFn: async (): Promise<Ad[] | null> => {
    const { data, error } = await supabase.from("ads").select(AD_COLUMNS);
    if (error && NO_TABLE.includes(error.code)) return null;
    if (error) throw error;
    return data;
  },
};

const NONE: Ad[] = [];

export const useAds = (): Ad[] => useQuery({ ...adsQuery, enabled: ({ state }) => state.data !== null }).data ?? NONE;

export const adImage = (file: string) => `${SUPABASE_URL}/storage/v1/object/public/ads/${file.trim().split("/").map(encodeURIComponent).join("/")}`;
