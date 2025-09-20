import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';
import { JwtPayloadDto } from '@secure-task-management/data';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtStrategy],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return the payload when it is valid', async () => {
      const payload: JwtPayloadDto = {
        userId: 1,
        email: 'test@example.com',
        organizationId: 1,
        role: 'admin',
        permissions: ['read:task', 'create:task'],
      };

      const result = await strategy.validate(payload);
      expect(result).toEqual(payload);
    });

    it('should throw UnauthorizedException when payload is missing userId', async () => {
      const payload = {
        email: 'test@example.com',
        organizationId: 1,
        role: 'admin',
        permissions: ['read:task'],
      } as JwtPayloadDto;

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when payload is missing organizationId', async () => {
      const payload = {
        userId: 1,
        email: 'test@example.com',
        role: 'admin',
        permissions: ['read:task'],
      } as JwtPayloadDto;

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when payload is null', async () => {
      await expect(strategy.validate(null as unknown as JwtPayloadDto)).rejects.toThrow(
        UnauthorizedException
      );
    });
  });
});
