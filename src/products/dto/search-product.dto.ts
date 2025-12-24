import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class SearchProductDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  q: string;
}