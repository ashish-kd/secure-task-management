import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResponseDto, TaskStatus } from '@secure-task-management/data';
import { Chart, registerables } from 'chart.js';
import { ThemeService } from '../../../core/services/theme.service';

Chart.register(...registerables);

@Component({
  selector: 'app-task-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <h3>Task Completion Status</h3>
      <canvas id="taskChart"></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      background-color: var(--bg-primary);
      border-radius: 8px;
      padding: 1.5rem;
      box-shadow: var(--shadow-sm);
      margin-bottom: 1.5rem;
      border: 1px solid var(--border-color);
    }
    
    h3 {
      margin-top: 0;
      margin-bottom: 1rem;
      font-size: 1.125rem;
    }
  `]
})
export class TaskChartComponent implements OnChanges, OnInit {
  @Input() tasks: TaskResponseDto[] = [];
  
  private chart: Chart | null = null;
  private isDarkMode = false;
  
  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
      if (this.tasks?.length) {
        this.renderChart();
      }
    });
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tasks'] && this.tasks) {
      this.renderChart();
    }
  }

  private renderChart(): void {
    const ctx = document.getElementById('taskChart') as HTMLCanvasElement;
    
    if (!ctx) {
      console.error('Could not find chart canvas element');
      return;
    }
    
    // Destroy previous chart if it exists
    if (this.chart) {
      this.chart.destroy();
    }
    
    // Count tasks by status
    const statusCounts = this.countTasksByStatus();
    
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['To Do', 'In Progress', 'Done'],
        datasets: [{
          label: 'Task Count',
          data: [
            statusCounts.todo,
            statusCounts.in_progress,
            statusCounts.done
          ],
          backgroundColor: this.isDarkMode ? [
            'rgba(59, 130, 246, 0.5)', // Blue for To Do (dark mode)
            'rgba(245, 158, 11, 0.5)', // Yellow for In Progress (dark mode)
            'rgba(16, 185, 129, 0.5)'  // Green for Done (dark mode)
          ] : [
            'rgba(219, 234, 254, 1)', // Light blue for To Do
            'rgba(254, 243, 199, 1)', // Light yellow for In Progress
            'rgba(209, 250, 229, 1)'  // Light green for Done
          ],
          borderColor: this.isDarkMode ? [
            'rgba(59, 130, 246, 1)', // Blue for To Do (dark mode)
            'rgba(245, 158, 11, 1)', // Yellow for In Progress (dark mode)
            'rgba(16, 185, 129, 1)'  // Green for Done (dark mode)
          ] : [
            'rgba(30, 64, 175, 1)', // Dark blue for To Do
            'rgba(146, 64, 14, 1)', // Dark yellow/orange for In Progress
            'rgba(6, 95, 70, 1)'    // Dark green for Done
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: this.isDarkMode ? '#d1d5db' : '#6b7280'
            },
            grid: {
              color: this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
            }
          },
          x: {
            ticks: {
              color: this.isDarkMode ? '#d1d5db' : '#6b7280'
            },
            grid: {
              color: this.isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
            }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                return `${label}: ${value}`;
              }
            }
          }
        }
      }
    });
  }

  private countTasksByStatus() {
    const counts = {
      todo: 0,
      in_progress: 0,
      done: 0
    };
    
    this.tasks.forEach(task => {
      switch (task.status) {
        case TaskStatus.TODO:
          counts.todo++;
          break;
        case TaskStatus.IN_PROGRESS:
          counts.in_progress++;
          break;
        case TaskStatus.DONE:
          counts.done++;
          break;
      }
    });
    
    return counts;
  }
}
