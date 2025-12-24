import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { TenantConnectionService } from '../database/tenant-connection.service';
import { MasterDatabaseService } from './../database/master-database.service';
import { TenantContext } from './tenant.context';
import { eq } from 'drizzle-orm';
import { tenants } from '../database/schemas/master.schema';

@Injectable()
export class TenantService {
  private readonly logger = new Logger(TenantService.name);

  constructor(
    private readonly tenantConnectionService: TenantConnectionService,
    private readonly masterDatabaseService: MasterDatabaseService,
    private readonly tenantContext: TenantContext,
  ) {}

  async createTenant(name: string, subdomain: string) {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      // Check if subdomain already exists
      const existing = await this.getTenantBySubdomain(subdomain);
      if (existing) {
        throw new Error(`Tenant with subdomain '${subdomain}' already exists`);
      }

      // Create tenant record in master database
      const [tenant] = await masterDb
        .insert(tenants)
        .values({ 
          name, 
          subdomain,
          isActive: true,
        })
        .returning();

      this.logger.log(`Created tenant record: ${tenant.id} (${subdomain})`);

      // Create schema and run migrations for the new tenant
      await this.tenantConnectionService.createTenantSchema(tenant.id);

      this.logger.log(`Tenant fully initialized: ${tenant.id}`);

      return tenant;
    } catch (error) {
      this.logger.error(`Failed to create tenant: ${error.message}`, error);
      throw error;
    }
  }

  async getTenantBySubdomain(subdomain: string) {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      const [tenant] = await masterDb
        .select()
        .from(tenants)
        .where(eq(tenants.subdomain, subdomain))
        .limit(1);

      return tenant || null;
    } catch (error) {
      this.logger.error(`Failed to get tenant by subdomain: ${error.message}`, error);
      throw error;
    }
  }

  async getTenantById(tenantId: string) {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      const [tenant] = await masterDb
        .select()
        .from(tenants)
        .where(eq(tenants.id, tenantId))
        .limit(1);

      if (!tenant) {
        throw new NotFoundException(`Tenant not found: ${tenantId}`);
      }

      return tenant;
    } catch (error) {
      this.logger.error(`Failed to get tenant by ID: ${error.message}`, error);
      throw error;
    }
  }

  async getAllTenants() {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      return await masterDb.select().from(tenants);
    } catch (error) {
      this.logger.error(`Failed to get all tenants: ${error.message}`, error);
      throw error;
    }
  }

  async updateTenant(tenantId: string, data: Partial<{ name: string; isActive: boolean }>) {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      const [updated] = await masterDb
        .update(tenants)
        .set({ 
          ...data, 
          updatedAt: new Date() 
        })
        .where(eq(tenants.id, tenantId))
        .returning();

      if (!updated) {
        throw new NotFoundException(`Tenant not found: ${tenantId}`);
      }

      this.logger.log(`Updated tenant: ${tenantId}`);

      return updated;
    } catch (error) {
      this.logger.error(`Failed to update tenant: ${error.message}`, error);
      throw error;
    }
  }

  async deleteTenant(tenantId: string) {
    const masterDb = this.masterDatabaseService.getDatabase();

    try {
      // Delete tenant schema and all data
      await this.tenantConnectionService.deleteTenantSchema(tenantId);

      // Delete tenant record from master database
      await masterDb
        .delete(tenants)
        .where(eq(tenants.id, tenantId));

      this.logger.log(`Deleted tenant: ${tenantId}`);

      return { success: true, message: 'Tenant deleted successfully' };
    } catch (error) {
      this.logger.error(`Failed to delete tenant: ${error.message}`, error);
      throw error;
    }
  }

  async deactivateTenant(tenantId: string) {
    return this.updateTenant(tenantId, { isActive: false });
  }

  async activateTenant(tenantId: string) {
    return this.updateTenant(tenantId, { isActive: true });
  }

  async getCurrentTenantConnection() {
    const tenantId = this.tenantContext.getTenantId();
    
    if (!tenantId) {
      throw new Error('No tenant context available');
    }

    // Verify tenant is active
    const tenant = await this.getTenantById(tenantId);
    if (!tenant.isActive) {
      throw new Error('Tenant is inactive');
    }

    return this.tenantConnectionService.getTenantConnection(tenantId);
  }

  getCurrentTenantId(): string {
    const tenantId = this.tenantContext.getTenantId();
    
    if (!tenantId) {
      throw new Error('No tenant context available');
    }

    return tenantId;
  }
}