import { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar.jsx";
import Chip from "../components/Chip.jsx";
import { addrColor, lookup, sameAddr, short } from "../lib/format.js";
import { CAT_META } from "../data/categories.js";
import { getCurrentQuestion, submitGuess, revealRound } from "../contract.js";

const ROUND_SECS = 60;

function parseGuess(s) {
  const clean = String(s ?? "").replace(/[^0-9.\-]/g, "");
  if (!clean || clean === "." || clean === "-" || clean === "-.") return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

export default function Game({
  roomId,
  address,
  xp,
  room,
  isHost,
  loading,
  onConnect,
  onDisconnect,
  onHome,
  onRoundDone,
  setStatus,
  setError,
}) {
  const roundIdx = room?.current_round ?? 0;
  const total = (room?.questions || []).length || 5;

  const [question, setQuestion] = useState(null);
  const [guess, setGuess] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [secs, setSecs] = useState(ROUND_SECS);

  // fetch question text whenever round changes
  useEffect(() => {
    setGuess("");
    setSubmitted(false);
    setSecs(ROUND_SECS);
    let cancelled = false;
    getCurrentQuestion(roomId)
      .then((q) => { if (!cancelled) setQuestion(q); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [roomId, roundIdx]);

  // detect whether current user has already submitted (e.g. on refresh)
  useEffect(() => {
    const myGuess = lookup(room?.guesses?.[String(roundIdx)], address);
    if (myGuess !== undefined) setSubmitted(true);
  }, [room, roundIdx, address]);

  // countdown
  useEffect(() => {
    if (secs <= 0) return;
    const t = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secs]);

  const players = useMemo(() => Object.keys(room?.players || {}), [room]);
  const roundGuesses = room?.guesses?.[String(roundIdx)] || {};
  const submittedCount = Object.keys(roundGuesses).length;

  const handleSubmit = async () => {
    if (!guess || submitted || submitting) return;
    const num = parseGuess(guess);
    if (num === null) {
      setError("Please enter a valid number (e.g. 27 or 32.4)");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      setStatus("Sealing your bid…");
      await submitGuess(roomId, String(num), setStatus);
      setSubmitted(true);
      setStatus("");
    } catch (e) {
      setError(e.message);
      setStatus("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReveal = async () => {
    if (revealing) return;
    setRevealing(true);
    setError("");
    try {
      setStatus("Calling oracle…");
      const r = await revealRound(roomId, setStatus);
      setStatus("");
      onRoundDone(r);
    } catch (e) {
      setError(e.message);
      setStatus("");
    } finally {
      setRevealing(false);
    }
  };

  if (!question || question.error) {
    return (
      <div className="shell">
        <TopBar
          crumbs={[{ label: "INDEX" }, { label: "LOBBY" }, { label: `ROUND ${roundIdx + 1}/${total}`, b: true }]}
          roomId={roomId}
          address={address}
          xp={xp}
          loading={loading}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          onHome={onHome}
        />
        <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="cursor-blink mono" style={{ color: "var(--muted)" }}>LOADING QUESTION</span>
        </main>
      </div>
    );
  }

  const meta = CAT_META[question.category] || {};

  return (
    <div className="shell">
      <TopBar
        crumbs={[
          { label: "INDEX" },
          { label: "LOBBY" },
          { label: `ROUND ${roundIdx + 1}/${total}`, b: true },
        ]}
        roomId={roomId}
        address={address}
        xp={xp}
        loading={loading}
        onConnect={onConnect}
        onDisconnect={onDisconnect}
        onHome={onHome}
      />
      <main
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1.6fr 1fr",
          gap: 0,
          alignItems: "stretch",
        }}
      >
        {/* LEFT: question + input */}
        <section
          style={{
            padding: "40px 48px",
            borderRight: "1px solid var(--line)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* round progress dots */}
          <div className="fade-up" style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 24 }}>
            <span className="eyebrow">↳ ROUND</span>
            <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
              {Array.from({ length: total }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === roundIdx ? 28 : 16,
                    height: 3,
                    borderRadius: 2,
                    background:
                      i < roundIdx
                        ? "var(--accent)"
                        : i === roundIdx
                          ? "var(--text)"
                          : "var(--line)",
                    transition: "all 0.3s",
                  }}
                />
              ))}
            </div>
            <span className="mono" style={{ fontSize: 11, color: "var(--dim)", marginLeft: "auto" }}>
              <Chip tone={meta.tone} style={{ padding: "2px 8px" }}>
                {(question.category || "").toUpperCase()}
              </Chip>
              <span
                style={{
                  marginLeft: 10,
                  color:
                    question.difficulty === "hard"
                      ? "var(--red)"
                      : question.difficulty === "easy"
                        ? "var(--green)"
                        : "var(--amber)",
                }}
              >
                {(question.difficulty || "MEDIUM").toUpperCase()}
              </span>
            </span>
          </div>

          {/* the question */}
          <div
            className="fade-up delay-1"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "40px 0",
            }}
          >
            <div className="eyebrow" style={{ marginBottom: 18 }}>
              QUESTION {String(roundIdx + 1).padStart(2, "0")}
            </div>
            <h2 className="display-lg" style={{ maxWidth: 720 }}>
              {question.text.split(" ").map((w, i, arr) => {
                const isAccent = /^\d/.test(w) || /^[A-Z]{2,}$/.test(w.replace(/[^\w]/g, ""));
                return (
                  <span
                    key={i}
                    className={isAccent ? "serif-italic" : ""}
                    style={isAccent ? { color: "var(--accent)" } : {}}
                  >
                    {w}
                    {i < arr.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </h2>
            <div
              className="mono"
              style={{ marginTop: 28, color: "var(--muted)", fontSize: 13, letterSpacing: "0.05em" }}
            >
              ANSWER UNIT  →  <span style={{ color: "var(--accent)" }}>{(question.unit || "").toUpperCase()}</span>
            </div>
          </div>

          {/* input area */}
          <div className="fade-up delay-2" style={{ marginTop: "auto" }}>
            {!submitted ? (
              <>
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  ↳ YOUR BID · IN {(question.unit || "").toUpperCase()}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    className="input-big"
                    placeholder="—"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value.replace(/[^0-9.\-]/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    autoFocus
                    style={{ flex: 1 }}
                  />
                  <button
                    className="btn btn-primary"
                    disabled={!guess || submitting}
                    onClick={handleSubmit}
                    style={{ width: 160, fontSize: 15 }}
                  >
                    {submitting ? (
                      <span className="cursor-blink">SIGNING</span>
                    ) : (
                      <>
                        SUBMIT
                        <span style={{ fontFamily: "var(--font-mono)", marginLeft: 6, opacity: 0.7 }}>↵</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="mono" style={{ marginTop: 10, fontSize: 11, color: "var(--dim)" }}>
                  Pressing SUBMIT triggers a write to{" "}
                  <b style={{ color: "var(--text)" }}>submit_guess(roomId, guess)</b> — gas paid in GEN.
                </div>
              </>
            ) : (
              <div
                className="panel scale-in"
                style={{ borderColor: "var(--green)", borderLeft: "3px solid var(--green)" }}
              >
                <div className="panel-head" style={{ color: "var(--green)" }}>
                  <span>● BID LOCKED ON-CHAIN</span>
                </div>
                <div
                  style={{
                    padding: "24px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div className="eyebrow" style={{ color: "var(--green)" }}>YOUR BID</div>
                    <div className="display-md mono tab-num" style={{ marginTop: 6 }}>
                      {Number(parseGuess(guess) ?? lookup(roundGuesses, address) ?? 0).toLocaleString()}
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--dim)", marginTop: 4 }}>
                      {(question.unit || "").toUpperCase()}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="eyebrow">WAITING ON</div>
                    <div className="mono" style={{ fontSize: 24, marginTop: 6, color: "var(--accent)" }}>
                      {Math.max(0, players.length - submittedCount)}
                      <span style={{ color: "var(--dim)", fontSize: 14 }}>/{players.length}</span>
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>BIDS PENDING</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: timer + bidders + reveal */}
        <aside style={{ padding: "40px 32px", display: "flex", flexDirection: "column", gap: 20 }}>
          {/* TIMER */}
          <div className="panel scale-in">
            <div className="panel-head">
              <span>↳ TIME REMAINING</span>
              <span className="mono">SEC</span>
            </div>
            <div style={{ padding: "28px 20px", textAlign: "center" }}>
              <div
                className="display-lg mono tab-num"
                style={{
                  color:
                    secs <= 10 ? "var(--red)" : secs <= 20 ? "var(--amber)" : "var(--text)",
                  transition: "color 0.4s",
                }}
              >
                {String(Math.max(0, Math.floor(secs / 60))).padStart(2, "0")}:
                {String(Math.max(0, secs % 60)).padStart(2, "0")}
              </div>
              <div
                style={{
                  marginTop: 14,
                  height: 3,
                  background: "var(--ink-3)",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(Math.max(0, secs) / ROUND_SECS) * 100}%`,
                    height: "100%",
                    background:
                      secs <= 10 ? "var(--red)" : secs <= 20 ? "var(--amber)" : "var(--accent)",
                    transition: "width 1s linear, background 0.4s",
                  }}
                />
              </div>
            </div>
          </div>

          {/* BID BOOK */}
          <div className="panel scale-in delay-1">
            <div className="panel-head">
              <span>↳ BID BOOK</span>
              <span>
                {submittedCount}/{players.length}
              </span>
            </div>
            <div style={{ padding: 0 }}>
              {players.map((p, i) => {
                const you = sameAddr(p, address);
                const did = lookup(roundGuesses, p) !== undefined;
                return (
                  <div
                    key={p}
                    style={{
                      padding: "12px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      borderBottom: i < players.length - 1 ? "1px solid var(--line)" : "none",
                    }}
                  >
                    <span style={{ width: 6, height: 6, background: addrColor(p), borderRadius: "50%" }} />
                    <span style={{ fontSize: 13, flex: 1 }}>
                      <span className="mono">{short(p)}</span>
                      {you && (
                        <span className="serif-italic" style={{ color: "var(--accent)", marginLeft: 6 }}>
                          (you)
                        </span>
                      )}
                    </span>
                    {did ? (
                      <span className="mono fade-in" style={{ fontSize: 11, color: "var(--green)" }}>
                        ● SEALED
                      </span>
                    ) : (
                      <span className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>
                        <span className="cursor-blink">·</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* REVEAL */}
          {isHost && (
            <button
              className="btn fade-up delay-2"
              onClick={handleReveal}
              disabled={revealing}
              style={{
                marginTop: "auto",
                padding: "18px",
                background: "transparent",
                border: "1px solid var(--accent)",
                color: "var(--accent)",
                fontWeight: 600,
              }}
            >
              {revealing ? (
                <span className="cursor-blink">CALLING ORACLE</span>
              ) : (
                <>
                  🔓 RING THE BELL · REVEAL
                  <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", opacity: 0.7 }}>▼</span>
                </>
              )}
            </button>
          )}
        </aside>
      </main>
    </div>
  );
}
