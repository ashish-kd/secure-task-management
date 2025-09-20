import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'app_theme';
  private isDarkMode = new BehaviorSubject<boolean>(false);
  
  public isDarkMode$ = this.isDarkMode.asObservable();
  
  constructor() {
    this.initTheme();
  }
  
  private initTheme(): void {
    // Check if theme is stored in localStorage
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem(this.THEME_KEY);
      
      if (storedTheme) {
        this.setTheme(storedTheme as Theme);
      } else {
        // Check for system preference
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.setTheme(prefersDark ? 'dark' : 'light');
      }
      
      // Listen for system theme changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(this.THEME_KEY)) {
          this.setTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }
  
  public toggleTheme(): void {
    const newTheme = this.isDarkMode.value ? 'light' : 'dark';
    this.setTheme(newTheme);
  }
  
  public setTheme(theme: Theme): void {
    const isDark = theme === 'dark';
    
    if (typeof window !== 'undefined') {
      // Save to localStorage
      localStorage.setItem(this.THEME_KEY, theme);
      
      // Update document class
      if (isDark) {
        document.documentElement.classList.add('dark-theme');
      } else {
        document.documentElement.classList.remove('dark-theme');
      }
    }
    
    this.isDarkMode.next(isDark);
  }
  
  public getCurrentTheme(): Theme {
    return this.isDarkMode.value ? 'dark' : 'light';
  }
}
