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

function parseDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");
  return Number.isFinite(d.getTime()) ? d : fallback;
}

function parseStartDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");

  if (!Number.isFinite(d.getTime())) {
    const f = new Date(fallback);
    f.setHours(0, 0, 0, 0);
    return f;
  }

  d.setHours(0, 0, 0, 0);
  return d;
}

function parseEndDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");

  if (!Number.isFinite(d.getTime())) {
    const f = new Date(fallback);
    f.setHours(23, 59, 59, 999);
    return f;
  }

  d.setHours(23, 59, 59, 999);
  return d;
}

export const analyticsRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/analytics/summary", async (req) => {
    const q = req.query as any;
    const to = parseDate(q.to, new Date());
    const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getSummaryFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    });
  });

  app.get("/api/analytics/filters/servers", async () => {
    return getServersFromDb();
  });

  app.get("/api/analytics/timeseries", async (req) => {
    const q = req.query as any;
    const to = parseDate(q.to, new Date());
    const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getTimeseriesFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    });
  });

  app.get("/api/analytics/top/channels", async (req) => {
    const q = req.query as any;

    const to = parseDate(q.to, new Date());
    const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getTopChannelsFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
      limit: q.limit ?? null,
    });
  });

  app.get("/api/analytics/top/users", async (req) => {
    const q = req.query as any;

    const to = parseEndDate(q.to, new Date());
    const from = parseStartDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getTopUsersFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
      limit: q.limit ?? null,
    });
  });

  app.get("/api/analytics/active-users/timeseries", async (req) => {
    const q = req.query as any;

    const to = parseEndDate(q.to, new Date());
    const from = parseStartDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getActiveUsersTimeseriesFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    });
  });

  app.get("/api/analytics/channel-share", async (req) => {
    const q = req.query as any;

    const to = parseEndDate(q.to, new Date());
    const from = parseStartDate(q.from, new Date(to.getTime() - 7 * 86400000));

    return getChannelShareFromDb({
      from,
      to,
      serverId: q.serverId ?? null,
      channelId: q.channelId ?? null,
      userId: q.userId ?? null,
    });
  });
};
