import type { ServerItem } from "../../lib/dashboard/dashboard.types";

type DashboardFiltersProps = {
  from: string;
  to: string;
  serverId: string;
  servers: ServerItem[];
  loading: boolean;
  lastUpdateAt: number | null;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onServerChange: (value: string) => void;
  onApply: () => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onExportJson: () => void;
};

export default function DashboardFilters({
  from,
  to,
  serverId,
  servers,
  loading,
  lastUpdateAt,
  onFromChange,
  onToChange,
  onServerChange,
  onApply,
  onExportCsv,
  onExportPdf,
  onExportJson,
}: DashboardFiltersProps) {
  return (
    <div className="dashboard-filters">
      <div className="dashboard-filters__row">
        <div>
          <div className="dashboard-filters__field-label">From</div>
          <input
            type="date"
            value={from}
            onChange={(e) => onFromChange(e.target.value)}
          />
        </div>

        <div>
          <div className="dashboard-filters__field-label">To</div>
          <input
            type="date"
            value={to}
            onChange={(e) => onToChange(e.target.value)}
          />
        </div>

        <div>
          <div className="dashboard-filters__field-label">Server</div>
          <select
            value={serverId}
            onChange={(e) => onServerChange(e.target.value)}
          >
            <option value="">All servers</option>
            {servers.map((server) => (
              <option key={server.serverId} value={server.serverId}>
                {server.serverName}
              </option>
            ))}
          </select>
        </div>

        <button onClick={onApply} disabled={loading} style={{ height: 42 }}>
          {loading ? "Loading..." : "Apply"}
        </button>

        <button
          onClick={onExportCsv}
          className="dashboard-filters__secondary-button"
        >
          Export CSV
        </button>

        <button
          onClick={onExportPdf}
          className="dashboard-filters__secondary-button"
        >
          Export PDF
        </button>

        <button
          onClick={onExportJson}
          className="dashboard-filters__secondary-button"
        >
          Export JSON
        </button>
      </div>

      {lastUpdateAt && (
        <div className="dashboard-filters__realtime">
          Last realtime update: {new Date(lastUpdateAt).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
