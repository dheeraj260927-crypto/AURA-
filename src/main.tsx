import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register Aura Offline-First Service Worker
if ('serviceWorker' in navigator && (import.meta as any).env?.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('[Aura] Offline-First Service Worker active:', reg.scope);
      })
      .catch((err) => {
        console.error('[Aura] Service Worker registration failed:', err);
      });
  });
} else if ('serviceWorker' in navigator) {
  // Allow registration in non-production/dev environments too for preview validation
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('[Aura Dev] Service Worker loaded:', reg.scope);
      })
      .catch((err) => {
        console.warn('[Aura Dev] SW registration bypassed:', err);
      });
  });
}

