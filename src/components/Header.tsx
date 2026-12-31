import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import GlobalSearch from "@/components/GlobalSearch";

const NAV = [
  { name: "Vergleich", href: "/vergleich" },
  { name: "Vereine & Ligen", href: "/competition" },
  { name: "Anbieter", href: "/streaming-provider" },
  { name: "Deals & News", href: "/deals" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="relative border-b border-gray-200 bg-white">
      <div className="wrap">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex shrink-0 items-center space-x-2">
            <img src="/favicon.png" alt="" className="h-8 w-8" />
            <span className="text-xl font-semibold text-green-700">MatchStream</span>
          </Link>

          <nav aria-label="Hauptmenü" className="hidden flex-1 justify-center space-x-5 md:flex lg:space-x-8">
            {NAV.map(item => (
              <Link
                key={item.name}
                to={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`text-sm font-medium transition-colors ${pathname === item.href
                  ? "text-green-800 underline decoration-2 underline-offset-8"
                  : "text-gray-700 hover:text-green-800"}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 md:gap-3">
            <GlobalSearch />
            <Link to="/wizard" className="btn hidden min-h-10 px-4 text-sm md:inline-flex">Abo-Finder</Link>
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={isMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700 md:hidden"
            >
              {isMenuOpen ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav aria-label="Hauptmenü" className="space-y-1 border-t border-gray-200 py-4 md:hidden">
            <Link to="/wizard" onClick={() => setIsMenuOpen(false)} className="btn mb-2 w-full">Abo-Finder</Link>
            {NAV.map(item => (
              <Link
                key={item.name}
                to={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={() => setIsMenuOpen(false)}
                className={`block rounded-lg px-3 py-2.5 font-medium transition-colors ${pathname === item.href ? "bg-green-50 text-green-800" : "text-gray-700 hover:bg-green-50 hover:text-green-800"}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
