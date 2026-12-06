export interface Me {
  id: string;
  displayName: string;
  whatsapp: string;
  email: string | null;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
  profileCompleted: boolean;
  memberId: string | null;
}
