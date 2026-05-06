import { useState } from "react";
import TopBar from "../components/TopBar.jsx";
import Chip from "../components/Chip.jsx";
import Panel from "../components/Panel.jsx";
import { short, addrColor } from "../lib/format.js";
import { CATEGORY_ORDER, categoryForWeek } from "../data/categories.js";

const CONTRACT_ADDR = "0xc76D22feF9DA4C12f4bC4b2871eD95f5cc6Bd838";

export default function Home({ address, xp, weekId, loading, onConnect, onDisconnect, onHost, onJoin }) {
  const [code, setCode] = useState("");
  const liveCategory = categoryForWeek(weekId);

  return (
    <div className="shell">
      <TopBar
        crumbs={[{ label: "INDEX", b: true }]}
        address={address}
        xp={xp}
        loading={loading}
        onConnect={onConnect}
        onDisconnect={onDisconnect}
      />
      <main
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 0,
          alignItems: "stretch",
        }}
      >
        {/* LEFT: editorial hero */}
        <section
          style={{
            padding: "min(8vh, 80px) 48px 48px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRight: "1px solid var(--line)",
          }}
        >
          <div>
            <div className="eyebrow fade-up">
              EST. 2026 · WEEK {weekId} · BRADBURY TESTNET
            </div>
            <h1 className="display-xl fade-up delay-1" style={{ marginTop: 24 }}>
              The <span className="serif-italic" style={{ color: "var(--accent)" }}>Number</span><br />
              Whisperer
            </h1>
            <p
              className="fade-up delay-2"
              style={{
                marginTop: 32,
                fontSize: 18,
                lineHeight: 1.5,
                color: "var(--muted)",
                maxWidth: 540,
              }}
            >
              A weekly market where players bid on the truth. Five questions, five guesses,
              one objective answer — settled on-chain by GenLayer's optimistic oracle.
            </p>
            <div className="fade-up delay-3" style={{ marginTop: 24, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Chip>5 ROUNDS</Chip>
              <Chip>UP TO 8 PLAYERS</Chip>
              <Chip tone="green">WEEKLY XP</Chip>
              <Chip tone="blue">ON-CHAIN</Chip>
            </div>
          </div>

          <div className="fade-up delay-5" style={{ marginTop: 48 }}>
            {!address ? (
              <p
                className="mono"
                style={{
                  fontSize: 13,
                  color: "var(--muted)",
                  letterSpacing: "0.05em",
                  maxWidth: 480,
                  lineHeight: 1.6,
                }}
              >
                ↗ Connect your wallet from the top-right to host a room or join one.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 480 }}>
                <button className="btn btn-primary" onClick={onHost} style={{ padding: "18px 22px" }}>
                  <span>HOST A NEW ROOM</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      opacity: 0.7,
                      marginLeft: "auto",
                    }}
                  >
                    →
                  </span>
                </button>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    className="input"
                    placeholder="ROOM CODE / e.g. ABC123"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
                    onKeyDown={(e) => e.key === "Enter" && code && onJoin(code)}
                    style={{ letterSpacing: 4, textAlign: "center", fontSize: 18 }}
                  />
                  <button
                    className="btn btn-ghost"
                    onClick={() => code && onJoin(code)}
                    disabled={loading || !code}
                    style={{ minWidth: 120 }}
                  >
                    JOIN ROOM
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: market sidebar */}
        <aside
          style={{
            padding: "min(8vh, 80px) 32px 48px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div className="fade-up delay-2">
            <div className="eyebrow" style={{ marginBottom: 12 }}>↳ THIS WEEK'S CATEGORIES</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {CATEGORY_ORDER.map((name, i) => {
                const live = name === liveCategory;
                return (
                  <div
                    key={name}
                    className="panel"
                    style={{
                      padding: "12px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderColor: live ? "var(--accent)" : "var(--line)",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span style={{ fontWeight: 500 }}>{name}</span>
                    </span>
                    {live ? (
                      <Chip tone="amber">● LIVE</Chip>
                    ) : (
                      <span className="mono" style={{ fontSize: 11, color: "var(--dim)" }}>
                        QUEUED
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="fade-up delay-3">
            <div className="eyebrow" style={{ marginBottom: 12 }}>↳ YOUR STANDING</div>
            <Panel>
              {address ? (
                <div style={{ padding: "16px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="mono" style={{ fontSize: 11, color: "var(--dim)", width: 18 }}>01</span>
                  <span style={{ width: 6, height: 6, background: addrColor(address), borderRadius: "50%" }} />
                  <span style={{ flex: 1, fontSize: 13 }}>
                    <span className="mono">{short(address)}</span>{" "}
                    <span className="serif-italic" style={{ color: "var(--accent)" }}>(you)</span>
                  </span>
                  <span className="mono tab-num" style={{ fontSize: 13, color: "var(--accent)" }}>
                    {Number(xp || 0).toLocaleString()} XP
                  </span>
                </div>
              ) : (
                <div style={{ padding: "20px 14px", color: "var(--muted)", fontSize: 13, textAlign: "center" }}>
                  Connect your wallet to see your XP.
                </div>
              )}
            </Panel>
          </div>

          <div
            className="fade-up delay-4 mono"
            style={{ fontSize: 10, color: "var(--dim)", lineHeight: 1.6, marginTop: "auto" }}
          >
            CONTRACT {CONTRACT_ADDR.slice(0, 10)}…{CONTRACT_ADDR.slice(-6)}<br />
            CHAIN ID 4221 · GENLAYER BRADBURY · py-genlayer 1.x
          </div>
        </aside>
      </main>
    </div>
  );
}
