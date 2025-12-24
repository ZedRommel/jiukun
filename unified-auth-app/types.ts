export interface User {
  user_id: string;
  username: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface Platform {
  platform_id: number;
  platform_code: string; // 'EVAL', 'TRAIN', 'DATA'
  platform_name: string;
  description: string;
  // Integration fields
  client_id?: string;
  client_secret?: string;
  callback_url?: string;
  status?: 'active' | 'development' | 'maintenance';
}

export interface Role {
  role_id: number;
  role_code: string; // 'admin', 'dev', 'viewer'
  role_name: string;
}

// Matches the 'user_platform_roles' table
export interface UserPlatformRole {
  id: number;
  user_id: string;
  platform_id: number;
  role_id: number;
}

// Matches 'user_secrets'
export interface UserSecret {
  id: number;
  user_id: string;
  platform_id?: number | null;
  key_name: string;
  key_value: string; // In real app, this is masked
}

export interface AuditLog {
  id: number;
  user_id: string;
  username: string;
  action: 'LOGIN' | 'TOKEN_REFRESH' | 'ACCESS_DENIED';
  platform_code: string;
  timestamp: string;
  ip_address: string;
  status: 'SUCCESS' | 'FAILURE';
}

// Helper type for UI
export interface UserWithRoleDetails extends User {
  roles: {
    platform_code: string;
    platform_name: string;
    role_name: string;
    role_code: string;
  }[];
}