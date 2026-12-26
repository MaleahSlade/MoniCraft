import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSections } from '../context/SectionsContext';
import darkThird from '../assets/brownstone/dark-3rd.png';
import darkSecond from '../assets/brownstone/dark-2nd.png';
import darkFirst from '../assets/brownstone/dark-1st.png';
import darkBase from '../assets/brownstone/dark-base.png';
import litThird from '../assets/brownstone/lit-3rd.png';
import litSecond from '../assets/brownstone/lit-2nd.png';
import litFirst from '../assets/brownstone/lit-1st.png';
import litBase from '../assets/brownstone/lit-base.png';
import plantTall from '../assets/brownstone/plant-tall.png';
import plantSmall from '../assets/brownstone/plant-small.png';
import plantRight from '../assets/brownstone/plant-right.png';
import building from '../assets/brownstone/building.png';
import porchLamp from '../assets/brownstone/porch-lamp.png';
import porchGlow from '../assets/brownstone/porch-glow.png';
import streetGlow from '../assets/brownstone/street-glow.png';
import streetLamp from '../assets/brownstone/street-lamp.png';
import box from '../assets/brownstone/box.png';
import bolt from '../assets/brownstone/bolt.png';
import needle from '../assets/brownstone/needle.png';
import SpeechBubbles from './SpeechBubbles';
import './BrownstoneLights.css';

// Every layer sits at x, y with width w and height h, measured in pixels on the
// original 2732 x 2048 drawing. VIEW crops that drawing so the building is centered.
const VIEW = { x: 438, y: 40, w: 1764, h: 2008 };

// Layers from back to front. "lit" layers start hidden and fade in.
const LAYERS = [
  { id: 'dark-3rd', src: darkThird, x: 1000, y: 218, w: 665, h: 293 },
  { id: 'dark-2nd', src: darkSecond, x: 956, y: 668, w: 740, h: 326 },
  { id: 'dark-1st', src: darkFirst, x: 1217, y: 1096, w: 458, h: 412 },
  { id: 'dark-base', src: darkBase, x: 1249, y: 1590, w: 421, h: 317 },
  { id: 'lit-3rd', src: litThird, x: 1000, y: 218, w: 665, h: 293, lit: true },
  { id: 'lit-2nd', src: litSecond, x: 956, y: 668, w: 740, h: 326, lit: true },
  { id: 'lit-1st', src: litFirst, x: 1217, y: 1096, w: 458, h: 412, lit: true },
  { id: 'lit-base', src: litBase, x: 1249, y: 1590, w: 421, h: 317, lit: true },
  { id: 'plant-tall', src: plantTall, x: 784, y: 1612, w: 159, h: 372 },
  { id: 'plant-small', src: plantSmall, x: 685, y: 1849, w: 164, h: 126 },
  { id: 'plant-right', src: plantRight, x: 1706, y: 1779, w: 184, h: 194 },
  { id: 'building', src: building, x: 540, y: 62, w: 1699, h: 1913, alt: 'A brownstone building with an orange door' },
  { id: 'porch-lamp', src: porchLamp, x: 1181, y: 1154, w: 41, h: 37 },
  { id: 'porch-glow', src: porchGlow, x: 1093, y: 1157, w: 233, h: 190, lit: true },
  { id: 'street-glow', src: streetGlow, x: 438, y: 1036, w: 718, h: 1012, lit: true },
  { id: 'street-lamp', src: streetLamp, x: 495, y: 716, w: 364, h: 1257, alt: 'A street light' },
  { id: 'box', src: box, x: 1702, y: 1619, w: 341, h: 382 },
  { id: 'bolt', src: bolt, x: 1949, y: 1701, w: 25, h: 36, lit: true },
  { id: 'needle', src: needle, x: 1953, y: 1798, w: 69, h: 14 },
];

// The clickable dial on the switch box
const DIAL = { x: 1873, y: 1722, w: 170, h: 170 };

