import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { AuditService } from './audit.service';
import {
  JwtAuthGuard,
  RequirePermission,
  PermissionsGuard,
  OrganizationAccessGuard,
} from '@secure-task-management/auth';
import { PermissionType, RoleType } from '@secure-task-management/data';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, PermissionsGuard, OrganizationAccessGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @RequirePermission(PermissionType.READ_AUDIT)
  async getAuditLogs(
    @Request() req,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    // Only owners and admins can access audit logs
    if (![RoleType.OWNER, RoleType.ADMIN].includes(req.user.role)) {
      return { logs: [], total: 0 };
    }

    return this.auditService.getAuditLogs(
      req.user.organizationId,
      +page,
      +limit,
    );
  }

  @Get('user')
  @RequirePermission(PermissionType.READ_AUDIT)
  async getUserAuditLogs(
    @Request() req,
    @Query('userId') userId: number,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    // If no userId is provided, use the current user's ID
    const targetUserId = userId || req.user.userId;

    // Ensure user can only access logs from their organization
    if (req.user.role !== RoleType.OWNER && req.user.userId !== targetUserId) {
      return { logs: [], total: 0 };
    }

    return this.auditService.getUserAuditLogs(targetUserId, +page, +limit);
  }
}
