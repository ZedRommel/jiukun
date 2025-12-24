import React, { useState, useEffect } from 'react';
import { X, Save, Shield, User as UserIcon } from 'lucide-react';
import { User, Platform, Role, UserPlatformRole } from '../types';

interface UserModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  platforms: Platform[];
  roles: Role[];
  existingRoles: UserPlatformRole[];
  onSave: (userId: string, newRoles: { platformId: number; roleId: number | null }[]) => void;
}

export const UserModal: React.FC<UserModalProps> = ({ 
  user, isOpen, onClose, platforms, roles, existingRoles, onSave 
}) => {
  // State to track role selection per platform
  const [roleSelections, setRoleSelections] = useState<Record<number, number | null>>({});

  useEffect(() => {
    if (user && isOpen) {
      // Initialize state from existing roles
      const initialSelections: Record<number, number | null> = {};
      platforms.forEach(p => {
        const existing = existingRoles.find(r => r.user_id === user.user_id && r.platform_id === p.platform_id);
        initialSelections[p.platform_id] = existing ? existing.role_id : null;
      });
      setRoleSelections(initialSelections);
    }
  }, [user, isOpen, platforms, existingRoles]);

  if (!isOpen || !user) return null;

  const handleRoleChange = (platformId: number, roleIdString: string) => {
    const roleId = roleIdString === 'none' ? null : parseInt(roleIdString, 10);
    setRoleSelections(prev => ({ ...prev, [platformId]: roleId }));
  };

  const handleSave = () => {
    const updates = Object.entries(roleSelections).map(([pid, rid]) => ({
      platformId: parseInt(pid, 10),
      roleId: rid
    }));
    onSave(user.user_id, updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2 rounded-lg">
              <UserIcon className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Manage Access</h3>
              <p className="text-sm text-slate-500">Editing permissions for <span className="font-mono text-indigo-600">{user.username}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
              <Shield className="w-4 h-4 mr-2" />
              Platform Roles Assignment
            </h4>
            <div className="space-y-4">
              {platforms.map(platform => {
                const currentRoleId = roleSelections[platform.platform_id];
                
                return (
                  <div key={platform.platform_id} className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-indigo-200 hover:bg-slate-50 transition-all">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span className="font-bold text-slate-800 mr-2">{platform.platform_name}</span>
                        <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono">
                          {platform.platform_code}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{platform.description}</p>
                    </div>

                    <div className="ml-6 w-48">
                      <select
                        value={currentRoleId || 'none'}
                        onChange={(e) => handleRoleChange(platform.platform_id, e.target.value)}
                        className={`w-full text-sm rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3 ${
                          currentRoleId ? 'bg-white text-slate-900 font-medium' : 'bg-slate-50 text-slate-500 italic'
                        }`}
                      >
                        <option value="none">-- No Access --</option>
                        {roles.map(role => (
                          <option key={role.role_id} value={role.role_id}>
                            {role.role_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};