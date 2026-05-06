// Editorial card with optional eyebrow head.
export default function Panel({ head, right, children, className = "", style }) {
  return (
    <div className={`panel ${className}`} style={style}>
      {(head || right) && (
        <div className="panel-head">
          <span>{head}</span>
          {right && <span>{right}</span>}
        </div>
      )}
      {children}
    </div>
  );
}
