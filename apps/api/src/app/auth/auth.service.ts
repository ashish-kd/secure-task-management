import { Injectable, UnauthorizedException, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, Role, Organization } from '../entities';
import {
  LoginDto,
  RegisterDto,
  CreateOrganizationDto,
  AuthResponseDto,
  JwtPayloadDto,
  PermissionType,
  RoleType,
} from '@secure-task-management/data';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
      relations: ['role', 'role.permissions'],
    } as FindOneOptions<User>);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.generateAuthResponse(user);
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    } as FindOneOptions<User>);

    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    // Verify the organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id: registerDto.organizationId },
    } as FindOneOptions<Organization>);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Verify the role exists
    const role = await this.roleRepository.findOne({
      where: { id: registerDto.roleId },
      relations: ['permissions'],
    } as FindOneOptions<Role>);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(registerDto.password, saltRounds);

    // Create new user
    const newUser = this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    await this.userRepository.save(newUser);

    // Reload user with role and permissions
    const savedUser = await this.userRepository.findOne({
      where: { id: newUser.id },
      relations: ['role', 'role.permissions'],
    } as FindOneOptions<User>);

    return this.generateAuthResponse(savedUser);
  }

  async createOrganization(createOrgDto: CreateOrganizationDto): Promise<Organization> {
    const organization = this.organizationRepository.create({
      name: createOrgDto.name,
      parentId: createOrgDto.parentId,
    });

    return this.organizationRepository.save(organization);
  }

  private async generateAuthResponse(user: User): Promise<AuthResponseDto> {
    // Map permissions from user's role
    const permissions = user.role?.permissions?.map(p => p.name) || [];

    const payload: JwtPayloadDto = {
      userId: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role.name,
      permissions,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.name,
        organizationId: user.organizationId,
        permissions,
      },
    };
  }

  async validateUserById(userId: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'role.permissions'],
    } as FindOneOptions<User>);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async getUserPermissions(userId: number): Promise<PermissionType[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'role.permissions'],
    } as FindOneOptions<User>);

    if (!user || !user.role || !user.role.permissions) {
      return [];
    }

    return user.role.permissions.map(p => p.name);
  }
}

