import { prisma } from "./prisma";

export async function ensureRealtimeDbObjects(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE FUNCTION notify_analytics_event()
    RETURNS trigger AS $$
    BEGIN
      PERFORM pg_notify(
        'analytics_events',
        TG_TABLE_NAME || ':' || TG_OP
      );
      RETURN NULL;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await prisma.$executeRawUnsafe(`
    DROP TRIGGER IF EXISTS analytics_message_notify ON "Message";
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TRIGGER analytics_message_notify
    AFTER INSERT OR UPDATE OR DELETE ON "Message"
    FOR EACH STATEMENT
    EXECUTE FUNCTION notify_analytics_event();
  `);

  await prisma.$executeRawUnsafe(`
    DROP TRIGGER IF EXISTS analytics_request_notify ON "Request";
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TRIGGER analytics_request_notify
    AFTER INSERT OR UPDATE OR DELETE ON "Request"
    FOR EACH STATEMENT
    EXECUTE FUNCTION notify_analytics_event();
  `);
}
