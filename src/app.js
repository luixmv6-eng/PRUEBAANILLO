import { initRingAssistant } from './ring.js';

// Inicia tu app Three.js
initRingAssistant();

// Registra el Service Worker (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js', { scope: '/' })
      .then(reg => {
        // Hot update del SW cuando hay nueva versión
        if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        reg.addEventListener('updatefound', () => {
          const sw = reg.installing;
          if (!sw) return;
          sw.addEventListener('statechange', () => {
            if (sw.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('Nueva versión disponible. Se actualizará al recargar.');
            }
          });
        });
      })
      .catch(err => console.error('SW registration failed:', err));
  });

  // Recargar cuando el nuevo SW toma control
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload();
  });
}
