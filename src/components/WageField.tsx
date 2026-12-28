import { useEffect, useRef } from 'react';
import { parseWage } from '../domain/metrics';

export function WageField({ label, value, onCommit }: {
  label: string;
  value?: number | null;
  onCommit: (amount: number | null) => boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = ref.current!;
    // Native change commits the whole decimal amount, including keyboard and stepper edits.
    function commit() {
      const amount = parseWage(input.value);
      input.value = String((onCommit(amount) ? amount : value) ?? '');
    }
    input.addEventListener('change', commit);
    return () => input.removeEventListener('change', commit);
  }, [value, onCommit]);

  return (
    <>
      <label style={{ fontSize: 'calc(12px * var(--fs-mult, 1))', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{label}</label>
      <input key={value ?? ''} ref={ref} type="number" inputMode="decimal" step="0.01" min="0" aria-label={label} defaultValue={value ?? ''} />
    </>
  );
}
