import { useEffect } from 'react';

// Sets the browser tab title, so each page can be told apart. Pass null to leave it alone.
export default function usePageTitle(name) {
  useEffect(() => {
    if (name) document.title = `${name} | Maleah M. Slade`;
  }, [name]);
}
