import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// ?motion=1 принудительно включает анимации даже при системном reduced-motion.
if (new URLSearchParams(window.location.search).get('motion') === '1') {
  document.documentElement.dataset.motion = 'force';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
