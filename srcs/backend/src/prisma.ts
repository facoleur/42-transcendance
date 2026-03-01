import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from './generated/prisma/client'

import { env } from "prisma/config";


// const connectionString = `${process.env.DATABASE_URL}`
const connectionString = `postgresql://${env("BACKEND_DB_USER")}:${env("BACKEND_DB_PASSWORD")}@${env("DB_HOST")}:${env("DB_PORT")}/${env("BACKEND_DB_DATABASE")}`;
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })


export { prisma }

