# Database Entity Relationship Diagram

## Entity Relationships

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Organization  │    │      User       │    │      Role       │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ id (PK)         │    │ id (PK)         │    │ id (PK)         │
│ name            │◄───┤ organizationId  │    │ name            │
│ parentId (FK)   │    │ roleId (FK)     │───►│ description     │
│ createdAt       │    │ email           │    │ createdAt       │
│ updatedAt       │    │ password        │    │ updatedAt       │
└─────────────────┘    │ firstName       │    └─────────────────┘
                       │ lastName        │
                       │ createdAt       │
                       │ updatedAt       │
                       └─────────────────┘
                                │
                                │
                                ▼
                       ┌─────────────────┐
                       │   Task          │
                       ├─────────────────┤
                       │ id (PK)         │
                       │ title           │
                       │ description     │
                       │ status          │
                       │ category        │
                       │ dueDate         │
                       │ assignedToId(FK)│
                       │ organizationId  │
                       │ createdById(FK) │
                       │ createdAt       │
                       │ updatedAt       │
                       └─────────────────┘

┌─────────────────┐    ┌─────────────────┐
│   Permission    │    │ Role_Permission │
├─────────────────┤    ├─────────────────┤
│ id (PK)         │    │ id (PK)         │
│ name            │◄───┤ roleId (FK)     │
│ description     │    │ permissionId(FK)│
│ createdAt       │    └─────────────────┘
│ updatedAt       │
└─────────────────┘

┌─────────────────┐
│   AuditLog      │
├─────────────────┤
│ id (PK)         │
│ userId (FK)     │
│ organizationId  │
│ action          │
│ resourceType    │
│ resourceId      │
│ details         │
│ ip              │
│ userAgent       │
│ success         │
│ createdAt       │
└─────────────────┘
```

## Relationship Details

### One-to-Many Relationships
- **Organization → Users**: One organization can have many users
- **Organization → Tasks**: One organization can have many tasks
- **User → Tasks (createdBy)**: One user can create many tasks
- **User → Tasks (assignedTo)**: One user can be assigned to many tasks
- **Role → Users**: One role can be assigned to many users

### Many-to-Many Relationships
- **Role ↔ Permission**: Many-to-many through `Role_Permission` table
  - One role can have many permissions
  - One permission can belong to many roles

### Self-Referencing Relationships
- **Organization → Organization**: Parent-child organization hierarchy
  - `parentId` references another organization's `id`

## Key Constraints

### Primary Keys
- All entities have an auto-incrementing `id` as primary key

### Foreign Keys
- `User.organizationId` → `Organization.id`
- `User.roleId` → `Role.id`
- `Task.organizationId` → `Organization.id`
- `Task.createdById` → `User.id`
- `Task.assignedToId` → `User.id` (nullable)
- `Organization.parentId` → `Organization.id` (nullable)
- `AuditLog.userId` → `User.id`

### Unique Constraints
- `User.email` must be unique
- `Permission.name` must be unique

### Check Constraints
- `Task.status` must be one of: 'todo', 'in_progress', 'done'
- `Task.category` must be one of: 'work', 'personal'
- `Role.name` must be one of: 'owner', 'admin', 'viewer'

## Indexes

### Performance Indexes
- `User.email` (unique index)
- `User.organizationId` (for organization-based queries)
- `Task.organizationId` (for organization-based queries)
- `Task.assignedToId` (for user assignment queries)
- `Task.createdById` (for creator queries)
- `AuditLog.userId` (for user audit queries)
- `AuditLog.organizationId` (for organization audit queries)
- `AuditLog.createdAt` (for time-based queries)

## Data Flow

### Task Creation Flow
1. User creates task → `Task` entity
2. Task belongs to user's organization → `Organization` isolation
3. Task creator tracked → `User.createdById`
4. Task assignment optional → `User.assignedToId`
5. Action logged → `AuditLog` entity

### Permission Check Flow
1. User has role → `User.roleId` → `Role`
2. Role has permissions → `Role_Permission` → `Permission`
3. Check if required permission exists in user's permissions
4. Log access attempt → `AuditLog`

### Organization Hierarchy
1. Organizations can have parent organizations
2. Users inherit organization context
3. Tasks are scoped to organization
4. Audit logs track organization context
