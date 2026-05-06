import { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import Confetti from "../components/Confetti.jsx";
import CountUp from "../components/CountUp.jsx";
import { addrColor, sameAddr, short } from "../lib/format.js";
import { getLeaderboard } from "../contract.js";

export default function Final({ roomId, address, xp, loading, onConnect, onDisconnect, onHome }) {
  const [lb, setLb] = useState(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getLeaderboard(roomId)
      .then((d) => { if (!cancelled) setLb(d); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [roomId]);

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 3500);
    return () => clearTimeout(t);
  }, []);

  const totals = useMemo(() => {
    const entries = lb?.leaderboard || [];
    return entries.map((e) => ({
      addr: e.address,
      name: short(e.address),
      color: addrColor(e.address),
      score: Number(e.total_score) || 0,
      xp: Number(e.xp_earned) || 0,
    }));
  }, [lb]);

  const winner = totals[0];
  const youInTotals = totals.find((t) => sameAddr(t.addr, address));

  return (
    <div className="shell">
      <TopBar
        crumbs={[{ label: "INDEX" }, { label: "LOBBY" }, { label: "FINAL", b: true }]}
        roomId={roomId}
        address={address}
        xp={xp}
        loading={loading}
        onConnect={onConnect}
        onDisconnect={onDisconnect}
        onHome={onHome}
      />
      {showConfetti && <Confetti count={80} />}
      <main
        style={{
          flex: 1,
          padding: "40px 48px",
          display: "grid",
          gridTemplateColumns: "1fr 1.4fr",
          gap: 48,
        }}
      >
        {/* LEFT: editorial winner */}
        <section style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div className="eyebrow fade-up">↳ ROOM {roomId} · MARKET CLOSED</div>
          <h2 className="display-lg fade-up delay-1" style={{ marginTop: 14 }}>
            <span className="serif-italic" style={{ color: "var(--accent)" }}>
              {winner ? short(winner.addr) : "—"}
            </span>
            <br />
            <span style={{ color: "var(--muted)" }}>called the closest.</span>
          </h2>
          <div className="fade-up delay-2" style={{ marginTop: 36, display: "flex", gap: 48, flexWrap: "wrap" }}>
            <div>
              <div className="eyebrow">FINAL SCORE</div>
              <div className="display-md mono tab-num" style={{ marginTop: 6, color: "var(--accent)" }}>
                {winner ? <CountUp to={winner.score} duration={1400} /> : "—"}
              </div>
              <div className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>OUT OF 5,000 POSSIBLE</div>
            </div>
            <div>
              <div className="eyebrow">YOUR XP THIS GAME</div>
              <div className="display-md mono tab-num" style={{ marginTop: 6 }}>
                +{youInTotals ? <CountUp to={youInTotals.xp} duration={1400} /> : 0}
              </div>
              <div className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>ON-CHAIN, PERMANENT</div>
            </div>
          </div>
          <p
            className="fade-up delay-3"
            style={{ marginTop: 32, color: "var(--muted)", maxWidth: 520, lineHeight: 1.5 }}
          >
            The week resets at <span className="mono" style={{ color: "var(--text)" }}>Mon 00:00 UTC</span>.
            Each address can play one room per category per week — the rest is study.
          </p>
          <div className="fade-up delay-4" style={{ marginTop: 32, display: "flex", gap: 12 }}>
            <button className="btn btn-primary" onClick={onHome}>← BACK TO MARKET</button>
          </div>
        </section>

        {/* RIGHT: full board */}
        <aside>
          <div className="eyebrow fade-up" style={{ marginBottom: 12 }}>↳ FINAL TABLE · 5 ROUNDS</div>
          <div className="panel" style={{ overflow: "hidden" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "50px 1fr 120px 100px",
                padding: "10px 16px",
                borderBottom: "1px solid var(--line)",
              }}
            >
              {["RANK", "PLAYER", "SCORE", "XP"].map((h) => (
                <div key={h} className="eyebrow" style={{ fontSize: 9 }}>{h}</div>
              ))}
            </div>
            {totals.map((p, i) => {
              const isYou = sameAddr(p.addr, address);
              const max = Math.max(1, totals[0]?.score || 1);
              return (
                <div
                  key={p.addr}
                  className="fade-up"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "50px 1fr 120px 100px",
                    padding: "18px 16px",
                    alignItems: "center",
                    borderBottom: i < totals.length - 1 ? "1px solid var(--line)" : "none",
                    background: isYou ? "var(--surface-2)" : "transparent",
                    animationDelay: `${i * 0.1}s`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      className="display-md mono"
                      style={{ fontSize: 24, color: i === 0 ? "var(--accent)" : "var(--dim)" }}
                    >
                      {i + 1}
                    </span>
                    {i === 0 && <span style={{ fontSize: 18 }}>♛</span>}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 8, height: 8, background: p.color, borderRadius: "50%" }} />
                      <span style={{ fontSize: 15, fontWeight: 500 }}>
                        <span className="mono">{short(p.addr)}</span>
                        {isYou && (
                          <span className="serif-italic" style={{ color: "var(--accent)", marginLeft: 8 }}>
                            (you)
                          </span>
                        )}
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        height: 3,
                        background: "var(--ink-3)",
                        borderRadius: 2,
                        overflow: "hidden",
                        maxWidth: 300,
                      }}
                    >
                      <div
                        style={{
                          width: `${(p.score / max) * 100}%`,
                          height: "100%",
                          background: i === 0 ? "var(--accent)" : "var(--ink-5)",
                          transition: "width 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="mono tab-num" style={{ fontSize: 22, fontWeight: 600 }}>
                    {p.score.toLocaleString()}
                  </div>
                  <div className="mono tab-num" style={{ fontSize: 14, color: "var(--accent)" }}>
                    +{p.xp}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="eyebrow fade-up delay-3" style={{ marginTop: 24, marginBottom: 10 }}>
            ↳ ALL FIVE TRUTHS
          </div>
          <div className="panel">
            {Object.entries(lb?.round_results || {})
              .sort((a, b) => Number(a[0]) - Number(b[0]))
              .map(([idx, r], i, arr) => (
                <div
                  key={idx}
                  style={{
                    padding: "12px 16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    borderBottom: i < arr.length - 1 ? "1px solid var(--line)" : "none",
                    gap: 16,
                  }}
                >
                  <span style={{ fontSize: 13, color: "var(--muted)", flex: 1 }}>
                    <span className="mono" style={{ color: "var(--dim)", marginRight: 10 }}>
                      Q{Number(idx) + 1}
                    </span>
                    {r.question}
                  </span>
                  <span
                    className="mono tab-num"
                    style={{ fontSize: 14, color: "var(--accent)", whiteSpace: "nowrap" }}
                  >
                    {Number(r.correct_answer)?.toLocaleString()}{" "}
                    <span style={{ color: "var(--dim)", fontSize: 11 }}>{r.unit}</span>
                  </span>
                </div>
              ))}
          </div>
        </aside>
      </main>
    </div>
  );
}
