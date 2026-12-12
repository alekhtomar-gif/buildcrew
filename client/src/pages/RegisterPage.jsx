import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, authActionLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    skillsInput: '',
    githubUrl: '',
    bio: '',
  });
  const [errors, setErrors] = useState({});

  const parsedSkills = useMemo(
    () =>
      form.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [form.skillsInput]
  );

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required';
    }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = 'Valid email address is required';
    }
    if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (
      form.githubUrl.trim() &&
      !/^https?:\/\/.+/i.test(form.githubUrl.trim())
    ) {
      nextErrors.githubUrl = 'GitHub URL must start with http:// or https://';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department.trim(),
        skills: parsedSkills,
        githubUrl: form.githubUrl.trim(),
        bio: form.bio.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch {
      // Error toast handled in AuthContext
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-12">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Create your BuildCrew profile</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Showcase your stack, join student engineering teams, or launch your own idea.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-300">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Maya Lin"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-300">
                College Email *
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="maya@college.edu"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-300">
                Password *
              </label>
              <input
                id="reg-password"
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Min 6 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-department" className="block text-sm font-medium text-slate-300">
                Department
              </label>
              <input
                id="reg-department"
                type="text"
                value={form.department}
                onChange={handleChange('department')}
                placeholder="Computer Science & Engineering"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-skills" className="block text-sm font-medium text-slate-300">
              Skills (comma-separated)
            </label>
            <input
              id="reg-skills"
              type="text"
              value={form.skillsInput}
              onChange={handleChange('skillsInput')}
              placeholder="React, Node.js, Python, Docker, UI/UX"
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

          <div>
            <label htmlFor="reg-github" className="block text-sm font-medium text-slate-300">
              GitHub URL
            </label>
            <input
              id="reg-github"
              type="url"
              value={form.githubUrl}
              onChange={handleChange('githubUrl')}
              placeholder="https://github.com/username"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {errors.githubUrl && (
              <p className="mt-1 text-xs text-rose-400">{errors.githubUrl}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-bio" className="block text-sm font-medium text-slate-300">
              Short Bio
            </label>
            <textarea
              id="reg-bio"
              rows={3}
              value={form.bio}
              onChange={handleChange('bio')}
              placeholder="Tell teammates what you love building..."
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={authActionLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {authActionLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-400 hover:text-indigo-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
