'use client';

import { useState, useEffect, useRef } from 'react';
import { X, ExternalLink, FileText, Image as ImageIcon, Copy, Check, Terminal, GitBranch } from 'lucide-react';
import { parseGitHubUrl } from '@/lib/githubReadme';
import MarkdownViewer from '@/components/MarkdownViewer';

interface LightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  title: string;
  subtitle?: string;
  description?: string;
  tags?: string[];
  proofUrl?: string;
  readmeContent?: string;
  githubRepo?: string;
}

export default function LightboxModal({
  isOpen,
  onClose,
  imageSrc,
  title,
  subtitle,
  description,
  tags,
  proofUrl,
  readmeContent: initialReadme,
  githubRepo: initialRepo
}: LightboxModalProps) {
  const isManualPhoto = Boolean(imageSrc && !imageSrc.startsWith('data:image/svg+xml'));
  const githubInfo = parseGitHubUrl(proofUrl || '') || (initialRepo ? parseGitHubUrl(`github.com/${initialRepo}`) : null);
  const hasReadme = Boolean(initialReadme || githubInfo);

  const [activeTab, setActiveTab] = useState<'preview' | 'readme'>(
    isManualPhoto ? 'preview' : (hasReadme ? 'readme' : 'preview')
  );
  const [readmeText, setReadmeText] = useState<string>(initialReadme || '');
  const [loadingReadme, setLoadingReadme] = useState<boolean>(false);
  const [copiedReadme, setCopiedReadme] = useState<boolean>(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(isManualPhoto ? 'preview' : (hasReadme ? 'readme' : 'preview'));
      setReadmeText(initialReadme || '');
      previousFocusRef.current = document.activeElement as HTMLElement | null;
    }
  }, [isOpen, initialReadme, isManualPhoto, hasReadme]);

  // Escape key handler + focus trap inside dialog (R-32)
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
      return;
    }

    document.body.style.overflow = 'hidden';

    const modal = dialogRef.current;
    const focusTimer = setTimeout(() => {
      if (!modal) return;
      const focusable = modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modal) {
        const focusable = Array.from(
          modal.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && activeTab === 'readme' && !readmeText && githubInfo) {
      let isSubscribed = true;
      setLoadingReadme(true);

      const fetchReadme = async () => {
        try {
          const apiRes = await fetch(
            `/api/github-readme?url=${encodeURIComponent(`https://github.com/${githubInfo.owner}/${githubInfo.repo}`)}`
          );
          if (apiRes.ok) {
            const json = await apiRes.json();
            if (json.success && json.data.readme && isSubscribed) {
              setReadmeText(json.data.readme);
              setLoadingReadme(false);
              return;
            }
          }

          for (const branch of ['main', 'master', 'HEAD', 'dev']) {
            try {
              const rawRes = await fetch(
                `https://raw.githubusercontent.com/${githubInfo.owner}/${githubInfo.repo}/${branch}/README.md`
              );
              if (rawRes.ok) {
                const text = await rawRes.text();
                if (isSubscribed) {
                  setReadmeText(text);
                  setLoadingReadme(false);
                  return;
                }
              }
            } catch {
              continue;
            }
          }

          if (isSubscribed) {
            setReadmeText('# Repository Info\n\nNo README.md was found on the default branch of this repository.');
          }
        } catch {
          if (isSubscribed) {
            setReadmeText('# Unable to Load README\n\nVerify that the repository is public and your network connection is active.');
          }
        } finally {
          if (isSubscribed) setLoadingReadme(false);
        }
      };

      fetchReadme();
      return () => {
        isSubscribed = false;
      };
    }
  }, [isOpen, activeTab, readmeText, githubInfo]);

  const handleCopyReadme = () => {
    if (typeof navigator !== 'undefined' && readmeText) {
      navigator.clipboard.writeText(readmeText);
      setCopiedReadme(true);
      setTimeout(() => setCopiedReadme(false), 2000);
    }
  };

  if (!isOpen) return null;

  const repoDirectUrl = githubInfo
    ? `https://github.com/${githubInfo.owner}/${githubInfo.repo}`
    : proofUrl || '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm p-2 sm:p-4 md:p-6 flex items-center justify-center animate-fade-in"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 md:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
          <div className="min-w-0 pr-3 sm:pr-4">
            <h2
              id="lightbox-modal-title"
              className="text-sm sm:text-base md:text-lg font-bold text-slate-900 dark:text-slate-100 truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-mono mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isManualPhoto && hasReadme && (
              <div
                role="tablist"
                aria-label="Proof view mode"
                className="flex items-center bg-slate-200 dark:bg-slate-900 border border-slate-400 dark:border-slate-700 rounded-lg p-0.5 font-mono text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-photo-proof"
                  aria-selected={activeTab === 'preview'}
                  onClick={() => setActiveTab('preview')}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'preview'
                      ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Photo Proof</span>
                  <span className="sm:hidden">Photo</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-scroll-readme"
                  aria-selected={activeTab === 'readme'}
                  onClick={() => setActiveTab('readme')}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md transition-colors ${
                    activeTab === 'readme'
                      ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Scroll README</span>
                  <span className="sm:hidden">README</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 border border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Display Region */}
        {activeTab === 'preview' && isManualPhoto ? (
          <div
            role="tabpanel"
            aria-labelledby="tab-photo-proof"
            className="relative flex-1 bg-slate-950 min-h-[300px] sm:min-h-[440px] flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto"
          >
            <img
              src={imageSrc}
              alt={title}
              className="max-h-[66vh] max-w-full object-contain rounded-xl border border-slate-800"
            />
          </div>
        ) : (
          <div
            role="tabpanel"
            aria-labelledby="tab-scroll-readme"
            className="relative flex-1 bg-[#0d1117] min-h-[320px] sm:min-h-[440px] max-h-[72vh] overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 border-b border-slate-800 text-xs font-mono shrink-0">
              <div className="flex items-center gap-2 text-slate-200">
                <Terminal className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="font-bold text-white truncate max-w-[200px] sm:max-w-none">
                  {githubInfo ? `${githubInfo.owner} / ${githubInfo.repo}` : title}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[11px] bg-slate-800 text-slate-200 border border-slate-600 flex items-center gap-1">
                  <GitBranch className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                  <span>main</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {readmeText && (
                  <button
                    type="button"
                    onClick={handleCopyReadme}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs flex items-center gap-1.5 transition-colors"
                    title="Copy raw README markdown"
                  >
                    {copiedReadme ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedReadme ? 'Copied!' : 'Copy Markdown'}</span>
                  </button>
                )}

                {repoDirectUrl && (
                  <a
                    href={repoDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Open on GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            {loadingReadme ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-slate-300 space-y-3">
                <div className="w-7 h-7 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                <p className="font-mono text-xs">Fetching README from GitHub...</p>
              </div>
            ) : (
              <div className="flex-1">
                <MarkdownViewer
                  content={readmeText}
                  repoUrl={repoDirectUrl}
                  githubRepo={githubInfo ? `${githubInfo.owner}/${githubInfo.repo}` : undefined}
                  branch="main"
                />
              </div>
            )}
          </div>
        )}

        {/* Modal Footer */}
        {(description || (tags && tags.length > 0) || proofUrl) && (
          <div className="p-3.5 sm:p-4 md:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2.5 shrink-0">
            {description && (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans line-clamp-2 sm:line-clamp-none">
                {description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              {tags && tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[11px] font-mono bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded border border-slate-300 dark:border-slate-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {proofUrl && (
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline ml-auto"
                >
                  <span>View Source Repository</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
