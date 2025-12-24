// database/migrations/run-migrations.ts
import { tenants } from '../schemas/master.schema';
import { TenantConnectionService } from '../tenant-connection.service';

export async function runMigrationsForAllTenants(
  connectionService: TenantConnectionService,
) {
  const masterDb = connectionService.getTenantConnection('master');
  
  // Get all tenants
  const allTenants = await (await masterDb).select().from(tenants);

  // Run migrations for each tenant
  for (const tenant of allTenants) {
    await connectionService.runTenantMigrations(tenant.id);
  }
}