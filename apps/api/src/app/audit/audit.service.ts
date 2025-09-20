import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from '../entities/audit-log.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AuditService {
  private readonly logFilePath: string = path.join(process.cwd(), 'audit.log');

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async logAction(
    userId: number,
    organizationId: number | null,
    action: AuditAction,
    resourceType: string | null,
    resourceId: string | null,
    details: string | null,
    ip: string,
    userAgent: string | null,
    success: boolean,
  ): Promise<AuditLog> {
    // Create audit log entry
    const auditLog = this.auditLogRepository.create({
      userId,
      organizationId,
      action,
      resourceType,
      resourceId,
      details,
      ip,
      userAgent,
      success,
    });

    // Save to database
    const savedLog = await this.auditLogRepository.save(auditLog);

    // Also write to file for easier access
    this.writeToFile(auditLog);

    return savedLog;
  }

  async getAuditLogs(organizationId: number, page = 1, limit = 20): Promise<{ logs: AuditLog[]; total: number }> {
    const [logs, total] = await this.auditLogRepository.findAndCount({
      where: { organizationId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { logs, total };
  }

  async getUserAuditLogs(userId: number, page = 1, limit = 20): Promise<{ logs: AuditLog[]; total: number }> {
    const [logs, total] = await this.auditLogRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { logs, total };
  }

  private writeToFile(auditLog: AuditLog): void {
    try {
      const logLine = JSON.stringify({
        timestamp: auditLog.createdAt,
        userId: auditLog.userId,
        organizationId: auditLog.organizationId,
        action: auditLog.action,
        resourceType: auditLog.resourceType,
        resourceId: auditLog.resourceId,
        details: auditLog.details,
        ip: auditLog.ip,
        userAgent: auditLog.userAgent,
        success: auditLog.success,
      }) + '\n';

      fs.appendFileSync(this.logFilePath, logLine);
    } catch (error) {
      console.error('Failed to write audit log to file:', error);
    }
  }
}
