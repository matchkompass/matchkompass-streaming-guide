import DealList from "@/components/DealList";
import { useDeals } from "@/hooks/useDeals";

const DealsSection = () => {
  const { deals } = useDeals();
  if (!deals.length) return null;

  return (
    <section className="wrap pt-16">
      <h2 className="mb-5 text-2xl font-bold tracking-tight text-gray-900">Aktuelle Angebote</h2>
      <DealList deals={deals.slice(0, 4)} />
    </section>
  );
};

export default DealsSection;
