import { useEffect, useState } from "react";

// RAF-driven animated count-up.
export default function CountUp({ to, duration = 1000, prefix = "", suffix = "" }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setN(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  const display =
    to >= 1000
      ? Math.round(n).toLocaleString()
      : to >= 10
        ? String(Math.round(n))
        : n.toFixed(1);
  return (
    <span className="tab-num">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
