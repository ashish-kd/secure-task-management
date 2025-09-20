import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TaskState, selectAll } from './task.reducer';
import { TaskCategory } from '@secure-task-management/data';

export const selectTaskState = createFeatureSelector<TaskState>('tasks');

export const selectAllTasks = createSelector(
  selectTaskState,
  selectAll
);

export const selectTasksLoading = createSelector(
  selectTaskState,
  (state: TaskState) => state.loading
);

export const selectTasksError = createSelector(
  selectTaskState,
  (state: TaskState) => state.error
);

export const selectSelectedTaskId = createSelector(
  selectTaskState,
  (state: TaskState) => state.selectedTaskId
);

export const selectSelectedTask = createSelector(
  selectTaskState,
  selectSelectedTaskId,
  (state, selectedId) => selectedId ? state.entities[selectedId] : null
);

export const selectTaskFilter = createSelector(
  selectTaskState,
  (state: TaskState) => state.filter
);

export const selectFilteredTasks = createSelector(
  selectAllTasks,
  selectTaskFilter,
  (tasks, filter) => {
    if (filter === 'all') {
      return tasks;
    }
    return tasks.filter(task => task.category.toLowerCase() === filter);
  }
);

export const selectTasksByCategory = createSelector(
  selectAllTasks,
  (tasks) => {
    return {
      work: tasks.filter(task => task.category === TaskCategory.WORK),
      personal: tasks.filter(task => task.category === TaskCategory.PERSONAL),
    };
  }
);

export const selectTasksCountByStatus = createSelector(
  selectAllTasks,
  (tasks) => {
    return {
      todo: tasks.filter(task => task.status === 'todo').length,
      in_progress: tasks.filter(task => task.status === 'in_progress').length,
      done: tasks.filter(task => task.status === 'done').length,
    };
  }
);
