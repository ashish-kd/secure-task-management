import { Controller, Post, Body, UseGuards, Get, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  LoginDto,
  RegisterDto,
  CreateOrganizationDto,
  AuthResponseDto,
} from '@secure-task-management/data';
import { JwtAuthGuard, RolesGuard, Roles, AuditLoggerInterceptor } from '@secure-task-management/auth';
import { RoleType } from '@secure-task-management/data';

@Controller('auth')
@UseInterceptors(AuditLoggerInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.OWNER, RoleType.ADMIN)
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Post('organization')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.OWNER)
  async createOrganization(@Body() createOrgDto: CreateOrganizationDto) {
    return this.authService.createOrganization(createOrgDto);
  }
}

