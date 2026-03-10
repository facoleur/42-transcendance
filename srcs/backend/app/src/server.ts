import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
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
import { HttpError } from "./errors";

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

const ChannelSchema = {
    $id: "Channel",
    type: "object",
    properties: {
        id: { type: "string" },
        name: { type: "string" },
        serverId: { type: "string" },
        type: { 
            type: "string",
            enum: ["voice", "text"] 
        }
    }
};

const MessageSchema = {
    $id: "Message",
    type: "object",
    // additionalProperties: false,
    required: ["id", "text", "userId", "channelId", "createdAt"],
    properties: {
        id: { type: "string" },
        text: { type: "string" },
        userId: { type: "string" },
        channelId: { type: "string" },
        createdAt: { type: "string", format: "date-time" }
    }
};

const RequestSchema = {
    $id: "Request",
    type: "object",
    properties: {
        id: { type: "string" },
        senderId: { type: "string" },
        receiverId: { type: "string" },
        status: { 
            type: "string",
            enum: ["pending", "accepted", "cancelled"]
        }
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
        this.server.addSchema(ServerSchema);
        this.server.addSchema(ChannelSchema);
        this.server.addSchema(MessageSchema);
        this.server.addSchema(RequestSchema);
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
        // const options = {
        //     schema: schema,
        //     dotenv: true
        // }
        // this.server.register(fastifyEnv, options)
        //     .ready((err) => {
        //         if (err)
        //             console.log("fastify env error: ", err);
        //         console.log("fastify env: ", this.server.config);
        //     }
        // );

        this.server.setErrorHandler((error: FastifyError, request, reply) => {

            
            if (error.validation) {
                return reply.status(400).send({
                    statusCode: 400,
                    message: "Bad request",
                })
            }
            if (error instanceof HttpError) {
                return reply.status(error.statusCode).send({
                    statusCode: error.statusCode,
                    message: error.message,
                });
            }

            return reply.status(500).send({
                statusCode: 500,
                message: "Internal server error",
            });

        });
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
