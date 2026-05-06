// Small uppercase mono pill. tone = "green" | "amber" | "red" | "blue"
export default function Chip({ tone, children, style }) {
  const cls = tone ? `chip ${tone}` : "chip";
  return <span className={cls} style={style}>{children}</span>;
}
