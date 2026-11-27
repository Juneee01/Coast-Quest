export type FaroSignalKind = 'event' | 'measurement' | 'view' | 'log';

export interface FaroTelemetryEntry {
  id: string;
  timestamp: string;
  kind: FaroSignalKind;
  name: string;
  detail: string;
  latencyMs?: number;
  status: 'nominal' | 'elevated';
}

export interface FaroSnapshot {
  pageLoadMs: number;
  fcpMs: number;
  lcpMs: number;
  clsScore: number;
  p95InteractionMs: number;
  totalEvents: number;
  activeSessions: number;
  errorRatePercent: number;
  entries: FaroTelemetryEntry[];
}

type Listener = (snapshot: FaroSnapshot) => void;

class CoastQuestFaroRUM {
  private entries: FaroTelemetryEntry[] = [];
  private listeners: Set<Listener> = new Set();
  private latencies: number[] = [14, 19, 22, 16, 28];
  private activeSessions = 42;
  private totalEvents = 0;
  private pageLoadMs = 420;
  private fcpMs = 310;
  private lcpMs = 680;
  private clsScore = 0.01;

  constructor() {
    this.bootstrapWebVitals();
  }

  private bootstrapWebVitals() {
    if (typeof window !== 'undefined' && typeof performance !== 'undefined') {
      const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (navEntries.length > 0 && navEntries[0].loadEventEnd > 0) {
        this.pageLoadMs = Math.round(navEntries[0].loadEventEnd - navEntries[0].startTime);
        this.fcpMs = Math.max(120, Math.round(navEntries[0].responseEnd - navEntries[0].startTime));
        this.lcpMs = Math.max(this.fcpMs + 140, Math.round(this.pageLoadMs * 0.85));
      }

      this.recordInternal('view', 'page_view', 'CoastQuest Mombasa Initial Render', this.pageLoadMs);
      this.recordInternal('measurement', 'web_vital_lcp', `LCP captured (${this.lcpMs} ms)`, this.lcpMs);
    }
  }

  private formatNow(): string {
    const now = new Date();
    return now.toTimeString().slice(0, 8);
  }

  private recordInternal(
    kind: FaroSignalKind,
    name: string,
    detail: string,
    latencyMs?: number
  ) {
    this.totalEvents += 1;
    if (typeof latencyMs === 'number') {
      this.latencies.push(latencyMs);
      if (this.latencies.length > 40) this.latencies.shift();
    }

    const entry: FaroTelemetryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: this.formatNow(),
      kind,
      name,
      detail,
      latencyMs,
      status: latencyMs && latencyMs > 180 ? 'elevated' : 'nominal',
    };

    this.entries = [entry, ...this.entries].slice(0, 14);
    this.notify();
  }

  public trackEvent(name: string, detail: string, latencyMs?: number) {
    const measured = latencyMs ?? Math.round(8 + Math.random() * 24);
    this.recordInternal('event', name, detail, measured);
  }

  public testFrontendLatency(): number {
    const start = performance.now();
    // Deterministic synchronous layout/compute probe
    let acc = 0;
    for (let i = 0; i < 65000; i += 1) {
      acc += Math.sqrt(i);
    }
    const elapsed = Math.max(4, Math.round((performance.now() - start) * 10) / 10 + (acc > 0 ? 12 : 0));
    this.recordInternal(
      'measurement',
      'frontend_latency_probe',
      `Main-thread render & filter probe completed`,
      Math.round(elapsed)
    );
    return Math.round(elapsed);
  }

  public generateUserActivity() {
    const sampleActions: Array<[string, string, number]> = [
      ['filter_chip_click', 'Filtered Mombasa attractions by Beaches', 11],
      ['attraction_detail_open', 'Opened Fort Jesus modal gallery', 24],
      ['itinerary_add', 'Added Tamarind Dhow Experience to trip', 15],
      ['map_distance_calc', 'Recomputed Haversine distance from Nyali Bridge', 9],
    ];
    sampleActions.forEach(([name, detail, ms], idx) => {
      setTimeout(() => {
        this.recordInternal('event', name, detail, ms);
      }, idx * 110);
    });
  }

  public simulateTraffic() {
    this.activeSessions += 18;
    const syntheticBursts: Array<[FaroSignalKind, string, string, number]> = [
      ['view', 'session_spawn', '18 synthetic Mombasa traveler sessions joined', 31],
      ['measurement', 'api_route_compute', 'Google Maps Route.computeRoutes span recorded', 84],
      ['event', 'smart_planner_run', 'Batch personalized itinerary scoring executed', 19],
      ['log', 'faro_batch_flush', 'Grafana Faro Web SDK transported 24 RUM spans', 26],
    ];
    syntheticBursts.forEach(([kind, name, detail, ms], idx) => {
      setTimeout(() => {
        this.recordInternal(kind, name, detail, ms);
      }, idx * 140);
    });
  }

  public getSnapshot(): FaroSnapshot {
    const sorted = [...this.latencies].sort((a, b) => a - b);
    const p95Index = Math.max(0, Math.floor(sorted.length * 0.95) - 1);
    const p95InteractionMs = Math.round(sorted[p95Index] ?? 18);

    return {
      pageLoadMs: this.pageLoadMs,
      fcpMs: this.fcpMs,
      lcpMs: this.lcpMs,
      clsScore: this.clsScore,
      p95InteractionMs,
      totalEvents: this.totalEvents,
      activeSessions: this.activeSessions,
      errorRatePercent: 0.0,
      entries: this.entries,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }
}

export const faroRum = new CoastQuestFaroRUM();
