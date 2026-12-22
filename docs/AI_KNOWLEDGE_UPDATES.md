# AI knowledge updates

The portfolio chatbot does not train itself from visitor chats. Knowledge updates are prepared as reviewable GitHub pull requests.

## Hosting

The API runs as a Vercel Serverless Function at `POST /api/knowledge-sync`. The current portfolio knowledge remains in `public/portfolio-knowledge.json`.

## Required Vercel environment variables

Add these as **Sensitive** environment variables for Production (and Preview/Development if needed):

- `GEMINI_API_KEY`: Gemini API key already used by `/api/chat`.
- `GITHUB_TOKEN`: GitHub fine-grained personal access token with access to `Jish019p/jishan-portfolio-ai`, granting **Contents: Read and write** and **Pull requests: Read and write**.
- `KNOWLEDGE_ADMIN_TOKEN`: a separate long random secret used to authorize imports. Do not reuse the Gemini or GitHub token.

Redeploy after adding or changing variables.

## Propose an update from a GitHub repository

Send an authenticated POST request:

```bash
curl -X POST "https://YOUR-PORTFOLIO-DOMAIN/api/knowledge-sync" \
  -H "Authorization: Bearer YOUR_KNOWLEDGE_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sourceType":"github","repository":"owner/repository"}'
```

The function reads repository metadata, README and recent commit messages, asks Gemini for a conservative update, and opens a pull request against `main`. It does not merge or publish the proposal.

## Propose an update from a ChatGPT export

Export the relevant conversation from ChatGPT, extract only the useful project/work notes, and send the text:

```json
{
  "sourceType": "chat_export",
  "sourceText": "Paste a selected conversation excerpt here..."
}
```

Use the same Authorization and Content-Type headers. Each request accepts up to 22,000 characters. Do not include passwords, API keys, private customer data, evidence files, or other sensitive information.

## Review and publish

1. Open the pull request returned by the API.
2. Review every factual change in `public/portfolio-knowledge.json`.
3. Merge only accurate, public-safe updates.
4. Vercel deploys the merged `main` branch and the chatbot loads the updated knowledge file.

GitHub repository activity is evidence of activity only; it is not proof that a feature is complete, deployed, or personally implemented. ChatGPT exports are treated as user-provided notes, not independent verification.
