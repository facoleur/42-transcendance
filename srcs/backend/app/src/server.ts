import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import cors from '@fastify/cors'
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import fastifyStatic from '@fastify/static';
import { authPlugin } from "./plugins/auth.plugin";
import { authRoutes } from "./routes/auth.routes";
import { userRoutes } from "./routes/users.routes";
import { channelRoutes } from "./routes/channels.routes";
import { serverRoutes } from "./routes/servers.routes";
import { messageRoutes } from "./routes/messages.routes";
// import { requestRoutes } from "./routes/requests.routes";
import { HttpError } from "./errors";
import path from "node:path";
import { userSchema } from "./schemas/user.schema";
import { serverSchema } from "./schemas/server.schema";
import { channelSchema } from "./schemas/channel.schema";
import { messageSchema } from "./schemas/message.schema";
import { requestSchema } from "./schemas/request.schema";
// import { serverBanSchema } from "./schemas/serverBan.schema";
// import { userBlockSchema } from "./schemas/userBlock.schema";
// import { serverRoleSchema } from "./schemas/serverRole.schema";

const port = 3000;
const host = "0.0.0.0";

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
        // this.server.register(requestRoutes);
        this.server.get('/api/socket/docs', async (req, reply) => {
            reply.sendFile('../../socketdocs/index.html')
        });
        this.server.addSchema(userSchema.user);
        this.server.addSchema(serverSchema.server);
        this.server.addSchema(channelSchema.channel);
        this.server.addSchema(messageSchema.message);
        this.server.addSchema(requestSchema.request);
        // this.server.addSchema(serverBanSchema.serverBan);
        // this.server.addSchema(userBlockSchema.userBlock);
        // this.server.addSchema(serverRoleSchema.serverRole);
    }

    async setUpServer(): Promise<void> {

        await this.server.register(cors, {
            origin: "http://localhost",
            credentials: true,
        });
        await this.server.register(swagger);
        await this.server.register(swaggerUI, { 
            routePrefix: '/api/docs' 
        });
        await this.server.register(fastifyStatic, {
            root: path.join(__dirname, '../../../socketdocs'),
            prefix:'/api/socket/docs',
        })

        await this.server.register(cookie);
        await this.server.register(multipart, { limits: { fileSize: 4 * 1024 * 1024 } });
        await this.server.register(authPlugin);

        this.server.setErrorHandler((error: FastifyError, request, reply) => {
            if (error.validation) {
                console.log("error: ", error);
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
            console.log("error: ", error);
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
        } catch (err) {
            this.server.log.error(err);
            process.exit(1);
        }
    }
 }

export const app = new Server();

app.start(port);
