import { Fragment } from "react";
import { fmt } from "../lib/format.js";

// Number-line viz: truth marker + a dot per guess, color-coded by error.
// `guesses` is [{ value, color, name }]
export default function NumberLine({ guesses, truth }) {
  const all = [...guesses.map((g) => g.value), truth].filter((v) => Number.isFinite(v));
  if (all.length === 0 || !Number.isFinite(truth)) return null;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = Math.max(max - min, Math.abs(truth) * 0.1, 1);
  const padded_min = min - span * 0.15;
  const padded_max = max + span * 0.15;
  const range = padded_max - padded_min || 1;
  const pct = (v) => ((v - padded_min) / range) * 100;

  const ticks = [padded_min, padded_min + range / 2, padded_max];

  return (
    <div className="numberline">
      <div className="numberline-axis" />
      {ticks.map((t, i) => (
        <Fragment key={i}>
          <div
            className="numberline-tick"
            style={{ left: `calc(24px + ${pct(t)}% * (100% - 48px) / 100%)` }}
          />
          <div
            className="numberline-label"
            style={{ left: `calc(24px + ${pct(t)}% * (100% - 48px) / 100%)` }}
          >
            {fmt(Math.round(t * 10) / 10)}
          </div>
        </Fragment>
      ))}
      <div
        className="numberline-marker truth"
        style={{ left: `calc(24px + ${pct(truth)}% * (100% - 48px) / 100%)` }}
      />
      {guesses.map((g, i) => {
        const err = Math.abs(g.value - truth) / Math.abs(truth || 1);
        const color =
          err < 0.05 ? "var(--green)" : err < 0.2 ? "var(--amber)" : "var(--red)";
        return (
          <div
            key={i}
            className="numberline-marker"
            title={`${g.name}: ${g.value}`}
            style={{
              left: `calc(24px + ${pct(g.value)}% * (100% - 48px) / 100%)`,
              background: g.color || color,
              top: i % 2 === 0 ? "calc(50% - 18px)" : "calc(50% + 18px)",
            }}
          />
        );
      })}
    </div>
  );
}
