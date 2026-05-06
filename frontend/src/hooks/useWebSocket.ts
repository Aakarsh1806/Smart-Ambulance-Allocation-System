import { useEffect, useRef, useState, useCallback } from 'react';
import { useAppStore } from '../store/appStore';

const WS_URL = 'ws://localhost:8000/ws/updates';
const RECONNECT_DELAY_MS = 3_000;

/**
 * Maintains a persistent WebSocket connection to the backend.
 * Automatically reconnects on disconnect and dispatches incoming
 * events to the Zustand store.
 */
export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lastMessage, setLastMessage] = useState<unknown>(null);

  const updateAmbulanceStatus = useAppStore((s) => s.updateAmbulanceStatus);
  const addIncident = useAppStore((s) => s.addIncident);
  const setActiveDispatch = useAppStore((s) => s.setActiveDispatch);
  const setConnectionStatus = useAppStore((s) => s.setConnectionStatus);
  const connectionStatus = useAppStore((s) => s.connectionStatus);

  const connect = useCallback(() => {
    // Prevent duplicate connections
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      setConnectionStatus('connected');
    };

    ws.onmessage = (event: MessageEvent) => {
      try {
        const payload = JSON.parse(event.data as string);
        setLastMessage(payload);

        switch (payload.event_type) {
          case 'ambulance_update':
            updateAmbulanceStatus(payload.data?.ambulanceId ?? payload.data?.id, payload.data);
            break;
          case 'incident_update':
            addIncident(payload.data);
            break;
          case 'dispatch_event':
            setActiveDispatch(payload.data);
            break;
          default:
            // Unknown event – silently ignore
            break;
        }
      } catch {
        // Malformed JSON – ignore
      }
    };

    ws.onerror = () => {
      setConnectionStatus('disconnected');
    };

    ws.onclose = () => {
      setConnectionStatus('disconnected');
      wsRef.current = null;

      // Schedule reconnect
      reconnectTimerRef.current = setTimeout(() => {
        connect();
      }, RECONNECT_DELAY_MS);
    };

    wsRef.current = ws;
  }, [updateAmbulanceStatus, addIncident, setActiveDispatch, setConnectionStatus]);

  useEffect(() => {
    connect();

    return () => {
      // Clean up on unmount
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { connectionStatus, lastMessage };
}
