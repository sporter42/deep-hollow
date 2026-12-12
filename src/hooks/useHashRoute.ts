import { useEffect, useState } from 'react';

/** The URL's hash without its leading `#`, kept current as it changes. */
export function useHashRoute(): string {
  const read = () => window.location.hash.replace(/^#/, '');
  const [route, setRoute] = useState(read);

  useEffect(() => {
    const update = () => setRoute(read());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return route;
}
