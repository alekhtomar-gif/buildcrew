import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, animate, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Database,
  FolderKanban,
  Loader2,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Terminal,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import QuickPreviewModal from '../components/QuickPreviewModal';

const STATUS_FILTERS = ['All', 'Open', 'In Progress'];
const SKILL_FILTERS = ['React', 'Node.js', 'Python', 'AI/ML', 'IoT', 'UI/UX'];

const WORKFLOW_STEPS = [
  { num: '1', label: 'Discover Verified Builds' },
  { num: '2', label: 'Pitch Your Stack' },
  { num: '3', label: 'Ship Together' },
];

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
};

function AnimatedCounter({ value, loading }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (loading) return undefined;
    const controls = animate(0, value, {
      duration: 0.85,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, loading]);

  if (loading) return <span>—</span>;
  return <span>{displayValue}</span>;
}

export default function ExplorePage() {
  const { user, demoLogin, authActionLoading } = useAuth();

  const [projects, setProjects] = useState([]);
  const [allProjectsForStats, setAllProjectsForStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);
  const [previewProject, setPreviewProject] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedSkill) params.skill = selectedSkill;
      if (selectedStatus && selectedStatus !== 'All') params.status = selectedStatus;

      const { data } = await api.get('/projects', { params });
      const fetched = data.projects || [];
      setProjects(fetched);

      if (!debouncedSearch && !selectedSkill && selectedStatus === 'All') {
        setAllProjectsForStats(fetched);
      }
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to load projects');
      setFetchError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedSkill, selectedStatus]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSeedDemoData = async () => {
    setSeeding(true);
    try {
      try {
        await api.post('/seed');
      } catch {
        await api.get('/projects/seed-reset');
      }
      toast.success('Demo projects populated!');
      await fetchProjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to populate demo data'));
    } finally {
      setSeeding(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setDemoLoadingRole(role);
    try {
      await demoLogin(role);
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const stats = useMemo(() => {
    const source = allProjectsForStats.length > 0 ? allProjectsForStats : projects;
    const activeProjects = source.filter((p) => p.status !== 'Completed').length;
    const openRoles = source.reduce((sum, p) => {
      if (p.status === 'Completed') return sum;
      const filled = p.contributors?.length || 0;
      return sum + Math.max(0, (p.teamSize || 0) - filled);
    }, 0);

    const builderIds = new Set();
    source.forEach((p) => {
      if (p.creator?._id) builderIds.add(p.creator._id);
      (p.contributors || []).forEach((c) => {
        if (c?._id) builderIds.add(c._id);
      });
    });

    return {
      activeProjects,
      openRoles,
      studentBuilders: builderIds.size || source.length,
    };
  }, [allProjectsForStats, projects]);

  const hasActiveFilters = Boolean(
    debouncedSearch || selectedSkill || selectedStatus !== 'All'
  );

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedSkill('');
    setSelectedStatus('All');
  };

  return (
    <div className="pb-20">
      {/* Kinetic Hero & Live Counters */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-grid-pattern pt-24">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/30 via-slate-950/75 to-slate-950" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 sm:pb-16 lg:px-8">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
              className="max-w-2xl"
            >
              <motion.div
                variants={heroItemVariants}
                className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300 backdrop-blur-sm"
              >
                <Terminal className="h-3.5 w-3.5" />
                BuildCrew Campus Collaboration Platform
              </motion.div>

              <motion.h1
                variants={heroItemVariants}
                className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
              >
                Find your team.{' '}
                <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                  Ship real projects.
                </span>
              </motion.h1>

              <motion.p
                variants={heroItemVariants}
                className="mt-4 text-base text-slate-300 sm:text-lg leading-relaxed"
              >
                Discover high-impact student engineering builds, pitch your stack to
                project leads, and ship software &amp; hardware from campus to production.
              </motion.p>

              {/* One-Click Demo Login Buttons + Post CTA */}
              <motion.div
                variants={heroItemVariants}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={authActionLoading}
                  onClick={() => handleDemoLogin('creator')}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {demoLoadingRole === 'creator' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Rocket className="h-4 w-4" />
                  )}
                  <span>One-Click Demo Creator Login</span>
                  <span className="rounded-md bg-indigo-500/40 border border-indigo-400/30 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-indigo-100">
                    Lead
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={authActionLoading}
                  onClick={() => handleDemoLogin('student')}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {demoLoadingRole === 'student' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                  <span>One-Click Demo Student Login</span>
                  <span className="rounded-md bg-cyan-500/20 border border-cyan-400/30 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-cyan-100">
                    Builder
                  </span>
                </motion.button>

                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/create"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-slate-500 hover:bg-slate-800"
                  >
                    <Plus className="h-4 w-4 text-emerald-400" />
                    Post a Project
                  </Link>
                </motion.div>
              </motion.div>

              {user && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-200"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Signed in as <strong className="text-white">{user.name}</strong> (
                  <span className="font-mono">{user.email}</span>)
                </motion.div>
              )}

              {/* Floating Glassmorphic "How BuildCrew Works" 3-Step Workflow Pill Bar */}
              <motion.div
                variants={heroItemVariants}
                className="mt-7 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800/90 bg-slate-900/65 p-2 backdrop-blur-md shadow-xl shadow-slate-950/60 transition-all hover:border-indigo-500/40 hover:shadow-indigo-950/40"
              >
                <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  How BuildCrew Works
                </span>
                {WORKFLOW_STEPS.map((step, idx) => (
                  <div key={step.num} className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/90 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-200">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500/20 font-mono text-[10px] font-bold text-indigo-300">
                        {step.num}
                      </span>
                      {step.label}
                    </span>
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-slate-600 sm:block" />
                    )}
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Animated Live Platform Metrics Bar */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="grid grid-cols-3 gap-3 sm:gap-4 lg:w-[420px] shrink-0"
            >
              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-4 backdrop-blur-md transition-colors hover:border-indigo-500/40">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <FolderKanban className="h-3.5 w-3.5 text-indigo-400" />
                  Active
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  <AnimatedCounter value={stats.activeProjects} loading={loading} />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Active Projects</p>
              </div>

              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-4 backdrop-blur-md transition-colors hover:border-cyan-500/40">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Briefcase className="h-3.5 w-3.5 text-cyan-400" />
                  Open
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  <AnimatedCounter value={stats.openRoles} loading={loading} />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Open Roles</p>
              </div>

              <div className="rounded-2xl border border-slate-800/90 bg-slate-900/80 p-4 backdrop-blur-md transition-colors hover:border-emerald-500/40">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Users className="h-3.5 w-3.5 text-emerald-400" />
                  Builders
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  <AnimatedCounter value={stats.studentBuilders} loading={loading} />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Active Builders</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Filter Bar & Project Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/65 p-4 sm:p-5 backdrop-blur-md">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by project title, problem, category, or skill..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950 py-2.5 pl-10 pr-9 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Fluid layoutId Status Filter Tabs */}
            <div className="relative inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              {STATUS_FILTERS.map((status) => {
                const active = selectedStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSelectedStatus(status)}
                    className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="explore-status-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-indigo-600 shadow-sm shadow-indigo-500/30"
                      />
                    )}
                    <span className="relative z-10">{status}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clickable Skill Filter Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 mr-1">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Skills:
            </span>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setSelectedSkill('')}
              className={`rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                selectedSkill === ''
                  ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'border border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              All
            </motion.button>
            {SKILL_FILTERS.map((skill) => {
              const active = selectedSkill.toLowerCase() === skill.toLowerCase();
              return (
                <motion.button
                  key={skill}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedSkill(active ? '' : skill)}
                  className={`rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                    active
                      ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                      : 'border border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {skill}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Results Bar */}
        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-400">
            {loading
              ? 'Loading student projects...'
              : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} available`}
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Loading Shimmer / Error / Empty / Layout Grid */}
        {loading ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-[340px] rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5"
              >
                <div className="flex justify-between">
                  <div className="skeleton-shimmer h-5 w-24 rounded-md" />
                  <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                </div>
                <div className="skeleton-shimmer mt-4 h-6 w-3/4 rounded" />
                <div className="skeleton-shimmer mt-3 h-4 w-full rounded" />
                <div className="skeleton-shimmer mt-2 h-4 w-5/6 rounded" />
                <div className="mt-5 flex gap-2">
                  <div className="skeleton-shimmer h-5 w-14 rounded" />
                  <div className="skeleton-shimmer h-5 w-14 rounded" />
                  <div className="skeleton-shimmer h-5 w-14 rounded" />
                </div>
                <div className="skeleton-shimmer mt-6 h-14 w-full rounded-xl" />
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="skeleton-shimmer h-8 rounded-lg" />
                  <div className="skeleton-shimmer h-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : fetchError ? (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/5 px-6 py-14 text-center">
            <p className="text-base font-semibold text-white">
              Could not reach the BuildCrew API
            </p>
            <p className="mt-1.5 text-sm text-slate-400">{fetchError}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={fetchProjects}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </button>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDemoData}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4 text-cyan-400" />
                )}
                Seed Demo Data
              </button>
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
            <p className="text-base font-semibold text-white">
              {hasActiveFilters ? 'No matching projects found' : 'No projects in database yet'}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {hasActiveFilters
                ? 'Try clearing your search or selecting another skill filter.'
                : 'Populate the demo engineering projects with one click.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeedDemoData}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4" />
                  )}
                  Populate Demo Projects
                </button>
              )}
            </div>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {projects.map((project, index) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  index={index}
                  onQuickPreview={setPreviewProject}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Quick Preview Modal */}
      <QuickPreviewModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
      />
    </div>
  );
}
