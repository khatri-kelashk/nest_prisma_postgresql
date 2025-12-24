import { Module, Global } from '@nestjs/common';
import { TenantContext } from './tenant.context';
import { TenantService } from './tenant.service';
import { TenantMiddleware } from './tenant.middleware';
import { TenantController } from './tenant.controller';
import { DatabaseModule } from '../database/database.module';

@Global() // Make TenantContext available globally
@Module({
  imports: [DatabaseModule],
  providers: [
    TenantContext,
    TenantService,
    TenantMiddleware,
  ],
  controllers: [TenantController],
  exports: [
    TenantContext,
    TenantService,
    TenantMiddleware,
  ],
})
export class TenantModule {}