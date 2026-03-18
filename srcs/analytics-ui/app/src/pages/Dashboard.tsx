import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  getHealth,
  getSummary,
  getTimeseries,
  getTopChannels,
  getTopUsers,
  getActiveUsersTimeseries,
  getChannelShare,
  getServers,
  downloadCsv,
  downloadPdf,
  downloadJson,
  triggerDownload,
} from "../api/analytics";

import ChartCard from "../components/ChartCard";
import StatCard from "../components/StatCard";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useAnalyticsSocket } from "../lib/useAnalyticsSocket";

function shortDayLabel(isoTs: string) {
  const d = new Date(isoTs);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${dd}/${mm}`;
}

function formatDateInput(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function StatusBadge({ ok, text }: { ok: boolean; text: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: "var(--panel)",
        border: "1px solid var(--border)",
        padding: "8px 12px",
        borderRadius: 999,
        color: "var(--text)",
        fontSize: 13,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: ok ? "var(--good)" : "var(--bad)",
          display: "inline-block",
          boxShadow: ok
            ? "0 0 8px rgba(59,165,93,0.65)"
            : "0 0 8px rgba(237,66,69,0.65)",
        }}
      />
      {text}
    </span>
  );
}

export default function Dashboard() {
  const today = useMemo(() => new Date(), []);
  const [from, setFrom] = useState(() =>
    formatDateInput(new Date(today.getTime() - 7 * 86400000)),
  );
  const [to, setTo] = useState(() => formatDateInput(today));

  const [health, setHealth] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [timeseries, setTimeseries] = useState<any>(null);
  const [topChannels, setTopChannels] = useState<any>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [servers, setServers] = useState<
    { serverId: string; serverName: string }[]
  >([]);
  const [serverId, setServerId] = useState("");

  const [topUsers, setTopUsers] = useState<any>(null);
  const [activeUsersTimeseries, setActiveUsersTimeseries] = useState<any>(null);
  const [channelShare, setChannelShare] = useState<any>(null);

  useEffect(() => {
    getServers()
      .then((data) => setServers(data.items ?? []))
      .catch(() => setServers([]));
  }, []);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [h, s, t, top, users, activeTs, share] = await Promise.all([
        getHealth().catch(() => ({ ok: false })),
        getSummary(from, to, serverId || undefined),
        getTimeseries(from, to, serverId || undefined),
        getTopChannels(from, to, 5, serverId || undefined),
        getTopUsers(from, to, 5, serverId || undefined),
        getActiveUsersTimeseries(from, to, serverId || undefined),
        getChannelShare(from, to, serverId || undefined),
      ]);

      setHealth(h);
      setSummary(s);
      setTimeseries(t);
      setTopChannels(top);
      setTopUsers(users);
      setActiveUsersTimeseries(activeTs);
      setChannelShare(share);
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }, [from, to, serverId]);

  const handleRealtimeUpdate = useCallback(() => {
    load();
  }, [load]);

  const { connected, lastUpdateAt } = useAnalyticsSocket(handleRealtimeUpdate);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div style={{ padding: 20, maxWidth: 1250, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 8,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>Analytics</div>
          <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            Concord dashboard · dark analytics panel
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <StatusBadge
            ok={!!health?.ok}
            text={health?.ok ? "API up" : "API unknown"}
          />
          <StatusBadge
            ok={connected}
            text={connected ? "Realtime connected" : "Realtime disconnected"}
          />
        </div>
      </div>

      <div
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: 14,
          marginTop: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "end",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}
            >
              From
            </div>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div>
            <div
              style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}
            >
              To
            </div>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div>
            <div
              style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}
            >
              Server
            </div>
            <select
              value={serverId}
              onChange={(e) => setServerId(e.target.value)}
            >
              <option value="">All servers</option>
              {servers.map((s) => (
                <option key={s.serverId} value={s.serverId}>
                  {s.serverName}
                </option>
              ))}
            </select>
          </div>

          <button onClick={load} disabled={loading} style={{ height: 42 }}>
            {loading ? "Loading..." : "Apply"}
          </button>

          <button
            onClick={async () => {
              try {
                const { blob, filename } = await downloadCsv({
                  from,
                  to,
                  limit: "5",
                  ...(serverId ? { serverId } : {}),
                });
                triggerDownload(blob, filename);
              } catch (e: any) {
                setError(e?.message ?? String(e));
              }
            }}
            style={{
              height: 42,
              background: "var(--panel-2)",
              borderColor: "var(--border)",
            }}
          >
            Export CSV
          </button>

          <button
            onClick={async () => {
              try {
                const { blob, filename } = await downloadPdf({
                  from,
                  to,
                  limit: "5",
                  ...(serverId ? { serverId } : {}),
                });
                triggerDownload(blob, filename);
              } catch (e: any) {
                setError(e?.message ?? String(e));
              }
            }}
            style={{
              height: 42,
              background: "var(--panel-2)",
              borderColor: "var(--border)",
            }}
          >
            Export PDF
          </button>

          <button
            onClick={async () => {
              try {
                const { blob, filename } = await downloadJson({
                  from,
                  to,
                  limit: "5",
                });
                triggerDownload(blob, filename);
              } catch (e: any) {
                setError(e?.message ?? String(e));
              }
            }}
            style={{
              height: 42,
              background: "var(--panel-2)",
              borderColor: "var(--border)",
            }}
          >
            Export JSON
          </button>
        </div>

        {lastUpdateAt && (
          <div style={{ marginTop: 10, color: "var(--muted)", fontSize: 12 }}>
            Last realtime update: {new Date(lastUpdateAt).toLocaleTimeString()}
          </div>
        )}
      </div>

      {error && (
        <pre
          style={{
            background: "rgba(237,66,69,0.12)",
            border: "1px solid rgba(237,66,69,0.35)",
            padding: 12,
            borderRadius: 12,
            marginTop: 12,
          }}
        >
          {error}
        </pre>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 12,
          marginTop: 12,
        }}
      >
        <StatCard
          label="Total messages"
          value={summary?.totals?.messages ?? "-"}
        />
        <StatCard
          label="Active users"
          value={summary?.totals?.activeUsers ?? "-"}
        />
        <StatCard
          label="Friend requests"
          value={summary?.totals?.friendRequests ?? "-"}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <ChartCard title="Messages over time">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart
                data={(timeseries?.points ?? []).map((p: any) => ({
                  ...p,
                  day: shortDayLabel(p.ts),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "#0f1115",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 10,
                  }}
                  labelStyle={{ color: "rgba(255,255,255,0.85)" }}
                />
                <Line
                  type="monotone"
                  dataKey="messages"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 0.8fr",
          gap: 12,
          marginTop: 12,
        }}
      >
        <ChartCard title="Top channels">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={topChannels?.items ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="channelName" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "#0f1115",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 10,
                  }}
                />
                <Bar
                  dataKey="messages"
                  fill="var(--accent)"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Channel share">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Tooltip
                  contentStyle={{
                    background: "#0f1115",
                    border: "1px solid rgb(104, 132, 159)",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#fff" }}
                  labelStyle={{ color: "#fff" }}
                />
                <Legend />
                <Pie
                  data={channelShare?.items ?? []}
                  dataKey="value"
                  nameKey="channelName"
                  outerRadius={90}
                  innerRadius={55}
                  paddingAngle={2}
                >
                  {(channelShare?.items ?? []).map((_: any, idx: number) => (
                    <Cell
                      key={idx}
                      fill={
                        [
                          "var(--accent)",
                          "rgba(255,255,255,0.72)",
                          "rgba(255,255,255,0.48)",
                          "rgba(255,255,255,0.30)",
                          "rgba(255,255,255,0.18)",
                        ][idx % 5]
                      }
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 6 }}>
            Share of messages by channel for the selected period.
          </div>
        </ChartCard>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginTop: 12,
        }}
      >
        <ChartCard title="Top active users">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={topUsers?.items ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="username" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "#0f1115",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 10,
                  }}
                />
                <Bar
                  dataKey="messages"
                  fill="var(--accent)"
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Active users per day">
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <AreaChart
                data={(activeUsersTimeseries?.points ?? []).map((p: any) => ({
                  ...p,
                  day: shortDayLabel(p.ts),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "#0f1115",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="activeUsers"
                  stroke="var(--accent)"
                  fill="var(--accent)"
                  fillOpacity={0.2}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <details style={{ marginTop: 12, color: "var(--muted)" }}>
        <summary>Debug JSON</summary>
        <pre
          style={{
            background: "var(--panel)",
            border: "1px solid var(--border)",
            padding: 12,
            borderRadius: 12,
            overflow: "auto",
          }}
        >
          {JSON.stringify({ summary, timeseries, topChannels }, null, 2)}
        </pre>
      </details>
    </div>
  );
}
