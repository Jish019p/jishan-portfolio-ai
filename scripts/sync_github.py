#!/usr/bin/env python3
"""Build a small public GitHub activity snapshot for the portfolio chatbot."""
import json
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

USERNAME = os.environ.get('GITHUB_USERNAME', 'Jish019p')
OUT = Path('public/portfolio-knowledge.json')
HEADERS = {'Accept': 'application/vnd.github+json', 'User-Agent': 'portfolio-knowledge-sync'}
TOKEN = os.environ.get('GITHUB_TOKEN')
if TOKEN:
    HEADERS['Authorization'] = f'Bearer {TOKEN}'


def get_json(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=25) as response:
        return json.loads(response.read().decode('utf-8'))


def main():
    # Preserve curated education, projects, skills and engineering history from the checked-in knowledge file.
    try:
        existing = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    except (OSError, ValueError):
        existing = {}
    user = get_json(f'https://api.github.com/users/{USERNAME}')
    repos = get_json(f'https://api.github.com/users/{USERNAME}/repos?per_page=100&sort=updated&type=owner')
    repos = [r for r in repos if not r.get('fork')][:20]
    repository_data = []
    activity = []
    for repo in repos:
        repository_data.append({
            'name': repo['name'], 'description': repo.get('description') or '',
            'url': repo['html_url'], 'language': repo.get('language'),
            'updated_at': repo.get('pushed_at'), 'topics': repo.get('topics', []),
            'stars': repo.get('stargazers_count', 0),
        })
        try:
            commits = get_json(f"https://api.github.com/repos/{USERNAME}/{repo['name']}/commits?per_page=3")
            for item in commits:
                commit = item.get('commit', {})
                author = commit.get('author') or {}
                activity.append({
                    'repo': repo['name'], 'message': (commit.get('message') or '').splitlines()[0][:180],
                    'date': author.get('date') or '', 'url': item.get('html_url', ''),
                })
        except (urllib.error.HTTPError, urllib.error.URLError, KeyError, ValueError):
            continue
    activity.sort(key=lambda item: item.get('date', ''), reverse=True)
    curated_profile = existing.get('profile', {})
    github_profile = {
        'name': user.get('name') or curated_profile.get('name') or USERNAME,
        'github': user.get('html_url'),
        'location': curated_profile.get('location') or user.get('location') or 'Not specified on GitHub',
        'bio': user.get('bio') or '',
        'public_repositories': user.get('public_repos', 0),
    }
    # Keep all hand-curated knowledge intact; only refresh GitHub-derived fields.
    payload = {
        **existing,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        'profile': {**curated_profile, **github_profile},
        'repositories': repository_data,
        'recent_activity': activity[:40],
        'data_scope': 'Curated portfolio profile and engineering context plus public GitHub profile, public repositories and recent public commit activity.',
        'interpretation_rule': existing.get('interpretation_rule') or 'A commit or repository update shows activity, not proof that a feature is complete, deployed, or tested.',
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f"Wrote {OUT}: {len(repository_data)} repositories, {len(payload['recent_activity'])} activity items")


if __name__ == '__main__':
    main()
