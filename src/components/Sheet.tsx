import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './icons';

interface Props {
  children: ReactNode;
  onClose: () => void;
  title?: string;
}

export function Sheet({ children, onClose, title }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);

  const close = useRef(onClose);
  useLayoutEffect(() => { close.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const sheet = panel.current!;
    const handle = grip.current!;
    let start: number | undefined;
    let distance = 0;
    let timer: number | undefined;
    const pointY = (event: PointerEvent | TouchEvent) =>
      'touches' in event ? event.touches[0].clientY : event.clientY;

    function down(event: PointerEvent | TouchEvent) {
      start = pointY(event);
      distance = 0;
      sheet.style.transition = 'none';
      if ('pointerId' in event) handle.setPointerCapture?.(event.pointerId);
    }
    function move(event: PointerEvent | TouchEvent) {
      if (start === undefined) return;
      distance = Math.max(0, pointY(event) - start);
      sheet.style.transform = `translateY(${distance}px)`;
      if (distance > 4 && event.cancelable) event.preventDefault();
    }
    function release() {
      if (start === undefined) return;
      start = undefined;
      sheet.style.transition = '';
      if (distance > 80) {
        sheet.style.transform = 'translateY(100%)';
        timer = window.setTimeout(() => close.current(), 160);
      } else {
        sheet.style.transform = '';
      }
    }
    function tap() {
      if (distance < 4) close.current();
    }

    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    const events = new AbortController();
    const { signal } = events;
    handle.addEventListener('pointerdown', down, { signal });
    handle.addEventListener('pointermove', move, { signal });
    handle.addEventListener('pointerup', release, { signal });
    handle.addEventListener('pointercancel', release, { signal });
    handle.addEventListener('touchstart', down, { signal, passive: true });
    handle.addEventListener('touchmove', move, { signal, passive: false });
    handle.addEventListener('touchend', release, { signal });
    handle.addEventListener('click', tap, { signal });
    return () => {
      events.abort();
      window.clearTimeout(timer);
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    };
  }, []);

  return createPortal(
    <div className="overlay" onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="sheet-wrap">
        <button className="sheet-close" aria-label="Close" onClick={onClose}><CloseIcon /></button>
        <div className="sheet" ref={panel} role="dialog" aria-modal="true" aria-label={title}>
          <div className="sheet-handle" ref={grip} />
          {children}
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')!,
  );
}
