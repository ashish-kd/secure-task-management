import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User, Role, Organization } from '../entities';
import { AuthModule as SharedAuthModule } from '@secure-task-management/auth';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Organization]),
    SharedAuthModule.register({
      jwtSecret: process.env.JWT_SECRET || 'secure-task-management-secret-key-change-in-production',
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}

