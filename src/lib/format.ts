// Preise stehen in der Datenbank als Text, z. B. "44,99€"
export const parsePrice = (price?: string | number | null): number => {
  if (typeof price === "number") return price;
  if (!price) return 0;
  return parseFloat(price.replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
};

export const formatEuro = (value: number): string =>
  value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

export const formatDate = (date: string) => new Date(date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
