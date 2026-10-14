import { useState } from 'react';
import './ClickCounter.css';

/** @param {{ children?: import('react').ReactNode }} props */
export default function ClickCounter({ children }) {
  const [count, setCount] = useState(0);

  return (
    <div className="click-counter">
      <div onClick={() => setCount((c) => c + 1)}>
        {children}
      </div>
      <output aria-live="polite">Clicks: {count}</output>
    </div>
  );
}
