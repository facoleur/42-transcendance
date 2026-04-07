import type { FastifyInstance } from "fastify";
import PDFDocument from "pdfkit";

import {
  getSummaryFromDb,
  getTimeseriesFromDb,
  getTopChannelsFromDb,
  getTopUsersFromDb,
} from "../services/analytics.db.service";

function formatDateHuman(d: Date) {
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function parseStartDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");
  if (!Number.isFinite(d.getTime())) return fallback;
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseEndDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");
  if (!Number.isFinite(d.getTime())) return fallback;
  d.setHours(23, 59, 59, 999);
  return d;
}

function parseDate(s: any, fallback: Date) {
  const d = new Date(typeof s === "string" ? s : "");
  return Number.isFinite(d.getTime()) ? d : fallback;
}

function csvEscape(v: unknown) {
  const s = String(v ?? "");
  if (/[,"\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function exportRoutes(app: FastifyInstance) {
  // CSV EXPORT
  app.get("/api/analytics/export/csv", async (req, reply) => {
    const q = req.query as any;

    const to = parseDate(q.to, new Date());
    const from = parseDate(q.from, new Date(to.getTime() - 7 * 86400000));
    const serverId = q.serverId ?? null;
    const channelId = q.channelId ?? null;
    const userId = q.userId ?? null;
    const limit = q.limit ? Number(q.limit) : 10;

    const [summary, timeseries, topChannels, topUsers] = await Promise.all([
      getSummaryFromDb({ from, to, serverId, channelId, userId }),
      getTimeseriesFromDb({ from, to, serverId, channelId, userId }),
      getTopChannelsFromDb({ from, to, serverId, channelId, userId, limit }),
      getTopUsersFromDb({ from, to, serverId, channelId, userId, limit }),
    ]);

    const lines: string[] = [];

    const formatDate = (d: Date) =>
      d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

    // Metadata
    lines.push("SECTION,KEY,VALUE");
    lines.push(`meta,exportedAt,${csvEscape(new Date().toISOString())}`);
    lines.push(`meta,from,${csvEscape(formatDate(from))}`);
    lines.push(`meta,to,${csvEscape(formatDate(to))}`);
    lines.push(`meta,serverId,${csvEscape(serverId ?? "all")}`);
    lines.push(`meta,channelId,${csvEscape(channelId ?? "all")}`);
    lines.push(`meta,userId,${csvEscape(userId ?? "all")}`);
    lines.push("");

    // Totals
    lines.push("SECTION,KEY,VALUE");
    lines.push(`totals,messages,${csvEscape(summary.totals.messages)}`);
    lines.push(`totals,activeUsers,${csvEscape(summary.totals.activeUsers)}`);
    lines.push(
      `totals,friendRequests,${csvEscape(summary.totals.friendRequests)}`,
    );
    lines.push("");

    // DM vs Server
    lines.push("SECTION,LABEL,VALUE");
    for (const row of summary.breakdown.dmVsServer) {
      lines.push(`dmVsServer,${csvEscape(row.label)},${csvEscape(row.value)}`);
    }

    lines.push("");

    // Top Channels
    lines.push("SECTION,CHANNEL_ID,CHANNEL_NAME,MESSAGES");
    for (const row of topChannels.items) {
      lines.push(
        `topChannels,${csvEscape(row.channelId)},${csvEscape(row.channelName)},${csvEscape(row.messages)}`,
      );
    }

    lines.push("");

    // Top Users
    lines.push("SECTION,USER_ID,USERNAME,MESSAGES");
    for (const row of topUsers.items) {
      lines.push(
        `topUsers,${csvEscape(row.userId)},${csvEscape(row.username)},${csvEscape(row.messages)}`,
      );
    }

    lines.push("");

    // Timeseries
    lines.push("SECTION,DATE,MESSAGES");
    for (const p of timeseries.points) {
      lines.push(`timeseries,${csvEscape(p.ts)},${csvEscape(p.messages)}`);
    }

    const csv = lines.join("\n");

    reply
      .header("Content-Type", "text/csv")
      .header(
        "Content-Disposition",
        `attachment; filename="analytics-report.csv"`,
      )
      .send(csv);
  });

  // PDF EXPORT
  app.get("/api/analytics/export/pdf", async (req, reply) => {
    const q = req.query as any;

    const to = parseEndDate(q.to, new Date());
    const from = parseStartDate(q.from, new Date(to.getTime() - 7 * 86400000));
    const serverId = q.serverId ?? null;
    const channelId = q.channelId ?? null;
    const userId = q.userId ?? null;
    const limit = q.limit ? Number(q.limit) : 10;

    const [summary, timeseries, topChannels] = await Promise.all([
      getSummaryFromDb({ from, to, serverId, channelId, userId }),
      getTimeseriesFromDb({ from, to, serverId, channelId, userId }),
      getTopChannelsFromDb({ from, to, serverId, channelId, userId, limit }),
    ]);

    const doc = new PDFDocument({
      margin: 40,
      size: "A4",
    });

    const chunks: Buffer[] = [];

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const line = () => {
        doc
          .moveTo(40, doc.y)
          .lineTo(555, doc.y)
          .strokeColor("#D1D5DB")
          .stroke();
        doc.moveDown(0.8);
      };

      const sectionTitle = (title: string) => {
        doc.fontSize(14).fillColor("#111827").text(title, { underline: false });
        doc.moveDown(0.4);
      };

      const kv = (label: string, value: string | number) => {
        doc
          .fontSize(10)
          .fillColor("#6B7280")
          .text(label, { continued: true })
          .fillColor("#111827")
          .text(` ${value}`);
      };

      // Header
      doc.fontSize(22).fillColor("#111827").text("Concord Analytics Report");

      doc.moveDown(0.3);

      doc
        .fontSize(10)
        .fillColor("#6B7280")
        .text(`Exported at: ${formatDateHuman(new Date())}`);

      doc.moveDown(0.6);
      line();

      // Filters
      sectionTitle("Filters");

      kv("From:", formatDateHuman(from));
      kv("To:", formatDateHuman(to));
      kv("Server:", serverId || "All servers");
      kv("Channel:", channelId || "All channels");
      kv("User:", userId || "All users");

      doc.moveDown();
      line();

      // Summary
      sectionTitle("Overview");

      doc.fontSize(12).fillColor("#111827");
      doc.text(`Total messages: ${summary.totals.messages}`);
      doc.text(`Active users: ${summary.totals.activeUsers}`);
      doc.text(`Friend requests: ${summary.totals.friendRequests}`);

      doc.moveDown(0.6);

      const dm =
        summary.breakdown.dmVsServer?.find((x: any) => x.label === "DM")
          ?.value ?? 0;
      const server =
        summary.breakdown.dmVsServer?.find((x: any) => x.label === "Server")
          ?.value ?? 0;

      doc.fontSize(11).fillColor("#374151");
      doc.text(`DM messages: ${dm}`);
      doc.text(`Server messages: ${server}`);

      doc.moveDown();
      line();

      // Top channels
      sectionTitle("Top Channels");

      if (!topChannels.items?.length) {
        doc
          .fontSize(10)
          .fillColor("#6B7280")
          .text("No channel data for this period.");
      } else {
        topChannels.items.slice(0, 10).forEach((row: any, idx: number) => {
          doc
            .fontSize(11)
            .fillColor("#111827")
            .text(`${idx + 1}. ${row.channelName} — ${row.messages} messages`);
        });
      }

      doc.moveDown();
      line();

      // Timeseries preview
      sectionTitle("Daily Activity");

      if (!timeseries.points?.length) {
        doc
          .fontSize(10)
          .fillColor("#6B7280")
          .text("No timeseries data for this period.");
      } else {
        timeseries.points.slice(0, 15).forEach((p: any) => {
          doc
            .fontSize(10)
            .fillColor("#111827")
            .text(`${p.ts} — ${p.messages} messages`);
        });

        if (timeseries.points.length > 15) {
          doc
            .moveDown(0.4)
            .fontSize(9)
            .fillColor("#6B7280")
            .text(`... ${timeseries.points.length - 15} more day(s) omitted`);
        }
      }

      doc.moveDown();
      line();

      // Footer note
      doc
        .fontSize(9)
        .fillColor("#6B7280")
        .text(
          "This report was generated by the Concord analytics module. Values depend on the selected date range and active filters.",
          {
            align: "left",
          },
        );

      doc.end();
    });

    reply
      .header("Content-Type", "application/pdf")
      .header(
        "Content-Disposition",
        `attachment; filename="analytics-report.pdf"`,
      )
      .send(pdfBuffer);
  });

  // JSON EXPORT
  app.get("/api/analytics/export/json", async (req, reply) => {
    const { from, to, serverId, channelId, userId, limit } = req.query as any;

    const filters = {
      from: new Date(from),
      to: new Date(to),
      serverId: serverId ?? null,
      channelId: channelId ?? null,
      userId: userId ?? null,
      limit,
    };

    const summary = await getSummaryFromDb(filters);
    const timeseries = await getTimeseriesFromDb(filters);
    const topChannels = await getTopChannelsFromDb(filters);
    const topUsers = await getTopUsersFromDb(filters);

    const payload = {
      exportedAt: new Date().toISOString(),
      filters,
      summary,
      timeseries,
      topChannels,
      topUsers,
    };

    reply.header("Content-Type", "application/json");
    reply.header(
      "Content-Disposition",
      `attachment; filename="analytics-export.json"`,
    );

    return payload;
  });
}
