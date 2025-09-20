import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface KeyboardShortcut {
  key: string;
  description: string;
  action: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class KeyboardShortcutsService {
  private shortcuts: KeyboardShortcut[] = [];
  private showShortcutsGuide = new BehaviorSubject<boolean>(false);
  
  public showShortcutsGuide$ = this.showShortcutsGuide.asObservable();
  
  constructor() {
    // Register the help shortcut
    this.registerShortcut({
      key: '?',
      description: 'Show keyboard shortcuts',
      action: () => this.toggleShortcutsGuide()
    });
    
    // Listen for keyboard events
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
  }
  
  registerShortcut(shortcut: KeyboardShortcut): void {
    // Check if shortcut already exists
    const existingIndex = this.shortcuts.findIndex(s => s.key === shortcut.key);
    
    if (existingIndex !== -1) {
      // Replace existing shortcut
      this.shortcuts[existingIndex] = shortcut;
    } else {
      // Add new shortcut
      this.shortcuts.push(shortcut);
    }
  }
  
  getShortcuts(): KeyboardShortcut[] {
    return [...this.shortcuts];
  }
  
  toggleShortcutsGuide(): void {
    this.showShortcutsGuide.next(!this.showShortcutsGuide.value);
  }
  
  private handleKeyDown(event: KeyboardEvent): void {
    // Ignore keydown events in input fields
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }
    
    // Find matching shortcut
    const shortcut = this.shortcuts.find(s => s.key === event.key);
    
    if (shortcut) {
      event.preventDefault();
      shortcut.action();
    }
  }
}
