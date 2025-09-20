import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { JwtPayloadDto, RoleType } from '@secure-task-management/data';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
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
          permissions: [],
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

    it('should allow access when no roles are required', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow access when user has the required role', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.ADMIN]);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should deny access when user does not have the required role', () => {
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.OWNER]);

      expect(guard.canActivate(mockContext)).toBe(false);
    });

    it('should allow owner access to admin routes', () => {
      mockRequest.user.role = RoleType.OWNER;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.ADMIN]);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow admin access to viewer routes', () => {
      mockRequest.user.role = RoleType.ADMIN;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.VIEWER]);

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should deny viewer access to admin routes', () => {
      mockRequest.user.role = RoleType.VIEWER;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.ADMIN]);

      expect(guard.canActivate(mockContext)).toBe(false);
    });

    it('should return false when user is not authenticated', () => {
      mockRequest.user = undefined;
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([RoleType.ADMIN]);

      expect(guard.canActivate(mockContext)).toBe(false);
    });
  });
});
