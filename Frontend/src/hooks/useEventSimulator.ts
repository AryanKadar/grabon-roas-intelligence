import { useState, useEffect, useRef, useCallback } from 'react';
import { generateRandomEvent, type StreamEvent } from '@/lib/mockData';

export function useEventSimulator(maxEvents = 100) {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addEvent = useCallback(() => {
    const event = generateRandomEvent();
    setEvents(prev => {
      const next = [event, ...prev];
      return next.slice(0, maxEvents);
    });
  }, [maxEvents]);

  useEffect(() => {
    if (isRunning) {
      // Generate events at varied intervals for realism
      const tick = () => {
        addEvent();
        const delay = Math.random() * 800 + 200; // 200-1000ms
        intervalRef.current = setTimeout(tick, delay) as unknown as ReturnType<typeof setInterval>;
      };
      tick();
    }

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current as unknown as number);
    };
  }, [isRunning, addEvent]);

  const toggle = useCallback(() => setIsRunning(prev => !prev), []);
  const stats = {
    clicks: events.filter(e => e.type === 'click').length,
    addToCarts: events.filter(e => e.type === 'add-to-cart').length,
    purchases: events.filter(e => e.type === 'purchase').length,
  };

  return { events, isRunning, toggle, stats };
}
