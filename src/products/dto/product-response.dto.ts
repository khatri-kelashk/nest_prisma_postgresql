export class ProductResponseDto {
  id: string;
  name: string;
  description?: string;
  price: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}