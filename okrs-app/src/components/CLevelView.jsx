import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Send, Crown, Users, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function CLevelView() {
  const { currentUser, currentUserId, users, cycles, getTeamMembers, getStatementsByCreator, addStrategicStatement, getUserById } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [statement, setStatement] = useState('');
  const [selectedTargets, setSelectedTargets] = useState([]);
  const [cascadeMode, setCascadeMode] = useState('select');
  const [expandedStatement, setExpandedStatement] = useState(null);

  const directReports = getTeamMembers(currentUserId);
  const myStatements = getStatementsByCreator(currentUserId);
  const activeCycle = cycles.find(c => c.status === 'active');

  const toggleTarget = (userId) => {
    setSelectedTargets(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const selectAllReports = () => {
    setSelectedTargets(directReports.map(u => u.id));
    setCascadeMode('all');
  };

  const handleSubmit = () => {
    if (!statement.trim() || selectedTargets.length === 0) return;
    addStrategicStatement(statement, selectedTargets, activeCycle?.id);
    setStatement('');
    setSelectedTargets([]);
    setShowForm(false);
    setCascadeMode('select');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-amber-500" />
            <h2 className="text-2xl font-bold text-gray-900">Strategic Statements</h2>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Create high-level strategic statements and cascade them to your direct reports
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Statement
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-amber-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-gray-900">Create Strategic Statement</h3>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statement</label>
            <textarea
              value={statement}
              onChange={e => setStatement(e.target.value)}
              placeholder="e.g., Drive 30% revenue growth through product innovation and market expansion..."
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              This statement will be visible to the selected direct reports as a strategic direction for their OKRs.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">Cascade to Direct Reports</label>
              <div className="flex gap-2">
                <button
                  onClick={selectAllReports}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                    cascadeMode === 'all' ? 'bg-amber-100 text-amber-700' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  All Reports
                </button>
                <button
                  onClick={() => { setCascadeMode('select'); setSelectedTargets([]); }}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                    cascadeMode === 'select' ? 'bg-amber-100 text-amber-700' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Select Individually
                </button>
              </div>
            </div>

            {directReports.length === 0 ? (
              <p className="text-sm text-gray-400 bg-gray-50 rounded-lg p-4 text-center">No direct reports found</p>
            ) : (
              <div className="space-y-2">
                {directReports.map(u => (
                  <label
                    key={u.id}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors border ${
                      selectedTargets.includes(u.id)
                        ? 'bg-amber-50 border-amber-200'
                        : 'hover:bg-gray-50 border-transparent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTargets.includes(u.id)}
                      onChange={() => { toggleTarget(u.id); setCascadeMode('select'); }}
                      className="rounded text-amber-500 focus:ring-amber-500"
                    />
                    <div className="w-9 h-9 bg-amber-100 rounded-full flex items-center justify-center text-sm font-semibold text-amber-700">
                      {u.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.title} · {u.department}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button onClick={() => { setShowForm(false); setStatement(''); setSelectedTargets([]); }}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!statement.trim() || selectedTargets.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              Cascade to {selectedTargets.length} report{selectedTargets.length !== 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}

      {myStatements.length === 0 && !showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-amber-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">No strategic statements yet</h3>
          <p className="text-sm text-gray-500 mt-1">Create a statement to set the strategic direction for your direct reports</p>
        </div>
      )}

      <div className="space-y-3">
        {myStatements.map(ss => {
          const isExpanded = expandedStatement === ss.id;
          return (
            <div key={ss.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div
                className="p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedStatement(isExpanded ? null : ss.id)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(ss.createdAt), { addSuffix: true })}
                      </span>
                      <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                        {ss.cascadedTo.length} report{ss.cascadedTo.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <p className="text-base font-medium text-gray-900 leading-relaxed">"{ss.statement}"</p>
                  </div>
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 p-5">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Cascaded To
                  </h4>
                  <div className="space-y-2">
                    {ss.cascadedTo.map(userId => {
                      const user = getUserById(userId);
                      if (!user) return null;
                      return (
                        <div key={userId} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                          <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-xs font-semibold text-amber-700">
                            {user.name.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.title} · {user.department}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-300" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
