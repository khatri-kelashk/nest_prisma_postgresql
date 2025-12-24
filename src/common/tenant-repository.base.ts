// common/tenant-repository.base.ts
import { eq } from 'drizzle-orm';
import { Injectable } from '@nestjs/common';
import { TenantService } from '../tenant/tenant.service';

@Injectable()
export abstract class TenantRepository<T> {
  constructor(protected readonly tenantService: TenantService) {}

  protected async getDb() {
    return this.tenantService.getCurrentTenantConnection();
  }

  // Add common CRUD methods here
  async findAll(table: any) {
    const db = await this.getDb();
    return db.select().from(table);
  }

  async findById(table: any, id: string) {
    const db = await this.getDb();
    return db.select().from(table).where(eq(table.id, id));
  }
}