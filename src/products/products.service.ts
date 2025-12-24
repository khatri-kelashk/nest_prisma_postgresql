import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantService } from '../tenant/tenant.service';
import { products } from '../database/schemas/tenant.schema';
import { eq } from 'drizzle-orm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly tenantService: TenantService) {}

  async create(createProductDto: CreateProductDto) {
    const db = await this.tenantService.getCurrentTenantConnection();

    const [product] = await db
      .insert(products)
      .values({
        name: createProductDto.name,
        description: createProductDto.description,
        price: createProductDto.price,
        // stock: createProductDto.stock || 0,
      })
      .returning();

    return product;
  }

  async findAll() {
    const db = await this.tenantService.getCurrentTenantConnection();
    return db.select().from(products);
  }

  async findOne(id: string) {
    const db = await this.tenantService.getCurrentTenantConnection();

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) {
      throw new NotFoundException(`Product not found: ${id}`);
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const db = await this.tenantService.getCurrentTenantConnection();

    const [updated] = await db
      .update(products)
      .set(updateProductDto)
      .where(eq(products.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException(`Product not found: ${id}`);
    }

    return updated;
  }

  async remove(id: string) {
    const db = await this.tenantService.getCurrentTenantConnection();

    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!deleted) {
      throw new NotFoundException(`Product not found: ${id}`);
    }

    return { success: true, message: 'Product deleted successfully' };
  }
}
// // products/products.service.ts
// import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
// import { TenantService } from '../tenant/tenant.service';
// import { products } from '../database/schemas/tenant.schema';
// import { eq, ilike, and, gte, lte, sql, desc, asc } from 'drizzle-orm';
// import { CreateProductDto } from './dto/create-product.dto';
// import { UpdateProductDto } from './dto/update-product.dto';
// import { FilterProductsDto } from './dto/filter-products.dto';

// @Injectable()
// export class ProductsService {
//   private readonly logger = new Logger(ProductsService.name);

//   constructor(private readonly tenantService: TenantService) {}

//   /**
//    * Create a new product for the current tenant
//    */
//   async create(createProductDto: CreateProductDto) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const [product] = await db
//         .insert(products)
//         .values({
//           name: createProductDto.name,
//           description: createProductDto.description,
//           price: createProductDto.price,
//           stock: createProductDto.stock || 0,
//         })
//         .returning();

//       this.logger.log(`Product created: ${product.id} (${product.name}) for tenant: ${tenantId}`);
      
//       return product;
//     } catch (error) {
//       this.logger.error(`Failed to create product for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to create product');
//     }
//   }

//   /**
//    * Find all products for the current tenant with optional filtering
//    */
//   async findAll(filterDto?: FilterProductsDto) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       let query = db.select().from(products);

//       // Apply filters if provided
//       if (filterDto) {
//         const conditions = [];

//         // Search by product name
//         if (filterDto.search) {
//           conditions.push(
//             ilike(products.name, `%${filterDto.search}%`)
//           );
//         }

//         // Filter by minimum price
//         if (filterDto.minPrice !== undefined) {
//           conditions.push(
//             gte(sql`CAST(${products.price} AS DECIMAL)`, sql`${filterDto.minPrice}`)
//           );
//         }

//         // Filter by maximum price
//         if (filterDto.maxPrice !== undefined) {
//           conditions.push(
//             lte(sql`CAST(${products.price} AS DECIMAL)`, sql`${filterDto.maxPrice}`)
//           );
//         }

//         // Apply all conditions
//         if (conditions.length > 0) {
//           query = query.where(and(...conditions)) as any;
//         }

//         // Sorting
//         if (filterDto.sortBy) {
//           const sortOrder = filterDto.sortOrder === 'asc' ? asc : desc;
          
