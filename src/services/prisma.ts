import { PrismaClient } from '@prisma/client'

let prisma: PrismaClient

declare global {
  // eslint-disable-next-line no-var
  var __PRISMA__: PrismaClient | undefined
}

if (!global.__PRISMA__) {
  global.__PRISMA__ = new PrismaClient()
}

prisma = global.__PRISMA__

export { prisma }
