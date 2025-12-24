
// ============================================================
// FILE: products/dto/update-stock.dto.ts
// ============================================================
import { IsNumber, IsIn, Min } from 'class-validator';

export class UpdateStockDto {
  @IsNumber()
  @Min(0)
  quantity: number;

  @IsIn(['add', 'subtract', 'set'])
  operation: 'add' | 'subtract' | 'set';
}