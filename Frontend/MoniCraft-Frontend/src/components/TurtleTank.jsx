import { useNavigate } from "react-router-dom";
import jarBack from "../assets/turtle/jar-back.png";
import scenery from "../assets/turtle/scenery.png";
import green from "../assets/turtle/turtle-green.png";
import pink from "../assets/turtle/turtle-pink.png";
import orange from "../assets/turtle/turtle-orange.png";
import water from "../assets/turtle/water.png";
import waterMask from "../assets/turtle/water-mask.png";
import jarFront from "../assets/turtle/jar-front.png";
import "./TurtleTank.css";

export default function TurtleTank({ onShowTestimonials }) {
  const navigate = useNavigate();
  const mask = {
    maskImage: `url(${waterMask})`,
    WebkitMaskImage: `url(${waterMask})`,
  };

  const turtles = [
    { name: "green", src: green, label: "Web Development", onClick: () => navigate("/web-development") },
    { name: "pink", src: pink, label: "Graphic Design", onClick: () => navigate("/graphic-design") },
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
              title={t.label}
              onClick={t.onClick}
            />
          </div>
        ))}
      </div>
      <div className="layer masked" style={mask}>
        <img className="water" src={water} alt="" />
      </div>
      <div className="layer masked bubbles" style={mask} />
      <img src={jarFront} alt="" />
        <p className="lid-text">Click on a turtle to explore my work!</p>
        <img src={jarFront} alt="" />
    </div>

  );
}