import PDFDocument from "pdfkit";

export function buildCsv(points: Array<Record<string, any>>): string {
  if (!points.length) return "ts\n";
  const headers = Object.keys(points[0]);
  const rows = [
    headers.join(","),
    ...points.map((p) => headers.map((h) => JSON.stringify(p[h] ?? "")).join(",")),
  ];
  return rows.join("\n") + "\n";
}

export async function buildPdf(summary: any): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margin: 50 });

  const chunks: Buffer[] = [];
  doc.on("data", (c) => chunks.push(c));
  const done = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  doc.fontSize(18).text("Analytics Report", { underline: true });
  doc.moveDown();

  doc.fontSize(12).text(`From: ${summary.filters.from}`);
  doc.text(`To:   ${summary.filters.to}`);
  doc.moveDown();

  doc.fontSize(14).text("Totals");
  doc.fontSize(12).text(`Messages: ${summary.totals.messages}`);
  doc.text(`Active users: ${summary.totals.activeUsers}`);
  doc.text(`Friend requests: ${summary.totals.friendRequests}`);

  doc.end();
  return done;
}
