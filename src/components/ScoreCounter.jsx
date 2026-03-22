import { useEffect, useState } from "react";

export default function ScoreCounter({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frameId;
    const startedAt = performance.now();
    const duration = 1400;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(value * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span>{display}</span>;
}
