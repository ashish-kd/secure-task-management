import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from './audit.service';
import { AuditLog, AuditAction } from '../entities/audit-log.entity';
import * as fs from 'fs';

// Mock fs module
jest.mock('fs');
const mockedFs = fs as jest.Mocked<typeof fs>;

describe('AuditService', () => {
  let service: AuditService;
  let auditLogRepository: Repository<AuditLog>;

  const mockAuditLog = {
    id: 1,
    userId: 1,
    organizationId: 1,
    action: AuditAction.CREATE,
    resourceType: 'task',
    resourceId: '1',
    details: 'Created new task',
    ip: '127.0.0.1',
    userAgent: 'Mozilla/5.0',
    success: true,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: getRepositoryToken(AuditLog),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findAndCount: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
    auditLogRepository = module.get<Repository<AuditLog>>(getRepositoryToken(AuditLog));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('logAction', () => {
    it('should log action successfully', async () => {
      jest.spyOn(auditLogRepository, 'create').mockReturnValue(mockAuditLog as any);
      jest.spyOn(auditLogRepository, 'save').mockResolvedValue(mockAuditLog as any);
      mockedFs.appendFileSync.mockImplementation(() => {});

      const result = await service.logAction(
        1,
        1,
        AuditAction.CREATE,
        'task',
        '1',
        'Created new task',
        '127.0.0.1',
        'Mozilla/5.0',
        true
      );

      expect(auditLogRepository.create).toHaveBeenCalledWith({
        userId: 1,
        organizationId: 1,
        action: AuditAction.CREATE,
        resourceType: 'task',
        resourceId: '1',
        details: 'Created new task',
        ip: '127.0.0.1',
        userAgent: 'Mozilla/5.0',
        success: true,
      });
      expect(auditLogRepository.save).toHaveBeenCalled();
      expect(mockedFs.appendFileSync).toHaveBeenCalled();
      expect(result).toEqual(mockAuditLog);
    });

    it('should handle file write errors gracefully', async () => {
      jest.spyOn(auditLogRepository, 'create').mockReturnValue(mockAuditLog as any);
      jest.spyOn(auditLogRepository, 'save').mockResolvedValue(mockAuditLog as any);
      mockedFs.appendFileSync.mockImplementation(() => {
        throw new Error('File write error');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.logAction(
        1,
        1,
        AuditAction.CREATE,
        'task',
        '1',
        'Created new task',
        '127.0.0.1',
        'Mozilla/5.0',
        true
      );

      expect(consoleSpy).toHaveBeenCalledWith('Failed to write audit log to file:', expect.any(Error));
      expect(result).toEqual(mockAuditLog);

      consoleSpy.mockRestore();
    });
  });

  describe('getAuditLogs', () => {
    it('should return paginated audit logs for organization', async () => {
      const mockLogs = [mockAuditLog];
      const mockTotal = 1;
      jest.spyOn(auditLogRepository, 'findAndCount').mockResolvedValue([mockLogs as any, mockTotal]);

      const result = await service.getAuditLogs(1, 1, 20);

      expect(auditLogRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 1 },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ logs: mockLogs, total: mockTotal });
    });

    it('should use default pagination values', async () => {
      const mockLogs = [mockAuditLog];
      const mockTotal = 1;
      jest.spyOn(auditLogRepository, 'findAndCount').mockResolvedValue([mockLogs as any, mockTotal]);

      await service.getAuditLogs(1);

      expect(auditLogRepository.findAndCount).toHaveBeenCalledWith({
        where: { organizationId: 1 },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });
  });

  describe('getUserAuditLogs', () => {
    it('should return paginated audit logs for user', async () => {
      const mockLogs = [mockAuditLog];
      const mockTotal = 1;
      jest.spyOn(auditLogRepository, 'findAndCount').mockResolvedValue([mockLogs as any, mockTotal]);

      const result = await service.getUserAuditLogs(1, 1, 20);

      expect(auditLogRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 1 },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
      expect(result).toEqual({ logs: mockLogs, total: mockTotal });
    });

    it('should use default pagination values', async () => {
      const mockLogs = [mockAuditLog];
      const mockTotal = 1;
      jest.spyOn(auditLogRepository, 'findAndCount').mockResolvedValue([mockLogs as any, mockTotal]);

      await service.getUserAuditLogs(1);

      expect(auditLogRepository.findAndCount).toHaveBeenCalledWith({
        where: { userId: 1 },
        order: { createdAt: 'DESC' },
        skip: 0,
        take: 20,
      });
    });
  });
});
