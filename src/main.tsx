import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import Portfolio from './Portfolio';
import PortfolioAssistant from './ai/PortfolioAssistant';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <>
      <Portfolio />
      <PortfolioAssistant />
      <Analytics />
    </>
  </StrictMode>,
);
