import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Code, Eye, Plus } from 'lucide-react';
import { Role } from '../types';
import { api } from '../services/apiClient';

interface RolesViewProps {
  roles: Role[];
  onRoleCreated?: () => void;
}

export const RolesView: React.FC<RolesViewProps> = ({ roles, onRoleCreated }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const getRoleIcon = (code: string) => {
    switch (code) {
      case 'admin': return <ShieldCheck className="w-6 h-6 text-red-500" />;
      case 'dev': return <Code className="w-6 h-6 text-blue-500" />;
      case 'viewer': return <Eye className="w-6 h-6 text-emerald-500" />;
      default: return <UserCheck className="w-6 h-6 text-slate-500" />;
    }
  };

  const handleCreateRole = async () => {
    if (!newRoleCode.trim() || !newRoleName.trim()) return;

    setIsCreating(true);
    setCreateError(null);

    try {
      await api.createRole({
        role_code: newRoleCode.trim().toLowerCase(),
        role_name: newRoleName.trim()
      });

      // Reset form
      setNewRoleCode('');
      setNewRoleName('');
      setShowCreateModal(false);

      // Notify parent component to refresh roles
      if (onRoleCreated) {
        onRoleCreated();
      }
    } catch (error: any) {
      console.error('Failed to create role:', error);
      setCreateError(error.message || 'Failed to create role');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Role Definitions</h1>
          <p className="text-slate-500">Standardized access levels available across platforms.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create New Role
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
              <th className="px-6 py-4">Role Name</th>
              <th className="px-6 py-4">System Code</th>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Permissions Overview</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roles.map(role => (
              <tr key={role.role_id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 rounded-lg border border-slate-200">
                      {getRoleIcon(role.role_code)}
                    </div>
                    <span className="font-bold text-slate-800">{role.role_name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <code className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-sm font-mono border border-slate-200">
                    {role.role_code}
                  </code>
                </td>
                <td className="px-6 py-4 text-slate-500 text-sm">
                  #{role.role_id}
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-slate-500">
                    {role.role_code === 'admin' && 'Full read/write access + user management'}
                    {role.role_code === 'dev' && 'Operational access + job submission'}
                    {role.role_code === 'viewer' && 'Read-only access to metrics and logs'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Role Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Create New Role
              </h3>
              <p className="text-sm text-slate-500 mt-1">Define a new role for the system</p>
            </div>

            <div className="p-6 space-y-4">
              {createError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Role Code
                </label>
                <input
                  type="text"
                  value={newRoleCode}
                  onChange={(e) => setNewRoleCode(e.target.value)}
                  placeholder="e.g., manager, operator, auditor"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Lowercase letters, numbers, underscores, and hyphens only
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g., Manager, Operator, Auditor"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewRoleCode('');
                  setNewRoleName('');
                  setCreateError(null);
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRole}
                disabled={!newRoleCode.trim() || !newRoleName.trim() || isCreating}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Create Role
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 text-sm mb-2">Inheritance Policy</h4>
          <p className="text-xs text-blue-600 leading-relaxed">
            Roles are applied on a per-platform basis. A user can be an <strong>Admin</strong> on the Evaluation platform but only a <strong>Viewer</strong> on the Data platform.
          </p>
        </div>
        <div className="bg-amber-50 border-amber-100 p-4 rounded-lg">
          <h4 className="font-semibold text-amber-800 text-sm mb-2">Custom Roles</h4>
          <p className="text-xs text-amber-600 leading-relaxed">
            Creating custom roles requires database schema migration. Please contact the DevOps team to define new permission sets.
          </p>
        </div>
      </div>
    </div>
  );
};