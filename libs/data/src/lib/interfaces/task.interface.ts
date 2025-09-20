export enum TaskStatus {
    TODO = 'todo',
    IN_PROGRESS = 'in_progress',
    DONE = 'done'
  }
  
  export enum TaskCategory {
    WORK = 'work',
    PERSONAL = 'personal'
  }
  
  export interface ITask {
    id: number;
    title: string;
    description: string;
    status: TaskStatus;
    category: TaskCategory;
    dueDate?: Date;
    assignedToId: number;
    organizationId: number;
    createdById: number;
    createdAt: Date;
    updatedAt: Date;
  }
