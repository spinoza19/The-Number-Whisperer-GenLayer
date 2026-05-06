import { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import NumberReel from "../components/NumberReel.jsx";
import NumberLine from "../components/NumberLine.jsx";
import { addrColor, fmt, sameAddr, short } from "../lib/format.js";

function parseValue(v) {
  if (v === null || v === undefined) return null;
  const n = Number(String(v).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

export default function Reveal({ roomId, address, xp, room, roundIdx, loading, onConnect, onDisconnect, onHome, onNext }) {
  const total = (room?.questions || []).length || 5;
  const isFinal = roundIdx + 1 >= total;
  const result = room?.round_results?.[String(roundIdx)];
  const truth = Number(result?.correct_answer);
  const unit = result?.unit || "";
  const text = result?.question || "";

  // Build per-player rows: player → { value, score, color }
  const rows = useMemo(() => {
    const guessesObj = room?.guesses?.[String(roundIdx)] || {};
    const scoreObj = result?.player_scores || {};
    const all = new Set([...Object.keys(guessesObj), ...Object.keys(scoreObj)]);
    return Array.from(all)
      .map((addr) => {
        const value = parseValue(guessesObj[addr]);
        const score = Number(scoreObj[addr] ?? 0);
        return {
          addr,
          name: short(addr),
          color: addrColor(addr),
          value: value ?? 0,
          score,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [room, roundIdx, result]);

  // Phase animation: 0=numbers blank, 1=truth rolled, 2=line, 3=scoreboard
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 200);
    const t2 = setTimeout(() => setPhase(2), 1700);
    const t3 = setTimeout(() => setPhase(3), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [roundIdx]);

  if (!result) {
    return (
      <div className="shell">
        <TopBar
          crumbs={[{ label: "INDEX" }, { label: "LOBBY" }, { label: `REVEAL · R${roundIdx + 1}`, b: true }]}
          roomId={roomId}
          address={address}
          xp={xp}
          loading={loading}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          onHome={onHome}
        />
        <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="cursor-blink mono" style={{ color: "var(--muted)" }}>WAITING ON ORACLE</span>
        </main>
      </div>
    );
  }

  return (
    <div className="shell">
      <TopBar
        crumbs={[
          { label: "INDEX" },
          { label: "LOBBY" },
          { label: `REVEAL · R${roundIdx + 1}`, b: true },
        ]}
        roomId={roomId}
        address={address}
        xp={xp}
        loading={loading}
        onConnect={onConnect}
        onDisconnect={onDisconnect}
        onHome={onHome}
      />
      <main style={{ flex: 1, padding: "40px 48px", display: "flex", flexDirection: "column", gap: 32 }}>
        <div>
          <div className="eyebrow fade-up">↳ THE BELL HAS RUNG · TRUTH REVEALED</div>
          <h2
            className="display-md fade-up delay-1"
            style={{ marginTop: 8, color: "var(--muted)", maxWidth: 920 }}
          >
            {text}
          </h2>
        </div>

        {/* THE BIG NUMBER */}
        <div
          className="panel"
          style={{ padding: "48px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}
        >
          <div className="eyebrow" style={{ color: "var(--accent)" }}>● ORACLE TRUTH</div>
          <div
            style={{
              marginTop: 20,
              display: "flex",
              justifyContent: "center",
              alignItems: "baseline",
              gap: 18,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: "clamp(72px, 11vw, 160px)",
                lineHeight: 1,
                letterSpacing: "-0.04em",
                color: "var(--accent)",
              }}
            >
              {phase >= 1 ? (
                <NumberReel value={Number.isFinite(truth) ? truth.toLocaleString() : "—"} />
              ) : (
                <span style={{ opacity: 0.3 }}>—</span>
              )}
            </div>
            <div className="mono" style={{ fontSize: 18, color: "var(--muted)", fontStyle: "italic" }}>
              {unit}
            </div>
          </div>
        </div>

        {/* NUMBER LINE */}
        {phase >= 2 && rows.length > 0 && (
          <div className="fade-up">
            <div className="eyebrow" style={{ marginBottom: 10 }}>↳ THE SPREAD · ALL BIDS VS TRUTH</div>
            <NumberLine
              guesses={rows.map((r) => ({ value: r.value, color: r.color, name: r.name }))}
              truth={truth}
              unit={unit}
            />
          </div>
        )}

        {/* SCOREBOARD */}
        {phase >= 3 && (
          <div className="fade-up">
            <div className="eyebrow" style={{ marginBottom: 10 }}>↳ ROUND PAYOUT · CLOSEST WINS</div>
            <div className="panel">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "40px 1fr 120px 1fr 120px",
                  padding: "10px 16px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                {["#", "PLAYER", "BID", "ERROR", "POINTS"].map((h) => (
                  <div key={h} className="eyebrow" style={{ fontSize: 9 }}>{h}</div>
                ))}
              </div>
              {rows.map((g, i) => {
                const err = Math.abs(g.value - truth) / Math.abs(truth || 1);
                const errPct = (Math.min(err, 1) * 100).toFixed(1);
                const tone =
                  g.score > 700 ? "var(--green)" : g.score > 400 ? "var(--amber)" : "var(--red)";
                const isYou = sameAddr(g.addr, address);
                return (
                  <div
                    key={g.addr}
                    className="fade-up"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "40px 1fr 120px 1fr 120px",
                      padding: "14px 16px",
                      alignItems: "center",
                      borderBottom: i < rows.length - 1 ? "1px solid var(--line)" : "none",
                      background: isYou ? "var(--surface-2)" : "transparent",
                      animationDelay: `${i * 0.08}s`,
                    }}
                  >
                    <div
                      className="mono"
                      style={{ fontSize: 13, color: i === 0 ? "var(--accent)" : "var(--dim)" }}
                    >
                      {["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"][i] || `${i + 1}.`}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 6, height: 6, background: g.color, borderRadius: "50%" }} />
                      <span style={{ fontSize: 14 }}>
                        <span className="mono">{short(g.addr)}</span>
                        {isYou && (
                          <span className="serif-italic" style={{ color: "var(--accent)", marginLeft: 8 }}>
                            (you)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="mono tab-num" style={{ fontSize: 15 }}>{fmt(g.value)}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          flex: 1,
                          height: 4,
                          background: "var(--ink-3)",
                          borderRadius: 2,
                          overflow: "hidden",
                          maxWidth: 200,
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(err * 100, 100)}%`,
                            height: "100%",
                            background: tone,
                            transition: "width 0.8s ease",
                          }}
                        />
                      </div>
                      <span className="mono" style={{ fontSize: 11, color: "var(--muted)", minWidth: 40 }}>
                        {errPct}%
                      </span>
                    </div>
                    <div className="mono tab-num" style={{ fontSize: 18, fontWeight: 600, color: tone }}>
                      +{g.score}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {phase >= 3 && (
          <button
            className="btn btn-primary fade-up"
            onClick={onNext}
            style={{ alignSelf: "flex-end", padding: "16px 28px" }}
          >
            {isFinal ? "FINAL LEADERBOARD" : `NEXT ROUND · ${roundIdx + 2}/${total}`}
            <span style={{ marginLeft: 8, fontFamily: "var(--font-mono)", opacity: 0.7 }}>→</span>
          </button>
        )}
      </main>
    </div>
  );
}
