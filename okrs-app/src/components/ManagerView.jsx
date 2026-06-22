import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ROLES } from '../data/initialData';
import { Check, X, ChevronDown, ChevronUp, MessageSquare, Send, GitBranch } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import StepIndicator from './StepIndicator';
import CascadeModal from './CascadeModal';

export default function ManagerView({ role = ROLES.MANAGER }) {
  const { currentUser, getOkrsForReview, approveOkr, rejectOkr, addComment, getUserById } = useApp();
  const [expandedOkr, setExpandedOkr] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [cascadeOkrId, setCascadeOkrId] = useState(null);

  const okrsForReview = getOkrsForReview(currentUser);
  const roleLabel = role === ROLES.SECOND_LEVEL_MANAGER ? '2nd Level Manager' : 'Manager';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{roleLabel} Review</h2>
        <p className="text-sm text-gray-500 mt-1">{okrsForReview.length} OKR{okrsForReview.length !== 1 ? 's' : ''} pending review</p>
      </div>

      {okrsForReview.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-900">All caught up!</h3>
          <p className="text-sm text-gray-500 mt-1">No OKRs pending your review</p>
        </div>
      )}

      {cascadeOkrId && (
        <CascadeModal okrId={cascadeOkrId} onClose={() => setCascadeOkrId(null)} />
      )}

      <div className="space-y-4">
        {okrsForReview.map(okr => {
          const isExpanded = expandedOkr === okr.id;
          const owner = getUserById(okr.ownerId);
          const totalProgress = okr.keyResults.length > 0
            ? Math.round(okr.keyResults.reduce((sum, kr) => sum + (kr.progress * kr.weight / 100), 0))
            : 0;

          return (
            <div key={okr.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div
                className="p-5 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedOkr(isExpanded ? null : okr.id)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-gray-500">{owner?.name} · {owner?.title}</span>
                      <StatusBadge status={okr.status} />
                    </div>
                    <h3 className="text-base font-semibold text-gray-900">{okr.objective}</h3>
                    <div className="mt-2 max-w-md"><ProgressBar value={totalProgress} /></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); setCascadeOkrId(okr.id); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100"
                    >
                      <GitBranch className="w-3.5 h-3.5" /> Cascade
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); approveOkr(okr.id, role); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-green-600 rounded-lg hover:bg-green-700"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); setShowRejectInput(okr.id); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </div>
                </div>

                {showRejectInput === okr.id && (
                  <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                    <input
                      type="text" value={rejectReason}
                      onChange={e => setRejectReason(e.target.value)}
                      placeholder="Reason for rejection..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <button
                      onClick={() => { rejectOkr(okr.id, rejectReason); setShowRejectInput(null); setRejectReason(''); }}
                      className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm"
                    >Confirm</button>
                    <button onClick={() => setShowRejectInput(null)} className="px-3 py-2 text-gray-600 text-sm">Cancel</button>
                  </div>
                )}
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 p-5 space-y-5">
                  <StepIndicator currentStep={okr.currentStep} />
                  {okr.objectiveDescription && (
                    <div className="prose prose-sm max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: okr.objectiveDescription }} />
                  )}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Key Results</h4>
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
                      <MessageSquare className="w-4 h-4" /> Comments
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
                              <p className="text-sm"><span className="font-medium">{author?.name}</span> <span className="text-gray-400 text-xs">{new Date(c.timestamp).toLocaleDateString()}</span></p>
                              <p className="text-sm text-gray-600 mt-0.5">{c.text}</p>
                            </div>
                          </div>
                        );
                      })}
                      <div className="flex gap-2">
                        <input type="text" value={commentText} onChange={e => setCommentText(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter' && commentText.trim()) { addComment(okr.id, commentText); setCommentText(''); } }}
                          placeholder="Add a comment..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <button onClick={() => { if (commentText.trim()) { addComment(okr.id, commentText); setCommentText(''); } }}
                          className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm"><Send className="w-4 h-4" /></button>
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
