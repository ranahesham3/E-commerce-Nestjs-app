import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dtos/create-product.dto';
import { UpdateProductDto } from './dtos/update-product.dto';
import { Between, Like, Repository } from 'typeorm';
import { Product } from './product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly usersService: UsersService,
  ) {}

  /**
   * create new product
   * @param dto data for creating new product
   * @param userId id of the loggedin user (admin)
   * @returns the created product
   */
  async createNewProduct(dto: CreateProductDto, userId: number) {
    const user = await this.usersService.getCurrentUser(userId);
    const newProduct = this.productRepository.create({
      title: dto.title.toLowerCase(),
      description: dto.description,
      price: dto.price,
      user,
    });
    return await this.productRepository.save(newProduct);
  }

  /**
   * get all products
   * @returns all products
   */
  getAllProducts(title?: string, minPrice?: number, maxPrice?: number) {
    const filters = {
      ...(title ? { title: Like(`%${title}%`) } : {}),
      ...(minPrice && maxPrice ? { price: Between(minPrice, maxPrice) } : {}),
    };
    return this.productRepository.find({
      where: filters,
    });
  }
  /**
   * get one product
   * @param id id of the product
   * @returns product
   */
  async getOneBy(id: number) {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) throw new NotFoundException('Product is not found');
    return product;
  }

  /**
   * update product
   * @param id id of the product
   * @param updateProductDto data for updating the existing product
   * @returns updated product
   */
  async updateProduct(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.getOneBy(id);
    product.title = updateProductDto.title ?? product.title;
    product.description = updateProductDto.description ?? product.description;
    product.price = updateProductDto.price ?? product.price;

    return await this.productRepository.save(product);
  }

  /**
   * delete a product
   * @param id id of the product
   * @returns success message
   */
  async deleteProduct(id: number) {
    await this.getOneBy(id);
    await this.productRepository.delete({ id });
    return { message: `product with id =${id} deleted successfully` };
  }
}
