import React, { useState } from 'react';
import { User, Lock, Save, Shield } from 'lucide-react';
import { api } from '../services/apiClient';

export const ProfileView: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ text: "Passwords do not match", type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ text: "Password must be at least 6 characters", type: 'error' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      await api.changeAdminPassword(newPassword);
      setMessage({ text: "Password updated successfully", type: 'success' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setMessage({ text: "Failed to update password", type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Admin Profile</h1>
        <p className="text-slate-500">Manage your account settings and security credentials.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-2xl font-bold">
            A
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Super Administrator</h2>
            <p className="text-slate-500 text-sm">super@admin.com</p>
            <div className="flex items-center mt-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full w-fit">
              <Shield className="w-3 h-3 mr-1" />
              Root Privileges
            </div>
          </div>
        </div>

        <div className="p-8">
          <form onSubmit={handleChangePassword} className="space-y-6">
            <h3 className="text-base font-semibold text-slate-900 flex items-center">
              <Lock className="w-4 h-4 mr-2" /> Change Password
            </h3>

            {message && (
              <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {message.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Re-enter password"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isLoading || !newPassword}
                className="flex items-center px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Updating...' : <><Save className="w-4 h-4 mr-2" /> Update Password</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};