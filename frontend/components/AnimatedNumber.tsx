import React, { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  className?: string;
  duration?: number;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, className, duration = 1200 }) => {
  const [display, setDisplay] = useState(0);
  const start = useRef<number>(0);
  const raf = useRef<number>();

  useEffect(() => {
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(progress * (value - start.current) + start.current);
      setDisplay(current);
      if (progress < 1) {
        raf.current = requestAnimationFrame(animate);
      } else {
        setDisplay(value);
      }
    };
    start.current = display;
    raf.current = requestAnimationFrame(animate);
    return () => raf.current && cancelAnimationFrame(raf.current);
    // eslint-disable-next-line
  }, [value]);

  return <span className={className}>{display.toLocaleString()}</span>;
};

export default AnimatedNumber; 