import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Plus, Trash2, Eye, EyeOff, Key, Copy, Check } from 'lucide-react';
import { User, UserSecret, Platform } from '../types';
import { api } from '../services/apiClient';

interface SecretsModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  platforms: Platform[];
}

export const SecretsModal: React.FC<SecretsModalProps> = ({ user, isOpen, onClose, platforms }) => {
  const [secrets, setSecrets] = useState<UserSecret[]>([]);
  const [loading, setLoading] = useState(false);
  const [showValues, setShowValues] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Form State
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [selectedPlatformId, setSelectedPlatformId] = useState<string>('global');

  useEffect(() => {
    if (user && isOpen) {
      loadSecrets();
    }
  }, [user, isOpen]);

  const loadSecrets = async () => {
    if (!user) return;
    setLoading(true);
    try {
      console.log("Loading secrets for user:", user.user_id);
      const data = await api.getUserSecrets(user.user_id);
      console.log("Loaded secrets:", data);
      setSecrets(data);
    } catch (error) {
      console.error("Failed to load secrets", error);
    } finally {
      setLoading(false);
    }
  };

  const [isAddingSecret, setIsAddingSecret] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState(false);

  const handleAddSecret = async () => {
    if (!user || !newKeyName || !newKeyValue) return;

    setIsAddingSecret(true);
    setAddError(null);

    const platformId = selectedPlatformId === 'global' ? null : parseInt(selectedPlatformId);

    try {
      console.log("Adding secret:", {
        user_id: user.user_id,
        key_name: newKeyName,
        key_value: newKeyValue,
        platform_id: platformId
      });

      await api.addUserSecret({
        user_id: user.user_id,
        key_name: newKeyName,
        key_value: newKeyValue,
        platform_id: platformId
      });

      console.log("Secret added successfully");

      // Show success message
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 3000);

      // Reset form and reload
      setNewKeyName('');
      setNewKeyValue('');
      setSelectedPlatformId('global');
      loadSecrets();
    } catch (error) {
      console.error("Failed to add secret", error);
      setAddError("Failed to add secret. Please try again.");
    } finally {
      setIsAddingSecret(false);
    }
  };

  const handleDeleteSecret = async (id: number) => {
    if (!confirm('Are you sure you want to delete this secret key?')) return;
    try {
      await api.deleteSecret(id);
      loadSecrets();
    } catch (error) {
      console.error("Failed to delete secret", error);
    }
  };

  const toggleShowValue = (id: number) => {
    setShowValues(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: number, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen || !user) return null;

  // Use createPortal to ensure the modal renders at the top level of the DOM
  // avoiding z-index issues with parent containers
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-amber-100 p-2 rounded-lg">
              <Key className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">User Secrets</h3>
              <p className="text-sm text-slate-500">Managing API keys for <span className="font-mono text-indigo-600">{user.username}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          
          {/* Add New Secret Form */}
          <form onSubmit={(e) => { e.preventDefault(); handleAddSecret(); }} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm mb-6">
            <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center">
              <Plus className="w-4 h-4 mr-1" /> Add New Secret
            </h4>
            {addError && (
              <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                {addError}
              </div>
            )}
            {addSuccess && (
              <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-md text-sm text-green-700">
                ✅ Secret added successfully!
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <input
                  type="text"
                  placeholder="Key Name (e.g. HF_TOKEN)"
                  value={newKeyName}
                  onChange={e => setNewKeyName(e.target.value)}
                  className="w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  value={selectedPlatformId}
                  onChange={e => setSelectedPlatformId(e.target.value)}
                  className="w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="global">Global (All Platforms)</option>
                  {platforms.map(p => (
                    <option key={p.platform_id} value={p.platform_id}>{p.platform_name}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <input
                  type="text"
                  placeholder="Secret Value"
                  value={newKeyValue}
                  onChange={e => setNewKeyValue(e.target.value)}
                  className="w-full text-sm border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleAddSecret}
                  disabled={!newKeyName || !newKeyValue || isAddingSecret}
                  className="w-full h-full bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {isAddingSecret ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    'Add'
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* List Secrets */}
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-slate-400">Loading secrets...</div>
            ) : secrets.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-400">
                No secrets configured for this user.
              </div>
            ) : (
              secrets.map(secret => {
                const platform = platforms.find(p => p.platform_id === secret.platform_id);
                return (
                  <div key={secret.id} className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="bg-slate-100 p-2 rounded text-slate-500">
                        <Key className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{secret.key_name}</span>
                          {platform ? (
                            <span className="text-[10px] uppercase tracking-wide bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                              {platform.platform_code}
                            </span>
                          ) : (
                            <span className="text-[10px] uppercase tracking-wide bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                              Global
                            </span>
                          )}
                        </div>
                        <div className="flex items-center mt-1">
                          <code className="text-xs bg-slate-800 text-slate-200 px-2 py-1 rounded font-mono mr-2">
                            {showValues[secret.id] ? secret.key_value : '••••••••••••••••••••••••'}
                          </code>
                          <button 
                            onClick={() => handleCopy(secret.id, secret.key_value)}
                            className="text-slate-400 hover:text-indigo-600 p-1"
                            title="Copy Value"
                          >
                            {copiedId === secret.id ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleShowValue(secret.id)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
                        title={showValues[secret.id] ? "Hide Value" : "Show Value"}
                      >
                        {showValues[secret.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteSecret(secret.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Secret"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};