//           switch (filterDto.sortBy) {
//             case 'name':
//               query = query.orderBy(sortOrder(products.name)) as any;
//               break;
//             case 'price':
//               query = query.orderBy(sortOrder(products.price)) as any;
//               break;
//             case 'stock':
//               query = query.orderBy(sortOrder(products.stock)) as any;
//               break;
//             case 'createdAt':
//               query = query.orderBy(sortOrder(products.createdAt)) as any;
//               break;
//             default:
//               query = query.orderBy(desc(products.createdAt)) as any;
//           }
//         } else {
//           // Default sorting by creation date (newest first)
//           query = query.orderBy(desc(products.createdAt)) as any;
//         }

//         // Pagination
//         if (filterDto.page && filterDto.limit) {
//           const offset = (filterDto.page - 1) * filterDto.limit;
//           query = query.limit(filterDto.limit).offset(offset) as any;
//         }
//       } else {
//         // Default: sort by creation date if no filters provided
//         query = query.orderBy(desc(products.createdAt)) as any;
//       }

//       const result = await query;
      
//       this.logger.log(`Retrieved ${result.length} products for tenant: ${tenantId}`);
      
//       return result;
//     } catch (error) {
//       this.logger.error(`Failed to retrieve products for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to retrieve products');
//     }
//   }

//   /**
//    * Find a single product by ID
//    */
//   async findOne(id: string) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const [product] = await db
//         .select()
//         .from(products)
//         .where(eq(products.id, id))
//         .limit(1);

//       if (!product) {
//         throw new NotFoundException(`Product with ID "${id}" not found`);
//       }

//       this.logger.log(`Retrieved product: ${id} for tenant: ${tenantId}`);
      
//       return product;
//     } catch (error) {
//       if (error instanceof NotFoundException) {
//         throw error;
//       }
//       this.logger.error(`Failed to retrieve product ${id} for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to retrieve product');
//     }
//   }

//   /**
//    * Update a product by ID
//    */
//   async update(id: string, updateProductDto: UpdateProductDto) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       // Verify product exists first
//       await this.findOne(id);

//       const [updated] = await db
//         .update(products)
//         .set({
//           ...updateProductDto,
//           updatedAt: new Date(),
//         })
//         .where(eq(products.id, id))
//         .returning();

//       if (!updated) {
//         throw new NotFoundException(`Product with ID "${id}" not found`);
//       }

//       this.logger.log(`Product updated: ${id} (${updated.name}) for tenant: ${tenantId}`);
      
//       return updated;
//     } catch (error) {
//       if (error instanceof NotFoundException) {
//         throw error;
//       }
//       this.logger.error(`Failed to update product ${id} for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to update product');
//     }
//   }

//   /**
//    * Delete a product by ID
//    */
//   async remove(id: string) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       // Verify product exists first
//       const product = await this.findOne(id);

//       const [deleted] = await db
//         .delete(products)
//         .where(eq(products.id, id))
//         .returning();

//       if (!deleted) {
//         throw new NotFoundException(`Product with ID "${id}" not found`);
//       }

//       this.logger.log(`Product deleted: ${id} (${product.name}) for tenant: ${tenantId}`);
      
//       return deleted;
//     } catch (error) {
//       if (error instanceof NotFoundException) {
//         throw error;
//       }
//       this.logger.error(`Failed to delete product ${id} for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to delete product');
//     }
//   }

//   /**
//    * Get total count of products for the current tenant
//    */
//   async getProductCount(): Promise<number> {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const result = await db
//         .select({ count: sql<number>`count(*)::int` })
//         .from(products);

//       const count = result[0]?.count || 0;
      
//       this.logger.log(`Total products count: ${count} for tenant: ${tenantId}`);
      
//       return count;
//     } catch (error) {
//       this.logger.error(`Failed to get product count for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to get product count');
//     }
//   }

//   /**
//    * Get products with low stock
//    */
//   async getLowStockProducts(threshold: number = 10) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const result = await db
//         .select()
//         .from(products)
//         .where(lte(products.stock, threshold))
//         .orderBy(asc(products.stock));

//       this.logger.log(`Retrieved ${result.length} low stock products for tenant: ${tenantId}`);
      
