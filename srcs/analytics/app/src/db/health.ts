import { pool } from "./pool";

export async function dbPing(): Promise<boolean> {
  const res = await pool.query("SELECT 1 as ok");
  return res.rows?.[0]?.ok === 1;
}
