import { useEffect, useState } from "react";
import { short } from "../lib/format.js";

export default function TopBar({
  crumbs = [],
  roomId,
  address,
  xp,
  loading,
  onConnect,
  onDisconnect,
  onHome,
}) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const hh = String(time.getUTCHours()).padStart(2, "0");
  const mm = String(time.getUTCMinutes()).padStart(2, "0");
  const ss = String(time.getUTCSeconds()).padStart(2, "0");

  const brand = <>N°<b>WHISPERER</b></>;

  return (
    <div className="statusbar">
      {onHome ? (
        <button
          className="brand brand-home"
          onClick={onHome}
          title="Back to home"
        >
          <span style={{ marginRight: 4, opacity: 0.6 }}>←</span>
          {brand}
        </button>
      ) : (
        <span className="brand">{brand}</span>
      )}
      <span className="crumb">
        {crumbs.map((c, i) => (
          <span key={i}>{i > 0 && " / "}{c.b ? <b>{c.label}</b> : c.label}</span>
        ))}
      </span>
      <span className="right">
        {roomId && <span>ROOM <b style={{ color: "var(--text)" }}>{roomId}</b></span>}
        <span className="live">BRADBURY</span>
        <span>UTC {hh}:{mm}:{ss}</span>
        {address ? (
          <>
            <span style={{ color: "var(--text)" }}>{short(address)}</span>
            <span style={{ color: "var(--accent)" }}>⚡ {xp} XP</span>
            {onDisconnect && (
              <button className="btn-quiet" onClick={onDisconnect}>DISCONNECT</button>
            )}
          </>
        ) : (
          onConnect && (
            <button className="btn-wallet" onClick={onConnect} disabled={loading}>
              {loading ? <span className="cursor-blink">CONNECTING</span> : <>● CONNECT WALLET</>}
            </button>
          )
        )}
      </span>
    </div>
  );
}
