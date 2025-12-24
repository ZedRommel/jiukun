import React, { useState } from 'react';
import { Server, Database, Activity, Settings, Link as LinkIcon, Lock, Check, Copy, X, Terminal, Globe, RefreshCw } from 'lucide-react';
import { Platform } from '../types';

interface PlatformsViewProps {
  platforms: Platform[];
}

export const PlatformsView: React.FC<PlatformsViewProps> = ({ platforms }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);

  const getIcon = (code: string) => {
    switch (code) {
      case 'EVAL': return <Activity className="w-6 h-6 text-indigo-500" />;
      case 'TRAIN': return <Server className="w-6 h-6 text-blue-500" />;
      case 'DATA': return <Database className="w-6 h-6 text-emerald-500" />;
      default: return <Server className="w-6 h-6 text-slate-500" />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'development': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'maintenance': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate Python Middleware Code for the selected platform
  const getMiddlewareCode = (p: Platform) => `
# Example: How ${p.platform_name} validates a token from Unified Auth

import requests
from fastapi import Request, HTTPException

UNIFIED_AUTH_URL = "http://your-auth-system.internal"
CLIENT_ID = "${p.client_id}"
CLIENT_SECRET = "${p.client_secret || '******'}"

def verify_token_middleware(token: str):
    """
    Call Unified Auth to validate the user's session token.
    """
    response = requests.post(
        f"{UNIFIED_AUTH_URL}/api/introspect",
        json={
            "token": token,
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET
        }
    )
    
    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid Auth Token")
        
    user_data = response.json()
    
    # Check if user has a role on THIS platform
    roles = user_data.get('roles', [])
    platform_role = next(
        (r for r in roles if r['platform_code'] == '${p.platform_code}'), 
        None
    )
    
    if not platform_role:
         raise HTTPException(status_code=403, detail="No access to ${p.platform_code}")
         
    return user_data, platform_role
`;

  return (
    <div className="flex h-[calc(100vh-100px)] relative">
      {/* Main Grid */}
      <div className={`flex-1 transition-all duration-300 ${selectedPlatform ? 'pr-96' : ''}`}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Connected Platforms</h1>
          <p className="text-slate-500">Manage integrations and credentials for external systems.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {platforms.map(platform => (
            <div 
              key={platform.platform_id} 
              onClick={() => setSelectedPlatform(platform)}
              className={`bg-white rounded-xl shadow-sm border p-6 cursor-pointer transition-all hover:shadow-md group ${
                selectedPlatform?.platform_id === platform.platform_id 
                ? 'border-indigo-500 ring-2 ring-indigo-500/20' 
                : 'border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 group-hover:bg-indigo-50 transition-colors">
                  {getIcon(platform.platform_code)}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium border ${getStatusColor(platform.status)}`}>
                  {platform.status || 'Unknown'}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mb-2">{platform.platform_name}</h3>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">{platform.description}</p>
              
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-center text-xs text-slate-400 font-mono">
                  <span className="font-bold mr-2 text-slate-500">ID:</span> {platform.platform_code}
                </div>
                <div className="text-indigo-600 text-xs font-medium flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  Integration Details <Settings className="w-3 h-3 ml-1" />
                </div>
              </div>
            </div>
          ))}
          
          {/* Add New Placeholder */}
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-slate-50 transition-all cursor-pointer min-h-[220px]">
            <div className="bg-slate-50 p-4 rounded-full mb-3">
               <LinkIcon className="w-6 h-6" />
            </div>
            <span className="font-medium">Register New Platform</span>
            <span className="text-xs text-slate-400 mt-2 text-center max-w-[200px]">Get Client ID & Secret for a new service</span>
          </div>
        </div>
      </div>

      {/* Slide-over Integration Panel */}
      {selectedPlatform && (
        <div className="fixed top-0 right-0 h-full w-[500px] bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 z-40 overflow-y-auto">
          <div className="p-6 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                {getIcon(selectedPlatform.platform_code)}
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedPlatform.platform_name}</h2>
                  <p className="text-xs text-slate-500 font-mono">ID: {selectedPlatform.platform_id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedPlatform(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Config Sections */}
            <div className="space-y-8 flex-1">
              
              {/* 1. Credentials */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
                  <Lock className="w-4 h-4 mr-2" /> Credentials
                </h3>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase block mb-1">Client ID</label>
                    <div className="flex items-center space-x-2">
                      <code className="flex-1 bg-white border border-slate-200 p-2 rounded text-sm font-mono text-slate-700">
                        {selectedPlatform.client_id || 'Not generated'}
                      </code>
                      <button 
                        onClick={() => handleCopy(selectedPlatform.client_id || '')}
                        className="p-2 text-slate-400 hover:text-indigo-600"
                      >
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-500 uppercase block mb-1">Client Secret</label>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 relative">
                        <code className="block w-full bg-white border border-slate-200 p-2 rounded text-sm font-mono text-slate-700">
                          {showSecret ? selectedPlatform.client_secret : '••••••••••••••••••••••••••••••'}
                        </code>
                      </div>
                      <button 
                        onClick={() => setShowSecret(!showSecret)}
                        className="p-2 text-slate-400 hover:text-indigo-600"
                      >
                        {showSecret ? <Check className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-amber-600 mt-2 flex items-center">
                      <RefreshCw className="w-3 h-3 mr-1" /> 
                      Rotate secret if compromised
                    </p>
                  </div>
                </div>
              </section>

              {/* 2. Configuration */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
                  <Globe className="w-4 h-4 mr-2" /> Configuration
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Callback URL / Redirect URI</label>
                    <input 
                      type="text" 
                      readOnly
                      value={selectedPlatform.callback_url || ''}
                      className="mt-1 w-full text-sm border-slate-300 rounded-md bg-slate-50 text-slate-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Where Unified Auth redirects the user after a successful login.
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. Integration Code */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
                  <Terminal className="w-4 h-4 mr-2" /> Integration Guide (Python)
                </h3>
                <div className="relative group">
                   <div className="absolute right-2 top-2">
                    <button
                      onClick={() => handleCopy(getMiddlewareCode(selectedPlatform))}
                      className="p-1.5 bg-slate-700 text-slate-300 rounded hover:bg-slate-600 transition-colors"
                    >
                      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                  <pre className="bg-slate-900 p-4 rounded-lg overflow-x-auto text-xs text-slate-300 font-mono leading-relaxed border border-slate-700">
                    {getMiddlewareCode(selectedPlatform)}
                  </pre>
                </div>
              </section>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex justify-end">
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};