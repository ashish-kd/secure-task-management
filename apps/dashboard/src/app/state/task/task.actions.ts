import { createAction, props } from '@ngrx/store';
import { TaskResponseDto, CreateTaskDto, UpdateTaskDto } from '@secure-task-management/data';

// Load Tasks
export const loadTasks = createAction(
  '[Task] Load Tasks'
);

export const loadTasksSuccess = createAction(
  '[Task] Load Tasks Success',
  props<{ tasks: TaskResponseDto[] }>()
);

export const loadTasksFailure = createAction(
  '[Task] Load Tasks Failure',
  props<{ error: any }>()
);

// Load Task
export const loadTask = createAction(
  '[Task] Load Task',
  props<{ id: number }>()
);

export const loadTaskSuccess = createAction(
  '[Task] Load Task Success',
  props<{ task: TaskResponseDto }>()
);

export const loadTaskFailure = createAction(
  '[Task] Load Task Failure',
  props<{ error: any }>()
);

// Create Task
export const createTask = createAction(
  '[Task] Create Task',
  props<{ task: CreateTaskDto }>()
);

export const createTaskSuccess = createAction(
  '[Task] Create Task Success',
  props<{ task: TaskResponseDto }>()
);

export const createTaskFailure = createAction(
  '[Task] Create Task Failure',
  props<{ error: any }>()
);

// Update Task
export const updateTask = createAction(
  '[Task] Update Task',
  props<{ id: number; task: UpdateTaskDto }>()
);

export const updateTaskSuccess = createAction(
  '[Task] Update Task Success',
  props<{ task: TaskResponseDto }>()
);

export const updateTaskFailure = createAction(
  '[Task] Update Task Failure',
  props<{ error: any }>()
);

// Delete Task
export const deleteTask = createAction(
  '[Task] Delete Task',
  props<{ id: number }>()
);

export const deleteTaskSuccess = createAction(
  '[Task] Delete Task Success',
  props<{ id: number }>()
);

export const deleteTaskFailure = createAction(
  '[Task] Delete Task Failure',
  props<{ error: any }>()
);

// Select Task
export const selectTask = createAction(
  '[Task] Select Task',
  props<{ taskId: number | null }>()
);

// Filter Tasks
export const filterTasks = createAction(
  '[Task] Filter Tasks',
  props<{ filter: string }>()
);

// Reorder Tasks
export const reorderTasks = createAction(
  '[Task] Reorder Tasks',
  props<{ previousIndex: number; currentIndex: number }>()
);
