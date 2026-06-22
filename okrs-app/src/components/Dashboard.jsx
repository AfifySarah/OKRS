import { useApp } from '../context/AppContext';
import { OKR_STATUS, STATUS_LABELS, ROLE_LABELS } from '../data/initialData';
import { Target, Users, CheckCircle, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import ProgressBar from './ProgressBar';

export default function Dashboard() {
  const { okrs, users, cycles } = useApp();
  const activeCycle = cycles.find(c => c.status === 'active');

  const statusCounts = {};
  Object.values(OKR_STATUS).forEach(s => { statusCounts[s] = okrs.filter(o => o.status === s).length; });

  const totalOkrs = okrs.length;
  const avgProgress = totalOkrs > 0
    ? Math.round(okrs.reduce((sum, okr) => {
        const okrProg = okr.keyResults.length > 0
          ? okr.keyResults.reduce((s, kr) => s + (kr.progress * kr.weight / 100), 0)
          : 0;
        return sum + okrProg;
      }, 0) / totalOkrs)
    : 0;

  const completedCount = statusCounts[OKR_STATUS.HR_APPROVED] + statusCounts[OKR_STATUS.COMPLETED];
  const pendingCount = statusCounts[OKR_STATUS.SUBMITTED] + statusCounts[OKR_STATUS.MANAGER_APPROVED] + statusCounts[OKR_STATUS.SECOND_LEVEL_APPROVED];

  const stats = [
    { label: 'Total OKRs', value: totalOkrs, icon: Target, color: 'bg-blue-50 text-blue-600' },
    { label: 'Employees', value: users.length, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Approved', value: completedCount, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
    { label: 'Pending Review', value: pendingCount, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Avg Progress', value: `${avgProgress}%`, icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
    { label: 'Rejected', value: statusCounts[OKR_STATUS.REJECTED], icon: AlertTriangle, color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">{activeCycle?.name || 'Overview'}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${s.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Status Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(statusCounts).filter(([, count]) => count > 0).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{STATUS_LABELS[status]}</span>
                <div className="flex items-center gap-3">
                  <div className="w-32"><ProgressBar value={totalOkrs > 0 ? Math.round(count / totalOkrs * 100) : 0} size="sm" showLabel={false} /></div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4">OKRs by Employee</h3>
          <div className="space-y-3">
            {users.map(u => {
              const userOkrs = okrs.filter(o => o.ownerId === u.id);
              if (userOkrs.length === 0) return null;
              const userAvg = Math.round(userOkrs.reduce((sum, okr) => {
                const p = okr.keyResults.length > 0 ? okr.keyResults.reduce((s, kr) => s + (kr.progress * kr.weight / 100), 0) : 0;
                return sum + p;
              }, 0) / userOkrs.length);
              return (
                <div key={u.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600 shrink-0">
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                      <span className="text-xs text-gray-500">{userOkrs.length} OKR{userOkrs.length !== 1 ? 's' : ''}</span>
                    </div>
                    <ProgressBar value={userAvg} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-base font-semibold text-gray-900 mb-4">All OKRs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Owner</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Objective</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Weight</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Status</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Progress</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">KRs</th>
              </tr>
            </thead>
            <tbody>
              {okrs.map(okr => {
                const owner = users.find(u => u.id === okr.ownerId);
                const prog = okr.keyResults.length > 0
                  ? Math.round(okr.keyResults.reduce((s, kr) => s + (kr.progress * kr.weight / 100), 0))
                  : 0;
                return (
                  <tr key={okr.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-900">{owner?.name}</td>
                    <td className="px-4 py-2.5 text-gray-700 max-w-xs truncate">{okr.objective}</td>
                    <td className="px-4 py-2.5 text-gray-600">{okr.weight}%</td>
                    <td className="px-4 py-2.5"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      okr.status === 'hr_approved' ? 'bg-green-100 text-green-700' :
                      okr.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      okr.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{STATUS_LABELS[okr.status]}</span></td>
                    <td className="px-4 py-2.5 w-36"><ProgressBar value={prog} size="sm" /></td>
                    <td className="px-4 py-2.5 text-gray-600">{okr.keyResults.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
