import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Portfolio from './Portfolio';
import PortfolioAssistant from './ai/PortfolioAssistant';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <>
      <Portfolio />
      <PortfolioAssistant />
    </>
  </StrictMode>,
);
