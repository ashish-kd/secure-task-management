import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { TaskResponseDto } from '@secure-task-management/data';
import * as TaskActions from './task.actions';

export interface TaskState extends EntityState<TaskResponseDto> {
  selectedTaskId: number | null;
  loading: boolean;
  error: any;
  filter: string;
}

export const adapter: EntityAdapter<TaskResponseDto> = createEntityAdapter<TaskResponseDto>({
  selectId: (task: TaskResponseDto) => task.id,
  sortComparer: (a: TaskResponseDto, b: TaskResponseDto) => a.id - b.id,
});

export const initialState: TaskState = adapter.getInitialState({
  selectedTaskId: null,
  loading: false,
  error: null,
  filter: 'all',
});

export const taskReducer = createReducer(
  initialState,
  
  // Load Tasks
  on(TaskActions.loadTasks, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  
  on(TaskActions.loadTasksSuccess, (state, { tasks }) => 
    adapter.setAll(tasks, {
      ...state,
      loading: false,
    })
  ),
  
  on(TaskActions.loadTasksFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Create Task
  on(TaskActions.createTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  
  on(TaskActions.createTaskSuccess, (state, { task }) => 
    adapter.addOne(task, {
      ...state,
      loading: false,
      selectedTaskId: task.id,
    })
  ),
  
  on(TaskActions.createTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Update Task
  on(TaskActions.updateTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  
  on(TaskActions.updateTaskSuccess, (state, { task }) => 
    adapter.updateOne(
      { id: task.id, changes: task },
      {
        ...state,
        loading: false,
      }
    )
  ),
  
  on(TaskActions.updateTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Delete Task
  on(TaskActions.deleteTask, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  
  on(TaskActions.deleteTaskSuccess, (state, { id }) => 
    adapter.removeOne(id, {
      ...state,
      loading: false,
      selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
    })
  ),
  
  on(TaskActions.deleteTaskFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  
  // Select Task
  on(TaskActions.selectTask, (state, { taskId }) => ({
    ...state,
    selectedTaskId: taskId,
  })),
  
  // Filter Tasks
  on(TaskActions.filterTasks, (state, { filter }) => ({
    ...state,
    filter,
  })),
  
  // Reorder Tasks
  on(TaskActions.reorderTasks, (state, { previousIndex, currentIndex }) => {
    // Get all tasks as an array
    const tasks = Object.values(state.entities).filter(task => task !== undefined) as TaskResponseDto[];
    
    // Perform the reordering
    const taskToMove = tasks[previousIndex];
    const reorderedTasks = [...tasks];
    reorderedTasks.splice(previousIndex, 1);
    reorderedTasks.splice(currentIndex, 0, taskToMove);
    
    // Update the state with the reordered tasks
    return adapter.setAll(reorderedTasks, state);
  })
);

// Export the entity selectors
export const {
  selectIds,
  selectEntities,
  selectAll,
  selectTotal,
} = adapter.getSelectors();
