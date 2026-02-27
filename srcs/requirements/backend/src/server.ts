import Fastify, { type FastifyInstance } from "fastify";
import cors from '@fastify/cors'
import cookie from "@fastify/cookie";
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import { authPlugin } from "./plugins/auth.plugin";
import { authRoutes } from "./routes/auth.routes";
import { userRoutes } from "./routes/users.routes";
import { channelRoutes } from "./routes/channels.routes";
import { serverRoutes } from "./routes/servers.routes";
import { messageRoutes } from "./routes/messages.routes";
import { requestRoutes } from "./routes/requests.routes";
import { redis } from "./redis";
import fastifyEnv from "@fastify/env"
import { channelRepo } from "./repositories/channel.repo";

const port = 3000;
const host = "0.0.0.0";


class Server {

    public server: FastifyInstance;

    constructor() {
        this.server = Fastify();
    }

    public async init(): Promise<void> {
        await this.setUpServer(this.server);
        this.server.register(authRoutes);
        this.server.register(userRoutes);
        this.server.register(channelRoutes);
        this.server.register(serverRoutes);
        this.server.register(messageRoutes);
        this.server.register(requestRoutes);
    }

    async setUpServer(server: FastifyInstance): Promise<void> {

        await server.register(cors, {
            origin: "http://localhost",
            credentials: true,
        });
        await server.register(swagger);
        await server.register(swaggerUI, { routePrefix: '/api/docs' });
        await server.register(cookie);
        await server.register(authPlugin);

        const schema = {
            type: 'object',
            required: [ 'CLIENT_SECRET' ],
            properties: {
                CLIENT_SECRET: {
                    type: 'string'
                }
            }
        }
        const options = {
            schema: schema,
            dotenv: true
        }
        server.register(fastifyEnv, options)
            .ready((err) => {
                if (err)
                    console.log("fastify env error: ", err);
                console.log("fastify env: ", server.config);
            })

    }

    async start(port: number) {
        try {
            await this.init();
            await this.server.listen({ port: port, host: host });
            const allChannels = await channelRepo.get({
                userId: "",
                serverId: "",
                channelName: "",
            });
            redis.publish("init", JSON.stringify(allChannels.data));
        } catch (err) {
            this.server.log.error(err);
            process.exit(1);
        }
    }
 }

export const app = new Server();

app.start(port);
