import React, { useState } from 'react';
import { Search, Filter, Shield, Edit2, Key, Plus } from 'lucide-react';
import { User, Platform, Role, UserPlatformRole } from '../types';
import { UserModal } from './UserModal';
import { SecretsModal } from './SecretsModal';
import { AddUserModal } from './AddUserModal';

interface UsersViewProps {
  users: User[];
  platforms: Platform[];
  roles: Role[];
  userPlatformRoles: UserPlatformRole[];
  onUpdateRoles: (userId: string, newRoles: { platformId: number; roleId: number | null }[]) => void;
  onAddUser: (username: string, email: string) => Promise<void>;
}

export const UsersView: React.FC<UsersViewProps> = ({ users, platforms, roles, userPlatformRoles, onUpdateRoles, onAddUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [selectedUserForRoles, setSelectedUserForRoles] = useState<User | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  
  const [selectedUserForSecrets, setSelectedUserForSecrets] = useState<User | null>(null);
  const [isSecretModalOpen, setIsSecretModalOpen] = useState(false);

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  const filteredUsers = users.filter(
    u => u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
         u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openEditRoles = (user: User) => {
    setSelectedUserForRoles(user);
    setIsRoleModalOpen(true);
  };

  const openSecrets = (user: User) => {
    setSelectedUserForSecrets(user);
    setIsSecretModalOpen(true);
  };

  const getRolesForUser = (userId: string) => {
    return userPlatformRoles
      .filter(r => r.user_id === userId)
      .map(upr => {
        const platform = platforms.find(p => p.platform_id === upr.platform_id);
        const role = roles.find(r => r.role_id === upr.role_id);
        return { platform, role };
      })
      .filter(item => item.platform && item.role); // safety check
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-500">Manage users and their cross-platform permissions.</p>
        </div>
        <button 
          onClick={() => setIsAddUserModalOpen(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium flex items-center shadow-sm"
        >
           <Plus className="w-5 h-5 mr-2" />
           Add User
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <button className="flex items-center px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                <th className="px-6 py-4">User Identity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Platform Access Summary</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map(user => {
                const userRoles = getRolesForUser(user.user_id);
                
                return (
                  <tr key={user.user_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold mr-3 shadow-sm">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{user.username}</p>
                          <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {userRoles.length > 0 ? (
                          userRoles.map((ur, idx) => (
                            <span key={idx} className="inline-flex items-center px-2 py-1 rounded bg-slate-100 border border-slate-200 text-xs text-slate-700">
                              <span className="font-semibold mr-1">{ur.platform?.platform_code}:</span> 
                              {ur.role?.role_name}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-sm italic">No assignments</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => openSecrets(user)}
                          className="flex items-center px-3 py-2 text-slate-600 bg-amber-50 hover:bg-amber-100 hover:text-amber-700 border border-amber-200 rounded-lg transition-colors shadow-sm"
                          title="Manage Secrets / API Keys"
                        >
                          <Key className="w-4 h-4 mr-2" />
                          <span className="text-xs font-medium">Keys</span>
                        </button>
                        <button 
                          onClick={() => openEditRoles(user)}
                          className="flex items-center px-3 py-2 text-slate-600 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-700 border border-indigo-200 rounded-lg transition-colors shadow-sm"
                          title="Edit Permissions"
                        >
                          <Shield className="w-4 h-4 mr-2" />
                          <span className="text-xs font-medium">Roles</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <UserModal
        user={selectedUserForRoles}
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        platforms={platforms}
        roles={roles}
        existingRoles={userPlatformRoles}
        onSave={onUpdateRoles}
      />

      <SecretsModal
        user={selectedUserForSecrets}
        isOpen={isSecretModalOpen}
        onClose={() => setIsSecretModalOpen(false)}
        platforms={platforms}
      />

      <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onAdd={onAddUser}
      />
    </div>
  );
};