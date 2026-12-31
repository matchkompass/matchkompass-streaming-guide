import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Navigate, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { navItems } from "./nav-items";
import ClubDetail from "./pages/ClubDetail";
import CompetitionDetail from "./pages/CompetitionDetail";
import ProviderDetail from "./pages/ProviderDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Neue Seiten oben beginnen, bei „Zurück“ bleibt die alte Position. Mit #abschnitt dorthin, sobald die Daten da sind.
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (hash) {
      const started = Date.now();
      const timer = setInterval(() => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        target?.scrollIntoView();
        if (target || Date.now() - started > 5000) clearInterval(timer);
      }, 50);
      return () => clearInterval(timer);
    }
    if (type !== "POP") window.scrollTo(0, 0);
  }, [pathname, hash, type]);
  return null;
};

// Seiten, die in anderen aufgegangen sind. Dieselben Umleitungen stehen in vercel.json.
const MOVED: Record<string, string> = {
  "/bundesliga-streaming": "/competition/bundesliga",
  "/champions-league-streaming": "/competition/champions_league",
  "/cookies": "/datenschutz",
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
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
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
