// Slot-machine reel — animates digits, leaves punctuation alone.
export default function NumberReel({ value, duration = 1400 }) {
  const str = String(value);
  return (
    <span className="reel">
      {str.split("").map((ch, i) => {
        if (!/\d/.test(ch)) {
          return <span key={i} style={{ display: "inline-block" }}>{ch}</span>;
        }
        const target = parseInt(ch, 10);
        return (
          <span key={i} className="reel-digit" style={{ width: "0.6em" }}>
            <span
              className="reel-digit-inner"
              style={{
                transform: `translateY(-${target}em)`,
                transitionDuration: `${duration + i * 80}ms`,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
