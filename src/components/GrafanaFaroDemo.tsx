import { useEffect, useState } from 'react';
import { Activity, Gauge, MousePointerClick, Radio } from 'lucide-react';
import { faroRum, type FaroSnapshot } from '../lib/faro';

export function GrafanaFaroDemo() {
  const [snapshot, setSnapshot] = useState<FaroSnapshot>(() => faroRum.getSnapshot());
  const [lastActionMessage, setLastActionMessage] = useState<string>(
    'Live browser Web Vitals and user interactions are streaming to the RUM buffer.'
  );

  useEffect(() => {
    return faroRum.subscribe(setSnapshot);
  }, []);

  const handleLatencyTest = () => {
    const ms = faroRum.testFrontendLatency();
    setLastActionMessage(`Frontend latency probe completed in ${ms} ms and logged as a Faro measurement.`);
  };

  const handleGenerateActivity = () => {
    faroRum.generateUserActivity();
    setLastActionMessage('Dispatched 4 synthetic Mombasa explorer interaction spans (filter, modal, itinerary, distance).');
  };

  const handleSimulateTraffic = () => {
    faroRum.simulateTraffic();
    setLastActionMessage('Simulated 18 concurrent Mombasa traveler sessions and flushed batch RUM telemetry.');
  };

  return (
    <section id="faro-observability" className="bg-[#0F172A] text-white py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#14B8A6]">
              Grafana Faro Real User Monitoring (RUM)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1 text-balance">
              Frontend Observability &amp; Live User Telemetry
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              Every filter toggle, attraction modal view, route calculation, and itinerary update emits structured RUM spans. Trigger synthetic telemetry events below to inspect live frontend observability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleLatencyTest}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0EA5E9] text-white text-xs sm:text-sm font-semibold hover:bg-[#0284C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gauge className="w-4 h-4" />
              <span>Test Frontend Latency</span>
            </button>
            <button
              type="button"
              onClick={handleGenerateActivity}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#14B8A6] text-white text-xs sm:text-sm font-semibold hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MousePointerClick className="w-4 h-4" />
              <span>Generate User Activity</span>
            </button>
            <button
              type="button"
              onClick={handleSimulateTraffic}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white/10 border border-white/20 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="w-4 h-4 text-[#FB7185]" />
              <span>Simulate Traffic</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Page Load</p>
            <p className="font-mono-tabular text-xl font-bold text-white mt-1">
              {snapshot.pageLoadMs} ms
            </p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Web Vital LCP</p>
            <p className="font-mono-tabular text-xl font-bold text-[#14B8A6] mt-1">
              {snapshot.lcpMs} ms
            </p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">p95 Interaction</p>
            <p className="font-mono-tabular text-xl font-bold text-[#0EA5E9] mt-1">
              {snapshot.p95InteractionMs} ms
            </p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Layout Shift (CLS)</p>
            <p className="font-mono-tabular text-xl font-bold text-white mt-1">
              {snapshot.clsScore.toFixed(2)}
            </p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Captured Events</p>
            <p className="font-mono-tabular text-xl font-bold text-white mt-1">
              {snapshot.totalEvents}
            </p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Active Sessions</p>
            <p className="font-mono-tabular text-xl font-bold text-[#FB7185] mt-1">
              {snapshot.activeSessions}
            </p>
          </div>
        </div>

        {/* Live RUM Event Stream Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Activity className="w-4 h-4 text-[#14B8A6]" aria-hidden="true" />
              <span>Faro Live Event Stream</span>
            </div>
            <p className="text-xs text-slate-300">{lastActionMessage}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Timestamp</th>
                  <th className="py-2.5 px-4 font-medium">Signal Type</th>
                  <th className="py-2.5 px-4 font-medium">Event Name</th>
                  <th className="py-2.5 px-4 font-medium">Context Detail</th>
                  <th className="py-2.5 px-4 font-medium text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {snapshot.entries.slice(0, 7).map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 font-mono-tabular text-slate-400 whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-[#14B8A6] whitespace-nowrap">
                      {entry.kind}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-white whitespace-nowrap">
                      {entry.name}
                    </td>
                    <td className="py-2.5 px-4 text-slate-300 min-w-[220px]">{entry.detail}</td>
                    <td className="py-2.5 px-4 font-mono-tabular text-right text-[#0EA5E9] whitespace-nowrap">
                      {entry.latencyMs !== undefined ? `${entry.latencyMs} ms` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
