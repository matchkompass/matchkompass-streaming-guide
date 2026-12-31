import ProviderBadge from "@/components/ProviderBadge";
import type { Deal } from "@/hooks/useDeals";
import { formatDate, formatEuro, parsePrice } from "@/lib/format";

const DealList = ({ deals }: { deals: Deal[] }) => (
  <ul className="grid gap-4 lg:grid-cols-2">
    {deals.map(deal => {
      const price = parsePrice(deal.deal_price);
      const before = parsePrice(deal.normal_price);
      return (
        <li key={deal.id} className="card flex flex-col p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <ProviderBadge provider={{ provider_name: deal.provider_name ?? "" }} />
            <div className="min-w-0">
              <h3 className="text-lg font-bold leading-snug text-gray-900">{deal.headline?.trim() || deal.name || "Angebot"}</h3>
              {deal.provider_name && <p className="text-sm text-gray-600">{deal.provider_name}</p>}
            </div>
          </div>
          {(deal.text_long || deal.text) && <p className="mt-4 max-w-prose text-gray-700">{deal.text_long || deal.text}</p>}
          {deal.conditions && <p className="mt-2 max-w-prose text-sm text-gray-600">Bedingungen: {deal.conditions}</p>}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-5">
            <div>
              {price > 0 && (
                <p className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tabular-nums tracking-tight text-green-700">{formatEuro(price)}</span>
                  {before > price && <span className="text-gray-600">statt <s>{formatEuro(before)}</s></span>}
                </p>
              )}
              {deal.end_date && <p className="mt-1 text-sm text-gray-600">Gültig bis {formatDate(deal.end_date)}</p>}
            </div>
            {deal.affiliate_link && (
              <a href={deal.affiliate_link} target="_blank" rel="sponsored nofollow noopener" className="btn">Zum Angebot*</a>
            )}
          </div>
        </li>
      );
    })}
  </ul>
);

export default DealList;
