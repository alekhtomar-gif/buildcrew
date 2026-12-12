const STATUS_STYLES = {
  Open: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Completed: 'bg-slate-800/80 text-slate-300 border-slate-700',
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Accepted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const DOT_STYLES = {
  Open: 'bg-emerald-400',
  'In Progress': 'bg-amber-400',
  Completed: 'bg-slate-400',
  Pending: 'bg-amber-400',
  Accepted: 'bg-emerald-400',
  Rejected: 'bg-rose-400',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-800 text-slate-300 border-slate-700';
  const dot = DOT_STYLES[status] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}
