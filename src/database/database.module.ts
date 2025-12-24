import { Module, Global, OnModuleDestroy } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TenantConnectionService } from './tenant-connection.service';
import { MasterDatabaseService } from './master-database.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    TenantConnectionService,
    MasterDatabaseService,
  ],
  exports: [
    TenantConnectionService,
    MasterDatabaseService,
  ],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(
    private readonly tenantConnectionService: TenantConnectionService,
  ) {}

  async onModuleDestroy() {
    // Clean up all database connections when the module is destroyed
    await this.tenantConnectionService.closeAllConnections();
  }
}
