import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { LoginDto, AuthResponseDto, RegisterDto, CreateOrganizationDto } from '@secure-task-management/data';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should send login request and store token and user info', () => {
      const loginDto: LoginDto = { email: 'test@example.com', password: 'password123' };
      const mockResponse: AuthResponseDto = {
        accessToken: 'mock-token',
        user: {
          id: 1,
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          role: 'admin',
          organizationId: 1,
          permissions: ['read:task', 'create:task'],
        },
      };

      service.login(loginDto).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(service.isAuthenticated()).toBe(true);
        expect(service.getCurrentUser()).toEqual({
          ...mockResponse.user,
          token: mockResponse.accessToken,
        });
        expect(service.getToken()).toEqual(mockResponse.accessToken);
      });

      const req = httpMock.expectOne(`${service['API_URL']}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginDto);
      req.flush(mockResponse);
    });

    it('should handle login error', () => {
      const loginDto: LoginDto = { email: 'test@example.com', password: 'wrong-password' };
      const errorMessage = 'Invalid credentials';

      service.login(loginDto).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(service.isAuthenticated()).toBe(false);
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}/auth/login`);
      req.error(new ErrorEvent('error', { message: errorMessage }));
    });
  });

  describe('register', () => {
    it('should send register request and store token and user info', () => {
      const registerDto: RegisterDto = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        organizationId: 1,
        roleId: 1
      };
      const mockResponse: AuthResponseDto = {
        accessToken: 'mock-token',
        user: {
          id: 2,
          email: 'newuser@example.com',
          firstName: 'New',
          lastName: 'User',
          role: 'viewer',
          organizationId: 1,
          permissions: ['read:task'],
        },
      };

      service.register(registerDto).subscribe((response) => {
        expect(response).toEqual(mockResponse);
        expect(service.isAuthenticated()).toBe(true);
        expect(service.getCurrentUser()).toEqual({
          ...mockResponse.user,
          token: mockResponse.accessToken,
        });
      });

      const req = httpMock.expectOne(`${service['API_URL']}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerDto);
      req.flush(mockResponse);
    });

    it('should handle registration error', () => {
      const registerDto: RegisterDto = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        organizationId: 1,
        roleId: 1
      };

      service.register(registerDto).subscribe({
        next: () => fail('Expected error, got success'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(service.isAuthenticated()).toBe(false);
        },
      });

      const req = httpMock.expectOne(`${service['API_URL']}/auth/register`);
      req.error(new ErrorEvent('error', { message: 'Registration failed' }));
    });
  });

  describe('createOrganization', () => {
    it('should send create organization request', () => {
      const createOrgDto: CreateOrganizationDto = {
        name: 'New Organization',
        parentId: 1
      };
      const mockResponse = { id: 2, name: 'New Organization', parentId: 1 };

      service.createOrganization(createOrgDto).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${service['API_URL']}/auth/organization`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createOrgDto);
      req.flush(mockResponse);
    });
  });

  describe('logout', () => {
    it('should clear token and user info', () => {
      // Setup: store token and user info
      localStorage.setItem(service['TOKEN_KEY'], 'mock-token');
      localStorage.setItem(
        service['USER_KEY'],
        JSON.stringify({
          id: 1,
          email: 'test@example.com',
        })
      );

      // Verify setup
      expect(localStorage.getItem(service['TOKEN_KEY'])).toBeTruthy();
      expect(localStorage.getItem(service['USER_KEY'])).toBeTruthy();

      // Execute logout
      service.logout();

      // Verify logout
      expect(localStorage.getItem(service['TOKEN_KEY'])).toBeNull();
      expect(localStorage.getItem(service['USER_KEY'])).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('permission and role checks', () => {
    beforeEach(() => {
      // Setup a mock user
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'admin',
        permissions: ['read:task', 'create:task'],
        token: 'mock-token',
      };

      // Set the current user
      (service as any).currentUserSubject.next(mockUser);
    });

    it('should check if user has a specific permission', () => {
      expect(service.hasPermission('read:task')).toBe(true);
      expect(service.hasPermission('delete:task')).toBe(false);
    });

    it('should check if user has a specific role', () => {
      expect(service.hasRole('admin')).toBe(true);
      expect(service.hasRole('owner')).toBe(false);
    });
  });

  describe('loadStoredUser', () => {
    it('should load user from localStorage on initialization', () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'admin',
        organizationId: 1,
        permissions: ['read:task']
      };

      localStorage.setItem(service['TOKEN_KEY'], 'mock-token');
      localStorage.setItem(service['USER_KEY'], JSON.stringify(mockUser));

      // Create new service instance to trigger loadStoredUser
      const newService = new AuthService(TestBed.inject(HttpClient));

      expect(newService.isAuthenticated()).toBe(true);
      expect(newService.getCurrentUser()).toEqual({
        ...mockUser,
        token: 'mock-token'
      });
    });

    it('should handle invalid JSON in localStorage', () => {
      localStorage.setItem(service['TOKEN_KEY'], 'mock-token');
      localStorage.setItem(service['USER_KEY'], 'invalid-json');

      const consoleSpy = spyOn(console, 'error');
      const newService = new AuthService(TestBed.inject(HttpClient));

      expect(consoleSpy).toHaveBeenCalledWith('Failed to parse stored user info:', expect.any(Error));
      expect(newService.isAuthenticated()).toBe(false);
    });
  });
});
