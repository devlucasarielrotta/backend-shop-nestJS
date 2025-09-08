import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, SetMetadata } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from './decoratos/get-user.decorator';
import { User } from './entities/user.entity';
import {  RawHeaders } from './decoratos/get-request.decorator';
import { UserRoleGuard } from './guards/user-role/user-role.guard';
import { RoleProtected } from './decoratos/role-protected.decorator';
import { ValidRoles } from './interfaces/valid-roles';
import { Auth } from './decoratos/auth.decorator';

@ApiTags('Auth')
@Controller('auth')
@Auth()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Post('login')
  loginuser(@Body() loginUserDto: LoginUserDto) {
    return this.authService.login(loginUserDto);
  }
  @Get('checkToken')
  @Auth()
  checkAuthStatus(
    @GetUser()user:User
  ){
    return this.authService.checkAuthStatus(user)
  }
  @Get('private')
  @UseGuards(AuthGuard())
  testingPrivateRoute(
    // @Req() request:Express.Request
    @RawHeaders() headers:string[],
    @GetUser() user:User,
    @GetUser('email') userEmail:string,
  ){
    console.log(headers)
    return {
      ok: true,
      message:'Ruta privada',
      user,
      userEmail
    }
  }

  @Get('private2')
  // @SetMetadata('roles',['admin','super-user'])
  @RoleProtected(ValidRoles.superUser) // setea metadata de roles
  @UseGuards(AuthGuard(), UserRoleGuard)
  testingPrivateRoute2(
    // @Req() request:Express.Request
    @RawHeaders() headers:string[],
    @GetUser() user:User,
    @GetUser('email') userEmail:string,
  ){
    console.log(headers)
    return {
      ok: true,
      message:'Ruta privada',
      user,
      userEmail,
      headers
    }
  }

   @Get('private3')
   @Auth(ValidRoles.admin)
  testingPrivateRoute3(
    // @Req() request:Express.Request
    @RawHeaders() headers:string[],
    @GetUser() user:User,
    @GetUser('email') userEmail:string,
  ){
    console.log(headers)
    return {
      ok: true,
      message:'Ruta privada',
      user,
      userEmail
    }
  }
}
