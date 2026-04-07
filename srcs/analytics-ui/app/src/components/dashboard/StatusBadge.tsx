type StatusBadgeProps = {
  ok: boolean;
  text: string;
};

export default function StatusBadge({ ok, text }: StatusBadgeProps) {
  return (
    <span className="status-badge">
      <span
        className={`status-badge__dot ${
          ok ? "status-badge__dot--ok" : "status-badge__dot--bad"
        }`}
      />
      {text}
    </span>
  );
}
