import { createContext, useContext, useEffect, useState } from 'react';
import { getSection, saveSection, deleteSection } from '../api/sectionsApi';
import { SECTION_DEFAULTS } from '../constants/sectionDefaults';

const SectionsContext = createContext(null);

const SECTIONS = Object.keys(SECTION_DEFAULTS); // ['webdev', 'fineart', 'graphicart']
const EMPTY = { title: null, description: null };

export function SectionsProvider({ children }) {
  // What's saved in the database. null means "use the default".
  const [saved, setSaved] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    // If one section fails to load, it shows its default and the others still load
    Promise.allSettled(SECTIONS.map((s) => getSection(s)))
      .then((results) => {
        if (ignore) return;
        const next = {};
        results.forEach(({ value: r }) => {
          if (r) next[r.section] = { title: r.title, description: r.description };
        });
        setSaved(next);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const remember = (data) =>
    setSaved((prev) => ({
      ...prev,
      [data.section]: { title: data.title, description: data.description },
    }));

  const getTitle = (section) => saved[section]?.title ?? SECTION_DEFAULTS[section].title;

  const getDescription = (section) =>
    saved[section]?.description ?? SECTION_DEFAULTS[section].description;

  const hasCustomDescription = (section) => saved[section]?.description != null;

  // Save a title and/or description, then update everything that shows them
  const save = async (section, fields) => {
    const data = await saveSection(section, fields);
    remember(data);
  };

  // Remove the custom description (the default comes back). Titles are never deleted.
  const resetDescription = async (section) => {
    const data = await deleteSection(section);
    remember(data);
  };

  const value = {
    loading,
    getTitle,
    getDescription,
    hasCustomDescription,
    save,
    resetDescription,
  };

  return <SectionsContext.Provider value={value}>{children}</SectionsContext.Provider>;
}

export function useSections() {
  const ctx = useContext(SectionsContext);
  if (!ctx) throw new Error('useSections must be used inside <SectionsProvider>');
  return ctx;
}