type DashboardDebugProps = {
  payload: unknown;
};

export default function DashboardDebug({ payload }: DashboardDebugProps) {
  return (
    <details className="dashboard__debug">
      <summary>Debug JSON</summary>
      <pre className="dashboard__debug-content">
        {JSON.stringify(payload, null, 2)}
      </pre>
    </details>
  );
}
