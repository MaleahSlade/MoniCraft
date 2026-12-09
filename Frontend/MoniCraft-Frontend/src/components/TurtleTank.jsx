import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSections } from "../context/SectionsContext";
import jarBack from "../assets/turtle/jar-back.png";
import scenery from "../assets/turtle/scenery.png";
import green from "../assets/turtle/turtle-green.png";
import pink from "../assets/turtle/turtle-pink.png";
import orange from "../assets/turtle/turtle-orange.png";
import water from "../assets/turtle/water.png";
import waterMask from "../assets/turtle/water-mask.png";
import jarFront from "../assets/turtle/jar-front.png";
import "./TurtleTank.css";

// left = position across the jar, size = width, time and delay are in seconds
const BUBBLES = [
  { left: 34, size: 2.4, time: 5, delay: 0 },
  { left: 39, size: 1.4, time: 4, delay: -2.5 },
  { left: 47, size: 3, time: 6.5, delay: -1 },
  { left: 53, size: 1.8, time: 4.5, delay: -3.5 },
  { left: 59, size: 1.2, time: 3.8, delay: -0.5 },
  { left: 65, size: 2.6, time: 5.8, delay: -4 },
  { left: 71, size: 1.6, time: 4.2, delay: -1.8 },
  { left: 77, size: 2.2, time: 5.4, delay: -3 },
  { left: 81, size: 1.3, time: 4.8, delay: -4.4 },
];

export default function TurtleTank({ onShowTestimonials }) {
  const navigate = useNavigate();
  const { getTitle } = useSections();
  const [hovered, setHovered] = useState(null);
  const mask = {
    maskImage: `url(${waterMask})`,
    WebkitMaskImage: `url(${waterMask})`,
  };

  const turtles = [
    { name: "green", src: green, label: getTitle("webdev"), onClick: () => navigate("/web-development") },
    { name: "pink", src: pink, label: getTitle("graphicart"), onClick: () => navigate("/graphic-design") },
    { name: "orange", src: orange, label: "Testimonials", onClick: onShowTestimonials },
  ];

  return (
    <div className="tank">
      <img src={jarBack} alt="" />
      <img src={scenery} alt="" />
      <div className="layer">
        {turtles.map((t) => (
          <div key={t.name} className={`turtle ${t.name}`}>
            <img src={t.src} alt="" />
            <button
              type="button"
              className="hotspot"
              aria-label={t.label}
              onMouseEnter={() => setHovered(t.name)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(t.name)}
              onBlur={() => setHovered(null)}
              onClick={t.onClick}
            />
          </div>
        ))}
      </div>
      <div className="layer masked" style={mask}>
        <img className="water" src={water} alt="" />
      </div>
      <div className="layer masked bubbles" style={mask}>
        {BUBBLES.map((b) => (
          <span
            key={b.left}
            style={{
              left: `${b.left}%`,
              width: `${b.size}cqw`,
              animationDuration: `${b.time}s`,
              animationDelay: `${b.delay}s`,
            }}
          />
        ))}
      </div>
      <img src={jarFront} alt="" />
      {turtles.map((t) => (
        <span
          key={t.name}
          className={`turtle-label ${t.name} ${hovered === t.name ? "show" : ""}`}
          aria-hidden="true"
        >
          {t.label}
        </span>
      ))}
      <p className="lid-text">Click on a turtle to explore my work!</p>
    </div>
  );
}