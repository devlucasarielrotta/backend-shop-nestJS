import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { LoginUserDto } from './dto/login-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>, // Assuming you are using TypeORM
  ){}

  async create(createUserDto: CreateUserDto) {
    try{
      const { password ,...userData} = createUserDto; // Extract the password from the DTO

      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10), // Hash the password before saving
      }); // Create a new user instance

      await this.userRepository.save(user); // Save the user to the database
      const {password:pass,...userIfo} = user // Remove the password from the response for security reasons

      return userIfo;
    }catch(error){
      this.handleDBErrors(error); // Handle any database errors
    }

  }
  
  async login(loginUserDto: LoginUserDto) {
    try{
      const { email, password } = loginUserDto; // Extract email and password from the DTO

      const user = await this.userRepository.findOne({ where: { email } , select:{email:true,password:true}}); // Find the user by email

      if (!user) {
        throw new UnauthorizedException('Invalid credentials (email)'); // If user not found, throw an error
      }

      if (!bcrypt.compareSync(password, user.password)) {
        throw new BadRequestException('Invalid credentials (password)'); // If password does not match, throw an error
      }

     
      return user; // Return the user information
    }catch(error){
      this.handleDBErrors(error); // Handle any database errors
    }
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23505') { // Unique constraint violation
      throw new BadRequestException('User already exists');
    }
    throw new InternalServerErrorException('Database error');
  }
}
