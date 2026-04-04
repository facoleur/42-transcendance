import type { FastifyPluginAsync } from "fastify";
import { buildCsv, buildPdf } from "../services/export.service";
import {
  getSummaryFromDb,
  getTimeseriesFromDb,
  getTopChannelsFromDb,
  getTopUsersFromDb,
  getServersFromDb,
  getChannelShareFromDb,
  getActiveUsersTimeseriesFromDb,
} from "../services/analytics.db.service";

const DEFAULT_RANGE_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const START_OF_DAY_HOUR = 0;
const START_OF_DAY_MINUTE = 0;
const START_OF_DAY_SECOND = 0;
const START_OF_DAY_MILLISECOND = 0;

const END_OF_DAY_HOUR = 23;
const END_OF_DAY_MINUTE = 59;
const END_OF_DAY_SECOND = 59;
const END_OF_DAY_MILLISECOND = 999;

type AnalyticsQuery = {
  from?: unknown;
  to?: unknown;
  serverId?: string | null;
  channelId?: string | null;
  userId?: string | null;
  limit?: number | string | null;
};

function isValidDate(date: Date): boolean {
  return Number.isFinite(date.getTime());
}

function toDate(value: unknown): Date {
  return new Date(typeof value === "string" ? value : "");
}

function subtractDays(date: Date, days: number): Date {
  return new Date(date.getTime() - days * MS_PER_DAY);
}

function setStartOfDay(date: Date): Date {
  date.setHours(
    START_OF_DAY_HOUR,
    START_OF_DAY_MINUTE,
    START_OF_DAY_SECOND,
    START_OF_DAY_MILLISECOND,
  );
  return date;
}

function setEndOfDay(date: Date): Date {
  date.setHours(
    END_OF_DAY_HOUR,
    END_OF_DAY_MINUTE,
    END_OF_DAY_SECOND,
    END_OF_DAY_MILLISECOND,
  );
  return date;
}

function parseDate(value: unknown, fallback: Date): Date {
  const date = toDate(value);
  return isValidDate(date) ? date : fallback;
}

function parseStartDate(value: unknown, fallback: Date): Date {
  const date = toDate(value);

  if (!isValidDate(date)) {
    return setStartOfDay(new Date(fallback));
  }

  return setStartOfDay(date);
}

function parseEndDate(value: unknown, fallback: Date): Date {
  const date = toDate(value);

  if (!isValidDate(date)) {
    return setEndOfDay(new Date(fallback));
  }

  return setEndOfDay(date);
}

function getBaseFilters(query: AnalyticsQuery, from: Date, to: Date) {
  return {
    from,
    to,
    serverId: query.serverId ?? null,
    channelId: query.channelId ?? null,
    userId: query.userId ?? null,
  };
}

function getDefaultRangeEnd(): Date {
  return new Date();
}

function getDefaultRangeStart(to: Date): Date {
  return subtractDays(to, DEFAULT_RANGE_DAYS);
}

export const analyticsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/analytics/summary", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseDate(query.to, getDefaultRangeEnd());
    const from = parseDate(query.from, getDefaultRangeStart(to));

    return getSummaryFromDb(getBaseFilters(query, from, to));
  });

  app.get("/api/analytics/filters/servers", async () => {
    return getServersFromDb();
  });

  app.get("/api/analytics/timeseries", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseDate(query.to, getDefaultRangeEnd());
    const from = parseDate(query.from, getDefaultRangeStart(to));

    return getTimeseriesFromDb(getBaseFilters(query, from, to));
  });

  app.get("/api/analytics/top/channels", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseDate(query.to, getDefaultRangeEnd());
    const from = parseDate(query.from, getDefaultRangeStart(to));

    return getTopChannelsFromDb({
      ...getBaseFilters(query, from, to),
      limit: query.limit ?? null,
    });
  });

  app.get("/api/analytics/top/users", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseEndDate(query.to, getDefaultRangeEnd());
    const from = parseStartDate(query.from, getDefaultRangeStart(to));

    return getTopUsersFromDb({
      ...getBaseFilters(query, from, to),
      limit: query.limit ?? null,
    });
  });

  app.get("/api/analytics/active-users/timeseries", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseEndDate(query.to, getDefaultRangeEnd());
    const from = parseStartDate(query.from, getDefaultRangeStart(to));

    return getActiveUsersTimeseriesFromDb(getBaseFilters(query, from, to));
  });

  app.get("/api/analytics/channel-share", async (req) => {
    const query = req.query as AnalyticsQuery;
    const to = parseEndDate(query.to, getDefaultRangeEnd());
    const from = parseStartDate(query.from, getDefaultRangeStart(to));

    return getChannelShareFromDb(getBaseFilters(query, from, to));
  });
};
