import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { OrganizationAccessGuard } from './organization-access.guard';
import { JwtPayloadDto, RoleType } from '@secure-task-management/data';

describe('OrganizationAccessGuard', () => {
  let guard: OrganizationAccessGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrganizationAccessGuard],
    }).compile();

    guard = module.get<OrganizationAccessGuard>(OrganizationAccessGuard);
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
        params: {},
        body: {},
        query: {},
      };

      mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(mockRequest),
        }),
      } as unknown as ExecutionContext;
    });

    it('should allow access when no organization ID is specified', async () => {
      expect(await guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow access when user belongs to the requested organization (params)', async () => {
      mockRequest.params.organizationId = '1';
      expect(await guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow access when user belongs to the requested organization (body)', async () => {
      mockRequest.body.organizationId = 1;
      expect(await guard.canActivate(mockContext)).toBe(true);
    });

    it('should allow access when user belongs to the requested organization (query)', async () => {
      mockRequest.query.organizationId = '1';
      expect(await guard.canActivate(mockContext)).toBe(true);
    });

    it('should deny access when user does not belong to the requested organization', async () => {
      mockRequest.body.organizationId = 2;
      await expect(guard.canActivate(mockContext)).rejects.toThrow(ForbiddenException);
    });

    it('should throw error when user is not authenticated', async () => {
      mockRequest.user = undefined;
      await expect(guard.canActivate(mockContext)).rejects.toThrow(ForbiddenException);
    });
  });
});
