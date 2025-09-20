import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { User, Role, Organization } from '../entities';
import { LoginDto, RegisterDto, CreateOrganizationDto, RoleType, PermissionType } from '@secure-task-management/data';
import { UnauthorizedException, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: Repository<User>;
  let roleRepository: Repository<Role>;
  let organizationRepository: Repository<Organization>;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'Test',
    lastName: 'User',
    organizationId: 1,
    roleId: 1,
    role: {
      id: 1,
      name: RoleType.ADMIN,
      permissions: [
        { id: 1, name: PermissionType.CREATE_TASK },
        { id: 2, name: PermissionType.READ_TASK },
      ],
    },
  };

  const mockRole = {
    id: 1,
    name: RoleType.ADMIN,
    description: 'Administrator role',
    permissions: [
      { id: 1, name: PermissionType.CREATE_TASK },
      { id: 2, name: PermissionType.READ_TASK },
    ],
  };

  const mockOrganization = {
    id: 1,
    name: 'Test Organization',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Role),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Organization),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    roleRepository = module.get<Repository<Role>>(getRepositoryToken(Role));
    organizationRepository = module.get<Repository<Organization>>(getRepositoryToken(Organization));
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      mockedBcrypt.compare.mockResolvedValue(true as never);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);
      jest.spyOn(jwtService, 'sign').mockReturnValue('jwt-token');

      const result = await service.login(loginDto);

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: loginDto.email },
        relations: ['role', 'role.permissions'],
      });
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.password);
      expect(jwtService.sign).toHaveBeenCalled();
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('user');
    });

    it('should throw UnauthorizedException for invalid email', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      mockedBcrypt.compare.mockResolvedValue(false as never);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    const registerDto: RegisterDto = {
      email: 'newuser@example.com',
      password: 'password123',
      firstName: 'New',
      lastName: 'User',
      organizationId: 1,
      roleId: 1,
    };

    it('should register user successfully', async () => {
      mockedBcrypt.hash.mockResolvedValue('hashedPassword' as never);
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(mockOrganization as any);
      jest.spyOn(roleRepository, 'findOne').mockResolvedValue(mockRole as any);
      jest.spyOn(userRepository, 'create').mockReturnValue(mockUser as any);
      jest.spyOn(userRepository, 'save').mockResolvedValue(mockUser as any);
      jest.spyOn(userRepository, 'findOne').mockResolvedValueOnce(null).mockResolvedValueOnce(mockUser as any);
      jest.spyOn(jwtService, 'sign').mockReturnValue('jwt-token');

      const result = await service.register(registerDto);

      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
      expect(organizationRepository.findOne).toHaveBeenCalledWith({ where: { id: registerDto.organizationId } });
      expect(roleRepository.findOne).toHaveBeenCalledWith({
        where: { id: registerDto.roleId },
        relations: ['permissions'],
      });
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(registerDto.password, 10);
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('user');
    });

    it('should throw ConflictException for existing email', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException for non-existent organization', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(null);

      await expect(service.register(registerDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException for non-existent role', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(organizationRepository, 'findOne').mockResolvedValue(mockOrganization as any);
      jest.spyOn(roleRepository, 'findOne').mockResolvedValue(null);

      await expect(service.register(registerDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('createOrganization', () => {
    const createOrgDto: CreateOrganizationDto = {
      name: 'New Organization',
      parentId: 1,
    };

    it('should create organization successfully', async () => {
      jest.spyOn(organizationRepository, 'create').mockReturnValue(mockOrganization as any);
      jest.spyOn(organizationRepository, 'save').mockResolvedValue(mockOrganization as any);

      const result = await service.createOrganization(createOrgDto);

      expect(organizationRepository.create).toHaveBeenCalledWith({
        name: createOrgDto.name,
        parentId: createOrgDto.parentId,
      });
      expect(organizationRepository.save).toHaveBeenCalled();
      expect(result).toEqual(mockOrganization);
    });
  });

  describe('validateUserById', () => {
    it('should return user if found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);

      const result = await service.validateUserById(1);

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['role', 'role.permissions'],
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);

      await expect(service.validateUserById(1)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getUserPermissions', () => {
    it('should return user permissions', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(mockUser as any);

      const result = await service.getUserPermissions(1);

      expect(result).toEqual([PermissionType.CREATE_TASK, PermissionType.READ_TASK]);
    });

    it('should return empty array if user has no role or permissions', async () => {
      const userWithoutRole = { ...mockUser, role: null };
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(userWithoutRole as any);

      const result = await service.getUserPermissions(1);

      expect(result).toEqual([]);
    });
  });
});

