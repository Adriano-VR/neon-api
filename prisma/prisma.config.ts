import path from 'node:path';
import type { PrismaConfig } from 'prisma';

export default {
  schema: path.join('prisma', 'models'),
  migrations: {
    path: path.join('prisma', 'migrations'),
  },
} satisfies PrismaConfig;
