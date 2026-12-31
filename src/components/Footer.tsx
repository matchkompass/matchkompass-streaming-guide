import { Link } from "react-router-dom";

declare global {
  interface Window {
    CCM?: {
      openWidget: () => void;
    };
  }
}

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const handleCookieSettings = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.CCM) {
      window.CCM.openWidget();
    }
  };

  const footerLinks = {
    produkt: [
      { name: "Abo-Finder", href: "/wizard" },
      { name: "Anbieter-Vergleich", href: "/vergleich" },
      { name: "Deals & News", href: "/deals" },
      { name: "Sendeplan Bundesliga", href: "/competition/bundesliga#sendeplan" },
      { name: "Sendeplan Champions League", href: "/competition/champions_league#sendeplan" },
    ],
    anbieter: [
      { name: "Sky", href: "/streaming-provider/sky-bundesliga" },
      { name: "DAZN", href: "/streaming-provider/dazn-unlimited" },
      { name: "MagentaTV", href: "/streaming-provider/magenta-tv-megasport" },
      { name: "WOW", href: "/streaming-provider/wow-live-sport" }
    ],
    ligen: [
      { name: "Bundesliga", href: "/competition/bundesliga" },
      { name: "2. Bundesliga", href: "/competition/second_bundesliga" },
      { name: "Champions League", href: "/competition/champions_league" },
      { name: "DFB-Pokal", href: "/competition/dfb_pokal" }
    ],
    rechtliches: [
      { name: "Impressum", href: "/impressum" },
      { name: "Datenschutz", href: "/datenschutz" },
      { name: "AGB", href: "/agb" },
      { name: "Cookie-Einstellungen", href: "#", isCookieLink: true },
      { name: "Barrierefreiheit", href: "/barrierefreiheit" },
      { name: "Über uns", href: "/ueber-uns" },
      { name: "Werben auf MatchStream", href: "/ueber-uns#werben" },
    ]
  };

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Logo and Description */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <img src="/favicon.png" alt="" className="h-8 w-8" />
              <span className="text-xl font-bold">MatchStream</span>
            </Link>
            <p className="text-gray-400 mb-4">
              Welcher Anbieter zeigt welche Fußballspiele? MatchStream vergleicht
              Abdeckung und Preise für deine Vereine.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/matchstream?igsh=eHZvNXp0M3BmeDlx" className="text-gray-400 hover:text-white transition-colors">
                Instagram
              </a>
            </div>
            <a href="mailto:matchkompass@gmail.com" className="mt-3 block text-gray-400 hover:text-white">
              matchkompass@gmail.com
            </a>
          </div>

          {/* Product Links */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">
              Produkt
            </h2>
            <ul className="space-y-2">
              {footerLinks.produkt.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Providers */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">
              Anbieter
            </h2>
            <ul className="space-y-2">
              {footerLinks.anbieter.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Leagues */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">
              Ligen
            </h2>
            <ul className="space-y-2">
              {footerLinks.ligen.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Contact Links */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">
              Rechtliches
            </h2>
            <ul className="space-y-2">
              {footerLinks.rechtliches.map((link) => (
                <li key={link.name}>
                  {'isCookieLink' in link && link.isCookieLink ? (
                    <a
                      href="#"
                      onClick={handleCookieSettings}
                      className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link to={link.href} className="text-gray-400 hover:text-white transition-colors">
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {currentYear} MatchStream. Alle Rechte vorbehalten.
            </p>
            <p className="text-gray-400 text-sm mt-2 md:mt-0">
              * Werbelink: Wir bekommen eine Provision, wenn du darüber abschließt.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
