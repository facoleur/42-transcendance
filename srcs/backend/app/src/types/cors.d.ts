import { FastifyPluginAsync } from "fastify";

declare module "@fastify/cors" {
  const cors: FastifyPluginAsync<any>;
  //   export default cors;
}
