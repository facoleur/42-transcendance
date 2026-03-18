export default function StatCard(props: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div
      style={{
        background: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: 14,
      }}
    >
      <div style={{ color: "var(--muted)", fontSize: 12 }}>{props.label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
        {props.value}
      </div>
      {props.hint ? (
        <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12 }}>
          {props.hint}
        </div>
      ) : null}
    </div>
  );
}
