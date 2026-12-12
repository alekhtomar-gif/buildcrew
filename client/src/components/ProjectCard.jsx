import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Eye, Layers, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';

export function formatDeadline(dateValue) {
  if (!dateValue) return 'Flexible timeline';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Flexible timeline';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDeadlineCountdown(dateValue) {
  if (!dateValue) return 'Flexible';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Flexible';

  const diffMs = date.getTime() - Date.now();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Past target';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return '1 day left';
  if (diffDays <= 60) return `${diffDays}d left`;
  const months = Math.round(diffDays / 30);
  return `${months}mo left`;
}

export default function ProjectCard({ project, index = 0, onQuickPreview }) {
  const filledSpots = project.contributors?.length || 0;
  const teamSize = Math.max(1, project.teamSize || 4);
  const progressPct = Math.min(100, Math.round((filledSpots / teamSize) * 100));
  const openSpots = Math.max(0, teamSize - filledSpots);
  const creatorName = project.creator?.name || 'Student Lead';
  const initials = creatorName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.045, 0.32),
        layout: { type: 'spring', stiffness: 320, damping: 28 },
      }}
      whileHover={{
        y: -6,
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 backdrop-blur-sm transition-colors duration-200 hover:border-indigo-500/50 hover:bg-slate-900/95 hover:shadow-2xl hover:shadow-indigo-950/50"
    >
      {/* Subtle Border Gradient Glow on Hover */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-transparent to-cyan-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative z-10">
        {/* Category & Status */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
            <Layers className="h-3 w-3" />
            {project.category || 'Software'}
          </span>
          <StatusBadge status={project.status} />
        </div>

        {/* Title & Description */}
        <Link to={`/projects/${project._id}`} className="block">
          <h3 className="text-lg font-semibold tracking-tight text-white transition-colors group-hover:text-indigo-300 line-clamp-2">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-slate-400 line-clamp-3 leading-relaxed">
          {project.description}
        </p>

        {/* Tech Stack Skill Pills with spring tap */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(project.requiredSkills || []).slice(0, 5).map((skill) => (
            <motion.span
              key={skill}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="cursor-default rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-cyan-300 transition-colors hover:border-cyan-500/40"
            >
              {skill}
            </motion.span>
          ))}
          {(project.requiredSkills || []).length > 5 && (
            <span className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-400">
              +{project.requiredSkills.length - 5}
            </span>
          )}
        </div>

        {/* Animated Team Capacity Progress Bar */}
        <div className="mt-5 rounded-xl border border-slate-800/80 bg-slate-950/75 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              <Users className="h-3.5 w-3.5 text-cyan-400" />
              {filledSpots} / {teamSize} members
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {openSpots} {openSpots === 1 ? 'spot' : 'spots'} open
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(8, progressPct)}%` }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Creator & Action Footer */}
      <div className="relative z-10 mt-4 flex flex-col gap-3 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-indigo-500/30 bg-indigo-500/15 text-xs font-bold text-indigo-300">
              {initials || 'BC'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-200">
                {creatorName}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {project.creator?.department || 'Engineering'}
              </p>
            </div>
          </div>

          <span
            title={formatDeadline(project.deadline)}
            className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-slate-400"
          >
            <Clock className="h-3 w-3 text-slate-500" />
            {getDeadlineCountdown(project.deadline)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onQuickPreview?.(project)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-200"
          >
            <Eye className="h-3.5 w-3.5" />
            Quick Preview
          </motion.button>

          <Link
            to={`/projects/${project._id}`}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-600/20 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-600 hover:text-white"
          >
            View &amp; Apply
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
