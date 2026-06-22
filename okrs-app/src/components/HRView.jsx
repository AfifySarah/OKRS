import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ROLES, ROLE_LABELS, OKR_STATUS } from '../data/initialData';
import { Plus, Settings, Users, Target, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';

export default function HRView() {
  const { cycles, addCycle, okrs, users, approveOkr, rejectOkr, getUserById } = useApp();
  const [activeSection, setActiveSection] = useState('cycles');
  const [showNewCycle, setShowNewCycle] = useState(false);
  const [expandedOkr, setExpandedOkr] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(null);

  const [cycleName, setCycleName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [maxObj, setMaxObj] = useState(5);
  const [maxKr, setMaxKr] = useState(4);
  const [criteriaLevels, setCriteriaLevels] = useState([]);
  const [criteriaGrades, setCriteriaGrades] = useState([]);
  const [criteriaRoles, setCriteriaRoles] = useState([]);

  const allLevels = [...new Set(users.map(u => u.level))];
  const allGrades = [...new Set(users.map(u => u.grade))];

  const hrReviewOkrs = okrs.filter(o => o.status === OKR_STATUS.SECOND_LEVEL_APPROVED);

  const handleCreateCycle = () => {
    if (!cycleName || !startDate || !endDate) return;
    addCycle({
      name: cycleName,
      startDate,
      endDate,
      status: 'active',
      criteria: {
        levels: criteriaLevels,
        grades: criteriaGrades,
        roles: criteriaRoles,
        titles: [],
      },
      steps: [
        { id: `step-${Date.now()}-1`, name: 'Employee Self-Assessment', role: ROLES.EMPLOYEE, order: 1, dueDate: startDate },
        { id: `step-${Date.now()}-2`, name: 'Manager Review', role: ROLES.MANAGER, order: 2, dueDate: startDate },
        { id: `step-${Date.now()}-3`, name: '2nd Level Review', role: ROLES.SECOND_LEVEL_MANAGER, order: 3, dueDate: endDate },
        { id: `step-${Date.now()}-4`, name: 'HR Final Review', role: ROLES.HR, order: 4, dueDate: endDate },
      ],
      maxObjectives: maxObj,
      maxKeyResults: maxKr,
      createdBy: 'user-1',
    });
    setShowNewCycle(false);
    setCycleName(''); setStartDate(''); setEndDate('');
  };

  const toggleArray = (arr, setArr, value) => {
    setArr(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">HR Administration</h2>
      </div>

      <div className="flex gap-2">
        {[{ id: 'cycles', label: 'Cycles', icon: Settings }, { id: 'review', label: 'Final Review', icon: Target }, { id: 'employees', label: 'All Employees', icon: Users }].map(s => (
          <button key={s.id} onClick={() => setActiveSection(s.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium ${activeSection === s.id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <s.icon className="w-4 h-4" /> {s.label}
          </button>
        ))}
      </div>

      {activeSection === 'cycles' && (
        <div className="space-y-4">
          <button onClick={() => setShowNewCycle(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> New Cycle
          </button>

          {showNewCycle && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Create OKR Cycle</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cycle Name</label>
                  <input type="text" value={cycleName} onChange={e => setCycleName(e.target.value)}
                    placeholder="e.g., Q4 2026 OKR Cycle" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Objectives</label>
                  <input type="number" value={maxObj} onChange={e => setMaxObj(Number(e.target.value))}
                    className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Key Results per Objective</label>
                  <input type="number" value={maxKr} onChange={e => setMaxKr(Number(e.target.value))}
                    className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Eligibility Criteria</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Levels</p>
                    <div className="space-y-1">
                      {allLevels.map(l => (
                        <label key={l} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={criteriaLevels.includes(l)} onChange={() => toggleArray(criteriaLevels, setCriteriaLevels, l)} className="rounded" />
                          {l}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Grades</p>
                    <div className="space-y-1">
                      {allGrades.map(g => (
                        <label key={g} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={criteriaGrades.includes(g)} onChange={() => toggleArray(criteriaGrades, setCriteriaGrades, g)} className="rounded" />
                          {g}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">Roles</p>
                    <div className="space-y-1">
                      {Object.entries(ROLE_LABELS).map(([r, label]) => (
                        <label key={r} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={criteriaRoles.includes(r)} onChange={() => toggleArray(criteriaRoles, setCriteriaRoles, r)} className="rounded" />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button onClick={() => setShowNewCycle(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button onClick={handleCreateCycle} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">Launch Cycle</button>
              </div>
            </div>
          )}

          {cycles.map(cycle => (
            <div key={cycle.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-gray-900">{cycle.name}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${cycle.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                  {cycle.status}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><span className="text-gray-500">Start:</span> <span className="font-medium">{cycle.startDate}</span></div>
                <div><span className="text-gray-500">End:</span> <span className="font-medium">{cycle.endDate}</span></div>
                <div><span className="text-gray-500">Max OKRs:</span> <span className="font-medium">{cycle.maxObjectives}</span></div>
                <div><span className="text-gray-500">Max KRs:</span> <span className="font-medium">{cycle.maxKeyResults}</span></div>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Steps:</p>
                <div className="flex gap-2 flex-wrap">
                  {cycle.steps.map(s => (
                    <span key={s.id} className="text-xs bg-gray-50 px-2.5 py-1 rounded-full text-gray-600">
                      {s.order}. {s.name} ({ROLE_LABELS[s.role]})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSection === 'review' && (
        <div className="space-y-4">
          {hrReviewOkrs.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <h3 className="text-lg font-semibold text-gray-900">No OKRs pending final review</h3>
            </div>
          )}
          {hrReviewOkrs.map(okr => {
            const owner = getUserById(okr.ownerId);
            const isExpanded = expandedOkr === okr.id;
            return (
              <div key={okr.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-5 cursor-pointer hover:bg-gray-50" onClick={() => setExpandedOkr(isExpanded ? null : okr.id)}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">{owner?.name} · {owner?.title} · {owner?.level}</p>
                      <h3 className="text-base font-semibold text-gray-900">{okr.objective}</h3>
                      <StatusBadge status={okr.status} />
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={e => { e.stopPropagation(); approveOkr(okr.id, ROLES.HR); }}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700">
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={e => { e.stopPropagation(); setShowRejectInput(okr.id); }}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600">
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                    </div>
                  </div>
                  {showRejectInput === okr.id && (
                    <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                      <input type="text" value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                        placeholder="Reason..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                      <button onClick={() => { rejectOkr(okr.id, rejectReason); setShowRejectInput(null); setRejectReason(''); }}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm">Confirm</button>
                    </div>
                  )}
                </div>
                {isExpanded && (
                  <div className="border-t border-gray-100 p-5">
                    {okr.objectiveDescription && <div className="prose prose-sm max-w-none text-gray-600 mb-4" dangerouslySetInnerHTML={{ __html: okr.objectiveDescription }} />}
                    {okr.keyResults.map(kr => (
                      <div key={kr.id} className="bg-gray-50 rounded-lg p-3 mb-2">
                        <p className="text-sm font-medium">{kr.title}</p>
                        <ProgressBar value={kr.progress} size="sm" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeSection === 'employees' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Level</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Grade</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Roles</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">OKRs</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.title}</td>
                  <td className="px-4 py-3 text-gray-600">{u.level}</td>
                  <td className="px-4 py-3 text-gray-600">{u.grade}</td>
                  <td className="px-4 py-3">{u.roles.map(r => <span key={r} className="inline-block mr-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{ROLE_LABELS[r]}</span>)}</td>
                  <td className="px-4 py-3 text-gray-600">{okrs.filter(o => o.ownerId === u.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
