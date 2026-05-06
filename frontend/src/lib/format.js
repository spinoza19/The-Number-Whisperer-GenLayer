// Address / number formatting helpers shared across the UI.

export const short = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");

export const sameAddr = (a, b) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase();

// Look up an address-keyed value from a contract dict, ignoring case.
export const lookup = (obj, addr) => {
  if (!obj || !addr) return undefined;
  const key = Object.keys(obj).find((k) => sameAddr(k, addr));
  return key ? obj[key] : undefined;
};

// Pretty-print a number for display.
export const fmt = (n) => {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const num = Number(n);
  if (Math.abs(num) >= 1000) return num.toLocaleString();
  if (Math.abs(num) < 1 && num !== 0) return num.toFixed(2);
  // 1 decimal for non-integers in 1..1000
  if (!Number.isInteger(num)) return num.toFixed(1);
  return String(num);
};

// Stable color from an address — first 4 hex chars after 0x → hue 0..359.
export const addrColor = (addr) => {
  if (!addr) return "var(--muted)";
  const hex = addr.replace(/^0x/i, "").slice(0, 6);
  const n = parseInt(hex, 16) || 0;
  const hue = n % 360;
  return `oklch(74% 0.16 ${hue})`;
};

// Friendly handle: short address with the (you) suffix when appropriate.
export const handle = (addr) => short(addr);
