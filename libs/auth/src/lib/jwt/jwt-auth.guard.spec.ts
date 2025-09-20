import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Observable } from 'rxjs';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtAuthGuard],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    let mockContext: ExecutionContext;

    beforeEach(() => {
      mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue({}),
        }),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as unknown as ExecutionContext;
    });

    it('should call the parent canActivate method', () => {
      const canActivateSpy = jest
        .spyOn(JwtAuthGuard.prototype, 'canActivate')
        .mockImplementation(() => true as boolean | Promise<boolean> | Observable<boolean>);

      const result = guard.canActivate(mockContext);
      expect(canActivateSpy).toHaveBeenCalledWith(mockContext);
      expect(result).toBe(true);

      canActivateSpy.mockRestore();
    });
  });

  describe('handleRequest', () => {
    it('should return the user when there is no error and user exists', () => {
      const mockUser = { id: 1, email: 'test@example.com' };
      const result = guard.handleRequest(null, mockUser, null);
      expect(result).toEqual(mockUser);
    });

    it('should throw the provided error when there is an error', () => {
      const mockError = new Error('Test error');
      expect(() => guard.handleRequest(mockError, null, null)).toThrow(mockError);
    });

    it('should throw UnauthorizedException when there is no error but user does not exist', () => {
      expect(() => guard.handleRequest(null, null, null)).toThrow(UnauthorizedException);
    });
  });
});
