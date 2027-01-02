import React, { useState, useMemo, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { Download, Pin, X, Check, TrendingUp, Users, Shield, Sparkles, CreditCard, Monitor, Trophy, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CURRENT_SEASON } from "@/lib/season";
import { formatEuro } from "@/lib/format";
import SEOHead from "@/components/SEOHead";
import { useCatalog } from "@/hooks/useCatalog";
import { useSelection } from "@/hooks/useSelection";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { useIsMobile } from "@/hooks/use-mobile";
import HorizontalFilterBar, { HorizontalFilterBarFilters } from "@/components/comparison/HorizontalFilterBar";
import ComparisonSearch from "@/components/comparison/ComparisonSearch";
import StickyProviders from "@/components/comparison/StickyProviders";
import DataError from "@/components/DataError";
import DealsSection from "@/components/DealsSection";
import FreeTvNote from "@/components/FreeTvNote";
import PriceOptions from "@/components/PriceOptions";
import ProviderBadge from "@/components/ProviderBadge";
import AdNote from "@/components/AdNote";
import AdSlot from "@/components/AdSlot";
import LeagueName from "@/components/LeagueName";
import StackBar from "@/components/StackBar";
import { cheapest, costPerGame, leagueCoverage, measurePackage, sortPackages } from "@/lib/comparison";
import { coverageText, packageNames } from "@/lib/combinationText";
import { providerColor, providerLabel } from "@/lib/providerColor";
import { describePackage, isInSeason, packagePrice, YEARLY_ONLY, type Billing } from "@/lib/wizard";
import { LEAGUE_CLUSTERS, LEAGUE_SLUG_TO_NAME } from "@/utils/constants";
import { Link } from "react-router-dom";

/** Damit startet der Vergleich */
const START = ["bundesliga"];

/** Sport außer Männerfußball: in der Datenbank eine Liste oder { "Tennis": true } */
const otherSports = ({ further_offers: offers }: StreamingProviderEnhanced): string[] =>
  (Array.isArray(offers) ? [...offers] : Object.keys(offers ?? {}).filter(sport => offers[sport] === true))
    .sort((a, b) => a.localeCompare(b, "de"));

const LEAGUE_GROUPS = LEAGUE_CLUSTERS.map(({ key, name, leagues }) => ({
  id: key,
  label: name.replace(/^\S+\s/, ""), // ohne das Emoji davor
  leagues: leagues.map(({ slug }) => slug),
}));

// Mit der Tastatur darf der Fokus nicht hinter der Anbieterzeile oder der linken Spalte verschwinden
const keepFocusVisible = ({ target, currentTarget }: React.FocusEvent<HTMLElement>) => {
  if (target === currentTarget || !target.matches(":focus-visible")) return;
  target.scrollIntoView({ block: "nearest", inline: "nearest" });
  const { top } = target.getBoundingClientRect();
  if (top < 64) window.scrollBy(0, top - 96);
};

const DetailVergleich = () => {
  const tableRegion = useRef<HTMLDivElement>(null);
  const [pinnedProviders, setPinnedProviders] = useState<number[]>([]);
  const [expandedProvider, setExpandedProvider] = useState<number | null>(null);
  const [activeTabs, setActiveTabs] = useState<{ [key: number]: string }>({});

  const { clubs, leagues, providers, loading, error } = useCatalog();
  const { selectedClubs, clubLeagues, selectedLeagues, changeClubs, changeLeagues, isDefault, showAll, clear, query } = useSelection(clubs, leagues, START);

  const [otherFilters, setFilters] = useState<Omit<HorizontalFilterBarFilters, "leagues">>(() => ({
    providers: providers.map(p => p.streamer_id),
    otherSports: [],
    features: {
      fourK: false,
      mobile: false,
      download: false,
      multiStream: false,
    },
  }));

  // Die Wettbewerbe im Filter und in der Suche sind dieselbe Auswahl
  const filters = useMemo(() => ({ ...otherFilters, leagues: selectedLeagues }), [otherFilters, selectedLeagues]);
  const isMobile = useIsMobile();

  // Alle Abos sind vorausgewählt, auch solche, die erst mit den aktuellen Daten dazukommen
  const known = useRef(filters.providers);
  useEffect(() => {
    const added = providers.map(p => p.streamer_id).filter(id => !known.current.includes(id));
    if (added.length === 0) return;
    known.current = [...known.current, ...added];
    setFilters(prev => ({ ...prev, providers: [...prev.providers, ...added] }));
  }, [providers]);

  // Calculate available other sports from providers
  const availableOtherSports = useMemo(() => {
    return [...new Set(providers.flatMap(otherSports))].sort((a, b) => a.localeCompare(b, "de"));
  }, [providers]);

  const parseFeatures = (provider: any) => {
    const features = {
      fourK: false,
      mobile: false,
      download: false,
      multiStream: false,
      streams: 1,
    };
    if (provider.features) {
      try {
        const featureObj = typeof provider.features === 'string'
          ? JSON.parse(provider.features)
          : provider.features;
        features.fourK = featureObj['has_4k_streaming'] || false;
        features.mobile = featureObj['has_mobile_app'] || false;
        features.download = featureObj['has_offline_viewing'] || false;
        features.streams = featureObj['max_simultaneous_streams'] || 1;
        features.multiStream = features.streams > 1;
      } catch (e) { }
    }
    return features;
  };

  const filteredProviders = useMemo(() => {
    const filtered = providers.filter(provider => {
      // 1. Provider filter
      if (!filters.providers.includes(provider.streamer_id)) return false;

      // 2. Feature filters
      const features = parseFeatures(provider);
      if (filters.features.fourK && !features.fourK) return false;
      if (filters.features.mobile && !features.mobile) return false;
      if (filters.features.download && !features.download) return false;
      if (filters.features.multiStream && !features.multiStream) return false;

      // 3. Other Sports filter
      if (filters.otherSports.length > 0) {
        const offered = otherSports(provider);
        const matchesAny = filters.otherSports.some(s => offered.includes(s));
        if (!matchesAny) return false;
      }

      return true;
    });

    // Auswahl: alle Abos, die davon etwas zeigen, die mit den meisten Spielen zuerst
    return sortPackages(filtered, providers, leagues, selectedLeagues);
  }, [providers, leagues, filters, selectedLeagues]);

  const best = useMemo(() => cheapest(providers, leagues, selectedLeagues), [providers, leagues, selectedLeagues]);

  const displayProviders = useMemo(() => {
    const pinned = filteredProviders.filter(p => pinnedProviders.includes(p.streamer_id));
    const unpinned = filteredProviders.filter(p => !pinnedProviders.includes(p.streamer_id));
    return [...pinned, ...unpinned];
  }, [filteredProviders, pinnedProviders]);

  const handleFiltersChange = ({ leagues: slugs, ...others }: HorizontalFilterBarFilters) => {
    setFilters(others);
    if (slugs === selectedLeagues) return;
    if (slugs.length > 0) changeLeagues(slugs);
    else showAll();
  };

  const resetFilters = () =>
    setFilters({
      providers: providers.map(p => p.streamer_id),
      otherSports: [],
      features: { fourK: false, mobile: false, download: false, multiStream: false },
    });

  const togglePin = (providerId: number) => {
    setPinnedProviders(prev =>
      prev.includes(providerId)
        ? prev.filter(id => id !== providerId)
        : [...prev, providerId]
    );
  };

  /** Klappt dabei weiter oben eine andere Karte zu, bleibt der angetippte Knopf trotzdem an seiner Stelle */
  const toggleExpanded = (providerId: number, button: HTMLElement) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setExpandedProvider(prev => prev === providerId ? null : providerId));
    window.scrollBy(0, button.getBoundingClientRect().top - before);
  };

  const groupedLeagues = useMemo(() => {
    const grouped: { [key: string]: typeof leagues } = {};
    leagues.forEach(league => {
      const country = league.country || 'International';
      if (!grouped[country]) grouped[country] = [];
      grouped[country].push(league);
    });

    // Sort by popularity within each group (Reversed as requested: Bundesliga, 2., 3., etc.)
    Object.keys(grouped).forEach(country => {
      grouped[country].sort((a, b) => (a.popularity || 0) - (b.popularity || 0));
    });

    return grouped;
  }, [leagues]);

  const getCellBackgroundColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-100 text-green-800';
    if (percentage >= 70) return 'bg-yellow-100 text-yellow-800';
    if (percentage >= 50) return 'bg-orange-100 text-orange-800';
    if (percentage > 0) return 'bg-red-100 text-red-800';
    return 'bg-gray-50 text-gray-600';
  };

  /** Prozent und Spielzahl, oder in Worten, wenn es keine feste Zahl gibt */
  const coverageCell = (provider: StreamingProviderEnhanced, league: LeagueEnhanced) => {
    const { covered, total, partial } = leagueCoverage(provider, league);
    if (!isInSeason(league.league_slug)) return { shown: false, color: 'bg-gray-50 text-gray-600', text: 'nicht in dieser Saison' };
    if (partial && covered > 0) return { shown: true, color: 'bg-yellow-100 text-yellow-800', text: 'ausgewählte Spiele' };
    const percentage = total > 0 ? Math.round((covered / total) * 100) : 0;
    return { shown: covered > 0, color: getCellBackgroundColor(percentage), text: `${percentage}% (${covered}/${total})` };
  };

  const hasSelection = selectedLeagues.length > 0;
  const subject = selectedClubs.length === 1 ? selectedClubs[0].name
    : selectedClubs.length === 0 && selectedLeagues.length === 1 ? LEAGUE_SLUG_TO_NAME[selectedLeagues[0]]
    : "deine Auswahl";

  // Gezählt werden immer ganze Wettbewerbe. Ein Vereinsname an der Zahl wäre deshalb falsch.
  const onlyLeague = selectedClubs.length === 0 && selectedLeagues.length === 1 ? LEAGUE_SLUG_TO_NAME[selectedLeagues[0]] : "";
  const gameLabel = onlyLeague ? ` (${onlyLeague})` : "";
  const gameHint = hasSelection && !onlyLeague && <span className="mt-0.5 block text-xs font-normal text-gray-600">alle Spiele der gewählten Wettbewerbe</span>;

  /** Wie viele Spiele der Auswahl das Abo zeigt */
  const selectionCoverage = (provider: StreamingProviderEnhanced) => {
    const measured = measurePackage(provider, providers, leagues, selectedLeagues);
    return (
      <>
        <StackBar parts={[{ id: provider.streamer_id, label: provider.name, color: providerColor(provider), value: measured.covered }]} total={measured.total} hideBar={!measured.total} hideLegend />
        <p className="mt-1.5 text-xs font-medium text-gray-900">{coverageText(measured)}</p>
      </>
    );
  };

  /** Was ein gezeigtes Spiel kostet, mit der Rechnung dahinter. Gezählt werden nur Spiele der Auswahl. */
  const gameCost = (provider: StreamingProviderEnhanced, className: string) => {
    const cost = costPerGame(provider, providers, leagues, selectedLeagues);
    return cost ? (
      <>
        <div className={className}>{formatEuro(cost.value)}</div>
        <div className="text-xs text-gray-600">12 × {formatEuro(cost.year / 12)} für {cost.games.toLocaleString("de-DE")} Spiele</div>
      </>
    ) : <div className="text-xs text-gray-600">keine feste Spielzahl</div>;
  };

  const yearlyOnly = (provider: StreamingProviderEnhanced) => YEARLY_ONLY.includes(provider.streamer_id);

  // Preise wie auf den Abo-Seiten, samt Pflichttarif
  const prices = useMemo(() => new Map(providers.map(p => [p.streamer_id, describePackage(p, providers, [])])), [providers]);
  const pricesOf = (provider: StreamingProviderEnhanced) => {
    const { monthly, yearly, required } = prices.get(provider.streamer_id) ?? describePackage(provider, providers, []);
    return { monthly, yearly, required, savings: monthly !== null && yearly !== null ? 12 * (monthly - yearly) : 0 };
  };

  const requiredNote = (provider: StreamingProviderEnhanced, billing: Billing = yearlyOnly(provider) ? "yearly" : "monthly") => {
    const { required } = pricesOf(provider);
    return required && <div className="mt-1 text-xs text-gray-600">davon {formatEuro(packagePrice(required, billing))} für {required.name}</div>;
  };

  const leagueRows = Object.entries(groupedLeagues)
    .map(([country, group]) => [country, group.filter(l => !hasSelection || selectedLeagues.includes(l.league_slug))] as const)
    .filter(([, group]) => group.length > 0)
    .map(([country, group]) => (
      <React.Fragment key={country}>
        {!hasSelection && (
          <tr className="bg-gray-50">
            <th scope="rowgroup" className="w-40 p-2 font-medium border-r text-xs text-left text-gray-700 sticky left-0 z-10 bg-gray-50">{country}</th>
            {displayProviders.map(provider => <td key={provider.streamer_id} className="border-r last:border-r-0"></td>)}
          </tr>
        )}
        {group.map(league => (
          <tr key={league.league_slug} className="border-b">
            <th scope="row" className="w-40 min-w-[8.5rem] px-3 py-2 border-r text-left text-xs font-normal sticky left-0 z-10 bg-white"><LeagueName slug={league.league_slug} /></th>
            {displayProviders.map(provider => {
              const { color, text } = coverageCell(provider, league);
              return (
                <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-2 text-center border-r last:border-r-0">
                  <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${color}`}>{text}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </React.Fragment>
    ));

  const lowest = [...best].sort((a, b) => a.option.price - b.option.price)[0];
  /** Steht direkt über den Abos: das Ergebnis in einem Satz, dann die Reihenfolge */
  const lead = (
    <div>
      {lowest && (
        <p className="text-gray-900">
          {coverageText(lowest.option, true)} ab <strong className="whitespace-nowrap">{formatEuro(lowest.option.price)}</strong> im Monat{lowest.billing === "monthly" && ","} {lowest.term}: <a href="#guenstigste" className="text-link">{packageNames(lowest.option)}</a>
        </p>
      )}
      <p className="text-sm text-gray-600">
        {hasSelection ? "Sortiert nach gezeigten Spielen, dann nach Preis." : "Sortiert nach Spielen in Bundesliga, Premier League, La Liga, Serie A, Ligue 1, Champions League und Europa League, dann nach Preis."}
        {" "}Provisionen ändern daran nichts.
      </p>
    </div>
  );
  const filterBar = (
    <HorizontalFilterBar
      filters={filters}
      onFiltersChange={handleFiltersChange}
      availableOtherSports={availableOtherSports}
      shown={displayProviders.length}
      onReset={resetFilters}
    >
      {lead}
    </HorizontalFilterBar>
  );

  const noResults = (
    <p className="card p-6 text-center text-gray-700">
      {hasSelection && best.length === 0 ? "Zu dieser Auswahl kennen wir keinen Anbieter." : "Kein Abo passt zu diesen Filtern."}
    </p>
  );

  if (error || loading) {
    return (
      <div className="page page-wide">
        <Header />
        <main className="wrap min-h-screen pt-5">
          <h1 className="heading">Streaming-Vergleich {CURRENT_SEASON}</h1>
          {error ? <DataError /> : <p role="status" className="mt-4 text-gray-700">Anbieter und Preise werden geladen.</p>}
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page page-wide">
      <SEOHead
        title={`Streaming-Vergleich Fußball ${CURRENT_SEASON}: Abos & Preise | MatchStream`}
        description="Sky, WOW, DAZN, MagentaTV und waipu.tv nebeneinander: Welches Abo zeigt wie viele Bundesliga-Spiele, was kostet es im Monat und was pro Spiel?"
        canonical="https://matchstream.de/vergleich"
      />
      <Header />
      <main>
      <div className="wrap pb-16 pt-5">
        <h1 className="heading">Streaming-Vergleich {CURRENT_SEASON}</h1>
        <div className="card-focus mt-3 p-3 sm:p-4">
          <ComparisonSearch
            clubs={clubs}
            leagues={leagues.map(l => l.league_slug).filter(isInSeason)}
            selectedClubs={selectedClubs}
            clubLeagues={clubLeagues}
            selectedLeagues={selectedLeagues}
            onClubsChange={changeClubs}
            onLeaguesChange={changeLeagues}
            isDefault={isDefault}
            onShowAll={showAll}
            onClear={clear}
          />
        </div>
        {selectedClubs.length > 0 && <FreeTvNote compact clubs={selectedClubs} className="mt-3" />}
        {filterBar}

        {/* Mobile View - Card layout */}
        {isMobile ? (
          <div className="flex flex-col gap-4">

            <div className="space-y-4">
              {displayProviders.length === 0 && noResults}
              {displayProviders.map((provider) => {
                const { monthly, yearly, savings } = pricesOf(provider);
                const price = monthly ?? yearly;
                const isExpanded = expandedProvider === provider.streamer_id;
                const activeTab = activeTabs[provider.streamer_id] || 'coverage';

                const tabs = [
                  { id: 'coverage', label: 'Spiele', icon: Trophy },
                  { id: 'prices', label: 'Preise', icon: CreditCard },
                  { id: 'features', label: 'Features', icon: Monitor },
                  { id: 'sports', label: 'Mehr Sport', icon: Sparkles },
                ];

                const furtherOffers = otherSports(provider);

                return (
                  <Card key={provider.streamer_id} className="overflow-clip border-2 border-gray-100 shadow-sm transition-all hover:shadow-md">
                    {/* Aufgeklappt ist die Karte oft höher als der Bildschirm, dann bleibt die Titelzeile stehen */}
                    <div className={`flex items-start justify-between gap-3 bg-white px-4 min-[360px]:px-6 ${isExpanded ? "sticky top-0 z-10 border-b border-gray-100 py-3" : "pt-6"}`}>
                      <div className="flex min-w-0 items-center gap-3">
                        {provider.logo_url
                          ? <img src={provider.logo_url} alt="" className="h-11 w-11 shrink-0 rounded-xl object-contain" />
                          : <ProviderBadge provider={provider} />}
                        <div>
                          <h2 className="font-medium leading-snug text-gray-900">{provider.name}</h2>
                        </div>
                      </div>
                      <div className="shrink-0 whitespace-nowrap text-right">
                        <div className="price leading-tight text-green-700">
                          {price === null ? "unbekannt" : formatEuro(price)}
                        </div>
                        <div className="text-xs text-gray-600">im Monat</div>
                        {yearlyOnly(provider) && <div className="text-xs text-gray-600">12 Monate Laufzeit</div>}
                      </div>
                    </div>
                    <CardHeader className={`px-4 pb-4 min-[360px]:px-6 ${isExpanded ? "pt-3" : "pt-1.5"}`}>
                      {monthly !== null && yearly !== null && <p className="text-right text-xs text-gray-600">{formatEuro(yearly)} bei 12 Monaten Laufzeit</p>}
                      {requiredNote(provider)}
                      {hasSelection && <div className="pt-2.5">{selectionCoverage(provider)}</div>}

                      {/* Highlights Bar - Replaces stats box - Updated to match desktop style exactly */}
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {provider.highlights?.highlight_1 && (
                          <div className="text-xs text-green-700 bg-green-100 rounded px-2 py-1">
                            {provider.highlights.highlight_1}
                          </div>
                        )}
                        {provider.highlights?.highlight_2 && (
                          <div className="text-xs text-blue-700 bg-blue-100 rounded px-2 py-1">
                            {provider.highlights.highlight_2}
                          </div>
                        )}
                        {provider.highlights?.highlight_3 && (
                          <div className="text-xs text-purple-700 bg-purple-100 rounded px-2 py-1">
                            {provider.highlights.highlight_3}
                          </div>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="px-4 pb-4 min-[360px]:px-6 [&_a]:scroll-mt-32 [&_button]:scroll-mt-32">
                      <div className="flex gap-2 mb-4">
                        <Button asChild className="flex-1 bg-green-700 hover:bg-green-800 text-white font-medium h-12 shadow-lg active:scale-95 transition-all text-sm"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                        <Button
                          variant="outline"
                          aria-expanded={isExpanded}
                          className="h-12 border-gray-200 px-6 font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                          onClick={({ currentTarget }) => {
                            if (!isExpanded) {
                              setActiveTabs(prev => ({ ...prev, [provider.streamer_id]: 'coverage' }));
                            }
                            toggleExpanded(provider.streamer_id, currentTarget);
                          }}
                        >
                          {isExpanded ? 'Weniger' : 'Details'}
                        </Button>
                      </div>

                      {isExpanded && (
                        <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                          {/* Tab Navigation - Refined to be even more subtle & light green-toned */}
                          <div className="flex bg-green-50/50 rounded-lg p-1 mb-6 border border-green-100/30">
                            {tabs.map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                aria-pressed={activeTab === tab.id}
                                onClick={() => setActiveTabs(prev => ({ ...prev, [provider.streamer_id]: tab.id }))}
                                className={`flex-1 flex flex-col items-center justify-center py-1.5 rounded-md transition-all ${activeTab === tab.id
                                  ? 'bg-white text-green-700 shadow-sm border border-green-200'
                                  : 'text-gray-600 hover:text-green-700'
                                  }`}
                              >
                                <tab.icon className={`w-3.5 h-3.5 mb-0.5 ${activeTab === tab.id ? 'text-green-700' : 'text-gray-600'}`} />
                                <span className="text-xs font-medium">{tab.label}</span>
                              </button>
                            ))}
                          </div>

                          <div className="space-y-6 pt-2 border-t border-gray-100">
                            {/* Tab 1: Preise & Modalitäten */}
                            {activeTab === 'prices' && (
                              <div className="space-y-5">
                                <div className="flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-green-700" />
                                  <h3 className="text-sm font-medium text-gray-800">Preise & Modalitäten</h3>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                  {savings > 0 && (
                                    <div className="bg-green-50/50 rounded-lg p-3 text-green-700 border border-green-100/50 flex items-center justify-between">
                                      <div className="flex flex-col">
                                        <span className="text-xs text-green-700 font-medium">Deine Ersparnis</span>
                                        <span className="text-sm font-medium">{formatEuro(savings)} / Jahr</span>
                                      </div>
                                      <TrendingUp className="w-3.5 h-3.5 text-green-700" />
                                    </div>
                                  )}
                                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex justify-between items-center">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-gray-600 font-medium">Monatlich kündbar</span>
                                      <span className="subheading">{monthly !== null ? formatEuro(monthly) : yearlyOnly(provider) ? "nicht möglich" : "nicht bekannt"}</span>
                                    </div>
                                    {/^1 Monat\b/.test(provider.min_contract_duration || "1 Monat") && <Badge className="bg-green-100 text-green-700 border-green-200">Flexibel</Badge>}
                                  </div>
                                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex justify-between items-center">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-gray-600 font-medium">Im Jahresabo pro Monat</span>
                                      <span className="subheading">{price === null ? "nicht bekannt" : formatEuro(yearly ?? price)}</span>
                                      {requiredNote(provider, "yearly")}
                                    </div>
                                    <div className="text-right">
                                      <div className="text-xs text-gray-600 font-medium">12 Monate Laufzeit</div>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3 mt-1">
                                    <div className="bg-green-50/50 rounded-xl p-3 border border-green-100/50">
                                      <div className="text-xs text-green-700 font-medium">Mindestlaufzeit</div>
                                      <div className="text-sm font-medium text-gray-800">{provider.min_contract_duration || '1 Monat'}</div>
                                    </div>
                                    <div className="bg-blue-50/50 rounded-xl p-3 border border-blue-100/50">
                                      <div className="text-xs text-blue-700 font-medium">Kosten pro Spiel{gameLabel}</div>
                                      {gameHint}
                                      {gameCost(provider, "text-sm font-medium text-gray-800")}
                                    </div>
                                  </div>
                                </div>
                                <Button asChild className="w-full bg-green-700 hover:bg-green-800 text-white font-medium h-11 text-sm mt-4"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                              </div>
                            )}

                            {/* Tab 2: Coverage */}
                            {activeTab === 'coverage' && (
                              <div className="space-y-6">
                                <div className="flex items-center gap-2">
                                  <Trophy className="w-4 h-4 text-green-700" />
                                  <h3 className="text-sm font-medium text-gray-800">Gezeigte Spiele</h3>
                                </div>
                                {LEAGUE_GROUPS
                                  .map(category => ({ ...category, leagues: category.leagues.filter(slug => !hasSelection || selectedLeagues.includes(slug)) }))
                                  .filter(category => category.leagues.length > 0)
                                  .map(category => (
                                  <div key={category.id} className="space-y-3 pl-2 border-l-2 border-gray-100">
                                    <h4 className="text-xs font-medium text-gray-600 flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 bg-green-700 rounded-full" />
                                      {category.label}
                                    </h4>
                                    <div className="grid grid-cols-1 gap-2">
                                      {category.leagues.map(slug => {
                                        const leagueData = leagues.find(l => l.league_slug === slug);
                                        if (!leagueData) return null;
                                        const { shown, text } = coverageCell(provider, leagueData);
                                        return (
                                          <div key={slug} className="flex items-center justify-between gap-3 text-xs py-2 px-3 bg-white border border-gray-50 rounded-lg shadow-sm">
                                            <span className="text-gray-700 font-medium"><LeagueName slug={slug} /></span>
                                            <div className="flex items-center gap-2 text-right">
                                              <span className={`font-medium ${text.includes("%") ? "min-[360px]:whitespace-nowrap" : ""} ${shown ? 'text-green-700' : 'text-gray-600'}`}>{text}</span>
                                              {shown ? (
                                                <div className="w-5 h-5 shrink-0 rounded-full bg-green-100 flex items-center justify-center">
                                                  <Check aria-hidden className="w-3 h-3 text-green-700 stroke-[4px]" />
                                                </div>
                                              ) : (
                                                <X aria-hidden className="w-3.5 h-3.5 shrink-0 text-gray-300" />
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}
                                <Button asChild className="w-full bg-green-700 hover:bg-green-800 text-white font-medium h-11 text-sm mt-2"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                              </div>
                            )}

                            {/* Tab 3: Features */}
                            {activeTab === 'features' && (
                              <div className="space-y-5">
                                <div className="flex items-center gap-2">
                                  <Monitor className="w-4 h-4 text-green-700" />
                                  <h3 className="text-sm font-medium text-gray-800">Funktionen und Qualität</h3>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                  {[
                                    { label: '4K-Auflösung', active: parseFeatures(provider).fourK, icon: Shield },
                                    { label: 'App für Handy und Tablet', active: parseFeatures(provider).mobile, icon: Monitor },
                                    { label: 'Herunterladen und offline schauen', active: parseFeatures(provider).download, icon: Download },
                                    { label: `${parseFeatures(provider).streams} ${parseFeatures(provider).streams === 1 ? 'Gerät' : 'Geräte'} gleichzeitig`, active: parseFeatures(provider).multiStream || parseFeatures(provider).streams > 1, icon: Users },
                                  ].map((feat, idx) => (
                                    <div key={idx} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${feat.active ? 'bg-green-50/30 border-green-100' : 'bg-gray-50/50 border-gray-100 opacity-60'}`}>
                                      <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${feat.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                          <feat.icon className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-medium text-gray-700">{feat.label}</span>
                                      </div>
                                      {feat.active ? (
                                        <Check className="w-5 h-5 text-green-700 stroke-[3px]" />
                                      ) : (
                                        <X className="w-5 h-5 text-gray-300" />
                                      )}
                                    </div>
                                  ))}
                                </div>
                                <Button asChild className="w-full bg-green-700 hover:bg-green-800 text-white font-medium h-11 text-sm mt-4"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                              </div>
                            )}

                            {/* Tab 4: Weitere Sportangebote */}
                            {activeTab === 'sports' && (
                              <div className="space-y-5">
                                <div className="flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-green-700" />
                                  <h3 className="text-sm font-medium text-gray-800">Weitere Sportangebote</h3>
                                </div>
                                {furtherOffers.length > 0 ? (
                                  <div className="grid grid-cols-2 gap-2 pl-2">
                                    {furtherOffers.map(sport => (
                                      <div key={sport} className="flex items-center gap-2 bg-white p-3 rounded-lg border border-gray-50 shadow-sm">
                                        <div className="w-2 h-2 rounded-full bg-green-700" />
                                        <span className="text-xs font-medium text-gray-700">{sport}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <Info className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600 font-medium">Keine weiteren Sportangebote bekannt</p>
                                  </div>
                                )}
                                <Button asChild className="w-full bg-green-700 hover:bg-green-800 text-white font-medium h-11 text-sm mt-6"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          /* Desktop View - Table layout with horizontal filter bar */
          <div className="wide-only flex flex-col gap-4">
            {/* Table */}
            {displayProviders.length === 0 ? noResults : <div className="grid w-fit max-w-full grid-cols-1">
            <StickyProviders providers={displayProviders} region={tableRegion} />
            <div ref={tableRegion} onFocus={keepFocusVisible} role="region" aria-label="Vergleichstabelle, seitlich verschiebbar" tabIndex={0} className="isolate col-start-1 row-start-1 scroll-pl-44 overflow-auto rounded-2xl border bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700">
              <div className="relative">
                <table>
                  <thead>
                    {/* Provider Logo/Name Row */}
                    <tr className="border-b bg-white">
                      <td className="w-40 p-3 bg-gray-50 border-r sticky left-0 z-30"></td>
                      {displayProviders.map(provider => {
                        const isPinned = pinnedProviders.includes(provider.streamer_id);
                        return (
                          <th scope="col" key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 border-r last:border-r-0 bg-white">
                            <div className="flex items-center gap-2.5 text-left">
                              {provider.logo_url
                                ? <img src={provider.logo_url} alt="" className="h-9 w-9 shrink-0 rounded-lg object-contain" />
                                : <ProviderBadge provider={provider} className="h-9 w-9 text-base" />}
                              <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-gray-900">{provider.name}</span>
                              <button
                                type="button"
                                onClick={() => togglePin(provider.streamer_id)}
                                aria-label={isPinned ? `${provider.name} lösen` : `${provider.name} vorne anheften`}
                                aria-pressed={isPinned}
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700 ${isPinned ? "bg-green-100 text-green-700" : "text-gray-500"}`}
                              >
                                <Pin aria-hidden className="h-4 w-4" />
                              </button>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                    {/* Jetzt abonnieren Button Row */}
                    <tr className="border-b bg-white">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-30">Zum Abo</th>
                      {displayProviders.map(provider => (
                        <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0 bg-white">
                          {provider.affiliate_url && (
                            <Button asChild className="w-full scroll-mt-24 bg-green-700 hover:bg-green-800 text-white text-sm py-2"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                          )}
                        </td>
                      ))}
                    </tr>
                  </thead>
                  <tbody>

                    {hasSelection && (
                      <tr className="border-b">
                        <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">{onlyLeague ? `Spiele: ${onlyLeague}` : "Deine Auswahl"}</th>
                        {displayProviders.map(provider => (
                          <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 align-top border-r last:border-r-0">{selectionCoverage(provider)}</td>
                        ))}
                      </tr>
                    )}
                    {selectedLeagues.length > 1 && leagueRows}

                    {/* Monthly Price Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Monatlich kündbar</th>
                      {displayProviders.map(provider => {
                        const { monthly } = pricesOf(provider);
                        return (
                          <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0">
                            {monthly === null ? <span className="text-xs text-gray-600">{yearlyOnly(provider) ? "nicht möglich" : "nicht bekannt"}</span> : (
                              <>
                                <span className="text-sm font-medium text-green-700">{formatEuro(monthly)}</span>
                                {requiredNote(provider)}
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Yearly Price Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">12 Monate Laufzeit</th>
                      {displayProviders.map(provider => {
                        const { monthly, yearly, savings } = pricesOf(provider);
                        const price = yearly ?? monthly;
                        return (
                          <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0">
                            {price === null ? <span className="text-xs text-gray-600">nicht bekannt</span> : (
                              <>
                                <span className="text-sm font-medium">{formatEuro(price)}</span>
                                {requiredNote(provider, "yearly")}
                                {savings > 0 && <div className="mt-1 text-xs font-medium text-green-700">{formatEuro(savings)} im Jahr gespart</div>}
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Cost Per Game Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Kosten pro Spiel{gameLabel}{gameHint}</th>
                      {displayProviders.map(provider => (
                        <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0">
                          {gameCost(provider, "text-sm font-medium text-gray-900")}
                        </td>
                      ))}
                    </tr>

                    {/* Min. Vertragslaufzeit Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Min. Vertragslaufzeit</th>
                      {displayProviders.map(provider => (
                        <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0">
                          <span className="text-xs text-gray-700">
                            {provider.min_contract_duration || '-'}
                          </span>
                        </td>
                      ))}
                    </tr>

                    {/* Highlights Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Highlights</th>
                      {displayProviders.map(provider => (
                        <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-2 border-r last:border-r-0">
                          <div className="space-y-1">
                            {provider.highlights?.highlight_1 && (
                              <div className="text-xs text-green-700 bg-green-100 rounded px-2 py-1">
                                {provider.highlights.highlight_1}
                              </div>
                            )}
                            {provider.highlights?.highlight_2 && (
                              <div className="text-xs text-blue-700 bg-blue-100 rounded px-2 py-1">
                                {provider.highlights.highlight_2}
                              </div>
                            )}
                            {provider.highlights?.highlight_3 && (
                              <div className="text-xs text-purple-700 bg-purple-100 rounded px-2 py-1">
                                {provider.highlights.highlight_3}
                              </div>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* Features Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Features</th>
                      {displayProviders.map(provider => {
                        const features = parseFeatures(provider);
                        return (
                          <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-2 border-r last:border-r-0">
                            <div className="grid grid-cols-1 gap-1 text-xs">
                              <div className="flex items-center gap-1">
                                {features.fourK ? <Check className="h-3 w-3 text-green-700" /> : <X className="h-3 w-3 text-red-500" />}
                                4K
                              </div>
                              <div className="flex items-center gap-1">
                                {features.mobile ? <Check className="h-3 w-3 text-green-700" /> : <X className="h-3 w-3 text-red-500" />}
                                Mobile
                              </div>
                              <div className="flex items-center gap-1">
                                {features.download ? <Check className="h-3 w-3 text-green-700" /> : <X className="h-3 w-3 text-red-500" />}
                                Download
                              </div>
                              <div className="flex items-center gap-1">
                                {features.multiStream ? <Check className="h-3 w-3 text-green-700" /> : <X className="h-3 w-3 text-red-500" />}
                                Multi ({features.streams})
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    {/* Weitere Sportangebote Section */}
                    <tr className="border-b">
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Weitere Sportangebote</th>
                      {displayProviders.map(provider => {
                        const offersList = otherSports(provider);

                        return (
                          <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-2 border-r last:border-r-0">
                            {offersList.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {offersList.map((sport: string) => (
                                  <Badge key={sport} variant="outline" className="border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs font-medium text-gray-900">
                                    {sport}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-600">keine bekannt</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {!hasSelection && leagueRows}

                    {/* Final CTA Section */}
                    <tr>
                      <th scope="row" className="w-40 min-w-[8.5rem] p-3 bg-gray-50 font-medium border-r text-sm text-left sticky left-0 z-10">Angebot</th>
                      {displayProviders.map(provider => (
                        <td key={provider.streamer_id} className="w-72 min-w-[11.5rem] p-3 text-center border-r last:border-r-0">
                          <Button asChild className="w-full scroll-mt-24 bg-green-700 hover:bg-green-800 text-white text-sm py-2"><a href={provider.affiliate_url} target="_blank" rel="sponsored nofollow noopener">Zu {providerLabel(provider)}*</a></Button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            </div>}
          </div>
        )}
        <AdNote className="mt-4" />
        {best.length > 0 && (
          <section aria-labelledby="guenstigste" className="card mt-8 max-w-4xl p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id="guenstigste" className="scroll-mt-6 heading">{subject === "deine Auswahl" ? "Günstigste Abos für deine Auswahl" : `Günstigste Abos: ${subject}`}</h2>
              <Link to={`/wizard${query}`} className="text-link text-sm">Im Abo-Finder öffnen</Link>
            </div>
            <PriceOptions options={best} />
          </section>
        )}
        <AdSlot placement="vergleich" className="mt-8" />
      </div>
      <DealsSection />
      </main>
      <Footer />
    </div>
  );
};

export default DetailVergleich;