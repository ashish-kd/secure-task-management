import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import * as dotenv from 'dotenv';
import { User, Organization, Role, Permission, Task, AuditLog } from '../entities';

dotenv.config();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_PATH || join(process.cwd(), 'secure-task-management.sqlite'),
      entities: [User, Organization, Role, Permission, Task, AuditLog],
      synchronize: true, // Auto-sync schema in development
      logging: process.env.NODE_ENV !== 'production',
    }),
  ],
})
export class DatabaseModule {}
