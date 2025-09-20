# 🚀 Secure Task Management System

A comprehensive, enterprise-grade task management system built with **NestJS**, **Angular**, and **TypeORM**. Features robust role-based access control, organization-level data isolation, and a modern, responsive UI.

## ✨ What Makes This Special

- 🔐 **Enterprise Security**: JWT authentication, RBAC, audit logging
- 🏢 **Multi-Organization**: Hierarchical organizations with data isolation
- 📱 **Mobile-First**: Responsive design that works on all devices
- 🎨 **Modern UI**: Dark/light mode, drag-and-drop, keyboard shortcuts
- 🧪 **Well-Tested**: Comprehensive test coverage for both frontend and backend
- 🏗️ **Scalable Architecture**: NX monorepo with shared libraries

## 🎯 Quick Start

### Prerequisites
- **Node.js** 16+ 
- **npm** or **yarn**

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/secure-task-management.git
cd secure-task-management
npm install
```

### 2. Environment Setup
Create `.env` in the root directory:
```env
NODE_ENV=development
DB_PATH=./secure-task-management.sqlite
JWT_SECRET=your-super-secure-jwt-secret-key-change-in-production
JWT_EXPIRES_IN=1h
PORT=3000
```

### 3. Run the Application
```bash
# Terminal 1: Start Backend
npx nx serve api

# Terminal 2: Start Frontend  
npx nx serve dashboard
```

### 4. Access the App
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000/api

### 5. Login with Test Accounts
The system comes with pre-seeded test accounts:
- **Owner**: `owner@example.com` / `password123`
- **Admin**: `admin@example.com` / `password123`  
- **Viewer**: `viewer@example.com` / `password123`

## 🏗️ Architecture Overview

### NX Monorepo Structure
```
secure-task-management/
├── apps/
│   ├── api/                 # NestJS Backend
│   └── dashboard/           # Angular Frontend
├── libs/
│   ├── auth/               # Shared RBAC Logic
│   └── data/               # Shared Types & DTOs
└── README.md
```

### Why This Architecture?
- **Type Safety**: Shared TypeScript interfaces prevent bugs
- **Code Reuse**: Common logic in shared libraries
- **Maintainability**: Clear separation of concerns
- **Scalability**: Easy to add new apps or libraries

## 🔐 Security Model

### Role Hierarchy
```
Owner (Full Access)
├── Manage Organizations
├── Manage Users  
├── All Task Operations
└── View Audit Logs

Admin (Task Management)
├── Create/Edit/Delete Tasks
├── View Tasks
└── Assign Tasks

Viewer (Read-Only)
└── View Tasks Only
```

### Permission System
- **Granular Permissions**: Each action requires specific permission
- **Organization Isolation**: Users only see their organization's data
- **Audit Trail**: All actions are logged for security compliance

### Data Protection
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure, stateless authentication
- **Input Validation**: Comprehensive validation at all levels
- **SQL Injection Protection**: TypeORM parameterized queries

## 🗄️ Database Schema

### Core Entities
- **Users**: Authentication & profile data
- **Organizations**: Hierarchical organization structure
- **Roles**: User roles (Owner, Admin, Viewer)
- **Permissions**: Granular action permissions
- **Tasks**: Task data with ownership tracking
- **AuditLogs**: Security event logging

### Relationships
- Users belong to Organizations
- Users have Roles
- Roles have Permissions (many-to-many)
- Tasks belong to Organizations
- Tasks are created by Users
- Tasks can be assigned to Users

### Entity Relationship Diagram
For a detailed visual representation of the database schema, see [docs/ERD.md](docs/ERD.md).

## 🚀 Features

### Backend Features
- ✅ **JWT Authentication** with token validation
- ✅ **Role-Based Access Control** with decorators
- ✅ **Organization Data Isolation** 
- ✅ **Comprehensive Audit Logging**
- ✅ **Input Validation** with DTOs
- ✅ **Error Handling** with proper HTTP status codes
- ✅ **Database Seeding** with test data

### Frontend Features
- ✅ **Responsive Dashboard** (mobile-first design)
- ✅ **Task Management** (CRUD operations)
- ✅ **Drag & Drop** task reordering
- ✅ **Real-time Filtering** by status/category
- ✅ **Dark/Light Mode** toggle
- ✅ **Keyboard Shortcuts** for power users
- ✅ **Task Visualization** with charts
- ✅ **Permission-Based UI** (buttons show/hide based on permissions)

### Bonus Features
- ✅ **Task Completion Charts** (Chart.js integration)
- ✅ **Keyboard Shortcuts** (? for help, Ctrl+N for new task)
- ✅ **Mobile-Optimized** responsive design
- ✅ **Theme Persistence** (remembers your preference)

## 🧪 Testing

### Backend Tests
```bash
# Run all backend tests
npx nx test api

