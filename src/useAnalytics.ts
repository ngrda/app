import { useEffect, useRef } from 'react';
import type { Tab } from './components/BottomNav';

type View = Tab | 'metrics' | 'settings';
type Counter = {
  count?: (page: { path: string; title: string; event: false }) => void;
};

declare global {
  interface Window {
    goatcounter?: Counter;
  }
}

function loadCounter(): Promise<Counter | undefined> {
  return new Promise(resolve => {
    const script = document.createElement('script');
    script.src = 'https://gc.zgo.at/count.js';
    script.async = true;
    script.dataset.goatcounter = 'https://nuriagarcia.goatcounter.com/count';
    // The app sends its own initial /month view.
    script.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
    script.onload = () => resolve(window.goatcounter);
    script.onerror = () => resolve(undefined);
    document.head.appendChild(script);
  });
}

export function useAnalytics() {
  const counter = useRef<Promise<Counter | undefined> | null>(null);

  function trackView(view: View) {
    if (!import.meta.env.PROD || window.location.origin !== 'https://app-zao4.onrender.com') return;
    counter.current ??= loadCounter();
    void counter.current.then(client => {
      client?.count?.({
        path: '/' + view,
        title: view[0].toUpperCase() + view.slice(1) + ' View',
        event: false,
      });
    }).catch(() => {
      // Analytics failures must not interrupt navigation.
    });
  }

  useEffect(() => {
    // React StrictMode replays mount effects in development.
    if (!counter.current) trackView('month');
  }, []);

  return trackView;
}
