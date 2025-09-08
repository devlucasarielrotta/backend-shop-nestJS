import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from './entities/user.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  imports: [TypeOrmModule.forFeature([User]),
    ConfigModule,
    PassportModule.register({
      defaultStrategy: 'jwt', // Default strategy for authentication
      session: false, // Disable session support
    }), 

    JwtModule.registerAsync({
      imports:[ConfigModule],
      inject:[ConfigService],
      useFactory:(configService:ConfigService) => {
        // console.log(configService.get('JWT_SECRET'))
        return {
          secret: configService.get('JWT_SECRET') ,
          signOptions: { expiresIn: '1d' }, // Token expiration time
        }
      }
    })
  ],
  // JwtModule.register({
  // 
  // })], // Assuming you have a User entity
  
  exports: [TypeOrmModule, JwtStrategy, PassportModule,JwtModule], // Exporting AuthService if needed in other modules
})
export class AuthModule {}
