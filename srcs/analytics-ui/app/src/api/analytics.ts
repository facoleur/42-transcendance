const DEFAULT_ANALYTICS_BASE_URL = "http://localhost:3010/api/analytics";
const DEFAULT_EXPORT_BASENAME = "analytics";
const DEFAULT_TOP_LIMIT = 5;
const EMPTY_ERROR_TEXT = "";

const BASE_URL =
  import.meta.env.VITE_ANALYTICS_BASE_URL ?? DEFAULT_ANALYTICS_BASE_URL;

type NullableFilterId = string | null;

type BaseFilters = {
  from: string;
  to: string;
  serverId: NullableFilterId;
  channelId: NullableFilterId;
  userId: NullableFilterId;
};

type LimitedFilters = BaseFilters & {
  limit: number;
};

type LabeledValue = {
  label: string;
  value: number;
};

type TimeseriesPoint = {
  ts: string;
  messages: number;
};

type ActiveUsersTimeseriesPoint = {
  ts: string;
  activeUsers: number;
};

type ServerItem = {
  serverId: string;
  serverName: string;
};

type TopChannelItem = {
  channelId: string;
  channelName: string;
  messages: number;
};

type TopUserItem = {
  userId: string;
  username: string;
  messages: number;
};

type ChannelShareItem = {
  channelId: string;
  channelName: string;
  value: number;
};

type DownloadResult = {
  blob: Blob;
  filename: string;
};

export type SummaryResponse = {
  filters: BaseFilters;
  totals: {
    messages: number;
    activeUsers: number;
    friendRequests: number;
  };
  breakdown: {
    dmVsServer: LabeledValue[];
  };
};

export type ServersResponse = {
  items: ServerItem[];
};

export type TimeseriesResponse = {
  filters: BaseFilters;
  points: TimeseriesPoint[];
};

export type TopChannelsResponse = {
  filters: LimitedFilters;
  items: TopChannelItem[];
};

export type TopUsersResponse = {
  filters: LimitedFilters;
  items: TopUserItem[];
};

export type ActiveUsersTimeseriesResponse = {
  filters: BaseFilters;
  points: ActiveUsersTimeseriesPoint[];
};

export type ChannelShareResponse = {
  filters: BaseFilters;
  items: ChannelShareItem[];
};

type QueryParamValue = string | number | null | undefined;
type QueryParams = Record<string, QueryParamValue>;

function toQueryString(params: QueryParams): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === "") {
      continue;
    }

    searchParams.set(key, String(value));
  }

  return searchParams.toString();
}

function buildApiUrl(path: string): string {
  return `${BASE_URL}${path}`;
}

function buildExportUrl(path: string, params: Record<string, string>): string {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin);

  for (const [key, value] of Object.entries(params)) {
    if (!value) {
      continue;
    }

    url.searchParams.set(key, value);
  }

  return url.toString();
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(buildApiUrl(path));

  if (!response.ok) {
    const errorText = await response.text().catch(() => EMPTY_ERROR_TEXT);
    throw new Error(
      `HTTP ${response.status} ${response.statusText}: ${errorText}`,
    );
  }

  return response.json() as Promise<T>;
}

async function fetchBlob(path: string, params: Record<string, string>): Promise<Blob> {
  const response = await fetch(buildExportUrl(path, params));

  if (!response.ok) {
    throw new Error(`Export failed: ${response.status}`);
  }

  return response.blob();
}

async function downloadFile(
  path: string,
  params: Record<string, string>,
  filename: string,
): Promise<DownloadResult> {
  const blob = await fetchBlob(path, params);
  return { blob, filename };
}

export function getSummary(from: string, to: string, serverId?: string) {
  return getJson<SummaryResponse>(
    `/summary?${toQueryString({ from, to, serverId })}`,
  );
}

export function getTimeseries(from: string, to: string, serverId?: string) {
  return getJson<TimeseriesResponse>(
    `/timeseries?${toQueryString({ from, to, serverId })}`,
  );
}

export function getTopChannels(
  from: string,
  to: string,
  limit = DEFAULT_TOP_LIMIT,
  serverId?: string,
) {
  return getJson<TopChannelsResponse>(
    `/top/channels?${toQueryString({ from, to, limit, serverId })}`,
  );
}

export function getServers() {
  return getJson<ServersResponse>("/filters/servers");
}

export function getHealth() {
  return getJson<{ ok?: boolean; status?: string; service?: string }>(
    "/health",
  );
}

export function getTopUsers(
  from: string,
  to: string,
  limit = DEFAULT_TOP_LIMIT,
  serverId?: string,
) {
  return getJson<TopUsersResponse>(
    `/top/users?${toQueryString({ from, to, limit, serverId })}`,
  );
}

export function getActiveUsersTimeseries(
  from: string,
  to: string,
  serverId?: string,
) {
  return getJson<ActiveUsersTimeseriesResponse>(
    `/active-users/timeseries?${toQueryString({ from, to, serverId })}`,
  );
}

export function getChannelShare(from: string, to: string, serverId?: string) {
  return getJson<ChannelShareResponse>(
    `/channel-share?${toQueryString({ from, to, serverId })}`,
  );
}

export function downloadCsv(params: Record<string, string>) {
  return downloadFile("/export/csv", params, `${DEFAULT_EXPORT_BASENAME}.csv`);
}

export function downloadPdf(params: Record<string, string>) {
  return downloadFile("/export/pdf", params, `${DEFAULT_EXPORT_BASENAME}.pdf`);
}

export async function downloadJson(params: Record<string, string>) {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(buildApiUrl(`/export/json?${queryString}`));

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const blob = await response.blob();

  return {
    blob,
    filename: `${DEFAULT_EXPORT_BASENAME}-export.json`,
  };
}

export function triggerDownload(blob: Blob, filename: string) {
  const link = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);

  link.href = objectUrl;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(objectUrl);
}