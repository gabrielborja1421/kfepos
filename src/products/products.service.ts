import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private productModel: Model<ProductDocument>) {}

  create(dto: CreateProductDto) {
    return this.productModel.create(dto);
  }

  findAll() {
    return this.productModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Producto no válido');
    const p = await this.productModel.findById(id);
    if (!p) throw new NotFoundException('Producto no encontrado');
    return p;
  }

  async update(id: string, dto: UpdateProductDto) {
    const p = await this.productModel.findByIdAndUpdate(id, dto, { new: true });
    if (!p) throw new NotFoundException('Producto no encontrado');
    return p;
  }

  async remove(id: string) {
    const p = await this.productModel.findByIdAndDelete(id);
    if (!p) throw new NotFoundException('Producto no encontrado');
    return { ok: true };
  }
}
