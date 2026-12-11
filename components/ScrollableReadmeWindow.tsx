'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Terminal, GitBranch, Maximize2, ExternalLink, FileText, RefreshCw } from 'lucide-react';
import MarkdownViewer from '@/components/MarkdownViewer';
import { parseGitHubUrl } from '@/lib/githubReadme';

interface ScrollableReadmeWindowProps {
  owner?: string;
  repo?: string;
  proofUrl?: string;
  githubRepo?: string;
  initialContent?: string;
  maxHeight?: string;
  showExpandButton?: boolean;
  onExpand?: () => void;
  className?: string;
}

export default function ScrollableReadmeWindow({
  owner: propOwner,
  repo: propRepo,
  proofUrl,
  githubRepo,
  initialContent = '',
  maxHeight = 'max-h-[220px]',
  showExpandButton = false,
  onExpand,
  className = ''
}: ScrollableReadmeWindowProps) {
  const [content, setContent] = useState<string>(initialContent);
  const [loading, setLoading] = useState<boolean>(!initialContent);
  const [fetchError, setFetchError] = useState<boolean>(false);

  const parsed =
    (propOwner && propRepo ? { owner: propOwner, repo: propRepo } : null) ||
    (githubRepo ? parseGitHubUrl(`github.com/${githubRepo}`) : null) ||
    (proofUrl ? parseGitHubUrl(proofUrl) : null) || {
      owner: 'fakfekrill-glitch',
      repo: 'portofolio-'
    };

  const { owner, repo } = parsed;

  const fetchReadme = useCallback(async () => {
    setLoading(true);
    setFetchError(false);

    try {
      const res = await fetch(`/api/github-readme?url=${encodeURIComponent(`https://github.com/${owner}/${repo}`)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data?.readme) {
          setContent(json.data.readme);
          setLoading(false);
          return;
        }
      }

      for (const branch of ['main', 'master', 'HEAD', 'dev']) {
        try {
          const raw = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`);
          if (raw.ok) {
            const text = await raw.text();
            setContent(text);
            setLoading(false);
            return;
          }
        } catch {
          continue;
        }
      }

      setContent(`# ${repo}\n\nRepository documentation for POCO X3 Pro kernel development.`);
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [owner, repo]);

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
      setLoading(false);
      setFetchError(false);
      return;
    }
    fetchReadme();
  }, [initialContent, fetchReadme]);

  const repoDirectUrl = `https://github.com/${owner}/${repo}`;
  const lineCount = content ? content.split('\n').length : 0;

  return (
    <div
      className={`rounded-xl border border-slate-300 dark:border-slate-700 bg-[#0d1117] overflow-hidden flex flex-col select-text ${className}`}
    >
      {/* Window Chrome Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#070c18] border-b border-slate-800 text-xs font-mono shrink-0 select-none">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-300 truncate max-w-[180px] sm:max-w-xs px-2">
          <Terminal className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="truncate">{owner}/{repo}/README.md</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-slate-900 text-emerald-400 border border-emerald-500/40">
            <GitBranch className="w-2.5 h-2.5" aria-hidden="true" />
            <span>main</span>
          </span>

          {showExpandButton && onExpand && (
            <button
              type="button"
              onClick={onExpand}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
              aria-label={`Open full README preview for ${repo}`}
              title="Open full README preview"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <a
            href={repoDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-300 hover:text-emerald-400 transition-colors"
            aria-label={`Visit ${owner}/${repo} on GitHub`}
            title="Visit repository on GitHub"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Document Strip */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-slate-800 text-[11px] font-mono text-slate-300 shrink-0 select-none">
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span className="text-white font-bold">README.md</span>
          <span className="text-slate-400 tabular-nums">· {lineCount} lines</span>
        </div>
        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400 font-semibold border border-slate-700 text-[10px]">
          Live Document
        </span>
      </div>

      {/* Scrollable Content Region */}
      <div
        tabIndex={0}
        aria-label={`Scrollable README content for ${repo}`}
        className={`flex-1 overflow-y-auto p-3.5 sm:p-4 text-xs font-sans leading-relaxed text-slate-200 ${maxHeight}`}
      >
        {loading ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-2 text-slate-300 font-mono text-xs">
            <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
            <span>Loading README from GitHub...</span>
          </div>
        ) : fetchError ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-3 text-slate-300 font-mono text-xs text-center">
            <p className="text-rose-400">Could not load README from GitHub.</p>
            <button
              type="button"
              onClick={fetchReadme}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <MarkdownViewer
            content={content}
            repoUrl={repoDirectUrl}
            githubRepo={`${owner}/${repo}`}
            branch="main"
          />
        )}
      </div>

      {/* Footer Strip */}
      <div className="px-3 py-1.5 bg-[#090d16] border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0 select-none">
        <span>Scroll inline to read</span>
        <span className="hidden sm:inline">PeterMandi · SM8150</span>
      </div>
    </div>
  );
}
