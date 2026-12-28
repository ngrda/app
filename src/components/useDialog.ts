import { useLayoutEffect, useRef } from 'react';

const focusable = 'button, input, select, textarea, a[href], [tabindex], [contenteditable="true"]';

export function useDialog(onEscape: () => void, open = true) {
  const panel = useRef<HTMLDivElement>(null);
  const escape = useRef(onEscape);
  useLayoutEffect(() => { escape.current = onEscape; }, [onEscape]);

  useLayoutEffect(() => {
    const dialog = panel.current;
    if (!open || !dialog) return;
    const previous = document.activeElement;
    const app = document.getElementById('app')!;
    const background = [app, ...document.querySelectorAll<HTMLElement>('#modal-root [role="dialog"]')]
      .filter(node => node !== dialog && !node.inert);
    for (const node of background) node.inert = true;
    document.body.classList.add('modal-open');
    document.documentElement.classList.add('modal-open');

    function controls() {
      return Array.from(dialog!.querySelectorAll<HTMLElement>(focusable)).filter(node =>
        node.tabIndex >= 0 && !node.matches(':disabled') && node.getClientRects().length > 0
        && getComputedStyle(node).visibility !== 'hidden');
    }
    function keydown(event: KeyboardEvent) {
      if (dialog!.inert || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        escape.current();
      } else if (event.key === 'Tab') {
        const items = controls();
        const first = items[0] ?? dialog!;
        const last = items.at(-1) ?? dialog!;
        const current = document.activeElement;
        if (!items.some(item => item === current) || current === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }
    if (!dialog.contains(previous)) dialog.focus({ preventScroll: true });
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('keydown', keydown);
      for (const node of background) node.inert = false;
      if (!app.inert) {
        document.documentElement.classList.remove('modal-open');
        document.body.classList.remove('modal-open');
      }
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  return panel;
}
