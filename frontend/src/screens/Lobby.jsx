import TopBar from "../components/TopBar.jsx";
import Chip from "../components/Chip.jsx";
import { short, sameAddr, addrColor } from "../lib/format.js";
import { CAT_META } from "../data/categories.js";

export default function Lobby({
  roomId,
  address,
  xp,
  room,
  isHost,
  loading,
  onConnect,
  onDisconnect,
  onHome,
  onStart,
  onRefresh,
  onBack,
}) {
  const players = Object.keys(room?.players || {});
  const seats = players.length;
  const empty = Math.max(0, 8 - seats);
  const meta = CAT_META[room?.category] || {};

  return (
    <div className="shell">
      <TopBar
        crumbs={[{ label: "INDEX" }, { label: "LOBBY", b: true }]}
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
          padding: "40px 48px",
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 32,
          alignItems: "start",
        }}
      >
        <section>
          <div className="eyebrow fade-up">↳ OPEN ROOM · WAITING FOR PARTICIPANTS</div>
          <h2 className="display-lg fade-up delay-1" style={{ marginTop: 14 }}>
            Ticker{" "}
            <span className="serif-italic" style={{ color: "var(--accent)" }}>{roomId}</span>
          </h2>
          <p
            className="fade-up delay-2"
            style={{ marginTop: 14, color: "var(--muted)", maxWidth: 560 }}
          >
            Share this ticker. Once everyone's seated, the host flips the switch.
            Settled on-chain — no take-backs.
          </p>

          <div className="fade-up delay-2" style={{ marginTop: 18 }}>
            <Chip tone={meta.tone}>{room?.category?.toUpperCase() || "CATEGORY"}</Chip>
          </div>

          <div className="fade-up delay-3" style={{ marginTop: 32 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginBottom: 10,
              }}
            >
              <span className="eyebrow">↳ SEATS · {seats}/8</span>
              <button className="btn-quiet" onClick={onRefresh}>↺ REFRESH</button>
            </div>
            <div className="panel" style={{ overflow: "hidden" }}>
              {players.map((p, i) => {
                const you = sameAddr(p, address);
                const host = sameAddr(p, room?.host);
                return (
                  <div
                    key={p}
                    className="fade-in"
                    style={{
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      borderBottom:
                        i < players.length - 1 || empty > 0 ? "1px solid var(--line)" : "none",
                    }}
                  >
                    <span className="mono" style={{ fontSize: 11, color: "var(--dim)", width: 24 }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span style={{ width: 8, height: 8, background: addrColor(p), borderRadius: "50%" }} />
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      <span className="mono">{short(p)}</span>
                      {you && (
                        <span className="serif-italic" style={{ color: "var(--accent)", marginLeft: 8 }}>
                          (you)
                        </span>
                      )}
                      {host && (
                        <span className="chip amber" style={{ marginLeft: 10, padding: "2px 7px", fontSize: 9 }}>
                          HOST
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
              {Array.from({ length: empty }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    borderBottom: i < empty - 1 ? "1px solid var(--line)" : "none",
                    opacity: 0.5,
                  }}
                >
                  <span className="mono" style={{ fontSize: 11, color: "var(--dim)", width: 24 }}>
                    {String(seats + i + 1).padStart(2, "0")}
                  </span>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      border: "1px dashed var(--line)",
                      borderRadius: "50%",
                    }}
                  />
                  <span className="mono" style={{ fontSize: 12, color: "var(--dim)" }}>
                    · · · awaiting
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="fade-up delay-4" style={{ marginTop: 24, display: "flex", gap: 12 }}>
            <button className="btn btn-ghost" onClick={onBack} style={{ flex: 1 }}>
              EXIT ROOM
            </button>
            {isHost ? (
              <button
                className="btn btn-primary"
                onClick={onStart}
                disabled={loading}
                style={{ flex: 2 }}
              >
                {loading ? (
                  <span className="cursor-blink">OPENING THE FLOOR</span>
                ) : (
                  <>
                    FLIP THE SWITCH · START GAME
                    <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", opacity: 0.7 }}>▶</span>
                  </>
                )}
              </button>
            ) : (
              <button className="btn btn-ghost" disabled style={{ flex: 2 }}>
                <span className="cursor-blink">WAITING FOR HOST</span>
              </button>
            )}
          </div>
        </section>

        <aside
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            position: "sticky",
            top: 80,
          }}
        >
          <div className="panel scale-in">
            <div className="panel-head">
              <span>↳ ROOM TICKER</span>
              <span>SHAREABLE</span>
            </div>
            <div style={{ padding: "36px 20px", textAlign: "center" }}>
              <div
                className="display-lg mono tab-num"
                style={{ color: "var(--accent)", letterSpacing: "0.1em" }}
              >
                {roomId}
              </div>
              <div className="eyebrow" style={{ marginTop: 14 }}>SHARE WITH FRIENDS</div>
            </div>
          </div>
          <div className="panel">
            <div className="panel-head">
              <span>↳ ROUND PREVIEW</span>
              <span>5 QUESTIONS</span>
            </div>
            <div className="panel-body" style={{ padding: 0 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 14px",
                    display: "flex",
                    gap: 12,
                    borderBottom: i < 4 ? "1px solid var(--line)" : "none",
                    opacity: 0.45,
                  }}
                >
                  <span className="mono" style={{ fontSize: 11, color: "var(--dim)", minWidth: 24 }}>
                    Q{i + 1}
                  </span>
                  <span
                    className="mono"
                    style={{ fontSize: 12, color: "var(--dim)", letterSpacing: "0.15em" }}
                  >
                    · · · · · · · · · · · · · · sealed until reveal
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
