import { useEffect, useRef, useState, useCallback } from "react";

const BACKEND = "prototype-ready-backend.onrender.com";
const WS_URL = `wss://${BACKEND}`;
const HTTP_URL = `https://${BACKEND}`;

export type Reading = {
  ph: number;
  turbidity: number;
  tds: number;
  timestamp: number;
};

export type PumpState = { A: boolean; B: boolean; C: boolean };

type WSMessage =
  | { type: "init"; reading: Reading | null; pumps: PumpState }
  | { type: "reading"; reading: Reading }
  | { type: "pumps"; pumps: PumpState };

const OFFLINE_TIMEOUT = 8000; // ms since last reading before showing offline

export function useBackend() {
  const [latestReading, setLatestReading] = useState<Reading | null>(null);
  const [history, setHistory] = useState<Reading[]>([]);
  const [pumps, setPumps] = useState<PumpState>({ A: false, B: false, C: false });
  const [online, setOnline] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const offlineTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markOffline = useCallback(() => setOnline(false), []);

  const resetOfflineTimer = useCallback(() => {
    setOnline(true);
    if (offlineTimerRef.current) clearTimeout(offlineTimerRef.current);
    offlineTimerRef.current = setTimeout(markOffline, OFFLINE_TIMEOUT);
  }, [markOffline]);

  const connect = useCallback(() => {
    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setWsConnected(true);

    ws.onmessage = (e) => {
      try {
        const msg: WSMessage = JSON.parse(e.data);
        if (msg.type === "init") {
          setPumps(msg.pumps);
          if (msg.reading) {
            setLatestReading(msg.reading);
            setHistory((h) => [...h.slice(-49), msg.reading!]);
            resetOfflineTimer();
          }
        } else if (msg.type === "reading") {
          setLatestReading(msg.reading);
          setHistory((h) => [...h.slice(-49), msg.reading]);
          resetOfflineTimer();
        } else if (msg.type === "pumps") {
          setPumps(msg.pumps);
        }
      } catch {}
    };

    ws.onclose = () => {
      setWsConnected(false);
      reconnectRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();
  }, [resetOfflineTimer]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      if (offlineTimerRef.current) clearTimeout(offlineTimerRef.current);
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [connect]);

  const setPump = useCallback(async (id: "A" | "B" | "C", on: boolean) => {
    // Optimistic update
    setPumps((p) => ({ ...p, [id]: on }));
    try {
      await fetch(`${HTTP_URL}/pump/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ on }),
      });
    } catch {
      // Revert on failure
      setPumps((p) => ({ ...p, [id]: !on }));
    }
  }, []);

  // Averages from history
  const averages = history.length > 0
    ? {
        ph: +(history.reduce((s, r) => s + r.ph, 0) / history.length).toFixed(2),
        turbidity: +(history.reduce((s, r) => s + r.turbidity, 0) / history.length).toFixed(2),
        tds: Math.round(history.reduce((s, r) => s + r.tds, 0) / history.length),
      }
    : null;

  return { latestReading, history, pumps, online, wsConnected, averages, setPump };
}
