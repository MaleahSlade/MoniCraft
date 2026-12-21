import leftGrey from '../assets/speech-bubbles/left-grey.png';
import leftWhite from '../assets/speech-bubbles/left-white.png';
import rightGrey from '../assets/speech-bubbles/right-grey.png';
import rightWhite from '../assets/speech-bubbles/right-white.png';
import squareGrey from '../assets/speech-bubbles/square-grey.png';
import squareWhite from '../assets/speech-bubbles/square-white.png';
import './SpeechBubbles.css';

// "left", "right" and "square" name the bubble drawing. left and right say which side the tail is on.
const ART = {
  left: { off: leftGrey, on: leftWhite },
  right: { off: rightGrey, on: rightWhite },
  square: { off: squareGrey, on: squareWhite },
};

// window: which lit window switches this bubble to its "on" line.
// pet bubbles are hidden on phones. phoneShape: a different drawing for phones.
const PHONE = '(max-width: 600px)';

const BUBBLES = [
  {
    id: 'woman-top',
    window: 'third',
    shape: 'left',
    off: 'Wait… what does this notice mean?',
    on: 'Oh! Water’s off Tuesday, 9 to noon.',
  },
  {
    id: 'child',
    window: 'second',
    shape: 'right',
    phoneShape: 'square',
    off: 'Is the playground closed? What happened?',
    on: 'Yay! The playground reopens Saturday!',
  },
  {
    id: 'dog',
    window: 'second',
    shape: 'left',
    pet: true,
    off: 'Fetch me the point, please.',
    on: 'Got it! Sunday: dog run!',
  },
  {
    id: 'cat',
    window: 'first',
    shape: 'left',
    pet: true,
    off: 'Too many words. Too little tuna.',
    on: 'Clear and simple. I approve.',
  },
  {
    id: 'woman-base',
    window: 'base',
    shape: 'square',
    off: 'This form makes no sense…',
    on: 'Easy! Three steps and I’m done.',
  },
];

export default function SpeechBubbles() {
  return BUBBLES.map((b) => (
    <div
      key={b.id}
      className={[
        'speech',
        `speech-${b.id}`,
        `speech-${b.window}`,
        b.pet ? 'speech-pet' : '',
      ].join(' ')}
    >
      {['off', 'on'].map((state) => (
        <div key={state} className={`speech-state speech-${state}`}>
          <picture>
            {b.phoneShape && <source media={PHONE} srcSet={ART[b.phoneShape][state]} />}
            <img src={ART[b.shape][state]} alt="" draggable={false} />
          </picture>
          <p>{b[state]}</p>
        </div>
      ))}
    </div>
  ));
}
