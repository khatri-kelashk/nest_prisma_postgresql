import { 
  IsString, 
  IsOptional, 
  IsNumber, 
  Min,
  MaxLength 
} from 'class-validator';

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  price?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  stock?: number;

  updatedAt?: Date;
}