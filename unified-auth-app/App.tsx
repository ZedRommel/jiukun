import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { UsersView } from './components/UsersView';
import { PlatformsView } from './components/PlatformsView';
import { RolesView } from './components/RolesView';
import { LoginView } from './components/LoginView';
import { ProfileView } from './components/ProfileView';
import { User, Platform, Role, UserPlatformRole } from './types';
import { api } from './services/apiClient';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  
  // State populated by API
  const [users, setUsers] = useState<User[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [userPlatformRoles, setUserPlatformRoles] = useState<UserPlatformRole[]>([]);

  // Initial Data Fetch
  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, platformsData, rolesData, uprData] = await Promise.all([
        api.getUsers(),
        api.getPlatforms(),
        api.getRoles(),
        api.getUserPlatformRoles()
      ]);
      
      setUsers(usersData);
      setPlatforms(platformsData);
      setRoles(rolesData);
      setUserPlatformRoles(uprData);
    } catch (error) {
      console.error("Failed to fetch initial data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId: string, updates: { platformId: number; roleId: number | null }[]) => {
    try {
      const updatedRoles = await api.updateUserRoles(userId, updates);
      setUserPlatformRoles(updatedRoles);
    } catch (e) {
      alert("Failed to update roles");
    }
  };

  const handleAddUser = async (username: string, email: string) => {
    try {
      const newUser = await api.createUser(username, email);
      setUsers(prev => [...prev, newUser]);
    } catch (e) {
      alert("Failed to create user");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('dashboard');
  };

  const refreshRoles = async () => {
    try {
      const rolesData = await api.getRoles();
      setRoles(rolesData);
    } catch (error) {
      console.error("Failed to refresh roles", error);
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex h-full items-center justify-center text-slate-400">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
          Loading System Data...
        </div>
      );
    }

    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'users':
        return (
          <UsersView 
            users={users} 
            platforms={platforms} 
            roles={roles} 
            userPlatformRoles={userPlatformRoles}
            onUpdateRoles={handleRoleUpdate}
            onAddUser={handleAddUser}
          />
        );
      case 'platforms':
        return <PlatformsView platforms={platforms} />;
      case 'roles':
        return <RolesView roles={roles} onRoleCreated={refreshRoles} />;
      case 'profile':
        return <ProfileView />;
      default:
        return <div className="p-8 text-slate-400">Section under construction</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-8 py-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;