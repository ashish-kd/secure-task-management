import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtPayloadDto, PermissionType, RoleType } from '@secure-task-management/data';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionType[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const payload = user as JwtPayloadDto;
    
    if (!payload) {
      throw new ForbiddenException('User not authenticated');
    }

    // Owner has all permissions
    if (payload.role === RoleType.OWNER) {
      return true;
    }

    const hasAllRequiredPermissions = requiredPermissions.every(permission => 
      payload.permissions.includes(permission)
    );

    if (!hasAllRequiredPermissions) {
      throw new ForbiddenException(`Missing required permissions: ${requiredPermissions.join(', ')}`);
    }

    return true;
  }
}
