import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { parseFontParam } from './domain/fonts';

const params = new URLSearchParams(window.location.search);

// ?motion=1 принудительно включает анимации даже при системном reduced-motion.
if (params.get('motion') === '1') {
  document.documentElement.dataset.motion = 'force';
}

// Шрифт задаётся параметром ?font=<id>; выставляем до первой отрисовки,
// чтобы страница сразу рисовалась нужной гарнитурой без мигания.
document.documentElement.dataset.font = parseFontParam(params.get('font'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
