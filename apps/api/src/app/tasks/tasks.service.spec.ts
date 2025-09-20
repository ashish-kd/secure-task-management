import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task, User, Organization } from '../entities';
import { CreateTaskDto, UpdateTaskDto, TaskStatus, TaskCategory } from '@secure-task-management/data';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;
  let taskRepository: Repository<Task>;
  let userRepository: Repository<User>;
  let organizationRepository: Repository<Organization>;

  const mockTask: Partial<Task> = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    category: TaskCategory.WORK,
    dueDate: new Date('2024-12-31'),
    assignedToId: 1,
    organizationId: 1,
    createdById: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockTaskResponse = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    category: TaskCategory.WORK,
    dueDate: new Date('2024-12-31'),
    assignedTo: undefined,
    organization: {
      id: 1,
      name: 'Unknown Organization',
    },
    createdBy: {
      id: 1,
      firstName: 'Unknown',
      lastName: 'User',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    organizationId: 1,
  };

  const mockOrganization = {
    id: 1,
    name: 'Test Organization',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            merge: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Organization),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    taskRepository = module.get<Repository<Task>>(getRepositoryToken(Task));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    organizationRepository = module.get<Repository<Organization>>(getRepositoryToken(Organization));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createTaskDto: CreateTaskDto = {
      title: 'New Task',
      description: 'New Description',
      status: TaskStatus.TODO,
      category: TaskCategory.WORK,
      organizationId: 1,
    };

    it('should create a task successfully', async () => {
      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(mockOrganization as any);
      jest.spyOn(taskRepository, 'create').mockReturnValue(mockTask as any);
      jest.spyOn(taskRepository, 'save').mockResolvedValue(mockTask as any);

      const result = await service.create(createTaskDto, 1);

      expect(organizationRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(taskRepository.create).toHaveBeenCalledWith({
        ...createTaskDto,
        createdById: 1,
      });
      expect(taskRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockTaskResponse);
    });

    it('should throw NotFoundException when organization does not exist', async () => {
      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(createTaskDto, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when assigned user is from different organization', async () => {
      const createTaskDtoWithAssignment = {
        ...createTaskDto,
        assignedToId: 2,
      };

      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(mockOrganization as any);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        ...mockUser,
        organizationId: 2, // Different organization
      } as any);

      await expect(service.create(createTaskDtoWithAssignment, 1)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('findAll', () => {
    it('should return tasks for user organization', async () => {
      const tasks = [mockTask];
      jest.spyOn(taskRepository, 'find').mockResolvedValue(tasks as any);

      const result = await service.findAll(1, 1, 'admin');

      expect(taskRepository.find).toHaveBeenCalledWith({
        relations: ['assignedTo', 'organization', 'createdBy'],
        where: { organizationId: 1 },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('should return task if user has access', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as any);

      const result = await service.findOne(1, 1, 1);

      expect(result).toEqual(mockTaskResponse);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(1, 1, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not have access', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue({
        ...mockTask,
        organizationId: 2, // Different organization
      } as any);

      await expect(service.findOne(1, 1, 1)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('update', () => {
    const updateTaskDto: UpdateTaskDto = {
      title: 'Updated Task',
      status: TaskStatus.IN_PROGRESS,
    };

    it('should update task successfully', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as any);
      jest.spyOn(taskRepository, 'merge').mockImplementation((task, updates) => ({ ...task, ...updates } as any));
      const updatedTask = { ...mockTask, ...updateTaskDto } as any;
      jest.spyOn(taskRepository, 'save').mockResolvedValue(updatedTask);

      const result = await service.update(1, updateTaskDto, 1, 1);

      expect(taskRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['assignedTo', 'organization', 'createdBy'],
      });
      expect(taskRepository.merge).toHaveBeenCalled();
      expect(taskRepository.save).toHaveBeenCalled();
      expect(result).toEqual({ ...mockTaskResponse, ...updateTaskDto });
    });

    it('should throw NotFoundException when task does not exist', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(null);

      await expect(service.update(1, updateTaskDto, 1, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not have access', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue({
        ...mockTask,
        organizationId: 2, // Different organization
      } as any);

      await expect(service.update(1, updateTaskDto, 1, 1)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should delete task successfully', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(mockTask as any);
      jest.spyOn(taskRepository, 'remove').mockResolvedValue(mockTask as any);

      await service.remove(1, 1, 1);

      expect(taskRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(taskRepository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue(null);

      await expect(service.remove(1, 1, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when user does not have access', async () => {
      jest.spyOn(taskRepository, 'findOne').mockResolvedValue({
        ...mockTask,
        organizationId: 2, // Different organization
      } as any);

      await expect(service.remove(1, 1, 1)).rejects.toThrow(ForbiddenException);
    });
  });
});
