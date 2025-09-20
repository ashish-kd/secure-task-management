import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions, FindManyOptions } from 'typeorm';
import { Task, User, Organization } from '../entities';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto, TaskCategory, TaskStatus } from '@secure-task-management/data';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: number): Promise<TaskResponseDto> {
    // Check if organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id: createTaskDto.organizationId },
    } as FindOneOptions<Organization>);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check if assigned user exists and belongs to the same organization
    if (createTaskDto.assignedToId) {
      const assignedUser = await this.userRepository.findOne({
        where: { id: createTaskDto.assignedToId },
      } as FindOneOptions<User>);

      if (!assignedUser) {
        throw new NotFoundException('Assigned user not found');
      }

      if (assignedUser.organizationId !== createTaskDto.organizationId) {
        throw new ForbiddenException('Cannot assign task to user from different organization');
      }
    }

    // Create task
    const task = this.taskRepository.create({
      ...createTaskDto,
      createdById: userId,
    });

    const savedTask = await this.taskRepository.save(task);
    
    // Return formatted task response
    return this.mapTaskToResponse(savedTask);
  }

  async findAll(userId: number, userOrgId: number, userRole: string): Promise<TaskResponseDto[]> {
    // Determine filter based on user's role and organization
    const options: FindManyOptions<Task> = {
      relations: ['assignedTo', 'organization', 'createdBy'],
    };

    // Users can only see tasks from their organization
    options.where = { organizationId: userOrgId };

    const tasks = await this.taskRepository.find(options);
    
    return tasks.map(task => this.mapTaskToResponse(task));
  }

  async findOne(id: number, userId: number, userOrgId: number): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'organization', 'createdBy'],
    } as FindOneOptions<Task>);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user has access to this task (same organization)
    if (task.organizationId !== userOrgId) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return this.mapTaskToResponse(task);
  }

  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    userId: number,
    userOrgId: number
  ): Promise<TaskResponseDto> {
    // Find existing task
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['assignedTo', 'organization', 'createdBy'],
    } as FindOneOptions<Task>);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user has access to this task (same organization)
    if (task.organizationId !== userOrgId) {
      throw new ForbiddenException('You do not have access to this task');
    }

    // Check if assigned user exists and belongs to the same organization
    if (updateTaskDto.assignedToId) {
      const assignedUser = await this.userRepository.findOne({
        where: { id: updateTaskDto.assignedToId },
      } as FindOneOptions<User>);

      if (!assignedUser) {
        throw new NotFoundException('Assigned user not found');
      }

      if (assignedUser.organizationId !== userOrgId) {
        throw new ForbiddenException('Cannot assign task to user from different organization');
      }
    }

    // Update task
    this.taskRepository.merge(task, updateTaskDto);
    const updatedTask = await this.taskRepository.save(task);
    
    return this.mapTaskToResponse(updatedTask);
  }

  async remove(id: number, userId: number, userOrgId: number): Promise<void> {
    const task = await this.taskRepository.findOne({
      where: { id },
    } as FindOneOptions<Task>);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user has access to this task (same organization)
    if (task.organizationId !== userOrgId) {
      throw new ForbiddenException('You do not have access to this task');
    }

    await this.taskRepository.remove(task);
  }

  private mapTaskToResponse(task: Task): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      category: task.category,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo ? {
        id: task.assignedTo.id,
        firstName: task.assignedTo.firstName,
        lastName: task.assignedTo.lastName,
      } : undefined,
      organization: {
        id: task.organization?.id || task.organizationId,
        name: task.organization?.name || 'Unknown Organization',
      },
      createdBy: {
        id: task.createdBy?.id || task.createdById,
        firstName: task.createdBy?.firstName || 'Unknown',
        lastName: task.createdBy?.lastName || 'User',
      },
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}

