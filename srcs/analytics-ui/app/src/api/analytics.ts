const BASE_URL =
  import.meta.env.VITE_ANALYTICS_BASE_URL ??
  "http://localhost:3010/api/analytics";

export type SummaryResponse = {
  filters: {
    from: string;
    to: string;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  totals: {
    messages: number;
    activeUsers: number;
    friendRequests: number;
  };
  breakdown: {
    dmVsServer: { label: string; value: number }[];
  };
};

export type ServersResponse = {
  items: { serverId: string; serverName: string }[];
};

export type TimeseriesResponse = {
  filters: {
    from: string;
    to: string;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  points: { ts: string; messages: number }[];
};

export type TopChannelsResponse = {
  filters: {
    from: string;
    to: string;
    limit: number;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  items: { channelId: string; channelName: string; messages: number }[];
};

export type TopUsersResponse = {
  filters: {
    from: string;
    to: string;
    limit: number;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  items: { userId: string; username: string; messages: number }[];
};

export type ActiveUsersTimeseriesResponse = {
  filters: {
    from: string;
    to: string;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  points: { ts: string; activeUsers: number }[];
};

export type ChannelShareResponse = {
  filters: {
    from: string;
    to: string;
    serverId: string | null;
    channelId: string | null;
    userId: string | null;
  };
  items: { channelId: string; channelName: string; value: number }[];
};

function qs(params: Record<string, string | number | null | undefined>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined || v === "") continue;
    u.set(k, String(v));
  }
  return u.toString();
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function getSummary(from: string, to: string, serverId?: string) {
  return getJson<SummaryResponse>(`/summary?${qs({ from, to, serverId })}`);
}

export function getTimeseries(from: string, to: string, serverId?: string) {
  return getJson<TimeseriesResponse>(
    `/timeseries?${qs({ from, to, serverId })}`,
  );
}

export function getTopChannels(
  from: string,
  to: string,
  limit = 5,
  serverId?: string,
) {
  return getJson<TopChannelsResponse>(
    `/top/channels?${qs({ from, to, limit, serverId })}`,
  );
}

export function getServers() {
  return getJson<ServersResponse>(`/filters/servers`);
}

export function getHealth() {
  return getJson<{ ok?: boolean; status?: string; service?: string }>(
    `/health`,
  );
}

export function getTopUsers(
  from: string,
  to: string,
  limit = 5,
  serverId?: string,
) {
  return getJson<TopUsersResponse>(
    `/top/users?${qs({ from, to, limit, serverId })}`,
  );
}

export function getActiveUsersTimeseries(
  from: string,
  to: string,
  serverId?: string,
) {
  return getJson<ActiveUsersTimeseriesResponse>(
    `/active-users/timeseries?${qs({ from, to, serverId })}`,
  );
}

export function getChannelShare(from: string, to: string, serverId?: string) {
  return getJson<ChannelShareResponse>(
    `/channel-share?${qs({ from, to, serverId })}`,
  );
}

export async function downloadCsv(params: Record<string, string>) {
  const url = new URL(`${BASE_URL}/export/csv`, window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`CSV export failed: ${res.status}`);

  const blob = await res.blob();
  return { blob, filename: "analytics.csv" };
}

export async function downloadPdf(params: Record<string, string>) {
  const url = new URL(`${BASE_URL}/export/pdf`, window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, v);
  });

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`PDF export failed: ${res.status}`);

  const blob = await res.blob();
  return { blob, filename: "analytics.pdf" };
}

export async function downloadJson(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();

  const res = await fetch(`${BASE_URL}/export/json?${qs}`);

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const blob = await res.blob();

  return {
    blob,
    filename: "analytics-export.json",
  };
}

export function triggerDownload(blob: Blob, filename: string) {
  const a = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(objectUrl);
}
