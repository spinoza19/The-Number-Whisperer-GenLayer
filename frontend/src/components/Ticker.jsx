import { TICKER_ITEMS } from "../data/ticker.js";

export default function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="ticker-wrap">
      <div className="ticker-label">◉ NW//MARKET</div>
      <div className="ticker-track">
        {doubled.map((it, i) => (
          <span key={i}>
            <span className="sym">{it.sym}</span>
            <span>{it.v}</span>
            <span className={it.up === true ? "up" : it.up === false ? "down" : ""}>
              {"  "}{it.d}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
