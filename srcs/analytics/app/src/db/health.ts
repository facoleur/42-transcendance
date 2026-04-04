import { prisma } from "./prisma";

export async function dbPing(): Promise<boolean> {
  const result = await prisma.$queryRaw<Array<{ ok: number }>>`
    SELECT 1 as ok
  `;

  return result[0]?.ok === 1;
}
