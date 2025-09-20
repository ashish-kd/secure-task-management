import { SetMetadata } from '@nestjs/common';
import { PermissionType } from '@secure-task-management/data';

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermission = (...permissions: PermissionType[]) => 
  SetMetadata(PERMISSIONS_KEY, permissions);
