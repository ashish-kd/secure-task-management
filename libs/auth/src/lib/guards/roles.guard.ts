import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtPayloadDto, RoleType } from '@secure-task-management/data';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const payload = user as JwtPayloadDto;
    
    if (!payload) {
      return false;
    }

    // Role hierarchy: OWNER > ADMIN > VIEWER
    if (payload.role === RoleType.OWNER) {
      return true; // Owner can access everything
    }

    if (payload.role === RoleType.ADMIN && 
        !requiredRoles.includes(RoleType.OWNER)) {
      return true; // Admin can access everything except owner-only routes
    }

    if (payload.role === RoleType.VIEWER && 
        !requiredRoles.includes(RoleType.OWNER) && 
        !requiredRoles.includes(RoleType.ADMIN)) {
      return true; // Viewer can access viewer-only routes
    }

    return requiredRoles.includes(payload.role as RoleType);
  }
}
