export default function ProgressBar({ value, size = 'md', showLabel = true }) {
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-4' : 'h-2.5';
  const color = value >= 80 ? 'bg-green-500' : value >= 50 ? 'bg-yellow-500' : value >= 20 ? 'bg-blue-500' : 'bg-gray-300';

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${height}`}>
        <div className={`${color} ${height} rounded-full progress-bar`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
      {showLabel && <span className="text-xs font-medium text-gray-600 w-10 text-right">{value}%</span>}
    </div>
  );
}
