import { TaskCategory, TaskStatus } from '../interfaces/task.interface';

export class CreateTaskDto {
  title!: string;
  description!: string;
  status!: TaskStatus;
  category!: TaskCategory;
  dueDate?: Date;
  assignedToId?: number;
  organizationId!: number;
}

export class UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
  category?: TaskCategory;
  dueDate?: Date;
  assignedToId?: number;
}

export class TaskResponseDto {
  id!: number;
  title!: string;
  description!: string;
  status!: TaskStatus;
  category!: TaskCategory;
  dueDate?: Date;
  assignedTo?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  organization!: {
    id: number;
    name: string;
  };
  createdBy!: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt!: Date;
  updatedAt!: Date;
}