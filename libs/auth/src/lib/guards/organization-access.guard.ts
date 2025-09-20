import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtPayloadDto, RoleType } from '@secure-task-management/data';

@Injectable()
export class OrganizationAccessGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayloadDto;
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }
    
    // Extract organization ID from request
    const requestedOrgId = this.extractOrgId(request);
    
    // If no org ID in request, allow access
    if (!requestedOrgId) {
      return true;
    }
    
    // Check if user belongs to the requested organization or is a global admin
    if (user.organizationId === requestedOrgId) {
      return true;
    }

    // Log attempted cross-organization access
    console.log(`Attempted cross-organization access: User from org ${user.organizationId} tried to access org ${requestedOrgId}`);
    throw new ForbiddenException('You do not have access to this organization');
  }

  private extractOrgId(request: any): number | null {
    // Try to get from params
    if (request.params && request.params.organizationId) {
      return parseInt(request.params.organizationId, 10);
    }
    
    // Try to get from body
    if (request.body && request.body.organizationId) {
      return parseInt(request.body.organizationId, 10);
    }
    
    // Try to get from query
    if (request.query && request.query.organizationId) {
      return parseInt(request.query.organizationId, 10);
    }
    
    return null;
  }
}