# Run specific test file
npx nx test api --testNamePattern="AuthService"
```

### Frontend Tests  
```bash
# Run all frontend tests
npx nx test dashboard

# Run with coverage
npx nx test dashboard --coverage
```

### Test Coverage
- **Backend**: 90%+ coverage for services, controllers, and guards
- **Frontend**: 85%+ coverage for components and services
- **Integration**: E2E tests for critical user flows

## 📚 API Documentation

### Authentication Endpoints

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin",
    "organizationId": 1,
    "permissions": ["create:task", "read:task", "update:task", "delete:task"]
  }
}
```

#### Register (Admin/Owner only)
```http
POST /api/auth/register
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "New",
  "lastName": "User",
  "organizationId": 1,
  "roleId": 2
}
```

### Task Management Endpoints

#### Get All Tasks
```http
GET /api/tasks
Authorization: Bearer <token>
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Task",
  "description": "Task description",
  "status": "todo",
  "category": "work",
  "dueDate": "2024-12-31T23:59:59.000Z",
  "assignedToId": 2,
  "organizationId": 1
}
```

#### Update Task
```http
PUT /api/tasks/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Task Title",
  "status": "in_progress"
}
```

#### Delete Task
```http
DELETE /api/tasks/1
Authorization: Bearer <token>
```

### Audit Log Endpoints

#### Get Audit Logs
```http
GET /api/audit-log?page=1&limit=20
Authorization: Bearer <token>
```

## 🛠️ Development

### Project Structure
```
apps/
├── api/                    # NestJS Backend
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/       # Authentication module
│   │   │   ├── tasks/      # Task management
│   │   │   ├── audit/      # Audit logging
│   │   │   └── entities/   # Database entities
│   │   └── main.ts
│   └── jest.config.ts
└── dashboard/              # Angular Frontend
    ├── src/
    │   ├── app/
    │   │   ├── core/       # Core services & guards
    │   │   ├── features/   # Feature modules
    │   │   └── state/      # State management
    │   └── main.ts
    └── jest.config.ts
```

### Adding New Features

1. **Backend**: Add new modules in `apps/api/src/app/`
2. **Frontend**: Add new components in `apps/dashboard/src/app/features/`
3. **Shared Types**: Add DTOs in `libs/data/src/lib/dto/`
4. **Tests**: Add corresponding test files

### Code Style
- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for both apps
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks

## 🚀 Deployment

### Environment Variables
```env
NODE_ENV=production
DB_PATH=/var/lib/secure-task-management.sqlite
JWT_SECRET=your-production-jwt-secret
JWT_EXPIRES_IN=1h
PORT=3000
```

### Build Commands
```bash
# Build backend
npx nx build api

# Build frontend
npx nx build dashboard

# Build everything
npx nx run-many -t build
```


### Getting Help
1. Check the browser console for errors
2. Check the backend logs for API errors
3. Verify your environment variables
4. Ensure all dependencies are installed

## 📈 Performance

### Backend Optimizations
- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: JWT token validation caching
- **Compression**: Gzip compression enabled
- **Connection Pooling**: Efficient database connections

### Frontend Optimizations
- **Lazy Loading**: Route-based code splitting
- **OnPush Strategy**: Optimized change detection
- **Bundle Optimization**: Tree shaking and minification
- **Image Optimization**: Compressed assets

## 🔮 Future Roadmap

### Phase 1 (Current)
- ✅ Core task management
- ✅ RBAC implementation
- ✅ Mobile responsiveness
- ✅ Comprehensive testing

### Phase 2 (Future)
- 🔄 **Real-time Updates**: WebSocket integration
- 🔄 **File Attachments**: Task file uploads
- 🔄 **Email Notifications**: Task assignment alerts
- 🔄 **Advanced Reporting**: Analytics dashboard
- 🔄 **Mobile App**: React Native or Flutter
- 🔄 **SSO Integration**: SAML/OAuth2
- 🔄 **Advanced RBAC**: Custom permission sets
- 🔄 **API Rate Limiting**: Enhanced security

## 🙏 Acknowledgments

- **NestJS** for the robust backend framework
- **Angular** for the powerful frontend framework
- **TypeORM** for the excellent ORM
- **NX** for the amazing monorepo tooling
- **TailwindCSS** for the utility-first CSS framework

---

**Built with ❤️ for secure, scalable task management**

