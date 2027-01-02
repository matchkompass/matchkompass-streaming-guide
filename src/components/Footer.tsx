import { Link } from "react-router-dom";
import { ADSENSE_ID, openConsent } from "@/lib/adsense";

const LINK = "block py-2 transition-colors hover:text-green-800 md:py-1";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    produkt: [
      { name: "Abo-Finder", href: "/wizard" },
      { name: "Anbieter-Vergleich", href: "/vergleich" },
      { name: "TV-Rechte", href: "/deals" },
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
      { name: "Barrierefreiheit", href: "/barrierefreiheit" },
      { name: "Über uns", href: "/ueber-uns" },
      { name: "Werben auf MatchStream", href: "/ueber-uns#werben" },
    ]
  };

  return (
    <footer className="border-t border-gray-200 bg-white text-sm text-gray-600">
      <div className="wrap py-8 md:py-12">
        <div className="grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4 md:gap-8 lg:grid-cols-6">
          {/* Logo and Description */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-3">
              <img src="/favicon.png" alt="" className="h-8 w-8" />
              <span className="text-xl font-semibold text-green-700">MatchStream</span>
            </Link>
            <p className="mb-3 hidden max-w-sm md:block">
              Welcher Anbieter zeigt welche Fußballspiele? MatchStream vergleicht
              Abdeckung und Preise für deine Vereine.
            </p>
            <a href="https://www.instagram.com/matchstream?igsh=eHZvNXp0M3BmeDlx" className={LINK}>Instagram</a>
            <a href="mailto:matchkompass@gmail.com" className={LINK}>
              matchkompass@gmail.com
            </a>
          </div>

          {/* Die Rubriken sind Beschriftungen, keine Überschriften: Sonst stünden sie auf jeder Seite in der Gliederung */}
          <div>
            <p id="footer-produkt" className="mb-2 font-medium text-gray-900">Produkt</p>
            <ul aria-labelledby="footer-produkt">
              {footerLinks.produkt.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className={LINK}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Anbieter und Ligen stehen am Handy schon im Menü */}
          <div className="hidden md:block">
            <p id="footer-anbieter" className="mb-2 font-medium text-gray-900">Anbieter</p>
            <ul aria-labelledby="footer-anbieter">
              {footerLinks.anbieter.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className={LINK}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden md:block">
            <p id="footer-ligen" className="mb-2 font-medium text-gray-900">Ligen</p>
            <ul aria-labelledby="footer-ligen">
              {footerLinks.ligen.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className={LINK}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Contact Links */}
          <div>
            <p id="footer-rechtliches" className="mb-2 font-medium text-gray-900">Rechtliches</p>
            <ul aria-labelledby="footer-rechtliches">
              {footerLinks.rechtliches.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className={LINK}>
                    {link.name}
                  </Link>
                </li>
              ))}
              {ADSENSE_ID && (
                <li>
                  <button type="button" onClick={openConsent} className={LINK}>
                    Cookie-Einstellungen
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-200 pt-6 md:mt-8">
          <div className="flex flex-col justify-between gap-2 md:flex-row">
            <p>
              © {currentYear} MatchStream. Alle Rechte vorbehalten.
            </p>
            <p>
              * Werbelink: Wir bekommen eine Provision, wenn du darüber abschließt.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
