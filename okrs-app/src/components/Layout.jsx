import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/initialData';
import { Bell, ChevronDown, User, Target, BarChart3, Settings, Users, ClipboardList, Crown } from 'lucide-react';
import NotificationPanel from './NotificationPanel';

export default function Layout({ children, activeTab, onTabChange }) {
  const { currentUser, currentUserId, setCurrentUserId, users, notifications } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserSwitch, setShowUserSwitch] = useState(false);

  const unreadCount = notifications.filter(n => n.userId === currentUserId && !n.read).length;

  const tabs = [];
  if (currentUser.roles.includes('c_level')) {
    tabs.push({ id: 'c_level', label: 'Strategic', icon: Crown });
  }
  if (currentUser.roles.includes('employee')) {
    tabs.push({ id: 'employee', label: 'My OKRs', icon: Target });
  }
  if (currentUser.roles.includes('manager')) {
    tabs.push({ id: 'manager', label: 'Team Review', icon: Users });
  }
  if (currentUser.roles.includes('second_level_manager')) {
    tabs.push({ id: 'second_level_manager', label: '2nd Level Review', icon: ClipboardList });
  }
  if (currentUser.roles.includes('hr')) {
    tabs.push({ id: 'hr', label: 'HR Admin', icon: Settings });
  }
  tabs.push({ id: 'dashboard', label: 'Dashboard', icon: BarChart3 });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg font-semibold text-gray-900">OKR Tracker</h1>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => { setShowNotifications(!showNotifications); setShowUserSwitch(false); }}
                  className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <NotificationPanel onClose={() => setShowNotifications(false)} />
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => { setShowUserSwitch(!showUserSwitch); setShowNotifications(false); }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                    <p className="text-xs text-gray-500">{currentUser.roles.map(r => ROLE_LABELS[r]).join(', ')}</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
                {showUserSwitch && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Switch User (Demo)</p>
                    {users.map(u => (
                      <button
                        key={u.id}
                        onClick={() => { setCurrentUserId(u.id); setShowUserSwitch(false); onTabChange(u.roles[0] === 'hr' ? 'hr' : u.roles[0] === 'second_level_manager' ? 'second_level_manager' : u.roles[0] === 'manager' ? 'manager' : 'employee'); }}
                        className={`w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 ${u.id === currentUserId ? 'bg-blue-50' : ''}`}
                      >
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.title} · {u.roles.map(r => ROLE_LABELS[r]).join(', ')}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="md:hidden flex gap-1 pb-2 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                    activeTab === tab.id ? 'bg-blue-50 text-blue-700' : 'text-gray-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
