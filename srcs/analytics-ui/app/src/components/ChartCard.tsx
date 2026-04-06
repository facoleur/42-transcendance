import type { ReactNode } from "react";

export default function ChartCard(props: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--panel)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: 14,
        minHeight: 220,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 10,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 650 }}>{props.title}</div>
        {props.right ? <div style={{ opacity: 0.8 }}>{props.right}</div> : null}
      </div>
      {props.children}
    </div>
  );
}
