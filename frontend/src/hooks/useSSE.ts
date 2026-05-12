import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export interface SSEEvent {
  type: string;
  data: unknown;
}

export function useSSE() {
  const { token } = useAuth();
  const [lastEvent, setLastEvent] = useState<SSEEvent | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!token) return;

    let active = true;

    const connect = async () => {
      while (active) {
        abortRef.current = new AbortController();
        try {
          const url = `${import.meta.env.VITE_API_URL || '/api'}/files/events`;
          const res = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
            signal: abortRef.current.signal,
          });

          if (!res.ok || !res.body) {
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = '';

          while (active) {
            const { done, value } = await reader.read();
            if (done) break;

            buf += decoder.decode(value, { stream: true });
            const chunks = buf.split('\n\n');
            buf = chunks.pop() ?? '';

            for (const chunk of chunks) {
              if (!chunk.trim() || chunk.startsWith(':')) continue;
              const evtMatch = chunk.match(/^event: (.+)$/m);
              const dataMatch = chunk.match(/^data: (.+)$/m);
              if (evtMatch && dataMatch) {
                try {
                  setLastEvent({ type: evtMatch[1], data: JSON.parse(dataMatch[1]) });
                } catch { /* ignore parse errors */ }
              }
            }
          }
        } catch (err: unknown) {
          if ((err as Error)?.name === 'AbortError') break;
          // Reconnect after 3s on network error
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };

    connect();

    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, [token]);

  return lastEvent;
}
