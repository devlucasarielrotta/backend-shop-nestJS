import { BeforeInsert, BeforeUpdate, Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ProductImage } from "./product-image.entity";
import { User } from "src/auth/entities/user.entity";
import { ApiProperty } from "@nestjs/swagger";

@Entity({ name: 'products' })
export class Product {

    @ApiProperty({
        example:'ccc-aaaa-dddd-eeee',
        description: 'Product id',
        uniqueItems: true
    })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example:'Licuadora',
        description: 'Product titule',
        uniqueItems: true
    })
    @Column('text', {
        unique: true,
    })
    title: string;
          @ApiProperty({
        example:0,
        description: 'Product price',
        
    })
    @Column('float', {
        default: 0,
    })
    price: number;
    @ApiProperty({
        example:'Con 5 aspas',
        description: 'Product descripction',
        
    })
    @Column({
        type: 'text',
        nullable: true,
    })
    description: string;
    @ApiProperty()
    @Column('text', {
        unique: true,
    })
    slug: string;
    @ApiProperty()
    @Column('int', {
        default: 0,
    })
    stock: number;
    @ApiProperty()
    @Column('text', {
        array: true,
    })
    sizes: string[]
    @ApiProperty()
    @Column('text')
    gender: string;
    @ApiProperty()
    @Column({
        type: 'text',
        array: true,
        default: []
    })
    tags: string[];
    @ApiProperty()
    @OneToMany(() => ProductImage, (productImage) => productImage.product, {
        cascade: true, eager: true
    })
    images?: ProductImage[];
    @ManyToOne(
        () => User,
        (usuario) => usuario.product,
        { eager: true }
    )
    user: User
    @BeforeInsert()
    checkSlug() {
        if (!this.slug) {
            this.slug = this.title.toLowerCase().replaceAll(' ', '_').replaceAll("'", '');
        } else {
            this.slug = this.slug.toLowerCase().replaceAll(' ', '_').replaceAll("'", '');
        }
    }

    @BeforeUpdate()
    checkSlugUpdate() {

        this.slug = this.title.toLowerCase().replaceAll(' ', '_').replaceAll("'", '');

    }
}
