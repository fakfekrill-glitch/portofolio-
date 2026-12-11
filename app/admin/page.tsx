'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Shield,
  Key,
  User,
  Award,
  FolderGit2,
  Lock,
  LogOut,
  Upload,
  Trash2,
  Save,
  CheckCircle,
  AlertTriangle,
  ArrowLeft,
  Download,
  RotateCcw,
  Eye,
  EyeOff,
  Layers,
  Link2
} from 'lucide-react';
import { usePortfolioData } from '@/lib/portfolioStore';
import { sha256, DEFAULT_ADMIN_HASH, validateAndReadImageFile, sanitizeString } from '@/lib/security';
import { CertificateItem, ProjectProofItem } from '@/lib/types';
import { parseGitHubUrl, extractReadmeSummary } from '@/lib/githubReadme';
import ScrollableReadmeWindow from '@/components/ScrollableReadmeWindow';

const AUTH_STORAGE_KEY = 'dalu_admin_session';
const PASSKEY_HASH_KEY = 'dalu_admin_passkey_hash';
const LOCKOUT_KEY = 'dalu_admin_lockout';
const ATTEMPTS_KEY = 'dalu_admin_attempts';

export default function AdminPage() {
  const {
    data,
    updateProfile,
    addCertificate,
    updateCertificate,
    deleteCertificate,
    addProject,
    updateProject,
    deleteProject,
    resetToDefaults,
    exportData,
    importData
  } = usePortfolioData();

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(AUTH_STORAGE_KEY) === 'authenticated';
  });

  const [lockoutSeconds, setLockoutSeconds] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const lockoutUntil = parseInt(localStorage.getItem(LOCKOUT_KEY) || '0', 10);
    const now = Date.now();
    return lockoutUntil > now ? Math.ceil((lockoutUntil - now) / 1000) : 0;
  });

  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'profile' | 'certificates' | 'projects' | 'security'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState(data.profile);
  const [avatarPreview, setAvatarPreview] = useState(data.profile.photoPath);

  const [certForm, setCertForm] = useState<Omit<CertificateItem, 'id'>>({
    title: '',
    issuer: '',
    date: '2026',
    image: '',
    description: '',
    credentialUrl: ''
  });
  const [certImagePreview, setCertImagePreview] = useState<string>('');
  const [editingCertId, setEditingCertId] = useState<string | null>(null);

  const [projectForm, setProjectForm] = useState<Omit<ProjectProofItem, 'id'>>({
    title: '',
    category: 'Android Kernel',
    version: 'Linux 4.14.x',
    date: '2026',
    description: '',
    image: '',
    tags: ['POCO X3 Pro', 'sm8150'],
    proofUrl: '',
    githubRepo: '',
    readmeContent: ''
  });
  const [tagsInput, setTagsInput] = useState('POCO X3 Pro, sm8150, Kernel');
  const [projectImagePreview, setProjectImagePreview] = useState<string>('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [fetchingGithub, setFetchingGithub] = useState<boolean>(false);

  const [newPasskey, setNewPasskey] = useState('');
  const [confirmPasskey, setConfirmPasskey] = useState('');
  const [passkeyNotice, setPasskeyNotice] = useState('');

  const jsonImportRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          localStorage.removeItem(LOCKOUT_KEY);
          localStorage.removeItem(ATTEMPTS_KEY);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setAuthError('');
    const inputClean = pinInput.trim();
    if (!inputClean) return;

    const isDefaultMatch =
      inputClean === 'vayu860-kernel' ||
      inputClean.toLowerCase() === 'vayu860-kernel' ||
      inputClean === 'NETRUNNER2077' ||
      inputClean.toLowerCase() === 'netrunner2077';

    const customHash = localStorage.getItem(PASSKEY_HASH_KEY);
    const hashedInput = await sha256(inputClean);

    const isMatch = customHash
      ? hashedInput === customHash
      : (isDefaultMatch || hashedInput === DEFAULT_ADMIN_HASH);

    if (isMatch) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, 'authenticated');
      localStorage.removeItem(ATTEMPTS_KEY);
      localStorage.removeItem(LOCKOUT_KEY);
      setLockoutSeconds(0);
      setIsAuthenticated(true);
      setPinInput('');
      showToast('Authentication succeeded. Welcome to the Admin Dashboard.');
    } else {
      const attempts = parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0', 10) + 1;
      localStorage.setItem(ATTEMPTS_KEY, attempts.toString());

      if (attempts >= 5) {
        const lockoutTime = Date.now() + 5 * 60 * 1000;
        localStorage.setItem(LOCKOUT_KEY, lockoutTime.toString());
        setLockoutSeconds(300);
        setAuthError('Too many failed attempts. Access is locked for 5 minutes.');
      } else {
        setAuthError(`Incorrect passphrase. Remaining attempts: ${5 - attempts}`);
      }
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
    showToast('Session closed.');
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const res = await validateAndReadImageFile(file, 4);
    if (!res.valid || !res.dataUrl) {
      alert(res.error || 'Failed to read avatar image');
      return;
    }
    setAvatarPreview(res.dataUrl);
    setProfileForm({ ...profileForm, photoPath: res.dataUrl });
    showToast('Profile photo ready to save.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profileForm,
      fullName: sanitizeString(profileForm.fullName),
      title: sanitizeString(profileForm.title),
      device: sanitizeString(profileForm.device),
      soc: sanitizeString(profileForm.soc),
      kernelVersion: sanitizeString(profileForm.kernelVersion),
      bio: sanitizeString(profileForm.bio, 2000),
      email: sanitizeString(profileForm.email, 100),
      location: sanitizeString(profileForm.location, 100),
    });
    showToast('Developer profile updated.');
  };

  const handleCertImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const res = await validateAndReadImageFile(file, 5);
    if (!res.valid || !res.dataUrl) {
      alert(res.error || 'Failed to process certificate image');
      return;
    }
    setCertImagePreview(res.dataUrl);
    setCertForm({ ...certForm, image: res.dataUrl });
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title || !certForm.image) {
      alert('Certificate title and image file are required.');
      return;
    }

    if (editingCertId) {
      updateCertificate(editingCertId, {
        ...certForm,
        title: sanitizeString(certForm.title),
        issuer: sanitizeString(certForm.issuer),
        description: sanitizeString(certForm.description || '', 1000)
      });
      showToast('Certificate updated.');
    } else {
      addCertificate({
        ...certForm,
        title: sanitizeString(certForm.title),
        issuer: sanitizeString(certForm.issuer),
        description: sanitizeString(certForm.description || '', 1000)
      });
      showToast('New certificate added.');
    }

    setEditingCertId(null);
    setCertForm({ title: '', issuer: '', date: '2026', image: '', description: '', credentialUrl: '' });
    setCertImagePreview('');
  };

  const handleEditCert = (cert: CertificateItem) => {
    setEditingCertId(cert.id);
    setCertForm({
      title: cert.title,
      issuer: cert.issuer,
      date: cert.date,
      image: cert.image,
      description: cert.description || '',
      credentialUrl: cert.credentialUrl || ''
    });
    setCertImagePreview(cert.image);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleProjectImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const res = await validateAndReadImageFile(file, 5);
    if (!res.valid || !res.dataUrl) {
      alert(res.error || 'Failed to read project proof image');
      return;
    }
    setProjectImagePreview(res.dataUrl);
    setProjectForm({ ...projectForm, image: res.dataUrl });
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title) {
      alert('Project title is required.');
      return;
    }
    if (!projectForm.image && !projectForm.readmeContent && !projectForm.proofUrl) {
      alert('Upload a proof image or connect a GitHub repository README.');
      return;
    }

    const tagsArray = tagsInput
      .split(',')
      .map((t) => sanitizeString(t.trim()))
      .filter(Boolean);

    if (editingProjectId) {
      updateProject(editingProjectId, {
        ...projectForm,
        title: sanitizeString(projectForm.title),
        version: sanitizeString(projectForm.version),
        description: sanitizeString(projectForm.description, 1500),
        tags: tagsArray
      });
      showToast('Project documentation updated.');
    } else {
      addProject({
        ...projectForm,
        title: sanitizeString(projectForm.title),
        version: sanitizeString(projectForm.version),
        description: sanitizeString(projectForm.description, 1500),
        tags: tagsArray
      });
      showToast('New project proof added.');
    }

    setEditingProjectId(null);
    setProjectForm({
      title: '',
      category: 'Android Kernel',
      version: 'Linux 4.14.x',
      date: '2026',
      description: '',
      image: '',
      tags: ['POCO X3 Pro', 'sm8150'],
      proofUrl: '',
      githubRepo: '',
      readmeContent: ''
    });
    setTagsInput('POCO X3 Pro, sm8150');
    setProjectImagePreview('');
  };

  const handleEditProject = (proj: ProjectProofItem) => {
    setEditingProjectId(proj.id);
    setProjectForm({
      title: proj.title,
      category: proj.category,
      version: proj.version,
      date: proj.date,
      description: proj.description,
      image: proj.image,
      tags: proj.tags,
      proofUrl: proj.proofUrl || '',
      githubRepo: proj.githubRepo || '',
      readmeContent: proj.readmeContent || ''
    });
    setTagsInput(proj.tags.join(', '));
    setProjectImagePreview(proj.image);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleFetchGitHubReadme = async () => {
    if (!projectForm.proofUrl) {
      alert('Enter a GitHub repository URL first.');
      return;
    }

    const parsed = parseGitHubUrl(projectForm.proofUrl);
    if (!parsed) {
      alert('Invalid GitHub URL format. Example: https://github.com/fakfekrill-glitch/portofolio-');
      return;
    }

    setFetchingGithub(true);

    const initialTitle =
      projectForm.title.trim() !== ''
        ? projectForm.title
        : parsed.repo.replace(/[-_]/g, ' ').toUpperCase();

    const initialDesc =
      projectForm.description.trim() !== ''
        ? projectForm.description
        : `GitHub repository ${parsed.owner}/${parsed.repo} for POCO X3 Pro kernel development.`;

    try {
      const res = await fetch(`/api/github-readme?url=${encodeURIComponent(projectForm.proofUrl)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const repoData = json.data;
          const { title: readmeTitle, summary: readmeSummary } = extractReadmeSummary(repoData.readme || '');

          const newTitle =
            projectForm.title.trim() === ''
              ? readmeTitle || initialTitle
              : projectForm.title;

          const newDesc =
            projectForm.description.trim() === ''
              ? repoData.description || readmeSummary || initialDesc
              : projectForm.description;

          const existingTags = tagsInput
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
          const combinedTags = Array.from(
            new Set([...existingTags, repoData.language, ...(repoData.topics || []), 'POCO X3 Pro', 'sm8150'])
          ).filter(Boolean);

          setTagsInput(combinedTags.join(', '));

          setProjectForm((prev) => ({
            ...prev,
            title: newTitle,
            description: newDesc,
            githubRepo: repoData.fullName,
            readmeContent: repoData.readme || ''
          }));

          showToast(`Connected live README for ${repoData.fullName}.`);
          setFetchingGithub(false);
          return;
        }
      }

      for (const branch of ['main', 'master', 'HEAD', 'dev', 'develop']) {
        try {
          const rawRes = await fetch(
            `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${branch}/README.md`
          );
          if (rawRes.ok) {
            const rawText = await rawRes.text();
            const { title: readmeTitle, summary: readmeSummary } = extractReadmeSummary(rawText);

            const resolvedTitle = projectForm.title.trim() || readmeTitle || initialTitle;
            const resolvedDesc = projectForm.description.trim() || readmeSummary || initialDesc;

            setProjectForm((prev) => ({
              ...prev,
              title: resolvedTitle,
              description: resolvedDesc,
              githubRepo: `${parsed.owner}/${parsed.repo}`,
              readmeContent: rawText
            }));

            showToast(`Loaded README directly from GitHub (${branch}).`);
            setFetchingGithub(false);
            return;
          }
        } catch {
          continue;
        }
      }

      showToast('No README.md found on the default branch. Fill in fields manually.');
    } catch {
      showToast('Failed to reach GitHub. Try again or upload proof manually.');
    } finally {
      setFetchingGithub(false);
    }
  };

  const handleChangePasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPasskey.length < 6) {
      setPasskeyNotice('Passphrase must be at least 6 characters.');
      return;
    }
    if (newPasskey !== confirmPasskey) {
      setPasskeyNotice('Passphrase confirmation does not match.');
      return;
    }
    const newHash = await sha256(newPasskey);
    localStorage.setItem(PASSKEY_HASH_KEY, newHash);
    setNewPasskey('');
    setConfirmPasskey('');
    setPasskeyNotice('Passphrase updated.');
    showToast('Admin master passphrase updated.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const ok = importData(parsed);
        if (ok) {
          showToast('Portfolio data restored from JSON backup.');
        } else {
          alert('Invalid JSON backup format.');
        }
      } catch {
        alert('Unable to parse JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ==========================================
  // VIEW 1: SECURITY GATE (LOGIN SCREEN)
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 pt-24 transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl p-6 sm:p-8 shadow-xl relative">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-700/30 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Shield className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">
              ADMIN CONTROL DECK
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">
              PeterMandi · POCO X3 Pro Portfolio Management
            </p>
          </div>

          {lockoutSeconds > 0 ? (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-700/40 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-xs font-mono text-center space-y-2 mb-4">
              <div className="flex items-center justify-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-700 dark:text-rose-400" aria-hidden="true" />
                <span>SECURITY LOCKOUT ACTIVE</span>
              </div>
              <p>Too many failed sign-in attempts.</p>
              <p className="text-slate-950 dark:text-white text-sm font-bold tabular-nums">
                Locked for: {lockoutSeconds} seconds
              </p>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(LOCKOUT_KEY);
                  localStorage.removeItem(ATTEMPTS_KEY);
                  setLockoutSeconds(0);
                  setAuthError('');
                }}
                className="mt-2 px-3 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-mono transition-colors min-h-[40px]"
              >
                Clear Lockout Now
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-passphrase" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Master Security Passphrase
                </label>
                <div className="relative">
                  <input
                    id="admin-passphrase"
                    type={showPin ? 'text' : 'password'}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter passphrase..."
                    required
                    autoFocus
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-xl px-4 py-2.5 pr-12 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    aria-label={showPin ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white min-w-[36px] min-h-[36px] flex items-center justify-center"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {authError && (
                <p role="alert" className="text-xs font-mono text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-lg border border-rose-700/40 dark:border-rose-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors flex items-center justify-center gap-2 min-h-[46px]"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Authenticate &amp; Open Dashboard</span>
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors py-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Portfolio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: AUTHENTICATED DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pt-20 sm:pt-24 pb-20 transition-colors">
      {/* Live Status Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-emerald-700 dark:bg-emerald-500 text-white dark:text-slate-950 px-4 py-3 rounded-xl shadow-2xl font-mono text-xs font-bold flex items-center gap-2"
        >
          <CheckCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Control Subheader (positioned cleanly beneath fixed Navbar) */}
      <div className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-700/30 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-mono font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                  KERNEL ADMIN DECK
                </h1>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-500/40">
                  Authenticated
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono hidden sm:block">
                PeterMandi · POCO X3 Pro (vayu / bhima) · {data.profile.fullName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-100 transition-colors flex items-center gap-1.5 min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View Portfolio</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-lg text-xs font-mono font-bold bg-rose-700 hover:bg-rose-800 text-white transition-colors flex items-center gap-1.5 shadow-sm min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 font-mono">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400">Target Device</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">POCO X3 Pro</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400">SoC Platform</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">Snapdragon 860</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400">Certificates</p>
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">{data.certificates.length}</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400">Project Proofs</p>
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">{data.projects.length}</p>
          </div>
        </div>

        {/* Accessible ARIA Tab Navigation */}
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="flex border-b border-slate-300 dark:border-slate-800 mb-6 overflow-x-auto no-scrollbar gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-mono text-xs whitespace-nowrap transition-colors min-h-[44px] ${
              activeTab === 'profile'
                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400 font-bold bg-white dark:bg-slate-900/60'
                : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>Profile &amp; Kernel</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'certificates'}
            onClick={() => setActiveTab('certificates')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-mono text-xs whitespace-nowrap transition-colors min-h-[44px] ${
              activeTab === 'certificates'
                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400 font-bold bg-white dark:bg-slate-900/60'
                : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>Certificates ({data.certificates.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-mono text-xs whitespace-nowrap transition-colors min-h-[44px] ${
              activeTab === 'projects'
                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400 font-bold bg-white dark:bg-slate-900/60'
                : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <FolderGit2 className="w-4 h-4" aria-hidden="true" />
            <span>Project Proofs ({data.projects.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'security'}
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 font-mono text-xs whitespace-nowrap transition-colors min-h-[44px] ${
              activeTab === 'security'
                ? 'border-emerald-700 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400 font-bold bg-white dark:bg-slate-900/60'
                : 'border-transparent text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Key className="w-4 h-4" aria-hidden="true" />
            <span>Backup &amp; Security</span>
          </button>
        </div>

        {/* TAB 1: PROFILE & KERNEL */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Identity &amp; Kernel Specs</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-fullname" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                  <input
                    id="prof-fullname"
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-title" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Role / Headline</label>
                  <input
                    id="prof-title"
                    type="text"
                    value={profileForm.title}
                    onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-device" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Primary Device</label>
                  <input
                    id="prof-device"
                    type="text"
                    value={profileForm.device}
                    onChange={(e) => setProfileForm({ ...profileForm, device: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-soc" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Chipset / SoC</label>
                  <input
                    id="prof-soc"
                    type="text"
                    value={profileForm.soc}
                    onChange={(e) => setProfileForm({ ...profileForm, soc: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-kernel" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Kernel Version</label>
                  <input
                    id="prof-kernel"
                    type="text"
                    value={profileForm.kernelVersion}
                    onChange={(e) => setProfileForm({ ...profileForm, kernelVersion: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Contact Email</label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-bio" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  About Summary
                </label>
                <textarea
                  id="prof-bio"
                  rows={4}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg p-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-sans"
                />
              </div>

              <div className="pt-2">
                <p className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Profile Photo Upload
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 shrink-0 flex items-center justify-center p-1">
                    <img
                      src={avatarPreview}
                      alt="Profile avatar preview"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex-1">
                    <label
                      htmlFor="avatar-file-input"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-500 dark:border-slate-600 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 min-h-[44px]"
                    >
                      <Upload className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      <span>Choose Image File</span>
                      <input
                        id="avatar-file-input"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-1.5">
                      Maximum 4MB. Supported formats: JPG, PNG, WEBP.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Social &amp; Discord Presence IDs</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-discord" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Discord User ID</label>
                  <input
                    id="prof-discord"
                    type="text"
                    value={profileForm.discordId}
                    onChange={(e) => setProfileForm({ ...profileForm, discordId: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-github" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">GitHub Username</label>
                  <input
                    id="prof-github"
                    type="text"
                    value={profileForm.github}
                    onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-ig" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Instagram Handle</label>
                  <input
                    id="prof-ig"
                    type="text"
                    value={profileForm.instagram}
                    onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="prof-steam" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Steam Profile URL</label>
                  <input
                    id="prof-steam"
                    type="text"
                    value={profileForm.steamUrl}
                    onChange={(e) => setProfileForm({ ...profileForm, steamUrl: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors flex items-center gap-2 shadow-sm min-h-[46px]"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save Profile Changes</span>
            </button>
          </form>
        )}

        {/* TAB 2: CERTIFICATES MANAGER */}
        {activeTab === 'certificates' && (
          <div className="space-y-8">
            <form onSubmit={handleSaveCert} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>{editingCertId ? 'Edit Certificate' : 'Upload New Certificate'}</span>
                </h2>
                {editingCertId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCertId(null);
                      setCertForm({ title: '', issuer: '', date: '2026', image: '', description: '', credentialUrl: '' });
                      setCertImagePreview('');
                    }}
                    className="text-xs font-mono text-slate-600 dark:text-slate-300 hover:underline py-1"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="cert-title" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Certificate Title</label>
                  <input
                    id="cert-title"
                    type="text"
                    value={certForm.title}
                    onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                    placeholder="e.g., Systems & Security Engineering Assessment"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="cert-date" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Issue Year</label>
                  <input
                    id="cert-date"
                    type="text"
                    value={certForm.date}
                    onChange={(e) => setCertForm({ ...certForm, date: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cert-issuer" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Issuing Organization</label>
                  <input
                    id="cert-issuer"
                    type="text"
                    value={certForm.issuer}
                    onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                    placeholder="e.g., National Competency Board"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="cert-url" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Verification URL (Optional)</label>
                  <input
                    id="cert-url"
                    type="url"
                    value={certForm.credentialUrl || ''}
                    onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cert-desc" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Description / Notes</label>
                <textarea
                  id="cert-desc"
                  rows={2}
                  value={certForm.description || ''}
                  onChange={(e) => setCertForm({ ...certForm, description: e.target.value })}
                  placeholder="Summary of skills or topics covered..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg p-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-sans"
                />
              </div>

              <div>
                <p className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Certificate Image File (PNG / JPG / WEBP)
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <label
                    htmlFor="cert-file-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-500 dark:border-slate-600 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 min-h-[44px]"
                  >
                    <Upload className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Upload Certificate Image</span>
                    <input
                      id="cert-file-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleCertImageChange}
                      className="hidden"
                    />
                  </label>
                  {certImagePreview && (
                    <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Image ready to save</span>
                    </div>
                  )}
                </div>

                {certImagePreview && (
                  <div className="mt-3 relative w-48 aspect-[4/3] rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-950">
                    <img
                      src={certImagePreview}
                      alt="Certificate preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors flex items-center gap-2 min-h-[44px]"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{editingCertId ? 'Update Certificate' : 'Save Certificate'}</span>
              </button>
            </form>

            <div className="space-y-4">
              <h3 className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200">
                Installed Certificates ({data.certificates.length})
              </h3>

              {data.certificates.length === 0 ? (
                <div className="p-8 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center text-xs font-mono text-slate-600 dark:text-slate-400">
                  No certificates stored yet. Use the form above to upload your first credential.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden">
                          <img
                            src={cert.image}
                            alt={cert.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-mono bg-slate-950/90 text-slate-200">
                            {cert.date}
                          </div>
                        </div>
                        <div className="p-4">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{cert.title}</h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1 truncate">{cert.issuer}</p>
                          {cert.description && (
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-2 line-clamp-2">{cert.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
                        <button
                          type="button"
                          onClick={() => handleEditCert(cert)}
                          className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline px-2 py-1"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete certificate "${cert.title}"?`)) {
                              deleteCertificate(cert.id);
                              showToast('Certificate removed.');
                            }
                          }}
                          className="text-xs font-mono font-semibold text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-1 px-2 py-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PROJECTS & PROOF MANAGER */}
        {activeTab === 'projects' && (
          <div className="space-y-8">
            <form onSubmit={handleSaveProject} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>{editingProjectId ? 'Edit Project Documentation' : 'Add Project Proof'}</span>
                </h2>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProjectId(null);
                      setProjectForm({
                        title: '',
                        category: 'Android Kernel',
                        version: 'Linux 4.14.x',
                        date: '2026',
                        description: '',
                        image: '',
                        tags: ['POCO X3 Pro', 'sm8150'],
                        proofUrl: '',
                        githubRepo: '',
                        readmeContent: ''
                      });
                      setTagsInput('POCO X3 Pro, sm8150');
                      setProjectImagePreview('');
                    }}
                    className="text-xs font-mono text-slate-600 dark:text-slate-300 hover:underline py-1"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="proj-title" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Project / Module Title</label>
                  <input
                    id="proj-title"
                    type="text"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    placeholder="e.g., ReSukiSU + SuSFS Root Hiding Integration"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="proj-category" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    id="proj-category"
                    value={projectForm.category}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        category: e.target.value as ProjectProofItem['category']
                      })
                    }
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  >
                    <option value="Android Kernel">Android Kernel</option>
                    <option value="Root & SuSFS">Root &amp; SuSFS</option>
                    <option value="Toolchain & LLVM">Toolchain &amp; LLVM</option>
                    <option value="Deployment">Deployment</option>
                    <option value="Hardware & Debugging">Hardware &amp; Debugging</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-version" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Version / Build Tag</label>
                  <input
                    id="proj-version"
                    type="text"
                    value={projectForm.version}
                    onChange={(e) => setProjectForm({ ...projectForm, version: e.target.value })}
                    placeholder="Linux 4.14.356 / Neutron Clang"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="proj-date" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">Year / Date</label>
                  <input
                    id="proj-date"
                    type="text"
                    value={projectForm.date}
                    onChange={(e) => setProjectForm({ ...projectForm, date: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="proj-github-url" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GitHub Repository / Release Link
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="proj-github-url"
                    type="url"
                    value={projectForm.proofUrl || ''}
                    onChange={(e) => setProjectForm({ ...projectForm, proofUrl: e.target.value })}
                    placeholder="https://github.com/fakfekrill-glitch/..."
                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleFetchGitHubReadme}
                    disabled={fetchingGithub}
                    className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-mono font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors disabled:opacity-50 min-h-[44px]"
                    title="Fetch live scrollable README directly from GitHub"
                  >
                    <Link2 className={`w-3.5 h-3.5 ${fetchingGithub ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>{fetchingGithub ? 'Connecting README...' : 'Connect Live README'}</span>
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-1.5">
                  Paste a GitHub repository URL and click Connect Live README to embed its scrollable markdown directly on the project card.
                </p>

                {projectForm.readmeContent && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Live Scrollable README Connected ({projectForm.githubRepo || 'GitHub'})</span>
                      </span>
                      <span className="text-slate-600 dark:text-slate-400 text-xs tabular-nums">
                        {projectForm.readmeContent.split('\n').length} lines
                      </span>
                    </div>
                    <div className="max-w-xl rounded-xl overflow-hidden">
                      <ScrollableReadmeWindow
                        githubRepo={projectForm.githubRepo}
                        proofUrl={projectForm.proofUrl}
                        initialContent={projectForm.readmeContent}
                        maxHeight="max-h-[220px]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="proj-tags" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  id="proj-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="POCO X3 Pro, KernelSU, SuSFS, sm8150"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-mono"
                />
              </div>

              <div>
                <label htmlFor="proj-desc" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Technical Summary &amp; Verification Notes
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Describe patches applied, test conditions, or benchmark results..."
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg p-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 font-sans"
                />
              </div>

              <div>
                <p className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Manual Photo Proof (Optional screenshot of build log, benchmark, or pstore)
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <label
                    htmlFor="proj-file-input"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-500 dark:border-slate-600 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 min-h-[44px]"
                  >
                    <Upload className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Upload Photo Proof</span>
                    <input
                      id="proj-file-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleProjectImageChange}
                      className="hidden"
                    />
                  </label>
                  {projectImagePreview && (
                    <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                      <CheckCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Manual photo ready to save</span>
                    </div>
                  )}
                </div>

                {projectImagePreview ? (
                  <div className="mt-3 relative max-w-sm aspect-video rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-950">
                    <img
                      src={projectImagePreview}
                      alt="Project proof preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <p className="mt-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                    {projectForm.readmeContent
                      ? 'This entry uses a Live Scrollable README. Uploading a manual photo is optional.'
                      : 'No manual photo selected.'}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors flex items-center gap-2 min-h-[44px]"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{editingProjectId ? 'Update Project Proof' : 'Save Project Proof'}</span>
              </button>
            </form>

            <div className="space-y-4">
              <h3 className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200">
                Published Project Proofs ({data.projects.length})
              </h3>

              {data.projects.length === 0 ? (
                <div className="p-8 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center text-xs font-mono text-slate-600 dark:text-slate-400">
                  No project proofs added yet. Connect a GitHub repository or upload a screenshot above.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-video bg-slate-950 overflow-hidden">
                          {proj.image && !proj.image.startsWith('data:image/svg+xml') ? (
                            <img
                              src={proj.image}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ScrollableReadmeWindow
                              githubRepo={proj.githubRepo}
                              proofUrl={proj.proofUrl}
                              initialContent={proj.readmeContent}
                              maxHeight="max-h-[160px]"
                              className="w-full h-full border-0 rounded-none"
                            />
                          )}
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[11px] font-mono bg-slate-950/90 text-emerald-400 border border-emerald-500/40 pointer-events-none">
                            {proj.category}
                          </div>
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-mono bg-slate-950/90 text-slate-200 pointer-events-none">
                            {proj.version}
                          </div>
                        </div>
                        <div className="p-4">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{proj.title}</h4>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                            {proj.description}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-3">
                            {proj.tags.map((t) => (
                              <span
                                key={t}
                                className="px-1.5 py-0.5 text-[11px] font-mono bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded border border-slate-300 dark:border-slate-700"
                              >
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
                        <button
                          type="button"
                          onClick={() => handleEditProject(proj)}
                          className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline px-2 py-1"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete project proof "${proj.title}"?`)) {
                              deleteProject(proj.id);
                              showToast('Project proof removed.');
                            }
                          }}
                          className="text-xs font-mono font-semibold text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-1 px-2 py-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: BACKUP & SECURITY */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Portfolio Backup &amp; Restore (JSON)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-sans leading-relaxed">
                Download your profile details, certificates, and project documentation as a JSON backup, or restore data saved from another browser session.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={exportData}
                  className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs font-bold transition-colors flex items-center gap-2 min-h-[44px]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download JSON Backup</span>
                </button>

                <label
                  htmlFor="json-import-input"
                  className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-500 dark:border-slate-600 text-slate-800 dark:text-slate-100 font-mono text-xs font-bold transition-colors flex items-center gap-2 min-h-[44px]"
                >
                  <Upload className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Restore from JSON File</span>
                  <input
                    id="json-import-input"
                    ref={jsonImportRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <span>Update Admin Master Passphrase</span>
              </h2>

              <form onSubmit={handleChangePasskey} className="space-y-4 max-w-md">
                <div>
                  <label htmlFor="sec-new-pass" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    New Passphrase (minimum 6 characters)
                  </label>
                  <input
                    id="sec-new-pass"
                    type="password"
                    value={newPasskey}
                    onChange={(e) => setNewPasskey(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="sec-confirm-pass" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirm New Passphrase
                  </label>
                  <input
                    id="sec-confirm-pass"
                    type="password"
                    value={confirmPasskey}
                    onChange={(e) => setConfirmPasskey(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3 py-2 text-base sm:text-sm text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                {passkeyNotice && (
                  <p role="status" className="text-xs font-mono text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded border border-amber-700/40 dark:border-amber-700">
                    {passkeyNotice}
                  </p>
                )}

                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-mono text-xs font-bold transition-colors min-h-[44px]"
                >
                  Save New Passphrase
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-rose-700/40 dark:border-rose-900 rounded-xl p-5 sm:p-6 space-y-3">
              <h2 className="font-mono text-sm font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset to Factory Defaults</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-sans leading-relaxed">
                Restore the profile bio, default certificates, and seeded POCO X3 Pro documentation items back to their initial English state.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (confirm('WARNING: Reset all local changes back to the initial portfolio defaults?')) {
                    resetToDefaults();
                    showToast('Portfolio data reset to factory defaults.');
                  }
                }}
                className="px-4 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-mono text-xs font-bold transition-colors min-h-[44px]"
              >
                Reset All Data to Defaults
              </button>
            </div>
          </div>
        )}

        {/* Bottom Action Footer */}
        <div className="mt-12 pt-6 border-t border-slate-300 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
            <span>Active Admin Session · PeterMandi (POCO X3 Pro)</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-400 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1.5 min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold transition-colors flex items-center gap-1.5 min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
