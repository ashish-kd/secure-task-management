import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
  Request,
  UseInterceptors,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  PermissionType,
} from '@secure-task-management/data';
import {
  JwtAuthGuard,
  RequirePermission,
  PermissionsGuard,
  OrganizationAccessGuard,
  AuditLoggerInterceptor,
} from '@secure-task-management/auth';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard, OrganizationAccessGuard)
@UseInterceptors(AuditLoggerInterceptor)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @RequirePermission(PermissionType.CREATE_TASK)
  async create(@Request() req, @Body() createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    return this.tasksService.create(createTaskDto, req.user.userId);
  }

  @Get()
  @RequirePermission(PermissionType.READ_TASK)
  async findAll(@Request() req): Promise<TaskResponseDto[]> {
    return this.tasksService.findAll(
      req.user.userId,
      req.user.organizationId,
      req.user.role
    );
  }

  @Get(':id')
  @RequirePermission(PermissionType.READ_TASK)
  async findOne(@Request() req, @Param('id') id: string): Promise<TaskResponseDto> {
    return this.tasksService.findOne(
      +id,
      req.user.userId,
      req.user.organizationId
    );
  }

  @Put(':id')
  @RequirePermission(PermissionType.UPDATE_TASK)
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(
      +id,
      updateTaskDto,
      req.user.userId,
      req.user.organizationId
    );
  }

  @Delete(':id')
  @RequirePermission(PermissionType.DELETE_TASK)
  async remove(@Request() req, @Param('id') id: string): Promise<void> {
    return this.tasksService.remove(
      +id,
      req.user.userId,
      req.user.organizationId
    );
  }
}

