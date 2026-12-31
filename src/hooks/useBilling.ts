import { useSearchParams } from "react-router-dom";
import type { Billing } from "@/lib/wizard";

/** Laufzeit steht in der Adresse, damit geteilte Links dasselbe Ergebnis zeigen */
export const useBilling = (): [Billing, (billing: Billing) => void] => {
  const [params, setParams] = useSearchParams();
  const setBilling = (billing: Billing) => setParams(current => {
    const next = new URLSearchParams(current);
    if (billing === "yearly") next.set("laufzeit", "12");
    else next.delete("laufzeit");
    return next;
  }, { replace: true });
  return [params.get("laufzeit") === "12" ? "yearly" : "monthly", setBilling];
};
