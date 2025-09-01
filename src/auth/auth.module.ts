import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from './entities/user.entity';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  imports: [TypeOrmModule.forFeature([User]),
  PassportModule.register({
    defaultStrategy: 'jwt', // Default strategy for authentication
    session: false, // Disable session support
  }), 
  JwtModule.register({
    secret: process.env.JWT_SECRET ,
    signOptions: { expiresIn: '1h' }, // Token expiration time
  })], // Assuming you have a User entity
  exports: [TypeOrmModule], // Exporting AuthService if needed in other modules
})
export class AuthModule {}
