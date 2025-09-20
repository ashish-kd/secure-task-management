import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PermissionType, RoleType } from '@secure-task-management/data';
import { User, Organization, Role, Permission } from '../../entities';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Organization) private organizationRepository: Repository<Organization>,
    @InjectRepository(Role) private roleRepository: Repository<Role>,
    @InjectRepository(Permission) private permissionRepository: Repository<Permission>,
  ) {}

  async seed() {
    // Check if data already exists
    const existingUsers = await this.userRepository.count();
    if (existingUsers > 0) {
      console.log('Database already seeded, skipping...');
      return { message: 'Database already seeded' };
    }

    // Seed permissions
    const permissions = await this.seedPermissions();
    
    // Seed roles with permissions
    const roles = await this.seedRoles(permissions);
    
    // Seed organizations
    const organization = await this.seedOrganizations();
    
    // Seed users
    await this.seedUsers(roles, organization);
    
    return {
      message: 'Database seeded successfully',
    };
  }

  private async seedPermissions() {
    const permissionsData = [
      { name: PermissionType.CREATE_TASK, description: 'Create tasks' },
      { name: PermissionType.READ_TASK, description: 'View tasks' },
      { name: PermissionType.UPDATE_TASK, description: 'Update tasks' },
      { name: PermissionType.DELETE_TASK, description: 'Delete tasks' },
      { name: PermissionType.READ_AUDIT, description: 'View audit logs' },
    ];

    const permissions: Permission[] = [];
    for (const permData of permissionsData) {
      const permission = this.permissionRepository.create(permData);
      permissions.push(await this.permissionRepository.save(permission));
    }

    return permissions;
  }

  private async seedRoles(permissions: Permission[]) {
    const createTaskPerm = permissions.find(p => p.name === PermissionType.CREATE_TASK);
    const readTaskPerm = permissions.find(p => p.name === PermissionType.READ_TASK);
    const updateTaskPerm = permissions.find(p => p.name === PermissionType.UPDATE_TASK);
    const deleteTaskPerm = permissions.find(p => p.name === PermissionType.DELETE_TASK);
    const readAuditPerm = permissions.find(p => p.name === PermissionType.READ_AUDIT);

    // Owner role - has all permissions
    const ownerRole = this.roleRepository.create({
      name: RoleType.OWNER,
      description: 'Organization owner with full access',
      permissions: permissions,
    });

    // Admin role - cannot perform certain admin-only actions
    const adminRole = this.roleRepository.create({
      name: RoleType.ADMIN,
      description: 'Administrator with task management permissions',
      permissions: [createTaskPerm, readTaskPerm, updateTaskPerm, deleteTaskPerm],
    });

    // Viewer role - can only view tasks
    const viewerRole = this.roleRepository.create({
      name: RoleType.VIEWER,
      description: 'Viewer with read-only access',
      permissions: [readTaskPerm],
    });

    return {
      owner: await this.roleRepository.save(ownerRole),
      admin: await this.roleRepository.save(adminRole),
      viewer: await this.roleRepository.save(viewerRole),
    };
  }

  private async seedOrganizations() {
    const mainOrg = this.organizationRepository.create({
      name: 'Main Organization',
    });
    
    const savedMainOrg = await this.organizationRepository.save(mainOrg);
    
    // Create a child organization
    const childOrg = this.organizationRepository.create({
      name: 'Child Organization',
      parentId: savedMainOrg.id,
    });
    
    await this.organizationRepository.save(childOrg);
    
    return savedMainOrg;
  }

  private async seedUsers(roles: { owner: Role, admin: Role, viewer: Role }, organization: Organization) {
    const saltRounds = 10;
    
    // Owner user
    const owner = this.userRepository.create({
      email: 'owner@example.com',
      password: await bcrypt.hash('password123', saltRounds),
      firstName: 'Owner',
      lastName: 'User',
      organizationId: organization.id,
      roleId: roles.owner.id,
    });
    
    // Admin user
    const admin = this.userRepository.create({
      email: 'admin@example.com',
      password: await bcrypt.hash('password123', saltRounds),
      firstName: 'Admin',
      lastName: 'User',
      organizationId: organization.id,
      roleId: roles.admin.id,
    });
    
    // Viewer user
    const viewer = this.userRepository.create({
      email: 'viewer@example.com',
      password: await bcrypt.hash('password123', saltRounds),
      firstName: 'Viewer',
      lastName: 'User',
      organizationId: organization.id,
      roleId: roles.viewer.id,
    });
    
    await this.userRepository.save([owner, admin, viewer]);
  }
}