const HOLD = 30000; // total time from click until the lights reset
const SWING = 800; // the needle swings to the middle
// The 3rd floor flickers on first, the other rooms fade on one by one, outdoor lights last
const ORDER = [
  ['lit-3rd', 700],
  ['lit-1st', 1900],
  ['lit-base', 3100],
  ['lit-2nd', 4300],
  ['street-glow', 5700],
  ['porch-glow', 6900],
];

// When each window is fully lit, so its speech bubbles switch to their "lights on" lines
const BUBBLES_AT = [
  ['data-lit-third', 1800],
  ['data-lit-first', 2200],
  ['data-lit-base', 3450],
  ['data-lit-second', 4650],
];

const pctX = (v) => `${((v - VIEW.x) / VIEW.w) * 100}%`;
const pctY = (v) => `${((v - VIEW.y) / VIEW.h) * 100}%`;
const pctW = (v) => `${(v / VIEW.w) * 100}%`;
const pctH = (v) => `${(v / VIEW.h) * 100}%`;

const START_TEXT = 'Pull the lever. Light the way for your neighbors.';

// Read once by screen readers when the lights come on. Keep in step with SpeechBubbles.jsx.
const PEOPLE_SUMMARY =
  'Lights are on. Your neighbors understand now. The woman with glasses: water’s off Tuesday, 9 to noon. The child: the playground reopens Saturday. The woman in orange stripes: three steps and she’s done.';
// The pets' bubbles are hidden on phones
const PET_SUMMARY = ' The dog: Sunday is dog run. The cat approves.';

