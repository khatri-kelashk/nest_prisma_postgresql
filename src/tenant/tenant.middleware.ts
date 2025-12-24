// tenant/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantContext } from './tenant.context';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private readonly tenantContext: TenantContext) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Option 1: From subdomain
    const subdomain = req.hostname.split('.')[0];
    
    // Option 2: From custom header
    const tenantId = req.headers['x-tenant-id'] as string;
    
    // Option 3: From JWT token (after auth)
    // const tenantId = req.user?.tenantId;

    if (tenantId) {
      this.tenantContext.setTenantId(tenantId);
    }

    next();
  }
}