import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { JwtPayloadDto } from '@secure-task-management/data';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AuditLoggerInterceptor implements NestInterceptor {
  private readonly logFilePath: string = path.join(process.cwd(), 'audit.log');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayloadDto;
    const { method, path: requestPath, body, query, params } = request;
    
    const timestamp = new Date().toISOString();
    const userId = user?.userId || 'Unauthenticated';
    const organizationId = user?.organizationId || 'N/A';
    const role = user?.role || 'N/A';

    // Log before processing request
    const logEntry = {
      timestamp,
      type: 'access',
      status: 'attempt',
      method,
      path: requestPath,
      userId,
      organizationId,
      role,
      query,
      params,
      body: this.sanitizeBody(body),
    };

    this.writeToLog(logEntry);

    return next.handle().pipe(
      tap({
        next: (val) => {
          // Log successful request
          const successLogEntry = {
            ...logEntry,
            status: 'success',
            responseTime: Date.now() - new Date(timestamp).getTime(),
          };
          this.writeToLog(successLogEntry);
        },
        error: (err) => {
          // Log failed request
          const errorLogEntry = {
            ...logEntry,
            status: 'error',
            errorMessage: err.message,
            errorCode: err.status,
            responseTime: Date.now() - new Date(timestamp).getTime(),
          };
          this.writeToLog(errorLogEntry);
        },
      })
    );
  }

  private writeToLog(logEntry: any): void {
    try {
      const logLine = JSON.stringify(logEntry) + '\n';
      fs.appendFileSync(this.logFilePath, logLine);
      console.log(`[AUDIT] ${logEntry.status.toUpperCase()}: ${logEntry.method} ${logEntry.path} by User ${logEntry.userId} (Org: ${logEntry.organizationId}, Role: ${logEntry.role})`);
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  }

  private sanitizeBody(body: any): any {
    if (!body) return {};
    
    // Create a copy to avoid modifying the original request body
    const sanitized = { ...body };
    
    // Remove sensitive fields
    if (sanitized.password) sanitized.password = '********';
    if (sanitized.token) sanitized.token = '********';
    if (sanitized.accessToken) sanitized.accessToken = '********';
    if (sanitized.refreshToken) sanitized.refreshToken = '********';
    
    return sanitized;
  }
}
