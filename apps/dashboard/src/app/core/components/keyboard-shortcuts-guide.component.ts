import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeyboardShortcutsService, KeyboardShortcut } from '../services/keyboard-shortcuts.service';

@Component({
  selector: 'app-keyboard-shortcuts-guide',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      class="shortcuts-overlay" 
      *ngIf="showGuide" 
      (click)="closeGuide()"
      [class.dark-theme]="isDarkMode"
    >
      <div class="shortcuts-modal" (click)="$event.stopPropagation()">
        <div class="shortcuts-header">
          <h2>Keyboard Shortcuts</h2>
          <button class="close-btn" (click)="closeGuide()">×</button>
        </div>
        <div class="shortcuts-content">
          <div class="shortcuts-list">
            <div class="shortcut-item" *ngFor="let shortcut of shortcuts">
              <div class="shortcut-key">{{ shortcut.key }}</div>
              <div class="shortcut-description">{{ shortcut.description }}</div>
            </div>
            
            <div *ngIf="shortcuts.length === 0" class="no-shortcuts">
              No keyboard shortcuts available
            </div>
          </div>
        </div>
        <div class="shortcuts-footer">
          <p>Press <strong>?</strong> to toggle this guide</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .shortcuts-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .shortcuts-modal {
      background-color: var(--bg-primary);
      border-radius: 8px;
      box-shadow: var(--shadow-lg);
      width: 90%;
      max-width: 500px;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
    }
    
    .shortcuts-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .shortcuts-header h2 {
      margin: 0;
      font-size: 1.25rem;
    }
    
    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-primary);
      padding: 0.25rem 0.5rem;
      line-height: 1;
    }
    
    .shortcuts-content {
      padding: 1rem;
      overflow-y: auto;
      flex: 1;
    }
    
    .shortcuts-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    
    .shortcut-item {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    
    .shortcut-key {
      background-color: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 0.25rem 0.5rem;
      font-family: monospace;
      font-weight: bold;
      min-width: 2rem;
      text-align: center;
    }
    
    .shortcut-description {
      flex: 1;
    }
    
    .no-shortcuts {
      text-align: center;
      color: var(--text-secondary);
      padding: 1rem;
    }
    
    .shortcuts-footer {
      padding: 1rem;
      border-top: 1px solid var(--border-color);
      text-align: center;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }
    
    @media (max-width: 768px) {
      .shortcuts-modal {
        width: 95%;
        max-height: 90vh;
      }
    }
  `]
})
export class KeyboardShortcutsGuideComponent implements OnInit {
  shortcuts: KeyboardShortcut[] = [];
  showGuide = false;
  isDarkMode = false;
  
  constructor(private keyboardShortcutsService: KeyboardShortcutsService) {}
  
  ngOnInit(): void {
    this.shortcuts = this.keyboardShortcutsService.getShortcuts();
    
    this.keyboardShortcutsService.showShortcutsGuide$.subscribe(show => {
      this.showGuide = show;
      
      // When showing the guide, update the shortcuts list
      if (show) {
        this.shortcuts = this.keyboardShortcutsService.getShortcuts();
      }
    });
    
    // Check for dark mode
    if (typeof document !== 'undefined') {
      this.isDarkMode = document.documentElement.classList.contains('dark-theme');
    }
  }
  
  closeGuide(): void {
    this.keyboardShortcutsService.toggleShortcutsGuide();
  }
}
