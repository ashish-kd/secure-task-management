export interface IOrganization {
  id: number;
  name: string;
  parentId?: number; // For 2-level hierarchy
  createdAt: Date;
  updatedAt: Date;
}
