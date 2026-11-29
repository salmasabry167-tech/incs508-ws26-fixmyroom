import { useEffect, useRef, useState } from 'react';

const SIGN = { 3: '3', 2: '2', 1: '1', 0: 'G', '-1': 'B' };
const NAME = { 3: 'Floor 3, office', 2: 'Floor 2, residents', 0: 'Ground floor, caretakers office', '-1': 'Basement, plant room' };

// Lift floor indicator in the header: the number rolls up or down when the role changes.
export default function Lift({ floor }) {
  const prev = useRef(floor);
  const [dir, setDir] = useState('none');
  useEffect(() => {
    if (prev.current !== floor) setDir(floor > prev.current ? 'up' : 'down');
    prev.current = floor;
  }, [floor]);
  return (
    <div className="lift" title={NAME[floor]} aria-label={`You are on: ${NAME[floor]}`} role="img">
      <span className={`lift-arrow ${dir === 'up' ? 'on' : ''}`} aria-hidden="true">
        ▲
      </span>
      <span className="lift-window" aria-hidden="true">
        <span key={floor} className={`lift-no roll-${dir}`}>
          {SIGN[floor]}
        </span>
      </span>
      <span className={`lift-arrow ${dir === 'down' ? 'on' : ''}`} aria-hidden="true">
        ▼
      </span>
    </div>
  );
}
