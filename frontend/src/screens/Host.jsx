import { useState } from "react";
import TopBar from "../components/TopBar.jsx";
import { createRoom, getWeekId } from "../contract.js";
import { categoryForWeek } from "../data/categories.js";

const randomCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();

export default function Host({ address, xp, loading, onConnect, onDisconnect, onHome, onBack, onCreated, setStatus, setError }) {
  const [roomId, setRoomId] = useState(randomCode);
  const [pending, setPending] = useState(false);
  const weekId = getWeekId();
  const category = categoryForWeek(weekId);

  const create = async () => {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      setStatus("Creating room…");
      await createRoom(roomId, weekId, setStatus);
      setStatus("");
      onCreated(roomId);
    } catch (e) {
      setError(e.message);
      setStatus("");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="shell">
      <TopBar
        crumbs={[{ label: "INDEX" }, { label: "HOST", b: true }]}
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
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
        }}
      >
        <div style={{ maxWidth: 560, width: "100%" }}>
          <button className="btn-quiet" onClick={onBack}>← BACK</button>
          <div className="eyebrow fade-up" style={{ marginTop: 32 }}>↳ ISSUE A NEW ROOM</div>
          <h2 className="display-md fade-up delay-1" style={{ marginTop: 12 }}>
            Issue your room ticker.
          </h2>
          <p
            className="fade-up delay-2"
            style={{ marginTop: 14, color: "var(--muted)", fontSize: 15, lineHeight: 1.5 }}
          >
            Five questions are deterministically pulled from this week's{" "}
            <span className="serif-italic">{category}</span> bank. Share the ticker with up to 7 friends.
            As host, you control the reveal.
          </p>

          <div className="fade-up delay-3" style={{ marginTop: 36 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>ROOM TICKER</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                className="input-big"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase().slice(0, 6))}
                style={{ flex: 1 }}
              />
              <button
                className="btn btn-ghost"
                style={{ width: 72 }}
                onClick={() => setRoomId(randomCode())}
                title="Re-roll"
              >↺</button>
            </div>
          </div>

          <div
            className="fade-up delay-4"
            style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}
          >
            {[
              { l: "CATEGORY", v: category.split(" ")[0] },
              { l: "ROUNDS", v: "5" },
              { l: "MAX SEATS", v: "8" },
            ].map((it) => (
              <div key={it.l} className="panel panel-body" style={{ padding: "14px" }}>
                <div className="eyebrow" style={{ fontSize: 9 }}>{it.l}</div>
                <div className="mono" style={{ fontSize: 18, marginTop: 6, color: "var(--text)" }}>
                  {it.v}
                </div>
              </div>
            ))}
          </div>

          <button
            className="btn btn-primary fade-up delay-5"
            onClick={create}
            disabled={pending || !roomId}
            style={{ marginTop: 32, width: "100%", padding: "18px" }}
          >
            {pending ? (
              <span className="cursor-blink">CREATING ROOM</span>
            ) : (
              <>
                CREATE ROOM
                <span style={{ fontFamily: "var(--font-mono)", opacity: 0.7, marginLeft: "auto" }}>→</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
