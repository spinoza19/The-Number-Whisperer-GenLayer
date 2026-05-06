// Bottom-right toast for status / error messages from the contract.
export default function Toast({ msg, err }) {
  if (!msg && !err) return null;
  const isErr = !!err;
  return (
    <div className={`toast ${isErr ? "error" : "info"}`}>
      {!isErr && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", animation: "pulse 1.5s ease-in-out infinite", display: "inline-block" }} />}
      <span className={isErr ? "" : "cursor-blink"}>{msg || err}</span>
    </div>
  );
}
