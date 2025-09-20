import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { TaskResponseDto, CreateTaskDto, UpdateTaskDto, TaskStatus, TaskCategory } from '@secure-task-management/data';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const mockTask: TaskResponseDto = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.TODO,
    category: TaskCategory.WORK,
    dueDate: new Date('2024-12-31'),
    assignedTo: {
      id: 1,
      firstName: 'Test',
      lastName: 'User'
    },
    organization: {
      id: 1,
      name: 'Test Organization'
    },
    createdBy: {
      id: 1,
      firstName: 'Test',
      lastName: 'User'
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTasks', () => {
    it('should return tasks', () => {
      const mockTasks = [mockTask];

      service.getTasks().subscribe((tasks) => {
        expect(tasks).toEqual(mockTasks);
      });

      const req = httpMock.expectOne(`${service['API_URL']}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });

    it('should handle error', () => {
      service.getTasks().subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}`);
      req.error(new ErrorEvent('error', { message: 'Loading failed' }));
    });
  });

  describe('getTask', () => {
    it('should return a single task', () => {
      service.getTask(1).subscribe((task) => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTask);
    });

    it('should handle error', () => {
      service.getTask(1).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      req.error(new ErrorEvent('error', { message: 'Task not found' }));
    });
  });

  describe('createTask', () => {
    it('should create a new task', () => {
      const createTaskDto: CreateTaskDto = {
        title: 'New Task',
        description: 'New Description',
        status: TaskStatus.TODO,
        category: TaskCategory.WORK,
        organizationId: 1
      };

      service.createTask(createTaskDto).subscribe((task) => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${service['API_URL']}`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createTaskDto);
      req.flush(mockTask);
    });

    it('should handle error', () => {
      const createTaskDto: CreateTaskDto = {
        title: 'New Task',
        description: 'New Description',
        status: TaskStatus.TODO,
        category: TaskCategory.WORK,
        organizationId: 1
      };

      service.createTask(createTaskDto).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}`);
      req.error(new ErrorEvent('error', { message: 'Creation failed' }));
    });
  });

  describe('updateTask', () => {
    it('should update an existing task', () => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS
      };

      const updatedTask = { ...mockTask, ...updateTaskDto };

      service.updateTask(1, updateTaskDto).subscribe((task) => {
        expect(task).toEqual(updatedTask);
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateTaskDto);
      req.flush(updatedTask);
    });

    it('should handle error', () => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS
      };

      service.updateTask(1, updateTaskDto).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      req.error(new ErrorEvent('error', { message: 'Update failed' }));
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', () => {
      service.deleteTask(1).subscribe((response) => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle error', () => {
      service.deleteTask(1).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}/1`);
      req.error(new ErrorEvent('error', { message: 'Deletion failed' }));
    });
  });
});
