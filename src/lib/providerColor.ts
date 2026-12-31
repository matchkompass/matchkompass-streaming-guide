// Farbe je Anbieter, überall dieselbe. Weiße Schrift muss darauf lesbar sein (siehe tests/colors.test.ts).
export const PROVIDER_COLORS: Record<string, string> = {
  Sky: "#0f3d91", WOW: "#6b2fb3", DAZN: "#334155", "Amazon Prime Video": "#0b72ad", "Bild/Amazon": "#0b72ad",
  MagentaTV: "#d1006a", "waipu.tv": "#b25a00", "RTL+": "#b81430", "Apple TV": "#5b6470", Digiturk: "#00776f",
  Sportdigital: "#3a7320", Sportworld: "#7a6017", Bild: "#c40000",
};

export const providerColor = (provider: { provider_name: string }) => PROVIDER_COLORS[provider.provider_name] ?? "#4b5563";

/** „Amazon Prime Video“ heißt auf Knöpfen und in Überschriften kurz „Prime Video“ */
export const providerLabel = (provider: { provider_name: string }) => provider.provider_name.replace("Amazon Prime", "Prime");

export const providerAnchor = (name: string) => name.toLowerCase().replace("+", "-plus").replace(/[^a-z0-9]+/g, "-");
