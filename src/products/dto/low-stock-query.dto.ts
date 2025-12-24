import { IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class LowStockQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  threshold?: number = 10;
}
