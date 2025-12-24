import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Param, 
  HttpException, 
  HttpStatus,
  UseGuards,
  Delete,
  Patch 
} from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  async createTenant(@Body() createTenantDto: CreateTenantDto) {
    try {
      const tenant = await this.tenantService.createTenant(
        createTenantDto.name,
        createTenantDto.subdomain,
      );
      
      return {
        success: true,
        data: tenant,
        message: 'Tenant created successfully',
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create tenant',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get(':subdomain')
  async getTenantBySubdomain(@Param('subdomain') subdomain: string) {
    const tenant = await this.tenantService.getTenantBySubdomain(subdomain);
    
    if (!tenant) {
      throw new HttpException(
        {
          success: false,
          message: 'Tenant not found',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      success: true,
      data: tenant,
    };
  }

  @Get()
  async getAllTenants() {
    const tenants = await this.tenantService.getAllTenants();
    
    return {
      success: true,
      data: tenants,
      count: tenants.length,
    };
  }
  

  @Patch(':id/deactivate')
  async deactivateTenant(@Param('id') id: string) {
    const tenant = await this.tenantService.deactivateTenant(id);
    
    return {
      success: true,
      data: tenant,
      message: 'Tenant deactivated successfully',
    };
  }

  @Patch(':id/activate')
  async activateTenant(@Param('id') id: string) {
    const tenant = await this.tenantService.activateTenant(id);
    
    return {
      success: true,
      data: tenant,
      message: 'Tenant activated successfully',
    };
  }

  @Delete(':id')
  async deleteTenant(@Param('id') id: string) {
    const result = await this.tenantService.deleteTenant(id);
    
    return result;
  }
}