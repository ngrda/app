import { useEffect, useRef } from 'react';

export function useDayPullBack(onBack?: () => void) {
  const wheelLock = useRef(0);
  useEffect(() => {
    if (!onBack) return;
    const root = document.getElementById('view-root')!;
    const events = new AbortController();
    const { signal } = events;
    let pointer: number | undefined;
    let start = 0;
    let distance = 0;
    let timer: number | undefined;
    function reset(animate: boolean) {
      window.clearTimeout(timer);
      root.style.transition = animate ? 'transform .2s ease' : '';
      root.style.transform = '';
      if (animate) timer = window.setTimeout(() => { root.style.transition = ''; }, 220);
    }

    root.addEventListener('pointerdown', (event) => {
      if (root.scrollTop > 4 || (event.pointerType === 'mouse' && event.button !== 0)) return;
      if ((event.target as Element).closest('button,a,input,textarea,select')) return;
      start = event.clientY;
      distance = 0;
      pointer = event.pointerId;
    }, { signal });
    root.addEventListener('pointermove', (event) => {
      if (pointer !== event.pointerId) return;
      if (root.scrollTop > 4) {
        pointer = undefined;
        return reset(false);
      }
      distance = Math.min(140, Math.max(0, event.clientY - start) * 0.55);
      if (!distance) return reset(false);
      if (!root.hasPointerCapture(event.pointerId)) root.setPointerCapture(event.pointerId);
      root.style.transition = '';
      root.style.transform = `translateY(${distance}px)`;
    }, { signal });
    const release = (event: PointerEvent) => {
      if (pointer !== event.pointerId) return;
      pointer = undefined;
      reset(distance < 70);
      if (distance >= 70) onBack();
    };
    root.addEventListener('pointerup', release, { signal });
    root.addEventListener('pointercancel', release, { signal });
    root.addEventListener('wheel', (event) => {
      if (root.scrollTop > 4 || event.deltaY >= -28 || performance.now() < wheelLock.current) return;
      wheelLock.current = performance.now() + 420;
      onBack();
    }, { signal, passive: true });
    return () => {
      events.abort();
      reset(false);
    };
  }, [onBack]);
}
