import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Mock window.matchMedia
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
    
    TestBed.configureTestingModule({
      providers: [ThemeService],
    });
    
    service = TestBed.inject(ThemeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('setTheme', () => {
    it('should set the theme to light', () => {
      service.setTheme('light');
      
      // Check if the theme is set correctly
      expect(service.getCurrentTheme()).toBe('light');
      
      // Check if the theme is stored in localStorage
      expect(localStorage.getItem(service['THEME_KEY'])).toBe('light');
      
      // Check if the isDarkMode$ observable emits the correct value
      service.isDarkMode$.subscribe(isDark => {
        expect(isDark).toBe(false);
      });
    });

    it('should set the theme to dark', () => {
      service.setTheme('dark');
      
      // Check if the theme is set correctly
      expect(service.getCurrentTheme()).toBe('dark');
      
      // Check if the theme is stored in localStorage
      expect(localStorage.getItem(service['THEME_KEY'])).toBe('dark');
      
      // Check if the isDarkMode$ observable emits the correct value
      service.isDarkMode$.subscribe(isDark => {
        expect(isDark).toBe(true);
      });
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark', () => {
      // Start with light theme
      service.setTheme('light');
      expect(service.getCurrentTheme()).toBe('light');
      
      // Toggle to dark
      service.toggleTheme();
      expect(service.getCurrentTheme()).toBe('dark');
    });

    it('should toggle from dark to light', () => {
      // Start with dark theme
      service.setTheme('dark');
      expect(service.getCurrentTheme()).toBe('dark');
      
      // Toggle to light
      service.toggleTheme();
      expect(service.getCurrentTheme()).toBe('light');
    });
  });

  describe('initTheme', () => {
    it('should use stored theme from localStorage if available', () => {
      // Set a theme in localStorage
      localStorage.setItem(service['THEME_KEY'], 'dark');
      
      // Create a new instance of the service to trigger initTheme
      const newService = TestBed.inject(ThemeService);
      
      // Check if the theme was loaded from localStorage
      expect(newService.getCurrentTheme()).toBe('dark');
    });
  });
});
