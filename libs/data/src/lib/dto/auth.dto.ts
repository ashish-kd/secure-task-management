export class LoginDto {
  email!: string;
  password!: string;
}

export class RegisterDto {
  email!: string;
  password!: string;
  firstName!: string;
  lastName!: string;
  organizationId!: number;
  roleId!: number;
}

export class CreateOrganizationDto {
  name!: string;
  parentId?: number;
}

export class AuthResponseDto {
  accessToken!: string;
  user!: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    organizationId: number;
    permissions: string[];
  };
}

export class JwtPayloadDto {
  userId!: number;
  email!: string;
  organizationId!: number;
  role!: string;
  permissions!: string[];
}