import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FolderKanban,
  FolderPlus,
  Github,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDeadline } from '../components/ProjectCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('created');

  const [createdProjects, setCreatedProjects] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [expandedProjects, setExpandedProjects] = useState({});
  const [projectAppsMap, setProjectAppsMap] = useState({});
  const [loadingAppsFor, setLoadingAppsFor] = useState({});
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [celebratedAppId, setCelebratedAppId] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  const fetchProjectApplications = useCallback(async (projectId) => {
    setLoadingAppsFor((prev) => ({ ...prev, [projectId]: true }));
    try {
      const { data } = await api.get(`/applications/project/${projectId}`);
      setProjectAppsMap((prev) => ({
        ...prev,
        [projectId]: data.applications || [],
      }));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load project applicants'));
    } finally {
      setLoadingAppsFor((prev) => ({ ...prev, [projectId]: false }));
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const [projectsRes, myAppsRes] = await Promise.all([
        api.get('/projects'),
        api.get('/applications/my'),
      ]);

      const mine = (projectsRes.data.projects || []).filter(
        (p) => (p.creator?._id || p.creator) === user._id
      );
      setCreatedProjects(mine);
      const myApps = myAppsRes.data.applications || [];
      setMyApplications(myApps);

      if (mine.length > 0) {
        const firstId = mine[0]._id;
        setExpandedProjects({ [firstId]: true });
        fetchProjectApplications(firstId);
      } else if (myApps.length > 0) {
        setActiveTab('applications');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  }, [user?._id, fetchProjectApplications]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const toggleProjectExpand = (projectId) => {
    const nextExpanded = !expandedProjects[projectId];
    setExpandedProjects((prev) => ({ ...prev, [projectId]: nextExpanded }));
    if (nextExpanded && !projectAppsMap[projectId]) {
      fetchProjectApplications(projectId);
    }
  };

  const handleApplicationDecision = async (projectId, applicationId, status) => {
    setUpdatingAppId(applicationId);
    try {
      const { data } = await api.patch(`/applications/${applicationId}`, { status });
      const updatedApp = data.application;

      setProjectAppsMap((prev) => ({
        ...prev,
        [projectId]: (prev[projectId] || []).map((item) =>
          item._id === applicationId ? updatedApp : item
        ),
      }));

      if (updatedApp?.project?.contributors) {
        setCreatedProjects((prev) =>
          prev.map((proj) =>
            proj._id === projectId
              ? { ...proj, contributors: updatedApp.project.contributors }
              : proj
          )
        );
      }

      if (status === 'Accepted') {
        setCelebratedAppId(applicationId);
        setTimeout(() => {
          setCelebratedAppId((curr) => (curr === applicationId ? null : curr));
        }, 2600);
        toast.success('Applicant accepted and added to project roster!');
      } else {
        toast.success('Application marked as rejected.');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update application status'));
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleDeleteProject = async (projectId, title) => {
    if (!window.confirm(`Delete "${title}" and all of its applications?`)) {
      return;
    }
    setDeletingProjectId(projectId);
    try {
      await api.delete(`/projects/${projectId}`);
      setCreatedProjects((prev) => prev.filter((p) => p._id !== projectId));
      toast.success('Project deleted');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete project'));
    } finally {
      setDeletingProjectId(null);
    }
  };

  const metrics = useMemo(() => {
    const totalTeamMembers = createdProjects.reduce(
      (sum, p) => sum + (p.contributors?.length || 0),
      0
    );
    const acceptedApps = myApplications.filter((a) => a.status === 'Accepted').length;
    return {
      createdCount: createdProjects.length,
      totalTeamMembers,
      applicationsSent: myApplications.length,
      acceptedApps,
    };
  }, [createdProjects, myApplications]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 pb-16">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Workspace Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage incoming applicants for projects you lead and track your applications.
          </p>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-500"
          >
            <FolderPlus className="h-4 w-4" />
            New Project
          </Link>
        </motion.div>
      </div>

      {/* Summary Metric Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <FolderKanban className="h-4 w-4 text-indigo-400" />
            Created Projects
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {loading ? '—' : metrics.createdCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Users className="h-4 w-4 text-cyan-400" />
            Team Contributors
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {loading ? '—' : metrics.totalTeamMembers}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Send className="h-4 w-4 text-amber-400" />
            Applications Sent
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {loading ? '—' : metrics.applicationsSent}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Accepted Teams
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {loading ? '—' : metrics.acceptedApps}
          </p>
        </div>
      </div>

      {/* Shared-Element layoutId Tabs */}
      <div className="mt-7 inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-1 backdrop-blur-sm">
        {[
          {
            id: 'created',
            label: `My Created Projects (${createdProjects.length})`,
          },
          {
            id: 'applications',
            label: `My Applications (${myApplications.length})`,
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="dashboard-active-tab"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-lg border border-indigo-500/40 bg-indigo-600/25 shadow-sm shadow-indigo-500/20"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <div className="flex items-center gap-3">
                <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                <div className="skeleton-shimmer h-5 w-28 rounded-md" />
              </div>
              <div className="skeleton-shimmer mt-3 h-6 w-2/3 rounded" />
              <div className="skeleton-shimmer mt-3 h-2 w-56 rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {activeTab === 'created' ? (
            <motion.div
              key="created-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-4"
            >
              {createdProjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
                  <p className="text-base font-semibold text-white">
                    You haven&apos;t created any projects yet
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Launch a project idea to start recruiting student contributors.
                  </p>
                  <Link
                    to="/create"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                  >
                    <FolderPlus className="h-4 w-4" />
                    Create Project
                  </Link>
                </div>
              ) : (
                createdProjects.map((project) => {
                  const isExpanded = Boolean(expandedProjects[project._id]);
                  const apps = projectAppsMap[project._id] || [];
                  const isAppsLoading = Boolean(loadingAppsFor[project._id]);
                  const contributorsCount = project.contributors?.length || 0;
                  const teamSize = Math.max(1, project.teamSize || 4);
                  const pct = Math.min(100, Math.round((contributorsCount / teamSize) * 100));

                  return (
                    <motion.div
                      layout
                      key={project._id}
                      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 backdrop-blur-sm"
                    >
                      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <StatusBadge status={project.status} />
                            <span className="rounded border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                              {project.category || 'Software'}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                              <Users className="h-3.5 w-3.5 text-cyan-400" />
                              {contributorsCount}/{teamSize} members
                            </span>
                            <span className="text-xs text-slate-500">
                              Deadline: {formatDeadline(project.deadline)}
                            </span>
                          </div>

                          <Link
                            to={`/projects/${project._id}`}
                            className="mt-2 inline-flex items-center gap-1.5 text-lg font-semibold text-white hover:text-indigo-300"
                          >
                            {project.title}
                            <ExternalLink className="h-4 w-4 text-slate-500" />
                          </Link>

                          <div className="mt-2.5 h-1.5 max-w-xs overflow-hidden rounded-full bg-slate-800">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.max(6, pct)}%` }}
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => toggleProjectExpand(project._id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-500/50 hover:text-white"
                          >
                            {isExpanded ? (
                              <>
                                Hide Applicants
                                <ChevronUp className="h-4 w-4" />
                              </>
                            ) : (
                              <>
                                Review Applicants
                                <ChevronDown className="h-4 w-4" />
                              </>
                            )}
                          </motion.button>

                          <button
                            type="button"
                            disabled={deletingProjectId === project._id}
                            onClick={() => handleDeleteProject(project._id, project.title)}
                            title="Delete project"
                            className="inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                          >
                            {deletingProjectId === project._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="applicants-drawer"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.26, ease: 'easeInOut' }}
                            className="overflow-hidden border-t border-slate-800 bg-slate-950/60"
                          >
                            <div className="p-5">
                              {isAppsLoading ? (
                                <div className="space-y-3">
                                  {[1, 2].map((s) => (
                                    <div
                                      key={s}
                                      className="h-24 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                                    >
                                      <div className="skeleton-shimmer h-4 w-48 rounded" />
                                      <div className="skeleton-shimmer mt-3 h-3 w-full rounded" />
                                    </div>
                                  ))}
                                </div>
                              ) : apps.length === 0 ? (
                                <p className="py-3 text-sm text-slate-400">
                                  No applications received for this project yet.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Applicants ({apps.length})
                                  </p>
                                  {apps.map((app) => {
                                    const justAccepted = celebratedAppId === app._id;
                                    return (
                                      <motion.div
                                        layout
                                        key={app._id}
                                        animate={
                                          justAccepted
                                            ? {
                                                scale: [1, 1.015, 1],
                                                borderColor: [
                                                  'rgba(16, 185, 129, 0.7)',
                                                  'rgba(16, 185, 129, 0.3)',
                                                ],
                                              }
                                            : {}
                                        }
                                        transition={{ duration: 0.45 }}
                                        className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/90 p-4 md:flex-row md:items-start"
                                      >
                                        <div className="space-y-2 flex-1">
                                          <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="text-sm font-semibold text-white">
                                              {app.applicant?.name || 'Student'}
                                            </span>
                                            <span className="text-xs text-slate-400">
                                              {app.applicant?.department || app.applicant?.email}
                                            </span>
                                            <StatusBadge status={app.status} />

                                            <AnimatePresence>
                                              {justAccepted && (
                                                <motion.span
                                                  initial={{ opacity: 0, scale: 0.7, y: 4 }}
                                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                                  exit={{ opacity: 0, scale: 0.8 }}
                                                  transition={{
                                                    type: 'spring',
                                                    stiffness: 420,
                                                    damping: 20,
                                                  }}
                                                  className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200"
                                                >
                                                  <Sparkles className="h-3 w-3 text-emerald-300" />
                                                  Added to Crew!
                                                </motion.span>
                                              )}
                                            </AnimatePresence>

                                            {app.applicant?.githubUrl && (
                                              <a
                                                href={app.applicant.githubUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
                                              >
                                                <Github className="h-3.5 w-3.5" />
                                                GitHub
                                              </a>
                                            )}
                                          </div>

                                          <p className="text-xs font-medium text-cyan-300">
                                            Applied Role: {app.roleApplied}
                                          </p>

                                          <p className="text-sm text-slate-300 leading-relaxed">
                                            &ldquo;{app.pitchMessage}&rdquo;
                                          </p>

                                          {(app.applicant?.skills || []).length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                              {app.applicant.skills.map((skill) => (
                                                <span
                                                  key={skill}
                                                  className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                                                >
                                                  {skill}
                                                </span>
                                              ))}
                                            </div>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                          <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.04 }}
                                            whileTap={{ scale: 0.94 }}
                                            disabled={
                                              updatingAppId === app._id ||
                                              app.status === 'Accepted'
                                            }
                                            onClick={() =>
                                              handleApplicationDecision(
                                                project._id,
                                                app._id,
                                                'Accepted'
                                              )
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-45"
                                          >
                                            {updatingAppId === app._id ? (
                                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                              <Check className="h-3.5 w-3.5" />
                                            )}
                                            Accept
                                          </motion.button>

                                          <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.04 }}
                                            whileTap={{ scale: 0.94 }}
                                            disabled={
                                              updatingAppId === app._id ||
                                              app.status === 'Rejected'
                                            }
                                            onClick={() =>
                                              handleApplicationDecision(
                                                project._id,
                                                app._id,
                                                'Rejected'
                                              )
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/15 border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-600/25 disabled:cursor-not-allowed disabled:opacity-45"
                                          >
                                            <X className="h-3.5 w-3.5" />
                                            Reject
                                          </motion.button>
                                        </div>
                                      </motion.div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          ) : (
            <motion.div
              key="applications-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-4"
            >
              {myApplications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
                  <p className="text-base font-semibold text-white">
                    You haven&apos;t applied to any projects yet
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Browse open student builds and pitch your skills to join a team.
                  </p>
                  <Link
                    to="/"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                  >
                    Explore Projects
                  </Link>
                </div>
              ) : (
                myApplications.map((app, idx) => (
                  <motion.div
                    key={app._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.05, 0.25) }}
                    className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 backdrop-blur-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <StatusBadge status={app.status} />
                          <span className="font-mono text-xs text-cyan-300">
                            {app.roleApplied}
                          </span>
                        </div>

                        {app.project ? (
                          <Link
                            to={`/projects/${app.project._id}`}
                            className="inline-flex items-center gap-1.5 text-lg font-semibold text-white hover:text-indigo-300"
                          >
                            {app.project.title}
                            <ExternalLink className="h-4 w-4 text-slate-500" />
                          </Link>
                        ) : (
                          <p className="text-base font-semibold text-slate-400">
                            Project no longer available
                          </p>
                        )}

                        <p className="text-sm text-slate-400 line-clamp-2">
                          &ldquo;{app.pitchMessage}&rdquo;
                        </p>
                      </div>

                      <div className="shrink-0 text-left sm:text-right">
                        {app.project?.creator?.name && (
                          <p className="text-xs text-slate-400">
                            Lead:{' '}
                            <span className="text-slate-200">{app.project.creator.name}</span>
                          </p>
                        )}
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          Applied {formatDeadline(app.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Mini Application Status Timeline */}
                    <div className="mt-4 flex items-center gap-2 border-t border-slate-800/80 pt-3 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Submitted
                      </span>
                      <div className="h-px flex-1 bg-slate-800" />
                      <span
                        className={`inline-flex items-center gap-1 ${
                          app.status === 'Pending'
                            ? 'text-amber-300 font-semibold'
                            : 'text-slate-400'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            app.status === 'Pending' ? 'bg-amber-400' : 'bg-slate-600'
                          }`}
                        />
                        Creator Review
                      </span>
                      <div className="h-px flex-1 bg-slate-800" />
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          app.status === 'Accepted'
                            ? 'text-emerald-300'
                            : app.status === 'Rejected'
                            ? 'text-rose-300'
                            : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            app.status === 'Accepted'
                              ? 'bg-emerald-400'
                              : app.status === 'Rejected'
                              ? 'bg-rose-400'
                              : 'bg-slate-700'
                          }`}
                        />
                        {app.status === 'Pending' ? 'Decision Pending' : app.status}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
