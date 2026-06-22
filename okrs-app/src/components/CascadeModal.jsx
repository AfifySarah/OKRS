import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, GitBranch } from 'lucide-react';

export default function CascadeModal({ okrId, onClose }) {
  const { users, currentUserId, cascadeOkr, okrs } = useApp();
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [includeObjective, setIncludeObjective] = useState(true);
  const [includeKeyResults, setIncludeKeyResults] = useState(true);
  const [includeKpis, setIncludeKpis] = useState(true);

  const okr = okrs.find(o => o.id === okrId);
  const otherUsers = users.filter(u => u.id !== currentUserId && u.id !== okr?.ownerId);

  const toggleUser = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCascade = () => {
    if (selectedUsers.length === 0) return;
    cascadeOkr(okrId, selectedUsers, { includeObjective, includeKeyResults, includeKpis });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Cascade OKR</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <div className="p-5 space-y-5">
          {okr && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-900">{okr.objective}</p>
              <p className="text-xs text-gray-500 mt-1">{okr.keyResults.length} key results</p>
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">What to cascade:</p>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={includeObjective} onChange={e => setIncludeObjective(e.target.checked)} className="rounded" />
                Objective
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={includeKeyResults} onChange={e => setIncludeKeyResults(e.target.checked)} className="rounded" />
                Key Results
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={includeKpis} onChange={e => setIncludeKpis(e.target.checked)} className="rounded" />
                KPIs
              </label>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Cascade to:</p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {otherUsers.map(u => (
                <label key={u.id} className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${selectedUsers.includes(u.id) ? 'bg-purple-50 border border-purple-200' : 'hover:bg-gray-50 border border-transparent'}`}>
                  <input type="checkbox" checked={selectedUsers.includes(u.id)} onChange={() => toggleUser(u.id)} className="rounded" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.title} · {u.department}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 p-5 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button
            onClick={handleCascade}
            disabled={selectedUsers.length === 0}
            className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium disabled:opacity-50"
          >
            Cascade to {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
