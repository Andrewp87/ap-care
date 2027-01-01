import { useEffect, useRef, useState } from "react";

// ============================================================================
// AP Care — Zero-Dependency Supabase Realtime Hook for Multi-Tablet Floor Sync
// Connects directly to Supabase Realtime (Phoenix Channels v1) over WebSocket
// using the authenticated user's JWT so Row-Level Security (RLS) is enforced.
// ============================================================================

const HEARTBEAT_MS = 25000;
const INITIAL_RETRY_MS = 2000;
const MAX_RETRY_MS = 30000;

/**
 * Pure helper to apply an incoming INSERT / UPDATE / DELETE row to a React list.
 * Prepends new rows, updates matching rows by id, and removes deleted rows.
 */
export function applyRealtimeRow(prevList, eventType, record, oldRecord) {
  const list = Array.isArray(prevList) ? prevList : [];
  if (eventType === "DELETE") {
    const targetId = oldRecord?.id || record?.id;
    if (!targetId) return list;
    return list.filter((item) => item.id !== targetId);
  }
  if (!record || !record.id) return list;

  const exists = list.some((item) => item.id === record.id);
  if (exists) {
    return list.map((item) => (item.id === record.id ? { ...item, ...record } : item));
  }
  return [record, ...list];
}

/**
 * Subscribes to live Postgres changes for floor-critical tables in the active setting.
 * Returns connection status: "live" | "connecting" | "offline"
 */
export default function useFloorRealtime({
  enabled,
  supabaseUrl,
  supabaseAnonKey,
  accessToken,
  settingId,
  onTableChange,
  onFallbackPoll,
}) {
  const [status, setStatus] = useState("offline");
  const onTableChangeRef = useRef(onTableChange);
  const onFallbackPollRef = useRef(onFallbackPoll);

  // Keep latest callbacks without reconnecting the WebSocket on every render
  useEffect(() => {
    onTableChangeRef.current = onTableChange;
  }, [onTableChange]);

  useEffect(() => {
    onFallbackPollRef.current = onFallbackPoll;
  }, [onFallbackPoll]);

  useEffect(() => {
    if (
      !enabled ||
      !supabaseUrl ||
      !supabaseAnonKey ||
      !accessToken ||
      !settingId ||
      typeof window === "undefined" ||
      typeof WebSocket === "undefined"
    ) {
      setStatus("offline");
      return;
    }

    let ws = null;
    let heartbeatTimer = null;
    let retryTimer = null;
    let pollTimer = null;
    let closedByCleanup = false;
    let refCounter = 1;
    let retryDelay = INITIAL_RETRY_MS;
    const topic = "realtime:floor-" + settingId;

    const nextRef = () => String(refCounter++);

    const clearTimers = () => {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const startFallbackPolling = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        if (typeof navigator !== "undefined" && !navigator.onLine) return;
        if (onFallbackPollRef.current) onFallbackPollRef.current();
      }, 20000);
    };

    const stopFallbackPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    // Changes made while this tablet was locked, asleep or offline are not replayed, so reload.
    const catchUp = () => {
      if (onFallbackPollRef.current) onFallbackPollRef.current();
    };

    const connect = () => {
      if (closedByCleanup) return;
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setStatus("offline");
        return;
      }

      setStatus("connecting");
      const wsBase = supabaseUrl.replace(/^http/i, "ws").replace(/\/+$/, "");
      const wsUrl =
        wsBase +
        "/realtime/v1/websocket?apikey=" +
        encodeURIComponent(supabaseAnonKey) +
        "&vsn=1.0.0";

      try {
        ws = new WebSocket(wsUrl);
      } catch (err) {
        console.error("Realtime WebSocket init failed:", err);
        setStatus("offline");
        startFallbackPolling();
        return;
      }

      const joinRef = nextRef();

      ws.onopen = () => {
        if (closedByCleanup) return;
        const settingFilter = "setting_id=eq." + settingId;
        const joinPayload = {
          topic: topic,
          event: "phx_join",
          payload: {
            config: {
              broadcast: { self: false },
              presence: { key: "" },
              postgres_changes: [
                { event: "*", schema: "early_years", table: "child_attendance", filter: settingFilter },
                { event: "*", schema: "core", table: "staff_attendance", filter: settingFilter },
                { event: "*", schema: "early_years", table: "sleep_logs", filter: settingFilter },
                { event: "*", schema: "early_years", table: "sleep_checks", filter: settingFilter },
                { event: "*", schema: "early_years", table: "medication_logs", filter: settingFilter },
                { event: "*", schema: "core", table: "roll_calls", filter: settingFilter },
                { event: "*", schema: "early_years", table: "roll_call_entries" },
              ],
            },
            access_token: accessToken,
          },
          ref: joinRef,
        };

        ws.send(JSON.stringify(joinPayload));

        // Keep Phoenix channel alive
        heartbeatTimer = setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                topic: "phoenix",
                event: "heartbeat",
                payload: {},
                ref: nextRef(),
              })
            );
          }
        }, HEARTBEAT_MS);
      };

      ws.onmessage = (event) => {
        if (closedByCleanup) return;
        try {
          const msg = JSON.parse(event.data);

          // Confirm channel join succeeded
          if (msg.event === "phx_reply" && msg.ref === joinRef) {
            if (msg.payload && msg.payload.status === "ok") {
              setStatus("live");
              retryDelay = INITIAL_RETRY_MS;
              stopFallbackPolling();
              catchUp();
            } else {
              console.error("Realtime join rejected:", msg.payload);
              setStatus("offline");
              startFallbackPolling();
            }
            return;
          }

          // The server confirms separately that row changes are being sent. If they are not,
          // do not show "Live": check for changes every 20 seconds instead.
          if (
            msg.event === "system" &&
            msg.payload &&
            msg.payload.extension === "postgres_changes"
          ) {
            if (msg.payload.status === "ok") {
              setStatus("live");
              stopFallbackPolling();
              catchUp();
            } else {
              console.error("Realtime changes not available:", msg.payload.message);
              setStatus("offline");
              startFallbackPolling();
            }
            return;
          }

          // Handle live Postgres row events
          if (msg.event === "postgres_changes" && msg.payload && msg.payload.data) {
            const data = msg.payload.data;
            if (onTableChangeRef.current) {
              onTableChangeRef.current(
                data.table,
                data.type,
                data.record || null,
                data.old_record || null
              );
            }
          }
        } catch (err) {
          console.error("Realtime message parse error:", err);
        }
      };

      ws.onerror = () => {
        // onclose will handle reconnect and fallback polling
      };

      ws.onclose = () => {
        clearTimers();
        if (closedByCleanup) return;
        setStatus("offline");
        startFallbackPolling();
        retryTimer = setTimeout(() => {
          retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
          connect();
        }, retryDelay);
      };
    };

    const handleOnline = () => {
      if (!closedByCleanup && (!ws || ws.readyState !== WebSocket.OPEN)) {
        clearTimers();
        retryDelay = INITIAL_RETRY_MS;
        connect();
      }
    };

    const handleOffline = () => {
      setStatus("offline");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    connect();

    return () => {
      closedByCleanup = true;
      clearTimers();
      stopFallbackPolling();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (ws) {
        try {
          ws.close();
        } catch {
          // ignore close errors
        }
      }
    };
  }, [enabled, supabaseUrl, supabaseAnonKey, accessToken, settingId]);

  return status;
}
