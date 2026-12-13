import { useSyncExternalStore } from 'react';

/** Phone-sized screens, matching the `max-width: 640px` breakpoint in styles.css. */
const MOBILE_QUERY = '(max-width: 640px)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

const isMobileNow = () => window.matchMedia(MOBILE_QUERY).matches;

/** True on phone-sized screens, where the game uses a touch-first, portrait layout. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobileNow, () => false);
}
