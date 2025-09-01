import { Injectable } from '@nestjs/common';
import { ProductsService } from 'src/products/products.service';
import { initialData, SeedData } from './data/seed-data';

@Injectable()
export class SeedService {
  constructor(
    private readonly productsService: ProductsService, // Replace 'any' with the actual type of ProductsService
  ){

  }
  async runSeed(){
    await this.insertNewProducts();
    return 'Seed executed';
  }

  private async insertNewProducts() {
     await this.productsService.deleteAllProducts();
     
     const seedProductos = initialData.products;
     const insertPromises: Promise<unknown>[] = [];
     
     seedProductos.forEach(product => {  
       insertPromises.push(this.productsService.create(product ));
     });

     await Promise.all(insertPromises);
     return true;
  }
}
