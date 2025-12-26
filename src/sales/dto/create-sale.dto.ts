import { Type } from 'class-transformer';
import { ArrayMinSize, IsInt, IsMongoId, IsNumber, Min, ValidateNested } from 'class-validator';

class SaleItemDto {
  @IsMongoId()
  productId: string;

  @IsInt()
  @Min(1)
  qty: number;
}

export class CreateSaleDto {
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SaleItemDto)
  items: SaleItemDto[];
}
