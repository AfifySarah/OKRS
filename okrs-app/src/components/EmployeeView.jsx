import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, ChevronDown, ChevronUp, MessageSquare, Send, Crown } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import StepIndicator from './StepIndicator';
import RichTextEditor from './RichTextEditor';
import OkrForm from './OkrForm';

export default function EmployeeView() {
  const { currentUser, currentUserId, getUserOkrs, submitOkr, addComment, getUserById, cycles, getStatementsForUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [expandedOkr, setExpandedOkr] = useState(null);
  const [commentText, setCommentText] = useState('');

  const myOkrs = getUserOkrs(currentUserId);
  const activeCycle = cycles.find(c => c.status === 'active');
  const myStatements = getStatementsForUser(currentUserId);

  const handleSubmitComment = (okrId) => {
    if (!commentText.trim()) return;
    addComment(okrId, commentText);
    setCommentText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My OKRs</h2>
          <p className="text-sm text-gray-500 mt-1">
            {activeCycle ? activeCycle.name : 'No active cycle'} · {myOkrs.length} objective{myOkrs.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> New Objective
        </button>
      </div>

      {myStatements.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-5 h-5 text-amber-500" />
            <h3 className="text-sm font-semibold text-amber-900">Strategic Statements from Leadership</h3>
          </div>
          <div className="space-y-2">
            {myStatements.map(ss => {
              const author = getUserById(ss.createdBy);
              return (
                <div key={ss.id} className="bg-white rounded-lg p-3 border border-amber-100">
                  <p className="text-sm text-gray-800 font-medium leading-relaxed">"{ss.statement}"</p>
                  <p className="text-xs text-amber-600 mt-1.5">— {author?.name}, {author?.title}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showForm && (
        <OkrForm onClose={() => setShowForm(false)} />
      )}

      {myOkrs.length === 0 && !showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">No objectives yet</h3>
          <p className="text-sm text-gray-500 mt-1">Create your first OKR to get started</p>
        </div>
      )}

      <div className="space-y-4">
        {myOkrs.map(okr => {
          const isExpanded = expandedOkr === okr.id;
          const totalProgress = okr.keyResults.length > 0
            ? Math.round(okr.keyResults.reduce((sum, kr) => sum + (kr.progress * kr.weight / 100), 0))
            : 0;

          return (
            <div key={okr.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div
                className="p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedOkr(isExpanded ? null : okr.id)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={okr.status} />
                      <span className="text-xs text-gray-400">Weight: {okr.weight}%</span>
                      {okr.cascadedFrom && (
                        <span className="text-xs text-purple-500 bg-purple-50 px-2 py-0.5 rounded-full">Cascaded</span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mt-1">{okr.objective}</h3>
                    <div className="mt-2 max-w-md">
                      <ProgressBar value={totalProgress} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {okr.status === 'draft' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); submitOkr(okr.id); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                      >
                        <Send className="w-3.5 h-3.5" /> Submit
                      </button>
                    )}
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 p-5 space-y-5">
                  <StepIndicator currentStep={okr.currentStep} />

                  {okr.objectiveDescription && (
                    <div className="prose prose-sm max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: okr.objectiveDescription }} />
                  )}

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Key Results ({okr.keyResults.length})</h4>
                    <div className="space-y-3">
                      {okr.keyResults.map(kr => (
                        <div key={kr.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-gray-800">{kr.title}</p>
                            <span className="text-xs text-gray-500">Weight: {kr.weight}%</span>
                          </div>
                          <ProgressBar value={kr.progress} size="sm" />
                          {kr.hasKpi && kr.kpis.length > 0 && (
                            <div className="mt-3 space-y-1.5">
                              <p className="text-xs font-semibold text-gray-500 uppercase">KPIs</p>
                              {kr.kpis.map(kpi => (
                                <div key={kpi.id} className="flex items-center justify-between text-xs bg-white rounded px-3 py-2">
                                  <span className="text-gray-700">{kpi.name}</span>
                                  <span className="font-medium">
                                    <span className={kpi.current >= kpi.target ? 'text-green-600' : 'text-yellow-600'}>{kpi.current}</span>
                                    <span className="text-gray-400"> / {kpi.target} {kpi.unit}</span>
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" /> Comments ({okr.comments.length})
                    </h4>
                    <div className="space-y-3">
                      {okr.comments.map(c => {
                        const author = getUserById(c.userId);
                        return (
                          <div key={c.id} className="flex gap-3">
                            <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600 shrink-0">
                              {author?.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm"><span className="font-medium text-gray-900">{author?.name}</span> <span className="text-gray-400 text-xs">{new Date(c.timestamp).toLocaleDateString()}</span></p>
                              <p className="text-sm text-gray-600 mt-0.5">{c.text}</p>
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex gap-2 mt-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleSubmitComment(okr.id)}
                          placeholder="Add a comment..."
                          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          onClick={() => handleSubmitComment(okr.id)}
                          className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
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
