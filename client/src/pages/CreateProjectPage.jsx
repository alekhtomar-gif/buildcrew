import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FolderPlus, Loader2 } from 'lucide-react';
import api, { getApiErrorMessage } from '../api/axios';

const CATEGORY_OPTIONS = [
  'Software',
  'AI / ML & Hardware',
  'Mobile & IoT',
  'Developer Tools',
  'Energy & IoT',
  'EdTech SaaS',
  'Robotics & Systems',
  'Campus Marketplace',
];

export default function CreateProjectPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'Software',
    description: '',
    requiredSkillsInput: '',
    teamSize: '4',
    deadline: '',
    status: 'Open',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const parsedSkills = useMemo(
    () =>
      form.requiredSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [form.requiredSkillsInput]
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Project title is required';
    }
    if (!form.description.trim()) {
      nextErrors.description = 'Project description is required';
    }
    const size = Number(form.teamSize);
    if (!Number.isInteger(size) || size < 1 || size > 50) {
      nextErrors.teamSize = 'Team size must be a whole number between 1 and 50';
    }
    if (form.deadline) {
      const parsedDate = new Date(form.deadline);
      if (Number.isNaN(parsedDate.getTime())) {
        nextErrors.deadline = 'Please select a valid deadline date';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        requiredSkills: parsedSkills,
        teamSize: Number(form.teamSize),
        status: form.status,
      };
      if (form.deadline) {
        payload.deadline = new Date(form.deadline).toISOString();
      }

      const { data } = await api.post('/projects', payload);
      toast.success('Project published to BuildCrew!');
      navigate(`/projects/${data.project._id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to create project'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Launch a New Project</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Describe what you&apos;re building and recruit the skills you need to ship.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="proj-title" className="block text-sm font-medium text-slate-300">
                Project Title *
              </label>
              <input
                id="proj-title"
                type="text"
                value={form.title}
                onChange={handleChange('title')}
                placeholder="e.g., SmartGrid — Campus Solar Telemetry"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="proj-category" className="block text-sm font-medium text-slate-300">
                Category
              </label>
              <select
                id="proj-category"
                value={form.category}
                onChange={handleChange('category')}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-sm font-medium text-slate-300">
              Scope &amp; Description *
            </label>
            <textarea
              id="proj-desc"
              rows={5}
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Explain the problem, architecture, milestones, and what teammates will build..."
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-400">{errors.description}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-skills" className="block text-sm font-medium text-slate-300">
              Required Skills (comma-separated)
            </label>
            <input
              id="proj-skills"
              type="text"
              value={form.requiredSkillsInput}
              onChange={handleChange('requiredSkillsInput')}
              placeholder="React, Node.js, Python, AI/ML, IoT, UI/UX"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {parsedSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedSkills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="proj-team-size" className="block text-sm font-medium text-slate-300">
                Team Size *
              </label>
              <input
                id="proj-team-size"
                type="number"
                min="1"
                max="50"
                value={form.teamSize}
                onChange={handleChange('teamSize')}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.teamSize && (
                <p className="mt-1 text-xs text-rose-400">{errors.teamSize}</p>
              )}
            </div>

            <div>
              <label htmlFor="proj-deadline" className="block text-sm font-medium text-slate-300">
                Target Deadline
              </label>
              <input
                id="proj-deadline"
                type="date"
                value={form.deadline}
                onChange={handleChange('deadline')}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-rose-400">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label htmlFor="proj-status" className="block text-sm font-medium text-slate-300">
                Initial Status
              </label>
              <select
                id="proj-status"
                value={form.status}
                onChange={handleChange('status')}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderPlus className="h-4 w-4" />
            )}
            Publish Project
          </button>
        </form>
      </div>
    </div>
  );
}
