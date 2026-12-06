import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    this.warnIfDatabaseNameMissing();
    try {
      await this.$connect();
      this.logger.log('Connected to MongoDB via Prisma');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Initial MongoDB connection deferred (will retry on query): ${message}`,
      );
    }
  }

  private warnIfDatabaseNameMissing(): void {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) return;
    try {
      const parsed = new URL(databaseUrl);
      if (!parsed.pathname || parsed.pathname === '/') {
        this.logger.error(
          'DATABASE_URL is missing a database name in the URI path (e.g. mongodb+srv://.../huurbaken?retryWrites=true&w=majority). MongoDB Atlas queries will fail until a database name is set.',
        );
      }
    } catch {
      // Malformed URLs are caught by environment validation
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Disconnected from MongoDB');
  }
}
