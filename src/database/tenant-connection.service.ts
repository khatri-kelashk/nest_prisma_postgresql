import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { MasterDatabaseService } from './master-database.service';
import * as tenantSchema from './schemas/tenant.schema';
import { sql } from 'drizzle-orm';

interface TenantConnection {
  pool: Pool;
  db: ReturnType<typeof drizzle>;
}

@Injectable()
export class TenantConnectionService {
  private readonly logger = new Logger(TenantConnectionService.name);
  private connectionPools: Map<string, TenantConnection> = new Map();

  constructor(
    private readonly configService: ConfigService,
    private readonly masterDatabaseService: MasterDatabaseService,
  ) {}

  async getTenantConnection(tenantId: string) {
    if (!this.connectionPools.has(tenantId)) {
      await this.createTenantConnection(tenantId);
    }

    const connection = this.connectionPools.get(tenantId);
    if (!connection) {
      throw new Error(`Failed to get connection for tenant: ${tenantId}`);
    }

    return connection.db;
  }

  private async createTenantConnection(tenantId: string) {
    try {
      const schemaName = `tenant_${tenantId}`;
      
      const pool = new Pool({
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        database: this.configService.get('DB_NAME'),
        user: this.configService.get('DB_USER'),
        password: this.configService.get('DB_PASSWORD'),
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      pool.on('connect', async (client) => {
        await client.query(`SET search_path TO ${schemaName}, public`);
      });

      const db = drizzle(pool, { schema: tenantSchema });

      await pool.query('SELECT 1');

      this.connectionPools.set(tenantId, { pool, db });
      
      this.logger.log(`Created connection pool for tenant: ${tenantId}`);
    } catch (error) {
      this.logger.error(`Failed to create connection for tenant: ${tenantId}`, error);
      throw error;
    }
  }

  async createTenantSchema(tenantId: string) {
    const schemaName = `tenant_${tenantId}`;
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      await masterDb.execute(sql.raw(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`));
      
      this.logger.log(`Created schema: ${schemaName}`);

      await this.runTenantMigrations(tenantId);

      this.logger.log(`Migrations completed for tenant: ${tenantId}`);
    } catch (error) {
      this.logger.error(`Failed to create schema for tenant: ${tenantId}`, error);
      throw error;
    }
  }

  async runTenantMigrations(tenantId: string) {
    const schemaName = `tenant_${tenantId}`;
    
    try {
      const migrationPool = new Pool({
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        database: this.configService.get('DB_NAME'),
        user: this.configService.get('DB_USER'),
        password: this.configService.get('DB_PASSWORD'),
      });

      await migrationPool.query(`SET search_path TO ${schemaName}, public`);

      const migrationDb = drizzle(migrationPool);

      await migrate(migrationDb, { 
        migrationsFolder: './drizzle/tenant-migrations',
        migrationsSchema: schemaName,
      });

      await migrationPool.end();
      
      this.logger.log(`Migrations applied for tenant: ${tenantId}`);
    } catch (error) {
      this.logger.error(`Failed to run migrations for tenant: ${tenantId}`, error);
      throw error;
    }
  }

  async deleteTenantSchema(tenantId: string) {
    const schemaName = `tenant_${tenantId}`;
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      await this.closeTenantConnection(tenantId);

      await masterDb.execute(
        sql.raw(`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`)
      );

      this.logger.log(`Deleted schema: ${schemaName}`);
    } catch (error) {
      this.logger.error(`Failed to delete schema for tenant: ${tenantId}`, error);
      throw error;
    }
  }

  async closeTenantConnection(tenantId: string) {
    const connection = this.connectionPools.get(tenantId);
    
    if (connection) {
      await connection.pool.end();
      this.connectionPools.delete(tenantId);
      this.logger.log(`Closed connection for tenant: ${tenantId}`);
    }
  }

  async closeAllConnections() {
    const promises = Array.from(this.connectionPools.keys()).map(
      (tenantId) => this.closeTenantConnection(tenantId)
    );

    await Promise.all(promises);
    this.logger.log('All tenant connections closed');
  }

  getActiveConnectionsCount(): number {
    return this.connectionPools.size;
  }

  getActiveTenantIds(): string[] {
    return Array.from(this.connectionPools.keys());
  }
}
