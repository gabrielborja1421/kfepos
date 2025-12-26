import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ProductsService } from '../products/products.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { Sale, SaleDocument } from './schemas/sale.schema';

type BuiltItem = {
  productId: Types.ObjectId;
  qty: number;
  unitPrice: number;
  subtotal: number;
};

@Injectable()
export class SalesService {
  constructor(
    @InjectModel(Sale.name) private saleModel: Model<SaleDocument>,
    private productsService: ProductsService,
  ) {}

  async create(dto: CreateSaleDto) {
    // 1) Cargar productos y “congelar” precio
    const itemsBuilt: BuiltItem[] = [];
    let total = 0;

    for (const it of dto.items) {
      if (!Types.ObjectId.isValid(it.productId)) {
        throw new BadRequestException(`productId inválido: ${it.productId}`);
      }

      const product = await this.productsService.findOne(it.productId);

      if (!product.active) {
        throw new BadRequestException(`Producto inactivo: ${product.name}`);
      }

      const unitPrice = product.price;
      const subtotal = unitPrice * it.qty;
      total += subtotal;

      itemsBuilt.push({
        productId: new Types.ObjectId(it.productId),
        qty: it.qty,
        unitPrice,
        subtotal,
      });
    }

    return this.saleModel.create({
      items: itemsBuilt,
      total,
      soldAt: new Date(),
    });
  }

  findAll() {
    return this.saleModel.find().sort({ soldAt: -1 }).limit(100);
  }
}
