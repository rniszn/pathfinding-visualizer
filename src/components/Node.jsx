export default function Node({ row, col, isStart, isFinish, isWall, isDarkMode, onMouseDown, onMouseEnter, onMouseUp }) {
  // Dynamic background classes based on theme
  let bgClass = isDarkMode ? 'bg-slate-800 border-slate-700/50' : 'bg-white border-slate-200';
  
  if (isStart) bgClass = 'bg-emerald-500 border-emerald-600 animate-pulse';
  else if (isFinish) bgClass = 'bg-rose-500 border-rose-600';
  else if (isWall) bgClass = isDarkMode ? 'bg-slate-400 border-slate-500' : 'bg-slate-800 border-slate-900';

  return (
    <div
      id={`node-${row}-${col}`}
      className={`w-6 h-6 border transition-all duration-100 ease-in-out ${bgClass}`}
      onMouseDown={() => onMouseDown(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
      onMouseUp={() => onMouseUp()}
    />
  );
}