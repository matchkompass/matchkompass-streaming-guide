import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Navigate, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { navItems } from "./nav-items";
import ClubDetail from "./pages/ClubDetail";
import CompetitionDetail from "./pages/CompetitionDetail";
import ProviderDetail from "./pages/ProviderDetail";
import NotFound from "./pages/NotFound";

// Wo man auf Seiten mit #abschnitt zuletzt stand, je Eintrag im Verlauf. Nur im Speicher des offenen Tabs.
const positions = new Map<string, number>();

// Neue Seiten oben beginnen, bei „Zurück“ bleibt die alte Position. Mit #abschnitt dorthin, sobald die Daten da sind.
const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const entry = useRef({ key, type });
  entry.current = { key, type };

  // Bei #abschnitt springt der Browser nach „Zurück“ zum Abschnitt statt zur alten Stelle, deshalb übernehmen wir das dort
  useLayoutEffect(() => {
    window.history.scrollRestoration = hash ? "manual" : "auto";
    if (!hash) return;
    const last = positions.get(key);
    if (last !== undefined) window.scrollTo(0, last);
    const remember = () => { positions.set(key, window.scrollY); };
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [hash, key]);

  // Nur bei neuer Seite oder neuem Abschnitt, nicht wenn sich die Auswahl in der Adresse ändert
  useEffect(() => {
    if (hash) {
      if (positions.has(entry.current.key)) return;
      const started = Date.now();
      const timer = setInterval(() => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        target?.scrollIntoView();
        if (target || Date.now() - started > 5000) clearInterval(timer);
      }, 50);
      return () => clearInterval(timer);
    }
    if (entry.current.type !== "POP") window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

// Seiten, die in anderen aufgegangen sind. Dieselben Umleitungen stehen in vercel.json.
const MOVED: Record<string, string> = {
  "/bundesliga-streaming": "/competition/bundesliga",
  "/champions-league-streaming": "/competition/champions_league",
  "/cookies": "/datenschutz",
};

/** Der Router kommt von außen: im Browser aus main.tsx, beim Vorrendern aus entry-server.tsx */
const App = ({ client }: { client: QueryClient }) => (
  <QueryClientProvider client={client}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ScrollToTop />
      <Routes>
        {navItems
          .filter(item => item.title !== "News")
          .map(({ to, page }) => (
            <Route key={to} path={to} element={page} />
          ))}
        {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
        {/* Detail routes */}
        <Route path="/club/:slug" element={<ClubDetail />} />
        <Route path="/competition/:slug" element={<CompetitionDetail />} />
        <Route path="/streaming-provider/:slug" element={<ProviderDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
