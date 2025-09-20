import { Module, DynamicModule } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt/jwt.strategy';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { OrganizationAccessGuard } from './guards/organization-access.guard';
import { AuditLoggerInterceptor } from './interceptors/audit-logger.interceptor';

export interface AuthModuleOptions {
  jwtSecret: string;
  jwtExpiresIn?: string;
}

@Module({})
export class AuthModule {
  static register(options: AuthModuleOptions): DynamicModule {
    return {
      module: AuthModule,
      imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
          secret: options.jwtSecret || 'your-secret-key-for-development',
          signOptions: {
            expiresIn: options.jwtExpiresIn || '1h',
          },
        }),
      ],
      providers: [
        JwtStrategy,
        JwtAuthGuard,
        RolesGuard,
        PermissionsGuard,
        OrganizationAccessGuard,
        AuditLoggerInterceptor,
      ],
      exports: [
        JwtModule,
        JwtStrategy,
        JwtAuthGuard,
        RolesGuard,
        PermissionsGuard,
        OrganizationAccessGuard,
        AuditLoggerInterceptor,
      ],
    };
  }
}

// Export all components for external use
export * from './jwt/jwt.strategy';
export * from './jwt/jwt-auth.guard';
export * from './decorators/roles.decorator';
export * from './guards/roles.guard';
export * from './decorators/permissions.decorator';
export * from './guards/permissions.guard';
export * from './guards/organization-access.guard';
export * from './interceptors/audit-logger.interceptor';