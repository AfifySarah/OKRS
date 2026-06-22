import { useApp } from '../context/AppContext';
import { Bell, Check, CheckCheck, Clock, Target, AlertTriangle, Crown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const typeIcons = {
  cycle_launch: Target,
  submission: Bell,
  approval: Check,
  rejection: AlertTriangle,
  reminder: Clock,
  cascade: Target,
  strategic: Crown,
};

const typeColors = {
  cycle_launch: 'text-blue-500 bg-blue-50',
  submission: 'text-indigo-500 bg-indigo-50',
  approval: 'text-green-500 bg-green-50',
  rejection: 'text-red-500 bg-red-50',
  reminder: 'text-yellow-500 bg-yellow-50',
  cascade: 'text-purple-500 bg-purple-50',
  strategic: 'text-amber-500 bg-amber-50',
};

export default function NotificationPanel({ onClose }) {
  const { currentUserId, notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const userNotifs = notifications.filter(n => n.userId === currentUserId).slice(0, 20);

  return (
    <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-lg border border-gray-200 z-50 max-h-[500px] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">Notifications</h3>
        <button
          onClick={markAllNotificationsRead}
          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
        </button>
      </div>
      <div className="overflow-y-auto flex-1">
        {userNotifs.length === 0 ? (
          <p className="p-6 text-center text-sm text-gray-400">No notifications</p>
        ) : (
          userNotifs.map(n => {
            const Icon = typeIcons[n.type] || Bell;
            const colorClass = typeColors[n.type] || 'text-gray-500 bg-gray-50';
            return (
              <button
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-gray-50 border-b border-gray-50 transition-colors ${!n.read ? 'bg-blue-50/30' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}</p>
                </div>
                {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0" />}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
