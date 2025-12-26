import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Sale, SaleDocument } from '../sales/schemas/sale.schema';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Sale.name) private saleModel: Model<SaleDocument>,
  ) {}

  async run() {
    // Limpia (opcional)
    await this.saleModel.deleteMany({});
    await this.productModel.deleteMany({});

    // 1) Productos base
    const products = await this.productModel.insertMany([
      { name: 'Café Americano', price: 35, active: true },
      { name: 'Café Latte', price: 55, active: true },
      { name: 'Capuccino', price: 60, active: true },
      { name: 'Té Chai', price: 65, active: true },
      { name: 'Pan dulce', price: 25, active: true },
      { name: 'Sándwich', price: 75, active: true },
    ]);

    // 2) Ventas “realistas” en diferentes días
    const now = new Date();
    const daysBack = 30; // 30 días hacia atrás

    const salesToCreate: Partial<SaleDocument>[] = [];

    function randomInt(min: number, max: number) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    for (let d = 0; d < daysBack; d++) {
      // fecha del día (d días atrás)
      const soldAt = new Date(now);
      soldAt.setDate(now.getDate() - d);
      soldAt.setHours(randomInt(8, 20), randomInt(0, 59), 0, 0);

      // cuántas ventas ese día
      const salesThatDay = randomInt(1, 6);

      for (let s = 0; s < salesThatDay; s++) {
        const itemsCount = randomInt(1, 4);

        const items: any[] = [];
        let total = 0;

        for (let i = 0; i < itemsCount; i++) {
          const p = products[randomInt(0, products.length - 1)];
          const qty = randomInt(1, 3);
          const unitPrice = p.price;
          const subtotal = unitPrice * qty;
          total += subtotal;

          items.push({
            productId: new Types.ObjectId(p._id),
            qty,
            unitPrice,
            subtotal,
          });
        }

        salesToCreate.push({ items, total, soldAt });
      }
    }

    await this.saleModel.insertMany(salesToCreate);

    return {
      ok: true,
      products: products.length,
      sales: salesToCreate.length,
    };
  }
}
