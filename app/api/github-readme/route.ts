import { NextResponse } from 'next/server';
import { parseGitHubUrl, generateReadmeScreenshotSvg, extractReadmeSummary, GitHubRepoInfo } from '@/lib/githubReadme';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ success: false, error: 'Missing required url query parameter.' }, { status: 400 });
  }

  const parsed = parseGitHubUrl(targetUrl);
  if (!parsed) {
    return NextResponse.json(
      { success: false, error: 'Invalid GitHub URL. Example: https://github.com/fakfekrill-glitch/portofolio-' },
      { status: 400 }
    );
  }

  const { owner, repo } = parsed;

  try {
    let repoData: Partial<GitHubRepoInfo> = {
      owner,
      repo,
      fullName: `${owner}/${repo}`,
      htmlUrl: `https://github.com/${owner}/${repo}`,
      description: '',
      stars: 0,
      forks: 0,
      language: 'TypeScript',
      defaultBranch: 'main',
      topics: [],
      readme: ''
    };

    try {
      const apiRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: {
          'User-Agent': 'petermandi-portfolio-bot/1.0',
          Accept: 'application/vnd.github.v3+json'
        },
        next: { revalidate: 1800 }
      });

      if (apiRes.ok) {
        const json = await apiRes.json();
        repoData = {
          ...repoData,
          description: json.description || '',
          stars: json.stargazers_count || 0,
          forks: json.forks_count || 0,
          language: json.language || 'Code',
          defaultBranch: json.default_branch || 'main',
          topics: json.topics || []
        };
      }
    } catch {
      // Proceed with raw fallback
    }

    let readmeText = '';
    const branchesToTry = Array.from(
      new Set([repoData.defaultBranch || 'main', 'main', 'master', 'HEAD', 'dev', 'develop'])
    );
    const filesToTry = ['README.md', 'readme.md', 'Readme.md', 'README'];

    for (const b of branchesToTry) {
      if (readmeText) break;
      for (const f of filesToTry) {
        try {
          const rawRes = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/${b}/${f}`,
            {
              headers: { 'User-Agent': 'petermandi-portfolio-bot/1.0' },
              next: { revalidate: 1800 }
            }
          );
          if (rawRes.ok) {
            readmeText = await rawRes.text();
            break;
          }
        } catch {
          continue;
        }
      }
    }

    if (!readmeText) {
      try {
        const apiReadmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
          headers: {
            'User-Agent': 'petermandi-portfolio-bot/1.0',
            Accept: 'application/vnd.github.v3.raw'
          }
        });
        if (apiReadmeRes.ok) {
          readmeText = await apiReadmeRes.text();
        }
      } catch {
        // Fallback below
      }
    }

    if (!repoData.description && readmeText) {
      const { summary } = extractReadmeSummary(readmeText);
      if (summary) {
        repoData.description = summary.slice(0, 160);
      }
    }

    repoData.readme = readmeText;

    const screenshotSvg = generateReadmeScreenshotSvg({
      owner,
      repo,
      title: repoData.description ? `${repo} · ${repoData.description.slice(0, 36)}` : repo,
      description: repoData.description || 'POCO X3 Pro GitHub Repository',
      language: repoData.language || 'TypeScript',
      stars: repoData.stars || 0,
      branch: repoData.defaultBranch || 'main',
      readme: readmeText,
      tags: repoData.topics && repoData.topics.length > 0 ? repoData.topics : ['sm8150', 'vayu', 'kernel']
    });

    return NextResponse.json({
      success: true,
      data: {
        ...repoData,
        screenshotSvg
      }
    });
  } catch {
    const fallbackSvg = generateReadmeScreenshotSvg({
      owner,
      repo,
      title: repo,
      description: 'POCO X3 Pro Kernel GitHub Repository',
      language: 'Code',
      tags: ['sm8150', 'vayu', 'kernel']
    });

    return NextResponse.json({
      success: true,
      data: {
        owner,
        repo,
        fullName: `${owner}/${repo}`,
        htmlUrl: `https://github.com/${owner}/${repo}`,
        description: 'POCO X3 Pro Kernel GitHub Repository',
        stars: 0,
        forks: 0,
        language: 'Code',
        defaultBranch: 'main',
        topics: ['sm8150', 'vayu', 'kernel'],
        readme: '',
        screenshotSvg: fallbackSvg
      }
    });
  }
}
