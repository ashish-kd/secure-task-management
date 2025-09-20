import { TestBed } from '@angular/core/testing';
import { KeyboardShortcutsService, KeyboardShortcut } from './keyboard-shortcuts.service';

describe('KeyboardShortcutsService', () => {
  let service: KeyboardShortcutsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [KeyboardShortcutsService],
    });
    service = TestBed.inject(KeyboardShortcutsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('registerShortcut', () => {
    it('should register a new shortcut', () => {
      const shortcut: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut',
        action: jest.fn(),
      };

      service.registerShortcut(shortcut);
      
      const shortcuts = service.getShortcuts();
      expect(shortcuts).toContainEqual(shortcut);
    });

    it('should replace an existing shortcut with the same key', () => {
      const shortcut1: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut 1',
        action: jest.fn(),
      };

      const shortcut2: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut 2',
        action: jest.fn(),
      };

      service.registerShortcut(shortcut1);
      service.registerShortcut(shortcut2);
      
      const shortcuts = service.getShortcuts();
      expect(shortcuts).toContainEqual(shortcut2);
      expect(shortcuts).not.toContainEqual(shortcut1);
    });
  });

  describe('toggleShortcutsGuide', () => {
    it('should toggle the shortcuts guide visibility', () => {
      // Initially, the guide should be hidden
      service.showShortcutsGuide$.subscribe(show => {
        expect(show).toBe(false);
      });

      // Toggle to show
      service.toggleShortcutsGuide();
      service.showShortcutsGuide$.subscribe(show => {
        expect(show).toBe(true);
      });

      // Toggle to hide
      service.toggleShortcutsGuide();
      service.showShortcutsGuide$.subscribe(show => {
        expect(show).toBe(false);
      });
    });
  });

  describe('handleKeyDown', () => {
    it('should execute the action when a registered key is pressed', () => {
      const mockAction = jest.fn();
      const shortcut: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut',
        action: mockAction,
      };

      service.registerShortcut(shortcut);
      
      // Create a keyboard event
      const event = new KeyboardEvent('keydown', { key: 'a' });
      Object.defineProperty(event, 'target', { value: document.body });
      
      // Simulate key press
      service['handleKeyDown'](event);
      
      expect(mockAction).toHaveBeenCalled();
    });

    it('should not execute the action when an unregistered key is pressed', () => {
      const mockAction = jest.fn();
      const shortcut: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut',
        action: mockAction,
      };

      service.registerShortcut(shortcut);
      
      // Create a keyboard event for a different key
      const event = new KeyboardEvent('keydown', { key: 'b' });
      Object.defineProperty(event, 'target', { value: document.body });
      
      // Simulate key press
      service['handleKeyDown'](event);
      
      expect(mockAction).not.toHaveBeenCalled();
    });

    it('should not execute the action when key is pressed in an input field', () => {
      const mockAction = jest.fn();
      const shortcut: KeyboardShortcut = {
        key: 'a',
        description: 'Test shortcut',
        action: mockAction,
      };

      service.registerShortcut(shortcut);
      
      // Create an input element
      const inputElement = document.createElement('input');
      
      // Create a keyboard event with the input as target
      const event = new KeyboardEvent('keydown', { key: 'a' });
      Object.defineProperty(event, 'target', { value: inputElement });
      
      // Simulate key press
      service['handleKeyDown'](event);
      
      expect(mockAction).not.toHaveBeenCalled();
    });
  });
});
