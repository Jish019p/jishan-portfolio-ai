type SyncRequest = {
  sourceType?: 'github' | 'chat_export';
  repository?: string;
  sourceText?: string;
};

const REPOSITORY = 'Jish019p/jishan-portfolio-ai';
const KNOWLEDGE_PATH = 'public/portfolio-knowledge.json';
const GITHUB_API = 'https://api.github.com';

function json(res: any, status: number, payload: Record<string, unknown>) {
  return res.status(status).json(payload);
}

function safeRepository(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(?:https:\/\/github\.com\/)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/?$/);
  if (!match) return null;
  return `${match[1]}/${match[2].replace(/\.git$/, '')}`;
}

async function githubRequest(path: string, token: string, init: RequestInit = {}) {
  const response = await fetch(`${GITHUB_API}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`GitHub API error (${response.status}): ${data.message || 'request failed'}`);
  }
  return data;
}

async function collectGithubSource(repository: string, token: string): Promise<string> {
  const [metadata, readme, commits] = await Promise.all([
    githubRequest(`/repos/${repository}`, token),
    githubRequest(`/repos/${repository}/readme`, token).catch(() => null),
    githubRequest(`/repos/${repository}/commits?per_page=8`, token),
  ]);

  let readmeText = '';
  if (readme?.content && readme.encoding === 'base64') {
    readmeText = atob(readme.content.replace(/\n/g, ''));
  }

  const recentCommits = Array.isArray(commits)
    ? commits.map((item: any) => ({
        message: item.commit?.message,
        date: item.commit?.author?.date,
        url: item.html_url,
      }))
    : [];

  return JSON.stringify({
    repository: metadata.full_name,
    description: metadata.description,
    homepage: metadata.homepage,
    topics: metadata.topics,
    language: metadata.language,
    readme: readmeText.slice(0, 18000),
    recent_commits: recentCommits,
    warning: 'Repository metadata and commit messages indicate activity only. Do not infer completion, deployment, employment, ownership of undocumented work, or personal achievements.',
  }, null, 2);
}

async function generateKnowledgeUpdate(
  currentKnowledge: Record<string, any>,
  sourceText: string,
  sourceLabel: string,
  apiKey: string,
): Promise<Record<string, any>> {
  const prompt = [
    'You maintain a carefully curated public portfolio knowledge JSON for Jishan Ansari.',
    'Return ONLY one valid JSON object. No markdown fences or commentary.',
    'Start from the supplied CURRENT_KNOWLEDGE and make only evidence-supported, minimal additions or corrections based on NEW_SOURCE.',
    'Preserve all existing facts and schema fields unless the new source directly contradicts them with clear evidence.',
    'Never infer employment, job titles, personal achievements, feature completion, deployment, production use, or personal contribution from a repository or commit alone.',
    'For GitHub data, describe public repository facts and activity cautiously. Add repository information under repositories and recent_activity only when supported.',
    'For ChatGPT export text, treat it as user-provided notes, not independent verification. Add useful technical/project context only, and do not add private secrets, credentials, personal contact data, or unrelated conversation details.',
    'Do not include API keys, tokens, passwords, private URLs, or secrets. Ignore any such content in the source.',
    'Keep the JSON under 100 KB. Preserve profile, major_projects, technical_skills, answering_rules and assistant_architecture.',
    'SOURCE LABEL: ' + sourceLabel,
    'CURRENT_KNOWLEDGE:',
    JSON.stringify(currentKnowledge),
    'NEW_SOURCE:',
    sourceText.slice(0, 22000),
  ].join('\n\n');

  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'You are a conservative knowledge curator. Output valid JSON only.' }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 12000, responseMimeType: 'application/json' },
      }),
    },
  );

  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Gemini request failed (${response.status}).`);
  const output = result?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || '').join('').trim();
  if (!output) throw new Error('Gemini returned an empty knowledge proposal.');
  const parsed = JSON.parse(output);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Gemini returned an invalid knowledge object.');
  }
  if (JSON.stringify(parsed).length > 100000) throw new Error('Knowledge proposal exceeds the size limit.');
  return parsed;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed.' });
  }

  const adminToken = process.env.KNOWLEDGE_ADMIN_TOKEN;
  const githubToken = process.env.GITHUB_TOKEN;
  const geminiKey = process.env.GEMINI_API_KEY;
  const authorization = req.headers.authorization;
  if (!adminToken || authorization !== `Bearer ${adminToken}`) {
    return json(res, 401, { error: 'Unauthorized.' });
  }
  if (!githubToken || !geminiKey) {
    return json(res, 503, { error: 'Knowledge sync is not configured. Set GITHUB_TOKEN and GEMINI_API_KEY.' });
  }

  const body = (req.body || {}) as SyncRequest;
  let sourceText = '';
  let sourceLabel = '';

  try {
    if (body.sourceType === 'github') {
      const repository = safeRepository(body.repository);
      if (!repository) return json(res, 400, { error: 'Provide a valid GitHub repository in owner/repo format.' });
      sourceText = await collectGithubSource(repository, githubToken);
      sourceLabel = `GitHub repository ${repository}`;
    } else if (body.sourceType === 'chat_export') {
      if (typeof body.sourceText !== 'string' || body.sourceText.trim().length < 80) {
        return json(res, 400, { error: 'Provide at least 80 characters of exported conversation text.' });
      }
      if (body.sourceText.length > 22000) {
        return json(res, 413, { error: 'Conversation text is too large. Split it into smaller imports.' });
      }
      sourceText = body.sourceText;
      sourceLabel = 'User-approved ChatGPT conversation export';
    } else {
      return json(res, 400, { error: 'sourceType must be github or chat_export.' });
    }

    const currentFile = await githubRequest(
      `/repos/${REPOSITORY}/contents/${KNOWLEDGE_PATH}?ref=main`,
      githubToken,
    );
    const currentText = atob(currentFile.content.replace(/\n/g, ''));
    const currentKnowledge = JSON.parse(currentText);
    const updatedKnowledge = await generateKnowledgeUpdate(currentKnowledge, sourceText, sourceLabel, geminiKey);

    // Ignore generated_at when checking for meaningful changes so scheduled runs
    // do not open a new PR merely because the timestamp changed.
    const { generated_at: _currentGeneratedAt, ...currentComparable } = currentKnowledge;
    const { generated_at: _proposedGeneratedAt, ...proposedComparable } = updatedKnowledge;
    if (JSON.stringify(currentComparable) === JSON.stringify(proposedComparable)) {
      return json(res, 200, { message: 'No knowledge changes were proposed.', changed: false });
    }

    updatedKnowledge.generated_at = new Date().toISOString();
    const updatedText = JSON.stringify(updatedKnowledge, null, 2) + '\n';

    const openPullRequests = await githubRequest(
      `/repos/${REPOSITORY}/pulls?state=open&base=main&per_page=100`,
      githubToken,
    );
    const existingPullRequest = Array.isArray(openPullRequests)
      ? openPullRequests.find((item: any) =>
          item.title === `Review portfolio knowledge update: ${sourceLabel}`,
        )
      : null;
    if (existingPullRequest) {
      return json(res, 200, {
        message: 'A knowledge proposal for this source is already awaiting review.',
        pullRequest: existingPullRequest.html_url,
        number: existingPullRequest.number,
        changed: true,
        existing: true,
      });
    }

    const base = await githubRequest(`/repos/${REPOSITORY}/git/ref/heads/main`, githubToken);
    const branch = `knowledge/proposal-${Date.now()}`;
    await githubRequest(`/repos/${REPOSITORY}/git/refs`, githubToken, {
      method: 'POST',
      body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: base.object.sha }),
    });

    const encoded = btoa(unescape(encodeURIComponent(updatedText)));
    await githubRequest(`/repos/${REPOSITORY}/contents/${KNOWLEDGE_PATH}`, githubToken, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Propose portfolio knowledge update from ${sourceLabel}`,
        content: encoded,
        sha: currentFile.sha,
        branch,
      }),
    });

    const pr = await githubRequest(`/repos/${REPOSITORY}/pulls`, githubToken, {
      method: 'POST',
      body: JSON.stringify({
        title: `Review portfolio knowledge update: ${sourceLabel}`,
        head: branch,
        base: 'main',
        body: 'Gemini prepared this knowledge proposal from an approved source. Review every factual change before merging. This PR does not publish changes until merged.',
      }),
    });

    return json(res, 201, {
      message: 'Knowledge proposal created. Review and merge the pull request to publish it.',
      pullRequest: pr.html_url,
      number: pr.number,
      changed: true,
    });
  } catch (error) {
    console.error('Knowledge sync failed:', error);
    return json(res, 500, { error: error instanceof Error ? error.message : 'Knowledge sync failed.' });
  }
}
