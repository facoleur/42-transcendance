import type { ServersResponse } from "../../api/analytics";

export type ServerItem = ServersResponse["items"][number];

export type HealthResponse = {
  ok?: boolean;
  status?: string;
  service?: string;
};
