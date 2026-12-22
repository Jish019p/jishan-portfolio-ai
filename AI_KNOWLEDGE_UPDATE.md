# Portfolio AI knowledge update

This update fixes the empty-knowledge problem. The checked-in `public/portfolio-knowledge.json` now contains curated profile, education, qualifications, current-work context, forensic project details and technical skills.

The GitHub Actions sync script now preserves curated sections and refreshes only GitHub-derived profile fields, repositories and recent commits. It no longer overwrites the curated project/education/skills data.

## Apply this update
1. Replace your local portfolio files with the contents of this ZIP (or copy the changed files into your existing project).
2. Run `npm install` only if package files changed; this update does not add dependencies.
3. Run `npm run build`.
4. Run `npm run dev` and test the AI questions.
5. Commit and push the changes to `main` when ready. The GitHub Actions workflow can then publish the refreshed knowledge.

## Important accuracy note
The current-work section summarizes documented engineering work. It is not a live tracker of tasks in progress. Public GitHub activity is refreshed automatically, but commits alone do not prove completion, testing or deployment.
