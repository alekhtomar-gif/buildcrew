import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Layers,
  Loader2,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';
import { formatDeadline, getDeadlineCountdown } from './ProjectCard';

const QUICK_ROLES = [
  'Frontend Engineer',
  'Backend / API Engineer',
  'ML / AI Engineer',
  'IoT / Embedded Engineer',
  'UI/UX Designer',
];

export default function QuickPreviewModal({ project, onClose }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const [roleApplied, setRoleApplied] = useState('');
  const [pitchMessage, setPitchMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);

  useEffect(() => {
    setRoleApplied('');
    setPitchMessage('');
    setFormErrors({});
    setSubmittedApp(null);
  }, [project?._id]);

  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const handleApply = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!roleApplied.trim()) nextErrors.roleApplied = 'Select or enter a role';
    if (!pitchMessage.trim() || pitchMessage.trim().length < 10) {
      nextErrors.pitchMessage = 'Write at least 10 characters for your pitch';
    }
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/applications', {
        project: project._id,
        roleApplied: roleApplied.trim(),
        pitchMessage: pitchMessage.trim(),
      });
      setSubmittedApp(data.application);
      toast.success('Application sent!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to submit application'));
    } finally {
      setSubmitting(false);
    }
  };

  const filledSpots = project?.contributors?.length || 0;
  const teamSize = Math.max(1, project?.teamSize || 4);
  const progressPct = Math.min(100, Math.round((filledSpots / teamSize) * 100));
  const isCreator = Boolean(user && project?.creator?._id === user._id);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="quick-preview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
        >
          <motion.div
            key={project._id}
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-indigo-950/60 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                  <Layers className="h-3.5 w-3.5" />
                  {project.category || 'Software'}
                </span>
                <StatusBadge status={project.status} />
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  {formatDeadline(project.deadline)} ({getDeadlineCountdown(project.deadline)})
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick preview"
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">
              {project.title}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Led by <span className="font-semibold text-slate-200">{project.creator?.name}</span>{' '}
              ({project.creator?.department || 'Engineering'})
            </p>

            <p className="mt-4 whitespace-pre-line text-sm text-slate-300 leading-relaxed">
              {project.description}
            </p>

            {/* Skills & Capacity */}
            <div className="mt-5 flex flex-wrap gap-1.5">
              {(project.requiredSkills || []).map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs text-cyan-200"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  {filledSpots} / {teamSize} members filled
                </span>
                <span className="font-mono text-slate-400">
                  {Math.max(0, teamSize - filledSpots)} spots open
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(8, progressPct)}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                />
              </div>
            </div>

            {/* Inline Quick Apply Section */}
            <div className="mt-5 border-t border-slate-800 pt-5">
              {isCreator ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs text-indigo-200">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-indigo-300" />
                    You lead this project. Manage applicants in your Dashboard.
                  </span>
                  <Link
                    to="/dashboard"
                    onClick={onClose}
                    className="font-semibold text-white underline underline-offset-2"
                  >
                    Dashboard
                  </Link>
                </div>
              ) : submittedApp ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Applied as <strong>{submittedApp.roleApplied}</strong>!
                  </span>
                  <StatusBadge status={submittedApp.status} />
                </div>
              ) : project.status === 'Completed' ? (
                <p className="text-xs text-slate-400">
                  This project is completed and closed for applications.
                </p>
              ) : !isAuthenticated ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                  <span className="text-xs text-slate-300">
                    Sign in or use a 1-click Demo Login on Explore to apply directly.
                  </span>
                  <Link
                    to="/login"
                    state={{ from: location }}
                    onClick={onClose}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    Sign in to Apply
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-3" noValidate>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Quick Apply
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setRoleApplied(role);
                          setFormErrors((prev) => ({ ...prev, roleApplied: '' }));
                        }}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          roleApplied === role
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={roleApplied}
                    onChange={(e) => {
                      setRoleApplied(e.target.value);
                      setFormErrors((prev) => ({ ...prev, roleApplied: '' }));
                    }}
                    placeholder="Role applied for..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                  {formErrors.roleApplied && (
                    <p className="text-xs text-rose-400">{formErrors.roleApplied}</p>
                  )}

                  <textarea
                    rows={3}
                    value={pitchMessage}
                    onChange={(e) => {
                      setPitchMessage(e.target.value);
                      setFormErrors((prev) => ({ ...prev, pitchMessage: '' }));
                    }}
                    placeholder="Write a short pitch about your skills and what you'd build..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                  {formErrors.pitchMessage && (
                    <p className="text-xs text-rose-400">{formErrors.pitchMessage}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <Link
                      to={`/projects/${project._id}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                    >
                      Open Full Workspace
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      Submit Application
                    </motion.button>
                  </div>
                </form>
              )}

              {(!isAuthenticated || isCreator || submittedApp || project.status === 'Completed') && (
                <div className="mt-4 flex justify-end">
                  <Link
                    to={`/projects/${project._id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    Open Full Workspace
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
