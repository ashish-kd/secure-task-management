import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { JwtPayloadDto, PermissionType, RoleType } from '@secure-task-management/data';

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermissionsGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<PermissionsGuard>(PermissionsGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    let mockContext: ExecutionContext;
    let mockRequest: any;

    beforeEach(() => {
      mockRequest = {
        user: {
          userId: 1,
          email: 'test@example.com',
          organizationId: 1,
          role: RoleType.ADMIN,
          permissions: [PermissionType.READ_TASK, PermissionType.CREATE_TASK],
        } as JwtPayloadDto,
      };

      mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(mockRequest),
        }),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as unknown as ExecutionContext;
    });

    it('should allow access when no permissions are required', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow access when user has all required permissions', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([PermissionType.READ_TASK]);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should deny access when user does not have all required permissions', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([PermissionType.DELETE_TASK]);

      expect(() => guard.canActivate(mockContext)).toThrow();
    });

    it('should allow access to owner regardless of permissions', () => {
      mockRequest.user.role = RoleType.OWNER;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([PermissionType.DELETE_TASK]);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should throw error when user is not authenticated', () => {
      mockRequest.user = undefined;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([PermissionType.READ_TASK]);

      expect(() => guard.canActivate(mockContext)).toThrow();
    });
  });
});
