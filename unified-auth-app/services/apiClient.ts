import { User, Platform, Role, UserPlatformRole, UserSecret, AuditLog } from '../types';

// Real API client using fetch to call the FastAPI backend
class ApiClient {
  private baseURL = 'http://localhost:8000';

  // Helper method for API calls
  private async apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // --- Auth Methods ---
  async login(username: string, password: string): Promise<boolean> {
    try {
      const result = await this.apiCall<{ success: boolean; message: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      return result.success;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  }

  async changeAdminPassword(newPassword: string): Promise<void> {
    await this.apiCall('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    });
  }

  // --- Data Methods ---
  async getUsers(): Promise<User[]> {
    return this.apiCall<User[]>('/api/users');
  }

  async createUser(username: string, email: string): Promise<User> {
    return this.apiCall<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify({ username, email }),
    });
  }

  async getPlatforms(): Promise<Platform[]> {
    return this.apiCall<Platform[]>('/api/platforms');
  }

  async getRoles(): Promise<Role[]> {
    return this.apiCall<Role[]>('/api/roles');
  }

  async createRole(roleData: { role_code: string; role_name: string }): Promise<Role> {
    return this.apiCall<Role>('/api/roles', {
      method: 'POST',
      body: JSON.stringify(roleData),
    });
  }

  async getUserPlatformRoles(): Promise<UserPlatformRole[]> {
    return this.apiCall<UserPlatformRole[]>('/api/user-platform-roles');
  }

  async getAuditLogs(): Promise<AuditLog[]> {
    return this.apiCall<AuditLog[]>('/api/audit-logs');
  }

  async updateUserRoles(userId: string, updates: { platformId: number; roleId: number | null }[]): Promise<UserPlatformRole[]> {
    return this.apiCall<UserPlatformRole[]>(`/api/users/${userId}/roles`, {
      method: 'POST',
      body: JSON.stringify(updates),
    });
  }

  // --- Secret Management ---
  async getUserSecrets(userId: string): Promise<UserSecret[]> {
    return this.apiCall<UserSecret[]>(`/api/users/${userId}/secrets`);
  }

  async addUserSecret(secret: Omit<UserSecret, 'id'>): Promise<UserSecret> {
    return this.apiCall<UserSecret>(`/api/users/${secret.user_id}/secrets`, {
      method: 'POST',
      body: JSON.stringify(secret),
    });
  }

  async deleteSecret(id: number): Promise<void> {
    await this.apiCall(`/api/secrets/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();