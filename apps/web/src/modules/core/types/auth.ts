export interface Me {
  id: string;
  displayName: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
  profileCompleted: boolean;
  memberId: string | null;
}
