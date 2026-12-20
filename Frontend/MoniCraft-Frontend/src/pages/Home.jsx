import { useEffect } from 'react';
import HomeHero from '../components/HomeHero';
import BrownstoneLights from '../components/BrownstoneLights';

export default function Home() {
  // Gives the Home page its custom background (see globals.css)
  useEffect(() => {
    document.body.dataset.theme = 'home';
    return () => {
      delete document.body.dataset.theme;
    };
  }, []);

  return (
    <section className="home">
      <HomeHero />

      <BrownstoneLights />
    </section>
  );
}
