// products/products.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  ParseArrayPipe
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductsDto } from './dto/filter-products.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Create a new product
   * POST /products
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);
    return {
      success: true,
      data: product,
      message: 'Product created successfully',
    };
  }

  /**
   * Get all products with optional filtering, sorting, and pagination
   * GET /products?search=laptop&minPrice=100&maxPrice=1000&page=1&limit=10&sortBy=price&sortOrder=asc
   */
  @Get()
  async findAll(@Query() filterDto: FilterProductsDto) {
    const products = await this.productsService.findAll();
    // const totalCount = await this.productsService.getProductCount();
    
    return {
      success: true,
      data: products,
      pagination: {
        page: filterDto.page || 1,
        limit: filterDto.limit || 10,
        // total: totalCount,
        // totalPages: Math.ceil(totalCount / (filterDto.limit || 10)),
      },
    };
  }

  /**
   * Get product statistics
   * GET /products/statistics/summary
   */
  // @Get('statistics/summary')
  // async getStatistics() {
  //   const stats = await this.productsService.getStatistics();
  //   return {
  //     success: true,
  //     data: stats,
  //   };
  // }

  /**
   * Get low stock products
   * GET /products/stock/low?threshold=10
   */
  // @Get('stock/low')
  // async getLowStockProducts(
  //   @Query('threshold', new ParseIntPipe({ optional: true })) threshold?: number
  // ) {
  //   const products = await this.productsService.getLowStockProducts(threshold);
  //   return {
  //     success: true,
  //     data: products,
  //     count: products.length,
  //   };
  // }
  /**
   * Search products
   * GET /products/search?q=laptop
   */
  // @Get('search/query')
  // async search(@Query('q') searchTerm: string) {
  //   const products = await this.productsService.search(searchTerm);
  //   return {
  //     success: true,
  //     data: products,
  //     count: products.length,
  //   };
  // }

  /**
   * Get total product count
   * GET /products/count/total
   */
  // @Get('count/total')
  // async getCount() {
  //   const count = await this.productsService.getProductCount();
  //   return {
  //     success: true,
  //     data: { count },
  //   };
  // }


  /**
   * Get a single product by ID
   * GET /products/:id
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOne(id);
    return {
      success: true,
      data: product,
    };
  }

  /**
   * Update a product
   * PATCH /products/:id
   */
  @Patch(':id')
  async update(
    @Param('id') id: string, 
    @Body() updateProductDto: UpdateProductDto
  ) {
    const product = await this.productsService.update(id, updateProductDto);
    return {
      success: true,
      data: product,
      message: 'Product updated successfully',
    };
  }

  /**
   * Update product stock
   * PATCH /products/:id/stock
   * Body: { quantity: 10, operation: 'add' | 'subtract' | 'set' }
  //  */
  // @Patch(':id/stock')
  // async updateStock(
  //   @Param('id') id: string,
  //   @Body() body: { quantity: number; operation: 'add' | 'subtract' | 'set' }
  // ) {
  //   const product = await this.productsService.updateStock(
  //     id,
  //     body.quantity,
  //     body.operation
  //   );
  //   return {
  //     success: true,
  //     data: product,
  //     message: 'Stock updated successfully',
  //   };
  // }

  /**
   * Delete a product
   * DELETE /products/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    await this.productsService.remove(id);
    return {
      success: true,
      message: 'Product deleted successfully',
    };
  }

  /**
   * Bulk delete products
   * DELETE /products/bulk
   * Body: { ids: ['id1', 'id2', 'id3'] }
   */
  // @Delete('bulk/delete')
  // @HttpCode(HttpStatus.OK)
  // async bulkDelete(
  //   @Body('ids', new ParseArrayPipe({ items: String })) ids: string[]
  // ) {
  //   const result = await this.productsService.bulkDelete(ids);
  //   return {
  //     success: true,
  //     data: result,
  //     message: `Successfully deleted ${result.deletedCount} products`,
  //   };
  // }
}