Portfolio AI chatbot update

Replace these files in your existing project:

1. src/ai/PortfolioAssistant.tsx
2. src/ai/PortfolioAssistant.css
3. public/portfolio-knowledge.json

IMPORTANT:
- Keep your existing folder structure. The CSS file should stay beside PortfolioAssistant.tsx.
- The knowledge JSON belongs in public/.
- This update preserves your existing CSS and knowledge data. The main change is the assistant prompt and context handling.
- No package installation is required.

Then run from your project folder:

npm run build
npm run dev

Test:
- What is Jishan currently working on?
- Explain his AD1 integration.
- Explain his E01 integration.
- Explain his OSINT Management project.
- What are his educational qualifications?
