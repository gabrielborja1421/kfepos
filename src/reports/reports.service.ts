import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sale, SaleDocument } from '../sales/schemas/sale.schema';

@Injectable()
export class ReportsService {
  constructor(@InjectModel(Sale.name) private saleModel: Model<SaleDocument>) {}

  // 2.1 Productos vendidos en un periodo
  soldProductsByDateRange(from: string, to: string) {
    const fromDate = new Date(from);
    const toDate = new Date(to);

    return this.saleModel.aggregate([
      { $match: { soldAt: { $gte: fromDate, $lte: toDate } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          qtySold: { $sum: '$items.qty' },
          revenue: { $sum: '$items.subtotal' },
        },
      },
      { $sort: { revenue: -1 } },
      // opcional: join con products
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          productId: '$product._id',
          name: '$product.name',
          category: '$product.category',
          qtySold: 1,
          revenue: 1,
        },
      },
    ]);
  }

  // 2.2 Top 3 productos más vendidos (por cantidad)
  top3Products() {
    return this.saleModel.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          qtySold: { $sum: '$items.qty' },
        },
      },
      { $sort: { qtySold: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          productId: '$product._id',
          name: '$product.name',
          qtySold: 1,
        },
      },
    ]);
  }

  // 2.3 Datos para gráfica: ventas por producto (revenue)
  salesChartByProduct(from?: string, to?: string) {
    const match: any = {};
    if (from && to) match.soldAt = { $gte: new Date(from), $lte: new Date(to) };

    return this.saleModel.aggregate([
      Object.keys(match).length ? { $match: match } : { $match: {} },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          revenue: { $sum: '$items.subtotal' },
        },
      },
      { $sort: { revenue: -1 } },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 0,
          label: '$product.name',
          value: '$revenue',
        },
      },
    ]);
  }
}
