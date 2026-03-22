import { useBackend } from "../useBackend";
import styles from "./Readings.module.css";

function fmt(n: number, d = 2) {
  return n.toFixed(d);
}

function timeSince(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

export default function Readings() {
  const { latestReading, history, online, averages } = useBackend();

  return (
    <div className={styles.page}>
      {/* Status bar */}
      <div className={styles.statusBar}>
        <span className={styles.statusDot} data-online={online} />
        <span className={styles.statusText}>
          {online ? "ESP32 ONLINE" : "PROTOTYPE OFFLINE"}
        </span>
        {latestReading && online && (
          <span className={styles.lastSeen}>
            last packet {timeSince(latestReading.timestamp)}
          </span>
        )}
      </div>

      {/* Avg cards */}
      <div className={styles.cards}>
        <MetricCard
          label="pH"
          value={averages ? fmt(averages.ph) : "—"}
          unit=""
          color="var(--ph-color)"
          live={latestReading?.ph}
          liveUnit=""
          hint="avg of session"
        />
        <MetricCard
          label="Turbidity"
          value={averages ? fmt(averages.turbidity) : "—"}
          unit="NTU"
          color="var(--turb-color)"
          live={latestReading?.turbidity}
          liveUnit="NTU"
          hint="avg of session"
        />
        <MetricCard
          label="TDS"
          value={averages ? String(averages.tds) : "—"}
          unit="ppm"
          color="var(--tds-color)"
          live={latestReading?.tds}
          liveUnit="ppm"
          hint="avg of session"
        />
      </div>

      {/* Live table */}
      <div className={styles.tableWrap}>
        <div className={styles.tableHeader}>
          <span className={styles.tableTitle}>LIVE READINGS</span>
          <span className={styles.tableCount}>{history.length} packets</span>
        </div>

        {history.length === 0 ? (
          <div className={styles.empty}>
            {online
              ? "Waiting for first packet…"
              : "No data — prototype is offline"}
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Time</th>
                <th style={{ color: "var(--ph-color)" }}>pH</th>
                <th style={{ color: "var(--turb-color)" }}>Turbidity (NTU)</th>
                <th style={{ color: "var(--tds-color)" }}>TDS (ppm)</th>
              </tr>
            </thead>
            <tbody>
              {[...history].reverse().map((r, i) => (
                <tr key={r.timestamp} data-fresh={i === 0}>
                  <td className={styles.idx}>{history.length - i}</td>
                  <td className={styles.time}>{new Date(r.timestamp).toLocaleTimeString()}</td>
                  <td style={{ color: "var(--ph-color)" }}>{fmt(r.ph)}</td>
                  <td style={{ color: "var(--turb-color)" }}>{fmt(r.turbidity)}</td>
                  <td style={{ color: "var(--tds-color)" }}>{r.tds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label, value, unit, color, live, liveUnit, hint,
}: {
  label: string; value: string; unit: string; color: string;
  live?: number; liveUnit: string; hint: string;
}) {
  return (
    <div className={styles.card} style={{ "--card-color": color } as React.CSSProperties}>
      <div className={styles.cardLabel}>{label}</div>
      <div className={styles.cardValue}>
        {value}
        {unit && <span className={styles.cardUnit}>{unit}</span>}
      </div>
      <div className={styles.cardLive}>
        {live !== undefined
          ? <><span className={styles.liveDot} />LIVE {live.toFixed(2)} {liveUnit}</>
          : "—"
        }
      </div>
      <div className={styles.cardHint}>{hint}</div>
    </div>
  );
}
