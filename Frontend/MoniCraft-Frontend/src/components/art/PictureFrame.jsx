import './PictureFrame.css';

const FRAMES = ['gallery', 'beaded', 'ringed', 'wood', 'corners', 'scalloped'];

// Frames rotate by position, shifting each pass so the same ones do not line up
export default function PictureFrame({ position, children }) {
  const style = FRAMES[(position + Math.floor(position / FRAMES.length)) % FRAMES.length];

  return (
    <div className={`frame frame-${style}`}>
      {children}
      {style === 'corners' && [0, 1, 2, 3].map((n) => <i key={n} aria-hidden="true" />)}
    </div>
  );
}
