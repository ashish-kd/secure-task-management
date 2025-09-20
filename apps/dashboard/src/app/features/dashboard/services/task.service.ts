import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  CreateTaskDto, 
  UpdateTaskDto, 
  TaskResponseDto 
} from '@secure-task-management/data';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly API_URL = '/api/tasks';

  constructor(private http: HttpClient) {}

  getTasks(): Observable<TaskResponseDto[]> {
    return this.http.get<TaskResponseDto[]>(this.API_URL);
  }

  getTask(id: number): Observable<TaskResponseDto> {
    return this.http.get<TaskResponseDto>(`${this.API_URL}/${id}`);
  }

  createTask(task: CreateTaskDto): Observable<TaskResponseDto> {
    return this.http.post<TaskResponseDto>(this.API_URL, task);
  }

  updateTask(id: number, task: UpdateTaskDto): Observable<TaskResponseDto> {
    return this.http.put<TaskResponseDto>(`${this.API_URL}/${id}`, task);
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}
