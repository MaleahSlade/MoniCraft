import { createContext, useContext, useEffect, useState } from 'react';
import { getHome, saveHome } from '../api/homeApi';
import { HOME_DEFAULTS } from '../constants/homeDefaults';

const HomeContext = createContext(null);

export function HomeProvider({ children }) {
  const [content, setContent] = useState(null); // what's saved in the database
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    getHome()
      .then((data) => {
        if (!ignore) setContent(data);
      })
      .catch(() => {}) // if it fails, the defaults are shown
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // What the site shows: saved text, or the default
  const view = {
    title: content?.title ?? HOME_DEFAULTS.title,
    subtitle: content?.subtitle ?? HOME_DEFAULTS.subtitle,
    professionalTitle: content?.professionalTitle ?? HOME_DEFAULTS.professionalTitle,
  };

  // Save, then update everything that shows the home text (header and footer)
  const save = async (fields) => {
    const data = await saveHome(fields);
    setContent(data);
  };

  return (
    <HomeContext.Provider value={{ loading, view, save }}>{children}</HomeContext.Provider>
  );
}

export function useHome() {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error('useHome must be used inside <HomeProvider>');
  return ctx;
}