export default function BrownstoneLights() {
  const { getTitle } = useSections();
  const figureRef = useRef(null);
  const els = useRef({});
  const hitRef = useRef(null);
  const statusRef = useRef(null);
  const announceRef = useRef(null);
  const run = useRef({ state: 'idle', anims: [], timers: [], tick: null, t0: 0 });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const e = els.current;
    const r = run.current;
    const hit = hitRef.current;
    const status = statusRef.current;
    const announce = announceRef.current;
    const figure = figureRef.current;

    const flicker = (el, delay) =>
      reduce
        ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay, fill: 'forwards' })
        : el.animate(
            [
              { opacity: 0, offset: 0 },
              { opacity: 0.95, offset: 0.08 },
              { opacity: 0, offset: 0.17 },
              { opacity: 0, offset: 0.3 },
              { opacity: 1, offset: 0.38 },
              { opacity: 0.2, offset: 0.55 },
              { opacity: 1, offset: 0.66 },
              { opacity: 0.65, offset: 0.8 },
              { opacity: 1, offset: 1 },
            ],
            { duration: 1100, delay, fill: 'forwards' }
          );

    const fadeIn = (el, delay) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 380,
        delay,
        easing: 'ease-out',
        fill: 'forwards',
      });

    const update = () => {
      const left = Math.max(0, Math.ceil((HOLD - (performance.now() - r.t0)) / 1000));
      status.textContent = `Lights are on. Resetting in ${left}s.`;
    };

    const reset = (fade) => {
      if (r.state !== 'running') return;
      r.state = 'resetting';
      figure.removeAttribute('data-lit');
      BUBBLES_AT.forEach(([name]) => figure.removeAttribute(name));
      clearInterval(r.tick);
      r.timers.forEach(clearTimeout);
      r.timers = [];
      const outs = ['bolt', ...ORDER.map((o) => o[0])].map((n) => {
        const cur = parseFloat(getComputedStyle(e[n]).opacity);
        return e[n].animate([{ opacity: cur }, { opacity: 0 }], { duration: fade, fill: 'forwards' });
      });
      e.needle.animate(
        [{ transform: getComputedStyle(e.needle).transform }, { transform: 'rotate(0deg)' }],
        { duration: Math.min(fade, 400), fill: 'forwards' }
      );
      r.timers.push(
        setTimeout(() => {
          r.anims.forEach((a) => a.cancel());
          outs.forEach((a) => a.cancel());
          r.anims = [];
          e.needle.getAnimations().forEach((a) => a.cancel());
          r.state = 'idle';
          hit.removeAttribute('aria-disabled');
          hit.setAttribute('aria-label', 'Turn on the lights');
          status.textContent = START_TEXT;
          status.removeAttribute('aria-hidden');
          announce.textContent = START_TEXT;
        }, fade + 20)
      );
    };

    const start = () => {
      if (r.state !== 'idle') return;
      r.state = 'running';
      figure.setAttribute('data-lit', 'true');
      r.t0 = performance.now();
      hit.setAttribute('aria-disabled', 'true');
      hit.setAttribute('aria-label', 'Lights are on');
      // needle swings to the middle, then drifts back to the start over the rest of the time
      r.anims.push(
        e.needle.animate(
          reduce
            ? [{ transform: 'rotate(-90deg)' }, { transform: 'rotate(-90deg)' }]
            : [
                { transform: 'rotate(0deg)', offset: 0, easing: 'cubic-bezier(.2,.9,.25,1.15)' },
                { transform: 'rotate(-90deg)', offset: SWING / HOLD, easing: 'linear' },
                { transform: 'rotate(0deg)', offset: 1 },
              ],
          { duration: HOLD, fill: 'forwards' }
        )
      );
      r.anims.push(flicker(e.bolt, 500));
      ORDER.forEach(([n, d], i) => r.anims.push(i === 0 ? flicker(e[n], d) : fadeIn(e[n], d)));
      BUBBLES_AT.forEach(([name, d]) =>
        r.timers.push(setTimeout(() => figure.setAttribute(name, ''), d))
      );
      r.timers.push(setTimeout(() => reset(700), HOLD));
      r.tick = setInterval(update, 250);
      // the countdown is visual only; screen readers get the summary once
      status.setAttribute('aria-hidden', 'true');
      const phone = window.matchMedia('(max-width: 600px)').matches;
      announce.textContent = PEOPLE_SUMMARY + (phone ? '' : PET_SUMMARY);
      update();
    };

    hit.addEventListener('click', start);
    return () => {
      hit.removeEventListener('click', start);
      clearInterval(r.tick);
      r.timers.forEach(clearTimeout);
      r.timers = [];
      r.anims.forEach((a) => a.cancel());
      r.anims = [];
      r.state = 'idle';
      figure.removeAttribute('data-lit');
      BUBBLES_AT.forEach(([name]) => figure.removeAttribute(name));
    };
  }, []);

  return (
    <figure className="brownstone" ref={figureRef}>
      <div
        className="brownstone-stage"
        role="group"
        aria-label="A brownstone building with a switch box. Use the lever to turn on the lights."
        style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}
      >
        {LAYERS.map((l) => (
          <img
            key={l.id}
            ref={(el) => {
              els.current[l.id] = el;
            }}
            src={l.src}
            alt={l.alt || ''}
            draggable={false}
            className={l.lit ? 'brownstone-lit' : undefined}
            id={l.id === 'needle' ? 'brownstone-needle' : undefined}
            style={{
              left: pctX(l.x),
              top: pctY(l.y),
              width: pctW(l.w),
              height: pctH(l.h),
            }}
          />
        ))}
        <SpeechBubbles />
        <button
          ref={hitRef}
          type="button"
          className="brownstone-hit"
          aria-label="Turn on the lights"
          style={{
            left: pctX(DIAL.x),
            top: pctY(DIAL.y),
            width: pctW(DIAL.w),
            height: pctH(DIAL.h),
          }}
        />
      </div>
      <figcaption ref={statusRef} className="brownstone-status">
        {START_TEXT}
      </figcaption>
      <p ref={announceRef} className="sr-only" role="status" />
      <nav className="brownstone-actions" aria-label="Explore my work">
        <Link to="/web-development" className="cta-button brownstone-cta">
          Explore {getTitle('webdev')}
        </Link>
        <Link to="/graphic-design" className="cta-button brownstone-cta">
          Explore {getTitle('graphicart')}
        </Link>
        <Link to="/fine-art" className="cta-button brownstone-cta">
          Explore {getTitle('fineart')}
        </Link>
      </nav>
    </figure>
  );
}
