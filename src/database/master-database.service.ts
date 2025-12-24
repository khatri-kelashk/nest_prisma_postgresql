import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as masterSchema from './schemas/master.schema';

@Injectable()
export class MasterDatabaseService implements OnModuleInit {
  private readonly logger = new Logger(MasterDatabaseService.name);
  private pool: Pool;
  private db: ReturnType<typeof drizzle>;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    try {
      this.pool = new Pool({
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        database: this.configService.get('DB_NAME'),
        user: this.configService.get('DB_USER'),
        password: this.configService.get('DB_PASSWORD'),
        max: 20, // Maximum number of clients in the pool
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      this.db = drizzle(this.pool, { schema: masterSchema });
      
      this.logger.log('Master database connection initialized successfully');
      
      // Test the connection
      await this.pool.query('SELECT NOW()');
      this.logger.log('Master database connection test successful');
    } catch (error) {
      this.logger.error('Failed to initialize master database connection', error);
      throw error;
    }
  }

  getDatabase() {
    if (!this.db) {
      throw new Error('Master database not initialized');
    }
    return this.db;
  }

  getPool() {
    if (!this.pool) {
      throw new Error('Master database pool not initialized');
    }
    return this.pool;
  }

  async executeRaw(query: string) {
    return this.pool.query(query);
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.logger.log('Master database connection closed');
    }
  }
}