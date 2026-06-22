import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Plus, Trash2 } from 'lucide-react';
import RichTextEditor from './RichTextEditor';

export default function OkrForm({ onClose, initialData = null }) {
  const { currentUserId, cycles, addOkr, updateOkr } = useApp();
  const activeCycle = cycles.find(c => c.status === 'active');

  const [objective, setObjective] = useState(initialData?.objective || '');
  const [description, setDescription] = useState(initialData?.objectiveDescription || '');
  const [weight, setWeight] = useState(initialData?.weight || 30);
  const [keyResults, setKeyResults] = useState(initialData?.keyResults || [
    { id: `kr-new-1`, title: '', weight: 100, progress: 0, hasKpi: false, kpis: [] },
  ]);

  const addKeyResult = () => {
    setKeyResults(prev => [...prev, {
      id: `kr-new-${Date.now()}`,
      title: '',
      weight: 0,
      progress: 0,
      hasKpi: false,
      kpis: [],
    }]);
  };

  const updateKeyResult = (id, field, value) => {
    setKeyResults(prev => prev.map(kr => kr.id === id ? { ...kr, [field]: value } : kr));
  };

  const removeKeyResult = (id) => {
    setKeyResults(prev => prev.filter(kr => kr.id !== id));
  };

  const addKpi = (krId) => {
    setKeyResults(prev => prev.map(kr => {
      if (kr.id !== krId) return kr;
      return {
        ...kr,
        hasKpi: true,
        kpis: [...kr.kpis, { id: `kpi-new-${Date.now()}`, name: '', target: 0, current: 0, unit: '' }],
      };
    }));
  };

  const updateKpi = (krId, kpiId, field, value) => {
    setKeyResults(prev => prev.map(kr => {
      if (kr.id !== krId) return kr;
      return { ...kr, kpis: kr.kpis.map(kpi => kpi.id === kpiId ? { ...kpi, [field]: value } : kpi) };
    }));
  };

  const removeKpi = (krId, kpiId) => {
    setKeyResults(prev => prev.map(kr => {
      if (kr.id !== krId) return kr;
      const newKpis = kr.kpis.filter(k => k.id !== kpiId);
      return { ...kr, kpis: newKpis, hasKpi: newKpis.length > 0 };
    }));
  };

  const handleSave = () => {
    if (!objective.trim()) return;
    const okrData = {
      cycleId: activeCycle?.id,
      ownerId: currentUserId,
      objective,
      objectiveDescription: description,
      weight,
      keyResults,
      cascadedFrom: initialData?.cascadedFrom || null,
    };
    if (initialData?.id) {
      updateOkr(initialData.id, okrData);
    } else {
      addOkr(okrData);
    }
    onClose();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{initialData ? 'Edit Objective' : 'New Objective'}</h3>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Objective Title</label>
        <input
          type="text"
          value={objective}
          onChange={e => setObjective(e.target.value)}
          placeholder="e.g., Improve customer satisfaction"
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <RichTextEditor value={description} onChange={setDescription} placeholder="Describe the objective in detail..." />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Weight (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          value={weight}
          onChange={e => setWeight(Number(e.target.value))}
          className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-gray-700">Key Results</label>
          <button onClick={addKeyResult} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
            <Plus className="w-4 h-4" /> Add Key Result
          </button>
        </div>
        <div className="space-y-4">
          {keyResults.map((kr, i) => (
            <div key={kr.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-xs font-bold text-gray-400 mt-2.5">KR{i + 1}</span>
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={kr.title}
                    onChange={e => updateKeyResult(kr.id, 'title', e.target.value)}
                    placeholder="Key result title..."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-3">
                    <div>
                      <label className="text-xs text-gray-500">Weight %</label>
                      <input type="number" min="0" max="100" value={kr.weight}
                        onChange={e => updateKeyResult(kr.id, 'weight', Number(e.target.value))}
                        className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Progress %</label>
                      <input type="number" min="0" max="100" value={kr.progress}
                        onChange={e => updateKeyResult(kr.id, 'progress', Number(e.target.value))}
                        className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                </div>
                <button onClick={() => removeKeyResult(kr.id)} className="p-1 hover:bg-gray-200 rounded mt-1">
                  <Trash2 className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <div className="ml-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">KPIs (Optional)</span>
                  <button onClick={() => addKpi(kr.id)} className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add KPI
                  </button>
                </div>
                {kr.kpis.map(kpi => (
                  <div key={kpi.id} className="flex items-center gap-2 mb-2">
                    <input type="text" value={kpi.name} onChange={e => updateKpi(kr.id, kpi.id, 'name', e.target.value)}
                      placeholder="KPI name" className="flex-1 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input type="number" value={kpi.target} onChange={e => updateKpi(kr.id, kpi.id, 'target', Number(e.target.value))}
                      placeholder="Target" className="w-20 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input type="number" value={kpi.current} onChange={e => updateKpi(kr.id, kpi.id, 'current', Number(e.target.value))}
                      placeholder="Current" className="w-20 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input type="text" value={kpi.unit} onChange={e => updateKpi(kr.id, kpi.id, 'unit', e.target.value)}
                      placeholder="Unit" className="w-16 border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={() => removeKpi(kr.id, kpi.id)} className="p-1 hover:bg-gray-200 rounded">
                      <Trash2 className="w-3 h-3 text-gray-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
        <button onClick={handleSave} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
          {initialData ? 'Update' : 'Save as Draft'}
        </button>
      </div>
    </div>
  );
}
