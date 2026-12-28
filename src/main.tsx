import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initializeStorage } from './data/storage';
import './styles/app.css';

const storageReady = initializeStorage();
navigator.storage?.persist?.().catch(() => {});

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App storageReady={storageReady} />
  </StrictMode>,
);

function syncViewportHeight() {
  const height = window.visualViewport?.height || window.innerHeight;
  document.documentElement.style.setProperty('--vh', `${height * 0.01}px`);
}
syncViewportHeight();
// Safari can allow pinch zoom even when the viewport specifies a fixed scale.
document.addEventListener('gesturestart', event => event.preventDefault(), { passive: false });
window.addEventListener('resize', syncViewportHeight);
window.addEventListener('pageshow', syncViewportHeight);
window.visualViewport?.addEventListener('resize', syncViewportHeight);
window.visualViewport?.addEventListener('scroll', syncViewportHeight);
