import { Mail, Phone, ShieldAlert } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-white">CoastQuest Mombasa</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Built to help weekend explorers, families, students, and international visitors navigate Mombasa&apos;s beaches, Swahili heritage, dining, and coastal marine parks with confidence.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Tourism Resources</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href="#planner" className="hover:text-[#0EA5E9] transition-colors">
                  Smart Mombasa Trip Planner
                </a>
              </li>
              <li>
                <a href="#attractions" className="hover:text-[#0EA5E9] transition-colors">
                  Top 10 Coastal Attractions
                </a>
              </li>
              <li>
                <a href="#itineraries" className="hover:text-[#0EA5E9] transition-colors">
                  Budget &amp; Luxury Itineraries
                </a>
              </li>
              <li>
                <a href="#map" className="hover:text-[#0EA5E9] transition-colors">
                  Interactive Mombasa Route Map
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[#FB7185]" aria-hidden="true" />
              <span>Emergency Contacts (Kenya)</span>
            </h4>
            <ul className="space-y-2 text-xs text-slate-400 tabular-nums">
              <li>Police &amp; Tourist Assistance: 999 / 112</li>
              <li>Kenya Coast Guard Service: +254 20 272 0000</li>
              <li>Aga Khan Hospital Mombasa: +254 41 222 7710</li>
              <li>County Tourism Info Desk: +254 41 231 1532</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-semibold text-white">Contact &amp; Community</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#0EA5E9]" aria-hidden="true" />
                <span>hello@coastquestmombasa.ke</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#14B8A6]" aria-hidden="true" />
                <span>+254 700 041 001 (Mombasa Desk)</span>
              </p>
              <div className="flex items-center gap-4 pt-1">
                <a href="#top" className="hover:text-white transition-colors">
                  Instagram
                </a>
                <a href="#top" className="hover:text-white transition-colors">
                  X / Twitter
                </a>
                <a href="#faro-observability" className="hover:text-white transition-colors">
                  Faro RUM
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} CoastQuest Mombasa. Crafted for Kenyan Coastal Exploration.</p>
          <p className="font-medium text-[#14B8A6]">
            Powered by Grafana &amp; Friends Kenya: Mombasa Dashboard Vol. 1
          </p>
        </div>
      </div>
    </footer>
  );
}
