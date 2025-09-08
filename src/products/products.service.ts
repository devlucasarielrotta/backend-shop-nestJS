import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate as isUUID } from 'uuid';
import { DataSource, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('ProdductsService');
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,
    
    private readonly datasource: DataSource,
 
  ) {}

  async create(createProductDto: CreateProductDto, user:User) {
    try{
      const {images=[],...productDetails}= createProductDto
      const product = this.productRepository.create({...productDetails, 
        images:images.map(image => this.productImageRepository.create({url:image})),
        user
      });
      await this.productRepository.save(product);
      return {
        ...product,
        images
      };
    }catch(error){
      
      this.handleExceptions(error);
    }
  }

  async findAll(pagination: PaginationDto) {
    try{
      const {limit = 10, offset = 0} = pagination;
      const products = await this.productRepository.find({
        take: limit,
        skip: offset,
        relations: {
          images: true,
        }
      });
      return products.map(product => ({
        ...product,
        images: product.images!.map(image => image.url)
      }));
    }catch(error){
      this.handleExceptions(error);
    }
   
  }

  async findOne(term: string) {
    try{
      let product: Product | null = null;

      if(isUUID(term)) {
        product = await this.productRepository.findOneBy({id:term});
      }else {
        const queryBuilder =  this.productRepository.createQueryBuilder('product');
        product = await queryBuilder.where(`UPPER(title) =:title or slug =:slug`,{
          title: term.toUpperCase(),
          slug:term.toLowerCase()
        })
        .leftJoinAndSelect('product.images', 'productImage')
        .getOne();
      }
     
      return product;
    }catch(error){
      this.handleExceptions(error);
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto, user:User) {
      const {images, ...toUpdate} = updateProductDto;

      const product = await this.productRepository.preload({
        id:id,
        ...toUpdate       
      })
      
      if(!product) throw new NotFoundException(`Product with id: ${id} not found`)

      const queryRunner = this.datasource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        if(images) {
          // Delete current images
          await queryRunner.manager.delete(ProductImage, {product: {id}});
          product.images = images.map(image => this.productImageRepository.create({url:image}));
        }
        // }else {
        //   product.images = await this.productImageRepository.findBy({product: {id}});
        // }
        product.user = user;
        await queryRunner.manager.save(product);
        await queryRunner.commitTransaction();
        await queryRunner.release();

        // return product
        return this.findOnePlain(id);
      
      } catch (error) {
        
        await queryRunner.rollbackTransaction();
        await queryRunner.release();
        this.handleExceptions(error)
      } 

        
  }

async findOnePlain(term: string) {
  const product = await this.findOne(term);

  if (!product) {
    throw new NotFoundException(`Product with term: ${term} not found`);
  }

  const { images = [], ...rest } = product;

  return {
    ...rest,
    images: images.map(image => image.url)
  };  
}

  async remove(id: string) {
    const product = await this.findOne(id);
  
    await this.productRepository.delete(product!.id);
   
  }

  private handleExceptions(error: any) {
     if (error instanceof NotFoundException || error instanceof BadRequestException) {
    throw error;
  }
  
    if(error.code === '23505') {
      throw new BadRequestException(error.detail);
    }
    this.logger.error(error);
    throw new InternalServerErrorException('Unexpected error, check server logs');
  }

  async deleteAllProducts(){
    const query = this.productRepository.createQueryBuilder('product');
    try {
      await query
        .delete()
        .where({})
        .execute();
    } catch (error) {
      this.handleExceptions(error);
    }
  }
}
