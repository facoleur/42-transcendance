import { useCallback, useEffect, useMemo, useState } from "react";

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
  type ActiveUsersTimeseriesResponse,
  type ChannelShareResponse,
  type ServersResponse,
  type SummaryResponse,
  type TimeseriesResponse,
  type TopChannelsResponse,
  type TopUsersResponse,
} from "../api/analytics";

import { useAnalyticsSocket } from "../lib/useAnalyticsSocket";
import {
  DEFAULT_RANGE_DAYS,
  DEFAULT_TOP_LIMIT,
} from "../lib/dashboard/dashboard.constants";
import { formatDateInput } from "../lib/dashboard/dashboard.format";
import type { HealthResponse, ServerItem } from "../lib/dashboard/dashboard.types";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardFilters from "../components/dashboard/DashboardFilters";
import DashboardStats from "../components/dashboard/DashboardStats";
import DashboardDebug from "../components/dashboard/DashboardDebug";
import MessagesOverTimeChart from "../components/dashboard/charts/MessagesOverTimeChart";
import TopChannelsChart from "../components/dashboard/charts/TopChannelsChart";
import ChannelShareChart from "../components/dashboard/charts/ChannelShareChart";
import TopUsersChart from "../components/dashboard/charts/TopUsersChart";
import ActiveUsersChart from "../components/dashboard/charts/ActiveUsersChart";

import "./Dashboard.css";

export default function Dashboard() {
  const today = useMemo(() => new Date(), []);

  const [from, setFrom] = useState(() =>
    formatDateInput(new Date(today.getTime() - DEFAULT_RANGE_DAYS * 86400000)),
  );
  const [to, setTo] = useState(() => formatDateInput(today));

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [timeseries, setTimeseries] = useState<TimeseriesResponse | null>(null);
  const [topChannels, setTopChannels] = useState<TopChannelsResponse | null>(null);
  const [topUsers, setTopUsers] = useState<TopUsersResponse | null>(null);
  const [activeUsersTimeseries, setActiveUsersTimeseries] =
    useState<ActiveUsersTimeseriesResponse | null>(null);
  const [channelShare, setChannelShare] = useState<ChannelShareResponse | null>(null);

  const [servers, setServers] = useState<ServerItem[]>([]);
  const [serverId, setServerId] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getServers()
      .then((data: ServersResponse) => setServers(data.items ?? []))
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
        getTopChannels(from, to, DEFAULT_TOP_LIMIT, serverId || undefined),
        getTopUsers(from, to, DEFAULT_TOP_LIMIT, serverId || undefined),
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
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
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

  const handleExportCsv = useCallback(async () => {
    try {
      const { blob, filename } = await downloadCsv({
        from,
        to,
        limit: String(DEFAULT_TOP_LIMIT),
        ...(serverId ? { serverId } : {}),
      });
      triggerDownload(blob, filename);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [from, to, serverId]);

  const handleExportPdf = useCallback(async () => {
    try {
      const { blob, filename } = await downloadPdf({
        from,
        to,
        limit: String(DEFAULT_TOP_LIMIT),
        ...(serverId ? { serverId } : {}),
      });
      triggerDownload(blob, filename);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [from, to, serverId]);

  const handleExportJson = useCallback(async () => {
    try {
      const { blob, filename } = await downloadJson({
        from,
        to,
        limit: String(DEFAULT_TOP_LIMIT),
      });
      triggerDownload(blob, filename);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [from, to]);

  return (
    <div className="dashboard">
      <DashboardHeader
        healthOk={!!health?.ok}
        realtimeConnected={connected}
      />

      <DashboardFilters
        from={from}
        to={to}
        serverId={serverId}
        servers={servers}
        loading={loading}
        lastUpdateAt={lastUpdateAt}
        onFromChange={setFrom}
        onToChange={setTo}
        onServerChange={setServerId}
        onApply={load}
        onExportCsv={handleExportCsv}
        onExportPdf={handleExportPdf}
        onExportJson={handleExportJson}
      />

      {error && <pre className="dashboard__error">{error}</pre>}

      <DashboardStats summary={summary} />

      <div className="dashboard__section">
        <MessagesOverTimeChart points={timeseries?.points ?? []} />
      </div>

      <div className="dashboard__grid dashboard__grid--top">
        <TopChannelsChart items={topChannels?.items ?? []} />
        <ChannelShareChart items={channelShare?.items ?? []} />
      </div>

      <div className="dashboard__grid dashboard__grid--bottom">
        <TopUsersChart items={topUsers?.items ?? []} />
        <ActiveUsersChart points={activeUsersTimeseries?.points ?? []} />
      </div>

      <DashboardDebug
        payload={{
          summary,
          timeseries,
          topChannels,
        }}
      />
    </div>
  );
}
