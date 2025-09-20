import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { TaskState, taskReducer } from './task/task.reducer';

export interface AppState {
  tasks: TaskState;
}

export const reducers: ActionReducerMap<AppState> = {
  tasks: taskReducer,
};

export const metaReducers: MetaReducer<AppState>[] = [];