//       return result;
//     } catch (error) {
//       this.logger.error(`Failed to get low stock products for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to retrieve low stock products');
//     }
//   }

//   /**
//    * Update product stock
//    */
//   async updateStock(id: string, quantity: number, operation: 'add' | 'subtract' | 'set') {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       // Get current product
//       const product = await this.findOne(id);
      
//       let newStock: number;

//       switch (operation) {
//         case 'add':
//           newStock = product.stock + quantity;
//           break;
//         case 'subtract':
//           newStock = product.stock - quantity;
//           if (newStock < 0) {
//             throw new BadRequestException('Insufficient stock');
//           }
//           break;
//         case 'set':
//           newStock = quantity;
//           if (newStock < 0) {
//             throw new BadRequestException('Stock cannot be negative');
//           }
//           break;
//         default:
//           throw new BadRequestException('Invalid operation');
//       }

//       const [updated] = await db
//         .update(products)
//         .set({
//           stock: newStock,
//           updatedAt: new Date(),
//         })
//         .where(eq(products.id, id))
//         .returning();

//       this.logger.log(
//         `Stock updated for product ${id}: ${product.stock} -> ${newStock} (${operation}) for tenant: ${tenantId}`
//       );
      
//       return updated;
//     } catch (error) {
//       if (error instanceof NotFoundException || error instanceof BadRequestException) {
//         throw error;
//       }
//       this.logger.error(`Failed to update stock for product ${id} for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to update stock');
//     }
//   }

//   /**
//    * Bulk delete products
//    */
//   async bulkDelete(ids: string[]) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const deleted = await db
//         .delete(products)
//         .where(sql`${products.id} = ANY(${ids})`)
//         .returning();

//       this.logger.log(`Bulk deleted ${deleted.length} products for tenant: ${tenantId}`);
      
//       return {
//         deletedCount: deleted.length,
//         deletedIds: deleted.map(p => p.id),
//       };
//     } catch (error) {
//       this.logger.error(`Failed to bulk delete products for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to bulk delete products');
//     }
//   }

//   /**
//    * Get product statistics
//    */
//   async getStatistics() {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const result = await db
//         .select({
//           totalProducts: sql<number>`count(*)::int`,
//           totalValue: sql<number>`sum(CAST(${products.price} AS DECIMAL) * ${products.stock})`,
//           averagePrice: sql<number>`avg(CAST(${products.price} AS DECIMAL))`,
//           totalStock: sql<number>`sum(${products.stock})::int`,
//           lowStockCount: sql<number>`count(*) FILTER (WHERE ${products.stock} <= 10)::int`,
//         })
//         .from(products);

//       const stats = result[0];
      
//       this.logger.log(`Retrieved product statistics for tenant: ${tenantId}`);
      
//       return {
//         totalProducts: stats.totalProducts || 0,
//         totalValue: parseFloat(stats.totalValue?.toString() || '0'),
//         averagePrice: parseFloat(stats.averagePrice?.toString() || '0'),
//         totalStock: stats.totalStock || 0,
//         lowStockCount: stats.lowStockCount || 0,
//       };
//     } catch (error) {
//       this.logger.error(`Failed to get statistics for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to retrieve statistics');
//     }
//   }

//   /**
//    * Search products by multiple criteria
//    */
//   async search(searchTerm: string) {
//     const db = await this.tenantService.getCurrentTenantConnection();
//     const tenantId = this.tenantService.getCurrentTenantId();

//     try {
//       const result = await db
//         .select()
//         .from(products)
//         .where(
//           sql`${products.name} ILIKE ${`%${searchTerm}%`} OR ${products.description} ILIKE ${`%${searchTerm}%`}`
//         )
//         .orderBy(desc(products.createdAt));

//       this.logger.log(`Search found ${result.length} products for term "${searchTerm}" for tenant: ${tenantId}`);
      
//       return result;
//     } catch (error) {
//       this.logger.error(`Failed to search products for tenant: ${tenantId}`, error.stack);
//       throw new BadRequestException('Failed to search products');
//     }
//   }
// }