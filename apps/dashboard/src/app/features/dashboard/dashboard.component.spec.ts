import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { of, throwError } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from './services/task.service';
import { ThemeService } from '../../core/services/theme.service';
import { KeyboardShortcutsService } from '../../core/services/keyboard-shortcuts.service';
import { TaskResponseDto, TaskStatus, TaskCategory, PermissionType } from '@secure-task-management/data';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let authService: jest.Mocked<AuthService>;
  let taskService: jest.Mocked<TaskService>;
  let themeService: jest.Mocked<ThemeService>;
  let keyboardShortcutsService: jest.Mocked<KeyboardShortcutsService>;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    role: 'admin',
    organizationId: 1,
    permissions: [PermissionType.CREATE_TASK, PermissionType.READ_TASK, PermissionType.UPDATE_TASK, PermissionType.DELETE_TASK],
    token: 'mock-token'
  };

  const mockTasks: TaskResponseDto[] = [
    {
      id: 1,
      title: 'Test Task 1',
      description: 'Test Description 1',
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
    },
    {
      id: 2,
      title: 'Test Task 2',
      description: 'Test Description 2',
      status: TaskStatus.IN_PROGRESS,
      category: TaskCategory.PERSONAL,
      dueDate: new Date('2024-12-30'),
      assignedTo: undefined,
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
    }
  ];

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['getCurrentUser', 'hasPermission', 'logout']);
    const taskServiceSpy = jasmine.createSpyObj('TaskService', ['getTasks', 'getTask', 'createTask', 'updateTask', 'deleteTask']);
    const themeServiceSpy = jasmine.createSpyObj('ThemeService', ['isDarkMode$', 'toggleTheme']);
    const keyboardShortcutsServiceSpy = jasmine.createSpyObj('KeyboardShortcutsService', ['registerShortcut', 'toggleShortcutsGuide']);

    await TestBed.configureTestingModule({
      imports: [
        DashboardComponent,
        HttpClientTestingModule,
        RouterTestingModule,
        ReactiveFormsModule,
        DragDropModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: TaskService, useValue: taskServiceSpy },
        { provide: ThemeService, useValue: themeServiceSpy },
        { provide: KeyboardShortcutsService, useValue: keyboardShortcutsServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    taskService = TestBed.inject(TaskService) as jest.Mocked<TaskService>;
    themeService = TestBed.inject(ThemeService) as jest.Mocked<ThemeService>;
    keyboardShortcutsService = TestBed.inject(KeyboardShortcutsService) as jest.Mocked<KeyboardShortcutsService>;

    // Setup default return values
    jest.mocked(authService.getCurrentUser).mockReturnValue(mockUser);
    jest.mocked(authService.hasPermission).mockReturnValue(true);
    themeService.isDarkMode$ = of(false);
    jest.mocked(taskService.getTasks).mockReturnValue(of(mockTasks));
    jest.mocked(keyboardShortcutsService.toggleShortcutsGuide).mockImplementation();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with current user', () => {
    component.ngOnInit();
    expect(component.currentUser).toEqual(mockUser);
  });

  it('should load tasks on init', () => {
    component.ngOnInit();
    expect(taskService.getTasks).toHaveBeenCalled();
  });

  it('should filter tasks by status', () => {
    component.ngOnInit();
    component.filterTasks('todo');
    expect(component['currentFilterSubject'].value).toBe('todo');
  });

  it('should select a task', () => {
    const task = mockTasks[0];
    component.selectTask(task);
    expect(component['selectedTaskSubject'].value).toEqual(task);
  });

  it('should create a new task', () => {
    const newTask = { ...mockTasks[0], id: 3, title: 'New Task' };
    jest.mocked(taskService.createTask).mockReturnValue(of(newTask));
    
    component.ngOnInit();
    component.taskForm.patchValue({
      title: 'New Task',
      description: 'New Description',
      status: TaskStatus.TODO,
      category: TaskCategory.WORK,
      organizationId: 1
    });
    
    component.saveTask();
    
    expect(taskService.createTask).toHaveBeenCalled();
  });

  it('should update an existing task', () => {
    const updatedTask = { ...mockTasks[0], title: 'Updated Task' };
    jest.mocked(taskService.updateTask).mockReturnValue(of(updatedTask));
    
    component.ngOnInit();
    component.selectTask(mockTasks[0]);
    component.editMode = true;
    component.taskForm.patchValue({
      title: 'Updated Task'
    });
    
    component.saveTask();
    
    expect(taskService.updateTask).toHaveBeenCalled();
  });

  it('should delete a task', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    jest.mocked(taskService.deleteTask).mockReturnValue(of(undefined));
    
    component.ngOnInit();
    component.selectTask(mockTasks[0]);
    component.deleteTask();
    
    expect(taskService.deleteTask).toHaveBeenCalledWith(mockTasks[0].id);
  });

  it('should cancel edit mode', () => {
    component.editMode = true;
    component.showAddTaskForm = true;
    component.cancelEdit();
    
    expect(component.editMode).toBeFalsy();
    expect(component.showAddTaskForm).toBeFalsy();
  });

  it('should handle drag and drop', () => {
    const event = {
      previousIndex: 0,
      currentIndex: 1,
      item: { data: mockTasks[0] }
    } as any;
    
    component.ngOnInit();
    component.drop(event);
    
    // Verify that tasks were reordered
    expect(component['tasksSubject'].value[0]).toEqual(mockTasks[1]);
    expect(component['tasksSubject'].value[1]).toEqual(mockTasks[0]);
  });

  it('should check permissions correctly', () => {
    jest.mocked(authService.hasPermission).mockReturnValue(true);
    expect(component.canCreateTask).toBeTruthy();
    expect(component.canUpdateTask).toBeTruthy();
    expect(component.canDeleteTask).toBeTruthy();
    
    jest.mocked(authService.hasPermission).mockReturnValue(false);
    expect(component.canCreateTask).toBeFalsy();
    expect(component.canUpdateTask).toBeFalsy();
    expect(component.canDeleteTask).toBeFalsy();
  });

  it('should handle task loading error', () => {
    jest.mocked(taskService.getTasks).mockReturnValue(throwError(() => new Error('Loading failed')));
    spyOn(console, 'error');
    
    component.ngOnInit();
    
    expect(console.error).toHaveBeenCalledWith('Error loading tasks:', expect.any(Error));
  });

  it('should handle task creation error', () => {
    jest.mocked(taskService.createTask).mockReturnValue(throwError(() => new Error('Creation failed')));
    spyOn(console, 'error');
    
    component.ngOnInit();
    component.taskForm.patchValue({
      title: 'New Task',
      description: 'New Description',
      status: TaskStatus.TODO,
      category: TaskCategory.WORK,
      organizationId: 1
    });
    
    component.saveTask();
    
    expect(console.error).toHaveBeenCalledWith('Error creating task:', expect.any(Error));
  });

  it('should handle task update error', () => {
    jest.mocked(taskService.updateTask).mockReturnValue(throwError(() => new Error('Update failed')));
    spyOn(console, 'error');
    
    component.ngOnInit();
    component.selectTask(mockTasks[0]);
    component.editMode = true;
    component.taskForm.patchValue({
      title: 'Updated Task'
    });
    
    component.saveTask();
    
    expect(console.error).toHaveBeenCalledWith('Error updating task:', expect.any(Error));
  });

  it('should handle task deletion error', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    jest.mocked(taskService.deleteTask).mockReturnValue(throwError(() => new Error('Deletion failed')));
    spyOn(console, 'error');
    
    component.ngOnInit();
    component.selectTask(mockTasks[0]);
    component.deleteTask();
    
    expect(console.error).toHaveBeenCalledWith('Error deleting task:', expect.any(Error));
  });

  it('should logout user', () => {
    component.logout();
    expect(authService.logout).toHaveBeenCalled();
  });

  it('should show keyboard shortcuts', () => {
    component.showKeyboardShortcuts();
    expect(keyboardShortcutsService.toggleShortcutsGuide).toHaveBeenCalled();
  });
});
