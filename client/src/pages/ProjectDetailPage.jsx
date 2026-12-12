import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Loader2,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDeadline, getDeadlineCountdown } from '../components/ProjectCard';

const SUGGESTED_ROLES = [
  'Frontend Engineer',
  'Backend / API Engineer',
  'Full-Stack Developer',
  'ML / AI Engineer',
  'IoT / Embedded Engineer',
  'UI/UX Designer',
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [project, setProject] = useState(null);
  const [myApplication, setMyApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [roleApplied, setRoleApplied] = useState('');
  const [pitchMessage, setPitchMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);

      if (isAuthenticated) {
        const appsRes = await api.get('/applications/my');
        const match = (appsRes.data.applications || []).find(
          (app) => (app.project?._id || app.project) === id
        );
        setMyApplication(match || null);
      } else {
        setMyApplication(null);
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Unable to load project details'));
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const validateApplication = () => {
    const nextErrors = {};
    if (!roleApplied.trim()) {
      nextErrors.roleApplied = 'Select or enter the role you are applying for';
    }
    if (!pitchMessage.trim() || pitchMessage.trim().length < 10) {
      nextErrors.pitchMessage = 'Write a short pitch (at least 10 characters)';
    }
    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!validateApplication()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post('/applications', {
        project: id,
        roleApplied: roleApplied.trim(),
        pitchMessage: pitchMessage.trim(),
      });
      setMyApplication(data.application);
      setRoleApplied('');
      setPitchMessage('');
      toast.success('Application submitted! The project creator can review it now.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit application'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
              <div className="skeleton-shimmer h-5 w-32 rounded-md" />
              <div className="skeleton-shimmer mt-5 h-8 w-3/4 rounded" />
              <div className="skeleton-shimmer mt-4 h-4 w-full rounded" />
              <div className="skeleton-shimmer mt-2 h-4 w-5/6 rounded" />
            </div>
          </div>
          <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="skeleton-shimmer h-12 w-full rounded-xl" />
            <div className="skeleton-shimmer mt-4 h-24 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
          <p className="text-lg font-semibold text-white">
            {errorMsg || 'Project not found'}
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const isCreator = user && project.creator?._id === user._id;
  const contributors = project.contributors || [];
  const teamSize = Math.max(1, project.teamSize || 4);
  const openSpots = Math.max(0, teamSize - contributors.length);
  const progressPct = Math.min(100, Math.round((contributors.length / teamSize) * 100));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 pb-16">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore Projects
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        {/* Left Column: Scope, Stack & Team Roster */}
        <div className="space-y-6 lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                  <Layers className="h-3.5 w-3.5" />
                  {project.category || 'Software'}
                </span>
                <StatusBadge status={project.status} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDeadline(project.deadline)} ({getDeadlineCountdown(project.deadline)})
                </span>
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {project.title}
            </h1>

            <div className="mt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Project Scope &amp; Roadmap
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-300 leading-relaxed sm:text-base">
                {project.description}
              </p>
            </div>

            {/* Tech Requirements */}
            <div className="mt-6 border-t border-slate-800 pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Technical Requirements
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(project.requiredSkills || []).length > 0 ? (
                  project.requiredSkills.map((skill) => (
                    <motion.span
                      key={skill}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-200"
                    >
                      {skill}
                    </motion.span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Open to all skill sets</span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Current Team Roster */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-white">
                Current Team Roster
              </h2>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                <Users className="h-3.5 w-3.5 text-cyan-400" />
                {contributors.length} / {teamSize} contributors ({openSpots} open)
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(8, progressPct)}%` }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {project.creator && (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 font-semibold text-indigo-300">
                        {project.creator.name?.charAt(0)?.toUpperCase() || 'L'}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {project.creator.name}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {project.creator.department || project.creator.email}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-300">
                      Project Lead
                    </span>
                  </div>
                </div>
              )}

              {contributors.map((member) => (
                <div
                  key={member._id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-semibold text-emerald-300">
                        {member.name?.charAt(0)?.toUpperCase() || 'M'}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {member.name}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {member.department || member.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                        Contributor
                      </span>
                      {member.githubUrl && (
                        <a
                          href={member.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-white"
                          title="GitHub profile"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {(member.skills || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {member.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Creator Bio & Apply to Join */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-sm"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Creator Profile
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-base font-bold text-indigo-300">
                {project.creator?.name?.charAt(0)?.toUpperCase() || 'C'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white">
                  {project.creator?.name}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {project.creator?.department || project.creator?.email}
                </p>
              </div>
            </div>

            {project.creator?.bio && (
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                {project.creator.bio}
              </p>
            )}

            {(project.creator?.skills || []).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.creator.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {project.creator?.githubUrl && (
              <a
                href={project.creator.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                <Github className="h-3.5 w-3.5" />
                View GitHub Profile
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="rounded-2xl border border-slate-800 bg-slate-900/85 p-6 backdrop-blur-sm"
          >
            <h2 className="text-lg font-semibold text-white">Apply to Join</h2>

            {isCreator ? (
              <div className="mt-3 space-y-3">
                <div className="flex items-start gap-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-sm text-indigo-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                  <span>
                    You lead this project. Review incoming applications and add contributors
                    from your Dashboard.
                  </span>
                </div>
                <Link
                  to="/dashboard"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
                >
                  Review Applicants in Dashboard
                </Link>
              </div>
            ) : myApplication ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Application Submitted
                  </span>
                  <StatusBadge status={myApplication.status} />
                </div>
                <p className="text-xs text-slate-400">
                  Role:{' '}
                  <span className="text-slate-200 font-medium">
                    {myApplication.roleApplied}
                  </span>
                </p>
                <p className="text-xs text-slate-400 italic">
                  &ldquo;{myApplication.pitchMessage}&rdquo;
                </p>
              </motion.div>
            ) : project.status === 'Completed' ? (
              <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
                This project is marked <strong className="text-slate-200">Completed</strong>{' '}
                and is not accepting new applications.
              </p>
            ) : !isAuthenticated ? (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-slate-400">
                  Sign in with your student account or use a 1-click demo login on the
                  Explore page to pitch your skills.
                </p>
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
                >
                  Sign in to Apply
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="apply-role"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Role Applied For *
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {SUGGESTED_ROLES.map((role) => (
                      <motion.button
                        key={role}
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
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
                      </motion.button>
                    ))}
                  </div>
                  <input
                    id="apply-role"
                    type="text"
                    value={roleApplied}
                    onChange={(e) => {
                      setRoleApplied(e.target.value);
                      setFormErrors((prev) => ({ ...prev, roleApplied: '' }));
                    }}
                    placeholder="Or type a custom role..."
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  {formErrors.roleApplied && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.roleApplied}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-pitch"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Your Pitch *
                  </label>
                  <textarea
                    id="apply-pitch"
                    rows={4}
                    value={pitchMessage}
                    onChange={(e) => {
                      setPitchMessage(e.target.value);
                      setFormErrors((prev) => ({ ...prev, pitchMessage: '' }));
                    }}
                    placeholder="Share relevant builds, coursework, or how you'll contribute..."
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  {formErrors.pitchMessage && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.pitchMessage}</p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit Application
                </motion.button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
