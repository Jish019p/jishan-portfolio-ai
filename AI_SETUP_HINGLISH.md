# Portfolio AI — Free, serverless setup (Hinglish)

## Pehle samajh lo: server ki zarurat nahi

- Website GitHub Pages par hi host hogi.
- AI model visitor ke browser mein WebGPU ke through chalega (WebLLM + Llama 3.2 1B).
- Tumhara PC permanently ON rakhna zaroori nahi.
- Koi OpenAI/Gemini API key, VPS, Docker ya paid inference API nahi.
- First visit par model download hota hai (roughly 1 GB; exact size browser/model build ke hisaab se badal sakta hai). Browser/device ko WebGPU support karna hoga.
- Public GitHub data ka JSON GitHub Actions har 6 ghante refresh karke GitHub Pages par publish karega.

## 1. ZIP extract karo

`portfolio/portfolio` folder kholo. Isi folder mein `package.json` hai. Isi ko VS Code mein open karo.

## 2. Required software

- Node.js 20 ya 22
- Git
- Latest Chrome ya Edge (WebGPU-capable device)

Check:

```bash
node -v
npm -v
```

## 3. Local install and run

```bash
npm install
npm run dev
```

Terminal mein jo localhost URL aaye, browser mein kholo. Bottom-right `Ask my AI` button dikhna chahiye.

First question bhejne par browser model download/initialize karega. Pehli baar wait karna padega. Agar browser WebGPU support nahi karta, assistant error dikhayega; Chrome/Edge aur updated GPU drivers try karo.

## 4. GitHub repository mein files push karo

Existing portfolio repository ka `main` branch use karo. Ye files/folders bhi commit/push hone chahiye:

- `src/ai/PortfolioAssistant.tsx`
- `src/ai/PortfolioAssistant.css`
- `scripts/sync_github.py`
- `.github/workflows/update-portfolio-ai.yml`
- `public/portfolio-knowledge.json`
- updated `package.json`

Run:

```bash
git status
git add .
git commit -m "Add browser-based AI portfolio assistant"
git push origin main
```

## 5. GitHub Pages settings (important)

GitHub repository kholo:

1. `Settings` → `Pages`
2. `Build and deployment` → `Source` select `Deploy from a branch`
3. Branch `gh-pages`, folder `/(root)` select karo (agar current deployment bhi gh-pages branch use karta hai).
4. Save.

Then `Settings` → `Actions` → `General` → `Workflow permissions` mein `Read and write permissions` allow karo. Save.

## 6. First automatic refresh + deploy

1. Repo mein `Actions` tab kholo.
2. `Refresh portfolio AI knowledge` workflow select karo.
3. `Run workflow` → `Run workflow` click karo.
4. Job successful hone ka wait karo.
5. Workflow public GitHub repositories/commits ka snapshot banayega, Vite build karega aur `gh-pages` branch deploy karega.

Aage se ye workflow har 6 ghante chalega. Portfolio repo ke relevant source/script/workflow changes push karne par bhi chalega. Tumhare doosre GitHub repositories ke pushes schedule ke next run par detect honge.

## 7. Verify

Workflow complete hone ke baad portfolio refresh karo. AI panel open karo aur pucho:

- What is Jishan currently working on?
- Which public repositories has he updated recently?
- What technologies appear in his GitHub projects?

Generated data file website par `/portfolio/portfolio-knowledge.json` path par available hoga.

## 8. What it can and cannot do

Can:
- Public GitHub repositories, descriptions, languages, topics and recent commit messages fetch karna.
- Updated public activity ke basis par visitor questions answer karna.
- LLM ko visitor ke browser mein run karna; questions kisi AI API ko send nahi hote.

Cannot automatically:
- Private repositories read karna.
- Commit se prove karna ki feature fully implemented/tested/deployed hai.
- GitHub ke bahar ke tumhare personal updates jaan lena.
- WebGPU-incompatible mobile/old browsers par guaranteed run karna.

Important: Portfolio knowledge JSON public hai. Ismein secrets, private client data, credentials ya confidential project details kabhi add mat karna.

## Troubleshooting

- **Workflow permission error:** `Settings → Actions → General → Workflow permissions → Read and write permissions` enable karo.
- **Pages not updating:** `Actions` run logs check karo; `Settings → Pages` mein gh-pages/root selected ho.
- **Model load error:** Latest Chrome/Edge, hardware acceleration aur GPU drivers check karo. WebGPU support device/browser dependent hai.
- **Slow first response:** Normal; model first time download and initialize hota hai. Further loads may use browser cache.
- **GitHub API rate limit:** Workflow 6-hour schedule par hai; manual workflow ko repeatedly run mat karo.
