import { useEffect, useRef } from 'react';

export type KeyBindings = Readonly<Record<string, () => void>>;

const ACTIVATION_KEYS = new Set(['Enter', ' ']);
const INTERACTIVE_ELEMENTS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY', 'A']);

/** Binds global keyboard shortcuts by `KeyboardEvent.key`, matched case-insensitively, while `enabled`. */
export function useKeyboardControls(bindings: KeyBindings, enabled = true): void {
  const latestBindings = useRef(bindings);

  useEffect(() => {
    latestBindings.current = bindings;
  });

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || wouldActivateFocusedElement(event)) {
        return;
      }
      const handler = latestBindings.current[event.key] ?? latestBindings.current[event.key.toLowerCase()];
      if (handler) {
        event.preventDefault();
        handler();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled]);
}

/** Enter/Space on a focused control should activate that control, not a global shortcut too. */
function wouldActivateFocusedElement(event: KeyboardEvent): boolean {
  const target = event.target;
  return (
    ACTIVATION_KEYS.has(event.key) &&
    target instanceof HTMLElement &&
    (INTERACTIVE_ELEMENTS.has(target.tagName) || target.getAttribute('role') === 'button')
  );
}
