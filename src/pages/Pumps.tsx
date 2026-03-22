import { useBackend } from "../useBackend";
import styles from "./Pumps.module.css";

export default function Pumps() {
  const { pumps, setPump } = useBackend();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Pump Control</h1>
        <p className={styles.sub}>Manual override — commands relay to ESP32</p>
      </div>

      <div className={styles.grid}>
        <PumpCard
          id="A"
          on={pumps.A}
          label="Main Pump"
          description="Primary greywater transfer"
          onChange={(on) => setPump("A", on)}
        />
      </div>

      <div className={styles.note}>
        <span className={styles.noteIcon}>⚠</span>
        Commands are queued and delivered to the ESP32 on its next poll cycle.
      </div>
    </div>
  );
}

function PumpCard({
  id, on, label, description, onChange,
}: {
  id: string; on: boolean; label: string; description: string;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className={styles.card} data-on={on}>
      <div className={styles.cardTop}>
        <div className={styles.pumpId}>PUMP {id}</div>
        <div className={styles.indicator} data-on={on}>
          <span className={styles.indicatorDot} />
          {on ? "RUNNING" : "STOPPED"}
        </div>
      </div>

      <div className={styles.cardMid}>
        <div className={styles.pumpLabel}>{label}</div>
        <div className={styles.pumpDesc}>{description}</div>
      </div>

      <div className={styles.cardBottom}>
        <button
          className={styles.btn}
          data-variant="on"
          data-active={on}
          onClick={() => onChange(true)}
          disabled={on}
        >
          START
        </button>
        <button
          className={styles.btn}
          data-variant="off"
          data-active={!on}
          onClick={() => onChange(false)}
          disabled={!on}
        >
          STOP
        </button>
      </div>

      {/* Visual ring */}
      <div className={styles.ring} data-on={on} />
    </div>
  );
}
