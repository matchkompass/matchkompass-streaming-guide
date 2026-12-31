import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";

/** Vorhandene Abos stehen wie die übrige Auswahl in der Adresse, z. B. ?abo=2,11 */
export const useOwned = (providers: StreamingProviderEnhanced[]): [number[], (ids: number[]) => void] => {
  const [params, setParams] = useSearchParams();
  const param = params.get("abo") ?? "";
  const owned = useMemo(
    () => param.split(",").map(Number).filter(id => providers.some(p => p.streamer_id === id)), [param, providers]);
  const change = (ids: number[]) => setParams(current => {
    const next = new URLSearchParams(current);
    if (ids.length > 0) next.set("abo", ids.join(","));
    else next.delete("abo");
    return next;
  }, { replace: true });
  return [owned, change];
};
