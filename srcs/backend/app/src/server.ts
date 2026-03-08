import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import cors from '@fastify/cors'
import cookie from "@fastify/cookie";
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import { authPlugin } from "./plugins/auth.plugin";
import { metricsPlugin } from "./plugins/metrics.plugin";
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


const UserSchema = {
    $id: "User",
    type: 'object',
    properties: {
        id: { type: "string" },
        username: { type: "string" },
        bio: { type: ["string", "null"] },
        avatar: { type: ["string", "null"] },
        email: { type: "string" },
        createdAt: { type: "string", format: "date-time" }
    }
};

const ServerSchema = {
    $id: "Server",
    type: 'object',
    properties: {
        id: { type: "string" },
        name: { type: "string" },
    }
};


class Server {

    public server: FastifyInstance;

    constructor() {
        this.server = Fastify({
            ajv: {
                customOptions: {
                    // strict: false,
                    removeAdditional: false,
                }
            },
            logger: process.env.NODE_ENV === "production"
                ? true
                : {
                    transport: {
                        target: "pino-pretty",
                        options: {
                            colorize: true,
                            ignore: "pid,hostname,reqId",
                            translateTime: "SYS:standard",
                            singleLine: true,
                        },
            
                    },
                }
        });
    }

    public async init(): Promise<void> {
        await this.setUpServer();
        this.server.register(authRoutes);
        this.server.register(userRoutes);
        this.server.register(channelRoutes);
        this.server.register(serverRoutes);
        this.server.register(messageRoutes);
        this.server.register(requestRoutes);

        //////
        this.server.addSchema(UserSchema); /////
        this.server.addSchema(ServerSchema)
    }

    async setUpServer(): Promise<void> {

        await this.server.register(cors, {
            origin: "http://localhost",
            credentials: true,
        });
        await this.server.register(swagger);
        await this.server.register(swaggerUI, { 
            routePrefix: '/api/docs',
            
        });
        await this.server.register(metricsPlugin);
        await this.server.register(cookie);
        await this.server.register(authPlugin);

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
        // this.server.register(fastifyEnv, options)
        //     .ready((err) => {
        //         if (err)
        //             console.log("fastify env error: ", err);
        //         console.log("fastify env: ", this.server.config);
        //     }
        // );

        // this.server.setErrorHandler(async (err: FastifyError, req, reply) => {
        //     // console.log("ERRORRRRRR: ", err);
        //     req.log.error(err);
        //     reply.status(err.statusCode || 500).send({
        //         statusCode: err.statusCode,
        //         message: err.message
        //     })
        // })
    }

    async start(port: number) {
        try {
            await this.init();
            await this.server.listen({ port: port, host: host });
            const allChannels = await channelRepo.getChannels({
                userId: "",
            });
            redis.publish("init", JSON.stringify(allChannels));
        } catch (err) {
            this.server.log.error(err);
            process.exit(1);
        }
    }
 }

export const app = new Server();

app.start(port);
