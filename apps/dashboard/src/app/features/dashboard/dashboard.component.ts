import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from './services/task.service';
import { 
  TaskResponseDto, 
  TaskStatus, 
  TaskCategory, 
  PermissionType 
} from '@secure-task-management/data';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { TaskChartComponent } from './components/task-chart.component';
import { ThemeToggleComponent } from '../../core/components/theme-toggle.component';
import { ThemeService } from '../../core/services/theme.service';
import { KeyboardShortcutsService } from '../../core/services/keyboard-shortcuts.service';
import { KeyboardShortcutsGuideComponent } from '../../core/components/keyboard-shortcuts-guide.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DragDropModule, TaskChartComponent, ThemeToggleComponent, KeyboardShortcutsGuideComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: any;
  
  // BehaviorSubjects to store state
  private tasksSubject = new BehaviorSubject<TaskResponseDto[]>([]);
  private filteredTasksSubject = new BehaviorSubject<TaskResponseDto[]>([]);
  private selectedTaskSubject = new BehaviorSubject<TaskResponseDto | null>(null);
  private isLoadingSubject = new BehaviorSubject<boolean>(true);
  private currentFilterSubject = new BehaviorSubject<string>('all');
  private tasksCountByStatusSubject = new BehaviorSubject<{todo: number, in_progress: number, done: number}>({
    todo: 0,
    in_progress: 0,
    done: 0
  });

  // Expose as observables
  tasks$ = this.tasksSubject.asObservable();
  filteredTasks$ = this.filteredTasksSubject.asObservable();
  selectedTask$ = this.selectedTaskSubject.asObservable();
  isLoading$ = this.isLoadingSubject.asObservable();
  currentFilter$ = this.currentFilterSubject.asObservable();
  tasksCountByStatus$ = this.tasksCountByStatusSubject.asObservable();
  
  showAddTaskForm = false;
  editMode = false;
  
  taskForm: FormGroup;
  
  constructor(
    private authService: AuthService,
    private taskService: TaskService,
    private fb: FormBuilder,
    private router: Router,
    private themeService: ThemeService,
    private keyboardShortcutsService: KeyboardShortcutsService
  ) {
    this.currentUser = this.authService.getCurrentUser();
    
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      status: [TaskStatus.TODO],
      category: [TaskCategory.WORK],
      dueDate: [''],
      assignedToId: [null],
      organizationId: [this.currentUser?.organizationId]
    });
  }
  
  get canCreateTask(): boolean {
    return this.authService.hasPermission(PermissionType.CREATE_TASK);
  }
  
  get canUpdateTask(): boolean {
    return this.authService.hasPermission(PermissionType.UPDATE_TASK);
  }
  
  get canDeleteTask(): boolean {
    return this.authService.hasPermission(PermissionType.DELETE_TASK);
  }
  
  ngOnInit(): void {
    this.loadTasks();
    this.setupKeyboardShortcuts();
  }
  
  private setupKeyboardShortcuts(): void {
    // Add task shortcut (N)
    if (this.canCreateTask) {
      this.keyboardShortcutsService.registerShortcut({
        key: 'n',
        description: 'Add new task',
        action: () => {
          if (!this.showAddTaskForm) {
            this.showAddTaskForm = true;
            this.editMode = false;
          }
        }
      });
    }
    
    // Toggle theme shortcut (T)
    this.keyboardShortcutsService.registerShortcut({
      key: 't',
      description: 'Toggle dark/light theme',
      action: () => this.themeService.toggleTheme()
    });
    
    // Filter tasks shortcuts
    this.keyboardShortcutsService.registerShortcut({
      key: '1',
      description: 'Show all tasks',
      action: () => this.filterTasks('all')
    });
    
    this.keyboardShortcutsService.registerShortcut({
      key: '2',
      description: 'Show work tasks',
      action: () => this.filterTasks('work')
    });
    
    this.keyboardShortcutsService.registerShortcut({
      key: '3',
      description: 'Show personal tasks',
      action: () => this.filterTasks('personal')
    });
    
    // Edit selected task (E)
    if (this.canUpdateTask) {
      this.keyboardShortcutsService.registerShortcut({
        key: 'e',
        description: 'Edit selected task',
        action: () => {
          const selectedTask = this.selectedTaskSubject.value;
          if (selectedTask && !this.showAddTaskForm) {
            this.editTask();
          }
        }
      });
    }
    
    // Delete selected task (D)
    if (this.canDeleteTask) {
      this.keyboardShortcutsService.registerShortcut({
        key: 'd',
        description: 'Delete selected task',
        action: () => {
          const selectedTask = this.selectedTaskSubject.value;
          if (selectedTask && !this.showAddTaskForm) {
            this.deleteTask();
          }
        }
      });
    }
    
    // Escape key to cancel form or deselect task
    this.keyboardShortcutsService.registerShortcut({
      key: 'Escape',
      description: 'Cancel form or deselect task',
      action: () => {
        if (this.showAddTaskForm) {
          this.cancelEdit();
        } else if (this.selectedTaskSubject.value) {
          this.selectedTaskSubject.next(null);
        }
      }
    });
  }
  
  loadTasks(): void {
    this.isLoadingSubject.next(true);
    
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasksSubject.next(tasks);
        this.applyFilter(this.currentFilterSubject.value);
        this.updateTasksCountByStatus(tasks);
        this.isLoadingSubject.next(false);
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
        this.isLoadingSubject.next(false);
      }
    });
  }
  
  filterTasks(filter: string): void {
    this.currentFilterSubject.next(filter);
    this.applyFilter(filter);
  }
  
  private applyFilter(filter: string): void {
    const tasks = this.tasksSubject.value;
    
    if (filter === 'all') {
      this.filteredTasksSubject.next(tasks);
    } else {
      const filtered = tasks.filter(task => task.category.toLowerCase() === filter);
      this.filteredTasksSubject.next(filtered);
    }
  }
  
  private updateTasksCountByStatus(tasks: TaskResponseDto[]): void {
    const counts = {
      todo: tasks.filter(task => task.status === TaskStatus.TODO).length,
      in_progress: tasks.filter(task => task.status === TaskStatus.IN_PROGRESS).length,
      done: tasks.filter(task => task.status === TaskStatus.DONE).length
    };
    
    this.tasksCountByStatusSubject.next(counts);
  }
  
  drop(event: CdkDragDrop<TaskResponseDto[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      const tasks = [...this.filteredTasksSubject.value];
      moveItemInArray(tasks, event.previousIndex, event.currentIndex);
      this.filteredTasksSubject.next(tasks);
    }
  }
  
  selectTask(task: TaskResponseDto): void {
    this.selectedTaskSubject.next(task);
    this.showAddTaskForm = false;
  }
  
  editTask(): void {
    const selectedTask = this.selectedTaskSubject.value;
    if (!selectedTask) return;
    
    this.editMode = true;
    this.showAddTaskForm = true;
    
    const dueDate = selectedTask.dueDate 
      ? new Date(selectedTask.dueDate).toISOString().slice(0, 16) 
      : '';
    
    this.taskForm.setValue({
      title: selectedTask.title,
      description: selectedTask.description,
      status: selectedTask.status,
      category: selectedTask.category,
      dueDate,
      assignedToId: selectedTask.assignedTo?.id || null,
      organizationId: selectedTask.organization?.id || this.currentUser?.organizationId
    });
  }
  
  saveTask(): void {
    if (this.taskForm.invalid) return;
    
    const taskData = { ...this.taskForm.value };
    
    // Format the date
    if (taskData.dueDate) {
      taskData.dueDate = new Date(taskData.dueDate).toISOString();
    }
    
    if (this.editMode && this.selectedTaskSubject.value) {
      // Update existing task
      const selectedTask = this.selectedTaskSubject.value;
      
      this.taskService.updateTask(selectedTask.id, taskData).subscribe({
        next: (updatedTask) => {
          this.updateTaskInList(updatedTask);
          this.selectedTaskSubject.next(updatedTask);
          this.showAddTaskForm = false;
          this.editMode = false;
        },
        error: (error) => {
          console.error('Error updating task:', error);
        }
      });
    } else {
      // Create new task
      this.taskService.createTask(taskData).subscribe({
        next: (newTask) => {
          const tasks = [...this.tasksSubject.value, newTask];
          this.tasksSubject.next(tasks);
          this.applyFilter(this.currentFilterSubject.value);
          this.updateTasksCountByStatus(tasks);
          this.showAddTaskForm = false;
        },
        error: (error) => {
          console.error('Error creating task:', error);
        }
      });
    }
  }
  
  deleteTask(): void {
    const selectedTask = this.selectedTaskSubject.value;
    if (!selectedTask) return;
    
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(selectedTask.id).subscribe({
        next: () => {
          this.removeTaskFromList(selectedTask.id);
          this.selectedTaskSubject.next(null);
        },
        error: (error) => {
          console.error('Error deleting task:', error);
        }
      });
    }
  }
  
  cancelEdit(): void {
    this.showAddTaskForm = false;
    this.editMode = false;
    this.taskForm.reset({
      status: TaskStatus.TODO,
      category: TaskCategory.WORK,
      organizationId: this.currentUser?.organizationId
    });
  }
  
  private updateTaskInList(updatedTask: TaskResponseDto): void {
    const tasks = this.tasksSubject.value;
    const index = tasks.findIndex(t => t.id === updatedTask.id);
    
    if (index !== -1) {
      const updatedTasks = [...tasks];
      updatedTasks[index] = updatedTask;
      
      this.tasksSubject.next(updatedTasks);
      this.applyFilter(this.currentFilterSubject.value);
      this.updateTasksCountByStatus(updatedTasks);
    }
  }
  
  private removeTaskFromList(taskId: number): void {
    const tasks = this.tasksSubject.value.filter(t => t.id !== taskId);
    this.tasksSubject.next(tasks);
    this.applyFilter(this.currentFilterSubject.value);
    this.updateTasksCountByStatus(tasks);
  }
  
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
  
  showKeyboardShortcuts(): void {
    this.keyboardShortcutsService.toggleShortcutsGuide();
  }
}