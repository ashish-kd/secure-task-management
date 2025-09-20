export interface IUser {
  id: number;
  email: string;
  password: string; // This will be hashed
  firstName: string;
  lastName: string;
  organizationId: number;
  roleId: number;
  createdAt: Date;
  updatedAt: Date;
}
