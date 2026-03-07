import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from './generated/prisma/client';

import { env } from "prisma/config";


const connectionString = `postgresql://${env("BACKEND_DB_USER")}:${env("BACKEND_DB_PASSWORD")}@${env("DB_HOST")}:${env("DB_PORT")}/${env("BACKEND_DB_DATABASE")}`;
// const connectionString = "postgresql://concord:concord@postgres:5432/backenddb"
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })


export default prisma ;

